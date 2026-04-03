import { ApiResponse } from '$lib/server/response/api-response'
import { UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import type { TherapistDropdownModel } from '@db/models/therapist-model.js'
import { getTherapistDropdownList } from '@db/operations/therapist-operation.js';

export const GET = async (event) => {
    const apiResponse = new ApiResponse<TherapistDropdownModel[]>();
    const therapistId = event.url.searchParams.get("therapistId");

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    const result = await getTherapistDropdownList(therapistId);
    apiResponse.setData(result);

    return handleResponse(apiResponse);
}