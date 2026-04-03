// import type { TherapistDropdownModel } from "@db/models/therapist-model";
import { Role } from "@db/models/enum";
import type { PageServerLoad } from "./$types";
import { getTherapistByUserId } from "@db/operations/therapist-operation";
import { getTherapistDropdownList } from '@db/operations/therapist-operation';
import type { TherapistDropdownModel } from "@db/models/therapist-model";

export const load: PageServerLoad = async (event) => {
    // Get current therapist
    const user = event.locals.user;
    if (!user) {
        throw new Error("User not authenticated or therapist ID not found");
    }
    
    const therapist = user.role == Role.THERAPIST ? await getTherapistByUserId(user.id) : null;

    const therapistDropdownList: TherapistDropdownModel[] = await getTherapistDropdownList();

    return { 
        therapist: therapist,
        therapistDropdownList: therapistDropdownList,
    };
}