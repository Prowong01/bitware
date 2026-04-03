<!-- <script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import SendIcon from '$lib/assets/icons/send.svg';
	import BgVector from '$lib/assets/icons/bg-detailvector-blue.svg';
	import type { RestaurantWithCoordinates } from '$lib/types/restaurant';

	interface Props {
		searchQuery: string;
		restaurants: RestaurantWithCoordinates[];
		onSearch: (query: string) => void;
		onSelectRestaurant: (restaurant: RestaurantWithCoordinates) => void;
	}

	let { searchQuery, restaurants, onSearch, onSelectRestaurant }: Props = $props();

	let inputValue = $state(searchQuery);
	let showSuggestions = $state(false);
	let containerRef: HTMLDivElement;

	// Filter restaurants based on input
	const filteredRestaurants = $derived.by(() => {
		if (!inputValue.trim()) return [];
		const query = inputValue.toLowerCase();
		return restaurants.filter(
			(r) =>
				r.storeName.toLowerCase().includes(query) ||
				r.storeAddress.toLowerCase().includes(query) ||
				(r.state?.toLowerCase().includes(query) ?? false)
		);
	});

	function handleSearchInput(event: Event) {
		const target = event.target as HTMLInputElement;
		inputValue = target.value;
		showSuggestions = true;
	}

	function handleSearchSubmit() {
		showSuggestions = false;
		onSearch(inputValue);
	}

	function handleSelectRestaurant(restaurant: RestaurantWithCoordinates) {
		inputValue = restaurant.storeName;
		showSuggestions = false;
		onSelectRestaurant(restaurant);
	}

	function handleKeyDown(event: KeyboardEvent) {
		if (event.key === 'Enter') {
			handleSearchSubmit();
		} else if (event.key === 'Escape') {
			showSuggestions = false;
		}
	}

	function handleFocus() {
		if (inputValue.trim()) {
			showSuggestions = true;
		}
	}

	function handleClickOutside(event: MouseEvent) {
		if (containerRef && !containerRef.contains(event.target as Node)) {
			showSuggestions = false;
		}
	}
</script>

<svelte:window onclick={handleClickOutside} /> -->

<!-- <div
	bind:this={containerRef}
	class="absolute z-10 flex flex-col gap-4 overflow-hidden bg-white shadow-lg
		bottom-0 left-0 right-0 rounded-t-3xl p-6 pt-10
		md:bottom-auto md:left-10 md:right-auto md:top-16 md:w-[320px] md:rounded-3xl md:p-10 md:pt-16 min-[450px]:pt-24"
> -->
<!-- Background Vector -->
<!-- <img
		src={BgVector}
		alt=""
		class="pointer-events-none absolute right-0 top-0 w-full -translate-y-5 min-[450px]:-translate-y-10 md:-translate-y-5"
	/> -->

<!-- Title -->
<!-- <h1 class="-rotate-3 font-brand text-4xl leading-none text-black text-center md:text-[64px]">
		{m['restaurant_map.find_nandos']()}
	</h1> -->

<!-- Subtitle -->
<!-- <p class="text-base">
		{m['restaurant_map.subtitle']()}
	</p> -->

<!-- Search Input with Send Icon -->
<!-- <div class="relative">
		<input
			type="text"
			placeholder={m['restaurant_map.search_placeholder']()}
			value={inputValue}
			oninput={handleSearchInput}
			onkeydown={handleKeyDown}
			onfocus={handleFocus}
			class="w-full rounded-lg border border-grey-500 bg-white py-2 pl-4 pr-12 text-primary-black-700 placeholder-primary-black-300 focus:border-blue-400 focus:outline-none focus:ring-1 focus:ring-blue-400"
		/>
		<button
			type="button"
			onclick={handleSearchSubmit}
			class="absolute inset-y-0 right-3 flex items-center"
			aria-label="Search"
		>
			<img src={SendIcon} alt="" class="h-6 w-6" />
		</button> -->

<!-- Dropdown Suggestions -->
<!-- {#if showSuggestions && inputValue.trim()}
			<div class="absolute left-0 right-0 top-full z-20 mt-1 max-h-60 overflow-y-auto rounded-lg border border-grey-300 bg-white shadow-lg">
				{#if filteredRestaurants.length > 0}
					{#each filteredRestaurants as restaurant (restaurant.id)}
						<button
							type="button"
							onclick={() => handleSelectRestaurant(restaurant)}
							class="flex w-full flex-col gap-0.5 px-4 py-3 text-left hover:bg-grey-100 transition-colors"
						>
							<span class="text-sm font-medium text-primary-black-700">{restaurant.storeName}</span>
							<span class="text-xs text-primary-black-400 line-clamp-1">{restaurant.storeAddress}</span>
						</button>
					{/each}
				{:else}
					<div class="px-4 py-3 text-sm text-primary-black-400">
						{m['restaurant_map.no_restaurants_found']()}
					</div>
				{/if}
			</div>
		{/if}
	</div> -->

<!-- Search Button -->
<!-- <button
		type="button"
		onclick={handleSearchSubmit}
		class="w-full rounded-full bg-black px-5 py-2 text-lg font-bold text-white transition-colors hover:bg-primary-black-600"
	>
		{m['restaurant_map.search_button']()}
	</button> -->

<!-- View All Restaurants Link -->
<!-- <a href="/restaurants" class="text-center text-base font-bold text-black underline">
		{m['restaurant_map.view_all_restaurants']()}
	</a>
</div> -->
