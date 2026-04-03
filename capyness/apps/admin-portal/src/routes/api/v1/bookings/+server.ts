/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseListingResponseModel } from '$lib/server/models/base-model';
import type { GetBookingListingRequestModel } from '$lib/server/models/booking-model.js';
import { ApiResponse } from '$lib/server/response/api-response';
import { UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import type { BookingModel } from '@db/models/booking-model';
import { getBaseBookingQuery } from '@db/operations/booking-operation.js';
import { bookings } from '@db/schema/booking.js';
import { sessionTypes } from '@db/schema/sessionType.js';
import { users } from '@db/schema/user.js';
import { and, desc, eq, gte, lte, ne } from 'drizzle-orm';
import { alias } from 'drizzle-orm/mysql-core';
import { BookingStatus } from '@db/models/enum';

export const POST = async (event) => {
    const body: GetBookingListingRequestModel = await event.request.json();
    const apiResponse = new ApiResponse<BaseListingResponseModel<BookingModel>>();

    if (!event.locals.user) {
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    const conditions = [];

    if (body.therapistId) {
        conditions.push(
            eq(bookings.therapistId, body.therapistId)
        );
    }

    if (body.minStartTime) {
        conditions.push(
            gte(bookings.startTime, new Date(body.minStartTime))
        );
    }

    if (body.startDate) {
        conditions.push(
            gte(bookings.date, new Date(body.startDate))
        );
    }

    if (body.endDate) {
        conditions.push(
            lte(bookings.date, new Date(body.endDate))
        );
    }

    // Exclude cancelled and rescheduled bookings for dashboard
    if ((body as any).excludeCancelledAndRescheduled) {
        conditions.push(
            ne(bookings.status, BookingStatus.Canceled)
        );
        conditions.push(
            ne(bookings.status, BookingStatus.Rescheduled)
        );
    }

    const clientUsers = alias(users, 'client_users');
    const therapistUsers = alias(users, 'therapist_users');
    let query: any = getBaseBookingQuery();
    query = query.where(and(...conditions));    

    switch (body.orderBy) {
        case 'clientName':
            query = body.isOrderByDesc ? query.orderBy(desc(clientUsers.fullName)) : query.orderBy(clientUsers.fullName);
            break;
        case 'therapistName':
            query = body.isOrderByDesc ? query.orderBy(desc(therapistUsers.fullName)) : query.orderBy(therapistUsers.fullName);
            break;
        case 'sessionTypeName':
            query = body.isOrderByDesc ? query.orderBy(desc(sessionTypes.name)) : query.orderBy(sessionTypes.name);
            break;
        case 'mode':
            query = body.isOrderByDesc ? query.orderBy(desc(bookings.mode)) : query.orderBy(bookings.mode);
            break;
        case 'date':
            query = body.isOrderByDesc ? query.orderBy(desc(bookings.date)) : query.orderBy(bookings.date);
            break;
        case 'startTime':
            query = body.isOrderByDesc ? query.orderBy(desc(bookings.startTime)) : query.orderBy(bookings.startTime);
            break;
        case 'endTime':
            query = body.isOrderByDesc ? query.orderBy(desc(bookings.endTime)) : query.orderBy(bookings.endTime);
            break;
        case 'status':
            query = body.isOrderByDesc ? query.orderBy(desc(bookings.status)) : query.orderBy(bookings.status);
            break;
        default:
            query = query.orderBy(desc(bookings.startTime));
            break;
    }

    const totalCountResult = await query.execute();
    const totalCount = totalCountResult.length;

    query = query
        .limit(body.take)
        .offset(body.skip);

    const queryResult = await query.execute();
    const bookingsList: BookingModel[] = queryResult.map((row: any) => ({
        id: row.id,
        clientId: row.clientId,
        clientName: row.clientName,
        therapistId: row.therapistId,
        therapistName: row.therapistName,
        therapistCalendarColor: row.therapistCalendarColor,
        sessionTypeId: row.sessionTypeId,
        sessionTypeName: row.sessionTypeName,
        mode: row.mode,
        date: row.date,
        startTime: row.startTime,
        endTime: row.endTime,
        status: row.status,
        remarks: row.remarks,
    }));

    apiResponse.setData(new BaseListingResponseModel<BookingModel>(totalCount, body.skip, body.take, bookingsList));
    return handleResponse(apiResponse);
}