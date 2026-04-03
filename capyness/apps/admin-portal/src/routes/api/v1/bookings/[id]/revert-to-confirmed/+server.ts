import { ApiResponse } from '$lib/server/response/api-response';
import { BadRequestError, UnauthorizedError } from '$lib/server/response/error';
import { NotFoundError } from '$lib/server/response/error';
import { handleResponse } from '$lib/server/utils/response-handler.js';
import { db } from '@db';
import { BookingStatus } from '@db/models/enum';
import { updateBooking } from '@db/operations/booking-operation';
import { bookings } from '@db/schema';
import { eq } from 'drizzle-orm';

export const PUT = async (event) => {
    const id = event.params.id;
    
    const apiResponse = new ApiResponse<boolean>();

    if (!event.locals.user) {   
        apiResponse.addError(new UnauthorizedError('Unauthorized'));
        return handleResponse(apiResponse);
    }
    
    const result = await db.select()
            .from(bookings)
            .where(eq(bookings.id, id))
            .execute();
    
    if (result.length === 0) {
        apiResponse.addError(new NotFoundError(`Booking with ID ${id} not found.`));
        return handleResponse(apiResponse);
    }
    
    const booking = result[0];
    
    if (booking.status !== BookingStatus.Completed) {
        apiResponse.addError(new BadRequestError(`Booking with ID ${id} cannot be reverted. Only completed bookings can be reverted to confirmed.`));
        return handleResponse(apiResponse);
    }
    
    booking.status = BookingStatus.Confirmed;
    await updateBooking(booking);

    apiResponse.setData(true);
    
    return handleResponse(apiResponse);
}

