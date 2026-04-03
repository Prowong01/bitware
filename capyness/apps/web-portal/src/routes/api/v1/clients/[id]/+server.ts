import { ApiResponse } from '$lib/server/response/api-response';
import { UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import type { ClientDetailsModel } from '@db/models/client-model.js';
import { getClientById, getClientByUserId } from '@db/operations/client-operation.js';

export const GET = async (event) => {
	const clientId = event.params.id;
	const apiResponse = new ApiResponse<ClientDetailsModel>();

	if (!event.locals.user) {
		apiResponse.addError(new UnauthorizedError('Unauthorized'));
		return handleResponse(apiResponse);
	}

	// Get the logged-in user's client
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

	apiResponse.setData(client);
	return handleResponse(apiResponse);
};

