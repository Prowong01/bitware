import type { MailDataRequired } from '@sendgrid/mail';
import sgMail from '@sendgrid/mail';
import type { RequestEvent } from './$types.js';
import dotenv from 'dotenv';
import { getAllActiveTherapists } from '@db/operations/therapist-operation';
import type { PageServerLoad } from './$types';
import {
	getSessionTypeDropdownList,
	getAllSessionTypeGroup
} from '@db/operations/sessionType-operation';
import type { TherapistModel } from '@db/models/therapist-model.js';
import { seedData } from '@db/script/seed-data';
import { validateTurnstileToken } from '$lib/server/turnstile';
import { fail } from '@sveltejs/kit';

dotenv.config();

export const actions = {
	submit: async (event: RequestEvent) => {
		const formData = await event.request.formData();

		// Validate Turnstile token
		const turnstileToken = formData.get('cf-turnstile-response') as string;
		if (!turnstileToken) {
			return fail(400, { error: 'Please complete the captcha verification' });
		}
		const turnstileResult = await validateTurnstileToken(turnstileToken);
		if (!turnstileResult.success) {
			return fail(400, { error: 'Captcha verification failed. Please try again.' });
		}

		sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

		const msg: MailDataRequired = {
			to: process.env.SENDGRID_TO_EMAIL!,
			from: process.env.SENDGRID_FROM_EMAIL!,
			subject: `Enquiry from ${formData.get('name')}`,
			text: `Name: ${formData.get('name')}\nEmail: ${formData.get('email')}\nType of Service: ${formData.get('serviceType')}\nMessage: ${formData.get('enquiry')}`
		};

		try {
			await sgMail.send(msg);
		} catch (error) {
			console.error('Error sending email:', error);
		}
	}
};

export const load: PageServerLoad = async () => {
	const therapists: TherapistModel[] = await getAllActiveTherapists();
	const sessionTypesDropdown = await getSessionTypeDropdownList(true);
	const sessionTypesWithPackages = await getAllSessionTypeGroup();

	// await seedData();

	return {
		therapists: therapists,
		sessionTypesDropdown: sessionTypesDropdown,
		sessionTypesWithPackages: sessionTypesWithPackages
	};
};
