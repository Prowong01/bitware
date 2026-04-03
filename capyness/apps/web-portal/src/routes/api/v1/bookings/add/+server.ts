import { ApiResponse } from '$lib/server/response/api-response';
import { BadRequestError, NotFoundError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import { db } from '@db';
import type { AddBookingModel } from '@db/models/booking-model.js';
import { BookingStatus } from '@db/models/enum.js';
import { checkBookingByClientIdAndDateTime, checkBookingByTherapistIdAndDateTime, insertBooking } from '@db/operations/booking-operation';
import { getClientById } from '@db/operations/client-operation';
import { checkClientSessionCount, deductClientSessionCount } from '@db/operations/clientSession-operation';
import { clients, users, type Booking, sessionTypes } from '@db/schema';
import { eq } from 'drizzle-orm';
import { sendBookingNotificationEmail } from '$lib/server/email.js';
import { getTherapistById } from '@db/operations/therapist-operation';
import { utcToMalaysia } from '@db/utils/date.js';

export const POST = async (event) => {
    const body: AddBookingModel = await event.request.json();
    
    const apiResponse = new ApiResponse<boolean>();

    // startTime and endTime are already in UTC from frontend
    const startTime = new Date(body.startTime);
    const endTime = new Date(body.endTime);
    
    // Derive date from startTime (start of day in UTC)
    const date = new Date(startTime);
    date.setUTCHours(0, 0, 0, 0);
    
    console.log('api received start time (UTC): ' + startTime.toISOString());
    console.log('api received end time (UTC): ' + endTime.toISOString());
    
    // Check if booking is at least 24 hours in the future (convert to Malaysia time for comparison)
    const now = new Date();
    const nowMalaysia = utcToMalaysia(now);
    const startTimeMalaysia = utcToMalaysia(startTime);
    const hoursDifference = (startTimeMalaysia.getTime() - nowMalaysia.getTime()) / (1000 * 60 * 60);
    
    if (hoursDifference < 24) {
        apiResponse.addError(new BadRequestError('Bookings must be made at least 24 hours in advance'));
        return handleResponse(apiResponse);
    }

    const client = await getClientById(body.clientId);
    if (!client) {
        apiResponse.addError(new NotFoundError('Client not found'));
        return handleResponse(apiResponse);
    }

    let clientParentId: string = '';
    let isSubUser: boolean = false;
    if (client.isSubUser && client.parentUserId) {
        const parentClient = await db
        .select({
            id: users.id,
            clientId: clients.id,
        })
        .from(users)
        .leftJoin(clients, eq(clients.userId, users.id))
        .where(eq(users.id, client.parentUserId))
        .execute();

        if (parentClient.length) {
            clientParentId = parentClient[0].clientId as string;
            isSubUser = true;
        }
    }

    if (await checkBookingByClientIdAndDateTime(body.clientId, startTime)) {
        apiResponse.addError(new NotFoundError('Client already has a booking at this time'));
        return handleResponse(apiResponse);
    }

    if (client.therapistId && await checkBookingByTherapistIdAndDateTime(client.therapistId, startTime)) {
        apiResponse.addError(new NotFoundError('Therapist not available at this time'));
        return handleResponse(apiResponse);
    }

    const sessionCheck = await checkClientSessionCount(body.clientId, clientParentId, isSubUser, body.sessionTypeId);
    if (!sessionCheck.hasSufficient) {
        apiResponse.addError(new NotFoundError('Client has insufficient session'));
        return handleResponse(apiResponse);
    }

    const newBooking: Booking = {
        id: crypto.randomUUID(),
        clientId: body.clientId,
        therapistId: client.therapistId || null,
        sessionTypeId: body.sessionTypeId,
        mode: body.mode,
        date: date, // Derived from startTime (start of day in UTC)
        startTime: startTime, // Already in UTC
        endTime: endTime, // Already in UTC
        status: BookingStatus.Confirmed,
        remarks: body.remarks == '' ? null : body.remarks, // Optional remarks
        createdAt: new Date(),
    };

    await db.transaction(async (tx) => {
        await insertBooking(newBooking, tx);
        await deductClientSessionCount(sessionCheck.deductFromClientId, body.sessionTypeId, 1, tx);
    });

    // Send email notification with .ics calendar attachment
    try {
        // Get session type name
        const sessionType = await db
            .select({ name: sessionTypes.name })
            .from(sessionTypes)
            .where(eq(sessionTypes.id, body.sessionTypeId))
            .limit(1)
            .execute();

        const sessionTypeName = sessionType[0]?.name || 'Unknown Session Type';

        // Get therapist name if therapistId exists
        let therapistName: string | null = null;
        if (newBooking.therapistId) {
            const therapist = await getTherapistById(newBooking.therapistId);
            therapistName = therapist?.name || null;
        }

        // Send email notification (non-blocking - don't throw errors)
        await sendBookingNotificationEmail(
            client.name || 'Unknown Client',
            therapistName,
            sessionTypeName,
            newBooking.startTime, // UTC date from database
            newBooking.endTime, // UTC date from database
            newBooking.mode,
            newBooking.remarks
        );
    } catch (error) {
        // Log error but don't fail the booking creation
        console.error('Error sending booking notification email:', error);
    }

    apiResponse.setData(true);
    return handleResponse(apiResponse);
}