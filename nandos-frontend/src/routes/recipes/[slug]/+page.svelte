<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import type { Recipe } from '$lib/data/recipes';

	// Icons
	import PlayIcon from '$lib/assets/icons/common/play.svg';
	import ArrowRightWhite from '$lib/assets/icons/common/arrow-right-white.svg';
	import TimeIcon from '$lib/assets/icons/common/time.svg';
	import CheckboxChecked from '$lib/assets/icons/common/checkbox-checked.svg';
	import Checkbox from '$lib/assets/icons/common/checkbox.svg';

	// Recipe meta icons
	import PrepTimeIcon from '$lib/assets/icons/recipes/prep-time.svg';
	import CookTimeIcon from '$lib/assets/icons/recipes/cook-time.svg';
	import ServeIcon from '$lib/assets/icons/recipes/serve-orange.svg';
	import DownloadIcon from '$lib/assets/icons/recipes/download.svg';
	import LoveIcon from '$lib/assets/icons/recipes/love.svg';

	// Social media icons
	import FbIcon from '$lib/assets/icons/social-media/fb.svg';
	import IgIcon from '$lib/assets/icons/social-media/ig.svg';
	import TiktokIcon from '$lib/assets/icons/social-media/tiktok.svg';
	import XIcon from '$lib/assets/icons/social-media/x.svg';
	import EmailIcon from '$lib/assets/icons/social-media/email.svg';

	// Logo
	import NandosLogo from '$lib/assets/icons/recipes/nandos.svg';

	// Background & Decorative
	import DecorativeHearts1 from '$lib/assets/images/recipes/decorative-1.png';
	import DecorativeHearts2 from '$lib/assets/images/recipes/decorative-2.png';
	import DecorativeHearts3 from '$lib/assets/images/recipes/decorative-3.png';
	import HealthBg from '$lib/assets/images/recipes/health-bg.png';

	// Icons for related recipes
	import RecipeServeIcon from '$lib/assets/icons/recipes/serve.svg';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store.js';
	import { FabState } from '$lib/types/enum.js';

	// Get data from page load
	let { data } = $props();
	const recipe: Recipe = data.recipe;
	const relatedRecipes: Recipe[] = data.relatedRecipes;
	const primaryCategory: string = data.primaryCategory;

	// Helper function to get the "More" title based on category
	function getMoreTitle(category: string): string {
		switch (category) {
			case 'health-kick':
				return m['recipes_page.more_health_kick']();
			case 'meal-prep':
				return m['recipes_page.more_meal_prep']();
			case 'quickies':
				return m['recipes_page.more_quickies']();
			case 'snack-attack':
				return m['recipes_page.more_snack_attack']();
			case 'crowd-pleasers':
				return m['recipes_page.more_crowd_pleasers']();
			case 'perinaise':
				return m['recipes_page.more_perinaise']();
			default:
				return m['recipes_page.more_health_kick']();
		}
	}

	// Ingredients checkbox state
	let checkedIngredients = $state<Set<number>>(new Set());

	function toggleIngredient(index: number) {
		if (checkedIngredients.has(index)) {
			checkedIngredients.delete(index);
			checkedIngredients = new Set(checkedIngredients);
		} else {
			checkedIngredients = new Set(checkedIngredients.add(index));
		}
	}

	// Share functionality
	let shareUrl = $state('');
	const shareText = $derived(`Check out this recipe: ${recipe.titleHand()}`);

	// Set URL on mount (client-side only)
	$effect(() => {
		if (typeof window !== 'undefined') {
			shareUrl = window.location.href;
		}
	});

	// Web Share API handler for TikTok/Instagram
	async function handleWebShare() {
		if (navigator.share) {
			try {
				await navigator.share({
					title: recipe.titleHand(),
					text: shareText,
					url: shareUrl
				});
			} catch (err) {
				// User cancelled or share failed
				console.log('Share cancelled');
			}
		} else {
			alert('Sharing is not supported on this browser. Please copy the URL manually.');
		}
	}

	onMount(() => {
		fabState.set(FabState.ORDER);
	});
</script>

<div class="min-h-screen">
	<!-- Hero Section -->
	<section class="relative overflow-hidden bg-orange-200">
		<div class="relative aspect-[1.64/1] lg:aspect-[2.6/1]">
			<!-- Background Image - Mobile -->
			<div class="absolute inset-0 md:hidden">
				<img
					src={recipe.coverImageMobile}
					alt=""
					class="h-full w-full object-cover object-center"
				/>
			</div>
			<!-- Background Image - Desktop -->
			<div class="absolute inset-0 hidden md:block">
				<img src={recipe.coverImage} alt="" class="h-full w-full object-cover object-center" />
			</div>

			<!-- Breadcrumb - Top Left (Desktop only) -->
			<nav
				class="absolute top-10 left-16 z-20 hidden items-center gap-2 text-xs md:flex md:text-lg"
			>
				<a href="/recipes" class="text-grey-200 transition-colors hover:text-white hover:underline">
					{m['recipes_page.back_to_recipes']()}
				</a>
				<span class="text-grey-100">/</span>
				<span class="font-bold text-white">
					{#if recipe.titleHighlight() !== '-'}
						{recipe.titleHighlight()} {recipe.titleHand()}
					{:else}
						{recipe.titleHand()}
					{/if}
				</span>
			</nav>

			<!-- Mobile Breadcrumb -->
			<nav class="absolute top-4 left-4 z-20 flex items-center gap-1 text-xs md:hidden">
				<a href="/recipes" class="text-grey-200 transition-colors hover:text-white">
					{m['recipes_page.back_to_recipes']()}
				</a>
				<span class="text-grey-100">/</span>
				<span class="max-w-[200px] truncate font-semibold text-white">
					{recipe.titleHand()}
				</span>
			</nav>

			<!-- Content - Centered -->
			<div
				class="absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pt-10 text-center md:px-10 md:pt-0"
			>
				<!-- Recipe Title -->
				{#if recipe.titleHighlight() !== '-'}
					<span
						class="mb-2 rounded-[4px] bg-orange-400 p-1 text-[clamp(14px,2.5vw,36px)] leading-[90%] font-bold text-black md:rounded-[8px] md:p-2.5"
					>
						{recipe.titleHighlight()}
					</span>
				{/if}
				<h1
					class="mb-2 -rotate-2 font-brand text-[clamp(52px,5vw,112px)] leading-tight text-white md:mb-4"
				>
					{recipe.titleHand()}
				</h1>
			</div>
		</div>
	</section>

	<!-- Video Section - Card Style -->
	<section class="relative overflow-visible bg-orange-200 pt-6 pb-3 md:py-10">
		<!-- Decorative Hearts - Top Right -->
		<div class="pointer-events-none absolute top-0 right-0 w-24 opacity-80 md:w-32 lg:w-40">
			<img src={DecorativeHearts1} alt="" class="w-full" />
		</div>

		<div class="relative z-10 container px-6 md:px-10 lg:px-20">
			<!-- Video Card Container -->
			<div class="rounded-2xl bg-white md:rounded-4xl">
				<!-- Header Bar -->
				<div
					class="flex flex-col gap-0 rounded-t-2xl border-b border-grey-200 px-4 py-3 md:flex-row md:items-center md:justify-between md:gap-4 md:px-6 md:py-4 lg:px-10"
				>
					<!-- Logo + Title -->
					<div
						class="flex items-center gap-3 border-b border-grey-400 pb-3.5 md:gap-6 md:border-0 md:pb-0"
					>
						<img src={NandosLogo} alt="Nando's" class="h-10 w-auto md:h-[72px]" />
						<span class="text-base font-bold text-black md:text-2xl">
							{m['recipes_page.how_to_make']()}
							{recipe.titleHand()}?
						</span>
					</div>
					<!-- Meta Info -->
					<div
						class="grid grid-cols-3 items-center gap-3 pt-3 text-nowrap text-black md:flex md:gap-6 md:pt-0 lg:gap-10"
					>
						{#if recipe.prepTime && recipe.prepTime !== 'None'}
							<div class="flex items-center gap-2">
								<img src={PrepTimeIcon} alt="" class="h-6 w-6 lg:h-10 lg:w-10" />
								<div class="flex flex-col">
									<span class="text-sm font-bold md:text-xl">{recipe.prepTime}</span>
									<span class="text-xs text-primary-black-400 md:text-base"
										>{m['recipes_page.prep_time']()}</span
									>
								</div>
							</div>
						{/if}
						<div class="flex items-center gap-2">
							<img src={CookTimeIcon} alt="" class="h-6 w-6 lg:h-10 lg:w-10" />
							<div class="flex flex-col">
								<span class="text-sm font-bold md:text-xl">{recipe.cookingTime}</span>
								<span class="text-xs text-primary-black-400 md:text-base"
									>{m['recipes_page.cooking_time']()}</span
								>
							</div>
						</div>
						{#if recipe.servingSize}
							<div class="flex items-center gap-2">
								<img src={ServeIcon} alt="" class="h-6 w-6 lg:h-10 lg:w-10" />
								<div class="flex flex-col">
									<span class="text-sm font-bold md:text-xl">{recipe.servingSize}</span>
									<span class="text-xs text-primary-black-400 md:text-base"
										>{m['recipes_page.servings']()}</span
									>
								</div>
							</div>
						{/if}
					</div>
				</div>

				<!-- YouTube Video -->
				<div class="aspect-video">
					<iframe
						src="https://www.youtube-nocookie.com/embed/{recipe.youtubeId}"
						title="{recipe.titleHand()} video"
						frameborder="0"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
						allowfullscreen
						class="h-full w-full"
					></iframe>
				</div>

				<!-- Actions Bar -->
				<div
					class="relative flex flex-row items-center justify-between gap-3 overflow-visible border-t border-grey-200 px-4 py-3 md:px-10 md:py-6"
				>
					<!-- Love Icon - Overlapping border -->
					<div class="absolute top-1/2 -left-3 z-100 -translate-y-1/2 md:-left-6">
						<img
							src={LoveIcon}
							alt="Love"
							class="h-8 w-8 cursor-pointer transition-transform md:h-12 md:w-12"
						/>
					</div>

					<!-- Social Icons -->
					<div class="flex items-center gap-2 md:gap-3">
						<!-- Facebook - Direct share URL -->
						<a
							href="https://www.facebook.com/sharer/sharer.php?u={encodeURIComponent(shareUrl)}"
							target="_blank"
							rel="noopener noreferrer"
							class="transition-opacity"
							title="Share to Facebook"
						>
							<img src={FbIcon} alt="Share to Facebook" class="h-6 w-6 md:h-8 md:w-8" />
						</a>
						<!-- TikTok - Web Share API -->
						<button
							type="button"
							onclick={handleWebShare}
							class="cursor-pointer transition-opacity"
							title="Share on TikTok"
						>
							<img src={TiktokIcon} alt="Share on TikTok" class="h-6 w-6 md:h-8 md:w-8" />
						</button>
						<!-- Instagram - Web Share API -->
						<button
							type="button"
							onclick={handleWebShare}
							class="cursor-pointer transition-opacity"
							title="Share to Instagram"
						>
							<img src={IgIcon} alt="Share to Instagram" class="h-6 w-6 md:h-8 md:w-8" />
						</button>
						<!-- X (Twitter) - Direct share URL -->
						<a
							href="https://twitter.com/intent/tweet?url={encodeURIComponent(
								shareUrl
							)}&text={encodeURIComponent(shareText)}"
							target="_blank"
							rel="noopener noreferrer"
							class="transition-opacity"
							title="Share on X"
						>
							<img src={XIcon} alt="Share on X" class="h-6 w-6 md:h-8 md:w-8" />
						</a>
						<!-- Email - Direct mailto link -->
						<a
							href="mailto:?subject={encodeURIComponent(shareText)}&body={encodeURIComponent(
								shareUrl
							)}"
							class="transition-opacity"
							title="Share by Email"
						>
							<img src={EmailIcon} alt="Share by Email" class="h-6 w-6 md:h-8 md:w-8" />
						</a>
					</div>

					<!-- Download Button -->
					{#if recipe.recipeCardImage}
						<a
							href={recipe.recipeCardImage}
							download
							class="inline-flex items-center gap-2 rounded-full border-2 border-black px-3 py-1 text-xs font-bold text-black transition-colors md:px-6 md:py-2.5 md:text-xl"
						>
							{m['recipes_page.download_recipe']()}
							<img src={DownloadIcon} alt="" class="h-4.5 w-4.5 md:h-8 md:w-8" />
						</a>
					{/if}
				</div>

				<!-- Description -->
				<div class="rounded-b-2xl px-4 pb-4 md:px-6 lg:px-10">
					<p class="text-sm text-primary-black-600 md:text-base">{recipe.description()}</p>
				</div>
			</div>
		</div>

		<!-- Decorative Hearts - Bottom Left (between sections) -->
		<div class="pointer-events-none absolute -bottom-20 left-0 w-24 opacity-70 md:w-36 lg:w-44">
			<img src={DecorativeHearts2} alt="" class="w-full" />
		</div>
	</section>

	<!-- Recipe Info Section -->
	<section class="relative overflow-visible bg-orange-200 pb-12 md:pt-10 md:pb-40">
		<!-- Decorative Hearts - Bottom Right (method section) -->
		<div class="pointer-events-none absolute right-0 bottom-10 w-28 opacity-70 md:w-40 lg:w-48">
			<img src={DecorativeHearts3} alt="" class="w-full" />
		</div>

		<div class="relative z-10 container px-6 md:px-10 lg:px-20">
			<!-- Two Column Layout: Ingredients + Method -->
			<div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-6">
				<!-- Left Column: Ingredients Card + Button -->
				<div class="flex flex-col gap-4 md:gap-6 lg:shrink-0">
					<!-- Ingredients Section Card -->
					<div class="rounded-2xl bg-white p-6 md:rounded-4xl md:p-10">
						<h2
							class="mb-3 text-center font-brand text-[clamp(52px,2vw,64px)] text-black md:mb-6 md:text-left"
						>
							{m['recipes_page.ingredients']()}
						</h2>
						<ul class="space-y-4">
							{#each recipe.ingredients() as ingredient, index}
								<li class="flex items-center gap-2 text-sm text-primary-black-600 md:text-base">
									<button
										type="button"
										onclick={() => toggleIngredient(index)}
										class="mt-0.5 shrink-0 cursor-pointer"
									>
										<img
											src={checkedIngredients.has(index) ? CheckboxChecked : Checkbox}
											alt=""
											class="h-8 w-8 md:h-6 md:w-6"
										/>
									</button>
									<span class="text-lg md:font-medium">{ingredient}</span>
								</li>
							{/each}
						</ul>
					</div>

					<!-- Buy PERi-PERi Sauce Button -->
					<a
						href="/peri-peri"
						class="flex w-full items-center justify-center gap-6 rounded-full bg-black px-5 py-2 text-base font-bold text-white transition-colors hover:underline md:px-6 md:py-3 md:text-2xl"
					>
						{m['recipes_page.buy_sauce']()}
						<img src={ArrowRightWhite} alt="" class="h-4 w-2" />
					</a>
				</div>

				<!-- Method Section Card -->
				<div class="flex-1 rounded-4xl bg-white p-6 lg:p-10">
					<h2
						class="mb-4 text-center font-brand text-[clamp(52px,2vw,64px)] text-black md:mb-6 md:text-left"
					>
						{m['recipes_page.method']()}
					</h2>
					<ol class="space-y-6 md:space-y-8">
						{#each recipe.methodSteps() as step, index}
							<li class="flex gap-4">
								<div
									class="flex h-6 w-6 shrink-0 items-center justify-center rounded-[4px] bg-primary text-sm font-bold text-white md:h-10 md:w-10 md:rounded-[8px] md:text-xl"
								>
									{index + 1}
								</div>
								<div class="flex-1 pt-1">
									<p
										class="mb-4 text-sm leading-relaxed text-primary-black-600 md:text-[18px] md:font-medium"
									>
										{step}
									</p>
									{#if recipe.methodImages && recipe.methodImages[index]}
										{@const imageSrc = recipe.methodImages[index]}
										{#if imageSrc.endsWith('.mp4')}
											<video
												src={imageSrc}
												class="w-full max-w-xs rounded-lg"
												autoplay
												loop
												muted
												playsinline
											></video>
										{:else}
											<img
												src={imageSrc}
												alt="Step {index + 1}"
												class="w-full max-w-xs rounded-lg"
											/>
										{/if}
									{/if}
								</div>
							</li>
						{/each}
					</ol>
				</div>
			</div>
		</div>
	</section>

	<!-- More Recipes Section -->
	{#if relatedRecipes.length > 0}
		<section class="relative overflow-visible bg-orange-200">
			<!-- Background Image - Extended above section for decorative top -->
			<div class="absolute -top-16 right-0 bottom-0 left-0 md:-top-20 lg:-top-24">
				<img src={HealthBg} alt="" class="h-full w-full object-cover object-top" />
			</div>

			<!-- Content -->
			<div class="relative z-10 container px-6 pt-14 pb-6 md:px-20 md:pt-[120px] md:pb-20">
				<!-- Section Title -->
				<h2
					class="mb-10 -rotate-2 text-center font-brand text-[clamp(28px,8vw,96px)] whitespace-nowrap text-white"
				>
					{getMoreTitle(primaryCategory)}
				</h2>

				<!-- Recipe Cards -->
				<div
					class="flex items-stretch gap-3 overflow-x-auto pb-4 md:gap-6"
					style="-ms-overflow-style: none; scrollbar-width: none;"
				>
					{#each relatedRecipes as relatedRecipe (relatedRecipe.id)}
						<a
							href="/recipes/{relatedRecipe.slug}"
							class="flex w-40 shrink-0 flex-col overflow-hidden rounded-2xl bg-white md:w-auto md:min-w-40 md:flex-1"
						>
							<!-- Recipe Image -->
							<div class="aspect-square">
								<img
									src={relatedRecipe.coverImageThumbnail}
									alt={relatedRecipe.titleHand()}
									class="h-full w-full object-cover"
								/>
							</div>

							<!-- Recipe Info -->
							<div class="flex grow flex-col items-stretch justify-between px-4 py-3">
								<!-- Title -->
								<h3 class="mb-2 line-clamp-2 text-base font-bold text-black md:text-xl">
									{#if relatedRecipe.titleHighlight() !== '-'}
										{relatedRecipe.titleHighlight()}{' '}
									{/if}
									{relatedRecipe.titleHand()}
								</h3>

								<!-- Time & Servings -->
								<div
									class="flex flex-row flex-wrap items-center justify-between gap-2 text-sm text-nowrap text-primary-black-600 md:text-base"
								>
									<div class="flex items-center gap-1 font-medium">
										<img src={TimeIcon} alt="" class="h-3 w-3" />
										<span
											>{relatedRecipe.prepTime !== 'None'
												? relatedRecipe.prepTime
												: relatedRecipe.cookingTime}</span
										>
									</div>
									{#if relatedRecipe.servingSize}
										<div class="flex items-center gap-1 font-medium">
											<img src={RecipeServeIcon} alt="" class="h-3 w-3" />
											<span>{relatedRecipe.servingSize}</span>
										</div>
									{/if}
								</div>
							</div>
						</a>
					{/each}
				</div>
			</div>
		</section>
	{/if}
</div>

<style>
	/* Hide scrollbar for webkit browsers */
	.flex.overflow-x-auto::-webkit-scrollbar {
		display: none;
	}
</style>
