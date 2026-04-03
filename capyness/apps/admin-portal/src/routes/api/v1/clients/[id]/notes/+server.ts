/* eslint-disable @typescript-eslint/no-explicit-any */
import { type BaseListingRequestModel, BaseListingResponseModel } from '$lib/server/models/base-model.js';
import { ApiResponse } from '$lib/server/response/api-response';
import { UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import type { ClientNoteModel } from '@db/models/clientNote-model.js';
import { getBaseClientNoteQuery } from '@db/operations/clientNote-operation.js';
import { users } from '@db/schema';
import { clientNotes } from '@db/schema/clientNote.js';
import { desc } from 'drizzle-orm';
import { and, eq } from 'drizzle-orm';

export const POST = async (event) => {
    const clientId = event.params.id;
    const body: BaseListingRequestModel= await event.request.json();

    const apiResponse = new ApiResponse<BaseListingResponseModel<ClientNoteModel>>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    let query: any = getBaseClientNoteQuery();

    const totalCountResult = await query.execute();
    const totalCount = totalCountResult.length;

    query = query
        .where(and(eq(clientNotes.clientId, clientId), eq(clientNotes.isDeleted, false)));

    switch (body.orderBy) {
        case 'createdAt':
            query = body.isOrderByDesc ? query.orderBy(desc(clientNotes.createdAt)) : query.orderBy(clientNotes.createdAt);
                break;
        case 'therapist':
            query = body.isOrderByDesc ? query.orderBy(desc(users.fullName)) : query.orderBy(users.fullName);
            break;
        default:
            query = query.orderBy(desc(clientNotes.createdAt));
            break;
    }

    query = query
        .limit(body.take)
        .offset(body.skip);

    const bookingList: ClientNoteModel[] = await query.execute();

    
    apiResponse.setData(new BaseListingResponseModel<ClientNoteModel>(totalCount, body.skip, body.take, bookingList));

    return handleResponse(apiResponse);
}