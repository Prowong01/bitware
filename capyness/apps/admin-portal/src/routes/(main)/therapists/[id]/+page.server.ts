import { fail, redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { getTherapistById, updateTherapist } from "@db/operations/therapist-operation";
import { db } from "@db";
import { therapists, users } from "@db/schema";
import { and, eq } from "drizzle-orm";
import { updateUser } from "@db/operations/user-operation";
import { upload } from "$lib/server/aws/s3";
// Removed date list imports - using calendar input instead
import type { LeavePeriod, LeaveType } from "@db/models/enum";
import { checkExistingTherapistBlock, insertTherapistBlock } from "@db/operations/therapistBlock-operation";
import type { NewTherapistBlockModel } from "@db/models/therapistBlock-model";
// import { BaseListingRequestModel, BaseListingResponseModel } from "$lib/server/models/base-model";
// import type { BookingModel } from "@db/models/booking-model";

export const load: PageServerLoad = async(event) => {
    const therapistId = event.params.id;

    // Get therapist details by ID
    const therapist = await getTherapistById(therapistId);
    if (!therapist) {
        return redirect(302, '/therapists');
    }

    // Get therapist bookings
    // const bookingListingRequestModel = new BaseListingRequestModel();
    // const bookingResponse = await event.fetch(`/api/v1/therapists/${therapistId}/bookings`, {
    //     method: 'POST',
    //     headers: {
    //         'Content-Type': 'application/json'
    //     },
    //     body: JSON.stringify(bookingListingRequestModel)
    // });

    // if (!bookingResponse.ok) {
    //     throw new Error('Failed to fetch therapist bookings');
    // }

    // const bookings: BaseListingResponseModel<BookingModel> = await bookingResponse.json();

    // Return therapist details
    
    // Removed dateList - using calendar input instead

    return {
        therapist: therapist,
        // bookings: bookings.data,
        // totalBookingsCount: bookings.totalCount,
        // bookingSkip: bookings.skip,
        // bookingTake: bookings.take,
    };
}

export const actions = {
    update: async (event) => {
        const formData = await event.request.formData();
        const therapistId = formData.get('id') as string;
        const image = formData.get('image') as File;

        const existingTherapist = await db.select()
            .from(therapists)
            .leftJoin(users, eq(therapists.userId, users.id))
            .where(and(
                eq(therapists.id, therapistId),
                eq(users.isDeleted, false)
            ))
            .limit(1)
            .execute();

        if (existingTherapist.length === 0) {
            return fail(404, { field: "", error: 'Therapist not found' });
        }

        // Handle image upload if provided
        let imageURL: string | null = null;
        if (image!.size > 0) {
            imageURL = await upload(image, 'therapists');
        }

        existingTherapist[0].users!.fullName = formData.get('name') as string;
        existingTherapist[0].users!.email = formData.get('email') as string;
        existingTherapist[0].users!.phoneNumber = formData.get('phoneNumber') as string;
        existingTherapist[0].therapists.imageURL = imageURL ?? existingTherapist[0].therapists.imageURL;
        existingTherapist[0].therapists.introduction1 = formData.get('introduction1') as string;
        existingTherapist[0].therapists.introduction2 = formData.get('introduction2') as string;
        existingTherapist[0].therapists.introduction3 = formData.get('introduction3') as string;
        existingTherapist[0].therapists.professionalQualifications = formData.get('professionalQualifications') as string;
        existingTherapist[0].therapists.professionalAffiliation = formData.get('professionalAffiliation') as string;
        existingTherapist[0].therapists.languages = formData.get('languages') as string;
        existingTherapist[0].therapists.calendarColor = formData.get('calendarColor') as string || null;

        await db.transaction(async (tx) => {
            await updateUser(existingTherapist[0].users!, tx);
            await updateTherapist(existingTherapist[0].therapists!, tx);
        })

        return redirect(303, `/therapists/${therapistId}`);
    },
    block: async (event) => {
        const formData = await event.request.formData();
        const therapistId = formData.get('id') as string;
        const date = new Date(formData.get('date') as string)
        const leaveType = formData.get('leaveType') as LeaveType;
        const leavePeriod = formData.get('leavePeriod') as LeavePeriod;
        const reason: string | null = formData.get('reason') as string || null;

        if(await checkExistingTherapistBlock(therapistId, date, leavePeriod)) {
            console.error("Therapist block already exists for this date and period");
            return fail(400, { field: "", error: "Therapist block already exists for this date and period" });
        }

        const newTherapistBlock: NewTherapistBlockModel = {
            therapistId: therapistId,
            date: date,
            leaveType: leaveType,
            leavePeriod: leavePeriod,
            reason: reason
        }

        await insertTherapistBlock(newTherapistBlock);

        return redirect(303, `/therapists/${therapistId}`);
    }
}