<script lang="ts">
	// Translations
	import * as m from '$lib/paraglide/messages';

	// Recipe data
	import { getRecipesByCategory, type RecipeCategory } from '$lib/data/recipes';

	// Images
	import HeroBg from '$lib/assets/images/recipes/hero-bg.jpg';

	// Icons
	import PlayIcon from '$lib/assets/icons/common/play.svg';
	import ArrowRightBlack from '$lib/assets/icons/common/arrow-right-black.svg';
	import TimeIcon from '$lib/assets/icons/recipes/time.svg';
	import ServeIcon from '$lib/assets/icons/recipes/serve.svg';

	// Background
	import BackgroundVector from '$lib/assets/images/background-vector.svg';

	// PERi-PERi @ Home images
	import PeriVector from '$lib/assets/images/peri-peri/peri-vector.svg';
	import MobilePeriVector from '$lib/assets/images/peri-peri/mobile-peri-vector.svg';
	import CiliImage from '$lib/assets/images/recipes/cili.png';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store';
	import { FabState } from '$lib/types/enum';

	// Tab state
	let activeTab = $state<RecipeCategory>('health-kick');

	const tabs: { id: RecipeCategory; label: () => string; description: () => string }[] = [
		{
			id: 'health-kick',
			label: m['recipes_page.tab_health_kick'],
			description: m['recipes_page.category_desc_health_kick']
		},
		{
			id: 'meal-prep',
			label: m['recipes_page.tab_meal_prep'],
			description: m['recipes_page.category_desc_meal_prep']
		},
		{
			id: 'quickies',
			label: m['recipes_page.tab_quickies'],
			description: m['recipes_page.category_desc_quickies']
		},
		{
			id: 'snack-attack',
			label: m['recipes_page.tab_snack_attack'],
			description: m['recipes_page.category_desc_snack_attack']
		},
		{
			id: 'crowd-pleasers',
			label: m['recipes_page.tab_crowd_pleasers'],
			description: m['recipes_page.category_desc_crowd_pleasers']
		},
		{
			id: 'perinaise',
			label: m['recipes_page.tab_perinaise'],
			description: m['recipes_page.category_desc_perinaise']
		}
	];

	const currentRecipes = $derived(getRecipesByCategory(activeTab));
	const currentTab = $derived(tabs.find((t) => t.id === activeTab));

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<div class="min-h-screen">
	<!-- Hero Section -->
	<section class="relative aspect-video overflow-hidden md:aspect-[2.8/1]">
		<!-- Background Image -->
		<div class="absolute inset-0">
			<img class="h-full w-full object-cover" src={HeroBg} alt="Recipes background" />
		</div>

		<!-- Dark Overlay -->
		<div class="absolute inset-0 bg-black/50"></div>

		<!-- Content Overlay -->
		<div
			class="relative z-10 flex h-full flex-col items-center justify-center px-6 pb-10 text-center"
		>
			<h1
				class="-rotate-3 font-brand text-[clamp(40px,6.5vw,124px)] leading-none text-white drop-shadow-lg"
			>
				{m['recipes_page.hero_title']()}
			</h1>
			<p class="mt-4 max-w-2xl text-[18px] text-white drop-shadow-md md:max-w-3xl md:text-[24px]">
				{m['recipes_page.hero_description']()}
			</p>
		</div>
	</section>

	<!-- Tab Navigation - Desktop -->
	<section class="hidden bg-white py-4 md:block">
		<div class="container overflow-x-auto px-4 md:px-10">
			<div class="mx-auto flex w-fit gap-4">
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

	<!-- Recipes Section - Desktop -->
	<section class="relative hidden overflow-hidden bg-background pt-30 pb-20 md:block">
		<!-- Background Vector -->
		<div class="absolute top-0 left-0 w-full -translate-y-1/2">
			<img src={BackgroundVector} alt="" class="w-full" />
		</div>

		<div class="relative z-10 container px-20">
			<!-- Section Header -->
			<div class="mb-10">
				<h2 class="mb-6 text-2xl font-bold text-black md:text-[48px]">
					{currentTab?.label()}
				</h2>
				<p class="max-w-3xl text-sm text-black md:text-2xl">
					{currentTab?.description()}
				</p>
			</div>

			<!-- Recipes Grid -->
			<div class="grid grid-cols-1 gap-6 lg:grid-cols-2">
				{#each currentRecipes as recipe (recipe.id)}
					<!-- Recipe Card - Horizontal Layout -->
					<a
						href="/recipes/{recipe.slug}"
						class="group flex cursor-pointer overflow-hidden rounded-4xl bg-white transition-shadow"
					>
						<!-- Recipe Image -->
						<div class="recipe-preview-clip-path relative h-full w-1/2">
							<div class="absolute inset-0 hidden bg-black/40 group-hover:block"></div>
							<img
								src={recipe.coverImageThumbnail}
								alt={recipe.titleHand()}
								class="h-full w-full object-cover transition-transform"
							/>
						</div>

						<!-- Recipe Content -->
						<div class="flex min-w-0 flex-1 flex-col px-2 py-3 md:p-6">
							<!-- Recipe Title -->
							<h3
								class="mb-2 text-base font-bold text-black group-hover:text-primary md:text-[32px]"
							>
								{#if recipe.titleHighlight() !== '-'}
									{recipe.titleHighlight()}{' '}
								{/if}
								{recipe.titleHand()}
							</h3>

							<!-- Description -->
							<p class="mb-4 line-clamp-2 text-base font-medium text-primary-black-500">
								{recipe.description()}
							</p>

							<!-- Time & Servings -->
							<div
								class="mb-4 flex items-center gap-4 text-base font-medium text-primary-black-300"
							>
								<div class="flex items-center gap-1">
									<img src={TimeIcon} alt="" class="h-4 w-4" />
									<span>{recipe.prepTime !== 'None' ? recipe.prepTime : recipe.cookingTime}</span>
								</div>
								{#if recipe.servingSize}
									<div class="flex items-center gap-1">
										<img src={ServeIcon} alt="" class="h-4 w-4" />
										<span>{recipe.servingSize}</span>
									</div>
								{/if}
							</div>

							<!-- View Recipe Button -->
							<span
								class="inline-flex w-fit items-center gap-2 rounded-full bg-black px-4 py-2 text-sm font-bold text-white transition-colors"
							>
								<span class="group-hover:underline">{m['recipes_page.view_recipe']()}</span>
								<img src={PlayIcon} alt="" class="h-3 w-2" />
							</span>
						</div>
					</a>
				{/each}
			</div>
		</div>
	</section>

	<!-- Mobile Recipes Section with Sidebar -->
	<section class="flex md:hidden">
		<!-- Sidebar Navigation -->
		<div class="w-[clamp(2rem,18vw,6rem)] shrink-0 bg-white pb-4">
			{#each tabs as tab (tab.id)}
				<button
					onclick={() => (activeTab = tab.id)}
					class="w-full cursor-pointer px-3 py-3 text-left text-sm transition-colors
						{activeTab === tab.id ? 'bg-primary font-bold text-white' : 'text-black hover:bg-grey-200'}"
				>
					{tab.label()}
				</button>
			{/each}
		</div>

		<!-- Recipes Content -->
		<div class="relative flex-1 overflow-hidden bg-background p-4">
			<!-- Background Vector -->
			<div class="absolute top-0 left-0 w-full -translate-y-1/2">
				<img src={BackgroundVector} alt="" class="w-full" />
			</div>

			<div class="relative z-10">
				<!-- Section Header -->
				<div class="my-4">
					<h2 class="mb-2 text-2xl font-bold text-black">
						{currentTab?.label()}
					</h2>
					<p class="text-sm text-black">
						{currentTab?.description()}
					</p>
				</div>

				<!-- Recipes Grid - 2 columns for mobile -->
				<div class="flex flex-col gap-4">
					{#each currentRecipes as recipe (recipe.id)}
						<!-- Recipe Card - Horizontal Layout -->
						<a
							href="/recipes/{recipe.slug}"
							class="group flex gap-3 overflow-hidden rounded-[8px] bg-white p-0"
						>
							<!-- Recipe Image -->
							<div
								class="recipe-preview-clip-path relative aspect-square w-1/3 shrink-0 overflow-hidden"
							>
								<div class="absolute inset-0 hidden bg-black/40 group-hover:block"></div>
								<img
									src={recipe.coverImageThumbnail}
									alt={recipe.titleHand()}
									class="h-full w-full object-cover"
								/>
							</div>

							<!-- Recipe Content -->
							<div class="flex min-w-0 flex-1 flex-col px-2 py-3">
								<!-- Recipe Title -->
								<h3
									class="mb-1 text-base font-bold text-primary-black-800 group-hover:text-primary"
								>
									{#if recipe.titleHighlight() !== '-'}
										{recipe.titleHighlight()}{' '}
									{/if}
									{recipe.titleHand()}
								</h3>

								<!-- Time & Servings (match desktop style) -->
								<div class="mb-6 grid grid-cols-2 gap-3 text-[10px] text-primary-black-300">
									<div class="flex items-center gap-1">
										<img src={TimeIcon} alt="" class="h-4 w-4" />
										<span>{recipe.prepTime !== 'None' ? recipe.prepTime : recipe.cookingTime}</span>
									</div>
									{#if recipe.servingSize}
										<div class="flex items-center gap-1">
											<img src={ServeIcon} alt="" class="h-4 w-4" />
											<span>{recipe.servingSize}</span>
										</div>
									{/if}
								</div>

								<!-- View Recipe Button -->
								<span
									class="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-full bg-black px-4 py-2 text-center text-xs font-bold text-white"
								>
									<span class="group-hover:underline">{m['recipes_page.view_recipe']()}</span>
									<img src={PlayIcon} alt="" class="h-3 w-2" />
								</span>
							</div>
						</a>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- PERi-PERi @ Home Section -->
	<section class="grid grid-cols-1 md:grid-cols-2">
		<!-- Left Side - Black background -->
		<div
			class="relative flex flex-col items-center justify-center overflow-hidden bg-black px-6 py-12 pb-20 text-center sm:pb-40 md:px-10 md:py-16"
		>
			<h2
				class="mb-4 max-w-2xl -rotate-2 font-brand text-[clamp(46px,3.5vw,80px)] leading-tight text-white"
			>
				{m['recipes_page.peri_home_title']()}
			</h2>
			<p class="mb-6 max-w-2xl text-base text-white md:text-lg lg:text-2xl">
				{m['recipes_page.peri_home_description']()}
			</p>
			<a
				href="/peri-peri"
				class="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-bold transition-colors md:gap-6 md:text-lg lg:text-2xl"
			>
				<span class="group-hover:underline">{m['recipes_page.peri_home_cta']()}</span>
				<img src={ArrowRightBlack} alt="" class="h-5 w-3" />
			</a>
			<!-- Mobile Vector -->
			<div class="absolute bottom-0 left-0 w-full invert md:hidden">
				<img src={PeriVector} alt="" class="w-full" />
			</div>
		</div>

		<!-- Right Side - Cili image (hidden on mobile) -->
		<div class="relative hidden overflow-hidden md:block">
			<img src={CiliImage} alt="PERi-PERi products" class="h-full w-full object-cover" />
			<!-- Background Vector -->
			<div class="absolute bottom-0 left-0 w-full">
				<img src={PeriVector} alt="" class="w-full" />
			</div>
		</div>
	</section>
</div>

<style>
	.recipe-preview-clip-path {
		clip-path: polygon(0 0, 90% 0, 100% 100%, 0% 100%);
	}

	@media (max-width: 767px) {
		.recipe-preview-clip-path {
			clip-path: polygon(0 0, 95% 0, 100% 100%, 0% 100%);
		}
	}
</style>
