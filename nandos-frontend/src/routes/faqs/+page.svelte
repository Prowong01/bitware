<script lang="ts">
	import BgVector from '$lib/assets/images/faqs/bg.png';
	import BgVectorMobile from '$lib/assets/images/faqs/bg-mobile.png';
	import * as Accordion from '$lib/components/ui/accordion';
	import { Search } from '@lucide/svelte';
	import * as m from '$lib/paraglide/messages';
	import { CountryCode, FabState } from '$lib/types/enum';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store.js';

	let { data } = $props();
	const countryCode = data.countryCode;

	// Search state
	let searchQuery = $state('');

	// FAQ structure - organized by category
	const categories = $derived([
		{
			id: 1,
			title: m['faq_page.category_1'](),
			questions: [
				{ id: 1, q: m['faq_page.q1_question'](), a: m['faq_page.q1_answer']() },
				{
					id: 2,
					q: m['faq_page.q2_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q2_answer_my']()
							: m['faq_page.q2_answer_sg']()
				},
				{
					id: 3,
					q: m['faq_page.q3_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q3_answer_my']()
							: m['faq_page.q3_answer_sg']()
				},
				{
					id: 4,
					q: m['faq_page.q4_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q4_answer_my']()
							: m['faq_page.q4_answer_sg']()
				},
				{ id: 5, q: m['faq_page.q5_question'](), a: m['faq_page.q5_answer']() },
				{ id: 6, q: m['faq_page.q6_question'](), a: m['faq_page.q6_answer']() }
			]
		},
		{
			id: 2,
			title: m['faq_page.category_2'](),
			questions: [
				{
					id: 7,
					q: m['faq_page.q7_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q7_answer_my']()
							: m['faq_page.q7_answer_sg']()
				}
			]
		},
		{
			id: 3,
			title: m['faq_page.category_3'](),
			questions: [
				{
					id: 8,
					q: m['faq_page.q8_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q8_answer_my']()
							: m['faq_page.q8_answer_sg']()
				},
				{ id: 9, q: m['faq_page.q9_question'](), a: m['faq_page.q9_answer']() },
				{ id: 10, q: m['faq_page.q10_question'](), a: m['faq_page.q10_answer']() },
				{ id: 11, q: m['faq_page.q11_question'](), a: m['faq_page.q11_answer']() },
				{ id: 12, q: m['faq_page.q12_question'](), a: m['faq_page.q12_answer']() },
				{ id: 13, q: m['faq_page.q13_question'](), a: m['faq_page.q13_answer']() },
				{ id: 14, q: m['faq_page.q14_question'](), a: m['faq_page.q14_answer']() },
				{ id: 15, q: m['faq_page.q15_question'](), a: m['faq_page.q15_answer']() },
				{ id: 16, q: m['faq_page.q16_question'](), a: m['faq_page.q16_answer']() },
				{ id: 17, q: m['faq_page.q17_question'](), a: m['faq_page.q17_answer']() }
			]
		},
		{
			id: 4,
			title: m['faq_page.category_4'](),
			questions: [
				{ id: 18, q: m['faq_page.q18_question'](), a: m['faq_page.q18_answer']() },
				{ id: 19, q: m['faq_page.q19_question'](), a: m['faq_page.q19_answer']() },
				{ id: 20, q: m['faq_page.q20_question'](), a: m['faq_page.q20_answer']() },
				{ id: 21, q: m['faq_page.q21_question'](), a: m['faq_page.q21_answer']() }
			]
		},
		{
			id: 5,
			title: m['faq_page.category_5'](),
			questions: [
				{ id: 22, q: m['faq_page.q22_question'](), a: m['faq_page.q22_answer']() },
				{
					id: 23,
					q: m['faq_page.q23_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q23_answer_my']()
							: m['faq_page.q23_answer_sg']()
				},
				{
					id: 24,
					q: m['faq_page.q24_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q24_answer_my']()
							: m['faq_page.q24_answer_sg']()
				},
				{
					id: 25,
					q: m['faq_page.q25_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q25_answer_my']()
							: m['faq_page.q25_answer_sg']()
				}
			]
		},
		{
			id: 6,
			title: m['faq_page.category_6'](),
			questions: [{ id: 28, q: m['faq_page.q28_question'](), a: m['faq_page.q28_answer']() }]
		},
		{
			id: 7,
			title: m['faq_page.category_7'](),
			questions: [
				{
					id: 26,
					q: m['faq_page.q26_question'](),
					a:
						countryCode === CountryCode.MY
							? m['faq_page.q26_answer_my']()
							: m['faq_page.q26_answer_sg']()
				}
			]
		}
	]);

	// Filter FAQs based on search query
	const filteredCategories = $derived(
		searchQuery.trim() === ''
			? categories
			: categories
					.map((cat) => ({
						...cat,
						questions: cat.questions.filter((q) => {
							const query = searchQuery.toLowerCase();
							return q.q.toLowerCase().includes(query) || q.a.toLowerCase().includes(query);
						})
					}))
					.filter((cat) => cat.questions.length > 0)
	);

	onMount(() => {
		fabState.set(FabState.CONTACT);
	});
</script>

<svelte:head>
	<title>{m['faq_page.title']()}</title>
</svelte:head>

<div class="min-h-screen bg-background">
	<!-- Hero Section -->
	<section class="relative aspect-4/3 overflow-hidden bg-transparent lg:aspect-3/1">
		<!-- Content -->
		<div class="relative z-20 flex h-full flex-col items-center justify-center px-6 md:pb-24">
			<!-- Title -->
			<h1
				class="mb-4 -rotate-3 text-center font-brand text-[clamp(88px,12vw,160px)] leading-none text-white"
			>
				{m['faq_page.title']()}
			</h1>

			<!-- Search Bar -->
			<div class="relative w-full max-w-md">
				<div class="pointer-events-none absolute inset-y-0 left-3 flex items-center">
					<Search class="h-5 w-5 text-gray-400" />
				</div>
				<input
					type="text"
					placeholder={m['faq_page.search_placeholder']()}
					bind:value={searchQuery}
					class="w-full rounded-[8px] border border-grey-600 bg-white py-2 pr-3 pl-10 text-black placeholder-gray-400 focus:outline-none"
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

	<!-- FAQ Content Section -->
	<section class="relative">
		<div class="relative z-10 container px-6 py-8 md:p-20">
			{#if filteredCategories.length > 0}
				{#each filteredCategories as category (category.id)}
					<div class="mb-10 flex flex-col gap-4 md:flex-row md:gap-10">
						<!-- Left: Category Title (40%) -->
						<div class="w-full md:w-[40%]">
							<h2 class="text-[clamp(24px,1.5vw,32px)] font-bold text-black">
								{category.id}. {category.title}
							</h2>
						</div>

						<!-- Right: Accordion (60%) with white bg -->
						<div class="w-full rounded-3xl bg-white px-4 py-2 md:w-[60%] md:px-6 md:py-4">
							<Accordion.Root type="multiple">
								{#each category.questions as faq (faq.id)}
									<Accordion.Item value={`q${faq.id}`}>
										<Accordion.Trigger class="px-3 py-3 md:px-6 md:py-4">{faq.q}</Accordion.Trigger>
										<Accordion.Content>
											<div class="leading-normal text-primary-black-700">
												{@html faq.a}
											</div>
										</Accordion.Content>
									</Accordion.Item>
								{/each}
							</Accordion.Root>
						</div>
					</div>
				{/each}
			{:else}
				<!-- No Results Message -->
				<div class="flex flex-col items-center justify-center py-10 text-center md:py-20">
					<h2 class="mb-2 text-xl leading-[1.4] font-bold text-black md:mb-4 md:text-[32px]">
						{m['faq_page.no_results_title']()}
					</h2>
					<p class="text-base leading-[1.4] text-black md:text-2xl">
						{m['faq_page.no_results_text']()}
					</p>
				</div>
			{/if}
		</div>
	</section>
</div>
