/* eslint-disable @typescript-eslint/no-explicit-any */
import { BaseListingResponseModel } from '$lib/server/models/base-model.js';
import type { GetTherapistListingRequestModel } from '$lib/server/models/therapist-model';
import { ApiResponse } from '$lib/server/response/api-response';
import { UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler';
import { type TherapistModel } from '@db/models/therapist-model';
import { getBaseTherapistQuery } from '@db/operations/therapist-operation.js';
import { therapists } from '@db/schema/therapist';
import { users } from '@db/schema/user';
import { and, desc, eq, like } from 'drizzle-orm';


export const POST = async (event) => {
    const body: GetTherapistListingRequestModel = await event.request.json();
    const apiResponse = new ApiResponse<BaseListingResponseModel<TherapistModel>>();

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

    let query: any = getBaseTherapistQuery();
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
        case 'joinDate':
            query = body.isOrderByDesc ? query.orderBy(desc(users.createdAt)) : query.orderBy(users.createdAt);
            break;
        default:
            query = query.orderBy(desc(users.createdAt));
            break;
    }

    const totalCountResult = await query.execute();
    const totalCount = totalCountResult.length;

    query = query
        .limit(body.take)
        .offset(body.skip);

    const queryResult = await query.execute();
    const therapistsList: TherapistModel[] = queryResult.map((row: any) => ({
        id: row.id,
        userId: row.userId,
        imageURL: row.imageURL,
        introduction1: row.introduction1,
        introduction2: row.introduction2,
        introduction3: row.introduction3,
        professionalQualifications: row.professionalQualifications,
        professionalAffiliation: row.professionalAffiliation,
        languages: row.languages,
        name: row.name,
        email: row.email,
        phoneNumber: row.phoneNumber,
        joinDate: row.joinDate.toISOString() // Convert to ISO string for consistency
    }));

    apiResponse.setData(new BaseListingResponseModel<TherapistModel>(totalCount, body.skip, body.take, therapistsList));

    return handleResponse(apiResponse);
}