import {
	getClientByUserId,
	getSubClientDropdownList,
	insertClient,
	updateClient
} from '@db/operations/client-operation';
import { getClientSessionCount } from '@db/operations/clientSession-operation';
import type { ClientSessionModel } from '@db/models/clientSession-model';
import type { BookingModel } from '@db/models/booking-model';
import {
	BaseListingRequestModel,
	type BaseListingResponseModel
} from '$lib/server/models/base-model';
import type { PageServerLoad } from './$types';
import { fail, redirect } from '@sveltejs/kit';
import { GetBookingListingRequestModel } from '$lib/server/models/booking-model';
import type { PaymentModel } from '@db/models/payment-model';
import { bookings, clients, users, type Booking, type Client, sessionTypes } from '@db/schema';
import { eq } from 'drizzle-orm';
import { db } from '@db';
import { utcToMalaysia } from '@db/utils/date';
import {
	checkBookingByClientIdAndDateTime,
	checkBookingByTherapistIdAndDateTime,
	getBookingTimeSlots,
	insertBooking,
	updateBooking
} from '@db/operations/booking-operation';
import { getClientById } from '@db/operations/client-operation';
import { getTherapistById } from '@db/operations/therapist-operation';
import { sendBookingNotificationEmail } from '$lib/server/email';
import { BookingStatus, Gender, Language, Role } from '@db/models/enum';
import type { DateDropdownModel } from '$lib/server/models/general-model';
import type { BookingSlotModel } from '@db/models/booking-model';
import { getDateList } from '$lib/server/utils/get-date-list';
import type {
	NewClientModel,
	SubClientListingModel,
	UpdateClientModel
} from '@db/models/client-model';
import type { NewUserModel } from '@db/models/user-model';
import { getUserByEmail, getUserById, insertUser, updateUser } from '@db/operations/user-operation';
import bcrypt from 'bcrypt';
import { formatPhoneNumber } from '$lib/utils';
import { PDFDocument, rgb } from 'pdf-lib';
import path from 'node:path';
import fs from 'node:fs';
import { format } from 'date-fns';
import { upload } from '$lib/server/aws/s3';
// import { createContact } from "$lib/server/bukku/bukku";

export const load: PageServerLoad = async (event) => {
	const id = event.locals.user!.id;

	// Get client details by ID
	const client = await getClientByUserId(id);
	if (!client) {
		return redirect(302, '/logout');
	}

	// Get client sessions
	const clientSessionList: ClientSessionModel[] = await getClientSessionCount(client.id);

	// Get client sub-users
	const subClientList: SubClientListingModel[] = await getSubClientDropdownList(id);

	// Get client bookings
	const bookingListingRequestModel = new GetBookingListingRequestModel();
	bookingListingRequestModel.status = 'Upcoming';
	const bookingResponse = await event.fetch(`/api/v1/clients/${client.id}/bookings`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(bookingListingRequestModel)
	});

	if (!bookingResponse.ok) {
		throw new Error('Failed to fetch client bookings');
	}

	const bookings: BaseListingResponseModel<BookingModel> = await bookingResponse.json();

	// Get client payments
	const paymentListingRequestModel = new BaseListingRequestModel();
	const paymentResponse = await event.fetch(`/api/v1/clients/${client.id}/payments`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json'
		},
		body: JSON.stringify(paymentListingRequestModel)
	});

	if (!paymentResponse.ok) {
		throw new Error('Failed to fetch client payments');
	}

	const payments: BaseListingResponseModel<PaymentModel> = await paymentResponse.json();

	// Get date list
	const dateList: DateDropdownModel[] = await getDateList();

	// Get initial time slots
	const now = new Date();
	const nowMalaysia = utcToMalaysia(now);
	const today = new Date(nowMalaysia);
	today.setHours(0, 0, 0, 0); // Reset time to start of the day in Malaysia time
	const timeList: BookingSlotModel[] = await getBookingTimeSlots(today);

	// Return
	return {
		client: client,
		clientSessionList: clientSessionList,
		subClientList: subClientList,
		bookings: bookings.data,
		totalBookingsCount: bookings.totalCount,
		bookingSkip: bookings.skip,
		bookingTake: bookings.take,
		payments: payments.data,
		totalPaymentsCount: payments.totalCount,
		paymentSkip: payments.skip,
		paymentTake: payments.take,
		dateList: dateList,
		timeList: timeList
	};
};

export const actions = {
	reschedule: async (event) => {
		const formData = await event.request.formData();
		const bookingId = formData.get('id') as string;
		const dateInput = formData.get('date') as string;
		const startMinutes = Number(formData.get('startTime'));
		
		// Parse date from frontend (comes as ISO string from toISOString)
		const dateMalaysia = utcToMalaysia(new Date(dateInput));
		const year = dateMalaysia.getFullYear();
		const month = dateMalaysia.getMonth();
		const day = dateMalaysia.getDate();
		
		// Extract hours and minutes from the startMinutes value
		const startHour = Math.floor(startMinutes / 60);
		const startMinute = startMinutes % 60;
		
		// Create UTC datetime representing the Malaysia time selection
		const startTime = new Date(Date.UTC(year, month, day, startHour - 8, startMinute, 0));
		const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // +1 hour
		
		// Derive date from startTime (start of day in UTC)
		const date = new Date(startTime);
		date.setUTCHours(0, 0, 0, 0);

		const result = await db.select().from(bookings).where(eq(bookings.id, bookingId)).execute();

		if (result.length === 0) {
			return fail(404, { field: 'id', error: `Booking not found` });
		}

		const booking = result[0];

		// Check if booking is less than 24 hours away
		const now = new Date();
		const nowMalaysia = utcToMalaysia(now);
		const bookingStartTimeUtc = new Date(booking.startTime);
		const bookingStartTimeMalaysia = utcToMalaysia(bookingStartTimeUtc);
		const hoursUntilBooking = (bookingStartTimeMalaysia.getTime() - nowMalaysia.getTime()) / (1000 * 60 * 60);

		if (hoursUntilBooking < 24) {
			return fail(400, {
				field: 'startTime',
				error: `Rescheduling requires at least 24 hours' notice. This booking is in ${Math.ceil(hoursUntilBooking)} hours.`
			});
		}

		// Compare UTC times
		const bookingStartTimeUtcCompare = new Date(booking.startTime);
		if (bookingStartTimeUtcCompare.getTime() === startTime.getTime()) {
			return fail(400, { field: 'startTime', error: `Booking already has the same start time` });
		}

		if (await checkBookingByClientIdAndDateTime(booking.clientId, startTime)) {
			return fail(400, { field: 'startTime', error: `Client already has a booking at this time` });
		}

		if (
			booking.therapistId &&
			(await checkBookingByTherapistIdAndDateTime(booking.therapistId, startTime))
		) {
			return fail(400, {
				field: 'startTime',
				error: `Therapist already has a booking at this time`
			});
		}

		if (booking.status !== BookingStatus.Confirmed) {
			return fail(400, { field: 'status', error: `Booking cannot be rescheduled` });
		}

		booking.status = BookingStatus.Rescheduled;

		const newBooking: Booking = {
			id: crypto.randomUUID(),
			clientId: booking.clientId,
			sessionTypeId: booking.sessionTypeId,
			therapistId: booking.therapistId,
			date: date, // Derived from startTime
			startTime: startTime, // Already in UTC
			endTime: endTime, // Already in UTC
			status: BookingStatus.Confirmed,
			createdAt: new Date(),
			mode: booking.mode,
			remarks: booking.remarks || null
		};

		await db.transaction(async (tx) => {
			await updateBooking(booking, tx);
			await insertBooking(newBooking, tx);
		});

		// Send email notification for rescheduled booking
		try {
			// Get client name
			const client = await getClientById(booking.clientId);
			const clientName = client?.name || 'Unknown Client';

			// Get session type name
			const sessionType = await db
				.select({ name: sessionTypes.name })
				.from(sessionTypes)
				.where(eq(sessionTypes.id, booking.sessionTypeId))
				.limit(1)
				.execute();
			const sessionTypeName = sessionType[0]?.name || 'Unknown Session Type';

			// Get therapist name if therapistId exists
			let therapistName: string | null = null;
			if (booking.therapistId) {
				const therapist = await getTherapistById(booking.therapistId);
				therapistName = therapist?.name || null;
			}

			// Send email notification (non-blocking - don't throw errors)
			await sendBookingNotificationEmail(
				clientName,
				therapistName,
				sessionTypeName,
				newBooking.startTime, // New UTC date from database
				newBooking.endTime, // New UTC date from database
				newBooking.mode,
				newBooking.remarks,
				true, // isRescheduled
				booking.startTime, // Old UTC date from database
				booking.endTime // Old UTC date from database
			);
		} catch (error) {
			// Log error but don't fail the reschedule
			console.error('Error sending reschedule notification email:', error);
		}

		return redirect(303, '/profile');
	},

	addUser: async (event) => {
		try {
			const formData = await event.request.formData();

			const name = formData.get('name') as string;
			if (!name) {
				return fail(400, {
					success: false,
					message: 'Name is required'
				});
			}

			const email = formData.get('email') as string;
			if (!email) {
				return fail(400, {
					success: false,
					message: 'Email is required'
				});
			}

			const existingUser = await getUserByEmail(email);
			if (existingUser) {
				return fail(400, { success: false, message: 'Email already registered' });
			}

			const gender = formData.get('gender') as Gender | null;
			if (!gender) {
				return fail(400, {
					success: false,
					message: 'Gender is required'
				});
			}

			const nationality = formData.get('nationality') as string;
			if (!nationality) {
				return fail(400, {
					success: false,
					message: 'Nationality is required'
				});
			}

			const ic = formData.get('ic') as string;
			if (!ic) {
				return fail(400, {
					success: false,
					message: 'IC/Passport Number is required'
				});
			}

			// Validate Malaysian IC format (12 digits)
			const isMalaysian = nationality.toLowerCase().includes('malaysian');
			const cleanIc = ic.replace(/-/g, '');
			if (isMalaysian && !/^\d{12}$/.test(cleanIc)) {
				return fail(400, {
					success: false,
					message: 'Malaysian IC must be exactly 12 digits (e.g., 901231125678)'
				});
			}

			const phoneNumber = formData.get('phoneNumber') as string;
			if (!phoneNumber) {
				return fail(400, {
					success: false,
					message: 'Phone number is required'
				});
			}

			if (!formatPhoneNumber(phoneNumber)) {
				return fail(400, {
					success: false,
					message: 'Invalid phone number format'
				});
			}

			const location = formData.get('location') as string;
			if (!location) {
				return fail(400, {
					success: false,
					message: 'Location is required'
				});
			}

			const occupation = formData.get('occupation') as string;
			if (!occupation) {
				return fail(400, {
					success: false,
					message: 'Occupation is required'
				});
			}

			const reasonForService = formData.get('reason') as string;
			if (!reasonForService) {
				return fail(400, {
					success: false,
					message: 'Reason for service is required'
				});
			}

			const preferredLanguages = (formData.getAll('preferredLanguage') as string[])
				.map((v) => v.trim())
				.filter((v) => v.length > 0);

			if (preferredLanguages.length === 0) {
				return fail(400, {
					success: false,
					message: 'Please select at least one preferred language'
				});
			}

			const languageMap: Record<string, Language> = {
				isEnglish: Language.English,
				isChinese: Language.Mandarin,
				isMalay: Language.Malay
			};

			const preferredLanguageList = preferredLanguages.map((l) => languageMap[l]).filter(Boolean);

			const preferredLanguage = preferredLanguageList.join(', ');

			const emergencyContactName = formData.get('eContactName') as string;
			if (!emergencyContactName) {
				return fail(400, {
					success: false,
					message: 'Emergency contact name is required'
				});
			}

			const emergencyContactPhone = formData.get('eContactNumber') as string;
			if (!emergencyContactPhone) {
				return fail(400, {
					success: false,
					message: 'Emergency contact phone number is required'
				});
			}

			if (!formatPhoneNumber(emergencyContactPhone)) {
				return fail(400, {
					success: false,
					message: 'Invalid phone number format'
				});
			}

			const emergencyContactRelationship = formData.get('eContactRelationship') as string;
			if (!emergencyContactRelationship) {
				return fail(400, {
					success: false,
					message: 'Emergency contact relationship is required'
				});
			}

			const heardAboutUs = formData.get('heardAboutUs') as string | null;
			const heardAboutUsOther = formData.get('heardAboutUsOther') as string | null;

			// If "Other" is selected, use the free-text value; otherwise use the selected option
			const heardAboutUsValue =
				heardAboutUs === 'Other' && heardAboutUsOther
					? heardAboutUsOther.trim()
					: heardAboutUs?.trim() || null;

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
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			let userResponse: any;

			const parentUserId = event.locals.user!.id; // logged-in user

			await db.transaction(async (tx) => {
				const user: NewUserModel = {
					fullName: name.trim(),
					email: email.trim().toLowerCase(),
					phoneNumber: formatPhoneNumber(phoneNumber),
					password: password.trim(),
					role: Role.USER,
					code,
					isEmailVerified: true, // Auto-verify sub-users (they don't have login)
					isSubUser: true,
					parentUserId,
					emailVerificationCode: null, // No verification code for sub-users
					emailVerificationCodeExpiresAt: null
				};

				userResponse = await insertUser(user, tx);

				const createClient: NewClientModel = {
					userId: userResponse.id
				};

				const client = await insertClient(createClient, tx);

				const newClient: Client = {
					id: client.id,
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
					consentFormURL: null,
					isDetailsFormFilled: true,
					isConsentFormSigned: false,
					hasPurchasedMentalHealthScreening: false,
					hasPurchasedFirstTrial: false,
					heardAboutUs: heardAboutUsValue
				};

				await tx.update(clients).set(newClient).where(eq(clients.id, client.id)).execute();

				// const updateClientModel: UpdateClientModel = {
				//     id: client.id,
				//     gender: gender,
				//     nationality: nationality,
				//     ic: ic,
				//     location: location,
				//     occupation: occupation,
				//     reasonForService: reasonForService,
				//     preferredLanguage: preferredLanguage,
				//     emergencyContactName: emergencyContactName,
				//     emergencyContactPhone: formatPhoneNumber(emergencyContactPhone),
				//     isDetailsFormFilled: true
				// };

				// await updateClient(updateClientModel, tx);
			});

			return { success: true, message: `User ${name} created successfully!` };
		} catch (err) {
			console.error('Add user error:', err);
			return fail(400, { success: false, message: 'Failed to add user' });
		}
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
			return fail(400, { success: false, message: 'Client not found' });
		}

		const client = result[0];
		if (!signature) {
			return fail(400, { success: false, message: 'Signature missing' });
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
			return fail(400, { success: false, message: 'Failed to update client consent form' });
		}

		return { success: true, message: 'Consent form has been signed' };
	},

	updateProfile: async (event) => {
		const formData = await event.request.formData();
		const clientId = formData.get('clientId') as string;

		if (!clientId) {
			return fail(400, { success: false, message: 'Client ID is required' });
		}

		const updateClientModel: UpdateClientModel = {
			id: clientId,
			ic: formData.get('ic') as string || undefined,
			gender: (formData.get('gender') as Gender) || undefined,
			nationality: formData.get('nationality') as string || undefined,
			location: formData.get('location') as string || undefined,
			occupation: formData.get('occupation') as string || undefined,
			reasonForService: formData.get('reasonForService') as string || undefined,
			preferredLanguage: formData.get('preferredLanguage') as string || undefined,
			emergencyContactName: formData.get('emergencyContactName') as string || undefined,
			emergencyContactPhone: formData.get('emergencyContactPhone') as string || undefined,
			emergencyContactRelationship: formData.get('emergencyContactRelationship') as string || undefined,
			heardAboutUs: formData.get('heardAboutUs') as string || undefined,
		};

		try {
			await updateClient(updateClientModel);
			return { success: true, message: 'Profile updated successfully' };
		} catch (error) {
			console.error('Error updating client profile:', error);
			return fail(400, { success: false, message: 'Failed to update profile' });
		}
	},

	changePassword: async (event) => {
		try {
			const formData = await event.request.formData();
			const currentPassword = formData.get('currentPassword') as string;
			const newPassword = formData.get('newPassword') as string;
			const confirmPassword = formData.get('confirmPassword') as string;

			if (!currentPassword) {
				return fail(400, { success: false, message: 'Current password is required' });
			}
			if (!newPassword) {
				return fail(400, { success: false, message: 'New password is required' });
			}
			if (newPassword.length < 6 || newPassword.length > 255) {
				return fail(400, { success: false, message: 'Password must be between 6 and 255 characters' });
			}
			if (newPassword !== confirmPassword) {
				return fail(400, { success: false, message: 'Passwords do not match' });
			}

			const userId = event.locals.user!.id;
			const user = await getUserById(userId);
			if (!user) {
				return fail(400, { success: false, message: 'User not found' });
			}

			const isValidPassword = await bcrypt.compare(currentPassword, user.password);
			if (!isValidPassword) {
				return fail(400, { success: false, message: 'Current password is incorrect' });
			}

			user.password = await bcrypt.hash(newPassword, 10);
			await updateUser(user);

			return { success: true, message: 'Password changed successfully' };
		} catch (err: any) {
			console.error('Change password error:', err);
			return fail(400, { success: false, message: err?.message || 'Failed to change password' });
		}
	}
};
