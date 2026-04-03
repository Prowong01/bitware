import type { Actions } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { CountryCode } from '$lib/types/enum';
import axios from 'axios';

export const load: PageServerLoad = async () => {};

export const actions: Actions = {
	submit: async ({ request }) => {
		let countryCode = CountryCode.MY;

		if (request.url.endsWith('.sg')) {
			countryCode = CountryCode.SG;
		}

		const formData = await request.formData();
		const name = formData.get('name');
		const email = formData.get('email');
		const message = formData.get('message');
		const mobileNumber = formData.get('mobileNumber') || '';
		const category = formData.get('category') || 'General Enquiry';

		try {
			const response = await axios.post(
				'https://nandos.freshdesk.com/api/v2/tickets',
				{
					name: name,
					description: message,
					subject: `${countryCode === CountryCode.MY ? 'NandosMY' : 'NandosSG'} - ${category}`,
					email: email,
					priority: 1,
					status: 2,
					phone: mobileNumber !== '' ? mobileNumber : undefined,
					source: countryCode === CountryCode.MY ? 100 : 101,
					custom_fields: {
						cf_type_of_category: category
					}
				},
				{
					headers: {
						'Content-Type': 'application/json',
						Authorization: `Basic ${process.env.FRESHDESK_API_KEY}`
					}
				}
			);

			if (response.status === 201) {
				return { success: true, message: 'Your enquiry has been submitted successfully.' };
			} else {
				return {
					success: false,
					message: 'There was an error submitting your enquiry. Please try again later.'
				};
			}
		} catch (error) {
			console.error('Error submitting contact us form:', error);
			return {
				success: false,
				message: 'There was an error submitting your enquiry. Please try again later.'
			};
		}
	}
};
