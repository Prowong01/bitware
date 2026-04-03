<script lang="ts">
	import HeroBg from '$lib/assets/images/menu/hero_bg.jpg';
	import MapIcon from '$lib/assets/icons/menu/map.svg';
	import TranslateIcon from '$lib/assets/icons/menu/translate.svg';
	import DropdownIcon from '$lib/assets/icons/menu/arrow-dropdown.svg';
	import SearchIcon from '$lib/assets/icons/menu/search-black.svg';
	import SearchIconGrey from '$lib/assets/icons/menu/search-grey.svg';
	import VectorBg from '$lib/assets/icons/menu/vector.svg';
	import MIcon from '$lib/assets/icons/menu/M.svg';
	import PIcon from '$lib/assets/icons/menu/P.svg';
	import VIcon from '$lib/assets/icons/menu/V.svg';
	import CloseIcon from '$lib/assets/icons/menu/close.svg';
	import type { MenuItem } from '$lib/types/menu-item';
	import * as Select from '$lib/components/ui/select';
	import * as m from '$lib/paraglide/messages';
	import { fadeInOnView } from '$lib/utils/fadeInOnView.js';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store.js';
	import { FabState } from '$lib/types/enum.js';

	let { data } = $props();

	// Derive unique categories from API data
	let categories = $derived([
		...new Set(data.menuItems.map((item: MenuItem) => item.productGroup))
	]);

	const categoryDisplayOrder = [
		'Snacks',
		'PeriPeri Wings',
		'PeriPeri Bowls',
		'PeriPeri Chicken',
		'Burgers and Wraps',
		'Sides',
		'Seasonal Sides',
		'Add-ons',
		'Designer Drinks',
		'Bottomless Drinks',
		'More Drinks',
		'Desserts',
		'Nandinos (Meal for kids)'
	];

	categories = categories.sort((a, b) => {
		const indexA = categoryDisplayOrder.indexOf(a);
		const indexB = categoryDisplayOrder.indexOf(b);
		return indexA - indexB;
	});

	let activeCategory = $state<string | null>(null);
	let isSearchOpen = $state(false);
	let searchQuery = $state('');
	let selectedItem = $state<MenuItem | null>(null);
	let selectedRegion = $state('Nationwide');
	let selectedLanguage = $state('English');

	// Drag-to-scroll state
	let categoriesContainer: HTMLDivElement;
	let isDragging = $state(false);
	let startX = $state(0);
	let scrollLeft = $state(0);

	// Reset activeCategory when search query is cleared (e.g. by backspace)
	$effect(() => {
		if (!searchQuery.trim()) {
			activeCategory = null;
		}
	});

	// Drag-to-scroll handlers
	function handleMouseDown(e: MouseEvent) {
		isDragging = true;
		startX = e.pageX - categoriesContainer.offsetLeft;
		scrollLeft = categoriesContainer.scrollLeft;
	}

	function handleMouseMove(e: MouseEvent) {
		if (!isDragging) return;
		e.preventDefault();
		const x = e.pageX - categoriesContainer.offsetLeft;
		const walk = (x - startX) * 2;
		categoriesContainer.scrollLeft = scrollLeft - walk;
	}

	function handleMouseUp() {
		isDragging = false;
	}

	// Sharing/non-sharing helpers for PERi-PERi Chicken
	function getSharingItems(items: MenuItem[]) {
		return items.filter((i) => i.isSharing);
	}

	function getNonSharingItems(items: MenuItem[]) {
		return items.filter((i) => !i.isSharing);
	}

	// Filter dropdown options
	const regionOptions = [
		{ value: 'Nationwide', label: m['menu_page.region_nationwide']() },
		{ value: 'Miri', label: 'Miri' },
		{ value: 'KLIA2', label: 'KLIA2' }
	];
	const languageOptions = [
		{ value: 'English', label: 'English' },
		{ value: 'اللغة العربية', label: 'اللغة العربية' },
		{ value: '한국인', label: '한국인' },
		{ value: '日本語', label: '日本語' },
		{ value: '中文', label: '中文' }
	];

	// Region display label
	const selectedRegionLabel = $derived(
		regionOptions.find((o) => o.value === selectedRegion)?.label ?? selectedRegion
	);

	// Helper to generate a slug id from category name
	function categoryId(category: string, prefix = 'category') {
		return `${prefix}-${category.replace(/[^a-zA-Z0-9]/g, '-')}`;
	}

	// Scroll to category section (desktop)
	function scrollToCategory(category: string) {
		const el = document.getElementById(categoryId(category));
		if (el) {
			el.scrollIntoView({ behavior: 'smooth', block: 'start' });
		}
		activeCategory = category;
	}

	// Scroll to category section (mobile — scrolls within the content container)
	let mobileContentContainer: HTMLDivElement;
	function scrollToCategoryMobile(category: string) {
		const el = document.getElementById(categoryId(category, 'mobile-category'));
		if (el && mobileContentContainer) {
			const containerRect = mobileContentContainer.getBoundingClientRect();
			const elRect = el.getBoundingClientRect();
			const scrollTop = mobileContentContainer.scrollTop + (elRect.top - containerRect.top) - 16;
			mobileContentContainer.scrollTo({ top: scrollTop, behavior: 'smooth' });
		}
		activeCategory = category;
	}

	// Group items by category
	const groupedItems = $derived(
		categories.reduce(
			(acc, category) => {
				acc[category] = data.menuItems.filter((item: MenuItem) => item.productGroup === category);
				return acc;
			},
			{} as Record<string, MenuItem[]>
		)
	);

	// Filter items based on search query
	const filteredItems = $derived(
		searchQuery.trim()
			? data.menuItems.filter(
					(item: MenuItem) =>
						item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
						item.productDescription?.toLowerCase().includes(searchQuery.toLowerCase())
				)
			: []
	);

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<section class="relative aspect-video overflow-hidden md:aspect-[2.8]">
	<!-- Background -->
	<div class="absolute inset-0">
		<img class="h-full w-full object-cover" src={HeroBg} alt={m['menu_page.alt_menu_hero']()} />
	</div>

	<!-- Content -->
	<div class="relative z-10 flex h-full flex-col items-center justify-center">
		<!-- Title -->
		<h1
			class="-rotate-3 rounded-2xl bg-black px-4 py-[18px] font-brand text-[clamp(50px,10vw,132px)] leading-none text-white"
		>
			{m['menu_page.title']()}
		</h1>

		<!-- Filter Buttons -->
		<!-- <div class="mt-4 flex items-center gap-3 rounded-full bg-white px-3 py-1.5 md:mt-6 md:gap-6 md:px-4 md:py-2"> -->
		<!-- Region Dropdown -->
		<!-- <Select.Root type="single" bind:value={selectedRegion}>
				<Select.Trigger
					class="group flex h-auto items-center gap-2 border-0 bg-transparent px-2 py-0.5 text-sm font-bold shadow-none data-[state=open]:text-primary md:gap-4 md:px-4 md:py-1 md:text-[20px] [&>img:last-child]:hidden"
				>
					<img src={MapIcon} alt="" class="h-4 w-4 md:h-6 md:w-6" />
					<span>{selectedRegionLabel}</span>
					<img
						src={DropdownIcon}
						alt=""
						class="h-3 w-3 transition duration-300 group-data-[state=open]:rotate-180 group-data-[state=open]:brightness-0 group-data-[state=open]:saturate-100 group-data-[state=open]:filter-[invert(27%)_sepia(94%)_saturate(2353%)_hue-rotate(336deg)_brightness(88%)_contrast(106%)] md:h-4 md:w-4"
					/>
				</Select.Trigger>
				<Select.Content>
					{#each regionOptions as option}
						<Select.Item value={option.value}>{option.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root> -->

		<!-- Language Dropdown -->
		<!-- <Select.Root type="single" bind:value={selectedLanguage}>
				<Select.Trigger
					class="group flex h-auto items-center gap-2 border-0 bg-transparent px-2 py-0.5 text-sm font-bold shadow-none data-[state=open]:text-primary md:gap-4 md:px-4 md:py-1 md:text-[20px] [&>img:last-child]:hidden"
				>
					<img src={TranslateIcon} alt="" class="h-4 w-4 md:h-6 md:w-6" />
					<span>{selectedLanguage}</span>
					<img
						src={DropdownIcon}
						alt=""
						class="h-3 w-3 transition duration-300 group-data-[state=open]:rotate-180 group-data-[state=open]:brightness-0 group-data-[state=open]:saturate-100 group-data-[state=open]:filter-[invert(27%)_sepia(94%)_saturate(2353%)_hue-rotate(336deg)_brightness(88%)_contrast(106%)] md:h-4 md:w-4"
					/>
				</Select.Trigger>
				<Select.Content>
					{#each languageOptions as option}
						<Select.Item value={option.value}>{option.label}</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</div>
	</div> -->
	</div>
</section>

<!-- Categories Tab - Desktop Only -->
<section class="hidden border-b border-grey-200 bg-white px-4 py-4 md:block md:px-20">
	<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
	<div
		bind:this={categoriesContainer}
		role="region"
		aria-label={m['menu_page.category_navigation']()}
		class="flex cursor-grab items-center gap-6 overflow-x-auto select-none [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden {isDragging
			? 'cursor-grabbing'
			: ''}"
		onmousedown={handleMouseDown}
		onmousemove={handleMouseMove}
		onmouseup={handleMouseUp}
		onmouseleave={handleMouseUp}
	>
		{#if isSearchOpen}
			<!-- Search Mode -->
			<div class="flex flex-1 items-center gap-2 rounded-xl border border-grey-600 px-4 py-2">
				<img
					src={SearchIconGrey}
					alt={m['menu_page.alt_search']()}
					class="h-[18px] w-[18px] shrink-0 cursor-default"
				/>
				<input
					type="text"
					bind:value={searchQuery}
					placeholder={m['menu_page.search_placeholder']()}
					class="flex-1 border-none bg-transparent outline-none placeholder:text-primary-black-100"
				/>
			</div>
			<button
				class="shrink-0 cursor-pointer text-lg text-primary"
				onclick={() => {
					isSearchOpen = false;
					searchQuery = '';
					activeCategory = null;
				}}
			>
				{m['menu_page.cancel']()}
			</button>
		{:else}
			<!-- Search Button -->
			<button
				class="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center"
				onclick={() => (isSearchOpen = true)}
			>
				<img src={SearchIcon} alt={m['menu_page.alt_search']()} class="h-7.5 w-7.5" />
			</button>

			<!-- Category Buttons -->
			{#each categories as category}
				<button
					class=": ''} flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-grey-200 px-5 py-3 text-lg font-bold whitespace-nowrap
						text-black transition-colors"
					onclick={() => scrollToCategory(category)}
				>
					{category.replace(/PeriPeri /, 'PERi-PERi ')}
				</button>
			{/each}
		{/if}
	</div>
</section>

<!-- Menu Content - Desktop Only -->
<section class="hidden bg-background pb-20 md:block">
	{#if isSearchOpen && searchQuery.trim()}
		<!-- Search Results -->
		<div class="px-4 pt-10 md:px-20">
			{#if filteredItems.length > 0}
				<div class="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
					{#each filteredItems as item}
						<button
							class="flex cursor-pointer flex-col gap-2 text-left"
							onclick={() => (selectedItem = item)}
						>
							<img
								src={item.imageUrl}
								alt={item.productName}
								class="aspect-square w-full rounded-2xl object-cover"
							/>

							<div class="flex items-start justify-between gap-2">
								<h3 class="text-lg leading-[120%] font-bold capitalize md:text-xl">
									{item.productName}
								</h3>
								<!-- TODO: Uncomment when API provides isNew data -->
							</div>

							{#if item.productDescription}
								<p class="line-clamp-2 text-base leading-[120%] text-primary-black-600">
									{item.productDescription}
								</p>
							{/if}

							<!-- Price -->
							{#if item.priceGroup}
								{@const entries = Object.entries(item.priceGroup)}
								{#if entries.length === 1 && entries[0][1] != null}
									<p class="text-base md:text-lg">RM {entries[0][1]}</p>
								{:else if entries.length > 1}
									<div class="flex gap-3 text-sm">
										{#each entries as [desc, price]}
											<div>
												<p class="text-xs text-primary-black-500 md:text-sm">{desc}</p>
												<p class="text-base md:text-lg">RM {price}</p>
											</div>
										{/each}
									</div>
								{/if}
							{/if}

							<!-- Icons (M, P, V) -->
							{#if item.isM || item.isPopular || item.isVegetarian}
								<div class="flex items-center gap-1">
									{#if item.isM}
										<img src={MIcon} alt="M" class="h-4 w-4" />
									{/if}
									{#if item.isPopular}
										<img src={PIcon} alt={m['menu_page.alt_icon_popular']()} class="h-4 w-4" />
									{/if}
									{#if item.isVegetarian}
										<img src={VIcon} alt={m['menu_page.alt_icon_vegetarian']()} class="h-4 w-4" />
									{/if}
								</div>
							{/if}
						</button>
					{/each}
				</div>
			{:else}
				<!-- No Results -->
				<div class="flex flex-col items-center justify-center py-20 text-center">
					<h3 class="text-2xl font-bold">{m['menu_page.no_results_title']()}</h3>
					<p class="mt-2 text-lg text-primary-black-500">
						{m['menu_page.no_results_message']()}
					</p>
				</div>
			{/if}
		</div>
	{:else}
		<!-- All Categories -->
		<div class="flex flex-col gap-[100px]">
			{#each categories as category}
				<div class="relative" id={categoryId(category)}>
					<!-- Decorative Vector (absolute at top) -->
					<img src={VectorBg} alt="" class="absolute top-0 left-0 w-full" />

					<!-- Category Content (with padding, overlaps vector) -->
					<div class="relative px-4 pt-10 md:px-20">
						<!-- Category Title -->
						<h2
							class="inline-block -rotate-2 rounded-2xl bg-black px-4 py-3 font-brand text-[clamp(40px,6vw,80px)] leading-none text-white"
						>
							{category.replace(/PeriPeri /, 'PERi-PERi ')}
						</h2>

						{#if category === 'PeriPeri Chicken'}
							<!-- Non-sharing items -->
							<div class="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
								{#each getNonSharingItems(groupedItems[category]) as item}
									<button
										class="flex cursor-pointer flex-col gap-2 text-left"
										onclick={() => (selectedItem = item)}
									>
										<img
											src={item.imageUrl}
											alt={item.productName}
											class="aspect-square w-full rounded-2xl object-cover"
										/>
										<div class="flex items-start justify-between gap-2">
											<h3 class="mb-2 text-lg leading-[120%] font-bold capitalize md:text-xl">
												{item.productName}
											</h3>
										</div>
										{#if item.productDescription}
											<p class="line-clamp-2 text-base leading-[120%] text-primary-black-500">
												{item.productDescription}
											</p>
										{/if}
										{#if item.priceGroup}
											{@const entries = Object.entries(item.priceGroup)}
											{#if entries.length === 1 && entries[0][1] != null}
												<p class="text-base md:text-lg">RM {entries[0][1]}</p>
											{:else if entries.length > 1}
												<div class="flex gap-3 text-sm">
													{#each entries as [desc, price]}
														<div>
															<p class="text-xs text-primary-black-500 md:text-sm">{desc}</p>
															<p class="text-base md:text-lg">RM {price}</p>
														</div>
													{/each}
												</div>
											{/if}
										{/if}
										{#if item.isM || item.isPopular || item.isVegetarian}
											<div class="flex items-center gap-1">
												{#if item.isM}
													<img src={MIcon} alt="M" class="h-4 w-4" />
												{/if}
												{#if item.isPopular}
													<img
														src={PIcon}
														alt={m['menu_page.alt_icon_popular']()}
														class="h-4 w-4"
													/>
												{/if}
												{#if item.isVegetarian}
													<img
														src={VIcon}
														alt={m['menu_page.alt_icon_vegetarian']()}
														class="h-4 w-4"
													/>
												{/if}
											</div>
										{/if}
									</button>
								{/each}
							</div>

							<!-- Made for Sharing -->
							{#if getSharingItems(groupedItems[category]).length > 0}
								<h3
									class="mt-10 inline-block -rotate-2 rounded-lg bg-primary px-3 py-2 font-brand text-2xl leading-none text-white"
								>
									{m['menu_page.made_for_sharing']()}
								</h3>

								<div class="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
									{#each getSharingItems(groupedItems[category]) as item}
										<button
											class="flex cursor-pointer flex-col gap-2 text-left"
											onclick={() => (selectedItem = item)}
										>
											<img
												src={item.imageUrl}
												alt={item.productName}
												class="aspect-square w-full rounded-2xl object-cover"
											/>
											<div class="flex items-start justify-between gap-2">
												<h3 class="mb-2 text-lg leading-[120%] font-bold capitalize md:text-xl">
													{item.productName}
												</h3>
											</div>
											{#if item.productDescription}
												<p class="line-clamp-2 text-base leading-[120%] text-primary-black-500">
													{item.productDescription}
												</p>
											{/if}
											{#if item.priceGroup}
												{@const entries = Object.entries(item.priceGroup)}
												{#if entries.length === 1 && entries[0][1] != null}
													<p class="text-base md:text-lg">RM {entries[0][1]}</p>
												{:else if entries.length > 1}
													<div class="flex gap-3 text-sm">
														{#each entries as [desc, price]}
															<div>
																<p class="text-xs text-primary-black-500 md:text-sm">{desc}</p>
																<p class="text-base md:text-lg">RM {price}</p>
															</div>
														{/each}
													</div>
												{/if}
											{/if}
											{#if item.isM || item.isPopular || item.isVegetarian}
												<div class="flex items-center gap-1">
													{#if item.isM}
														<img src={MIcon} alt="M" class="h-4 w-4" />
													{/if}
													{#if item.isPopular}
														<img
															src={PIcon}
															alt={m['menu_page.alt_icon_popular']()}
															class="h-4 w-4"
														/>
													{/if}
													{#if item.isVegetarian}
														<img
															src={VIcon}
															alt={m['menu_page.alt_icon_vegetarian']()}
															class="h-4 w-4"
														/>
													{/if}
												</div>
											{/if}
										</button>
									{/each}
								</div>
							{/if}
						{:else}
							<!-- Standard grid for other categories -->
							<div class="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
								{#each groupedItems[category] as item}
									<button
										class="flex cursor-pointer flex-col gap-2 text-left"
										onclick={() => (selectedItem = item)}
									>
										<img
											src={item.imageUrl}
											alt={item.productName}
											class="aspect-square w-full rounded-2xl object-cover"
										/>
										<div class="flex items-start justify-between gap-2">
											<h3 class="mb-2 text-lg leading-[120%] font-bold capitalize md:text-xl">
												{item.productName}
											</h3>
										</div>
										{#if item.productDescription}
											<p class="line-clamp-2 text-base leading-[120%] text-primary-black-500">
												{item.productDescription}
											</p>
										{/if}
										{#if item.priceGroup}
											{@const entries = Object.entries(item.priceGroup)}
											{#if entries.length === 1 && entries[0][1] != null}
												<p class="text-base md:text-lg">RM {entries[0][1]}</p>
											{:else if entries.length > 1}
												<div class="flex gap-3 text-sm">
													{#each entries as [desc, price]}
														<div>
															<p class="text-xs text-primary-black-500 md:text-sm">{desc}</p>
															<p class="text-base md:text-lg">RM {price}</p>
														</div>
													{/each}
												</div>
											{/if}
										{/if}
										{#if item.isM || item.isPopular || item.isVegetarian}
											<div class="flex items-center gap-1">
												{#if item.isM}
													<img src={MIcon} alt="M" class="h-4 w-4" />
												{/if}
												{#if item.isPopular}
													<img
														src={PIcon}
														alt={m['menu_page.alt_icon_popular']()}
														class="h-4 w-4"
													/>
												{/if}
												{#if item.isVegetarian}
													<img
														src={VIcon}
														alt={m['menu_page.alt_icon_vegetarian']()}
														class="h-4 w-4"
													/>
												{/if}
											</div>
										{/if}
									</button>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			{/each}
		</div>
	{/if}
</section>

<!-- Mobile Layout -->
<div class="md:hidden">
	<!-- Mobile Search Bar - Always visible -->
	<div class="flex items-center gap-2 border-b border-grey-200 bg-white px-4 py-3">
		<div class="flex flex-1 items-center gap-2 rounded-[8px] border border-grey-600 px-4 py-2">
			<img src={SearchIconGrey} alt={m['menu_page.alt_search']()} class="h-6 w-6 shrink-0" />
			<input
				type="text"
				bind:value={searchQuery}
				placeholder={m['menu_page.search_placeholder']()}
				class="flex-1 border-none bg-transparent text-base outline-none placeholder:text-primary-black-100"
				onfocus={() => (isSearchOpen = true)}
			/>
			{#if searchQuery}
				<button
					onclick={() => {
						searchQuery = '';
						activeCategory = null;
					}}
					class="shrink-0"
				>
					<img src={CloseIcon} alt={m['menu_page.alt_clear']()} class="h-5 w-5" />
				</button>
			{/if}
		</div>
		{#if isSearchOpen}
			<button
				class="hidden shrink-0 text-base font-medium text-primary md:block"
				onclick={() => {
					isSearchOpen = false;
					searchQuery = '';
					activeCategory = null;
				}}
			>
				{m['menu_page.cancel']()}
			</button>
		{/if}
	</div>

	<!-- Mobile Content - Sidebar Layout -->
	<section class="flex h-[calc(100vh-200px)]">
		<!-- Sidebar Navigation -->
		<div
			class="w-28 shrink-0 overflow-y-auto bg-white [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
		>
			{#each categories as category}
				<button
					onclick={() => scrollToCategoryMobile(category)}
					class="w-full cursor-pointer px-2 py-2.5 text-center text-sm transition-colors
						{activeCategory === category ? 'bg-primary font-bold text-white' : 'text-primary-black-600'}"
				>
					{category.replace(/PeriPeri /, 'PERi-PERi ')}
				</button>
			{/each}
		</div>

		<!-- Products Content -->
		<div
			bind:this={mobileContentContainer}
			class="relative flex-1 overflow-y-auto bg-background p-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
		>
			<!-- Background Vector -->
			<div class="absolute top-0 left-0 w-full">
				<img src={VectorBg} alt="" class="w-full" />
			</div>

			<div class="relative z-10">
				{#if searchQuery.trim()}
					<!-- Search Results -->
					{#if filteredItems.length > 0}
						<div class="grid grid-cols-2 gap-3">
							{#each filteredItems as item}
								<button
									class="flex cursor-pointer flex-col gap-2 text-left"
									onclick={() => (selectedItem = item)}
								>
									<img
										src={item.imageUrl}
										alt={item.productName}
										class="aspect-square w-full rounded-2xl object-cover"
									/>
									<div class="flex items-start justify-between gap-2">
										<h3 class="mb-2 text-lg leading-[120%] font-bold capitalize md:text-xl">
											{item.productName}
										</h3>
									</div>
									{#if item.productDescription}
										<p class="line-clamp-2 text-xs leading-[120%] text-primary-black-500">
											{item.productDescription}
										</p>
									{/if}
									{#if item.priceGroup}
										{@const entries = Object.entries(item.priceGroup)}
										{#if entries.length === 1 && entries[0][1] != null}
											<p class="text-base md:text-lg">RM {entries[0][1]}</p>
										{:else if entries.length > 1}
											<div class="flex gap-2 text-xs">
												{#each entries as [desc, price]}
													<div>
														<p class="text-xs text-primary-black-500 md:text-sm">{desc}</p>
														<p class="text-base md:text-lg">RM {price}</p>
													</div>
												{/each}
											</div>
										{/if}
									{/if}
									{#if item.isM || item.isPopular || item.isVegetarian}
										<div class="flex items-center gap-1">
											{#if item.isM}
												<img src={MIcon} alt="M" class="h-4 w-4" />
											{/if}
											{#if item.isPopular}
												<img src={PIcon} alt={m['menu_page.alt_icon_popular']()} class="h-4 w-4" />
											{/if}
											{#if item.isVegetarian}
												<img
													src={VIcon}
													alt={m['menu_page.alt_icon_vegetarian']()}
													class="h-4 w-4"
												/>
											{/if}
										</div>
									{/if}
								</button>
							{/each}
						</div>
					{:else}
						<!-- No Results -->
						<div class="py-8">
							<h3 class="text-lg font-bold">{m['menu_page.no_results_title']()}</h3>
							<p class="mt-2 text-sm text-primary-black-500">
								{m['menu_page.no_results_message']()}
							</p>
						</div>
					{/if}
				{:else}
					<!-- All Categories -->
					{#each categories as category}
						<div
							id={categoryId(category, 'mobile-category')}
							class="mb-8"
							use:fadeInOnView={{ once: false, threshold: 0.1, root: mobileContentContainer }}
							onenterview={() => {
								activeCategory = category;
							}}
						>
							<h2
								class="mb-4 inline-block -rotate-2 rounded-xl bg-black px-3 py-2 font-brand text-2xl leading-none text-white"
							>
								{category.replace(/PeriPeri /, 'PERi-PERi ')}
							</h2>

							{#if category === 'PeriPeri Chicken'}
								<!-- Non-sharing items -->
								<div class="grid grid-cols-2 gap-3">
									{#each getNonSharingItems(groupedItems[category]) as item}
										<button
											class="flex cursor-pointer flex-col gap-2 text-left"
											onclick={() => (selectedItem = item)}
										>
											<img
												src={item.imageUrl}
												alt={item.productName}
												class="aspect-square w-full rounded-2xl object-cover"
											/>
											<div class="flex items-start justify-between gap-1">
												<h3 class="mb-2 text-lg leading-[120%] font-bold capitalize md:text-xl">
													{item.productName}
												</h3>
											</div>
											{#if item.productDescription}
												<p class="line-clamp-2 text-xs leading-[120%] text-primary-black-500">
													{item.productDescription}
												</p>
											{/if}
											{#if item.priceGroup}
												{@const entries = Object.entries(item.priceGroup)}
												{#if entries.length === 1 && entries[0][1] != null}
													<p class="text-base md:text-lg">RM {entries[0][1]}</p>
												{:else if entries.length > 1}
													<div class="flex gap-2 text-xs">
														{#each entries as [desc, price]}
															<div>
																<p class="text-xs text-primary-black-500 md:text-sm">{desc}</p>
																<p class="text-base md:text-lg">RM {price}</p>
															</div>
														{/each}
													</div>
												{/if}
											{/if}
											{#if item.isM || item.isPopular || item.isVegetarian}
												<div class="flex items-center gap-1">
													{#if item.isM}
														<img src={MIcon} alt="M" class="h-4 w-4" />
													{/if}
													{#if item.isPopular}
														<img
															src={PIcon}
															alt={m['menu_page.alt_icon_popular']()}
															class="h-4 w-4"
														/>
													{/if}
													{#if item.isVegetarian}
														<img
															src={VIcon}
															alt={m['menu_page.alt_icon_vegetarian']()}
															class="h-4 w-4"
														/>
													{/if}
												</div>
											{/if}
										</button>
									{/each}
								</div>

								<!-- Made for Sharing -->
								{#if getSharingItems(groupedItems[category]).length > 0}
									<h3
										class="mt-6 inline-block -rotate-2 rounded-lg bg-primary px-3 py-2 font-brand text-lg leading-none text-white"
									>
										{m['menu_page.made_for_sharing']()}
									</h3>

									<div class="mt-4 grid grid-cols-2 gap-3">
										{#each getSharingItems(groupedItems[category]) as item}
											<button
												class="flex cursor-pointer flex-col gap-2 text-left"
												onclick={() => (selectedItem = item)}
											>
												<img
													src={item.imageUrl}
													alt={item.productName}
													class="aspect-square w-full rounded-2xl object-cover"
												/>
												<div class="flex items-start justify-between gap-1">
													<h3 class="mb-2 text-lg leading-[120%] font-bold capitalize md:text-xl">
														{item.productName}
													</h3>
												</div>
												{#if item.productDescription}
													<p class="line-clamp-2 text-xs leading-[120%] text-primary-black-500">
														{item.productDescription}
													</p>
												{/if}
												{#if item.priceGroup}
													{@const entries = Object.entries(item.priceGroup)}
													{#if entries.length === 1 && entries[0][1] != null}
														<p class="text-sm font-bold">RM {entries[0][1]}</p>
													{:else if entries.length > 1}
														<div class="flex gap-2 text-xs">
															{#each entries as [desc, price]}
																<div>
																	<p class="text-xs text-primary-black-500 md:text-sm">{desc}</p>
																	<p class="text-base md:text-lg">RM {price}</p>
																</div>
															{/each}
														</div>
													{/if}
												{/if}
												{#if item.isM || item.isPopular || item.isVegetarian}
													<div class="flex items-center gap-1">
														{#if item.isM}
															<img src={MIcon} alt="M" class="h-4 w-4" />
														{/if}
														{#if item.isPopular}
															<img
																src={PIcon}
																alt={m['menu_page.alt_icon_popular']()}
																class="h-4 w-4"
															/>
														{/if}
														{#if item.isVegetarian}
															<img
																src={VIcon}
																alt={m['menu_page.alt_icon_vegetarian']()}
																class="h-4 w-4"
															/>
														{/if}
													</div>
												{/if}
											</button>
										{/each}
									</div>
								{/if}
							{:else}
								<!-- Standard products grid -->
								<div class="grid grid-cols-2 gap-3">
									{#each groupedItems[category] as item}
										<button
											class="flex cursor-pointer flex-col gap-2 text-left"
											onclick={() => (selectedItem = item)}
										>
											<img
												src={item.imageUrl}
												alt={item.productName}
												class="aspect-square w-full rounded-2xl object-cover"
											/>
											<div class="flex items-start justify-between gap-1">
												<h3 class="mb-2 text-lg leading-[120%] font-bold capitalize md:text-xl">
													{item.productName}
												</h3>
											</div>
											{#if item.productDescription}
												<p class="line-clamp-2 text-xs leading-[120%] text-primary-black-500">
													{item.productDescription}
												</p>
											{/if}
											{#if item.priceGroup}
												{@const entries = Object.entries(item.priceGroup)}
												{#if entries.length === 1 && entries[0][1] != null}
													<p class="text-base md:text-lg">RM {entries[0][1]}</p>
												{:else if entries.length > 1}
													<div class="flex gap-2 text-xs">
														{#each entries as [desc, price]}
															<div>
																<p class="text-xs text-primary-black-500 md:text-sm">{desc}</p>
																<p class="text-base md:text-lg">RM {price}</p>
															</div>
														{/each}
													</div>
												{/if}
											{/if}
											{#if item.isM || item.isPopular || item.isVegetarian}
												<div class="flex items-center gap-1">
													{#if item.isM}
														<img src={MIcon} alt="M" class="h-4 w-4" />
													{/if}
													{#if item.isPopular}
														<img
															src={PIcon}
															alt={m['menu_page.alt_icon_popular']()}
															class="h-4 w-4"
														/>
													{/if}
													{#if item.isVegetarian}
														<img
															src={VIcon}
															alt={m['menu_page.alt_icon_vegetarian']()}
															class="h-4 w-4"
														/>
													{/if}
												</div>
											{/if}
										</button>
									{/each}
								</div>
							{/if}
						</div>
					{/each}
				{/if}
			</div>
		</div>
	</section>
</div>

<!-- Product Modal -->
{#if selectedItem}
	<!-- <div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
		onclick={() => (selectedItem = null)}
		onkeydown={(e) => e.key === 'Escape' && (selectedItem = null)}
		role="dialog"
		aria-modal="true"
		tabindex="-1"
	>
		<div
			class="relative max-h-[90vh] w-full max-w-sm overflow-hidden rounded-2xl bg-white"
			onclick={(e) => e.stopPropagation()}
		>
			<button
				class="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/80"
				onclick={() => (selectedItem = null)}
			>
				<img src={CloseIcon} alt={m['menu_page.alt_close']()} class="h-5 w-5" />
			</button>

			<img
				src={selectedItem.imageUrl}
				alt={selectedItem.productName}
				class="aspect-4/3 w-full object-cover"
			/>

			<div class="p-4">
				<h3 class="text-xl font-bold">{selectedItem.productName}</h3>

				{#if selectedItem.productDescription}
					<p class="mt-1 text-sm text-primary-black-500">{selectedItem.productDescription}</p>
				{/if}

				{#if selectedItem.priceGroup}
					{@const entries = Object.entries(selectedItem.priceGroup)}

					{#if entries.length > 1}
						<div class="mt-4 flex gap-2">
							{#each entries as [desc, price]}
								<div class="flex-1 rounded-lg bg-grey-100 p-3 text-center">
									<p class="text-xs text-grey-500">{desc}</p>
									<p class="text-lg font-bold">RM {price}</p>
								</div>
							{/each}
						</div>
					{:else if entries[0]?.[1] != null}
						<p class="mt-4 text-2xl font-bold">RM {entries[0][1]}</p>
					{/if}
				{/if}
				{#if selectedItem.isM || selectedItem.isPopular || selectedItem.isVegetarian}
					<div class="mt-4 flex items-center gap-2">
						{#if selectedItem.isM}
							<img src={MIcon} alt="M" class="h-5 w-5" />
						{/if}
						{#if selectedItem.isPopular}
							<img src={PIcon} alt={m['menu_page.alt_icon_popular']()} class="h-5 w-5" />
						{/if}
						{#if selectedItem.isVegetarian}
							<img src={VIcon} alt={m['menu_page.alt_icon_vegetarian']()} class="h-5 w-5" />
						{/if}
					</div>
				{/if}
			</div>
		</div>
	</div> -->
{/if}
