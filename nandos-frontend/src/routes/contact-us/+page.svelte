<script lang="ts">
	import BgImage from '$lib/assets/images/contact_us/contact-bg.png';
	import CardBg from '$lib/assets/images/contact_us/card-bg.png';
	import { LoveIcon } from '$lib/components/icons';
	import * as Select from '$lib/components/ui/select';
	import DropdownBlackIcon from '$lib/assets/icons/common/dropdown-black.svg';
	import PinIcon from '$lib/assets/icons/common/pin.svg';
	import MobileIcon from '$lib/assets/icons/common/mobile.svg';
	import MailIcon from '$lib/assets/icons/common/mail.svg';
	import TimeIcon from '$lib/assets/icons/common/time.svg';
	import * as m from '$lib/paraglide/messages';
	import { page } from '$app/state';
	import { CountryCode, FabState } from '$lib/types/enum';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store';
	import { enhance } from '$app/forms';

	// Form state
	let name = $state('');
	let email = $state('');
	let mobileNumber = $state('');
	let category = $state(m['contact_us_page.category_general']());
	let message = $state('');

	// Categories with translations
	const categories = $derived([
		{ value: 'general', label: m['contact_us_page.category_general']() },
		{ value: 'feedback', label: m['contact_us_page.category_feedback']() },
		{ value: 'complaint', label: m['contact_us_page.category_complaint']() },
		{ value: 'partnership', label: m['contact_us_page.category_partnership']() },
		{ value: 'media', label: m['contact_us_page.category_media']() },
		{ value: 'other', label: m['contact_us_page.category_other']() }
	]);

	onMount(() => {
		fabState.set(FabState.HIDDEN);
	});
</script>

<div class="min-h-screen bg-background">
	<!-- Hero Section -->
	<section class="relative">
		<!-- Background Image - displayed naturally to preserve angled bottom -->
		<img class="h-auto w-full" src={BgImage} alt="Contact Us Background" />

		<!-- Content overlay -->
		<div class="absolute inset-0 flex flex-col items-center justify-center px-6">
			<!-- Title -->
			<h1
				class="-rotate-3 text-center font-brand text-[clamp(64px,8vw+16px,148px)] leading-none text-white"
			>
				{m['contact_us_page.title']()}
			</h1>
		</div>
	</section>

	<!-- Main Content Section -->
	<section class="relative container px-6 pt-6 pb-10 md:px-10 md:pt-10 md:pb-20 lg:px-20">
		<div class="relative z-30 flex flex-col-reverse gap-6 md:flex-row md:gap-10">
			<!-- Left Card - Contact Information -->
			<div
				class="relative flex w-full flex-col items-start justify-center gap-6 overflow-hidden rounded-[40px] px-7 pt-14 pb-7 text-white md:flex-1 md:gap-10 md:px-16 md:py-20"
				style="background-image: url('{CardBg}'), linear-gradient(0deg, #005E57, #005E57); background-size: 155.797% 100%, cover; background-position: -178.551px 0px, center; background-repeat: no-repeat; background-blend-mode: lighten, normal;"
			>
				<!-- Content -->
				<div class="relative z-10 flex flex-col items-start">
					<h2 class="mb-8 text-left text-[28px] leading-[110%] font-bold md:mb-10 md:text-[40px]">
						{#if page.data.countryCode === CountryCode.MY}
							{m['contact_us_page.company_name_my']()}
						{:else}
							{m['contact_us_page.company_name_sg']()}
						{/if}
					</h2>

					<div class="flex flex-col gap-6">
						<!-- Address -->
						<div class="flex gap-2.5">
							<div
								class="flex h-8 w-8 shrink-0 -rotate-3 items-center justify-center rounded-[6px] bg-secondary p-1.5 md:h-10 md:w-10 md:rounded-lg md:p-2"
							>
								<img src={PinIcon} alt="Location" class="h-full w-full" />
							</div>
							<p class="text-[18px] leading-[140%] md:text-[20px] md:leading-[150%]">
								{#if page.data.countryCode === CountryCode.MY}
									{m['contact_us_page.address_my']()}
								{:else}
									{m['contact_us_page.address_sg']()}
								{/if}
							</p>
						</div>

						<!-- Phone - Only for Malaysia -->
						{#if page.data.countryCode === CountryCode.MY}
							<div class="flex gap-2.5">
								<div
									class="flex h-8 w-8 shrink-0 -rotate-3 items-center justify-center rounded-[6px] bg-secondary p-1.5 md:h-10 md:w-10 md:rounded-lg md:p-2"
								>
									<img src={MobileIcon} alt="Phone" class="h-full w-full" />
								</div>
								<p class="text-[18px] leading-[140%] md:text-[20px] md:leading-[150%]">
									{m['contact_us_page.phone_my']()}
								</p>
							</div>
						{/if}

						<!-- Email -->
						<div class="flex gap-2.5">
							<div
								class="flex h-8 w-8 shrink-0 -rotate-3 items-center justify-center rounded-[6px] bg-secondary p-1.5 md:h-10 md:w-10 md:rounded-lg md:p-2"
							>
								<img src={MailIcon} alt="Email" class="h-full w-full" />
							</div>
							<p class="text-[18px] leading-[140%] md:text-[20px] md:leading-[150%]">
								{#if page.data.countryCode === CountryCode.MY}
									{m['contact_us_page.email_my']()}
								{:else}
									{m['contact_us_page.email_sg']()}
								{/if}
							</p>
						</div>

						<!-- Hours -->
						<div class="flex gap-2.5">
							<div
								class="flex h-8 w-8 shrink-0 -rotate-3 items-center justify-center rounded-[6px] bg-secondary p-1.5 md:h-10 md:w-10 md:rounded-lg md:p-2"
							>
								<img src={TimeIcon} alt="Hours" class="h-full w-full" />
							</div>
							<div class="text-[18px] leading-[140%] md:text-[20px] md:leading-[150%]">
								<p>
									{#if page.data.countryCode === CountryCode.MY}
										{m['contact_us_page.hours_my']()}
									{:else}
										{m['contact_us_page.hours_sg']()}
									{/if}
								</p>
								<p class="text-white">{m['contact_us_page.hours_note']()}</p>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Right Card - Contact Form -->
			<div class="relative flex w-full flex-col items-start gap-5 md:flex-1">
				<div
					class="relative w-fit -rotate-3 rounded-[16px] bg-orange-200 px-4 py-2.5 md:px-5 md:py-5"
				>
					<!-- Heart Icon Decoration -->
					<div
						class="absolute top-0 right-0 z-50 translate-x-[54%] -translate-y-1/2 scale-50 md:translate-x-[60%] md:scale-100"
					>
						<LoveIcon size={80} color="#FF7338" />
					</div>

					<!-- Write to Us Header -->
					<h2
						class="inline-flex items-center justify-center gap-2.5 font-brand text-[50px] leading-[90%] font-normal text-black md:text-[85px]"
					>
						{m['contact_us_page.write_to_us']()}
					</h2>
				</div>

				<p class="text-lg text-black md:text-[20px]">
					{m['contact_us_page.write_to_us_subtitle']()}
				</p>

				<!-- Contact Form -->
				<form method="POST" action="?/submit" class="w-full space-y-2" use:enhance>
					<!-- Name -->
					<div class="flex flex-col gap-2.5">
						<label for="name" class="text-[18px] font-medium text-black">
							{m['contact_us_page.form_name']()}
						</label>
						<input
							type="text"
							id="name"
							name="name"
							bind:value={name}
							placeholder={m['contact_us_page.form_name_placeholder']()}
							required
							class="-primary w-full rounded-lg border border-gray-300 bg-white px-3 py-[9px] text-[20px] text-black placeholder-primary-black-100 focus:outline-none"
						/>
					</div>

					<!-- Email -->
					<div class="flex flex-col gap-2.5">
						<label for="email" class="text-[18px] font-medium text-black">
							{m['contact_us_page.form_email']()}
						</label>
						<input
							type="email"
							id="email"
							name="email"
							bind:value={email}
							placeholder={m['contact_us_page.form_email_placeholder']()}
							required
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-[9px] text-[20px] text-black placeholder-primary-black-100 focus:outline-none"
						/>
					</div>

					<!-- Mobile Number -->
					<div class="flex flex-col gap-2.5">
						<label for="mobile" class="text-[18px] font-medium text-black">
							{m['contact_us_page.form_mobile']()}
						</label>
						<input
							type="tel"
							id="mobile"
							name="mobileNumber"
							bind:value={mobileNumber}
							placeholder={m['contact_us_page.form_mobile_placeholder']()}
							class="w-full rounded-lg border border-gray-300 bg-white px-3 py-[9px] text-[20px] text-black placeholder-primary-black-100 focus:outline-none"
						/>
					</div>

					<!-- Category -->
					<div class="flex flex-col gap-2.5">
						<label for="category" class="text-[18px] font-medium text-black">
							{m['contact_us_page.form_category']()}
						</label>
						<Select.Root type="single" bind:value={category}>
							<Select.Trigger
								icon={DropdownBlackIcon}
								class="flex h-auto! w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-[9px] text-[20px] text-black"
							>
								<span class={category ? 'text-black' : 'text-gray-400'}>
									{category || m['contact_us_page.form_category_placeholder']()}
								</span>
							</Select.Trigger>
							<Select.Content>
								{#each categories as cat}
									<Select.Item value={cat.label} label={cat.label}>{cat.label}</Select.Item>
								{/each}
							</Select.Content>
						</Select.Root>
					</div>

					<!-- Message -->
					<div class="flex flex-col gap-2.5">
						<label for="message" class="text-[18px] font-medium text-black">
							{m['contact_us_page.form_message']()}
						</label>
						<textarea
							id="message"
							name="message"
							bind:value={message}
							placeholder={m['contact_us_page.form_message_placeholder']()}
							rows={4}
							required
							class="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-[9px] text-[20px] text-black placeholder-primary-black-100 focus:outline-none"
						></textarea>
					</div>

					<!-- Submit Button -->
					<button
						type="submit"
						class="mt-2 w-full cursor-pointer rounded-full bg-black px-6 py-4 text-xl font-semibold text-white transition-colors md:text-2xl"
					>
						{m['contact_us_page.form_submit']()}
					</button>
				</form>
			</div>
		</div>
	</section>
</div>

<style>
</style>
