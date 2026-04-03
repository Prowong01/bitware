<script lang="ts">
	import BgVector from '$lib/assets/images/terms/bg.png';
	import BgVectorMobile from '$lib/assets/images/terms/bg-mobile.png';
	import TermCard from '$lib/components/TermCard.svelte';
	import { HeartIcon } from '$lib/components/icons';
	import { Search } from '@lucide/svelte';
	import type { Term } from '$lib/types/terms';
	import * as m from '$lib/paraglide/messages';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store.js';
	import { FabState } from '$lib/types/enum.js';

	// Get data from server
	let { data } = $props();
	const terms: Term[] = data.terms;

	let searchQuery = $state('');

	// Filter terms based on search query (title and content)
	const filteredTerms = $derived(
		searchQuery.trim() === ''
			? terms
			: terms.filter((term) => {
					const query = searchQuery.toLowerCase();
					return (
						term.title.toLowerCase().includes(query) || term.content.toLowerCase().includes(query)
					);
				})
	);

	onMount(() => {
		fabState.set(FabState.CONTACT);
	});
</script>

<div class="min-h-screen bg-background">
	<!-- Hero Section -->
	<section class="relative aspect-4/3 overflow-hidden bg-transparent lg:aspect-3/1">
		<!-- Content -->
		<div class="relative z-20 flex h-full flex-col items-center justify-center px-6 md:pb-24">
			<!-- Title -->
			<h1
				class="mb-[clamp(0.5rem,0rem+4vw,3.5rem)] -rotate-3 text-center font-brand text-[clamp(56px,5vw,112px)] leading-none text-white"
			>
				{m['terms_and_conditions_page.title']()}
			</h1>

			<!-- Search Bar -->
			<div class="relative w-full max-w-md">
				<div class="pointer-events-none absolute inset-y-0 left-4 flex items-center">
					<Search class="h-5 w-5 text-gray-400" />
				</div>
				<input
					type="text"
					placeholder={m['terms_and_conditions_page.search_placeholder']()}
					bind:value={searchQuery}
					class="w-full rounded-[8px] border border-grey-600 bg-white py-3 pr-4 pl-12 text-black placeholder-gray-400 focus:outline-none"
				/>
			</div>
		</div>

		<!-- Background Vectors -->
		<div class="absolute inset-0 hidden lg:block">
			<img class="h-full w-full object-cover" src={BgVector} alt="" />
		</div>
		<div class="absolute inset-0 lg:hidden">
			<img class="h-full w-full object-contain" src={BgVectorMobile} alt="" />
		</div>
	</section>

	<!-- Terms Section -->
	<section class="relative">
		<div
			class="relative z-10 container px-[clamp(1.5rem,1rem+2vw,2.5rem)] pt-10 pb-20 md:pt-20 md:pb-30"
		>
			{#if filteredTerms.length > 0}
				<!-- Terms Grid -->
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
					{#each filteredTerms as term (term.id)}
						<TermCard
							id={term.id}
							documentId={term.documentId}
							title={term.title}
							date={term.date}
							content={term.content}
						/>
					{/each}
				</div>
			{:else}
				<!-- No Results -->
				<div class="flex flex-col items-center justify-center py-10 text-center">
					<h2 class="mb-2 text-xl font-bold text-black md:text-[32px]">
						{m['terms_and_conditions_page.no_results_title']()}
					</h2>
					<p class="text-base text-black md:text-2xl">
						{m['terms_and_conditions_page.no_results_text']()}
					</p>
				</div>
			{/if}
		</div>
	</section>
</div>

<style>
</style>
