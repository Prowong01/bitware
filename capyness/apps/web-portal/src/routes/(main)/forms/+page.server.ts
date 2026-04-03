import { getUserByEmail, insertUser, updateUser } from '@db/operations/user-operation';
import type { Actions, PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { db } from '@db';
import { clients, users, type Client } from '@db/schema';
import { eq } from 'drizzle-orm';
import type { NewClientModel, UpdateClientModel } from '@db/models/client-model';
import type { NewUserModel } from '@db/models/user-model';
import { Language, Role, type Gender } from '@db/models/enum';
import { getClientById, insertClient, updateClient } from '@db/operations/client-operation';
import { formatPhoneNumber } from '$lib/utils';
import { PDFDocument, rgb } from 'pdf-lib';
import path from 'node:path';
import fs from 'node:fs';
import { format } from 'date-fns';
import { upload } from '$lib/server/aws/s3';
import { createContact, getContacts } from '$lib/server/bukku/bukku';
import dotenv from 'dotenv';

dotenv.config();

// Helper function to get PDF path based on environment
function getConsentFormPdfPath(): string {
	if (process.env.ENVIRONMENT === 'development') {
		return path.join(
			process.cwd(),
			'static',
			'files',
			'Capyness Consent Form with Signature Field.pdf'
		);
	} else {
		return path.join(
			process.cwd(),
			'apps',
			'web-portal',
			'static',
			'files',
			'Capyness Consent Form with Signature Field.pdf'
		);
	}
}

// Helper function to process signature and generate signed PDF
async function processSignatureAndUploadPdf(
	signatureBytes: ArrayBuffer,
	userName: string,
	userId: string
): Promise<string> {
	const pdfPath = getConsentFormPdfPath();
	const pdfBytes = fs.readFileSync(pdfPath);
	const pdfDoc = await PDFDocument.load(pdfBytes);

	const pages = pdfDoc.getPages();
	const lastPage = pages[pages.length - 1];
	const signatureImage = await pdfDoc.embedPng(signatureBytes);

	const date = format(new Date(), 'dd/MM/yyyy');

	lastPage.drawImage(signatureImage, {
		x: 160,
		y: 130,
		width: 120,
		height: 50
	});

	lastPage.drawText(userName, { x: 170, y: 110, size: 12, color: rgb(0, 0, 0) });
	lastPage.drawText(date, { x: 450, y: 140, size: 12, color: rgb(0, 0, 0) });

	const outputBytes = await pdfDoc.save();
	const customName = `${userId}-${userName}-consent-form-signed.pdf`;

	return await upload(outputBytes, 'consent-forms', customName);
}

export const load: PageServerLoad = async (event) => {
	// Check if we're in "add dependent" mode
	const mode = event.url.searchParams.get('mode');
	if (mode === 'add') {
		// Adding new dependent - no existing client to fetch
		return {
			status: {
				isConsentFormSigned: false,
				isDetailsFormFilled: false
			},
			clientId: null,
			isAddMode: true
		};
	}

	// extract clientId from URL
	const clientId = event.url.searchParams.get('clientId') ?? event.locals.user!.id;

	// if no clientId at all -> redirect back to profile
	if (!clientId) {
		throw redirect(302, '/profile');
	}

	const client = await getClientById(clientId);

	const status = {
		isConsentFormSigned: client!.consentFormStatus,
		isDetailsFormFilled: client!.detailsFormStatus
	};

	return {
		status,
		clientId,
		isAddMode: false
	};
};

export const actions: Actions = {
	update: async (event) => {
		const formData = await event.request.formData();
		const clientId = formData.get('clientId') as string;

		const result = await db
			.select()
			.from(clients)
			.where(eq(clients.id, clientId))
			.leftJoin(users, eq(clients.userId, users.id))
			.execute();

		if (result.length === 0) {
			return fail(400, {
				field: '',
				error: 'Client not found'
			});
		}

		const client = result[0];

		const gender = formData.get('gender') as Gender | null;

		const nationality = formData.get('nationality') as string;
		if (!nationality) {
			return fail(400, {
				field: 'nationality',
				error: 'Nationality is required'
			});
		}

		const ic = formData.get('ic') as string;
		if (!ic) {
			return fail(400, {
				field: 'ic',
				error: 'IC/Passport Number is required'
			});
		}

		// Validate IC format (12 digits required for Bukku)
		const isMalaysian = nationality.toLowerCase().includes('malaysian');
		const cleanIc = ic.replace(/-/g, '');
		if (isMalaysian && !/^\d{12}$/.test(cleanIc)) {
			return fail(400, {
				field: 'ic',
				error: 'IC must be exactly 12 digits (e.g., 901231125678)'
			});
		}

		const phoneNumber = formData.get('phoneNumber') as string;
		if (!phoneNumber) {
			return fail(400, {
				field: 'phoneNumber',
				error: 'Phone number is required'
			});
		}

		if (!formatPhoneNumber(phoneNumber)) {
			return fail(400, {
				field: 'phoneNumber',
				error: 'Invalid phone number format'
			});
		}

		const location = formData.get('location') as string;
		if (!location) {
			return fail(400, {
				field: 'location',
				error: 'Location is required'
			});
		}

		const occupation = formData.get('occupation') as string;
		if (!occupation) {
			return fail(400, {
				field: 'occupation',
				error: 'Occupation is required'
			});
		}

		const reasonForService = formData.get('reason') as string;
		if (!reasonForService) {
			return fail(400, {
				field: 'reason',
				error: 'Reason for service is required'
			});
		}

		const preferredLanguageList: Language[] = [];

		if (formData.get('isEnglish')) {
			preferredLanguageList.push(Language.English);
		}

		if (formData.get('isChinese')) {
			preferredLanguageList.push(Language.Mandarin);
		}

		if (formData.get('isMalay')) {
			preferredLanguageList.push(Language.Malay);
		}

		if (preferredLanguageList.length == 0) {
			return fail(400, {
				field: 'languages',
				error: 'Please select at least one preferred language'
			});
		}

		const preferredLanguage = preferredLanguageList.join(', ');

		const emergencyContactName = formData.get('eContactName') as string;
		if (!emergencyContactName) {
			return fail(400, {
				field: 'eContactName',
				error: 'Emergency contact name is required'
			});
		}

		const emergencyContactPhone = formData.get('eContactNumber') as string;
		if (!emergencyContactPhone) {
			return fail(400, {
				field: 'eContactNumber',
				error: 'Emergency contact phone number is required'
			});
		}

		if (!formatPhoneNumber(emergencyContactPhone)) {
			return fail(400, {
				field: 'eContactNumber',
				error: 'Invalid phone number format'
			});
		}

		const emergencyContactRelationship = formData.get('eContactRelationship') as string;
		if (!emergencyContactRelationship) {
			return fail(400, {
				field: 'eContactRelationship',
				error: 'Emergency contact relationship is required'
			});
		}

		// Create contact in Bukku first to get the contact ID
		let bukkuContactId: string | null = null;
		try {
			const bukkuContactResponse = await getContacts(client.users!.fullName || '');
			if (bukkuContactResponse.paging.total > 0) {
				for (const contact of bukkuContactResponse.contacts) {
					if (contact.legal_name.toLowerCase() === client.users!.fullName?.toLowerCase()
					&& contact.reg_no === cleanIc) {
						bukkuContactId = contact.id.toString();
						break;
					}
				}
			}
			
			// If no matching contact found, create a new one
			if (!bukkuContactId) {
				const bukkuResponse = await createContact(
					client.users!.fullName,
					client.users!.email,
					formatPhoneNumber(phoneNumber)!,
					cleanIc,
					nationality
				);
				bukkuContactId = bukkuResponse.contact.id.toString();
			}
		} catch (error) {
			console.error('Error creating Bukku contact:', error);
			// Don't fail the whole operation if Bukku API fails
		}

		const heardAboutUs = formData.get('heardAboutUs') as string | null;
		const heardAboutUsOther = formData.get('heardAboutUsOther') as string | null;

		// If "Other" is selected, use the free-text value; otherwise use the selected option
		const heardAboutUsValue =
			heardAboutUs === 'Other' && heardAboutUsOther
				? heardAboutUsOther.trim()
				: heardAboutUs?.trim() || null;

		const updateClientModel: UpdateClientModel = {
			id: client.clients.id,
			gender: gender,
			nationality: nationality,
			ic: ic,
			location: location,
			occupation: occupation,
			reasonForService: reasonForService,
			preferredLanguage: preferredLanguage,
			emergencyContactName: emergencyContactName,
			emergencyContactPhone: formatPhoneNumber(emergencyContactPhone),
			emergencyContactRelationship: emergencyContactRelationship,
			isDetailsFormFilled: true,
			heardAboutUs: heardAboutUsValue
		};

		client.users!.phoneNumber = formatPhoneNumber(phoneNumber);
		if (bukkuContactId) {
			client.users!.bukkuContactId = bukkuContactId;
		}

		try {
			await db.transaction(async (tx) => {
				await updateClient(updateClientModel, tx);
				await updateUser(client.users!, tx);
			});
		} catch (error) {
			console.error('Error updating client details:', error);

			return fail(400, {
				field: '',
				error: 'Failed to update client details'
			});
		}

		return redirect(302, '/forms');
	},
	sign: async (event) => {
		const formData = await event.request.formData();
		const signature = formData.get('signature') as File;
		const clientId = formData.get('clientId') as string;

		const result = await db
			.select()
			.from(clients)
			.where(eq(clients.id, clientId))
			.leftJoin(users, eq(clients.userId, users.id))
			.execute();

		if (result.length === 0) {
			return fail(400, { field: '', error: 'Client not found' });
		}

		const client = result[0];
		if (!signature) {
			return fail(400, { field: 'signature', error: 'Signature missing' });
		}

		const signatureBytes = await signature.arrayBuffer();

		// Load consent form
		let pdfPath: string = '';

		if (process.env.ENVIRONMENT === 'development') {
			pdfPath = path.join(
				process.cwd(),
				'static',
				'files',
				'Capyness Consent Form with Signature Field.pdf'
			);
		} else {
			pdfPath = path.join(
				process.cwd(),
				'apps',
				'web-portal',
				'static',
				'files',
				'Capyness Consent Form with Signature Field.pdf'
			);
		}

		const pdfBytes = fs.readFileSync(pdfPath);
		const pdfDoc = await PDFDocument.load(pdfBytes);

		const pages = pdfDoc.getPages();
		const lastPage = pages[pages.length - 1]; // 👈 safer than hardcoding pages[1]
		const signatureImage = await pdfDoc.embedPng(signatureBytes);

		const name = client.users?.fullName ?? '';
		const date = format(new Date(), 'dd/MM/yyyy');

		lastPage.drawImage(signatureImage, {
			x: 160,
			y: 130,
			width: 120,
			height: 50
		});

		lastPage.drawText(name, { x: 170, y: 110, size: 12, color: rgb(0, 0, 0) });
		lastPage.drawText(date, { x: 450, y: 140, size: 12, color: rgb(0, 0, 0) });

		const outputBytes = await pdfDoc.save();
		const customName = `${client.users?.id}-${client.users?.fullName}-consent-form-signed.pdf`;

		const fileUrl = await upload(outputBytes, 'consent-forms', customName);

		const updateClientModel: UpdateClientModel = {
			id: client.clients.id,
			consentFormURL: fileUrl,
			isConsentFormSigned: true
		};

		try {
			await updateClient(updateClientModel);
		} catch (error) {
			console.error('Error updating client consent form:', error);
			return fail(400, { field: '', error: 'Failed to update client consent form' });
		}

		return redirect(302, '/forms');
	},

	// Add new dependent (creates user + client + signs consent in one flow)
	addDependent: async (event) => {
		try {
			const formData = await event.request.formData();

			// Extract name and email for new dependent
			const name = formData.get('name') as string;
			if (!name) {
				return fail(400, { field: 'name', error: 'Name is required' });
			}

			const email = formData.get('email') as string;
			if (!email) {
				return fail(400, { field: 'email', error: 'Email is required' });
			}

			// Check if email already exists
			const existingUser = await getUserByEmail(email);
			if (existingUser) {
				return fail(400, { field: 'email', error: 'Email already registered' });
			}

			const gender = formData.get('gender') as Gender | null;
			if (!gender) {
				return fail(400, { field: 'gender', error: 'Gender is required' });
			}

			const nationality = formData.get('nationality') as string;
			if (!nationality) {
				return fail(400, { field: 'nationality', error: 'Nationality is required' });
			}

			const ic = formData.get('ic') as string;
			if (!ic) {
				return fail(400, { field: 'ic', error: 'IC/Passport Number is required' });
			}

			// Validate Malaysian IC format (12 digits)
			const isMalaysian = nationality.toLowerCase().includes('malaysian');
			const cleanIc = ic.replace(/-/g, '');
			if (isMalaysian && !/^\d{12}$/.test(cleanIc)) {
				return fail(400, {
					field: 'ic',
					error: 'Malaysian IC must be exactly 12 digits (e.g., 901231125678)'
				});
			}

			const phoneNumber = formData.get('phoneNumber') as string;
			if (!phoneNumber) {
				return fail(400, { field: 'phoneNumber', error: 'Phone number is required' });
			}

			if (!formatPhoneNumber(phoneNumber)) {
				return fail(400, { field: 'phoneNumber', error: 'Invalid phone number format' });
			}

			const location = formData.get('location') as string;
			if (!location) {
				return fail(400, { field: 'location', error: 'Location is required' });
			}

			const occupation = formData.get('occupation') as string;
			if (!occupation) {
				return fail(400, { field: 'occupation', error: 'Occupation is required' });
			}

			const reasonForService = formData.get('reason') as string;
			if (!reasonForService) {
				return fail(400, { field: 'reason', error: 'Reason for service is required' });
			}

			// Process preferred languages
			const preferredLanguageList: Language[] = [];
			if (formData.get('isEnglish')) preferredLanguageList.push(Language.English);
			if (formData.get('isChinese')) preferredLanguageList.push(Language.Mandarin);
			if (formData.get('isMalay')) preferredLanguageList.push(Language.Malay);

			if (preferredLanguageList.length === 0) {
				return fail(400, {
					field: 'languages',
					error: 'Please select at least one preferred language'
				});
			}

			const preferredLanguage = preferredLanguageList.join(', ');

			const emergencyContactName = formData.get('eContactName') as string;
			if (!emergencyContactName) {
				return fail(400, { field: 'eContactName', error: 'Emergency contact name is required' });
			}

			const emergencyContactPhone = formData.get('eContactNumber') as string;
			if (!emergencyContactPhone) {
				return fail(400, {
					field: 'eContactNumber',
					error: 'Emergency contact phone number is required'
				});
			}

			if (!formatPhoneNumber(emergencyContactPhone)) {
				return fail(400, { field: 'eContactNumber', error: 'Invalid phone number format' });
			}

			const emergencyContactRelationship = formData.get('eContactRelationship') as string;
			if (!emergencyContactRelationship) {
				return fail(400, {
					field: 'eContactRelationship',
					error: 'Emergency contact relationship is required'
				});
			}

			const heardAboutUs = formData.get('heardAboutUs') as string | null;
			const heardAboutUsOther = formData.get('heardAboutUsOther') as string | null;
			const heardAboutUsValue =
				heardAboutUs === 'Other' && heardAboutUsOther
					? heardAboutUsOther.trim()
					: heardAboutUs?.trim() || null;

			// Get signature
			const signature = formData.get('signature') as File;
			if (!signature) {
				return fail(400, { field: 'signature', error: 'Signature is required' });
			}

			const signatureBytes = await signature.arrayBuffer();

			// Generate password: MMM + initials + YYYY
			const now = new Date();
			const month = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
			const year = now.getFullYear();
			const initials = name
				.split(' ')
				.filter(Boolean)
				.map((n) => n[0].toUpperCase())
				.join('');
			const password = `${month}${initials}${year}`;

			const code = crypto.randomUUID();
			const parentUserId = event.locals.user!.id;

			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			let userResponse: any;
			let clientId: string;

			await db.transaction(async (tx) => {
				// Create user
				const user: NewUserModel = {
					fullName: name.trim(),
					email: email.trim().toLowerCase(),
					phoneNumber: formatPhoneNumber(phoneNumber),
					password: password.trim(),
					role: Role.USER,
					code,
					isEmailVerified: true,
					isSubUser: true,
					parentUserId,
					emailVerificationCode: null,
					emailVerificationCodeExpiresAt: null
				};

				userResponse = await insertUser(user, tx);

				// Create client
				const createClient: NewClientModel = {
					userId: userResponse.id
				};

				const clientRecord = await insertClient(createClient, tx);
				clientId = clientRecord.id;

				// Process signature and upload PDF
				const fileUrl = await processSignatureAndUploadPdf(
					signatureBytes,
					name.trim(),
					userResponse.id
				);

				// Update client with all details and consent form
				const newClient: Client = {
					id: clientId,
					userId: userResponse.id,
					ic: ic,
					gender: gender,
					nationality: nationality,
					location: location,
					occupation: occupation,
					reasonForService: reasonForService,
					preferredLanguage: preferredLanguage,
					emergencyContactName: emergencyContactName,
					emergencyContactPhone: formatPhoneNumber(emergencyContactPhone),
					emergencyContactRelationship: emergencyContactRelationship,
					therapistId: null,
					signatureURL: null,
					consentFormURL: fileUrl,
					isDetailsFormFilled: true,
					isConsentFormSigned: true,
					hasPurchasedMentalHealthScreening: false,
					hasPurchasedFirstTrial: false,
					heardAboutUs: heardAboutUsValue
				};

				await tx.update(clients).set(newClient).where(eq(clients.id, clientId)).execute();
			});

			return { success: true };
		} catch (err) {
			console.error('Add dependent error:', err);
			return fail(400, { field: '', error: 'Failed to add dependent' });
		}
	},

	// Submit for existing client (updates details + signs consent in one flow)
	submit: async (event) => {
		const formData = await event.request.formData();
		const clientId = formData.get('clientId') as string;

		const result = await db
			.select()
			.from(clients)
			.where(eq(clients.id, clientId))
			.leftJoin(users, eq(clients.userId, users.id))
			.execute();

		if (result.length === 0) {
			return fail(400, { field: '', error: 'Client not found' });
		}

		const client = result[0];

		const gender = formData.get('gender') as Gender | null;

		const nationality = formData.get('nationality') as string;
		if (!nationality) {
			return fail(400, { field: 'nationality', error: 'Nationality is required' });
		}

		const ic = formData.get('ic') as string;
		if (!ic) {
			return fail(400, { field: 'ic', error: 'IC/Passport Number is required' });
		}

		const isMalaysian = nationality.toLowerCase().includes('malaysian');
		const cleanIc = ic.replace(/-/g, '');
		if (isMalaysian && !/^\d{12}$/.test(cleanIc)) {
			return fail(400, {
				field: 'ic',
				error: 'IC must be exactly 12 digits (e.g., 901231125678)'
			});
		}

		const phoneNumber = formData.get('phoneNumber') as string;
		if (!phoneNumber) {
			return fail(400, { field: 'phoneNumber', error: 'Phone number is required' });
		}

		if (!formatPhoneNumber(phoneNumber)) {
			return fail(400, { field: 'phoneNumber', error: 'Invalid phone number format' });
		}

		const location = formData.get('location') as string;
		if (!location) {
			return fail(400, { field: 'location', error: 'Location is required' });
		}

		const occupation = formData.get('occupation') as string;
		if (!occupation) {
			return fail(400, { field: 'occupation', error: 'Occupation is required' });
		}

		const reasonForService = formData.get('reason') as string;
		if (!reasonForService) {
			return fail(400, { field: 'reason', error: 'Reason for service is required' });
		}

		const preferredLanguageList: Language[] = [];
		if (formData.get('isEnglish')) preferredLanguageList.push(Language.English);
		if (formData.get('isChinese')) preferredLanguageList.push(Language.Mandarin);
		if (formData.get('isMalay')) preferredLanguageList.push(Language.Malay);

		if (preferredLanguageList.length === 0) {
			return fail(400, {
				field: 'languages',
				error: 'Please select at least one preferred language'
			});
		}

		const preferredLanguage = preferredLanguageList.join(', ');

		const emergencyContactName = formData.get('eContactName') as string;
		if (!emergencyContactName) {
			return fail(400, { field: 'eContactName', error: 'Emergency contact name is required' });
		}

		const emergencyContactPhone = formData.get('eContactNumber') as string;
		if (!emergencyContactPhone) {
			return fail(400, {
				field: 'eContactNumber',
				error: 'Emergency contact phone number is required'
			});
		}

		if (!formatPhoneNumber(emergencyContactPhone)) {
			return fail(400, { field: 'eContactNumber', error: 'Invalid phone number format' });
		}

		const emergencyContactRelationship = formData.get('eContactRelationship') as string;
		if (!emergencyContactRelationship) {
			return fail(400, {
				field: 'eContactRelationship',
				error: 'Emergency contact relationship is required'
			});
		}

		const heardAboutUs = formData.get('heardAboutUs') as string | null;
		const heardAboutUsOther = formData.get('heardAboutUsOther') as string | null;
		const heardAboutUsValue =
			heardAboutUs === 'Other' && heardAboutUsOther
				? heardAboutUsOther.trim()
				: heardAboutUs?.trim() || null;

		// Get signature
		const signature = formData.get('signature') as File;
		if (!signature) {
			return fail(400, { field: 'signature', error: 'Signature is required' });
		}

		const signatureBytes = await signature.arrayBuffer();

		// Create Bukku contact if needed
		let bukkuContactId: string | null = null;
		try {
			const bukkuContactResponse = await getContacts(client.users!.fullName || '');
			if (bukkuContactResponse.paging.total > 0) {
				for (const contact of bukkuContactResponse.contacts) {
					if (
						contact.legal_name.toLowerCase() === client.users!.fullName?.toLowerCase() &&
						contact.reg_no === cleanIc
					) {
						bukkuContactId = contact.id.toString();
						break;
					}
				}
			}

			if (!bukkuContactId) {
				const bukkuResponse = await createContact(
					client.users!.fullName,
					client.users!.email,
					formatPhoneNumber(phoneNumber)!,
					cleanIc,
					nationality
				);
				bukkuContactId = bukkuResponse.contact.id.toString();
			}
		} catch (error) {
			console.error('Error creating Bukku contact:', error);
		}

		// Process signature and upload PDF
		const fileUrl = await processSignatureAndUploadPdf(
			signatureBytes,
			client.users?.fullName ?? '',
			client.users?.id ?? ''
		);

		const updateClientModel: UpdateClientModel = {
			id: client.clients.id,
			gender: gender,
			nationality: nationality,
			ic: ic,
			location: location,
			occupation: occupation,
			reasonForService: reasonForService,
			preferredLanguage: preferredLanguage,
			emergencyContactName: emergencyContactName,
			emergencyContactPhone: formatPhoneNumber(emergencyContactPhone),
			emergencyContactRelationship: emergencyContactRelationship,
			isDetailsFormFilled: true,
			heardAboutUs: heardAboutUsValue,
			consentFormURL: fileUrl,
			isConsentFormSigned: true
		};

		client.users!.phoneNumber = formatPhoneNumber(phoneNumber);
		if (bukkuContactId) {
			client.users!.bukkuContactId = bukkuContactId;
		}

		try {
			await db.transaction(async (tx) => {
				await updateClient(updateClientModel, tx);
				await updateUser(client.users!, tx);
			});
		} catch (error) {
			console.error('Error submitting form:', error);
			return fail(400, { field: '', error: 'Failed to submit form' });
		}

		return { success: true };
	}
};
