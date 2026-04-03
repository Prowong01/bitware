/* eslint-disable @typescript-eslint/no-explicit-any */
import { fail, redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { BaseListingRequestModel } from "$lib/server/models/base-model";
import type { BookingModel } from "@db/models/booking-model";
import type { BaseListingResponseModel } from "$lib/server/models/base-model";
import type { ClientNoteModel } from "@db/models/clientNote-model";
import { getClientById, updateClient } from "@db/operations/client-operation";
import { getClientSessionCount, setClientSessionCount } from "@db/operations/clientSession-operation";
import type { ClientSessionModel } from "@db/models/clientSession-model";
import { getTherapistByUserId, getTherapistDropdownList } from "@db/operations/therapist-operation";
import type { RequestEvent } from "./$types";
import { type ClientNote } from "@db/schema";
import { insertClientNote } from "@db/operations/clientNote-operation";
import { Role } from "@db/models/enum";
import type { TherapistDropdownModel } from "@db/models/therapist-model";
import type { UpdateClientModel } from "@db/models/client-model";
import { bookings, sessionTypes } from "@db/schema";
import { db } from "@db";
import { and, eq, or } from "drizzle-orm";
import { getUserById } from "@db/operations/user-operation";
import { GUEST_SYSTEM_USER_ID } from "@db/script/seed-data";
import { checkBookingByClientIdAndDateTime } from "@db/operations/booking-operation";
import { checkBookingByTherapistIdAndDateTime } from "@db/operations/booking-operation";
import { getTherapistById } from "@db/operations/therapist-operation";
import { sendBookingNotificationEmail } from "$lib/server/email";
import { BookingStatus } from "@db/models/enum";
import type { Booking } from "@db/schema";
import { updateBooking } from "@db/operations/booking-operation";
import { insertBooking } from "@db/operations/booking-operation";
import { getBookingTimeSlotsForAdmin } from "@db/operations/booking-operation";
import type { BookingSlotModel } from "@db/models/booking-model";
import { utcToMalaysia } from "@db/utils/date";
import { getLatestPaymentWithBukkuInvoiceId } from "@db/operations/payment-operation";
import { updateInvoiceReference } from "@db/operations/bukku-operation";

export const load: PageServerLoad = async(event) => {
    const clientId = event.params.id;

    // Get current therapist
    const user = event.locals.user;
    if (!user) {
        throw new Error("User not authenticated or therapist ID not found");
    }
    
    const therapist = user.role == Role.THERAPIST ? await getTherapistByUserId(user.id) : null;

    // Get client details by ID
    const client = await getClientById(clientId);
    if (!client) {
        return redirect(302, '/clients');
    }

    // Get client sessions
    const clientSessionList: ClientSessionModel[] = await getClientSessionCount(clientId);

    // Get client bookings
    const bookingListingRequestModel = new BaseListingRequestModel();
    const bookingResponse = await event.fetch(`/api/v1/clients/${clientId}/bookings`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(bookingListingRequestModel)
    });

    if (!bookingResponse.ok) {
        throw new Error('Failed to fetch client bookings');
    }

    const bookings: BaseListingResponseModel<BookingModel> = await bookingResponse.json();

    // Get client notes
    const noteListingRequestModel = new BaseListingRequestModel();
    const notesResponse = await event.fetch(`/api/v1/clients/${clientId}/notes`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(noteListingRequestModel)
    });

    if (!notesResponse.ok) {
        throw new Error('Failed to fetch client notes');
    }

    const notes: BaseListingResponseModel<ClientNoteModel> = await notesResponse.json();

    // Get therapist dropdown
    const therapistDropdownList: TherapistDropdownModel[] = await getTherapistDropdownList(null); // get all therapists no need client id

    // Get initial time slots for today (admin version - no restrictions)
    const today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of the day
    const timeList: BookingSlotModel[] = await getBookingTimeSlotsForAdmin(today);

    // Get parent user information if parentUserId exists
    let parentName: string | null = null;
    if (client.parentUserId) {
        if (client.parentUserId === GUEST_SYSTEM_USER_ID) {
            parentName = 'Guest';
        } else {
            const parentUser = await getUserById(client.parentUserId);
            parentName = parentUser?.fullName || null;
        }
    }

    // Return (removed dateList - using calendar input)
    return {
        client: client,
        therapist: therapist,
        user: user,
        clientSessions: clientSessionList,
        bookings: bookings.data,
        totalBookingsCount: bookings.totalCount,
        bookingSkip: bookings.skip,
        bookingTake: bookings.take,
        notes: notes.data,
        totalNotesCount: notes.totalCount,
        noteSkip: notes.skip,
        noteTake: notes.take,
        therapistDropdownList: therapistDropdownList,
        timeList: timeList,
        parentName: parentName,
    };
}

export const actions = {
    addNote: async (event: RequestEvent) => {
        const formData = await event.request.formData();
        const therapistId = formData.get("therapistId") as string;
        const clientId = formData.get("clientId") as string;
        const note = formData.get("note") as string;
        
        const existingClient = await getClientById(clientId);
        if (!existingClient) {
            return fail(400, { field: "", error: "Client not found" });
        }

        const newClientNote: ClientNote = {
            id: crypto.randomUUID(),
            clientId: clientId,
            therapistId: therapistId,
            note: note,
            createdAt: new Date(),
            modifiedAt: new Date(),
            isDeleted: false,
            deletedAt: null
        }

        await insertClientNote(newClientNote);

        return redirect(303, '/clients/' + clientId);
    },
    assignTherapist: async (event: RequestEvent) => {
        const formData = await event.request.formData();
        const clientId = formData.get("id") as string;
        const therapistId = formData.get("therapist") as string;

        if (!clientId || !therapistId) {
            return fail(400, { field: "therapist", error: "Therapist is required" });
        }

        try {
            // Get current client to check previous therapistId
            const currentClient = await getClientById(clientId);
            if (!currentClient) {
                return fail(404, { field: "id", error: "Client not found" });
            }

            const previousTherapistId = currentClient.therapistId;
            const hadNoPreviousTherapist = !previousTherapistId;

            await db.transaction(async (tx) => {
                // Update client therapist
                const model: UpdateClientModel = {
                    id: clientId,
                    therapistId: therapistId,
                };
                await updateClient(model, tx);

                // If client previously had no therapist, update all current bookings
                if (hadNoPreviousTherapist) {
                    // Get all active bookings (Confirmed or Checked In status) for this client
                    const currentBookings = await tx
                        .select()
                        .from(bookings)
                        .where(
                            and(
                                eq(bookings.clientId, clientId),
                                or(
                                    eq(bookings.status, BookingStatus.Confirmed),
                                    eq(bookings.status, BookingStatus.CheckedIn)
                                )
                            )
                        )
                        .execute();

                    // Update each booking with the new therapistId
                    for (const booking of currentBookings) {
                        await tx
                            .update(bookings)
                            .set({ therapistId: therapistId })
                            .where(eq(bookings.id, booking.id))
                            .execute();
                    }

                    console.log(`Updated ${currentBookings.length} bookings for client ${clientId} with new therapist ${therapistId}`);
                }
            });

            // Update latest Bukku invoice with therapist name as reference number
            const therapist = await getTherapistById(therapistId);
            if (therapist?.name) {
                const latestPayment = await getLatestPaymentWithBukkuInvoiceId(clientId);
                if (latestPayment?.bukkuInvoiceId) {
                    try {
                        await updateInvoiceReference(latestPayment.bukkuInvoiceId, therapist.name);
                    } catch (err) {
                        console.error(`Failed to update Bukku invoice ${latestPayment.bukkuInvoiceId}:`, err);
                    }
                }
            }
        } catch (error) {
            console.error('Error updating client therapist:', error);
            return fail(500, { field: "therapist", error: "Failed to assign therapist" });
        }

        return redirect(303, '/clients/' + clientId);
    },
    reschedule: async (event) => {
        const formData = await event.request.formData();
        const bookingId = formData.get("id") as string;
        const dateInput = formData.get("date") as string;
        const startMinutes = Number(formData.get("startTime"));
        
        // Parse date from frontend (comes as ISO string from toISOString)
        const dateMalaysia = utcToMalaysia(new Date(dateInput));
        const year = dateMalaysia.getFullYear();
        const month = dateMalaysia.getMonth();
        const day = dateMalaysia.getDate();
        
        // Extract hours and minutes from the startMinutes value
        const startHour = Math.floor(startMinutes / 60);
        const startMinute = startMinutes % 60;
        
        // Create UTC datetime representing the Malaysia time selection
        const startTime = new Date(Date.UTC(year, month, day, startHour - 8, startMinute, 0));
        const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // +1 hour
        
        // Derive date from startTime (start of day in UTC)
        const date = new Date(startTime);
        date.setUTCHours(0, 0, 0, 0);
    
        const result = await db.select()
                .from(bookings)
                .where(eq(bookings.id, bookingId))
                .execute();
            
        if (result.length === 0) {
            return fail(404, { field: "id", error: `Booking not found` });
        }
    
        const booking = result[0];
    
        // Compare UTC times
        const bookingStartTimeUtc = new Date(booking.startTime);
        if (bookingStartTimeUtc.getTime() === startTime.getTime()) {
            return fail(400, { field: "startTime", error: `Booking already has the same start time` });
        }
            
        if (await checkBookingByClientIdAndDateTime(booking.clientId, startTime)) {
            return fail(400, { field: "startTime", error: `Client already has a booking at this time` });
        }
            
        if (booking.therapistId && await checkBookingByTherapistIdAndDateTime(booking.therapistId, startTime)) {
            return fail(400, { field: "startTime", error: `Therapist already has a booking at this time` });
        }
    
        if (booking.status !== BookingStatus.Confirmed) {
            return fail(400, { field: "status", error: `Booking cannot be rescheduled` });
        }
    
        booking.status = BookingStatus.Rescheduled;
    
        const newBooking: Booking = {
            id: crypto.randomUUID(),
            clientId: booking.clientId,
            sessionTypeId: booking.sessionTypeId,
            therapistId: booking.therapistId || null,
            date: date, // Derived from startTime
            startTime: startTime, // Already in UTC
            endTime: endTime, // Already in UTC
            status: BookingStatus.Confirmed,
            createdAt: new Date(),
            remarks: booking.remarks || null,
            mode: booking.mode,
        }
    
        await db.transaction(async (tx) => {
            await updateBooking(booking, tx);
            await insertBooking(newBooking, tx);
        });
    
        // Send email notification for rescheduled booking
        try {
            // Get client name
            const client = await getClientById(booking.clientId);
            const clientName = client?.name || 'Unknown Client';

            // Get session type name
            const sessionType = await db
                .select({ name: sessionTypes.name })
                .from(sessionTypes)
                .where(eq(sessionTypes.id, booking.sessionTypeId))
                .limit(1)
                .execute();
            const sessionTypeName = sessionType[0]?.name || 'Unknown Session Type';

            // Get therapist name if therapistId exists
            let therapistName: string | null = null;
            if (booking.therapistId) {
                const therapist = await getTherapistById(booking.therapistId);
                therapistName = therapist?.name || null;
            }

            // Send email notification (non-blocking - don't throw errors)
            await sendBookingNotificationEmail(
                clientName,
                therapistName,
                sessionTypeName,
                newBooking.startTime, // New UTC date from database
                newBooking.endTime, // New UTC date from database
                newBooking.mode,
                newBooking.remarks,
                true, // isRescheduled
                booking.startTime, // Old UTC date from database
                booking.endTime // Old UTC date from database
            );
        } catch (error) {
            // Log error but don't fail the reschedule
            console.error('Error sending reschedule notification email:', error);
        }
    
        return redirect(303, '/clients/' + booking.clientId);
    },
    updateSessionCount: async (event: RequestEvent) => {
        const user = event.locals.user;
        if (!user || user.role !== Role.SUPERADMIN) {
            return fail(403, { field: "", error: "Only administrators can update session counts" });
        }

        const formData = await event.request.formData();
        const clientId = formData.get("clientId") as string;
        const sessionTypeId = formData.get("sessionTypeId") as string;
        const countStr = formData.get("count") as string;

        if (!clientId || !sessionTypeId || !countStr) {
            return fail(400, { field: "", error: "Missing required fields" });
        }

        const count = parseInt(countStr, 10);
        if (isNaN(count) || count < 0) {
            return fail(400, { field: "count", error: "Count must be a non-negative integer" });
        }

        const existingClient = await getClientById(clientId);
        if (!existingClient) {
            return fail(404, { field: "", error: "Client not found" });
        }

        try {
            await setClientSessionCount(clientId, sessionTypeId, count);
        } catch (error) {
            console.error('Error updating session count:', error);
            return fail(500, { field: "", error: "Failed to update session count" });
        }

        return redirect(303, '/clients/' + clientId);
    }
}