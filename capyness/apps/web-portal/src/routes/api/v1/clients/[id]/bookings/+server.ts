/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseListingResponseModel } from '$lib/server/models/base-model.js';
import type { GetBookingListingRequestModel } from '$lib/server/models/booking-model.js';
import { ApiResponse } from '$lib/server/response/api-response';
import { UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import type { BookingModel } from '@db/models/booking-model.js';
import { getBaseBookingQuery } from '@db/operations/booking-operation.js';
import { getClientById, getClientByUserId, getSubClientDropdownList } from '@db/operations/client-operation.js';
import { bookings } from '@db/schema';
import { sessionTypes } from '@db/schema';
import { users } from '@db/schema';
import { and, desc, gte, inArray, lt } from 'drizzle-orm';
import { alias } from 'drizzle-orm/mysql-core';

export const POST = async (event) => {
    const clientId = event.params.id;
    const body: GetBookingListingRequestModel= await event.request.json();

    const apiResponse = new ApiResponse<BaseListingResponseModel<BookingModel>>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    // Get the logged-in user's client for authorization
    const loggedInUserId = event.locals.user.id;
    const userClient = await getClientByUserId(loggedInUserId);
    
    if (!userClient) {
        apiResponse.addError(new UnauthorizedError('User client not found'));
        return handleResponse(apiResponse);
    }

    // Get the requested client
    const client = await getClientById(clientId);
    
    if (!client) {
        apiResponse.addError(new UnauthorizedError('Client not found'));
        return handleResponse(apiResponse);
    }

    // Verify that the client belongs to the logged-in user or is a sub-user
    // The client is authorized if:
    // 1. It's the logged-in user's own client, OR
    // 2. It's a sub-client (parentUserId matches logged-in user's ID)
    const isAuthorized = 
        client.id === userClient.id || 
        client.parentUserId === loggedInUserId;

    if (!isAuthorized) {
        apiResponse.addError(new UnauthorizedError('Unauthorized to access this client'));
        return handleResponse(apiResponse);
    }

    // Build list of client IDs to query
    let clientIdsToQuery: string[] = [clientId];
    
    // If the logged-in user is viewing their own client (parent), include all sub user bookings
    // If viewing a sub user's client, only show that sub user's bookings
    if (client.id === userClient.id && client.parentUserId === null) {
        // This is the parent viewing their own profile - include all sub user bookings
        const subClientList = await getSubClientDropdownList(loggedInUserId);
        const subClientIds = subClientList
            .filter(sub => sub.clientId && sub.clientId !== clientId && sub.isSubUser) // Only sub users, exclude parent
            .map(sub => sub.clientId!)
            .filter((id): id is string => id !== null);
        
        if (subClientIds.length > 0) {
            clientIdsToQuery = [...clientIdsToQuery, ...subClientIds];
        }
    }
    // If client.parentUserId === loggedInUserId, it's a sub user being viewed by parent
    // In this case, only show that specific sub user's bookings (clientIdsToQuery = [clientId])

    const clientUsers = alias(users, 'client_users');
    const therapistUsers = alias(users, 'therapist_users');
    let query: any = getBaseBookingQuery();

    const conditions = [
        inArray(bookings.clientId, clientIdsToQuery)
    ];

    if (body.status && body.status === 'Upcoming') {
        conditions.push(
            gte(bookings.startTime, new Date())
        );
    } else if (body.status && body.status === 'Past') {
        conditions.push(
            lt(bookings.endTime, new Date())
        );
    }

    query = query
        .where(and(...conditions));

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