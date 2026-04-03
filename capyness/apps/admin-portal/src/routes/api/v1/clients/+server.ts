/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseListingResponseModel } from '$lib/server/models/base-model.js';
import type { GetClientListingRequestModel } from '$lib/server/models/client-model';
import { ApiResponse } from '$lib/server/response/api-response';
import { handleResponse } from '$lib/server/utils/response-handler';
import type { ClientModel } from '@db/models/client-model.js';
import { clients } from '@db/schema/client.js';
import { therapists } from '@db/schema/therapist';
import { users } from '@db/schema/user';
import { and, desc, eq, like } from 'drizzle-orm';
import { alias } from 'drizzle-orm/mysql-core';
import { getBaseClientQuery } from '@db/operations/client-operation';
import { UnauthorizedError } from '$lib/server/response/error';
import { GUEST_SYSTEM_USER_ID } from '@db/script/seed-data';


export const POST = async (event) => {
    const body: GetClientListingRequestModel = await event.request.json();
    const apiResponse = new ApiResponse<BaseListingResponseModel<ClientModel>>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    const conditions = [
        eq(users.isDeleted, false)
    ];

    if (body.searchString) {
        conditions.push(
            like(users.fullName, `%${body.searchString}%`)
        );
    }

    const therapistUsers = alias(users, 'therapist_users');

    let query: any = getBaseClientQuery();
    query = query.where(and(...conditions));

    switch (body.orderBy) {
        case 'name':
            query = body.isOrderByDesc ? query.orderBy(desc(users.fullName)) : query.orderBy(users.fullName);
            break;
        case 'email':
            query = body.isOrderByDesc ? query.orderBy(desc(users.email)) : query.orderBy(users.email);
            break;
        case 'phone':
            query = body.isOrderByDesc ? query.orderBy(desc(users.phoneNumber)) : query.orderBy(users.phoneNumber);
            break;
        case 'nationality':
            query = body.isOrderByDesc ? query.orderBy(desc(users.nationality)) : query.orderBy(users.nationality);
            break;
        case 'consentFormStatus':
            query = body.isOrderByDesc ? query.orderBy(desc(clients.isConsentFormSigned)) : query.orderBy(clients.isConsentFormSigned);
            break;
        case 'therapist':
            query = body.isOrderByDesc ? query.orderBy(desc(therapistUsers.fullName)) : query.orderBy(therapistUsers.fullName);
            break;
        case 'createdAt':
            query = body.isOrderByDesc ? query.orderBy(desc(users.createdAt)) : query.orderBy(users.createdAt);
            break;
        default:
            query = query.orderBy(desc(users.fullName));
            break;
    }

    const totalCountResult = await query.execute();
    const totalCount = totalCountResult.length;

    query = query
        .limit(body.take)
        .offset(body.skip);

    const queryResult = await query.execute();
    const clientsList: ClientModel[] = queryResult.map((row: any) => {
        // Determine parent name: if parentUserId is GUEST_SYSTEM_USER_ID, show "Guest", otherwise show parent name
        let parentName: string | null = null;
        if (row.parentUserId) {
            if (row.parentUserId === GUEST_SYSTEM_USER_ID) {
                parentName = 'Guest';
            } else {
                parentName = row.parentName;
            }
        }

        return {
            id: row.id,
            name: row.name,
            gender: row.gender,
            nationality: row.nationality,
            email: row.email,
            phoneNumber: row.phoneNumber,
            therapist: row.therapist,
            consentFormStatus: row.consentFormStatus,
            createdAt: row.createdAt,
            parentUserId: row.parentUserId,
            parentName: parentName
        };
    });

    apiResponse.setData(new BaseListingResponseModel<ClientModel>(totalCount, body.skip, body.take, clientsList));

    return handleResponse(apiResponse);
}