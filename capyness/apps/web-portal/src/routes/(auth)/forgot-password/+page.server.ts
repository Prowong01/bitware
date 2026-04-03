import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { getUserByEmail, setPasswordResetCode } from '@db/operations/user-operation';
import { generateCodeExpiration, generateUniquePasswordResetCode } from '$lib/server/verification';
import { sendPasswordResetEmail } from '$lib/server/email';

export const actions: Actions = {
    default: async (event) => {
        const formData = await event.request.formData();
        const emailRaw = formData.get('email');

        if (typeof emailRaw !== 'string' || emailRaw.trim() === '') {
            return fail(400, {
                success: false,
                error: 'Please enter your email address.',
                email: typeof emailRaw === 'string' ? emailRaw.trim() : ''
            });
        }

        const email = emailRaw.trim().toLowerCase();

        try {
            const user = await getUserByEmail(email);

            if (user) {
                const code = await generateUniquePasswordResetCode();
                const expiresAt = generateCodeExpiration();

                await setPasswordResetCode(user.id, code, expiresAt);
                await sendPasswordResetEmail(email, code, user.fullName ?? '');
            }
        } catch (error) {
            console.error('Error processing password reset request:', error);
            return fail(500, {
                success: false,
                error: 'We could not process your request at this time. Please try again later.',
                email
            });
        }

        return {
            success: true,
            email
        };
    }
};
