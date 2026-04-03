import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { getUserByPasswordResetCode, updateUserPassword } from '@db/operations/user-operation';

function validatePassword(password: unknown): password is string {
    return typeof password === 'string' && password.length >= 6 && password.length <= 255;
}

export const actions: Actions = {
    default: async (event) => {
        const formData = await event.request.formData();
        const emailRaw = formData.get('email');
        const codeRaw = formData.get('code');
        const passwordRaw = formData.get('password');
        const confirmRaw = formData.get('confirmPassword');

        if (
            typeof emailRaw !== 'string' ||
            typeof codeRaw !== 'string' ||
            typeof passwordRaw !== 'string' ||
            typeof confirmRaw !== 'string'
        ) {
            return fail(400, {
                success: false,
                error: 'All fields are required.',
                email: typeof emailRaw === 'string' ? emailRaw.trim() : ''
            });
        }

        const email = emailRaw.trim().toLowerCase();
        const code = codeRaw.trim();
        const password = passwordRaw.trim();
        const confirmPassword = confirmRaw.trim();

        if (!email) {
            return fail(400, { success: false, error: 'Please enter your email address.', field: 'email', email });
        }

        if (!/^\d{6}$/.test(code)) {
            return fail(400, { success: false, error: 'Reset code must be a 6-digit number.', field: 'code', email });
        }

        if (!validatePassword(password)) {
            return fail(400, { success: false, error: 'Password must be between 6 and 255 characters.', field: 'password', email });
        }

        if (password !== confirmPassword) {
            return fail(400, { success: false, error: 'Passwords do not match.', field: 'confirmPassword', email });
        }

        const user = await getUserByPasswordResetCode(email, code);

        if (!user) {
            return fail(400, { success: false, error: 'Invalid or expired reset code.', field: 'code', email });
        }

        try {
            await updateUserPassword(user.id, password, { clearResetCode: true });
        } catch (error) {
            console.error('Error updating password:', error);
            return fail(500, { success: false, error: 'Unable to reset password at this time. Please try again later.', email });
        }

        throw redirect(303, `/login?reset=success&email=${encodeURIComponent(email)}`);
    }
};
