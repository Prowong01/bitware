<script lang="ts">
	// Translations
	import * as m from '$lib/paraglide/messages';

	// Product data
	import { getProductBySlug } from '$lib/data/peri-peri-products';

	// Images
	import HeroBg from '$lib/assets/images/peri-peri/bg.jpg';
	import PromoBannerBg from '$lib/assets/images/peri-peri/flame.png';
	import MobilePromoBannerBg from '$lib/assets/images/peri-peri/mobile-flame.png';

	// Sauce images
	import LemonSauce from '$lib/assets/images/peri-peri/sauces/lemon.png';
	import HoneySauce from '$lib/assets/images/peri-peri/sauces/honey.png';
	import MediumSauce from '$lib/assets/images/peri-peri/sauces/medium.png';
	import GarlicSauce from '$lib/assets/images/peri-peri/sauces/garlic.png';
	import HotSauce from '$lib/assets/images/peri-peri/sauces/hot.png';
	import ExtraHotSauce from '$lib/assets/images/peri-peri/sauces/extra-hot.png';
	import ExtraExtraHotSauce from '$lib/assets/images/peri-peri/sauces/extra-extra-hot.png';

	// PERinaise images
	import GarlicNaise from '$lib/assets/images/peri-peri/naise/garlic.png';
	import HotNaise from '$lib/assets/images/peri-peri/naise/hot.png';

	// Bag & Bake images
	import LemonBagBake from '$lib/assets/images/peri-peri/bag&bake/lemon.png';
	import GarlicBagBake from '$lib/assets/images/peri-peri/bag&bake/garlic.png';
	import HotBagBake from '$lib/assets/images/peri-peri/bag&bake/hot.png';

	// Icons
	import ShopeeIcon from '$lib/assets/icons/peri-peri/shopee.svg';
	import LazadaIcon from '$lib/assets/icons/peri-peri/lazada.svg';
	import NandosIcon from '$lib/assets/icons/peri-peri/nandos.svg';
	import PlayIcon from '$lib/assets/icons/common/play.svg';
	import PlayBlackIcon from '$lib/assets/icons/common/play-black.svg';
	import ShopeeMobileIcon from '$lib/assets/icons/peri-peri/shopee-mobile.svg';
	import LazadaMobileIcon from '$lib/assets/icons/peri-peri/lazada-mobile.svg';

	// Recipe image
	import LoveImage from '$lib/assets/images/peri-peri/love.png';
	import PeriVector from '$lib/assets/images/peri-peri/peri-vector.svg';

	// Background
	import BackgroundVector from '$lib/assets/images/background-vector.svg';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store';
	import { FabState } from '$lib/types/enum';

	// Tab state
	type TabId = 'sauces' | 'perinaise' | 'bagbake';
	let activeTab = $state<TabId>('sauces');

	const tabs: { id: TabId; label: () => string }[] = [
		{ id: 'sauces', label: m.peri_peri_tab_sauces },
		{ id: 'perinaise', label: m.peri_peri_tab_perinaise },
		{ id: 'bagbake', label: m.peri_peri_tab_bagbake }
	];

	// Product data
	interface Product {
		id: string;
		slug: string;
		name: () => string;
		image: string;
	}

	const products: Record<
		TabId,
		{ title: () => string; description: () => string; items: Product[] }
	> = {
		sauces: {
			title: m.peri_peri_sauces_title,
			description: m.peri_peri_sauces_description,
			items: [
				{
					id: 'lemon',
					slug: 'lemon-herb',
					name: m.peri_peri_product_lemon_sauce,
					image: LemonSauce
				},
				{
					id: 'honey',
					slug: 'honey-soy',
					name: m.peri_peri_product_honey_sauce,
					image: HoneySauce
				},
				{
					id: 'medium',
					slug: 'medium',
					name: m.peri_peri_product_medium_sauce,
					image: MediumSauce
				},
				{
					id: 'garlic',
					slug: 'garlic',
					name: m.peri_peri_product_garlic_sauce,
					image: GarlicSauce
				},
				{ id: 'hot', slug: 'hot', name: m.peri_peri_product_hot_sauce, image: HotSauce },
				{
					id: 'extra-hot',
					slug: 'extra-hot',
					name: m.peri_peri_product_extra_hot_sauce,
					image: ExtraHotSauce
				},
				{
					id: 'extra-extra-hot',
					slug: 'extra-extra-hot',
					name: m.peri_peri_product_extra_extra_hot_sauce,
					image: ExtraExtraHotSauce
				}
			]
		},
		perinaise: {
			title: m.peri_peri_perinaise_title,
			description: m.peri_peri_perinaise_description,
			items: [
				{
					id: 'garlic-naise',
					slug: 'garlic-perinaise',
					name: m.peri_peri_product_garlic_naise,
					image: GarlicNaise
				},
				{
					id: 'hot-naise',
					slug: 'hot-perinaise',
					name: m.peri_peri_product_hot_naise,
					image: HotNaise
				}
			]
		},
		bagbake: {
			title: m.peri_peri_bagbake_title,
			description: m.peri_peri_bagbake_description,
			items: [
				{
					id: 'lemon-bagbake',
					slug: 'lemon-herb-bagbake',
					name: m.peri_peri_product_lemon_bagbake,
					image: LemonBagBake
				},
				{
					id: 'garlic-bagbake',
					slug: 'garlic-bagbake',
					name: m.peri_peri_product_garlic_bagbake,
					image: GarlicBagBake
				},
				{
					id: 'hot-bagbake',
					slug: 'hot-bagbake',
					name: m.peri_peri_product_hot_bagbake,
					image: HotBagBake
				}
			]
		}
	};

	const currentProducts = $derived(products[activeTab]);

	let { data } = $props();

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<div class="min-h-screen">
	<!-- Hero Section -->
	<section class="relative aspect-video overflow-hidden md:aspect-[2.8/1]">
		<!-- Background Image -->
		<div class="absolute inset-0">
			<img class="h-full w-full object-cover" src={HeroBg} alt="PERi-PERi sauces background" />
		</div>

		<!-- Dark Overlay -->
		<div class="absolute inset-0 bg-black/60"></div>

		<!-- Content Overlay -->
		<div class="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
			<h1
				class="-rotate-3 font-brand text-[clamp(41px,5.5vw,104px)] leading-none text-white drop-shadow-lg"
			>
				{m.peri_peri_hero_title()}
			</h1>
			<p class="mt-4 max-w-2xl text-lg text-white drop-shadow-md md:text-xl lg:text-2xl">
				{m.peri_peri_hero_description()}
			</p>
		</div>
	</section>

	<!-- Tab Navigation -->
	<section class="hidden bg-white py-4 md:block">
		<div class="container px-4 md:px-10">
			<div class="flex justify-center gap-2 overflow-x-auto md:gap-4">
				{#each tabs as tab (tab.id)}
					<button
						onclick={() => (activeTab = tab.id)}
						class="cursor-pointer rounded-full px-4 py-2 text-lg whitespace-nowrap transition-colors md:px-5 md:py-3 md:text-base
							{activeTab === tab.id ? 'bg-primary font-bold text-white' : 'bg-grey-200 text-primary-black-800'}"
					>
						{tab.label()}
					</button>
				{/each}
			</div>
		</div>
	</section>

	<!-- Products Section - Desktop -->
	<section
		class="relative hidden overflow-hidden bg-background pt-20 pb-8 md:block md:pt-28 md:pb-12"
	>
		<!-- Background Vector -->
		<div class="absolute top-0 left-0 w-full -translate-y-1/2">
			<img src={BackgroundVector} alt="" class="w-full" />
		</div>

		<div class="relative z-10 container px-4 md:px-10">
			<!-- Section Header -->
			<div class="mb-8">
				<h2 class="mb-2 text-2xl font-bold text-primary-black-700 md:text-3xl lg:text-4xl">
					{currentProducts.title()}
				</h2>
				<p class="max-w-3xl text-base text-primary-black-500 md:text-lg">
					{currentProducts.description()}
				</p>
			</div>

			<!-- Products Grid -->
			<div class="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
				{#each currentProducts.items as product (product.id)}
					{@const productData = getProductBySlug(product.slug)}
					<!-- Product Card -->
					<div class="flex flex-col rounded-4xl bg-product-bg p-4">
						<!-- Clickable Product Link -->
						<a href="/peri-peri/{product.slug}" class="group block">
							<!-- Product Image -->
							<div
								class="mb-3 flex aspect-square items-center justify-center overflow-hidden rounded-[10px] md:rounded-3xl"
							>
								<img
									src={product.image}
									alt={product.name()}
									class="h-full w-full object-contain transition-transform group-hover:scale-105"
								/>
							</div>

							<!-- Product Name -->
							<h3
								class="mb-2 text-sm font-semibold transition-colors group-hover:text-primary md:text-base"
							>
								{product.name()}
							</h3>
						</a>

						<!-- Get in-store Button & Store Icons -->
						<div class="mt-auto flex items-center gap-2">
							{#if productData?.shopeeLink}
								<a
									href={productData.shopeeLink}
									target="_blank"
									rel="noopener noreferrer"
									class="flex h-10 w-10 items-center justify-center rounded-full bg-[#E55534] transition-opacity"
								>
									<img src={ShopeeIcon} alt={m.peri_peri_shopee()} class="h-8 w-8" />
								</a>
							{/if}
							{#if productData?.lazadaLink}
								<a
									href={productData.lazadaLink}
									target="_blank"
									rel="noopener noreferrer"
									class="flex h-10 w-10 items-center justify-center rounded-full bg-[#0F156D] transition-opacity"
								>
									<img src={LazadaIcon} alt={m.peri_peri_lazada()} class="h-8 w-8" />
								</a>
							{/if}
							<a
								href="/restaurants"
								class="inline-flex items-center gap-2 rounded-full border-2 border-black bg-white px-3 py-2 transition-colors"
							>
								<img src={NandosIcon} alt={m.peri_peri_nandos()} class="h-6 w-6" />
								<span class="text-xs font-bold md:text-sm">{m.peri_peri_get_instore()}</span>
							</a>
						</div>
					</div>
				{/each}
			</div>
		</div>
	</section>

	<!-- Mobile Products Section with Sidebar -->
	<section class="flex md:hidden">
		<!-- Sidebar Navigation -->
		<div class="w-28 shrink-0 bg-white">
			{#each tabs as tab (tab.id)}
				<button
					onclick={() => (activeTab = tab.id)}
					class="w-full cursor-pointer px-2 py-2.5 text-center text-sm transition-colors
						{activeTab === tab.id ? 'bg-primary font-bold text-white' : 'text-primary-black-600'}"
				>
					{tab.label()}
				</button>
			{/each}
		</div>

		<!-- Products Content -->
		<div class="relative flex-1 overflow-hidden bg-background p-4">
			<!-- Background Vector -->
			<div class="absolute top-0 left-0 w-full -translate-y-1/2">
				<img src={BackgroundVector} alt="" class="w-full" />
			</div>

			<div class="relative z-10">
				<!-- Section Header -->
				<div class="mb-4">
					<h2 class="mb-1 text-xl font-bold text-black">
						{currentProducts.title()}
					</h2>
					<p class="text-xs text-primary-black-800">
						{currentProducts.description()}
					</p>
				</div>

				<!-- Products Grid - 2 columns for mobile -->
				<div class="grid grid-cols-2 gap-3">
					{#each currentProducts.items as product (product.id)}
						{@const productData = getProductBySlug(product.slug)}
						<!-- Product Card -->
						<div class="flex flex-col rounded-2xl bg-product-bg p-2">
							<!-- Product Image -->
							<a
								href="/peri-peri/{product.slug}"
								class="mb-2 flex aspect-square items-center justify-center overflow-hidden
								rounded-[10px] md:rounded-3xl"
							>
								<img
									src={product.image}
									alt={product.name()}
									class="h-full w-full object-contain"
								/>
							</a>

							<!-- Product Name -->
							<h3 class="mb-2 text-xs font-bold text-primary-black-700">
								{product.name()}
							</h3>

							<!-- Store Icons & Get in-store -->
							<div class="mt-auto flex flex-col gap-2">
								<!-- Shopee & Lazada Row -->
								<div class="grid grid-cols-2 gap-2 md:flex md:items-center">
									{#if productData?.shopeeLink}
										<a
											href={productData.shopeeLink}
											target="_blank"
											rel="noopener noreferrer"
											class="h-8 rounded-full bg-[#E55534] transition-opacity"
										>
											<img src={ShopeeMobileIcon} alt="Shopee" class="h-full w-full" />
										</a>
									{/if}
									{#if productData?.lazadaLink}
										<a
											href={productData.lazadaLink}
											target="_blank"
											rel="noopener noreferrer"
											class="h-8 rounded-full bg-[#0F156D] transition-opacity"
										>
											<img src={LazadaMobileIcon} alt="Lazada" class="h-full w-full" />
										</a>
									{/if}
								</div>
								<!-- Get in-store Row -->
								<a
									href="/restaurants"
									class="inline-flex items-center justify-center gap-1.5 rounded-full border-2 border-black bg-white px-1 py-2 transition-colors"
								>
									<img src={NandosIcon} alt="Nando's" class="h-5 w-3" />
									<span class="text-[0.625rem] font-bold">Get in-store</span>
								</a>
							</div>
						</div>
					{/each}
				</div>
			</div>
		</div>
	</section>

	{#if data.periPeriDiscountSettings?.isOn}
		<!-- Promo Banner - Desktop -->
		<section class="relative hidden w-full md:block">
			<!-- Background Image - determines height -->
			<img src={PromoBannerBg} alt="Members get 20% Off" class="block h-auto w-full" />

			<!-- Content - positioned in the right half -->
			<div class="absolute inset-0 grid grid-cols-2">
				<!-- Left half - empty (image content is here) -->
				<div></div>
				<!-- Right half - text content -->
				<div class="flex flex-col items-start justify-center gap-6 px-20 py-10">
					<p class="max-w-sm text-[clamp(18px,1.25vw,24px)] text-primary-black-800">
						{m.peri_peri_promo_description()}
					</p>
					<a
						href="/rewards"
						class="group inline-flex items-center gap-6 rounded-full bg-primary-black-800 px-6 py-3 text-base font-bold whitespace-nowrap text-white md:text-lg lg:text-2xl"
					>
						<span class="group-hover:underline">{m.peri_peri_promo_cta()}</span>
						<img src={PlayIcon} alt="" class="h-[13.33px] w-[6.67px]" />
					</a>
				</div>
			</div>
		</section>

		<!-- Promo Banner - Mobile -->
		<section class="relative overflow-hidden bg-orange-200 md:hidden">
			<!-- Promo Image (includes Book Icon, Badge, Discount) -->
			<div class="flex w-full justify-center">
				<img src={MobilePromoBannerBg} alt="Members get 20% Off" class="h-auto w-full max-w-md" />
			</div>

			<!-- Text Content -->
			<div class="flex flex-col items-center gap-6 p-6 text-center">
				<p class="max-w-xs text-lg text-primary-black-800">
					{m.peri_peri_promo_description()}
				</p>
				<a
					href="/rewards"
					class="group inline-flex items-center gap-3 rounded-full bg-primary-black-700 px-5 py-2 text-base font-bold text-white transition-colors hover:bg-primary-black-600 md:gap-6 md:px-6 md:py-3 md:text-lg lg:text-2xl"
				>
					<span class="group-hover:underline">{m.peri_peri_promo_cta()}</span>
					<img src={PlayIcon} alt="" class="h-[13.33px] w-[6.67px]" />
				</a>
			</div>
		</section>
	{/if}

	<!-- Recipes Section -->
	<section class="grid grid-cols-1 md:grid-cols-2">
		<!-- Left Side - Black background -->
		<div
			class="relative flex flex-col items-center justify-center overflow-hidden bg-black px-6 py-12 pb-20 text-center sm:pb-40 md:px-10 md:py-16"
		>
			<h2
				class="mb-4 max-w-2xl -rotate-2 font-brand text-[clamp(46px,3.5vw,80px)] leading-tight text-white"
			>
				{m.peri_peri_recipes_title()}
			</h2>
			<p class="mb-6 max-w-2xl text-lg text-white md:text-2xl">
				{m.peri_peri_recipes_description()}
			</p>
			<a
				href="/recipes"
				class="group inline-flex items-center gap-3 rounded-full bg-white px-5 py-2 text-base font-bold transition-colors md:gap-6 md:px-6 md:py-3 md:text-lg lg:text-2xl"
			>
				<span class="group-hover:underline">{m.peri_peri_recipes_cta()}</span>
				<img src={PlayBlackIcon} alt="" class="h-[13.33px] w-[6.67px]" />
			</a>
			<!-- Mobile Vector -->
			<div class="absolute bottom-0 left-0 w-full invert md:hidden">
				<img src={PeriVector} alt="" class="w-full" />
			</div>
		</div>

		<!-- Right Side - Love image (hidden on mobile) -->
		<div class="relative hidden overflow-hidden md:block">
			<img src={LoveImage} alt="PERi-PERi inspired recipes" class="h-full w-full object-cover" />
			<!-- Background Vector -->
			<div class="absolute bottom-0 left-0 w-full">
				<img src={PeriVector} alt="" class="w-full" />
			</div>
		</div>
	</section>
</div>
