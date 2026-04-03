<script lang="ts">
	import * as Collapsible from '$lib/components/ui/collapsible';
	import * as m from '$lib/paraglide/messages';
	import type { Restaurant, MalaysianState } from '$lib/types/restaurant';
	import DropdownIcon from '$lib/assets/icons/common/dropdown.svg';
	import PinIcon from '$lib/assets/icons/common/pin.svg';
	import PhoneIcon from '$lib/assets/icons/common/phone.svg';
	import TimeIcon from '$lib/assets/icons/common/time.svg';
	import GmapIcon from '$lib/assets/icons/common/gmap.svg';
	import WazeIcon from '$lib/assets/icons/common/waze.svg';
	import RedirectIcon from '$lib/assets/icons/common/redirect.svg';

	interface Props {
		stateName: MalaysianState | 'Singapore';
		restaurants: Restaurant[];
		defaultOpen?: boolean;
	}

	let { stateName, restaurants, defaultOpen = false }: Props = $props();
	let isOpen = $state(defaultOpen);
</script>

<Collapsible.Root bind:open={isOpen} class="self-stretch border-t border-primary-black-100">
	<Collapsible.Trigger
		class="mb-2 flex w-full cursor-pointer items-center justify-between px-6 py-4 transition-colors"
	>
		<span class="text-xl font-bold text-black md:text-[2rem]">
			{stateName}
		</span>
		<img
			src={DropdownIcon}
			alt="Toggle"
			class="h-6 w-6 transition-transform duration-300 md:h-10 md:w-10"
			class:rotate-180={isOpen}
		/>
	</Collapsible.Trigger>

	<Collapsible.Content>
		<div class="grid grid-cols-1 gap-3 self-stretch pb-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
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
		</div>
	</Collapsible.Content>
</Collapsible.Root>
