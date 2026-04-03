<!-- <script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import type { RestaurantWithCoordinates } from '$lib/types/restaurant';
	import DirectionIcon from '$lib/assets/icons/direction.svg';
	import ArrowBackIcon from '$lib/assets/icons/arrow-back.svg';

	interface Props {
		restaurant: RestaurantWithCoordinates;
		onClose: () => void;
		onGetDirections: () => void;
	}

	let { restaurant, onClose, onGetDirections }: Props = $props();
</script> -->

<!-- <div
	class="absolute right-0 bottom-0 left-0 z-10
	overflow-hidden rounded-t-3xl bg-white shadow-lg
	md:top-16 md:right-auto md:bottom-auto md:left-10 md:w-[400px] md:rounded-3xl"
> -->
<!-- Header with back arrow and restaurant name -->
<!-- <div class="flex items-center gap-3 bg-blue-400 px-5 py-4">
		<button
			type="button"
			onclick={onClose}
			class="flex h-8 w-8 items-center justify-center"
			aria-label="Back"
		>
			<img src={ArrowBackIcon} alt="" class="h-4 w-4" />
		</button>
		<h2 class="flex-1 text-lg font-bold text-white">
			{restaurant.storeName}
		</h2>
		<button
			type="button"
			onclick={onGetDirections}
			class="flex h-8 w-8 items-center justify-center"
			aria-label="Get directions"
		>
			<img src={DirectionIcon} alt="" class="h-6 w-6" />
		</button>
	</div> -->

<!-- Content -->
<!-- <div class="flex flex-col gap-4 p-6"> -->
<!-- Address -->
<!-- <p class="text-sm leading-relaxed text-primary-black-500">
			{restaurant.storeAddress}
		</p> -->

<!-- Phone -->
<!-- <a href="tel:{restaurant.storeContactNumber}" class="text-sm text-blue-400 hover:underline">
			{restaurant.storeContactNumber}
		</a> -->

<!-- Opening Hours -->
<!-- <p class="text-sm whitespace-pre-line text-primary-black-500">
			{restaurant.storeOpeningHours}
		</p> -->

<!-- View in Google Maps link -->
<!-- {#if restaurant.googleMapsUrl}
			<a
				href={restaurant.googleMapsUrl}
				target="_blank"
				rel="noopener noreferrer"
				class="text-sm text-blue-400 hover:underline"
			>
				{m['restaurant_map.view_in_google_maps']()}
			</a>
		{/if}
	</div>
</div> -->
