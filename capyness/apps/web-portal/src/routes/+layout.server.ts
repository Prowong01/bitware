import type { LayoutServerLoad } from './$types.js';
import type { UserProfileModel } from "$lib/server/models/user-model.js";
import { getClientByUserId } from '@db/operations/client-operation';

export const load: LayoutServerLoad = async (event) => {
    let user: UserProfileModel | null = null;
    let canBook = true;

    if (event.locals.user) {
        user = {
            id: event.locals.user.id,
            email: event.locals.user.email,
            fullName: event.locals.user.fullName,
            role: event.locals.user.role
        }

        if (event.locals.user.role === 'user') {
            const client = await getClientByUserId(event.locals.user.id);
            canBook = !!(client?.isFormFilled && client?.consentFormStatus);
        }
    }

    return {
        user,
        canBook
    };
}