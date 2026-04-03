<script lang="ts">
	import BgDesktop from '$lib/assets/images/e-invoice/bg.png';
	import BgMobile from '$lib/assets/images/e-invoice/bg-mobile.png';
	import * as Accordion from '$lib/components/ui/accordion';
	import * as Select from '$lib/components/ui/select';
	import { Search } from '@lucide/svelte';
	import * as m from '$lib/paraglide/messages';
	import { FabState } from '$lib/types/enum';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store.js';
	import DropdownBlackIcon from '$lib/assets/icons/common/dropdown-black.svg';

	let { data } = $props();

	// Search/filter state for branch selection
	let searchQuery = $state('');

	// Selected branch
	let selectedBranchId = $state<string | undefined>(undefined);

	// Flatten all restaurants for easy lookup
	const allBranches = $derived(data.restaurantsByState.flatMap((group) => group.restaurants));

	// Find selected branch
	const selectedBranch = $derived(
		selectedBranchId ? allBranches.find((b) => b.documentId === selectedBranchId) : null
	);

	// Filter branches based on search query
	const filteredBranchesByState = $derived(
		searchQuery.trim() === ''
			? data.restaurantsByState
			: data.restaurantsByState
					.map((group) => ({
						...group,
						restaurants: group.restaurants.filter((r) =>
							r.storeName.toLowerCase().includes(searchQuery.toLowerCase())
						)
					}))
					.filter((group) => group.restaurants.length > 0)
	);

	// FAQ data
	const faqs = $derived([
		{
			id: 1,
			q: m['einvoice_page.faq1_question'](),
			a: m['einvoice_page.faq1_answer']()
		},
		{
			id: 2,
			q: m['einvoice_page.faq2_question'](),
			a: m['einvoice_page.faq2_answer']()
		},
		{
			id: 3,
			q: m['einvoice_page.faq3_question'](),
			a: m['einvoice_page.faq3_answer']()
		},
		{
			id: 4,
			q: m['einvoice_page.faq4_question'](),
			a: m['einvoice_page.faq4_answer']()
		},
		{
			id: 5,
			q: m['einvoice_page.faq5_question'](),
			a: m['einvoice_page.faq5_answer']()
		},
		{
			id: 6,
			q: m['einvoice_page.faq6_question'](),
			a: m['einvoice_page.faq6_answer']()
		},
		{
			id: 7,
			q: m['einvoice_page.faq7_question'](),
			a: m['einvoice_page.faq7_answer']()
		},
		{
			id: 8,
			q: m['einvoice_page.faq8_question'](),
			a: m['einvoice_page.faq8_answer']()
		},
		{
			id: 9,
			q: m['einvoice_page.faq9_question'](),
			a: m['einvoice_page.faq9_answer']()
		},
		{
			id: 10,
			q: m['einvoice_page.faq10_question'](),
			a: m['einvoice_page.faq10_answer']()
		},
		{
			id: 11,
			q: m['einvoice_page.faq11_question'](),
			a: m['einvoice_page.faq11_answer']()
		},
		{
			id: 12,
			q: m['einvoice_page.faq12_question'](),
			a: m['einvoice_page.faq12_answer']()
		}
	]);

	onMount(() => {
		fabState.set(FabState.CONTACT);
	});
</script>

<svelte:head>
	<title>{m['einvoice_page.title']()}</title>
	<meta name="description" content={m['einvoice_page.meta_description']()} />
</svelte:head>

<div class="min-h-screen bg-background">
	<!-- Hero Section -->
	<section class="relative aspect-4/3 overflow-hidden bg-transparent lg:aspect-3/1">
		<!-- Content -->
		<div class="relative z-20 flex h-full flex-col items-center justify-center px-6">
			<!-- Title -->
			<h1
				class="-mt-12 -rotate-3 text-center font-brand text-[clamp(68px,10vw,112px)] leading-none text-white md:-mt-30"
			>
				{m['einvoice_page.title']()}
			</h1>
		</div>

		<!-- Background Images -->
		<div class="absolute inset-0 hidden lg:block">
			<img class="h-full w-full object-cover" src={BgDesktop} alt="" />
		</div>
		<div class="absolute inset-0 lg:hidden">
			<img class="h-full w-full object-cover" src={BgMobile} alt="" />
		</div>
	</section>

	<!-- Content Wrapper -->
	<div class="container flex flex-col gap-6 px-6 py-8 md:gap-10 md:p-20">
		<!-- Intro Section -->
		<section>
			<p class="text-[18px] leading-relaxed text-black md:text-[24px]">
				{m['einvoice_page.intro_text']()}
			</p>
			<p class="mt-6 text-[18px] leading-relaxed text-black md:mt-10 md:text-[24px]">
				{m['einvoice_page.note_text']()}
			</p>
		</section>

		<!-- How To Section -->
		<section>
			<h2 class="mb-6 text-[32px] leading-[1.2] font-bold text-black md:mb-10 md:text-[48px]">
				{m['einvoice_page.how_to_title']()}
			</h2>

			<!-- Steps Container -->
			<div class="flex flex-col gap-6">
				<!-- Step 1 -->
				<div>
					<div class="mb-4 flex gap-1 text-[18px] text-black md:text-[24px]">
						<span>1.</span>
						<p>
							{m['einvoice_page.step_1_text']()}
							<span class="font-bold">{m['einvoice_page.step_1_bold_1']()}</span>
							{m['einvoice_page.step_1_text_2']()}
							<span class="font-bold">{m['einvoice_page.step_1_bold_2']()}</span>
						</p>
					</div>

					<!-- Branch Selection Table -->
					<div
						class="overflow-hidden rounded-[16px] border border-primary-black-100 bg-white md:rounded-[24px]"
					>
						<!-- Table Header -->
						<div class="grid grid-cols-2 border-b border-primary-black-100 bg-product-bg">
							<div
								class="border-r border-primary-black-100 p-2 text-[16px] font-bold text-black md:p-4 md:text-[24px]"
							>
								{m['einvoice_page.purchase_location']()}
							</div>
							<div class="p-2 text-[16px] font-bold text-black md:p-4 md:text-[24px]">
								{m['einvoice_page.qr_code_column']()}
							</div>
						</div>

						<!-- Row 1: Dine-in or pickup -->
						<div class="grid grid-cols-2 border-b border-primary-black-100">
							<div
								class="flex items-start border-r border-primary-black-100 p-2 text-[16px] text-black md:p-4 md:text-[24px]"
							>
								{m['einvoice_page.dine_in_or_pickup']()}
							</div>
							<div class="flex flex-col gap-2 p-2 md:p-4">
								<p class="text-[16px] font-semibold text-black md:text-[20px]">
									{m['einvoice_page.select_restaurant_instruction']()}
								</p>
								<Select.Root type="single" bind:value={selectedBranchId}>
									<Select.Trigger
										icon={DropdownBlackIcon}
										class="flex h-auto! w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 py-2 text-[14px] text-black md:text-[20px]"
									>
										<span class="truncate {selectedBranchId ? 'text-black' : 'text-gray-400'}">
											{selectedBranch?.storeName || m['einvoice_page.select_branch_placeholder']()}
										</span>
									</Select.Trigger>
									<Select.Content class="max-h-[300px] overflow-y-auto">
										<!-- Search input within dropdown -->
										<div class="sticky top-0 border-b border-gray-100 bg-white p-2">
											<div class="relative">
												<Search
													class="absolute top-1/2 left-2 h-4 w-4 -translate-y-1/2 text-gray-400"
												/>
												<input
													type="text"
													placeholder={m['einvoice_page.select_branch_placeholder']()}
													bind:value={searchQuery}
													class="w-full rounded-md border border-gray-200 py-2 pr-3 pl-8 text-sm focus:outline-none"
												/>
											</div>
										</div>
										{#each filteredBranchesByState as group (group.state)}
											{#if group.restaurants.length > 0}
												<Select.Group>
													<Select.GroupHeading
														class="px-3 py-2 text-xs font-bold tracking-wide text-gray-500 uppercase"
													>
														{group.state}
													</Select.GroupHeading>
													{#each group.restaurants as branch (branch.documentId)}
														<Select.Item value={branch.documentId} label={branch.storeName}>
															{branch.storeName}
														</Select.Item>
													{/each}
												</Select.Group>
											{/if}
										{/each}
									</Select.Content>
								</Select.Root>
								{#if selectedBranch}
									<p class="text-[16px] text-black md:text-[24px]">
										{#if selectedBranch.useNewEInvoiceSystem}
											{m['einvoice_page.new_system_instruction']()}
										{:else}
											{@html m['einvoice_page.old_system_instruction']()}
										{/if}
									</p>
								{/if}
							</div>
						</div>

						<!-- Row 2: Nando's App -->
						<div class="grid grid-cols-2">
							<div
								class="flex items-start border-r border-primary-black-100 p-2 text-[16px] text-black md:p-4 md:text-[24px]"
							>
								{m['einvoice_page.nandos_app']()}
							</div>
							<div class="flex items-center p-2 text-[16px] text-black md:p-4 md:text-[24px]">
								{m['einvoice_page.nandos_app_instruction']()}
							</div>
						</div>
					</div>
				</div>

				<!-- Step 2 -->
				<div class="flex gap-1 text-[18px] text-black md:text-[24px]">
					<span>2.</span>
					<p>{m['einvoice_page.step_2_text']()}</p>
				</div>

				<!-- Step 3 -->
				<div class="flex gap-1 text-[18px] text-black md:text-[24px]">
					<span>3.</span>
					<p>{m['einvoice_page.step_3_text']()}</p>
				</div>
			</div>
		</section>

		<!-- FAQ Section -->
		<section>
			<div class="flex flex-col gap-4 md:flex-row md:gap-10">
				<!-- Left: Title (40%) -->
				<div class="w-full md:w-[40%]">
					<h2 class="text-[24px] font-bold text-black md:text-[32px]">
						{m['einvoice_page.faq_title']()}
					</h2>
				</div>

				<!-- Right: Accordion (60%) -->
				<div class="w-full md:w-[60%]">
					<div class="rounded-3xl bg-white px-4 py-2 md:px-6 md:py-4">
						<Accordion.Root type="multiple">
							{#each faqs as faq (faq.id)}
								<Accordion.Item value={`faq-${faq.id}`}>
									<Accordion.Trigger
										class="px-3 py-3 text-left font-semibold text-black md:px-6 md:py-4"
									>
										{faq.q}
									</Accordion.Trigger>
									<Accordion.Content>
										<div class="text-sm leading-normal text-black md:text-[20px]">
											{@html faq.a}
										</div>
									</Accordion.Content>
								</Accordion.Item>
							{/each}
						</Accordion.Root>
					</div>
				</div>
			</div>

			<p class="mt-6 text-[18px] text-black md:text-[24px]">
				{m['einvoice_page.faq_more_info']()}
				<a
					href="https://www.hasil.gov.my/en/e-invoice/"
					target="_blank"
					rel="noopener noreferrer"
					class="font-semibold text-primary underline"
				>
					https://www.hasil.gov.my/en/e-invoice/
				</a>
			</p>
		</section>
	</div>
</div>
