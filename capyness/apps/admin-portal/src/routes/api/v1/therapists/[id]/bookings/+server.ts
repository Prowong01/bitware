/* eslint-disable @typescript-eslint/no-explicit-any */
import { type BaseListingRequestModel, BaseListingResponseModel } from '$lib/server/models/base-model.js';
import { ApiResponse } from '$lib/server/response/api-response';
import { UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import type { BookingModel } from '@db/models/booking-model.js';
import { getBaseBookingQuery } from '@db/operations/booking-operation.js';
import { sessionTypes } from '@db/schema';
import { users } from '@db/schema';
import { bookings } from '@db/schema';
import { desc } from 'drizzle-orm';
import { eq } from 'drizzle-orm';
import { alias } from 'drizzle-orm/mysql-core';

export const POST = async (event) => {
    const therapistId = event.params.id;
    const body: BaseListingRequestModel= await event.request.json();

    const apiResponse = new ApiResponse<BaseListingResponseModel<BookingModel>>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    const clientUsers = alias(users, 'client_users');
    const therapistUsers = alias(users, 'therapist_users');
    let query: any = getBaseBookingQuery();

    query = query
        .where(eq(bookings.therapistId, therapistId));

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

    const bookingList: BookingModel[] = await query.execute();

    apiResponse.setData(new BaseListingResponseModel<BookingModel>(totalCount, body.skip, body.take, bookingList));

    return handleResponse(apiResponse);
}

