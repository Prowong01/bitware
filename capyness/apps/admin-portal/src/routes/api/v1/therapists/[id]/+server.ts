import { ApiResponse } from '$lib/server/response/api-response';
import { CustomError, NotFoundError, UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import { deleteTherapist, getTherapistById } from '@db/operations/therapist-operation';

export const DELETE = async (event) => {
    const therapistId = event.params.id;

    const apiResponse = new ApiResponse<boolean>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    const result = await getTherapistById(therapistId);
    if (!result) {
        apiResponse.addError(new NotFoundError('Therapist not found'));
        return handleResponse(apiResponse);
    }

    try {
        await deleteTherapist(therapistId);
        apiResponse.setData(true);
    } catch (error) {
        console.error('Error deleting therapist:', error);
        apiResponse.addError(new CustomError('Failed to delete therapist'));
    }

    return handleResponse(apiResponse);
}