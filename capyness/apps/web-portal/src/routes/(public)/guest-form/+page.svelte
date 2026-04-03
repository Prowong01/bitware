<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '$lib/components/Button.svelte';
	import Turnstile from '$lib/components/Turnstile.svelte';
	import {
		dataUrlToBlob,
		validateName,
		validateEmail,
		validateGender,
		validateNationality,
		validateIC,
		validatePhoneNumber,
		validateLocation,
		validateOccupation,
		validateReason,
		validateLanguages,
		validateEmergencyContactName,
		validateEmergencyContactNumber,
		validateEmergencyContactRelationship
	} from '$lib/utils.js';
	import { Gender } from '@db/models/enum.js';
	import SignaturePad from 'signature_pad';
	import { onMount } from 'svelte';

	let currentStep = $state(1); // 1 = details, 2 = consent
	let signatureCanvas: HTMLCanvasElement | null = $state(null);
	let signaturePad: SignaturePad | null = $state(null);
	let isLoading = $state(false);
	let isSuccess = $state(false);
	let heardAboutUs = $state('');

	// Error state management
	let frontendErrors = $state(new Map<string, string>()); // Field-level frontend validation errors
	let backendErrors = $state(new Map<string, string>()); // Field-level backend errors (only after submit)
	let globalError = $state<string | null>(null); // Global/backend errors not tied to specific fields
	let touchedFields = $state(new Set<string>()); // Track which fields have been blurred

	// Turnstile captcha state
	let turnstileToken = $state<string | null>(null);
	let turnstileRef: { reset: () => void } | null = $state(null);

	const handleTurnstileSuccess = (token: string) => {
		turnstileToken = token;
	};

	const handleTurnstileError = () => {
		globalError = 'Captcha verification failed. Please try again.';
		turnstileToken = null;
	};

	const handleTurnstileExpired = () => {
		turnstileToken = null;
	};

	// Form data state
	let name = $state('');
	let email = $state('');
	let gender = $state('');
	let nationality = $state('');
	let ic = $state('');
	let phoneNumber = $state('');
	let location = $state('');
	let occupation = $state('');
	let reason = $state('');
	let isEnglish = $state(false);
	let isChinese = $state(false);
	let isMalay = $state(false);
	let eContactName = $state('');
	let eContactNumber = $state('');
	let eContactRelationship = $state('');
	let heardAboutUsOther = $state('');

	// Get error message for a field (frontend or backend)
	// Access reactive state directly to ensure Svelte tracks changes
	const getFieldError = (fieldName: string): string | null => {
		// Backend errors take precedence after submit
		if (backendErrors.has(fieldName)) {
			return backendErrors.get(fieldName) || null;
		}
		// Show frontend errors if field has been touched or if errors exist (after submit validation)
		if (frontendErrors.has(fieldName)) {
			// Show error if field has been touched, or if we have any frontend errors (indicating submit validation ran)
			if (touchedFields.has(fieldName) || frontendErrors.size > 0) {
				return frontendErrors.get(fieldName) || null;
			}
		}
		return null;
	};

	// Clear error for a specific field
	const clearFieldError = (fieldName: string) => {
		// Create new Maps to trigger reactivity
		const newFrontendErrors = new Map(frontendErrors);
		const newBackendErrors = new Map(backendErrors);
		newFrontendErrors.delete(fieldName);
		newBackendErrors.delete(fieldName);
		frontendErrors = newFrontendErrors;
		backendErrors = newBackendErrors;
	};

	// Validate a single field
	const validateField = (fieldName: string, value: any): string | null => {
		switch (fieldName) {
			case 'name':
				return validateName(value);
			case 'email':
				return validateEmail(value);
			case 'gender':
				return validateGender(value);
			case 'nationality':
				return validateNationality(value);
			case 'ic':
				return validateIC(value, nationality);
			case 'phoneNumber':
				return validatePhoneNumber(value);
			case 'location':
				return validateLocation(value);
			case 'occupation':
				return validateOccupation(value);
			case 'reason':
				return validateReason(value);
			case 'languages':
				return validateLanguages(isEnglish, isChinese, isMalay);
			case 'eContactName':
				return validateEmergencyContactName(value);
			case 'eContactNumber':
				return validateEmergencyContactNumber(value);
			case 'eContactRelationship':
				return validateEmergencyContactRelationship(value);
			default:
				return null;
		}
	};

	// Handle blur event - validate field on blur
	const handleBlur = (fieldName: string, value: any) => {
		touchedFields = new Set(touchedFields).add(fieldName);
		const error = validateField(fieldName, value);
		if (error) {
			// Create new Map to trigger reactivity
			const newErrors = new Map(frontendErrors);
			newErrors.set(fieldName, error);
			frontendErrors = newErrors;
		} else {
			// Create new Map to trigger reactivity
			const newErrors = new Map(frontendErrors);
			newErrors.delete(fieldName);
			frontendErrors = newErrors;
		}
	};

	// Handle input event - clear error when user edits
	const handleInput = (fieldName: string) => {
		clearFieldError(fieldName);
	};

	// Validate all fields in step 1
	const validateStep1 = (): boolean => {
		// Create new Maps to trigger reactivity
		const newFrontendErrors = new Map<string, string>();
		backendErrors = new Map();

		const fields = [
			{ name: 'name', value: name },
			{ name: 'email', value: email },
			{ name: 'gender', value: gender },
			{ name: 'nationality', value: nationality },
			{ name: 'ic', value: ic },
			{ name: 'phoneNumber', value: phoneNumber },
			{ name: 'location', value: location },
			{ name: 'occupation', value: occupation },
			{ name: 'reason', value: reason },
			{ name: 'languages', value: null }, // Special case
			{ name: 'eContactName', value: eContactName },
			{ name: 'eContactNumber', value: eContactNumber },
			{ name: 'eContactRelationship', value: eContactRelationship }
		];

		let isValid = true;
		for (const field of fields) {
			const error = validateField(field.name, field.value);
			if (error) {
				newFrontendErrors.set(field.name, error);
				isValid = false;
			}
		}

		// Assign new Map to trigger reactivity
		frontendErrors = newFrontendErrors;
		return isValid;
	};

	// Focus and scroll to first invalid field
	const focusFirstInvalidField = () => {
		const fieldOrder = [
			'name',
			'email',
			'gender',
			'nationality',
			'ic',
			'phoneNumber',
			'location',
			'occupation',
			'reason',
			'languages',
			'eContactName',
			'eContactNumber',
			'eContactRelationship'
		];

		for (const fieldName of fieldOrder) {
			if (getFieldError(fieldName)) {
				const element = document.getElementById(fieldName) || 
					(fieldName === 'languages' ? document.querySelector('[data-field="languages"]') : null);
				if (element) {
					element.scrollIntoView({ behavior: 'smooth', block: 'center' });
					if (element instanceof HTMLElement && (element.tagName === 'INPUT' || element.tagName === 'SELECT' || element.tagName === 'TEXTAREA')) {
						element.focus();
					}
					break;
				}
			}
		}
	};

	const goToStep2 = () => {
		if (!validateStep1()) {
			focusFirstInvalidField();
			return;
		}

		if (!turnstileToken) {
			globalError = 'Please complete the captcha verification';
			return;
		}

		globalError = null; // Clear any previous errors
		currentStep = 2;
		// Initialize signature pad after DOM update
		setTimeout(() => {
			if (signatureCanvas) {
				signaturePad = new SignaturePad(signatureCanvas, {
					backgroundColor: 'transparent',
					minWidth: 2,
					maxWidth: 4,
					penColor: 'black'
				});
			}
		}, 100);
	};

	const goToStep1 = () => {
		currentStep = 1;
	};

	// Map backend field names to frontend field names
	const mapBackendFieldName = (backendField: string): string => {
		const fieldMap: Record<string, string> = {
			captcha: 'captcha',
			signature: 'signature'
		};
		return fieldMap[backendField] || backendField;
	};

	// Get user-friendly error message
	const getUserFriendlyError = (error: string, field: string): string => {
		// Map common backend errors to user-friendly messages
		if (error.includes('already registered') || error.includes('already exists')) {
			return 'This email is already registered. Please login or use a different email.';
		}
		if (error.includes('captcha') || error.includes('Captcha')) {
			return 'Captcha verification failed. Please try again.';
		}
		if (error.includes('signature')) {
			return 'Please sign the consent form.';
		}
		// Return the error as-is if no mapping found (backend should provide user-friendly messages)
		return error;
	};

	const submitForm = async () => {
		// Clear previous errors
		globalError = null;
		backendErrors = new Map();

		if (!signaturePad || signaturePad.isEmpty()) {
			globalError = 'Please sign the consent form';
			return;
		}

		if (!turnstileToken) {
			globalError = 'Please complete the captcha verification';
			return;
		}

		isLoading = true;

		try {
			const signatureUrl = signaturePad.toDataURL();
			const signatureBlob = dataUrlToBlob(signatureUrl);

			const formData = new FormData();
			formData.append('name', name);
			formData.append('email', email);
			formData.append('gender', gender);
			formData.append('nationality', nationality);
			formData.append('ic', ic);
			formData.append('phoneNumber', phoneNumber);
			formData.append('location', location);
			formData.append('occupation', occupation);
			formData.append('reason', reason);
			if (isEnglish) formData.append('isEnglish', 'on');
			if (isChinese) formData.append('isChinese', 'on');
			if (isMalay) formData.append('isMalay', 'on');
			formData.append('eContactName', eContactName);
			formData.append('eContactNumber', eContactNumber);
			formData.append('eContactRelationship', eContactRelationship);
			formData.append('heardAboutUs', heardAboutUs);
			if (heardAboutUs === 'Other') {
				formData.append('heardAboutUsOther', heardAboutUsOther);
			}
			formData.append('signature', signatureBlob, 'signature.png');
			formData.append('cf-turnstile-response', turnstileToken);

			const response = await fetch('/api/v1/guest/register', {
				method: 'POST',
				body: formData
			});

			const result = await response.json();

			if (!result.success) {
				// Handle backend errors
				const errorMessage = getUserFriendlyError(result.error || 'Something went wrong. Please try again.', result.field || '');
				
				if (result.field) {
					const frontendFieldName = mapBackendFieldName(result.field);
					if (frontendFieldName === 'captcha' || frontendFieldName === 'signature') {
						// Global errors for captcha and signature
						globalError = errorMessage;
					} else {
						// Field-level error - create new Map to trigger reactivity
						const newBackendErrors = new Map(backendErrors);
						newBackendErrors.set(frontendFieldName, errorMessage);
						backendErrors = newBackendErrors;
						if (frontendFieldName !== 'signature' && frontendFieldName !== 'captcha') {
							currentStep = 1;
							// Focus first invalid field after a short delay to allow step change
							setTimeout(() => focusFirstInvalidField(), 100);
						}
					}
				} else {
					// Global error
					globalError = errorMessage;
				}
				// Reset captcha on error
				turnstileRef?.reset();
				turnstileToken = null;
			} else {
				isSuccess = true;
			}
		} catch (error) {
			console.error('Error submitting form:', error);
			globalError = 'Failed to submit form. Please try again.';
			// Reset captcha on error
			turnstileRef?.reset();
			turnstileToken = null;
		} finally {
			isLoading = false;
		}
	};

	onMount(() => {
		// Signature pad will be initialized when step 2 is shown
	});
</script>

<svelte:head>
	<title>Guest Registration - Capyness Psychology</title>
</svelte:head>

<div id="guest-form-container" class="min-h-screen bg-background py-20 px-4">
	<div class="max-w-2xl mx-auto">
		{#if isSuccess}
			<!-- Success Message -->
			<div class="bg-white rounded-2xl shadow-lg p-8 text-center">
				<div class="mb-6">
					<svg class="w-20 h-20 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
					</svg>
				</div>
				<h2 class="text-3xl font-bold text-primary mb-4">Thank You!</h2>
				<p class="text-xl text-gray-600 mb-6">
					Your registration has been submitted successfully.
				</p>
				<p class="text-lg text-gray-500 mb-8">
					Our team will contact you shortly to schedule your session.
				</p>
				<div class="bg-[#F5F0E8] rounded-lg p-4">
					<p class="text-primary">
						<strong>Questions?</strong> Contact us at<br>
						<a href="mailto:hello@capynesspsychology.com" class="text-primary-light hover:underline">hello@capynesspsychology.com</a>
					</p>
				</div>
				<div class="mt-8">
					<a href="/" class="inline-block px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary-light transition-colors">
						Return to Home
					</a>
				</div>
			</div>
		{:else}
			<!-- Header -->
			<div class="text-center mb-8">
				<div class="mb-3 flex flex-row items-center justify-center gap-5">
					<img src="/images/diamond.svg" alt="Brown Diamond Shape" class="w-6 h-6" />
					<h1 class="text-4xl font-bold text-primary">Guest Registration</h1>
					<img src="/images/diamond.svg" alt="Brown Diamond Shape" class="w-6 h-6" />
				</div>
				<p class="text-xl text-gray-600">Complete your details to get started</p>
			</div>

			<!-- Progress Steps -->
			<div class="flex items-center justify-center mb-8">
				<div class="flex items-center">
					<div class="flex items-center justify-center w-10 h-10 rounded-full {currentStep >= 1 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-600'}">
						1
					</div>
					<span class="ml-2 font-medium {currentStep >= 1 ? 'text-primary' : 'text-gray-400'}">Your Details</span>
				</div>
				<div class="w-16 h-1 mx-4 {currentStep >= 2 ? 'bg-primary' : 'bg-gray-300'}"></div>
				<div class="flex items-center">
					<div class="flex items-center justify-center w-10 h-10 rounded-full {currentStep >= 2 ? 'bg-primary text-white' : 'bg-gray-300 text-gray-600'}">
						2
					</div>
					<span class="ml-2 font-medium {currentStep >= 2 ? 'text-primary' : 'text-gray-400'}">Consent Form</span>
				</div>
			</div>

			<!-- Form Container -->
			<div class="bg-white rounded-2xl shadow-lg p-8">
				<!-- Global error message at top -->
				{#if globalError}
					<div class="mb-4 p-4 bg-red-100 text-red-700 rounded-lg text-center">
						{globalError}
					</div>
				{/if}

				{#if currentStep === 1}
					<!-- Step 1: Client Details -->
					<h2 class="text-2xl font-bold text-center text-primary mb-6">Client Details</h2>

					<div class="space-y-4">
						<div>
							<label for="name" class="block mb-1 font-medium">Full Name <span class="text-red-600">*</span></label>
							<input
								type="text"
								id="name"
								bind:value={name}
								onblur={() => handleBlur('name', name)}
								oninput={() => handleInput('name')}
								class="w-full border rounded-lg p-3"
								placeholder="Your full name"
							/>
							{#if getFieldError('name')}
								<small class="text-red-500 block mt-1">{getFieldError('name')}</small>
							{/if}
						</div>

						<div>
							<label for="email" class="block mb-1 font-medium">Email <span class="text-red-600">*</span></label>
							<input
								type="email"
								id="email"
								bind:value={email}
								onblur={() => handleBlur('email', email)}
								oninput={() => handleInput('email')}
								class="w-full border rounded-lg p-3"
								placeholder="your@email.com"
							/>
							{#if getFieldError('email')}
								<small class="text-red-500 block mt-1">{getFieldError('email')}</small>
							{/if}
						</div>

						<div>
							<label for="gender" class="block mb-1 font-medium">Gender <span class="text-red-600">*</span></label>
							<select
								id="gender"
								bind:value={gender}
								onblur={() => handleBlur('gender', gender)}
								onchange={() => handleInput('gender')}
								class="w-full border rounded-lg p-3"
							>
								<option value="">-- Select Gender --</option>
								<option value={Gender.Male}>Male</option>
								<option value={Gender.Female}>Female</option>
								<option value={Gender.PreferNotToSay}>Prefer Not to Say</option>
							</select>
							{#if getFieldError('gender')}
								<small class="text-red-500 block mt-1">{getFieldError('gender')}</small>
							{/if}
						</div>

						<div>
							<label for="nationality" class="block mb-1 font-medium">Nationality <span class="text-red-600">*</span></label>
							<select
								id="nationality"
								bind:value={nationality}
								onblur={() => handleBlur('nationality', nationality)}
								onchange={() => handleInput('nationality')}
								class="w-full border rounded-lg p-3"
							>
								<option value="">-- Select Nationality --</option>
								<option value="Malaysian">Malaysian</option>
								<option value="Non-Malaysian">Non-Malaysian</option>
							</select>
							{#if getFieldError('nationality')}
								<small class="text-red-500 block mt-1">{getFieldError('nationality')}</small>
							{/if}
						</div>

						<div>
							<label for="ic" class="block mb-1 font-medium">IC/Passport Number <span class="text-red-600">*</span></label>
							<input
								type="text"
								id="ic"
								bind:value={ic}
								onblur={() => handleBlur('ic', ic)}
								oninput={() => handleInput('ic')}
								class="w-full border rounded-lg p-3"
								placeholder="IC or Passport Number"
							/>
							{#if getFieldError('ic')}
								<small class="text-red-500 block mt-1">{getFieldError('ic')}</small>
							{/if}
						</div>

						<div>
							<label for="phoneNumber" class="block mb-1 font-medium">Phone Number <span class="text-red-600">*</span></label>
							<input
								type="tel"
								id="phoneNumber"
								bind:value={phoneNumber}
								onblur={() => handleBlur('phoneNumber', phoneNumber)}
								oninput={() => handleInput('phoneNumber')}
								class="w-full border rounded-lg p-3"
								placeholder="+60123456789"
							/>
							{#if getFieldError('phoneNumber')}
								<small class="text-red-500 block mt-1">{getFieldError('phoneNumber')}</small>
							{/if}
						</div>

						<div>
							<label for="location" class="block mb-1 font-medium">Location <span class="text-red-600">*</span></label>
							<input
								type="text"
								id="location"
								bind:value={location}
								onblur={() => handleBlur('location', location)}
								oninput={() => handleInput('location')}
								class="w-full border rounded-lg p-3"
								placeholder="Your area"
							/>
							{#if getFieldError('location')}
								<small class="text-red-500 block mt-1">{getFieldError('location')}</small>
							{/if}
						</div>

						<div>
							<label for="occupation" class="block mb-1 font-medium">Occupation <span class="text-red-600">*</span></label>
							<input
								type="text"
								id="occupation"
								bind:value={occupation}
								onblur={() => handleBlur('occupation', occupation)}
								oninput={() => handleInput('occupation')}
								class="w-full border rounded-lg p-3"
								placeholder="Your occupation"
							/>
							{#if getFieldError('occupation')}
								<small class="text-red-500 block mt-1">{getFieldError('occupation')}</small>
							{/if}
						</div>

						<div>
							<label for="reason" class="block mb-1 font-medium">Reason to seek psychological service <span class="text-red-600">*</span></label>
							<textarea
								id="reason"
								bind:value={reason}
								onblur={() => handleBlur('reason', reason)}
								oninput={() => handleInput('reason')}
								rows="4"
								class="w-full border rounded-lg p-3"
								placeholder="Please describe your reason..."
							></textarea>
							{#if getFieldError('reason')}
								<small class="text-red-500 block mt-1">{getFieldError('reason')}</small>
							{/if}
						</div>

						<div data-field="languages">
							<label class="block mb-2 font-medium">Preferred Spoken Language <span class="text-red-600">*</span></label>
							<div class="flex flex-col gap-2">
								<label class="flex items-center gap-2 cursor-pointer">
									<input
										type="checkbox"
										bind:checked={isEnglish}
										onchange={() => {
											handleInput('languages');
											handleBlur('languages', null);
										}}
										class="w-5 h-5 accent-primary"
									/>
									<span>English</span>
								</label>
								<label class="flex items-center gap-2 cursor-pointer">
									<input
										type="checkbox"
										bind:checked={isChinese}
										onchange={() => {
											handleInput('languages');
											handleBlur('languages', null);
										}}
										class="w-5 h-5 accent-primary"
									/>
									<span>Chinese</span>
								</label>
								<label class="flex items-center gap-2 cursor-pointer">
									<input
										type="checkbox"
										bind:checked={isMalay}
										onchange={() => {
											handleInput('languages');
											handleBlur('languages', null);
										}}
										class="w-5 h-5 accent-primary"
									/>
									<span>Malay</span>
								</label>
							</div>
							{#if getFieldError('languages')}
								<small class="text-red-500 block mt-1">{getFieldError('languages')}</small>
							{/if}
						</div>

						<div>
							<label for="eContactName" class="block mb-1 font-medium">Emergency Contact Name <span class="text-red-600">*</span></label>
							<input
								type="text"
								id="eContactName"
								bind:value={eContactName}
								onblur={() => handleBlur('eContactName', eContactName)}
								oninput={() => handleInput('eContactName')}
								class="w-full border rounded-lg p-3"
								placeholder="Emergency contact name"
							/>
							{#if getFieldError('eContactName')}
								<small class="text-red-500 block mt-1">{getFieldError('eContactName')}</small>
							{/if}
						</div>

						<div>
							<label for="eContactNumber" class="block mb-1 font-medium">Emergency Contact Number <span class="text-red-600">*</span></label>
							<input
								type="tel"
								id="eContactNumber"
								bind:value={eContactNumber}
								onblur={() => handleBlur('eContactNumber', eContactNumber)}
								oninput={() => handleInput('eContactNumber')}
								class="w-full border rounded-lg p-3"
								placeholder="+60123456789"
							/>
							{#if getFieldError('eContactNumber')}
								<small class="text-red-500 block mt-1">{getFieldError('eContactNumber')}</small>
							{/if}
						</div>

						<div>
							<label for="eContactRelationship" class="block mb-1 font-medium">Emergency Contact Relationship <span class="text-red-600">*</span></label>
							<input
								type="text"
								id="eContactRelationship"
								bind:value={eContactRelationship}
								onblur={() => handleBlur('eContactRelationship', eContactRelationship)}
								oninput={() => handleInput('eContactRelationship')}
								class="w-full border rounded-lg p-3"
								placeholder="e.g., Spouse, Parent, Sibling"
							/>
							{#if getFieldError('eContactRelationship')}
								<small class="text-red-500 block mt-1">{getFieldError('eContactRelationship')}</small>
							{/if}
						</div>

						<div>
							<label for="heardAboutUs" class="block mb-1 font-medium">How did you know about us?</label>
							<select id="heardAboutUs" bind:value={heardAboutUs} class="w-full border rounded-lg p-3">
								<option value="">-- Select --</option>
								<option value="Instagram">Instagram</option>
								<option value="Xiao Hong Shu 小红书">Xiao Hong Shu 小红书</option>
								<option value="Facebook">Facebook</option>
								<option value="Friends/Family">Friends/Family</option>
								<option value="Ads">Ads</option>
								<option value="Other">Other</option>
							</select>
						</div>

						{#if heardAboutUs === 'Other'}
							<div>
								<label for="heardAboutUsOther" class="block mb-1 font-medium">Please specify:</label>
								<input type="text" id="heardAboutUsOther" bind:value={heardAboutUsOther} class="w-full border rounded-lg p-3" placeholder="How did you know about us?" />
							</div>
						{/if}

						<!-- Captcha -->
						<div class="flex justify-center pt-4">
							<Turnstile
								bind:this={turnstileRef}
								onSuccess={handleTurnstileSuccess}
								onError={handleTurnstileError}
								onExpired={handleTurnstileExpired}
								theme="light"
							/>
						</div>

						<div class="pt-4">
							<button
								type="button"
								onclick={goToStep2}
								class="w-full py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-light transition-colors"
							>
								Continue to Consent Form
							</button>
						</div>
					</div>
				{:else}
					<!-- Step 2: Consent Form -->
					<h2 class="text-2xl font-bold text-center text-primary mb-6">Review & Sign Consent Form</h2>

					<!-- PDF Preview -->
					<div class="pdf-container mb-6">
						<embed
							src="/files/Capyness Consent Form.pdf#toolbar=0&navpanes=0"
							type="application/pdf"
							class="w-full h-[50vh] border rounded-lg"
						/>
					</div>

					<!-- Signature Section -->
					<div class="bg-[#fafafa] p-6 rounded-lg border">
						<p class="text-center font-semibold mb-4">Your Signature</p>
						<div class="border-2 border-primary rounded-lg bg-white mx-auto max-w-[300px]">
							<canvas bind:this={signatureCanvas} class="w-full h-[150px]"></canvas>
						</div>

						<div class="flex flex-wrap justify-center gap-4 mt-4">
							<button
								type="button"
								onclick={() => signaturePad?.clear()}
								class="px-6 py-2 border border-primary text-primary rounded-lg hover:bg-[#F5F0E8] transition-colors"
							>
								Clear
							</button>
						</div>
					</div>

					<div class="flex flex-wrap gap-4 mt-6">
						<button
							type="button"
							onclick={goToStep1}
							class="flex-1 py-3 border border-gray-300 text-gray-600 rounded-lg font-medium hover:bg-gray-50 transition-colors"
						>
							Back
						</button>
						<button
							type="button"
							onclick={submitForm}
							disabled={isLoading}
							class="flex-1 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
						>
							{#if isLoading}
								Submitting...
							{:else}
								Submit Registration
							{/if}
						</button>
					</div>
				{/if}
			</div>

			<!-- Back to login link -->
			<div class="text-center mt-6">
				<p class="text-gray-600">
					Already have an account?
					<a href="/login" class="text-primary-light hover:underline font-medium">Login here</a>
				</p>
			</div>
		{/if}
	</div>
</div>

<style>
	#guest-form-container {
		padding-top: 120px;
	}

	input, select, textarea {
		border-color: #ddd;
	}

	input:focus, select:focus, textarea:focus {
		outline: none;
		border-color: #897157;
		box-shadow: 0 0 0 2px rgba(137, 113, 87, 0.2);
	}
</style>
