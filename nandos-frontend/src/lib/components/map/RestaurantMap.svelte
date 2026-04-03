<!-- <script lang="ts">
	import { onMount } from 'svelte';
	import { browser } from '$app/environment';
	import { PUBLIC_GOOGLE_MAPS_API_KEY } from '$env/static/public';
	import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
	import type { RestaurantWithCoordinates } from '$lib/types/restaurant';
	import PointerIcon from '$lib/assets/icons/pointer.svg';
	import ActivePointerIcon from '$lib/assets/icons/active-pointer.svg';

	interface Props {
		restaurants: RestaurantWithCoordinates[];
		selectedRestaurant: RestaurantWithCoordinates | null;
		onMarkerClick: (restaurant: RestaurantWithCoordinates) => void;
		defaultCenter: { lat: number; lng: number };
		defaultZoom: number;
		showDirectionsTo: { lat: number; lng: number } | null;
		onNoUserLocation?: () => void;
	}

	let {
		restaurants,
		selectedRestaurant,
		onMarkerClick,
		defaultCenter,
		defaultZoom,
		showDirectionsTo = null,
		onNoUserLocation
	}: Props = $props();

	let mapContainer: HTMLDivElement;
	let map: google.maps.Map | null = $state(null);
	// Not using $state for these to avoid triggering effects
	let markers: Map<number, google.maps.Marker> = new Map();
	let userLocationMarker: google.maps.Marker | null = null;
	let lastSelectedId: number | null = null;

	// User location for directions
	let userLocation: { lat: number; lng: number } | null = $state(null);

	// Directions service and renderer
	let directionsService: google.maps.DirectionsService | null = null;
	let directionsRenderer: google.maps.DirectionsRenderer | null = null;

	// Normal and selected marker sizes
	const NORMAL_SIZE = { width: 48, height: 54 };
	const SELECTED_SIZE = { width: 70, height: 78 };

	async function initMap(): Promise<void> {
		if (!browser || !mapContainer) return;

		try {
			setOptions({
				key: PUBLIC_GOOGLE_MAPS_API_KEY,
				v: 'weekly'
			});

			const { Map } = await importLibrary('maps');

			map = new Map(mapContainer, {
				center: defaultCenter,
				zoom: defaultZoom,
				disableDefaultUI: false,
				zoomControl: true,
				streetViewControl: false,
				mapTypeControl: false,
				fullscreenControl: true
			});

			// Initialize directions service and renderer
			directionsService = new google.maps.DirectionsService();
			directionsRenderer = new google.maps.DirectionsRenderer({
				map,
				suppressMarkers: false,
				polylineOptions: {
					strokeColor: '#4788FF',
					strokeWeight: 5,
					strokeOpacity: 0.8
				}
			});

			createMarkers();
			getUserLocation();
		} catch (error) {
			console.error('Failed to initialize Google Maps:', error);
		}
	}

	function createMarkers(): void {
		if (!map) return;

		markers.forEach((marker) => marker.setMap(null));
		markers.clear();

		restaurants.forEach((restaurant) => {
			const marker = new google.maps.Marker({
				map,
				position: { lat: restaurant.latitude, lng: restaurant.longitude },
				title: restaurant.storeName,
				icon: {
					url: PointerIcon,
					scaledSize: new google.maps.Size(NORMAL_SIZE.width, NORMAL_SIZE.height),
					anchor: new google.maps.Point(NORMAL_SIZE.width / 2, NORMAL_SIZE.height)
				}
			});

			marker.addListener('click', () => {
				onMarkerClick(restaurant);
			});

			markers.set(restaurant.id, marker);
		});
	}

	function updateSelectedMarker(restaurantId: number | null): void {
		if (!map) return;

		// Reset all markers to normal icon
		markers.forEach((marker) => {
			marker.setIcon({
				url: PointerIcon,
				scaledSize: new google.maps.Size(NORMAL_SIZE.width, NORMAL_SIZE.height),
				anchor: new google.maps.Point(NORMAL_SIZE.width / 2, NORMAL_SIZE.height)
			});
			marker.setZIndex(1);
		});

		// If a restaurant is selected, use the active pointer icon
		if (restaurantId !== null) {
			const selectedMarker = markers.get(restaurantId);

			if (selectedMarker) {
				selectedMarker.setIcon({
					url: ActivePointerIcon,
					scaledSize: new google.maps.Size(SELECTED_SIZE.width, SELECTED_SIZE.height),
					anchor: new google.maps.Point(SELECTED_SIZE.width / 2, SELECTED_SIZE.height)
				});
				selectedMarker.setZIndex(1000);
			}
		}
	}

	let watchId: number | null = null;
	let hasZoomedToUser = false;

	function getUserLocation(): void {
		if (!browser || !navigator.geolocation || !map) return;

		const onSuccess = (position: GeolocationPosition) => {
			const { latitude, longitude } = position.coords;
			const location = { lat: latitude, lng: longitude };

			// Store user location for directions
			userLocation = location;
			console.log('User location obtained:', location);

			// Add user location marker (blue dot)
			if (userLocationMarker) {
				userLocationMarker.setPosition(location);
			} else {
				userLocationMarker = new google.maps.Marker({
					position: location,
					map,
					icon: {
						path: google.maps.SymbolPath.CIRCLE,
						scale: 10,
						fillColor: '#4788FF',
						fillOpacity: 1,
						strokeColor: '#ffffff',
						strokeWeight: 3
					},
					title: 'Your location',
					zIndex: 500
				});
			}

			// Only pan to user location on first successful location
			if (!hasZoomedToUser) {
				map?.panTo(location);
				map?.setZoom(13);
				hasZoomedToUser = true;
			}
		};

		const onError = (error: GeolocationPositionError) => {
			console.log('Geolocation error code:', error.code, 'message:', error.message);
			// Error codes: 1 = PERMISSION_DENIED, 2 = POSITION_UNAVAILABLE, 3 = TIMEOUT
		};

		// Use watchPosition for continuous tracking (more reliable)
		watchId = navigator.geolocation.watchPosition(onSuccess, onError, {
			enableHighAccuracy: false,
			timeout: 60000,
			maximumAge: 30000
		});
	}

	async function renderDirections(
		origin: { lat: number; lng: number },
		destination: { lat: number; lng: number }
	): Promise<void> {
		if (!directionsService || !directionsRenderer || !map) return;

		try {
			const result = await directionsService.route({
				origin,
				destination,
				travelMode: google.maps.TravelMode.DRIVING
			});

			directionsRenderer.setDirections(result);

			// Fit map to show the entire route
			const bounds = result.routes[0]?.bounds;
			if (bounds) {
				map.fitBounds(bounds);
			}
		} catch (error) {
			console.error('Failed to get directions:', error);
		}
	}

	function clearDirections(): void {
		if (directionsRenderer) {
			directionsRenderer.setMap(null);
		}
	}

	function showDirectionsRenderer(): void {
		if (directionsRenderer && map) {
			directionsRenderer.setMap(map);
		}
	}

	// Update selected marker when selection changes
	$effect(() => {
		const currentId = selectedRestaurant?.id ?? null;
		if (currentId !== lastSelectedId && map) {
			lastSelectedId = currentId;
			updateSelectedMarker(currentId);

			// Pan to selected restaurant
			if (selectedRestaurant) {
				map.panTo({
					lat: selectedRestaurant.latitude,
					lng: selectedRestaurant.longitude
				});
				map.setZoom(15);
			}
		}
	});

	// Handle directions rendering
	$effect(() => {
		if (showDirectionsTo && map) {
			if (userLocation) {
				showDirectionsRenderer();
				renderDirections(userLocation, showDirectionsTo);
			} else {
				// No user location available, notify parent
				console.log('No user location available for directions');
				onNoUserLocation?.();
			}
		} else {
			clearDirections();
		}
	});

	onMount(() => {
		initMap();
	});
</script> -->

<!-- <div bind:this={mapContainer} class="h-full w-full"></div> -->
