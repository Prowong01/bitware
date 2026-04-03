import type { BaseListingResponseModel } from "$lib/server/models/base-model";
import { GetBookingListingRequestModel } from "$lib/server/models/booking-model";
import type { BookingModel, BookingSlotModel } from "@db/models/booking-model";
import type { PageServerLoad, RequestEvent } from "./$types";
import type { TherapistDropdownModel } from "@db/models/therapist-model";
import { getTherapistByUserId, getTherapistDropdownList } from "@db/operations/therapist-operation";
import type { SessionTypeDropdownModel } from "@db/models/sessionType-model";
import { getSessionTypeDropdownList } from "@db/operations/sessionType-operation";
import type { ClientDropdownModel } from "@db/models/client-model";
import { getClientById, getClientDropdownList } from "@db/operations/client-operation";
import { fail, redirect } from "@sveltejs/kit";
import { type Booking, type ClientNote } from "@db/schema";
import { insertClientNote } from "@db/operations/clientNote-operation";
import { checkBookingByClientIdAndDateTime, checkBookingByTherapistIdAndDateTime, getBookingTimeSlotsForAdmin, insertBooking } from "@db/operations/booking-operation";
import { getTherapistById } from "@db/operations/therapist-operation";
import { sendBookingNotificationEmail } from "$lib/server/email";
import { BookingStatus, Role, SessionMode } from "@db/models/enum";
import { checkClientSessionCount, deductClientSessionCount } from "@db/operations/clientSession-operation";
import { db } from "@db";
import { bookings, sessionTypes, clients, users } from "@db/schema";
import { eq } from "drizzle-orm";
import { updateBooking } from "@db/operations/booking-operation";
import { utcToMalaysia } from "@db/utils/date";

export const load: PageServerLoad = async (event) => {
    // Get current therapist
    const user = event.locals.user;
    if (!user) {
        throw new Error("User not authenticated or therapist ID not found");
    }

    const therapist = user.role == Role.THERAPIST ? await getTherapistByUserId(user.id) : null;

    // Get bookings
    const body: GetBookingListingRequestModel = new GetBookingListingRequestModel()

    if (therapist) {
        body.therapistId = therapist.id;
    }

    const response = await event.fetch("/api/v1/bookings", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    });
    
    if (!response.ok) {
        throw new Error("Failed to fetch bookings");
    }
        
    const data: BaseListingResponseModel<BookingModel> = await response.json();

    // Get session type dropdown
    const sessionTypeDropdownList: SessionTypeDropdownModel[] = await getSessionTypeDropdownList();

    // Get client dropdown
    const clientDropdownList: ClientDropdownModel[] = await getClientDropdownList(therapist?.id);

    // Get therapist dropdown
    // Use therapistId from first client if available, otherwise use current therapist's id or null
    const therapistIdForDropdown = clientDropdownList.length > 0 && clientDropdownList[0].therapistId 
        ? clientDropdownList[0].therapistId 
        : therapist?.id || null;
    const therapistDropdownList: TherapistDropdownModel[] = await getTherapistDropdownList(therapistIdForDropdown);

    // Get initial time slots for today (admin version - no restrictions)
    const now = new Date();
    const nowMalaysia = utcToMalaysia(now);
    const today = new Date(nowMalaysia);
    today.setHours(0, 0, 0, 0); // Reset time to start of the day in Malaysia time
    const timeList: BookingSlotModel[] = await getBookingTimeSlotsForAdmin(today);

    // Return (removed dateList - using calendar input)
    return {
        therapist: therapist,
        bookings: data.data,
        totalCount: data.totalCount,
        skip: data.skip,
        take: data.take,
        therapistDropdownList: therapistDropdownList,
        sessionTypeDropdownList: sessionTypeDropdownList,
        clientDropdownList: clientDropdownList,
        timeList: timeList
    }
}

export const actions = {
    book: async (event: RequestEvent) => {
        const formData = await event.request.formData();

    const clientId = formData.get("client") as string;
    const therapistId = formData.get("therapist") as string;
    const sessionTypeId = formData.get("sessionType") as string;
    const dateInput = formData.get("date") as string;
    const startMinutes = Number(formData.get("startTime"));
    
    // Parse date from frontend (comes as ISO string from toISOString)
    const dateMalaysia = utcToMalaysia(new Date(dateInput));
    const year = dateMalaysia.getFullYear();
    const month = dateMalaysia.getMonth();
    const day = dateMalaysia.getDate();
    
    // Extract hours and minutes from the startMinutes value
    const startHour = Math.floor(startMinutes / 60);
    const startMinute = startMinutes % 60;
    
    // Create UTC datetime representing the Malaysia time selection
    const startTime = new Date(Date.UTC(year, month, day, startHour - 8, startMinute, 0));
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // +1 hour
        
        // Derive date from startTime (start of day in UTC)
        const date = new Date(startTime);
        date.setUTCHours(0, 0, 0, 0);

        if (!clientId) {
            return fail(400, { field: "client", error: "Client is required"});
        }

        // Get client details to check if it's a sub user
        const client = await getClientById(clientId);
        if (!client) {
            return fail(400, { field: "client", error: "Client not found" });
        }

        // Check if client is a sub user and get parent client ID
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

        if (await checkBookingByClientIdAndDateTime(clientId, startTime)) {
            return fail(400, { field: "date", error: "Client already has a booking at this time" });
        }

        if (await checkBookingByTherapistIdAndDateTime(therapistId, startTime)) {
            return fail(400, { field: "date", error: "Therapist already has a booking at this time" });
        }

        const sessionCheck = await checkClientSessionCount(clientId, clientParentId, isSubUser, sessionTypeId);
        if (!sessionCheck.hasSufficient) {
            return fail(400, { field: "sessionType", error: "Client has insufficient session" });
        }

        const mode = formData.get("mode") as SessionMode;

        const newBooking: Booking = {
            id: crypto.randomUUID(),
            therapistId: therapistId,
            clientId: clientId,
            sessionTypeId: sessionTypeId,
            date: date, // Derived from startTime
            startTime: startTime, // Already in UTC
            endTime: endTime, // Already in UTC
            status: BookingStatus.Confirmed,
            mode: mode,
            createdAt: new Date(),
            remarks: null
        }

        await db.transaction(async (tx) => {
            await insertBooking(newBooking, tx);
            await deductClientSessionCount(sessionCheck.deductFromClientId, sessionTypeId, 1, tx);
        })

        // Send email notification for new booking (non-blocking)
        try {
            const client = await getClientById(clientId);
            const clientName = client?.name || 'Unknown Client';

            const sessionType = await db
                .select({ name: sessionTypes.name })
                .from(sessionTypes)
                .where(eq(sessionTypes.id, sessionTypeId))
                .limit(1)
                .execute();
            const sessionTypeName = sessionType[0]?.name || 'Unknown Session Type';

            let therapistName: string | null = null;
            if (therapistId) {
                const therapist = await getTherapistById(therapistId);
                therapistName = therapist?.name || null;
            }

            await sendBookingNotificationEmail(
                clientName,
                therapistName,
                sessionTypeName,
                newBooking.startTime, // UTC date from database
                newBooking.endTime, // UTC date from database
                newBooking.mode,
                newBooking.remarks
            );
        } catch (error) {
            console.error('Error sending booking notification email:', error);
        }

        return redirect(303, '/dashboard');
    },
    addNote: async (event: RequestEvent) => {
        const formData = await event.request.formData();
        const therapistId = formData.get("therapistId") as string;
        const clientId = formData.get("clientId") as string;
        const note = formData.get("note") as string;
        
        const existingClient = await getClientById(clientId);
        if (!existingClient) {
            return fail(400, { field: "", error: "Client not found" });
        }

        const newClientNote: ClientNote = {
            id: crypto.randomUUID(),
            clientId: clientId,
            therapistId: therapistId,
            note: note,
            createdAt: new Date(),
            modifiedAt: new Date(),
            isDeleted: false,
            deletedAt: null
        }

        await insertClientNote(newClientNote);

        return redirect(303, '/dashboard')
    },
    reschedule: async (event) => {
        const formData = await event.request.formData();
        const bookingId = formData.get("id") as string;
        const dateInput = formData.get("date") as string;
        const startMinutes = Number(formData.get("startTime"));
        
        // Parse date from frontend (comes as ISO string from toISOString)
        const dateMalaysia = utcToMalaysia(new Date(dateInput));
        const year = dateMalaysia.getFullYear();
        const month = dateMalaysia.getMonth();
        const day = dateMalaysia.getDate();
        
        // Extract hours and minutes from the startMinutes value
        const startHour = Math.floor(startMinutes / 60);
        const startMinute = startMinutes % 60;
        
        // Create UTC datetime representing the Malaysia time selection
        const startTime = new Date(Date.UTC(year, month, day, startHour - 8, startMinute, 0));
        const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // +1 hour
        
        // Derive date from startTime (start of day in UTC)
        const date = new Date(startTime);
        date.setUTCHours(0, 0, 0, 0);

        const result = await db.select()
                .from(bookings)
                .where(eq(bookings.id, bookingId))
                .execute();
        
        if (result.length === 0) {
            return fail(404, { field: "id", error: `Booking not found` });
        }

        const booking = result[0];

        // Compare UTC times
        const bookingStartTimeUtc = new Date(booking.startTime);
        if (bookingStartTimeUtc.getTime() === startTime.getTime()) {
            return fail(400, { field: "startTime", error: `Booking already has the same start time` });
        }
        
        if (await checkBookingByClientIdAndDateTime(booking.clientId, startTime)) {
            return fail(400, { field: "startTime", error: `Client already has a booking at this time` });
        }
        
        if (booking.therapistId && await checkBookingByTherapistIdAndDateTime(booking.therapistId, startTime)) {
            return fail(400, { field: "startTime", error: `Therapist already has a booking at this time` });
        }

        if (booking.status !== BookingStatus.Confirmed) {
            return fail(400, { field: "status", error: `Booking cannot be rescheduled` });
        }

        booking.status = BookingStatus.Rescheduled;

        const newBooking: Booking = {
            id: crypto.randomUUID(),
            clientId: booking.clientId,
            sessionTypeId: booking.sessionTypeId,
            therapistId: booking.therapistId,
            date: date, // Derived from startTime
            startTime: startTime, // Already in UTC
            endTime: endTime, // Already in UTC
            status: BookingStatus.Confirmed,
            createdAt: new Date(),
            mode: booking.mode,
            remarks: booking.remarks || null,
        }

        await db.transaction(async (tx) => {
            await updateBooking(booking, tx);
            await insertBooking(newBooking, tx);
        });

        // Send email notification for rescheduled booking
        try {
            // Get client name
            const client = await getClientById(booking.clientId);
            const clientName = client?.name || 'Unknown Client';

            // Get session type name
            const sessionType = await db
                .select({ name: sessionTypes.name })
                .from(sessionTypes)
                .where(eq(sessionTypes.id, booking.sessionTypeId))
                .limit(1)
                .execute();
            const sessionTypeName = sessionType[0]?.name || 'Unknown Session Type';

            // Get therapist name if therapistId exists
            let therapistName: string | null = null;
            if (booking.therapistId) {
                const therapist = await getTherapistById(booking.therapistId);
                therapistName = therapist?.name || null;
            }

            // Send email notification (non-blocking - don't throw errors)
            await sendBookingNotificationEmail(
                clientName,
                therapistName,
                sessionTypeName,
                newBooking.startTime, // New UTC date from database
                newBooking.endTime, // New UTC date from database
                newBooking.mode,
                newBooking.remarks,
                true, // isRescheduled
                booking.startTime, // Old UTC date from database
                booking.endTime // Old UTC date from database
            );
        } catch (error) {
            // Log error but don't fail the reschedule
            console.error('Error sending reschedule notification email:', error);
        }

        return redirect(303, '/dashboard');
    }
}