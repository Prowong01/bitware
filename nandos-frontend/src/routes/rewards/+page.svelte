<script lang="ts">
	import Slice01 from '$lib/assets/images/rewards/slice-01.png';
	import Slice02 from '$lib/assets/images/rewards/slice-02.png';
	import Slice03 from '$lib/assets/images/rewards/slice-03.png';
	import Slice04 from '$lib/assets/images/rewards/slice-04.png';
	import SgBg from '$lib/assets/images/rewards/sg-bg.jpg';
	import SgContent from '$lib/assets/images/rewards/sg-content.png';
	import SgContentMobile from '$lib/assets/images/rewards/sg-content-mobile.png';
	import AppStoreImage from '$lib/assets/images/footer/App Store Image.png';
	import GooglePlayImage from '$lib/assets/images/footer/Google Play Image.png';
	import { page } from '$app/stores';
	import { CountryCode, FabState } from '$lib/types/enum';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store';

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<svelte:head>
	<style>
		.min-h-screen:has([data-rewards-page]) {
			min-height: unset !important;
		}
	</style>
</svelte:head>

<div data-rewards-page>
	{#if $page.data.countryCode === CountryCode.MY}
		<!-- Malaysia Version: 4 stacked images -->
		<div class="aspect-[1.49/1] w-full">
			<img src={Slice01} alt="Rewards" class="h-full w-full" />
		</div>
		<div class="aspect-[1.12/1] w-full">
			<img src={Slice02} alt="Rewards" class="h-full w-full" />
		</div>
		<div class="aspect-[1.82/1] w-full">
			<img src={Slice03} alt="Rewards" class="h-full w-full" />
		</div>
		<div class="aspect-[2.17/1] w-full">
			<img src={Slice04} alt="Rewards" class="h-full w-full" />
		</div>

		<!-- App Store Section - Malaysia -->
		<div
			class="flex w-full flex-col items-center justify-center gap-6 bg-primary px-6 py-10 md:gap-10 md:p-20"
		>
			<h2 class="text-center text-[clamp(36px,2.5vw,42px)] leading-[120%] font-bold text-white">
				Download Nando's app to get started
			</h2>
			<div class="flex items-center justify-center gap-4">
				<a
					href="https://apps.apple.com/my/app/nandos-malaysia/id891200254"
					target="_blank"
					rel="noopener noreferrer"
				>
					<img src={AppStoreImage} alt="Download on App Store" class="h-12" />
				</a>
				<a
					href="https://play.google.com/store/apps/details?id=nandos.android.appmy&pcampaignid=web_share"
					target="_blank"
					rel="noopener noreferrer"
				>
					<img src={GooglePlayImage} alt="Get it on Google Play" class="h-12" />
				</a>
			</div>
		</div>
	{:else}
		<!-- Singapore Version: Mobile - Content image with overlay buttons -->
		<div class="relative lg:hidden">
			<div class="aspect-[0.6] w-full">
				<img src={SgContentMobile} alt="Satisfy your app-etite" class="h-full w-full" />
			</div>

			<!-- App Store Buttons - Overlaid at bottom -->
			<div class="absolute bottom-[30%] left-1/2 w-full -translate-x-1/2">
				<div class="flex items-center justify-center gap-3 md:gap-4">
					<a
						href="https://apps.apple.com/my/app/nandos-singapore/id891222132"
						target="_blank"
						rel="noopener noreferrer"
					>
						<img src={AppStoreImage} alt="Download on App Store" class="h-8 sm:h-10 md:h-12" />
					</a>
					<a
						href="https://play.google.com/store/apps/details?id=nandos.android.appsg&pcampaignid=web_share"
						target="_blank"
						rel="noopener noreferrer"
					>
						<img src={GooglePlayImage} alt="Get it on Google Play" class="h-8 sm:h-10 md:h-12" />
					</a>
				</div>
			</div>
		</div>

		<!-- Singapore Version: Desktop - Background with overlay -->
		<div class="relative hidden lg:block">
			<div class="aspect-2/1 w-full">
				<img src={SgBg} alt="Rewards" class="h-full w-full" />
			</div>

			<!-- Content Overlay - Centered -->
			<div class="absolute top-1/2 left-1/2 w-full -translate-x-1/2 -translate-y-1/2 px-6">
				<div class="flex flex-col items-center justify-center gap-6">
					<!-- Content Image -->
					<div class="aspect-[1.63/1] max-w-[650px]">
						<img src={SgContent} alt="Satisfy your appetite" class="h-full w-full" />
					</div>

					<!-- App Store Buttons -->
					<div class="flex items-center justify-center gap-4">
						<a
							href="https://apps.apple.com/my/app/nandos-singapore/id891222132"
							target="_blank"
							rel="noopener noreferrer"
						>
							<img src={AppStoreImage} alt="Download on App Store" class="h-12" />
						</a>
						<a
							href="https://play.google.com/store/apps/details?id=nandos.android.appsg&pcampaignid=web_share"
							target="_blank"
							rel="noopener noreferrer"
						>
							<img src={GooglePlayImage} alt="Get it on Google Play" class="h-12" />
						</a>
					</div>
				</div>
			</div>
		</div>
	{/if}
</div>
