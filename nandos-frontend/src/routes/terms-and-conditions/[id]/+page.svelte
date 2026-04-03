<script lang="ts">
	import NewsVector from '$lib/assets/images/hot_news/news-vector.svg';
	import NewsVectorMobile from '$lib/assets/images/hot_news/bg-detailvector-mobile.svg';
	import * as m from '$lib/paraglide/messages';
	import { onMount } from 'svelte';
	import DOMPurify from 'dompurify';
	import { marked } from 'marked';
	import { FabState } from '$lib/types/enum.js';
	import { fabState } from '$lib/store.js';

	// Get data from server
	let { data } = $props();
	const term = data.term;

	let renderedContent: string = $state('');

	marked.setOptions({
		breaks: true, // Convert \n to <br>
		gfm: true // GitHub Flavored Markdown
	});

	// Format date for display
	const formatDate = (dateStr: string) => {
		const d = new Date(dateStr);
		return d.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	};

	onMount(async () => {
		const parsed = await marked.parse(term.content);
		renderedContent = DOMPurify.sanitize(parsed);

		fabState.set(FabState.CONTACT);
	});
</script>

<div class="relative min-h-screen overflow-hidden bg-linear-to-b from-primary-200 to-primary-700">
	<!-- Decorative Vector on Background -->
	<!-- Top Vector - Mobile -->
	<div class="pointer-events-none -translate-y-1/2 md:hidden">
		<img src={NewsVectorMobile} alt="" class="h-auto w-full" />
	</div>
	<!-- Top Vector - Desktop -->
	<div class="pointer-events-none hidden -translate-y-1/2 md:block">
		<img src={NewsVector} alt="" class="h-auto w-full" />
	</div>

	<!-- White Card Container -->
	<div class="relative z-10 container -mt-8 px-6 pt-8 pb-16 md:-mt-15 md:px-40 md:pt-15 md:pb-20">
		<div class="rounded-2xl bg-white p-6 md:rounded-[40px] md:p-16">
			<!-- Breadcrumb -->
			<nav class="mb-2 flex items-center gap-2 text-xs md:mb-6 md:text-base">
				<a href="/terms-and-csonditions" class="whitespace-nowrap text-gray-500">
					{m['terms_and_conditions_detail.breadcrumb']()}
				</a>
				<span class="text-gray-400">/</span>
				<span class="max-w-[200px] truncate font-bold text-black md:max-w-[300px]">
					{term.title}
				</span>
			</nav>

			<!-- Term Header -->
			<header class="mb-4 md:mb-10">
				<h1 class="mb-2 text-3xl leading-tight font-bold text-black md:text-[40px]">
					{term.title}
				</h1>
				<p class="text-sm text-gray-500 md:text-lg">
					{m['terms_and_conditions_detail.last_updated']()}
					{formatDate(term.date)}
				</p>
			</header>

			<!-- Term Content -->
			<article>
				{#if term.image}
					<!-- Image with text wrap -->
					<div class="float-none mb-4 w-full md:float-left md:mr-8 md:w-[50%]">
						<img
							src={term.image}
							alt={term.title}
							class="aspect-square w-full rounded-2xl object-cover md:rounded-3xl"
						/>
					</div>
				{/if}

				<!-- Content -->
				<div
					class="text-[18px] leading-[1.6] wrap-break-word whitespace-pre-line text-black md:text-xl"
				>
					{@html renderedContent}
				</div>

				<!-- Clear float -->
				<div class="clear-both"></div>
			</article>
		</div>
	</div>
</div>
