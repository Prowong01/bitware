<script lang="ts">
	import BgVector from '$lib/assets/images/hot_news/bg.png';
	import BgVectorMobile from '$lib/assets/images/hot_news/bg-mobile.png';
	import ArticleCard from '$lib/components/ArticleCard.svelte';
	import { Search } from '@lucide/svelte';
	import type { Article } from '$lib/types/article';
	import * as m from '$lib/paraglide/messages';
	import { fabState } from '$lib/store.js';
	import { onMount } from 'svelte';
	import { FabState } from '$lib/types/enum.js';

	// Get data from server
	let { data } = $props();
	const articles: Article[] = data.articles;

	let searchQuery = $state('');

	// Filter articles based on search query (title and content)
	const filteredArticles = $derived(
		searchQuery.trim() === ''
			? articles
			: articles.filter((article) => {
					const query = searchQuery.toLowerCase();
					return (
						article.title.toLowerCase().includes(query) ||
						article.content.toLowerCase().includes(query)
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
				class="mb-4 -rotate-3 text-center font-brand text-[clamp(47px,6vw,124px)] leading-none text-white"
			>
				{m['extra_hot_news_page.title']()}
			</h1>

			<!-- Subtitle -->
			<div class="mb-6 rounded-[6px] bg-black p-2.5 md:rounded-[8px]">
				<p class="text-[clamp(16px,1.5vw,32px)] leading-[90%] font-bold tracking-wide text-white">
					{m['extra_hot_news_page.subtitle']()}
				</p>
			</div>

			<!-- Search Bar -->
			<div class="relative w-full max-w-md">
				<div class="pointer-events-none absolute inset-y-0 left-4 flex items-center">
					<Search class="h-5 w-5 text-gray-400" />
				</div>
				<input
					type="text"
					placeholder={m['extra_hot_news_page.search_placeholder']()}
					bind:value={searchQuery}
					class="w-full rounded-[6px] border border-grey-600 bg-white py-3 pr-4 pl-12 text-black placeholder-gray-400 focus:outline-none md:rounded-[8px]"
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

	<!-- Articles Section -->
	<section class="relative">
		<div class="relative z-10 container px-6 pt-10 pb-20 md:px-20 md:pt-0 md:pb-30">
			{#if filteredArticles.length > 0}
				<!-- Articles Grid -->
				<div class="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-10">
					{#each filteredArticles as article (article.id)}
						<ArticleCard
							id={article.id}
							documentId={article.documentId}
							title={article.title}
							date={article.date}
							content={article.content}
						/>
					{/each}
				</div>
			{:else}
				<!-- No Results -->
				<div class="flex flex-col items-center justify-center text-center">
					<h2 class="mb-4 text-2xl leading-[1.4] font-bold text-black md:text-[32px]">
						{m['extra_hot_news_page.no_results_title']()}
					</h2>
					<p class="text-lg leading-[1.4] text-black md:text-2xl">
						{m['extra_hot_news_page.no_results_text']()}
						<button onclick={() => (searchQuery = '')} class="cursor-pointer text-primary underline"
							>{m['extra_hot_news_page.no_results_link']()}</button
						>.
					</p>
				</div>
			{/if}
		</div>
	</section>
</div>

<style>
</style>
