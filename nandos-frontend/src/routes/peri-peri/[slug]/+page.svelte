<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import type { PeriPeriProduct } from '$lib/data/peri-peri-products';

	// Icons - Desktop Buttons
	import ShopeeButton from '$lib/assets/icons/peri-peri/shopee-button.svg';
	import LazadaButton from '$lib/assets/icons/peri-peri/lazada-button.svg';
	import StoreButton from '$lib/assets/icons/peri-peri/store-button.svg';
	// Icons - Mobile Buttons
	import ShopeeButtonMobile from '$lib/assets/icons/peri-peri/shopee-button-mobile.svg';
	import LazadaButtonMobile from '$lib/assets/icons/peri-peri/lazada-button-mobile.svg';
	import StoreButtonMobile from '$lib/assets/icons/peri-peri/store-button-mobile.svg';
	import PlayIcon from '$lib/assets/icons/common/play.svg';
	import PlayBlackIcon from '$lib/assets/icons/common/play-black.svg';

	// Badge Icons
	import GlutenIcon from '$lib/assets/icons/peri-peri/products/gluten.svg';
	import KosherIcon from '$lib/assets/icons/peri-peri/products/kosher.svg';
	import MsgIcon from '$lib/assets/icons/peri-peri/products/msg.svg';
	import VegetableIcon from '$lib/assets/icons/peri-peri/products/vegetable.svg';
	import PreservativesIcon from '$lib/assets/icons/peri-peri/products/artificial-preservatives.svg';
	import ColoursIcon from '$lib/assets/icons/peri-peri/products/artificial-colors.svg';
	import FlavoursIcon from '$lib/assets/icons/peri-peri/products/artificial-flavours.svg';
	import EggsIcon from '$lib/assets/icons/peri-peri/products/eggs.svg';
	import HalalIcon from '$lib/assets/images/halal.svg';

	// Images
	import SauceImage from '$lib/assets/images/peri-peri/sauce.png';
	import ExtraMildOmeter from '$lib/assets/images/peri-peri/ometer/Extra Mild.svg';
	import MildOmeter from '$lib/assets/images/peri-peri/ometer/Mild.svg';
	import MediumOmeter from '$lib/assets/images/peri-peri/ometer/Medium.svg';
	import HotOmeter from '$lib/assets/images/peri-peri/ometer/Hot.svg';
	import ExtraHotOmeter from '$lib/assets/images/peri-peri/ometer/Extra Hot.svg';
	import PeriVector from '$lib/assets/images/peri-peri/peri-vector.svg';
	import MobilePeriVector from '$lib/assets/images/peri-peri/mobile-peri-vector.svg';
	import WhereToBuyBg from '$lib/assets/images/peri-peri/where-to-buy-bg.png';
	import WhereToBuyBgMobile from '$lib/assets/images/peri-peri/mobile-where-to-buy-bg.png';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store.js';
	import { FabState } from '$lib/types/enum.js';

	// Get data from page load
	let { data } = $props();
	const product: PeriPeriProduct = data.product;

	// Helper to get translated text by key
	const getTranslation = (key: string, fallback: string): string => {
		const fn = (m as unknown as Record<string, () => string>)[key];
		return typeof fn === 'function' ? fn() : fallback;
	};

	// Spice level labels
	const spiceLevels = [
		{ level: 1, label: 'Extra Mild' },
		{ level: 2, label: 'Mild' },
		{ level: 3, label: 'Medium' },
		{ level: 4, label: 'Hot' },
		{ level: 5, label: 'Extra Hot' }
	];

	const currentSpiceLabel =
		spiceLevels.find((s) => s.level === product.spiceLevel)?.label || 'Mild';

	// Category labels for badge
	const categoryLabels: Record<string, string> = {
		sauces: 'PERi-PERi Sauce',
		perinaise: 'PERinaise',
		bagbake: 'Bag & Bake'
	};

	const categoryLabel = categoryLabels[product.category] || 'PERi-PERi';

	// Get ometer image based on spice level
	const getOmeterImage = (level: number): string => {
		if (level <= 1) return ExtraMildOmeter;
		if (level === 2) return MildOmeter;
		if (level === 3) return MediumOmeter;
		if (level === 4) return HotOmeter;
		return ExtraHotOmeter;
	};

	const ometerImage = getOmeterImage(product.spiceLevel);

	// Badge icon mapping
	const badgeIcons: Record<string, { icon: string; labelKey: string }> = {
		gluten_free: { icon: GlutenIcon, labelKey: 'peri_peri_badge_gluten_free' },
		kosher: { icon: KosherIcon, labelKey: 'peri_peri_badge_kosher' },
		no_msg: { icon: MsgIcon, labelKey: 'peri_peri_badge_no_msg' },
		vegetarian: { icon: VegetableIcon, labelKey: 'peri_peri_badge_vegetarian' },
		no_preservatives: { icon: PreservativesIcon, labelKey: 'peri_peri_badge_no_preservatives' },
		no_colours: { icon: ColoursIcon, labelKey: 'peri_peri_badge_no_colours' },
		no_flavours: { icon: FlavoursIcon, labelKey: 'peri_peri_badge_no_flavours' },
		halal: { icon: HalalIcon, labelKey: 'peri_peri_badge_halal' },
		free_range_eggs: { icon: EggsIcon, labelKey: 'peri_peri_badge_free_range_eggs' }
	};

	// Check if product has nutritional info
	const hasNutritionalInfo = product.nutritionalInfo && product.nutritionalInfo.energyPerServing;

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<div class="min-h-screen">
	<!-- Hero Section -->
	<section class="hero-clip relative overflow-hidden">
		<div class="relative aspect-[1/1.1] md:aspect-[2/1] lg:aspect-[2.6/1]">
			<!-- Background Image - Mobile -->
			<div class="absolute inset-0 md:hidden">
				<img
					src={product.heroImageMobile}
					alt=""
					class="h-full w-full object-cover object-center"
				/>
			</div>
			<!-- Background Image - Desktop -->
			<div class="absolute inset-0 hidden md:block">
				<img
					src={product.heroImageDesktop}
					alt=""
					class="h-full w-full object-cover object-center"
				/>
			</div>

			<!-- Breadcrumb - Top Left (Desktop only) -->
			<nav class="absolute top-10 left-16 z-20 hidden items-center gap-2 text-sm md:flex">
				<a
					href="/peri-peri"
					class="text-white/80 transition-colors hover:text-white hover:underline"
				>
					{m.peri_peri_home()}
				</a>
				<span class="text-white/60">/</span>
				<span class="font-semibold text-white">
					{getTranslation(product.nameKey, product.nameKey)}
					{categoryLabel}
				</span>
			</nav>

			<!-- Mobile Breadcrumb -->
			<nav class="absolute top-4 left-4 z-20 flex items-center gap-1 text-xs md:hidden">
				<a href="/peri-peri" class="text-white/80 transition-colors hover:text-white">
					{m.peri_peri_home()}
				</a>
				<span class="text-white/60">/</span>
				<span class="max-w-[200px] truncate font-semibold text-white">
					{getTranslation(product.nameKey, product.nameKey)}
				</span>
			</nav>

			<!-- Content - Centered -->
			<div
				class="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-center md:px-10"
			>
				<!-- Product Title -->
				<h1
					class="mb-2 -rotate-3 font-brand text-[clamp(48px,5.5vw,112px)] leading-tight text-white md:mb-0"
				>
					{getTranslation(product.shortNameKey, product.shortNameKey)}
				</h1>

				<!-- Category Badge -->
				<div
					class="mb-2 inline-block rounded-lg bg-primary px-3 py-1 text-[clamp(18px,1.5vw,24px)] font-bold text-white md:mb-4 md:px-4"
				>
					{categoryLabel}
				</div>

				<!-- Product Description -->
				<p class="max-w-2xl text-white md:text-lg">
					{getTranslation(product.descriptionKey, '')}
				</p>
			</div>
		</div>
	</section>

	<!-- Content wrapper - shifted up to overlap hero -->
	<div class="-mt-[6%]">
		<!-- How to Use Section - Mobile -->
		<section class="how-to-use-clip-mobile relative md:hidden">
			<div
				class="relative flex aspect-641/705 flex-col items-center justify-center bg-black px-4 py-6 pb-20 text-center"
			>
				<h2 class="section-title mb-2 font-brand leading-[90%] text-white">
					{m.peri_peri_detail_how_to_use()}
				</h2>
				<p class="section-text mb-4 text-white/80">
					{getTranslation(product.usageKey, '')}
				</p>
				<div>
					<a
						href="/recipes"
						class="group inline-flex items-center gap-3 rounded-full bg-white px-5 py-2 text-base font-bold transition-colors hover:bg-grey-200"
					>
						<span class="group-hover:underline">{m.peri_peri_recipes_cta()}</span>
						<img src={PlayBlackIcon} alt="" class="h-[13.33px] w-[6.67px]" />
					</a>
				</div>
				<!-- Decorative Vector -->
				<img src={MobilePeriVector} alt="" class="absolute right-0 bottom-0 left-0 w-full" />
			</div>
		</section>

		<!-- Spice Level Section - Mobile -->
		<section class="-mt-px md:hidden">
			<!-- How Spicy Text -->
			<div class="flex flex-col items-center justify-center bg-black px-4 py-6 text-center">
				<h3 class="section-title mb-2 font-brand leading-[90%] text-white">
					{m.peri_peri_detail_how_spicy()}
				</h3>
				<p class="section-text text-white">
					{getTranslation(product.spiceDescriptionKey, '')}
				</p>
			</div>
			<!-- Ometer Image -->
			<img
				src={ometerImage}
				alt={currentSpiceLabel}
				class="aspect-square w-full bg-orange-100 object-contain"
			/>
		</section>

		<!-- How to Use Section - Desktop -->
		<section class="how-to-use-clip relative hidden md:block">
			<div class="grid aspect-1440/560 grid-cols-2">
				<!-- Sauce Image -->
				<img src={SauceImage} alt="" class="order-2 h-full w-full object-cover" />

				<!-- Content - Black Background -->
				<div
					class="order-1 flex flex-col items-center justify-center bg-black px-16 py-16 text-center"
				>
					<h2 class="section-title mb-4 font-brand leading-[90%] text-white">
						{m.peri_peri_detail_how_to_use()}
					</h2>
					<p class="section-text mb-6 text-white/80">
						{getTranslation(product.usageKey, '')}
					</p>
					<div>
						<a
							href="/recipes"
							class="group inline-flex items-center gap-3 rounded-full bg-white px-5 py-2 text-base font-bold transition-colors hover:bg-grey-200 md:gap-6 md:px-6 md:py-3 md:text-lg lg:text-2xl"
						>
							<span class="group-hover:underline">{m.peri_peri_recipes_cta()}</span>
							<img src={PlayBlackIcon} alt="" class="h-[13.33px] w-[6.67px]" />
						</a>
					</div>
				</div>
			</div>
		</section>

		<!-- Spice Level Section - Desktop -->
		<section class="hidden md:block">
			<div class="grid grid-cols-2">
				<!-- Ometer Image -->
				<img
					src={ometerImage}
					alt={currentSpiceLabel}
					class="h-full w-full bg-orange-100 object-cover"
				/>

				<!-- How Spicy Text -->
				<div
					class="relative flex min-h-[400px] flex-col items-center justify-center bg-black px-16 py-16 text-center"
				>
					<h3 class="section-title mb-4 font-brand leading-[90%] text-white">
						{m.peri_peri_detail_how_spicy()}
					</h3>
					<p class="section-text text-white">
						{getTranslation(product.spiceDescriptionKey, '')}
					</p>
					<!-- Decorative Vector -->
					<img src={PeriVector} alt="" class="absolute right-0 bottom-0 left-0 w-full invert" />
				</div>
			</div>
		</section>

		<!-- Product Info Section -->
		{#if product.badges && product.badges.length > 0}
			<section class="bg-background px-4 pt-10 pb-16 md:px-20 md:pt-20 md:pb-30">
				<div class="container mx-auto flex w-full flex-col gap-8 md:gap-16">
					<!-- Good to Know Section -->
					<div>
						<h2 class="info-title mb-4 md:mb-6">
							{m.peri_peri_detail_good_to_know()}
						</h2>
						<div class="grid grid-cols-1 gap-1 md:grid-cols-3 md:gap-6">
							{#each product.badges as badge}
								{#if badgeIcons[badge]}
									<div class="flex items-center gap-2 md:gap-3">
										<img src={badgeIcons[badge].icon} alt="" class="h-8 w-8 md:h-12 md:w-12" />
										<span class="text-lg text-black md:text-2xl">
											{getTranslation(badgeIcons[badge].labelKey, badge)}
										</span>
									</div>
								{/if}
							{/each}
						</div>
					</div>

					<!-- Nutritional Info Section -->
					{#if hasNutritionalInfo}
						<div>
							<h2 class="info-title mb-4 md:mb-6">
								{m.peri_peri_detail_nutritional_info()}
							</h2>
							<div
								class="overflow-hidden overflow-x-auto rounded-2xl border border-primary-black-100 md:rounded-3xl"
							>
								<table class="w-full text-base md:text-2xl">
									<thead>
										<tr class="border-b border-primary-black-100 bg-product-bg">
											<th
												class="border-r border-primary-black-100 px-2 py-2 text-left font-bold text-black md:px-4 md:py-3"
											></th>
											<th
												class="border-r border-primary-black-100 px-2 py-2 text-left font-bold text-black md:px-4 md:py-3"
											>
												{m.peri_peri_detail_per_serving()}
											</th>
											<th class="px-2 py-2 text-left font-bold text-black md:px-4 md:py-3">
												{m.peri_peri_detail_per_100g()}
											</th>
										</tr>
									</thead>
									<tbody class="bg-white">
										<tr class="border-b border-primary-black-100">
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{m.peri_peri_detail_energy()}</td
											>
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.energyPerServing}</td
											>
											<td class="px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.energyPer100g}</td
											>
										</tr>
										<tr class="border-b border-primary-black-100">
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{m.peri_peri_detail_fat_total()}</td
											>
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.fatTotalPerServing}</td
											>
											<td class="px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.fatTotalPer100g}</td
											>
										</tr>
										<tr class="border-b border-primary-black-100">
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{m.peri_peri_detail_carbohydrate()}</td
											>
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.carbohydratePerServing}</td
											>
											<td class="px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.carbohydratePer100g}</td
											>
										</tr>
										<tr class="border-b border-primary-black-100">
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{m.peri_peri_detail_fat_saturated()}</td
											>
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.fatSaturatedPerServing}</td
											>
											<td class="px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.fatSaturatedPer100g}</td
											>
										</tr>
										<tr class="border-b border-primary-black-100">
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{m.peri_peri_detail_sugar()}</td
											>
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.sugarPerServing}</td
											>
											<td class="px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.sugarPer100g}</td
											>
										</tr>
										<tr class="border-b border-primary-black-100">
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{m.peri_peri_detail_protein()}</td
											>
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.proteinPerServing}</td
											>
											<td class="px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.proteinPer100g}</td
											>
										</tr>
										<tr>
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{m.peri_peri_detail_sodium()}</td
											>
											<td class="border-r border-primary-black-100 px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.sodiumPerServing}</td
											>
											<td class="px-2 py-2 md:px-4 md:py-3"
												>{product.nutritionalInfo.sodiumPer100g}</td
											>
										</tr>
									</tbody>
								</table>
							</div>
						</div>
					{/if}

					<!-- Ingredients Section -->
					{#if product.ingredients}
						<div>
							<h2 class="info-title mb-2 md:mb-4">
								{m.peri_peri_detail_ingredients()}
							</h2>
							<p class="text-lg leading-relaxed md:text-2xl">
								{product.ingredients}
							</p>
						</div>
					{/if}

					<!-- Package Format Section -->
					{#if product.packageFormat}
						<div>
							<h2 class="info-title mb-2 md:mb-4">
								{m.peri_peri_detail_package_format()}
							</h2>
							<p class="text-lg md:text-2xl">
								{product.packageFormat}
							</p>
						</div>
					{/if}

					<!-- Servings Section -->
					{#if product.servingsPerBottle || product.servingSize}
						<div class="flex flex-col gap-6 md:grid md:grid-cols-2 md:gap-8">
							{#if product.servingsPerBottle}
								<div>
									<h2 class="info-title mb-2 md:mb-4">
										{m.peri_peri_detail_servings_per_bottle()}
									</h2>
									<p class="text-lg md:text-2xl">
										{product.servingsPerBottle}
									</p>
								</div>
							{/if}
							{#if product.servingSize}
								<div>
									<h2 class="info-title mb-2 md:mb-4">
										{m.peri_peri_detail_serving_size()}
									</h2>
									<p class="text-lg md:text-2xl">
										{product.servingSize}
									</p>
								</div>
							{/if}
						</div>
					{/if}

					<!-- Other Stuff Section -->
					{#if product.storageInfo}
						<div>
							<h2 class="info-title mb-2 md:mb-4">
								{m.peri_peri_detail_other_stuff()}
							</h2>
							<p class="text-lg leading-relaxed md:text-2xl">
								{product.storageInfo}
							</p>
						</div>
					{/if}
				</div>
			</section>
		{/if}

		<!-- Where to Buy Section -->
		<section class="where-to-buy-clip relative overflow-hidden">
			<div class="relative py-12 md:aspect-[2.6/1] md:py-0">
				<!-- Background Image - Mobile -->
				<div class="absolute inset-0 md:hidden">
					<img src={WhereToBuyBgMobile} alt="" class="h-full w-full object-cover" />
				</div>
				<!-- Background Image - Desktop -->
				<div class="absolute inset-0 hidden md:block">
					<img src={WhereToBuyBg} alt="" class="h-full w-full object-cover" />
				</div>

				<!-- Content - Centered -->
				<div
					class="relative z-10 flex flex-col items-center justify-center px-4 md:absolute md:inset-0"
				>
					<h2 class="mb-2 -rotate-2 text-center font-brand text-4xl text-white md:mb-4 md:text-7xl">
						{m.peri_peri_detail_where_to_buy()}
					</h2>

					<!-- Description -->
					<p class="mb-6 max-w-2xl text-center text-sm text-white md:mb-8 md:text-lg">
						{m.peri_peri_detail_where_to_buy_description()}
					</p>

					<!-- Store Links -->
					<div
						class="flex w-full flex-col flex-wrap items-center justify-center gap-3 md:w-auto md:flex-row md:gap-6"
					>
						<!-- Shopee -->
						{#if product.shopeeLink}
							<a
								href={product.shopeeLink}
								target="_blank"
								rel="noopener noreferrer"
								class="transition-opacity hover:opacity-90"
							>
								<img
									src={ShopeeButtonMobile}
									alt={m.peri_peri_shopee()}
									class="h-12 w-auto md:hidden"
								/>
								<img
									src={ShopeeButton}
									alt={m.peri_peri_shopee()}
									class="hidden h-12 w-auto md:block"
								/>
							</a>
						{/if}

						<!-- Lazada -->
						{#if product.lazadaLink}
							<a
								href={product.lazadaLink}
								target="_blank"
								rel="noopener noreferrer"
								class="transition-opacity hover:opacity-90"
							>
								<img
									src={LazadaButtonMobile}
									alt={m.peri_peri_lazada()}
									class="h-12 w-auto md:hidden"
								/>
								<img
									src={LazadaButton}
									alt={m.peri_peri_lazada()}
									class="hidden h-12 w-auto md:block"
								/>
							</a>
						{/if}

						<!-- Nando's In-store -->
						<a href="/restaurants" class="transition-opacity hover:opacity-90">
							<img
								src={StoreButtonMobile}
								alt={m.peri_peri_get_instore()}
								class="h-12 w-auto md:hidden"
							/>
							<img
								src={StoreButton}
								alt={m.peri_peri_get_instore()}
								class="hidden h-12 w-auto md:block"
							/>
						</a>
					</div>
				</div>
			</div>
		</section>
	</div>
</div>

<style>
	/* Mobile styles (default) */
	.hero-clip {
		clip-path: none;
	}

	.how-to-use-clip-mobile {
		clip-path: polygon(0 5%, 100% 0, 100% 100%, 0 100%);
	}

	.section-title {
		font-size: clamp(40px, 6vw, 140px);
		transform: rotate(-3deg);
	}

	.section-text {
		font-size: clamp(18px, 2vw, 40px);
		line-height: 140%;
	}

	.info-title {
		font-size: 1.5rem;
		font-weight: 700;
		color: black;
	}

	.where-to-buy-clip {
		clip-path: polygon(0 10%, 100% 0, 100% 100%, 0 100%);
	}

	/* Desktop styles (md: 768px+) */
	@media (min-width: 768px) {
		.hero-clip {
			clip-path: polygon(0 0, 100% 0, 100% 90%, 0 100%);
		}

		.how-to-use-clip {
			clip-path: polygon(0 7%, 100% 0, 100% 100%, 0 100%);
		}

		.info-title {
			font-size: 2rem;
		}
	}
</style>
