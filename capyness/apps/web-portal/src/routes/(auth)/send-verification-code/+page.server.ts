import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { getUserByEmail, updateEmailVerificationCode } from '@db/operations/user-operation';
import { generateCodeExpiration, generateUniqueVerificationCode } from '$lib/server/verification';
import { sendVerificationEmail } from '$lib/server/email';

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

			if (!user) {
				return fail(400, {
					success: false,
					error: 'No account found with this email address.',
					email
				});
			}

			if (user.isEmailVerified) {
				return fail(400, {
					success: false,
					error: 'This email is already verified. Please log in.',
					email
				});
			}

			const code = await generateUniqueVerificationCode();
			const expiresAt = generateCodeExpiration();

			await updateEmailVerificationCode(user.id, code, expiresAt);
			await sendVerificationEmail(user.email, code, user.fullName ?? '', user.id);
		} catch (error) {
			console.error('Error processing verification request:', error);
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
