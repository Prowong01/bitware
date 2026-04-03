import { ApiResponse } from '$lib/server/response/api-response';
import { CustomError, NotFoundError, UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import { deleteClient, getClientById } from '@db/operations/client-operation';
import type { ClientDetailsModel } from '@db/models/client-model.js';

export const GET = async (event) => {
    const clientId = event.params.id;

    const apiResponse = new ApiResponse<ClientDetailsModel>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    const result = await getClientById(clientId);
    if (!result) {
        apiResponse.addError(new NotFoundError('Client not found'));
        return handleResponse(apiResponse);
    }

    apiResponse.setData(result);
    return handleResponse(apiResponse);
}

export const DELETE = async (event) => {
    const clientId = event.params.id;

    const apiResponse = new ApiResponse<boolean>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    const result = await getClientById(clientId);
    if (!result) {
        apiResponse.addError(new NotFoundError('Client not found'));
        return handleResponse(apiResponse);
    }

    try {
        await deleteClient(clientId);
        apiResponse.setData(true);
    } catch (error) {
        console.error('Error deleting client:', error);
        apiResponse.addError(new CustomError('Failed to delete client'));
    }

    return handleResponse(apiResponse);
}

