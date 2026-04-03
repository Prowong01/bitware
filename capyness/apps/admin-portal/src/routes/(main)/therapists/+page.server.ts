import type { BaseListingResponseModel } from "$lib/server/models/base-model";
import { GetTherapistListingRequestModel } from "$lib/server/models/therapist-model";
import type { TherapistModel } from "@db/models/therapist-model";
import type { PageServerLoad } from "./$types";
import { type Therapist } from "@db/schema";
import { db } from "@db";
import type { NewUserModel } from "@db/models/user-model";
import { getUserByEmail, insertUser } from "@db/operations/user-operation";
import { Role } from "@db/models/enum";
import { insertTherapist } from "@db/operations/therapist-operation";
import { upload } from "$lib/server/aws/s3";
import { fail } from "@sveltejs/kit";

export const load: PageServerLoad = async (event) => {
    const body: GetTherapistListingRequestModel = new GetTherapistListingRequestModel()
    const response = await event.fetch("/api/v1/therapists", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
    })

    if (!response.ok) {
        throw new Error("Failed to fetch therapists");
    }
    
    const data: BaseListingResponseModel<TherapistModel> = await response.json();

    return {
        therapists: data.data,
        totalCount: data.totalCount,
        skip: data.skip,
        take: data.take
    }
}

export const actions = {
    add: async (event) => {
        const formData = await event.request.formData(); 
        const email = formData.get('email') as string
        
        // Check if the user already exists
        const existingUser = await getUserByEmail(email);
        if (existingUser) {
            return fail(400, { field: "", error: 'Email already registered' });
        }
        
        // Upload Profile Picture
        const image = formData.get('image');
        let imageURL: string | null = null;

        if (image) {
            imageURL = await upload(image, 'therapists');
        }

        await db.transaction(async (tx) => {
            const newUser: NewUserModel = {
                fullName: formData.get('name') as string,
                email: formData.get('email') as string,
                phoneNumber: formData.get('phoneNumber') as string,
                password: formData.get('password') as string,
                isEmailVerified: true,
                role: Role.THERAPIST
            }

            const user = await insertUser(newUser, tx);

            const newTherapist: Therapist = {
                id: crypto.randomUUID(),
                userId: user.id,
                introduction1: formData.get('introduction1') as string,
                introduction2: formData.get('introduction2') as string,
                introduction3: formData.get('introduction3') as string,
                professionalQualifications: formData.get('professionalQualifications') as string,
                professionalAffiliation: formData.get('professionalAffiliation') as string,
                languages: formData.get('languages') as string,
                imageURL: imageURL
            }

            await insertTherapist(newTherapist, tx);
        })
    }
}