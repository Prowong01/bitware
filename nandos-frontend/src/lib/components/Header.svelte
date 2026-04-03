<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import NandosLogo from "$lib/assets/images/Nando's Logos.png";
	import * as NavigationMenu from '$lib/components/ui/navigation-menu/index.js';
	import * as Select from '$lib/components/ui/select/index.js';
	import { CountryCode, Language } from '$lib/types/enum';
	import LocationPin from '$lib/assets/images/ic_sharp-location-on.svg';
	import SearchIcon from '$lib/assets/icons/common/search.svg';
	import { page } from '$app/state';
	import { PUBLIC_MY_FRONTEND_URL, PUBLIC_SG_FRONTEND_URL } from '$env/static/public';
	import FacetDownIcon from '$lib/assets/images/fe_drop-down.svg';
	import type { SingaporeMenuLink } from '$lib/types/sg-menu-link';
	import axios from 'axios';
	import type { SearchResultModel } from '$lib/types/ui.model';
	import * as Popover from '$lib/components/ui/popover/index.js';

	interface Props {
		countryCode: CountryCode;
		language?: Language;
		singaporeMenuLink?: SingaporeMenuLink[];
	}

	let {
		countryCode = $bindable(),
		language = $bindable(),
		singaporeMenuLink = $bindable()
	}: Props = $props();

	let searchTerm = $state('');
	let searchResult = $state<SearchResultModel[]>([]);

	// Setup form for language selection
	let languageForm: HTMLFormElement | null = $state(null);

	// Mobile menu state
	let mobileMenuOpen = $state(false);

	// About Us accordion state
	let aboutUsExpanded = $state(false);

	// Menu accordion state
	let menuExpanded = $state(false);

	// Restaurants accordion state
	let restaurantExpanded = $state(false);

	// functions
	const handleCountryChange = () => {
		// Get current page path
		const currentPath = page.url.pathname;

		const mySpecificPaths = ['menu', 'e-invoice'];

		if (
			countryCode === CountryCode.SG &&
			mySpecificPaths.some((path) => currentPath.includes(path))
		) {
			// If switching to SG on menu page, redirect to SG menu link
			window.location.href = PUBLIC_SG_FRONTEND_URL;
			return;
		}

		window.location.href =
			(countryCode === CountryCode.MY ? PUBLIC_MY_FRONTEND_URL : PUBLIC_SG_FRONTEND_URL) +
			currentPath;
	};

	const handleLanguageSelect = () => {
		// languageForm?.requestSubmit();
	};

	const handleSearch = async (searchTerm: string) => {
		if (searchTerm.trim() !== '') {
			const response = await axios.get<SearchResultModel[]>(
				`/api/search?query=${encodeURIComponent(searchTerm.trim())}&country=${countryCode}`
			);

			searchResult = response.data;
		}
	};

	$effect(() => {
		handleSearch(searchTerm);
	});
</script>

<div class="relative z-1000 bg-white">
	<div
		class="container flex w-full flex-row items-center justify-between bg-white px-4 py-3 md:px-10"
	>
		<!-- Left side -->
		<div class="flex flex-row items-center gap-6">
			<!-- Logo -->
			<a href="/">
				<img src={NandosLogo} alt="Nando's Logo" class="h-8 w-auto md:h-12" />
			</a>

			<!-- Desktop Navigation -->
			<NavigationMenu.Root viewport={false} class="hidden lg:block">
				<NavigationMenu.List class="flex flex-row items-center gap-10">
					<NavigationMenu.Item class="nav-item relative p-0 text-base leading-6 font-medium">
						<NavigationMenu.Trigger class="h-fit cursor-pointer p-0">
							{m.about_us()}
						</NavigationMenu.Trigger>
						<NavigationMenu.Content class="h-fit w-fit">
							<ul class="flex flex-col items-center justify-center gap-6 px-6">
								<li>
									<NavigationMenu.Link
										class="p-0 py-2 text-nowrap hover:bg-transparent hover:text-primary"
										href="/our-brand-story"
										target="_self"
									>
										{m.our_brand_story()}
									</NavigationMenu.Link>
									<NavigationMenu.Link
										class="p-0 py-2 text-nowrap hover:bg-transparent hover:text-primary"
										href="/gold-standard-chicken"
										target="_self"
									>
										{m.gold_standard_chicken()}
									</NavigationMenu.Link>
									<NavigationMenu.Link
										class="p-0 py-2 text-nowrap hover:bg-transparent hover:text-primary"
										href="/our-purpose"
										target="_self"
									>
										{m.our_purpose()}
									</NavigationMenu.Link>
									<NavigationMenu.Link
										class="p-0 py-2 text-nowrap hover:bg-transparent hover:text-primary"
										href="/extra-hot-news"
										target="_self"
									>
										{m.extra_hot_news()}
									</NavigationMenu.Link>
								</li>
							</ul>
						</NavigationMenu.Content>
					</NavigationMenu.Item>
					{#if countryCode === CountryCode.SG}
						<NavigationMenu.Item class="nav-item relative p-0 text-base leading-6 font-medium">
							<NavigationMenu.Trigger class="h-fit cursor-pointer p-0">
								{m.menu()}
							</NavigationMenu.Trigger>
							<NavigationMenu.Content class="h-fit w-fit">
								<ul class="flex flex-col items-center justify-center gap-6 px-6">
									<li>
										{#each singaporeMenuLink as link}
											<NavigationMenu.Link
												class="p-0 py-2 text-nowrap hover:bg-transparent hover:text-primary"
												href={link.file}
												target="_blank"
											>
												{link.label}
											</NavigationMenu.Link>
										{/each}
									</li>
								</ul>
							</NavigationMenu.Content>
						</NavigationMenu.Item>
					{:else}
						<NavigationMenu.Item class="nav-item relative p-0 text-base leading-6 font-medium">
							<NavigationMenu.Link class="p-0" href="/menu" target="_self">
								{m.menu()}
							</NavigationMenu.Link>
						</NavigationMenu.Item>
					{/if}
					<NavigationMenu.Item class="nav-item relative p-0 text-base leading-6 font-medium">
						<NavigationMenu.Link class="p-0" href="/rewards" target="_self">
							{m.rewards()}
						</NavigationMenu.Link>
					</NavigationMenu.Item>
					<!-- <NavigationMenu.Item class="nav-item relative p-0 text-base leading-6 font-medium">
						<NavigationMenu.Link class="p-0" href="/restaurants" target="_self">
							{m.restaurants()}
						</NavigationMenu.Link>
					</NavigationMenu.Item> -->
					<NavigationMenu.Item class="nav-item relative p-0 text-base leading-6 font-medium">
						<NavigationMenu.Trigger class="h-fit cursor-pointer p-0">
							{m.restaurants()}
						</NavigationMenu.Trigger>
						<NavigationMenu.Content class="h-fit w-fit">
							<ul class="flex flex-col items-center justify-center gap-6 px-6">
								<li>
									<NavigationMenu.Link
										class="p-0 py-2 text-nowrap hover:bg-transparent hover:text-primary"
										href="/restaurants"
										target="_self"
									>
										{m.all_restaurants()}
									</NavigationMenu.Link>
									<NavigationMenu.Link
										class="p-0 py-2 text-nowrap hover:bg-transparent hover:text-primary"
										href="/map"
										target="_self"
									>
										{m.map()}
									</NavigationMenu.Link>
								</li>
							</ul>
						</NavigationMenu.Content>
					</NavigationMenu.Item>
					<NavigationMenu.Item class="nav-item relative p-0 text-base leading-6 font-medium">
						<NavigationMenu.Link class="p-0" href="/careers" target="_self">
							{m.careers()}
						</NavigationMenu.Link>
					</NavigationMenu.Item>
				</NavigationMenu.List>
			</NavigationMenu.Root>
		</div>

		<!-- Right side controls -->
		<div class="flex flex-row items-center justify-end gap-2 md:gap-6">
			<!-- Country Selector -->
			<Select.Root type="single" bind:value={countryCode}>
				<Select.Trigger
					class="cursor-pointer border-0 px-1 text-sm font-medium text-black shadow-none md:px-3 md:text-base"
				>
					<img src={LocationPin} alt="Location Pin" class="h-4 w-4 md:h-5 md:w-5" />
					{countryCode}
				</Select.Trigger>
				<Select.Content>
					<Select.Group>
						<Select.Item
							class="py-2 text-nowrap hover:bg-transparent hover:text-primary"
							value={CountryCode.MY}
							onclick={handleCountryChange}>MY</Select.Item
						>
						<Select.Item
							class="py-2 text-nowrap hover:bg-transparent hover:text-primary"
							value={CountryCode.SG}
							onclick={handleCountryChange}>SG</Select.Item
						>
					</Select.Group>
				</Select.Content>
			</Select.Root>

			<!-- Language Selector -->
			<!-- <form method="POST" action="/?/setLanguage" bind:this={languageForm}>
				<input type="hidden" name="language" bind:value={language} />
				<input type="hidden" name="referrer" value={page.url.pathname} />
				<Select.Root type="single" bind:value={language}>
					<Select.Trigger
						class="cursor-pointer border-0 px-1 text-sm font-medium text-black shadow-none md:px-3 md:text-base"
					>
						{language?.toUpperCase() ?? 'EN'}
					</Select.Trigger>
					<Select.Content>
						<Select.Group>
							<Select.Item
								class="py-2 text-nowrap hover:bg-transparent hover:text-primary"
								value={Language.EN}
								onclick={handleLanguageSelect}>EN</Select.Item
							>
							<Select.Item
								class="py-2 text-nowrap hover:bg-transparent hover:text-primary"
								value={Language.MS}
								onclick={handleLanguageSelect}>BM</Select.Item
							>
						</Select.Group>
					</Select.Content>
				</Select.Root>
			</form> -->

			<!-- Search Bar (Desktop) -->
			<div class="relative">
				<div class="relative hidden items-center lg:flex">
					<img src={SearchIcon} alt="Search" class="absolute left-3 h-[18px] w-[18px]" />
					<input
						bind:value={searchTerm}
						type="text"
						placeholder={m.search()}
						class="w-40 rounded-md border border-gray-300 py-2 pr-4 pl-10 text-sm focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none xl:w-56"
					/>
				</div>
				<div
					class="absolute left-0 mt-1 h-[500px] overflow-auto rounded-md border border-gray-300 bg-white"
					class:hidden={searchResult.length === 0 || searchTerm.trim() === ''}
				>
					{#each searchResult as result}
						<button
							class="block w-full cursor-pointer px-4 py-2 text-sm text-black hover:bg-gray-100"
							onclick={() => {
								window.location.href = result.url;
								searchTerm = '';
								searchResult = [];
							}}
						>
							{result.title}
						</button>
					{/each}
				</div>
			</div>

			<!-- Mobile Hamburger Menu Button -->
			<button
				type="button"
				class="flex h-10 w-10 cursor-pointer flex-col items-center justify-center gap-1.5 lg:hidden"
				onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
				aria-label="Toggle mobile menu"
			>
				<span
					class="block h-0.5 w-6 bg-black transition-transform duration-300 {mobileMenuOpen
						? 'translate-y-2 rotate-45'
						: ''}"
				></span>
				<span
					class="block h-0.5 w-6 bg-black transition-opacity duration-300 {mobileMenuOpen
						? 'opacity-0'
						: ''}"
				></span>
				<span
					class="block h-0.5 w-6 bg-black transition-transform duration-300 {mobileMenuOpen
						? '-translate-y-2 -rotate-45'
						: ''}"
				></span>
			</button>
		</div>
	</div>

	<!-- Mobile Menu Overlay -->

	<!-- Mobile Menu Drawer -->
	<div
		class="fixed top-0 right-0 z-50 h-full w-full transform bg-white transition-transform duration-300 ease-in-out lg:hidden {mobileMenuOpen
			? 'translate-x-0'
			: 'translate-x-full'}"
	>
		<div class="flex h-full flex-col">
			<!-- Mobile Drawer Header -->
			<div class="flex items-center justify-between border-b border-gray-100 px-4 py-3">
				<!-- Logo -->
				<a href="/" onclick={() => (mobileMenuOpen = false)}>
					<img src={NandosLogo} alt="Nando's Logo" class="h-8 w-auto" />
				</a>

				<!-- Controls -->
				<div class="flex items-center gap-1">
					<!-- Country Selector -->
					<Select.Root type="single" bind:value={countryCode}>
						<Select.Trigger
							class="cursor-pointer border-0 px-2 text-sm font-medium text-black shadow-none"
						>
							<img src={LocationPin} alt="Location Pin" class="h-4 w-4" />
							{countryCode}
						</Select.Trigger>
						<Select.Content class="z-100">
							<Select.Group>
								<Select.Item
									class="py-2 text-nowrap hover:bg-transparent hover:text-primary"
									value={CountryCode.MY}
									onclick={handleCountryChange}>MY</Select.Item
								>
								<Select.Item
									class="py-2 text-nowrap hover:bg-transparent hover:text-primary"
									value={CountryCode.SG}
									onclick={handleCountryChange}>SG</Select.Item
								>
							</Select.Group>
						</Select.Content>
					</Select.Root>

					<!-- Language Selector -->
					<!-- <form method="POST" action="/?/setLanguage" bind:this={languageForm}>
						<input type="hidden" name="language" bind:value={language} />
						<input type="hidden" name="referrer" value={page.url.pathname} />
						<Select.Root type="single" bind:value={language}>
							<Select.Trigger
								class="cursor-pointer border-0 px-2 text-sm font-medium text-black shadow-none"
							>
								{language?.toUpperCase() ?? 'EN'}
							</Select.Trigger>
							<Select.Content class="z-100">
								<Select.Group>
									<Select.Item
										class="py-2 text-nowrap hover:bg-transparent hover:text-primary"
										value={Language.EN}
										onclick={handleLanguageSelect}>EN</Select.Item
									>
									<Select.Item
										class="py-2 text-nowrap hover:bg-transparent hover:text-primary"
										value={Language.MS}
										onclick={handleLanguageSelect}>BM</Select.Item
									>
								</Select.Group>
							</Select.Content>
						</Select.Root>
					</form> -->

					<!-- Close button -->
					<button
						type="button"
						class="flex h-8 w-8 cursor-pointer items-center justify-center"
						onclick={() => (mobileMenuOpen = false)}
						aria-label="Close menu"
					>
						<svg
							xmlns="http://www.w3.org/2000/svg"
							class="h-6 w-6"
							fill="none"
							viewBox="0 0 24 24"
							stroke="currentColor"
						>
							<path
								stroke-linecap="round"
								stroke-linejoin="round"
								stroke-width="2"
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>
			</div>

			<!-- Mobile Navigation Links -->
			<nav class="flex flex-col gap-6 px-6 py-4">
				<!-- About Us Section (Collapsible) -->
				<div class="flex flex-col">
					<button
						type="button"
						class="flex cursor-pointer items-center gap-2 text-[22px] font-medium text-black"
						onclick={() => (aboutUsExpanded = !aboutUsExpanded)}
					>
						{m.about_us()}
						<span
							class="text-xs text-primary transition-transform duration-200 {aboutUsExpanded
								? 'rotate-180'
								: ''}"
						>
							<img src={FacetDownIcon} class="h-5 w-5" alt="Dropdown Icon" />
						</span>
					</button>
					{#if aboutUsExpanded}
						<div class="mt-5 flex flex-col gap-5 px-4">
							<a
								href="/our-brand-story"
								class="text-lg font-medium text-primary-black-800 hover:text-primary"
								onclick={() => (mobileMenuOpen = false)}
							>
								{m.our_brand_story()}
							</a>
							<a
								href="/gold-standard-chicken"
								class="text-lg font-medium text-primary-black-800 hover:text-primary"
								onclick={() => (mobileMenuOpen = false)}
							>
								{m.gold_standard_chicken()}
							</a>
							<a
								href="/our-purpose"
								class="text-lg font-medium text-primary-black-800 hover:text-primary"
								onclick={() => (mobileMenuOpen = false)}
							>
								{m.our_purpose()}
							</a>
							<a
								href="/extra-hot-news"
								class="text-lg font-medium text-primary-black-800 hover:text-primary"
								onclick={() => (mobileMenuOpen = false)}
							>
								{m.extra_hot_news()}
							</a>
						</div>
					{/if}
				</div>

				<!-- Other Links -->
				{#if countryCode === CountryCode.SG}
					{#if menuExpanded}
						<div class="mt-5 flex flex-col gap-5 px-4">
							{#each singaporeMenuLink as link}
								<a
									href={link.file}
									class="text-lg font-medium text-primary-black-800 hover:text-primary"
									target="_blank"
								>
									{link.label}
								</a>
							{/each}
						</div>
					{/if}
				{:else}
					<a
						href="/menu"
						class="text-[22px] font-medium text-black hover:text-primary"
						onclick={() => (mobileMenuOpen = false)}
					>
						{m.menu()}
					</a>
				{/if}
				<a
					href="/rewards"
					class="text-[22px] font-medium text-black hover:text-primary"
					onclick={() => (mobileMenuOpen = false)}
				>
					{m.rewards()}
				</a>

				<div class="flex flex-col">
					<button
						type="button"
						class="flex cursor-pointer items-center gap-2 text-[22px] font-medium text-black"
						onclick={() => (restaurantExpanded = !restaurantExpanded)}
					>
						{m.restaurants()}
						<span
							class="text-xs text-primary transition-transform duration-200 {restaurantExpanded
								? 'rotate-180'
								: ''}"
						>
							<img src={FacetDownIcon} class="h-5 w-5" alt="Dropdown Icon" />
						</span>
					</button>
					{#if restaurantExpanded}
						<div class="mt-5 flex flex-col gap-5 px-4">
							<a
								href="/restaurants"
								class="text-lg font-medium text-primary-black-800 hover:text-primary"
								onclick={() => (mobileMenuOpen = false)}
							>
								{m.all_restaurants()}
							</a>
							<a
								href="/map"
								class="text-lg font-medium text-primary-black-800 hover:text-primary"
								onclick={() => (mobileMenuOpen = false)}
							>
								{m.map()}
							</a>
						</div>
					{/if}
				</div>

				<a
					href="/careers"
					class="text-[22px] font-medium text-black hover:text-primary"
					onclick={() => (mobileMenuOpen = false)}
				>
					{m.careers()}
				</a>

				<!-- Mobile Search Bar -->
				<div class="relative">
					<div class="relative mt-2">
						<img
							src={SearchIcon}
							alt="Search"
							class="absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2"
						/>
						<input
							bind:value={searchTerm}
							type="text"
							placeholder={m.search()}
							class="w-full rounded-[8px] border border-primary-black-100 py-2 pr-4 pl-10 text-lg font-medium focus:outline-none"
						/>
					</div>
					<div
						class="absolute left-0 mt-1 h-[500px] w-full overflow-auto rounded-md border border-gray-300 bg-white"
						class:hidden={searchResult.length === 0 || searchTerm.trim() === ''}
					>
						{#each searchResult as result}
							<button
								class="block w-full cursor-pointer px-4 py-2 text-sm text-black hover:bg-gray-100"
								onclick={() => {
									window.location.href = result.url;
									searchTerm = '';
									searchResult = [];
								}}
							>
								{result.title}
							</button>
						{/each}
					</div>
				</div>
			</nav>
		</div>
	</div>
</div>

<style global>
	:global(.nav-item button),
	:global(.nav-item a) {
		background-color: transparent;
		outline: none;
	}

	:global(.nav-item:after) {
		content: '';
		position: absolute;
		width: 100%;
		height: 4px;
		bottom: -4px;
		left: 0;
		background-color: var(--color-primary);
		opacity: 0;
		transition: opacity 0.5s ease;
	}

	:global(.nav-item:hover:after) {
		opacity: 1;
	}
</style>
