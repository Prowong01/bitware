<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';

	const { data } = $props();

	const client = data.client;
	const sessionTypes = data.sessionTypesWithPackages;
	const dropdownMeta = data.sessionTypesDropdown;

	const getAvailability = (sessionId: string) => {
		const meta = dropdownMeta.find(s => s.id === sessionId);
		if (!meta) return "";
		if (meta.isOnline && meta.isInPerson) return "Available in-person or online";
		if (meta.isInPerson) return "Available in-person only";
		if (meta.isOnline) return "Available online only";
		return "";
	}

	// Check if package has been purchased (one-time purchase packages)
	const isPackagePurchased = (pkg: any) => {
		if (pkg.isMentalHealthScreening && client.hasPurchasedMentalHealthScreening) {
			return true;
		}
		if (pkg.isFirstTrial && client.hasPurchasedFirstTrial) {
			return true;
		}
		return false;
	}

	let selectedPackage = $state('');
	let clickedFromURL = false;
	let activeSessionId = $state(sessionTypes[0]?.id);

	const buyPackage = async (packageId: string) => {
		// Find the selected package
		let selectedPkg = null;
		for (const session of sessionTypes) {
			selectedPkg = session.packages.find(p => p.id === packageId);
			if (selectedPkg) break;
		}

		if (!selectedPkg) return;

		// Check if package is already purchased (should be disabled, but safety check)
		if (isPackagePurchased(selectedPkg)) {
			return;
		}

		// Check if package price is <= 0 (free package)
		if (selectedPkg.price <= 0) {
			// Create form data and submit
			const formData = new FormData();
			formData.append('packageId', packageId);

			try {
				// Submit form action using SvelteKit's form action
				const response = await fetch('?/purchaseFreePackage', {
					method: 'POST',
					headers: {
						'accept': 'application/json'
					},
					body: formData
				});

				if (response.ok) {
					const result = await response.json();
					if (result.type === 'success') {
						alert('Sessions are added.');
						goto('/profile');
					} else {
						alert('Failed to process free package purchase.');
					}
				} else {
					alert('Failed to process free package purchase.');
				}
			} catch (error) {
				console.error('Error processing free package:', error);
				alert('Failed to process free package purchase.');
			}
			return;
		}

		goto(`/checkout?packageId=${packageId}`);
	};

	let activeIndex = 0;

	function setActive(index: number) {
		activeIndex = index;
		moveIndicator();
	}

	function moveIndicator() {
		const tabs = document.querySelectorAll<HTMLButtonElement>('.tab-button');
		const indicator = document.querySelector<HTMLElement>('.tab-indicator');
		if (tabs && indicator) {
		const activeTab = tabs[activeIndex];
		indicator.style.width = activeTab.offsetWidth + 'px';
		indicator.style.transform = `translateX(${activeTab.offsetLeft}px)`;
		}
	}

	onMount(() => {
		const url = page.url;
		const queryParams = url.searchParams;
		const selectedId = queryParams.get('selected');

		if (selectedId) {
			selectedPackage = selectedId;

			// Find which session type contains this package and switch to that tab
			for (let i = 0; i < sessionTypes.length; i++) {
				const found = sessionTypes[i].packages.find((p: any) => p.id === selectedId);
				if (found) {
					activeSessionId = sessionTypes[i].id;
					setActive(i);
					break;
				}
			}

			// Scroll to the selected card after tab switch renders
			setTimeout(() => {
				const targetEl = document.getElementById(selectedId);
				if (targetEl) {
					targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
				}
			}, 200);

			// Immediately remove the selected param from the URL (without reload)
			queryParams.delete('selected');
			history.replaceState({}, '', `${url.pathname}${queryParams.toString() ? '?' + queryParams.toString() : ''}`);
		}

		const deselectPackage = (event: MouseEvent) => {
			const target = event.target as HTMLElement;

			// Skip first user click if just navigated from param
			if (clickedFromURL) {
				clickedFromURL = false;
				return;
			}

			if (!target.closest('.card')) {
				selectedPackage = '';
			}
		};

		document.addEventListener('click', deselectPackage);

		activeIndex = sessionTypes.findIndex(s => s.id === activeSessionId);
		moveIndicator();
		window.addEventListener('resize', moveIndicator);
		document.addEventListener('click', deselectPackage);

		return () => {
			window.removeEventListener('resize', moveIndicator);
			document.removeEventListener('click', deselectPackage);
		};
	});
	
</script>

<div class="px-4 md:px-8 max-w-6xl mx-auto">
	<h1 class="text-2xl md:text-3xl font-bold text-primary text-center mb-2">Therapy Services & Rates</h1>
	<p class="text-sm md:text-base italic text-primary text-center mb-6 md:mb-10">Conducted by a Registered Clinical Psychologist</p>
	
	<!-- Mobile: Dropdown select -->
	<div class="block md:hidden mb-6">
		<select
			class="w-full px-4 py-3 bg-[#c49a6c] text-white font-semibold rounded-full border-none text-base appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
			bind:value={activeSessionId}
			onchange={(e) => {
				const index = sessionTypes.findIndex(s => s.id === e.currentTarget.value);
				if (index >= 0) setActive(index);
			}}
		>
			{#each sessionTypes as session}
				<option value={session.id} class="bg-white text-primary">{session.name}</option>
			{/each}
		</select>
	</div>

	<!-- Desktop: Horizontal tabs -->
	<div class="hidden md:flex justify-center mb-8">
		<div class="inline-flex bg-[#c49a6c] rounded-full p-0.5 relative">
			{#each sessionTypes as session, i}
				<button
					class="tab-button relative z-10 px-6 py-2.5 min-w-[180px] rounded-full text-base font-semibold whitespace-nowrap transition-colors {activeSessionId === session.id ? 'text-[#c49a6c]' : 'text-white'}"
					onclick={() => {
						activeSessionId = session.id;
						setActive(i);
					}}
				>
					{session.name}
				</button>
			{/each}
			<span class="tab-indicator"></span>
		</div>
	</div>
	
	{#each sessionTypes as session}
		{#if activeSessionId === session.id}
		<div class="bg-white rounded-2xl p-4 md:p-8 mb-6 md:mb-8 shadow-md">

			<div class="mb-6">
				<h3 class="text-sm md:text-base font-bold text-primary-light text-center mb-4 md:mb-6">{session.description}</h3>
				<div class="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
					{#each session.packages as pkg}
						<div
							class="card p-4 md:p-5 rounded-xl text-center border shadow-sm transition-all {selectedPackage === pkg.id ? 'bg-primary-light/10 border-primary-light border-2 -translate-y-0.5 shadow-lg' : 'border-primary-light'} {isPackagePurchased(pkg) ? 'opacity-60 pointer-events-none' : 'hover:-translate-y-0.5 hover:shadow-lg'}"
							id={pkg.id}
						>
							<!-- Badge -->
							<span class="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-4 {pkg.isPackageDeal ? 'bg-[#fef4f2] text-[#d17a5b]' : 'bg-[#fff5e1] text-[#b68a50]'}">
								{pkg.isPackageDeal ? 'Package Deals' : 'Individual Session'}
							</span>

							<h4 class="text-lg md:text-xl font-bold text-primary-light mb-2 md:mb-3">{pkg.name}</h4>
							{#if pkg.description}
								<div class="text-xs md:text-sm text-primary-light/80 mb-3">{pkg.description}</div>
							{/if}

							<div class="text-center my-3">
								<div class="flex items-center justify-center gap-2 flex-wrap">
									<div class="font-bold text-primary-light">
										<span class="text-sm md:text-base">RM</span>
										<span class="text-3xl md:text-4xl">{pkg.price}</span>
									</div>

									{#if pkg.originalPrice && pkg.originalPrice > pkg.price}
										<span class="text-xs md:text-sm text-gray-400 line-through">RM {pkg.originalPrice}</span>
									{/if}
								</div>

								{#if pkg.isPackageDeal}
									<div class="text-xs md:text-sm text-primary-light/80 mt-1">RM {pkg.pricePerSession} per session</div>
								{/if}
							</div>

							<button
								class="w-full md:w-[90%] mx-auto block bg-primary-light text-white py-2 md:py-2.5 px-4 md:px-5 rounded-full text-sm md:text-base font-medium transition-all {isPackagePurchased(pkg) ? 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-60' : 'hover:bg-primary hover:scale-105'}"
								onclick={() => !isPackagePurchased(pkg) && buyPackage(pkg.id)}
								disabled={isPackagePurchased(pkg)}
							>
								{isPackagePurchased(pkg) ? 'Already Purchased' : 'Buy Now'}
							</button>

							<div class="text-xs md:text-sm text-primary-light font-medium mt-3">{getAvailability(session.id)}</div>
						</div>
					{/each}	
				</div>
			</div>
		</div>
		{/if}
	{/each}
</div>

<style>
	/* Tab indicator - positioned via JS */
	.tab-indicator {
		position: absolute;
		bottom: 2px;
		left: 0;
		height: calc(100% - 5px);
		border-radius: 50px;
		background: white;
		z-index: 0;
		transition: all 0.3s ease;
	}

	/* Keep tab-button class for JS selector */
	.tab-button {
		cursor: pointer;
		border: none;
		background: transparent;
	}

	.tab-button:hover {
		opacity: 0.85;
	}
</style>
