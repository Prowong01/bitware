<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import StateAccordion from '$lib/components/StateAccordion.svelte';
	import HeroBg from '$lib/assets/images/restaurants/bg.png';
	import type { RestaurantsByState } from '$lib/types/restaurant';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store';
	import { CountryCode, FabState } from '$lib/types/enum';
	import PinIcon from '$lib/assets/icons/common/pin.svg';
	import PhoneIcon from '$lib/assets/icons/common/phone.svg';
	import TimeIcon from '$lib/assets/icons/common/time.svg';
	import GmapIcon from '$lib/assets/icons/common/gmap.svg';
	import WazeIcon from '$lib/assets/icons/common/waze.svg';
	import RedirectIcon from '$lib/assets/icons/common/redirect.svg';

	interface Props {
		data: {
			restaurantsByState: RestaurantsByState[];
			error?: string;
			countryCode?: string;
		};
	}

	let { data }: Props = $props();

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<svelte:head>
	<title>{m.restaurants()}</title>
	<meta name="description" content={m.restaurants_meta_description()} />
</svelte:head>

<div class="min-h-screen bg-background">
	<!-- Hero Section -->
	<section class="relative aspect-[1.5] w-full overflow-hidden md:aspect-[2.4]">
		<img src={HeroBg} alt="Restaurants" class="absolute inset-0 h-full w-full object-cover" />
		<div
			class="relative z-10 container flex h-full flex-col items-center justify-center gap-2 px-6 text-center md:px-40"
		>
			<div
				class="inline-flex -rotate-3 items-center justify-center gap-2.5 rounded-2xl bg-black px-2 py-2 md:px-4 md:py-5"
			>
				<h1 class="font-brand text-[clamp(36px,7vw,120px)] leading-none font-normal text-white">
					{m.restaurants_hero_title()}
				</h1>
			</div>
			<p
				class="z-10 flex -translate-y-2 items-center justify-center gap-2.5 rounded-lg bg-primary px-3 pt-1 pb-2 text-[clamp(14px,2.5vw,36px)] leading-none font-bold text-white"
			>
				{#if data.countryCode === CountryCode.MY}
					{m.restaurants_hero_subtitle()}
				{:else}
					{m.restaurants_hero_subtitle_sg()}
				{/if}
			</p>
		</div>
	</section>

	<!-- Restaurants List Section -->
	<div class="container flex w-full flex-col items-start self-stretch px-5 py-10 md:p-20">
		{#if data.error}
			<div class="w-full py-12 text-center">
				<p class="text-lg text-red-600">{data.error}</p>
			</div>
		{:else}
			<div class="flex w-full flex-col">
				{#each data.restaurantsByState as { state, restaurants } (state)}
					{#if data.countryCode === CountryCode.MY}
						<StateAccordion stateName={state} {restaurants} />
					{:else}
						{#each restaurants as restaurant (restaurant.id)}
							<div class="flex flex-col gap-3 rounded-2xl bg-white p-6 md:gap-4">
								<!-- Store Name -->
								<h3 class="text-xl font-bold text-black md:text-lg">
									{restaurant.storeName}
								</h3>

								<!-- Address -->
								<div class="flex gap-2">
									<img src={PinIcon} alt="" class="mt-0.5 h-4 w-4 shrink-0" />
									<p class="text-sm text-black">
										{restaurant.storeAddress}
									</p>
								</div>

								<!-- Contact Number -->
								<div class="flex gap-2">
									<img src={PhoneIcon} alt="" class="mt-0.5 h-4 w-4 shrink-0" />
									<a
										href="tel:{restaurant.storeContactNumber}"
										class="text-sm text-black hover:underline"
									>
										{restaurant.storeContactNumber}
									</a>
								</div>

								<!-- Opening Hours -->
								<div class="flex gap-2">
									<img src={TimeIcon} alt="" class="mt-0.5 h-4 w-4 shrink-0" />
									<p class="text-sm whitespace-pre-line text-black">
										{restaurant.storeOpeningHours}
									</p>
								</div>

								<!-- Navigation Links -->
								<div class="mt-1 flex flex-col gap-4">
									{#if restaurant.googleMapsUrl}
										<a
											href={restaurant.googleMapsUrl}
											target="_blank"
											rel="noopener noreferrer"
											class="flex items-center gap-2 text-sm text-black underline"
										>
											<img src={GmapIcon} alt="" class="h-4 w-4 shrink-0" />
											<span>{m.restaurants_directions_google_maps()}</span>
											<img src={RedirectIcon} alt="" class="h-4 w-4 shrink-0" />
										</a>
									{/if}

									{#if restaurant.wazeUrl}
										<a
											href={restaurant.wazeUrl}
											target="_blank"
											rel="noopener noreferrer"
											class="flex items-center gap-2 text-sm text-black underline"
										>
											<img src={WazeIcon} alt="" class="h-4 w-4 shrink-0" />
											<span>{m.restaurants_directions_waze()}</span>
											<img src={RedirectIcon} alt="" class="h-4 w-4 shrink-0" />
										</a>
									{/if}
								</div>
							</div>
						{/each}
					{/if}
				{/each}
			</div>
		{/if}
	</div>
</div>
