import { ApiResponse } from '$lib/server/response/api-response';
import { BadRequestError, UnauthorizedError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import { type BookingSlotModel } from '@db/models/booking-model.js';
import { getBookingTimeSlotsForAdmin } from '@db/operations/booking-operation';

export const GET = async (event) => {
    const date = event.url.searchParams.get("date");

    const apiResponse = new ApiResponse<BookingSlotModel[]>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }

    if (!date) {
        apiResponse.addError(new BadRequestError("Date parameter is required"));
        return handleResponse(apiResponse);
    }

    // Use admin version - no time restrictions for admin portal
    const bookingSlots: BookingSlotModel[] = await getBookingTimeSlotsForAdmin(new Date(date));

    apiResponse.setData(bookingSlots);
    return handleResponse(apiResponse);
}