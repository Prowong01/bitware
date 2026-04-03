<script lang="ts">
	import { page } from '$app/state';
	// import { page } from '$app/stores';
	// import { onMount } from 'svelte';
	import * as m from '$lib/paraglide/messages';
	import { fabState } from '$lib/store';
	import { CountryCode, FabState } from '$lib/types/enum';
	import { onMount } from 'svelte';
	// import type { RestaurantWithCoordinates } from '$lib/types/restaurant';
	// import { CountryCode } from '$lib/types/enum';
	// import { getDefaultMapCenter, getDefaultZoom } from '$lib/utils/coordinates';
	// import RestaurantMap from '$lib/components/map/RestaurantMap.svelte';
	// import MapSearchCard from '$lib/components/map/MapSearchCard.svelte';
	// import RestaurantCard from '$lib/components/map/RestaurantCard.svelte';

	// interface Props {
	// 	data: {
	// 		restaurants: RestaurantWithCoordinates[];
	// 	};
	// }

	// let { data }: Props = $props();

	// Get country code from layout data
	// const countryCode = $derived(($page.data.countryCode as CountryCode) || CountryCode.MY);

	// Map defaults based on country
	// const defaultCenter = $derived({
	// 	lat: getDefaultMapCenter(countryCode).latitude,
	// 	lng: getDefaultMapCenter(countryCode).longitude
	// });
	// const defaultZoom = $derived(getDefaultZoom(countryCode));

	// State
	// let selectedRestaurant: RestaurantWithCoordinates | null = $state(null);
	// let searchQuery = $state('');
	// let showDirections = $state(false);

	// Directions target (derived from selected restaurant when directions are requested)
	// const directionsTarget = $derived(
	// 	showDirections && selectedRestaurant
	// 		? { lat: selectedRestaurant.latitude, lng: selectedRestaurant.longitude }
	// 		: null
	// );

	// Check for ?id= query param and pre-select restaurant
	// onMount(() => {
	// 	const urlId = $page.url.searchParams.get('id');
	// 	if (urlId) {
	// 		const restaurant = data.restaurants.find((r) => r.id === Number(urlId));
	// 		if (restaurant) {
	// 			selectedRestaurant = restaurant;
	// 		}
	// 	}
	// });

	// Handle marker click
	// function handleMarkerClick(restaurant: RestaurantWithCoordinates) {
	// 	selectedRestaurant = restaurant;
	// }

	// Handle search
	// function handleSearch(query: string) {
	// 	searchQuery = query;
	// 	// Find first matching restaurant and select it
	// 	if (query.trim()) {
	// 		const match = data.restaurants.find(
	// 			(r) =>
	// 				r.storeName.toLowerCase().includes(query.toLowerCase()) ||
	// 				r.storeAddress.toLowerCase().includes(query.toLowerCase()) ||
	// 				(r.state?.toLowerCase().includes(query.toLowerCase()) ?? false)
	// 		);
	// 		if (match) {
	// 			selectedRestaurant = match;
	// 		}
	// 	}
	// }

	// Handle close card
	// function handleCloseCard() {
	// 	selectedRestaurant = null;
	// 	showDirections = false;
	// }

	// Handle select restaurant from search suggestions
	// function handleSelectRestaurant(restaurant: RestaurantWithCoordinates) {
	// 	selectedRestaurant = restaurant;
	// 	showDirections = false;
	// }

	// Handle get directions
	// function handleGetDirections() {
	// 	console.log('handleGetDirections called', { selectedRestaurant, showDirections });
	// 	showDirections = true;
	// 	console.log('showDirections set to true', { showDirections });
	// }

	// Handle no user location - fallback to Google Maps
	// function handleNoUserLocation() {
	// 	console.log('No user location, falling back to Google Maps');
	// 	if (selectedRestaurant?.googleMapsUrl) {
	// 		window.open(selectedRestaurant.googleMapsUrl, '_blank');
	// 	}
	// 	showDirections = false;
	// }

	const countryCode = page.data.countryCode ?? CountryCode.MY;

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<svelte:head>
	<title>{m['restaurant_map.page_title']()}</title>
	<meta name="description" content={m['restaurant_map.meta_description']()} />
</svelte:head>

<!-- <div class="relative h-screen w-full overflow-hidden"> -->
<!-- Map Container -->
<!-- <RestaurantMap
		restaurants={data.restaurants}
		{selectedRestaurant}
		onMarkerClick={handleMarkerClick}
		{defaultCenter}
		{defaultZoom}
		showDirectionsTo={directionsTarget}
		onNoUserLocation={handleNoUserLocation}
	/> -->

<!-- Show either Search Card or Restaurant Card (not both) -->
<!-- {#if selectedRestaurant}
		<RestaurantCard
			restaurant={selectedRestaurant}
			onClose={handleCloseCard}
			onGetDirections={handleGetDirections}
		/>
	{:else}
		<MapSearchCard
			{searchQuery}
			restaurants={data.restaurants}
			onSearch={handleSearch}
			onSelectRestaurant={handleSelectRestaurant}
		/>
	{/if} -->
<!-- </div> -->

{#if countryCode === CountryCode.MY}
	<iframe
		title="Malaysia Nando's Map"
		src="https://www.google.com/maps/d/u/0/embed?mid=1vMXafgDmqRJeLp30nvuGvKuYa7cCkuU&ehbc=2E312F&noprof=1"
		class="h-screen w-full"
	></iframe>
{:else}
	<iframe
		title="Singapore Nando's Map"
		src="https://www.google.com/maps/d/u/0/embed?mid=1IjdS8xhGs4UxIfL5roA4ckz5wHAGin8&ehbc=2E312F&noprof=1"
		class="h-screen w-full"
	></iframe>
{/if}
