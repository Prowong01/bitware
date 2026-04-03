import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { db } from '@db';
import { clients, users } from '@db/schema';
import { eq } from 'drizzle-orm';
import type { NewClientModel } from '@db/models/client-model';
import { Language, Role, type Gender } from '@db/models/enum';
import { getUserByEmail, insertUser } from '@db/operations/user-operation';
import { insertClient } from '@db/operations/client-operation';
import { formatPhoneNumber } from '$lib/utils';
import { PDFDocument, rgb } from 'pdf-lib';
import path from 'node:path';
import fs from 'node:fs';
import { format } from 'date-fns';
import { upload } from '$lib/server/aws/s3';
import { createContact, getContacts } from '$lib/server/bukku/bukku';
import { v4 as uuid } from 'uuid';
import bcrypt from 'bcrypt';
import type { NewUserModel } from '@db/models/user-model';
import { GUEST_SYSTEM_USER_ID } from '@db/script/seed-data';
import { validateTurnstileToken } from '$lib/server/turnstile';
import dotenv from 'dotenv';

dotenv.config();

export const POST: RequestHandler = async ({ request }) => {
	const formData = await request.formData();

	// Validate Turnstile captcha
	const turnstileToken = formData.get('cf-turnstile-response') as string;
	if (!turnstileToken) {
		return json({ success: false, field: 'captcha', error: 'Captcha verification is required' }, { status: 400 });
	}

	const turnstileResult = await validateTurnstileToken(turnstileToken);
	if (!turnstileResult.success) {
		return json({ success: false, field: 'captcha', error: 'Captcha verification failed. Please try again.' }, { status: 400 });
	}

	// Validate required fields
	const name = formData.get('name') as string;
	if (!name) {
		return json({ success: false, field: 'name', error: 'Name is required' }, { status: 400 });
	}

	const email = formData.get('email') as string;
	if (!email) {
		return json({ success: false, field: 'email', error: 'Email is required' }, { status: 400 });
	}

	// Check if email already exists
	const existingUser = await getUserByEmail(email);
	if (existingUser) {
		return json({ success: false, field: 'email', error: 'This email is already registered. Please login or use a different email.' }, { status: 400 });
	}

	const gender = formData.get('gender') as Gender | null;
	if (!gender) {
		return json({ success: false, field: 'gender', error: 'Gender is required' }, { status: 400 });
	}

	const nationality = formData.get('nationality') as string;
	if (!nationality) {
		return json({ success: false, field: 'nationality', error: 'Nationality is required' }, { status: 400 });
	}

	const ic = formData.get('ic') as string;
	if (!ic) {
		return json({ success: false, field: 'ic', error: 'IC/Passport Number is required' }, { status: 400 });
	}

	// Validate Malaysian IC format (12 digits)
	const isMalaysian = nationality.toLowerCase().includes('malaysian');
	const cleanIc = ic.replace(/-/g, '');
	if (isMalaysian && !/^\d{12}$/.test(cleanIc)) {
		return json({ success: false, field: 'ic', error: 'Malaysian IC must be exactly 12 digits (e.g., 901231125678)' }, { status: 400 });
	}

	const phoneNumber = formData.get('phoneNumber') as string;
	if (!phoneNumber) {
		return json({ success: false, field: 'phoneNumber', error: 'Phone number is required' }, { status: 400 });
	}

	if (!formatPhoneNumber(phoneNumber)) {
		return json({ success: false, field: 'phoneNumber', error: 'Invalid phone number format' }, { status: 400 });
	}

	const location = formData.get('location') as string;
	if (!location) {
		return json({ success: false, field: 'location', error: 'Location is required' }, { status: 400 });
	}

	const occupation = formData.get('occupation') as string;
	if (!occupation) {
		return json({ success: false, field: 'occupation', error: 'Occupation is required' }, { status: 400 });
	}

	const reasonForService = formData.get('reason') as string;
	if (!reasonForService) {
		return json({ success: false, field: 'reason', error: 'Reason for service is required' }, { status: 400 });
	}

	// Preferred languages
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

	if (preferredLanguageList.length === 0) {
		return json({ success: false, field: 'languages', error: 'Please select at least one preferred language' }, { status: 400 });
	}

	const preferredLanguage = preferredLanguageList.join(', ');

	const emergencyContactName = formData.get('eContactName') as string;
	if (!emergencyContactName) {
		return json({ success: false, field: 'eContactName', error: 'Emergency contact name is required' }, { status: 400 });
	}

	const emergencyContactPhone = formData.get('eContactNumber') as string;
	if (!emergencyContactPhone) {
		return json({ success: false, field: 'eContactNumber', error: 'Emergency contact phone number is required' }, { status: 400 });
	}

	if (!formatPhoneNumber(emergencyContactPhone)) {
		return json({ success: false, field: 'eContactNumber', error: 'Invalid phone number format' }, { status: 400 });
	}

	const emergencyContactRelationship = formData.get('eContactRelationship') as string;
	if (!emergencyContactRelationship) {
		return json({ success: false, field: 'eContactRelationship', error: 'Emergency contact relationship is required' }, { status: 400 });
	}

	// Signature
	const signature = formData.get('signature') as File;
	if (!signature || signature.size === 0) {
		return json({ success: false, field: 'signature', error: 'Please sign the consent form' }, { status: 400 });
	}

	// Heard about us
	const heardAboutUs = formData.get('heardAboutUs') as string | null;
	const heardAboutUsOther = formData.get('heardAboutUsOther') as string | null;
	const heardAboutUsValue = heardAboutUs === 'Other' && heardAboutUsOther
		? heardAboutUsOther.trim()
		: heardAboutUs?.trim() || null;

	try {
		// Generate random unusable password
		const randomPassword = await bcrypt.hash(uuid(), 10);
		const code = uuid();

		// Create user as sub-user of GUEST system user
		const newUser: NewUserModel = {
			fullName: name.trim(),
			email: email.trim().toLowerCase(),
			phoneNumber: formatPhoneNumber(phoneNumber),
			password: randomPassword,
			role: Role.USER,
			code,
			isSubUser: true,
			parentUserId: GUEST_SYSTEM_USER_ID,
			isEmailVerified: true,
			emailVerificationCode: null,
			emailVerificationCodeExpiresAt: null
		};

		let clientId: string = '';

		await db.transaction(async (tx) => {
			// Insert user
			const userResponse = await insertUser(newUser, tx);

			// Create client
			const newClient: NewClientModel = {
				userId: userResponse.id
			};
			const clientResponse = await insertClient(newClient, tx);
			clientId = clientResponse.id;

			// Update client with all details
			await tx.update(clients).set({
				ic,
				gender,
				nationality,
				location,
				occupation,
				reasonForService,
				preferredLanguage,
				emergencyContactName,
				emergencyContactPhone: formatPhoneNumber(emergencyContactPhone),
				emergencyContactRelationship,
				isDetailsFormFilled: true,
				heardAboutUs: heardAboutUsValue
			}).where(eq(clients.id, clientId)).execute();

			// Create contact in Bukku first to get the contact ID
			let bukkuContactId: string | null = null;
			try {
				const bukkuContactResponse = await getContacts(name || '');
				if (bukkuContactResponse.paging.total > 0) {
					for (const contact of bukkuContactResponse.contacts) {
						if (contact.legal_name.toLowerCase() === name?.toLowerCase()
						&& contact.reg_no === cleanIc) {
							bukkuContactId = contact.id.toString();
							break;
						}
					}
				}
				
				// If no matching contact found, create a new one
				if (!bukkuContactId) {
					const bukkuResponse = await createContact(
						name,
						email,
						formatPhoneNumber(phoneNumber)!,
						cleanIc,
						nationality
					);
					bukkuContactId = bukkuResponse.contact.id.toString();
				}

				// Update user with Bukku contact ID if we have one
				if (bukkuContactId) {
					await tx.update(users).set({
						bukkuContactId
					}).where(eq(users.id, userResponse.id)).execute();
				}
			} catch (error) {
				console.error('Error creating Bukku contact:', error);
				// Don't fail the operation if Bukku fails
			}

			// Handle consent form signing
			const signatureBytes = await signature.arrayBuffer();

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
			const lastPage = pages[pages.length - 1];
			const signatureImage = await pdfDoc.embedPng(signatureBytes);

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
			const customName = `${userResponse.id}-${name}-consent-form-signed.pdf`;

			const fileUrl = await upload(outputBytes, 'consent-forms', customName);

			// Update client with consent form
			await tx.update(clients).set({
				consentFormURL: fileUrl,
				isConsentFormSigned: true
			}).where(eq(clients.id, clientId)).execute();
		});

		return json({ success: true });
	} catch (error) {
		console.error('Error creating guest client:', error);
		return json({ success: false, field: '', error: 'Failed to submit form. Please try again.' }, { status: 500 });
	}
};
