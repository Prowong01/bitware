import { fail, redirect } from '@sveltejs/kit';
import type { RequestEvent } from './$types';
import { getUserByEmail, getUserByFullName, insertUser } from '@db/operations/user-operation';
import { insertClient } from '@db/operations/client-operation';
import type { NewUserModel } from '@db/models/user-model';
import type { NewClientModel } from '@db/models/client-model';
import { Role } from '@db/models/enum';
import { db } from '@db';
import { generateUniqueVerificationCode, generateCodeExpiration } from '$lib/server/verification';
import { sendVerificationEmail } from '$lib/server/email';
import { validateTurnstileToken } from '$lib/server/turnstile';

export const actions = {
    register: async (event: RequestEvent) => {
        const data = await event.request.formData();

        // Validate Turnstile captcha
        const turnstileToken = data.get('cf-turnstile-response') as string;
        if (!turnstileToken) {
            return fail(400, { captchaError: 'Please complete the captcha verification' });
        }

        const turnstileResult = await validateTurnstileToken(turnstileToken);
        if (!turnstileResult.success) {
            return fail(400, { captchaError: 'Captcha verification failed. Please try again.' });
        }

        const fullNameInput = data.get('name') as string;
        const email = data.get('email') as string;
        const password = data.get('password') as string;

        const fullName = fullNameInput.trim();
        const existingUser = await getUserByEmail(email);

        if (existingUser) {
            return fail(400, { error: 'Email already registered' });
        }

        const existingFullNameUser = await getUserByFullName(fullName);

        if (existingFullNameUser) {
            return fail(400, { error: 'Duplicate name detected. Use your full IC name or contact admin to assist with registration.' });
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let userResponse: any = null;
        const verificationCode = await generateUniqueVerificationCode();
        const codeExpiration = generateCodeExpiration();

        await db.transaction(async (tx) => {
            const user: NewUserModel = {
                fullName: fullName,
                email: email.trim().toLowerCase(),
                password: password.trim(),
                role: Role.USER,
                code: '',
                isSubUser: false,
                isEmailVerified: false,
                emailVerificationCode: verificationCode,
                emailVerificationCodeExpiresAt: codeExpiration,
            }
                
            userResponse = await insertUser(user, tx);

            const newClient: NewClientModel = {
                userId: userResponse.id
            }

            await insertClient(newClient, tx);
        });

        // Send verification email
        try {
            await sendVerificationEmail(userResponse.email, verificationCode, userResponse.fullName, userResponse.id);
        } catch (error) {
            console.error('Failed to send verification email:', error);
            // Continue with redirect even if email fails - user can request resend
        }

        return redirect(302, `/verify-email?userId=${userResponse.id}`);
    }
}

