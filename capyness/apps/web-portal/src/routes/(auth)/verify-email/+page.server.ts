import { fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { getUserById, getUserByEmail, verifyUserEmail, updateEmailVerificationCode } from '@db/operations/user-operation';
import { generateUniqueVerificationCode, generateCodeExpiration, isCodeExpired } from '$lib/server/verification';
import { sendVerificationEmail } from '$lib/server/email';

export const load: PageServerLoad = async (event) => {
    const userId = event.url.searchParams.get('userId');
    const email = event.url.searchParams.get('email');
    const verified = event.url.searchParams.get('verified') === 'true';

    let user = null;

    if (userId) {
        user = await getUserById(userId);
    } else if (email) {
        user = await getUserByEmail(email);
    }

    // If no params provided, send user to request a code
    if (!userId && !email) {
        return redirect(302, '/send-verification-code');
    }

    // If params provided but user not found, redirect to register
    if (!user) {
        return redirect(302, '/register');
    }

    // If already verified, redirect to login (unless showing success)
    if (user.isEmailVerified && !verified) {
        return redirect(302, '/login');
    }

    return {
        userId: user.id,
        email: user.email,
        fullName: user.fullName
    };
};

export const actions: Actions = {
    verify: async (event) => {
        const data = await event.request.formData();
        const userId = data.get('userId') as string;
        const code = data.get('code') as string;

        if (!userId || !code) {
            return fail(400, { error: 'Missing userId or code' });
        }

        // Validate code format (6 digits)
        if (!/^\d{6}$/.test(code)) {
            return fail(400, { error: 'Invalid code format. Please enter a 6-digit code.' });
        }

        const user = await getUserById(userId);

        if (!user) {
            return fail(400, { error: 'User not found' });
        }

        // Check if already verified
        if (user.isEmailVerified) {
            return redirect(302, '/login');
        }

        // Verify code matches user's code AND userId (prevents code collision)
        // Check if code matches and is not expired
        if (!user.emailVerificationCode || user.emailVerificationCode !== code) {
            return fail(400, { error: 'Invalid verification code. Please check and try again.' });
        }

        if (isCodeExpired(user.emailVerificationCodeExpiresAt)) {
            return fail(400, { error: 'Verification code has expired. Please request a new code.' });
        }

        // Verify the email
        await verifyUserEmail(userId);

        return redirect(302, `/verify-email?verified=true&userId=${encodeURIComponent(userId)}`);
    },

    resend: async (event) => {
        const data = await event.request.formData();
        const userId = data.get('userId') as string;

        if (!userId) {
            return fail(400, { error: 'Missing userId' });
        }

        const user = await getUserById(userId);

        if (!user) {
            return fail(400, { error: 'User not found' });
        }

        // Check if already verified
        if (user.isEmailVerified) {
            return redirect(302, '/login');
        }

        // Generate new code and expiration
        const newCode = await generateUniqueVerificationCode();
        const newExpiration = generateCodeExpiration();

        // Update user with new code
        await updateEmailVerificationCode(userId, newCode, newExpiration);

        // Send new verification email
        try {
            await sendVerificationEmail(user.email, newCode, user.fullName, user.id);
            return { success: true, message: 'Verification code sent successfully. Please check your email.' };
        } catch (error) {
            console.error('Failed to send verification email:', error);
            return fail(500, { error: 'Failed to send verification email. Please try again later.' });
        }
    }
};

