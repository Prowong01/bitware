<script lang="ts">
	import BgDesktop from '$lib/assets/images/halal_policy/bg.png';
	import BgMobile from '$lib/assets/images/halal_policy/bg-mobile.png';
	import ScopeBg from '$lib/assets/images/halal_policy/scope.png';
	import ScopeBgMobile from '$lib/assets/images/halal_policy/scope-mobile.png';
	import HalalLogoMY from '$lib/assets/images/halal_policy/halal-my.png';
	import HalalLogoSG from '$lib/assets/images/halal_policy/halal-sg.png';
	import CommitmentImg1 from '$lib/assets/images/halal_policy/commitment-1.png';
	import CommitmentImg2 from '$lib/assets/images/halal_policy/commitment-2.png';
	import HandIcon from '$lib/assets/icons/halal/hand.svg';
	import HealthIcon from '$lib/assets/icons/halal/health.svg';
	import JusticeIcon from '$lib/assets/icons/halal/justice.svg';
	import * as m from '$lib/paraglide/messages';
	import { page } from '$app/stores';
	import { CountryCode, FabState } from '$lib/types/enum';
	import { fabState } from '$lib/store';
	import { onMount } from 'svelte';

	const objectives = [{ icon: HealthIcon }, { icon: HandIcon }, { icon: JusticeIcon }];

	const commitmentsGroup1 = [{ num: 1 }, { num: 2 }, { num: 3 }];

	const commitmentsGroup2 = [{ num: 4 }, { num: 5 }, { num: 6 }];

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<div class="min-h-screen bg-background">
	<!-- Hero Section -->
	<section class="relative aspect-4/3 overflow-hidden bg-transparent lg:aspect-3/1">
		<!-- Content -->
		<div class="relative z-20 flex h-full flex-col items-center justify-center px-6">
			<!-- Title -->
			<h1
				class="-translate-y-5 -rotate-3 text-center font-brand text-[clamp(60px,5.5vw,124px)] leading-none text-white lg:-translate-y-15"
			>
				{m['halal_policy_page.title']()}
			</h1>
		</div>

		<!-- Background Images -->
		<div class="absolute inset-0 hidden lg:block">
			<img class="h-full w-full object-cover" src={BgDesktop} alt="" />
		</div>
		<div class="absolute inset-0 lg:hidden">
			<img class="h-full w-full object-cover" src={BgMobile} alt="" />
		</div>
	</section>

	<!-- Introduction + Halal Logo Section -->
	<section class="relative mx-auto max-w-[1440px] px-6 py-8 lg:py-20 xl:px-20">
		<div class="flex flex-col gap-10 xl:flex-row">
			<!-- Desktop: Left Column (intro + objectives), Mobile: Split with order -->
			<div class="flex flex-1 flex-col gap-10 text-justify">
				<!-- Introduction Text (Mobile First, Desktop First) -->
				<p class="order-1 text-base leading-normal text-gray-800 md:text-lg xl:text-2xl">
					{#if $page.data.countryCode === CountryCode.MY}
						{@html m['halal_policy_page.intro_my']()}
					{:else}
						{@html m['halal_policy_page.intro_sg']()}
					{/if}
				</p>

				<!-- Halal Logo (Mobile Second, Desktop: Right Column) -->
				<div class="order-2 flex shrink-0 items-center justify-center px-[15%] md:px-0 xl:hidden">
					<img
						src={$page.data.countryCode === CountryCode.MY ? HalalLogoMY : HalalLogoSG}
						alt="Halal Certification Logo"
						class="h-auto w-full max-w-[450px] md:max-w-[350px]"
					/>
				</div>

				<!-- Halal Policy Objectives (Mobile Third, Desktop Second) -->
				<div class="order-3">
					<h2 class="mb-8 text-2xl font-bold text-black md:text-3xl xl:text-[40px]">
						{m['halal_policy_page.objectives_title']()}
					</h2>

					<div class="flex w-full flex-row gap-3 xl:grid xl:grid-cols-3 xl:gap-6">
						{#each objectives as { icon }, i}
							<div
								class="flex flex-1 flex-col items-center rounded-[8px] bg-[#EEE3DF] p-4 text-center md:rounded-2xl xl:p-6"
							>
								<div class="mb-4">
									<img src={icon} alt="" class="h-12 w-12 xl:h-16 xl:w-16" />
								</div>
								<p class="text-xs font-medium text-black lg:text-2xl">
									{#if i === 0}
										{m['halal_policy_page.objective_1_title']()}
									{:else if i === 1}
										{m['halal_policy_page.objective_2_title']()}
									{:else}
										{m['halal_policy_page.objective_3_title']()}
									{/if}
								</p>
							</div>
						{/each}
					</div>
				</div>
			</div>

			<!-- Halal Logo (Desktop Only - Right Column) -->
			<div class="hidden w-auto shrink-0 items-center justify-start px-[10%] md:px-0 xl:flex">
				<img
					src={$page.data.countryCode === CountryCode.MY ? HalalLogoMY : HalalLogoSG}
					alt="Halal Certification Logo"
					class="h-auto w-full max-w-[390px]"
				/>
			</div>
		</div>
	</section>

	<!-- Our Commitment Section -->
	<section class="relative px-6 pb-8 md:px-10 lg:px-20 lg:pb-30">
		<div class="mx-auto max-w-[1440px]">
			<!-- Title -->
			<h2
				class="mb-10 -rotate-3 text-center font-brand text-[clamp(50px,5vw,112px)] leading-none text-black md:mb-16"
			>
				{m['halal_policy_page.commitment_title']()}
			</h2>

			<!-- Commitment Items with Images - Zigzag Layout -->
			<div class="flex flex-col gap-10">
				<!-- Row 1: Commitments 1-3 (left) + Image (right) -->
				<div class="flex flex-col items-center gap-8 lg:flex-row lg:gap-12">
					<div class="flex flex-1 flex-col gap-6">
						{#each commitmentsGroup1 as { num }, i}
							<div class="flex gap-4">
								<div
									class="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-primary text-sm font-bold text-white md:h-10 md:w-10 md:rounded-[8px] lg:text-2xl"
								>
									{num}
								</div>
								<div>
									{#if i === 0}
										<h3 class="mb-1 text-lg font-bold text-black md:text-2xl">
											{m['halal_policy_page.commitment_1_title']()}
										</h3>
										<p class="text-base text-primary-black-600 md:text-lg">
											{m['halal_policy_page.commitment_1_desc']()}
										</p>
									{:else if i === 1}
										<h3 class="mb-1 text-lg font-bold text-black md:text-2xl">
											{m['halal_policy_page.commitment_2_title']()}
										</h3>
										<p class="text-base text-primary-black-600 md:text-lg">
											{$page.data.countryCode === CountryCode.MY
												? m['halal_policy_page.commitment_2_desc_my']()
												: m['halal_policy_page.commitment_2_desc_sg']()}
										</p>
									{:else}
										<h3 class="mb-1 text-lg font-bold text-black md:text-2xl">
											{m['halal_policy_page.commitment_3_title']()}
										</h3>
										<p class="text-base text-primary-black-600 md:text-lg">
											{m['halal_policy_page.commitment_3_desc']()}
										</p>
									{/if}
								</div>
							</div>
						{/each}
					</div>

					<!-- Image -->
					<div class="hidden w-full flex-1 lg:block">
						<img
							src={CommitmentImg1}
							alt="Food preparation"
							class="h-auto w-full rounded-3xl object-cover"
						/>
					</div>
				</div>

				<!-- Row 2: Image (left) + Commitments 4-6 (right) -->
				<div class="flex flex-col items-center gap-8 lg:flex-row-reverse lg:gap-12">
					<div class="flex flex-1 flex-col gap-6">
						{#each commitmentsGroup2 as { num }, i}
							<div class="flex gap-4">
								<div
									class="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-primary text-sm font-bold text-white md:h-10 md:w-10 md:rounded-[8px] lg:text-2xl"
								>
									{num}
								</div>
								<div>
									{#if i === 0}
										<h3 class="mb-1 text-lg font-bold text-black lg:text-2xl">
											{m['halal_policy_page.commitment_4_title']()}
										</h3>
										<p class="text-lg text-primary-black-600">
											{m['halal_policy_page.commitment_4_desc']()}
										</p>
									{:else if i === 1}
										<h3 class="mb-1 text-lg font-bold text-black lg:text-2xl">
											{m['halal_policy_page.commitment_5_title']()}
										</h3>
										<p class="text-lg text-primary-black-600">
											{m['halal_policy_page.commitment_5_desc']()}
										</p>
									{:else}
										<h3 class="mb-1 text-lg font-bold text-black lg:text-2xl">
											{m['halal_policy_page.commitment_6_title']()}
										</h3>
										<p class="text-lg text-primary-black-600">
											{m['halal_policy_page.commitment_6_desc']()}
										</p>
									{/if}
								</div>
							</div>
						{/each}
					</div>

					<!-- Image -->
					<div class="hidden w-full flex-1 lg:block">
						<img
							src={CommitmentImg2}
							alt="Food preparation"
							class="h-auto w-full rounded-3xl object-cover"
						/>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Scope of Halal Policy Section -->
	<section class="halal-clip-path relative overflow-hidden">
		<!-- Background Images -->
		<div class="absolute inset-0 hidden lg:block">
			<img src={ScopeBg} alt="" class="h-full w-full object-cover" />
		</div>
		<div class="absolute inset-0 lg:hidden">
			<img src={ScopeBgMobile} alt="" class="h-full w-full" />
		</div>

		<!-- Content -->
		<div class="relative z-10 px-6 py-16 text-center md:px-10 md:py-24 lg:px-20">
			<h2 class="mb-6 -rotate-3 font-brand text-[clamp(58px,4vw,96px)] leading-none text-white">
				{m['halal_policy_page.scope_title']()}
			</h2>
			<p class="mx-auto max-w-2xl text-[clamp(16px,1.25vw,24px)] text-white/90">
				{m['halal_policy_page.scope_desc']()}
			</p>
		</div>
	</section>
</div>

<style>
	.halal-clip-path {
		clip-path: polygon(0 15%, 100% 0, 100% 100%, 0 100%);
	}
</style>
