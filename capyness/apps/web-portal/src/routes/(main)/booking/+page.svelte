<script lang="ts">
	// import
	import { onMount, tick } from 'svelte';
	import type { SessionTypeSelectionModel } from '@db/models/sessionType-model';
	import { SessionMode } from '@db/models/enum.js';
	import Button from '$lib/components/Button.svelte';
	import type { AddBookingModel, BookingSlotModel } from '@db/models/booking-model.js';
	import type { DateDropdownModel } from '$lib/server/models/general-model.js';
	import { format } from 'date-fns';
	import { goto } from '$app/navigation';
	import { alertMessage } from '$lib/store.js';
	import type { SubClientListingModel } from '@db/models/client-model.js';
	import { page } from '$app/state';
	import { utcToMalaysia } from '@db/utils/date.js';

	// variables
	const { data } = $props();
	const client = $state(data.client);
	const sessionTypeList = $state(data.sessionTypeList || []);
	const subClientList: SubClientListingModel[] = $state(data.subClientList || []);
    let selectedClientId = $state(page.url.searchParams.get("clientId") || client.id);

	if (page.url.searchParams.has("clientId")) {
		const cleanUrl = page.url.pathname + page.url.hash; 
		goto(cleanUrl, { replaceState: true, noScroll: true });
	}

	let modeList: any[] = $state([]);
	const clientSessionList = $state(data.clientSessionList || []);
	const totalSessionCount: number = $derived(clientSessionList.reduce((acc, session) => acc + session.count, 0));
	let dateList: DateDropdownModel[] = $state(data.dateList || []);
	let timeList: BookingSlotModel[] = $state(data.timeList || []);
	let selectedTime: BookingSlotModel | null = $state(null);
	let selectedDate: Date | null = $state(null);
	let selectedDateStr: string = $state('');  

	// date dropdown state
	let selectedDay: string = $state('');
	let selectedMonth: string = $state('');
	let selectedYear: string = $state('');

	let days: string[] = $derived(
		selectedYear && selectedMonth
			? getDaysInMonth(Number(selectedYear), Number(selectedMonth))
			: []
	);

	const months = [
		{ label: 'Jan', value: "0" },
		{ label: 'Feb', value: "1" },
		{ label: 'Mar', value: "2" },
		{ label: 'Apr', value: "3" },
		{ label: 'May', value: "4" },
		{ label: 'Jun', value: "5" },
		{ label: 'Jul', value: "6" },
		{ label: 'Aug', value: "7" },
		{ label: 'Sep', value: "8" },
		{ label: 'Oct', value: "9" },
		{ label: 'Nov', value: "10" },
		{ label: 'Dec', value: "11" }
	];

	const years = Array.from({ length: 20 }, (_, i) =>
		(new Date().getFullYear() + i).toString()
	);

	const toInput = (d: Date) =>
  	`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

	const minDate = $derived(dateList.length ? toInput(dateList[0].date) : undefined);
	const maxDate = $derived(dateList.length ? toInput(dateList[dateList.length - 1].date) : undefined);

	// functions
	const getModeOptions = (id: string) => {
		const options = [];

		const selectedSessionType: SessionTypeSelectionModel = sessionTypeList.find(
			(st) => st.id === id
		)!;

		if (selectedSessionType.isOnline) {
			options.push({ value: SessionMode.Online, label: 'Online Session', isSelected: false });
		}

		if (selectedSessionType.isInPerson) {
			options.push({ value: SessionMode.InPerson, label: 'In-Person Session', isSelected: false });
		}

		if (options.length === 0) {
			options.push({ value: SessionMode.InPerson, label: 'In-Person Session', isSelected: false });
		}

		options[0].isSelected = true; // Default to First Option

		modeList = options;
	};

	const setSelectedSessionType = (id: string) => {
		sessionTypeList.forEach((type) => {
			type.isSelected = type.id === id;
		});

		getModeOptions(id);
	};

	const setSelectedMode = (value: string) => {
		modeList.forEach((mode) => {
			mode.isSelected = mode.value === value;
		});
	};

	const getSelectedSessionType = () => {
		return sessionTypeList.find((type) => type.isSelected);
	};

	const getSelectedMode = () => {
		return modeList.find((mode) => mode.isSelected);
	};

	function applyPastTimeGuard(date: Date | null, list: BookingSlotModel[]): BookingSlotModel[] {
		const now = utcToMalaysia(new Date());
		if (!date) return list;

		// Convert incoming date too, just to be safe
    	const targetDate = utcToMalaysia(date);

		// Check if date is in the past
		const isPast =
			targetDate.getFullYear() < now.getFullYear() ||
			(targetDate.getFullYear() === now.getFullYear() && targetDate.getMonth() < now.getMonth()) ||
			(targetDate.getFullYear() === now.getFullYear() &&
				targetDate.getMonth() === now.getMonth() &&
				targetDate.getDate() < now.getDate());


		if (isPast) {
			return list.map((s) => ({ ...s, isAvailable: false }));
		}

		if (targetDate.getDay() === 0) {
			return list.map((s) => ({ ...s, isAvailable: false }));
		}

		const isToday =
			targetDate.getFullYear() === now.getFullYear() &&
			targetDate.getMonth() === now.getMonth() &&
			targetDate.getDate() === now.getDate();

	// Check if booking is at least 24 hours in the future
	// Calculate the time difference for each slot
	return list.map((s) => {
		const slotDateTime = new Date(targetDate);
		const hour = Math.floor(s.time / 60);
		const minute = s.time % 60;
		slotDateTime.setHours(hour, minute, 0, 0);
		const hoursDifference = (slotDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
		
		// For today, also check that the slot time is after current time
	if (isToday) {
		const cutoff = now.getHours() * 60 + now.getMinutes();
			return {
			...s,
				isAvailable: s.isAvailable && s.time > cutoff && hoursDifference >= 24
			};
	}

		// For future dates, only check 24-hour minimum
		return {
			...s,
			isAvailable: s.isAvailable && hoursDifference >= 24
		};
	});
	}

	const changeDate = async (event: Event) => {
		if (!selectedYear || !selectedMonth) return;

		const y = Number(selectedYear);
		const m = Number(selectedMonth);

		// adjust selectedDay if invalid
		const maxDay = new Date(y, m + 1, 0).getDate();
		let d = Number(selectedDay) || 1;
		if (d > maxDay) {
			d = maxDay;
			selectedDay = String(d).padStart(2, '0');
		}

		selectedDate = new Date(y, m, d);
		selectedDateStr = toInput(selectedDate);

		const response = await fetch(`/api/v1/bookings/slots?date=${selectedDate.toISOString()}`, {
			method: 'GET',
			headers: { 'Content-Type': 'application/json' }
		});

		if (!response.ok) {
			console.error('Failed to fetch booking slots:', response.statusText);
			return;
		}

		const fetched: BookingSlotModel[] = (await response.json()) || [];
		timeList = applyPastTimeGuard(selectedDate, fetched);

		if (!selectedTime || !selectedTime.isAvailable) {
			selectedTime = timeList.find((s) => s.isAvailable) || null;
		}
	};

	function getDaysInMonth(year: number, month: number): string[] {
		const lastDay = new Date(year, month + 1, 0).getDate();
		return Array.from({ length: lastDay }, (_, i) =>
			(i + 1).toString().padStart(2, '0')
		);
	}

	const selectTimeSlot = (slot: BookingSlotModel) => {
		if (slot.isAvailable) {
			selectedTime = slot;
		}
	};

	const book = async () => {
		if (!selectedDate || !selectedTime) {
			alertMessage.set('Please select a date and time');
			return;
		}

	// Create UTC datetimes from Malaysia time selection
	const dateMalaysia = utcToMalaysia(selectedDate);
	const year = dateMalaysia.getFullYear();
	const month = dateMalaysia.getMonth();
	const day = dateMalaysia.getDate();
	const hour = Math.floor(selectedTime.time / 60);
	const minute = selectedTime.time % 60;

	// Create UTC datetime representing the Malaysia time selection
	// Malaysia is UTC+8, so subtract 8 hours to get UTC
	const startTimeUtc = new Date(Date.UTC(year, month, day, hour - 8, minute, 0));
	const endTimeUtc = new Date(startTimeUtc.getTime() + 60 * 60 * 1000); // +1 hour

		const model: AddBookingModel = {
			clientId: selectedClientId,
			sessionTypeId: getSelectedSessionType()?.id || '',
			startTime: startTimeUtc,
			endTime: endTimeUtc,
			mode: getSelectedMode()?.value || SessionMode.InPerson,
			remarks: ''
		};

		console.log('page front end start time (UTC): ' + startTimeUtc.toISOString());
		console.log('page front end end time (UTC): ' + endTimeUtc.toISOString());

		const response = await fetch('/api/v1/bookings/add', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(model)
		});

		if (!response.ok) {
			const data = await response.json();
            console.error(data);
			alertMessage.set(data.errorMessage || 'Failed to add booking');
			return;
		}

		goto('booking-success');
	};

	// onMount
	onMount(() => {
		getModeOptions(sessionTypeList[0].id);

		const now = utcToMalaysia(new Date()); // ensure Malaysia time

		// Round up to the next full hour
		const nextHour = new Date(now);
		nextHour.setMinutes(0, 0, 0);
		if (now.getMinutes() > 0) {
			nextHour.setHours(now.getHours() + 1);
		}

		let initialDate = now;

		// If today is Sunday or no slots today, fallback to API-provided first date
		if (initialDate.getDay() === 0 || !dateList.some(d => 
			d.date.getDate() === initialDate.getDate() &&
			d.date.getMonth() === initialDate.getMonth() &&
			d.date.getFullYear() === initialDate.getFullYear()
		)) {
			initialDate = dateList.length ? dateList[0].date : now;
		}

		// Set dropdown defaults
		selectedDay = String(initialDate.getDate()).padStart(2, '0');
		selectedMonth = String(initialDate.getMonth()); 
		selectedYear = String(initialDate.getFullYear());

		// Sync selectedDate and string
		selectedDate = initialDate;
		selectedDate.setHours(0, 0, 0, 0);
		selectedDateStr = toInput(initialDate);

		// Apply time slots
		timeList = applyPastTimeGuard(selectedDate, timeList);
		if (!selectedTime || !selectedTime.isAvailable) {
			selectedTime = timeList.find((s) => s.isAvailable) ?? null;
		}

		tick().then(async () => {
			await changeDate(new Event("init"));

			// If today → pick the next available slot >= nextHour
			if (selectedDate?.toDateString() === now.toDateString()) {
				// Malaysia minutes cutoff
            	const cutoff = now.getHours() * 60 + now.getMinutes();

				selectedTime = timeList.find((s) => s.isAvailable && s.time >= cutoff) ?? null;
			} else {
				selectedTime = timeList.find((s) => s.isAvailable) ?? null;
			}

			// If no slots available today → move to tomorrow (skip Sundays)
			if (!selectedTime) {
				let nextDate = new Date(now);
				do {
					nextDate.setDate(nextDate.getDate() + 1);
				} while (nextDate.getDay() === 0); // skip Sundays

				// Update state
				selectedDay = String(nextDate.getDate()).padStart(2, '0');
				selectedMonth = String(nextDate.getMonth());
				selectedYear = String(nextDate.getFullYear());
				selectedDate = nextDate;
				selectedDateStr = toInput(nextDate);

				// Fetch slots for next valid day
				await changeDate(new Event("auto-forward"));
				selectedTime = timeList.find((s) => s.isAvailable) ?? null;
			}
		});	
	});

</script>

<div class="flex flex-col items-center justify-start">
	<div class="section-container mb-20 mt-10 flex flex-row items-start justify-between gap-10 px-8">
		<!-- left section -->
		<div class="left-section p-10">
			<div id="banner" class="flex flex-col items-center justify-start">
				<img src="/images/booking-banner-img.png" alt="Booking Page Banner Image" class="mb-5"/>
				<div class="mb-8 flex flex-row items-end justify-center gap-4">
					<img src="/images/diamond.svg" alt="Diamond Shape" />
					<h1>Let's Talk</h1>
					<img src="/images/diamond.svg" alt="Diamond Shape" />
				</div>
			</div>

			<div id="selection" class="mb-10 flex flex-col items-center justify-start">
				<div class="flex flex-col items-center justify-start">
					<h2 class="mb-5">What type of session would you like?</h2>
					<div class="mb-12 flex max-w-4/5 flex-row flex-wrap items-center justify-center gap-5">
						{#each sessionTypeList as type}
							{@const sessionCount = clientSessionList.find(x => x.sessionTypeId === type.id)?.count ?? 0}
							<button
								class="booking-btn"
								class:selected-booking-btn={type.isSelected}
								disabled={sessionCount === 0}
								onclick={() => setSelectedSessionType(type.id)}>
								<span class="session-btn-content">
									<span class="session-name">{type.name}</span>
									<span class="session-count-badge" class:low-count={sessionCount > 0 && sessionCount < 3}>
										{sessionCount} left
									</span>
								</span>
							</button>
						{/each}
					</div>
				</div>

        		<div class="profile-divider mb-16"></div>

				<div class="flex flex-col items-center justify-start">
					<h2 class="mb-5">Would you prefer online or in-person</h2>
					<div class="mb-12 flex flex-row flex-wrap items-center justify-center gap-5">
						{#each modeList as mode}
							<button
								class="booking-btn"
								class:selected-booking-btn={mode.isSelected}
								onclick={() => setSelectedMode(mode.value)}>{mode.label}</button
							>
						{/each}
					</div>
				</div>
			</div>

        	<div class="profile-divider mb-16"></div>

			<div id="time" class="flex flex-col items-center justify-start">
				<h2>Let's pick a time that works for you!</h2>
				<h3 class="mb-4">We are open 10am - 7pm, Monday to Saturday</h3>
				<div class="mb-12 flex flex-col items-stretch justify-center gap-5">

					<!-- Date Selection -->
					<div class="flex flex-col items-center justify-start">
						<h4 class="mb-5 text-center">Select Date</h4>
						<div class="flex justify-center items-center gap-3 text-gray-700">
							<select bind:value={selectedDay} onchange={changeDate} class="date-select">
								{#each days as d}
									<option value={d}>{d}</option>
								{/each}
							</select>

							<select bind:value={selectedMonth} onchange={changeDate} class="date-select">
								{#each months as m}
									<option value={m.value}>{m.label}</option>
								{/each}
							</select>

							<select bind:value={selectedYear} onchange={changeDate} class="date-select">
								{#each years as y}
									<option value={y}>{y}</option>
								{/each}
							</select>
						</div>
					</div>

					<div class="bg-primary mx-8 w-[1px]"></div>
					<div class="">
						<h4 class="mb-5">Select Time</h4>
						<div class="flex flex-row flex-wrap items-start justify-center gap-4">
							{#each timeList as slot}
								<button
									class="booking-time-btn"
									disabled={!slot.isAvailable}
									class:selected-booking-time-btn={slot.time === selectedTime?.time}
									onclick={() => selectTimeSlot(slot)}
								>
									{slot.label}
								</button>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>

		<!-- right section -->
		<div class="right-section">
			<div id="review" class="mb-26 flex flex-col items-center justify-start w-full">
				<div
					class="bg-tertiary border-primary flex w-fit min-w-[500px] flex-col items-center rounded-2xl border-2 px-10 py-5 w-full auto-min-width"
				>
					<div class="flex w-full flex-row items-center justify-between">
						<svg
							width="28"
							height="24"
							viewBox="0 0 28 24"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<mask
								id="mask0_328_2062"
								style="mask-type:luminance"
								maskUnits="userSpaceOnUse"
								x="0"
								y="0"
								width="28"
								height="24"
							>
								<path d="M27.913 0.654297H0V23.9023H27.913V0.654297Z" fill="white" />
							</mask>
							<g mask="url(#mask0_328_2062)">
								<path
									d="M27.9529 12.6548C27.9529 14.9224 27.1456 17.139 25.633 19.0245C24.1204 20.9099 21.9705 22.3795 19.4552 23.2473C16.9398 24.1151 14.172 24.3422 11.5017 23.8999C8.83134 23.4575 6.37848 22.3657 4.45323 20.7623C2.52798 19.1589 1.21681 17.1161 0.685536 14.8921C0.154259 12.6681 0.426729 10.3628 1.46849 8.26777C2.51025 6.17274 4.27452 4.38204 6.5382 3.12211C8.80187 1.86219 11.4633 1.18962 14.1859 1.18945C15.9938 1.18934 17.7839 1.48582 19.4542 2.06196C21.1245 2.6381 22.6422 3.48261 23.9206 4.54728C25.199 5.61194 26.2131 6.87591 26.9049 8.267C27.5968 9.65809 27.9529 11.1491 27.9529 12.6548Z"
									fill="#897157"
								/>
								<path
									d="M17.0273 3.8877C20.0262 4.76944 22.4877 6.59904 23.8793 8.98071C24.9047 10.8448 25.2044 12.9294 24.7363 14.9424"
									stroke="white"
									stroke-width="3"
									stroke-miterlimit="10"
									stroke-linecap="round"
								/>
							</g>
						</svg>
						<svg
							width="28"
							height="24"
							viewBox="0 0 28 24"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<mask
								id="mask0_328_2062"
								style="mask-type:luminance"
								maskUnits="userSpaceOnUse"
								x="0"
								y="0"
								width="28"
								height="24"
							>
								<path d="M27.913 0.654297H0V23.9023H27.913V0.654297Z" fill="white" />
							</mask>
							<g mask="url(#mask0_328_2062)">
								<path
									d="M27.9529 12.6548C27.9529 14.9224 27.1456 17.139 25.633 19.0245C24.1204 20.9099 21.9705 22.3795 19.4552 23.2473C16.9398 24.1151 14.172 24.3422 11.5017 23.8999C8.83134 23.4575 6.37848 22.3657 4.45323 20.7623C2.52798 19.1589 1.21681 17.1161 0.685536 14.8921C0.154259 12.6681 0.426729 10.3628 1.46849 8.26777C2.51025 6.17274 4.27452 4.38204 6.5382 3.12211C8.80187 1.86219 11.4633 1.18962 14.1859 1.18945C15.9938 1.18934 17.7839 1.48582 19.4542 2.06196C21.1245 2.6381 22.6422 3.48261 23.9206 4.54728C25.199 5.61194 26.2131 6.87591 26.9049 8.267C27.5968 9.65809 27.9529 11.1491 27.9529 12.6548Z"
									fill="#897157"
								/>
								<path
									d="M17.0273 3.8877C20.0262 4.76944 22.4877 6.59904 23.8793 8.98071C24.9047 10.8448 25.2044 12.9294 24.7363 14.9424"
									stroke="white"
									stroke-width="3"
									stroke-miterlimit="10"
									stroke-linecap="round"
								/>
							</g>
						</svg>
					</div>
					<div class="w-full">
						<h3 class="mt-3 mb-6 font-bold">Review & Confirm</h3>

						{#if subClientList.length > 0}
						<div class="mb-5 flex flex-col">
							<p class="font-bold mb-2 text-sm">Select User</p>
							<select class="select-usr-block text-center text-lg font-semibold" bind:value={selectedClientId}>
								{#each subClientList as option}
									{#if option.isConsentFormSigned && option.isDetailsFormFilled}
										<option value="{option.clientId}">{option.fullName}</option>
									{/if}
								{/each}
							</select>
						</div>
						{/if}

						<div class="booking-summary-card mb-5">
							<div class="summary-row">
								<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
									<circle cx="12" cy="7" r="4"/>
								</svg>
								<span class="summary-value">{getSelectedSessionType()?.name}</span>
							</div>
							<div class="summary-row">
								<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<circle cx="12" cy="12" r="10"/>
									<path d="M12 6v6l4 2"/>
								</svg>
								<span class="summary-value">{getSelectedMode()?.label}</span>
							</div>
							<div class="summary-row">
								<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
									<line x1="16" y1="2" x2="16" y2="6"/>
									<line x1="8" y1="2" x2="8" y2="6"/>
									<line x1="3" y1="10" x2="21" y2="10"/>
								</svg>
								<span class="summary-value">{format(selectedDate!, 'EEE, d MMM yyyy')}</span>
							</div>
							<div class="summary-row">
								<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
									<circle cx="12" cy="12" r="10"/>
									<polyline points="12 6 12 12 16 14"/>
								</svg>
								<span class="summary-value">{selectedTime?.label}</span>
							</div>
						</div>
					</div>

					{#if totalSessionCount < 6}
					<div class="low-session-notice mb-4">
						<span class="notice-icon">!</span>
						<span class="notice-text">You have {totalSessionCount} session{totalSessionCount === 1 ? '' : 's'} remaining.</span>
						<button onclick={() => goto('/packages')} class="notice-link">Top up →</button>
					</div>
					{/if}

					<button onclick={book} class="booknow-btn">
						Book Now
					</button>
				</div>
			</div>
		</div>
	</div>
</div>

<style>
	h1 {
		font-size: 40px;
		font-weight: 400;
		text-align: center;
		font-style: italic;
		line-height: 30px;
	}

	h2 {
		font-size: 28px;
		font-weight: 700;
		text-align: center;
	}

	h3 {
		font-size: 24px;
		text-align: center;
	}

	h4 {
		font-size: 21px;
		font-weight: 700;
		text-align: center;
	}

	.booking-btn {
		padding: 12px 24px;
		width: 300px;
		border-radius: 9999px;
		background-color: white;
		border: solid 2px var(--color-primary);
		color: var(--color-primary);
		cursor: pointer;
		font-size: 18px;
	}

	.selected-booking-btn {
		background-color: var(--color-primary-lighter);
		color: white;
	}

	.session-btn-content {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 4px;
	}

	.session-name {
		font-weight: 500;
	}

	.session-count-badge {
		font-size: 13px;
		font-weight: 600;
		opacity: 0.85;
	}

	.selected-booking-btn .session-count-badge {
		opacity: 0.9;
	}

	.low-count {
		color: #c45c3a;
	}

	.selected-booking-btn .low-count {
		color: #ffd4c7;
	}

	.booking-btn:disabled .session-count-badge {
		color: #999;
	}

	.booking-time-btn {
		padding-block: 8px;
		border: solid 1px var(--color-primary);
		border-radius: 16px;
		width: 120px;
		background-color: white;
		color: var(--color-primary);
		font-size: 21px;
		cursor: pointer;
		text-wrap: nowrap;
	}

	.booking-time-btn:disabled {
		background-color: var(--color-focus);
		border: solid 1px var(--color-focus);
		color: white;
		cursor: not-allowed;
	}

	.selected-booking-time-btn {
		background-color: var(--color-primary-lighter);
		color: white;
	}

	.left-section {
		background-color: white;
		border-radius: 15px;
		box-shadow: 1px 4px 20px 0px #00000040;
	}

	.right-section {
		position: sticky;
		top: 100px;
		align-self: flex-start;
		padding-top: 40px;
	}

	.profile-divider {
        width: calc(100%);
        margin-left: -5vw;
        height: 1px;
        background-color: var(--color-primary);
        margin-left: auto;
        margin-right: auto;
    }

	.date-select {
		background-color: white; /* subtle cream */
		border: 1px solid #897157; /* brown border */
		color: #6b4f2c;            /* brown text */
		border-radius: 8px;
		padding: 6px 16px;
		font-weight: 500;
		text-align: center;
		min-width: 100px;
		cursor: pointer;

		appearance: none;
		-webkit-appearance: none;
		-moz-appearance: none;

		background-image: url("data:image/svg+xml;utf8,<svg fill='%236b4f2c' height='18' viewBox='0 0 24 24' width='18' xmlns='http://www.w3.org/2000/svg'><path d='M7 10l5 5 5-5z'/></svg>");
		background-repeat: no-repeat;
		background-position: right 10px center;
		background-size: 14px;
		font-size: 1.25rem;
		padding-top: 8px;
		padding-bottom: 8px;
	}

	.date-select:focus {
		outline: none;
		border-color: #6b4f2c;
		box-shadow: 0 0 4px rgba(137, 113, 87, 0.4);
	}

	.select-usr-block {
		width: 100%;
		background-color: white !important;
		padding: 8px 12px;
		border: 1px solid var(--color-primary);
		border-radius: 8px;
		cursor: pointer;
	}

	.booking-summary-card {
		background: white;
		border: 1.5px solid var(--color-primary);
		border-radius: 12px;
		padding: 16px;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.summary-row {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--color-primary);
	}

	.summary-row svg {
		flex-shrink: 0;
		opacity: 0.8;
	}

	.summary-value {
		font-size: 15px;
		font-weight: 500;
		color: #6b4530;
	}

	.booknow-btn {
		width: 100%;
		background: var(--color-primary-lighter);
		color: white;
		border-radius: 50px;
		padding: 10px;
		font-size: 18px;
		font-weight: 600;
		cursor: pointer;
		border: 2px solid var(--color-primary-dark);
	}

	.low-session-notice {
		display: flex;
		align-items: center;
		gap: 10px;
		background: linear-gradient(135deg, #fff5f0 0%, #ffeee6 100%);
		border: 1px solid #e8c4b8;
		border-radius: 12px;
		padding: 12px 16px;
		width: 100%;
	}

	.notice-icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 22px;
		height: 22px;
		background: #c45c3a;
		color: white;
		border-radius: 50%;
		font-size: 13px;
		font-weight: bold;
		flex-shrink: 0;
	}

	.notice-text {
		flex: 1;
		font-size: 14px;
		color: #6b4530;
		font-weight: 500;
	}

	.notice-link {
		background: none;
		border: none;
		color: #c45c3a;
		font-size: 14px;
		font-weight: 600;
		cursor: pointer;
		padding: 4px 8px;
		border-radius: 6px;
		transition: background-color 0.2s;
		white-space: nowrap;
	}

	.notice-link:hover {
		background: rgba(196, 92, 58, 0.1);
	}

	.booking-btn:disabled {
		cursor: not-allowed;
		background-color: #f2f2f2;
		color: #aaa; 
		border-color: #ddd; 
	}

	@media (max-width: 600px) {
		.section-container {
			padding-left: 5px;
			padding-right: 5px;
			margin-bottom: 0;
		}

		.low-session-notice {
			flex-wrap: wrap;
		}

		.notice-link {
			width: 100%;
			text-align: center;
			margin-top: 4px;
		}
	}

	@media (max-width: 992px) {
		.section-container {
			flex-direction: column;
			align-items: stretch;
		}

		.auto-min-width {
			min-width: auto !important;
		}

		.right-section {
			position: static;
		}
	}
</style>
