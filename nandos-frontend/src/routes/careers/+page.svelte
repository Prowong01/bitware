<script lang="ts">
	import { page } from '$app/stores';
	import { browser } from '$app/environment';
	import { CountryCode, FabState } from '$lib/types/enum';
	import * as m from '$lib/paraglide/messages';

	let section1: HTMLDivElement | null = $state(null);
	let section2: HTMLDivElement | null = $state(null);
	let section3: HTMLDivElement | null = $state(null);
	let section4: HTMLDivElement | null = $state(null);
	let section5: HTMLDivElement | null = $state(null);
	let section6: HTMLDivElement | null = $state(null);
	let section7: HTMLDivElement | null = $state(null);

	// Import career images
	import Career01 from '$lib/assets/images/careers/career-01.jpg';
	import Career02 from '$lib/assets/images/careers/career-02.jpg';
	import Career03 from '$lib/assets/images/careers/career-03.jpg';
	import Career04 from '$lib/assets/images/careers/career-04.jpg';
	import Career05 from '$lib/assets/images/careers/career-05.jpg';
	import Career06 from '$lib/assets/images/careers/career-06.jpg';
	import EdgePattern from '$lib/assets/images/careers/edge.png';
	import MobileEdgePattern from '$lib/assets/images/careers/mobile-edge.png';
	import ParticleBg from '$lib/assets/images/careers/particle-bg.png';

	// Testimonials - Malaysia
	import TestimonialMY01 from '$lib/assets/images/careers/testimonial-my-01.png';
	import TestimonialMY02 from '$lib/assets/images/careers/testimonial-my-02.png';
	import TestimonialMY03 from '$lib/assets/images/careers/testimonial-my-03.png';

	// Testimonials - Singapore
	import TestimonialSG01 from '$lib/assets/images/careers/testimonial-sg-01.png';
	import TestimonialSG02 from '$lib/assets/images/careers/testimonial-sg-02.png';
	import TestimonialSG03 from '$lib/assets/images/careers/testimonial-sg-03.png';

	// Import icons
	import { Info, UtensilsCrossed, Droplets, HelpCircle } from '@lucide/svelte';
	import ArrowLeft from '$lib/assets/icons/careers/arrow-left.svg';
	import ArrowRight from '$lib/assets/icons/careers/arrow-right.svg';
	import ActiveCarousel from '$lib/assets/icons/careers/active-carousel.svg';
	import BaselineArrowRight from '$lib/assets/icons/careers/baseline-arrow-right.svg';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store';

	// Carousel state
	let currentTestimonialIndex = $state(0);

	function nextTestimonial() {
		currentTestimonialIndex = (currentTestimonialIndex + 1) % testimonials.length;
	}

	function prevTestimonial() {
		currentTestimonialIndex =
			(currentTestimonialIndex - 1 + testimonials.length) % testimonials.length;
	}

	// Swipe handling for testimonial carousel
	let testimonialTouchStartX = $state(0);
	let testimonialTouchEndX = $state(0);

	function handleTestimonialTouchStart(e: TouchEvent) {
		testimonialTouchStartX = e.touches[0].clientX;
	}

	function handleTestimonialTouchMove(e: TouchEvent) {
		testimonialTouchEndX = e.touches[0].clientX;
	}

	function handleTestimonialTouchEnd() {
		const swipeThreshold = 50;
		const diff = testimonialTouchStartX - testimonialTouchEndX;

		if (Math.abs(diff) > swipeThreshold) {
			if (diff > 0) {
				nextTestimonial();
			} else {
				prevTestimonial();
			}
		}
	}

	// Mobile detection
	let isMobile = $state(false);

	const calculateClipPath = () => {
		// 16:9 with 10% diagonal angle
		const angleInRadians = Math.atan((9 * 0.1) / 16);
		const offset = window.innerWidth * Math.tan(angleInRadians);

		if (section1) {
			const section1Offset = (offset / section1.getBoundingClientRect().height) * 100;
			section1.style.clipPath = `polygon(0 0, 100% 0, 100% ${100 - section1Offset}%, 0 100%)`;
		}

		if (section2) {
			const section2Offset = (offset / section2.getBoundingClientRect().height) * 100;
			section2.style.clipPath = `polygon(0 ${section2Offset}%, 100% 0, 100% ${100 - section2Offset}%, 0 100%)`;
			section2.style.marginTop = `-${offset}px`;
		}

		if (section3) {
			const section3Offset = (offset / section3.getBoundingClientRect().height) * 100;
			section3.style.clipPath = `polygon(0 ${section3Offset}%, 100% 0, 100% 100%, 0 100%)`;
			section3.style.marginTop = `-${offset}px`;
		}

		if (section5) {
			const section5Offset = (offset / section5.getBoundingClientRect().height) * 100;
			section5.style.clipPath = `polygon(0 0, 100% 0, 100% ${100 - section5Offset}%, 0 100%)`;
		}

		if (section6) {
			const section6Offset = (offset / section6.getBoundingClientRect().height) * 100;
			section6.style.clipPath = `polygon(0 ${section6Offset}%, 100% 0, 100% ${100 - section6Offset}%, 0 100%)`;
			section6.style.marginTop = `-${offset}px`;
		}

		if (section7) {
			const section7Offset = (offset / section7.getBoundingClientRect().height) * 100;
			section7.style.clipPath = `polygon(0 ${section7Offset}%, 100% 0, 100% 100%, 0 100%)`;
			section7.style.marginTop = `-${offset}px`;
		}
	};

	onMount(() => {
		fabState.set(FabState.CONTACT);

		calculateClipPath();
	});

	$effect(() => {
		if (browser) {
			const mediaQuery = window.matchMedia('(max-width: 767px)');
			isMobile = mediaQuery.matches;

			calculateClipPath();

			const handler = (e: MediaQueryListEvent) => (isMobile = e.matches);
			mediaQuery.addEventListener('change', handler);
			return () => mediaQuery.removeEventListener('change', handler);
		}
	});

	// CTA URL based on country
	let careersUrl = $derived(
		$page.data.countryCode === CountryCode.MY
			? 'https://careers.nandos.com.my/'
			: 'https://careers.nandos.com.sg/'
	);

	// Testimonials data with translations
	let testimonialsMY = $derived([
		{
			image: TestimonialMY01,
			name: m['careers_page.testimonial_my_1_name'](),
			role: m['careers_page.testimonial_my_1_role'](),
			quote: m['careers_page.testimonial_my_1_quote']()
		},
		{
			image: TestimonialMY02,
			name: m['careers_page.testimonial_my_2_name'](),
			role: m['careers_page.testimonial_my_2_role'](),
			quote: m['careers_page.testimonial_my_2_quote']()
		},
		{
			image: TestimonialMY03,
			name: m['careers_page.testimonial_my_3_name'](),
			role: m['careers_page.testimonial_my_3_role'](),
			quote: m['careers_page.testimonial_my_3_quote']()
		}
	]);

	let testimonialsSG = $derived([
		{
			image: TestimonialSG01,
			name: m['careers_page.testimonial_sg_1_name'](),
			role: m['careers_page.testimonial_sg_1_role'](),
			quote: m['careers_page.testimonial_sg_1_quote']()
		},
		{
			image: TestimonialSG02,
			name: m['careers_page.testimonial_sg_2_name'](),
			role: m['careers_page.testimonial_sg_2_role'](),
			quote: m['careers_page.testimonial_sg_2_quote']()
		},
		{
			image: TestimonialSG03,
			name: m['careers_page.testimonial_sg_3_name'](),
			role: m['careers_page.testimonial_sg_3_role'](),
			quote: m['careers_page.testimonial_sg_3_quote']()
		}
	]);

	let testimonials = $derived(
		$page.data.countryCode === CountryCode.MY ? testimonialsMY : testimonialsSG
	);

	// CTA navigation items with translations
	let ctaItems = $derived([
		{ title: m['careers_page.cta_about_us'](), href: '/our-brand-story', icon: Info },
		{ title: m['careers_page.cta_our_food'](), href: '/menu', icon: UtensilsCrossed },
		{ title: m['careers_page.cta_our_sauces'](), href: '/peri-peri', icon: Droplets },
		{ title: m['careers_page.cta_help_support'](), href: '/faqs', icon: HelpCircle }
	]);
</script>

<svelte:head>
	<title>{m['careers_page.title']()}</title>
</svelte:head>

<svelte:window on:resize={calculateClipPath} />

<div class="bg-background">
	{#if isMobile}
		<!-- ========== MOBILE LAYOUT ========== -->

		<div>
			<!-- Section 1: Hero (Mobile) -->
			<div bind:this={section1} class="relative w-full">
				<img
					src={Career01}
					alt={m['careers_page.alt_hero']()}
					class="h-full w-full object-cover brightness-50"
				/>
				<div class="absolute inset-0 flex items-center justify-center">
					<h1 class="-rotate-3 text-center font-brand text-[52px] leading-none text-white">
						{m['careers_page.hero_title_1']()}<br />{m['careers_page.hero_title_2']()}
					</h1>
				</div>
			</div>

			<!-- Section 2: Work at Nando's (Mobile - Text overlay on image) -->
			<div bind:this={section2} class="relative w-full">
				<img
					src={Career02}
					alt={m['careers_page.alt_work']()}
					class="h-full w-full object-cover brightness-50"
				/>
				<div class="absolute inset-0 flex flex-col items-center justify-center px-6">
					<h2 class="mb-6 -rotate-3 text-center font-brand text-[40px] leading-[96%] text-white">
						{m['careers_page.work_title_1']()}
						{m['careers_page.work_title_2']()}
					</h2>
					<p class="text-center text-[18px] leading-[150%] text-white">
						{m['careers_page.work_description']()}
					</p>
				</div>
			</div>

			<!-- Section 3: Why Nando's? (Mobile - Text overlay on image) -->
			<div bind:this={section3} class="relative w-full">
				<img
					src={Career03}
					alt={m['careers_page.alt_why']()}
					class="h-full w-full object-cover brightness-50"
				/>
				<div class="absolute inset-0 flex flex-col items-center justify-center px-6">
					<h2 class="mb-6 -rotate-3 text-center font-brand text-[40px] leading-[96%] text-white">
						{m['careers_page.why_title_1']()}
						{m['careers_page.why_title_2']()}
					</h2>
					<p class="text-center text-[18px] leading-[150%] text-white">
						{m['careers_page.why_description']()}
					</p>
				</div>
			</div>
		</div>

		<!-- Section 4: Nandoca Stories (Mobile - Carousel) -->
		<div bind:this={section4} class="relative w-full">
			<div class="absolute inset-0">
				<img
					src={Career04}
					alt={m['careers_page.alt_stories']()}
					class="h-full w-full object-cover brightness-50"
				/>
			</div>
			<div class="relative flex flex-col items-center justify-start pt-8 pb-8">
				<h2 class="mb-6 -rotate-3 px-6 text-center font-brand text-[40px] leading-[96%] text-white">
					{m['careers_page.stories_title']()}
				</h2>

				<!-- Fade carousel -->
				<div class="w-full px-6 pb-4">
					<div
						class="relative w-full"
						ontouchstart={handleTestimonialTouchStart}
						ontouchmove={handleTestimonialTouchMove}
						ontouchend={handleTestimonialTouchEnd}
					>
						{#each testimonials as testimonial, index (testimonial.name)}
							<div
								class="flex w-full flex-col rounded-2xl bg-black/70 p-6 text-center backdrop-blur-sm transition-opacity duration-1000 {index ===
								currentTestimonialIndex
									? 'opacity-100'
									: 'absolute inset-0 opacity-0'}"
							>
								<img
									src={testimonial.image}
									alt={testimonial.name}
									class="mx-auto mb-4 h-20 w-20 rounded-full object-cover"
								/>
								<p class="mb-4 flex-1 text-[18px] leading-[150%] text-white">
									"{testimonial.quote}"
								</p>
								<p class="mb-4 text-[18px] leading-[150%] font-bold text-white">
									– {testimonial.name}, {testimonial.role}
								</p>

								<!-- Carousel navigation inside card -->
								<div class="mt-auto flex w-full items-center justify-between">
									<!-- Left arrow -->
									<button
										onclick={prevTestimonial}
										class="h-10 w-10"
										aria-label="Previous testimonial"
									>
										<img src={ArrowLeft} alt="" class="h-full w-full" />
									</button>

									<!-- Dot indicators -->
									<div class="flex items-center gap-2">
										{#each testimonials as _, dotIndex (dotIndex)}
											<button
												onclick={() => {
													currentTestimonialIndex = dotIndex;
												}}
												aria-label="Go to testimonial {dotIndex + 1}"
											>
												{#if currentTestimonialIndex === dotIndex}
													<img src={ActiveCarousel} alt="" class="h-3" />
												{:else}
													<div class="h-3 w-3 rounded-full bg-white/40"></div>
												{/if}
											</button>
										{/each}
									</div>

									<!-- Right arrow -->
									<button onclick={nextTestimonial} class="h-10 w-10" aria-label="Next testimonial">
										<img src={ArrowRight} alt="" class="h-full w-full" />
									</button>
								</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>

		<div>
			<!-- Section 5: The Nando's Family (Mobile) -->
			<div bind:this={section5} class="relative w-full">
				<img
					src={Career05}
					alt={m['careers_page.alt_family']()}
					class="h-full w-full object-cover"
				/>
				<div class="absolute inset-0 flex items-center justify-center px-6">
					<div class="w-full rounded-2xl bg-black/70 p-6 backdrop-blur-sm">
						<h2 class="mb-4 -rotate-3 text-center font-brand text-[40px] leading-[96%] text-white">
							{m['careers_page.family_title_1']()}
							{m['careers_page.family_title_2']()}
						</h2>
						<p class="text-center text-[18px] leading-[150%] text-white">
							{m['careers_page.family_description']()}
						</p>
					</div>
				</div>
			</div>

			<!-- Section 6: Our Nandocas (Mobile) -->
			<div bind:this={section6} class="relative w-full">
				<img
					src={Career06}
					alt={m['careers_page.alt_nandocas']()}
					class="h-full w-full object-cover"
				/>
				<div class="absolute inset-0 flex items-center justify-center px-6">
					<div class="w-full rounded-2xl bg-black/70 p-6 backdrop-blur-sm">
						<h2 class="mb-4 -rotate-3 text-center font-brand text-[40px] leading-[96%] text-white">
							{m['careers_page.nandocas_title']()}
						</h2>
						<p class="text-center text-[18px] leading-[150%] text-white">
							{m['careers_page.nandocas_description']()}
						</p>
					</div>
				</div>
			</div>

			<!-- Section 7: Are you ready? CTA (Mobile) -->
			<div
				bind:this={section7}
				class="relative flex w-full flex-col items-center justify-center bg-black bg-cover bg-center bg-no-repeat py-[20%] bg-blend-lighten"
				style="background-image: url('{ParticleBg}');"
			>
				<div class="px-6">
					<h2 class="mb-8 text-center text-[40px] leading-none font-bold text-white">
						{m['careers_page.cta_title']()}
					</h2>

					<!-- Join us now button -->
					<div class="flex justify-center">
						<a
							href={careersUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="flex items-center justify-center gap-2 rounded-full bg-white py-2 pr-2 pl-5 text-2xl leading-none font-bold text-black transition-colors hover:underline md:py-3 md:pr-3.5 md:pl-6"
						>
							{m['careers_page.cta_button']()}
							<img
								src={BaselineArrowRight}
								alt=""
								class="h-10 w-10 transition-all group-hover:invert"
							/>
						</a>
					</div>
				</div>
				<!-- Edge Pattern -->
				<div class="absolute bottom-0 left-0 w-full">
					<img src={MobileEdgePattern} alt="" class="w-full" aria-hidden="true" />
				</div>
			</div>
		</div>
	{:else}
		<!-- ========== DESKTOP LAYOUT ========== -->

		<div>
			<!-- Section 1: Hero -->
			<div bind:this={section1} class="section-1 relative w-full py-[20%]">
				<div class="absolute inset-0">
					<img
						src={Career01}
						alt={m['careers_page.alt_hero']()}
						class="h-full w-full object-cover brightness-50"
					/>
				</div>
				<div class="flex items-center justify-center">
					<h1
						class="title -rotate-3 text-center font-brand text-[clamp(52px,6.5vw,130px)] text-white"
					>
						{m['careers_page.hero_title_1']()}<br />{m['careers_page.hero_title_2']()}
					</h1>
				</div>
			</div>

			<!-- Section 2: Work at Nando's -->
			<div
				bind:this={section2}
				class="section-2 grid h-fit w-full grid-cols-2 bg-orange-400 bg-cover bg-center bg-no-repeat bg-blend-lighten"
				style="background-image: url('{ParticleBg}');"
			>
				<div class="flex aspect-square flex-col items-center justify-center px-16">
					<h2
						class="title mb-6 -rotate-3 text-center font-brand text-5xl text-black lg:text-[80px] xl:text-[112px]"
					>
						{m['careers_page.work_title_1']()}<br />{m['careers_page.work_title_2']()}
					</h2>
					<p class="text text-center text-base text-black lg:text-lg xl:text-2xl">
						{m['careers_page.work_description']()}
					</p>
				</div>
				<div class="aspect-square h-full w-full">
					<img
						src={Career02}
						alt={m['careers_page.alt_work']()}
						class="h-full w-full object-cover"
					/>
				</div>
			</div>

			<!-- Section 3: Why Nando's? -->
			<div bind:this={section3} class="section-3 grid h-fit w-full grid-cols-2 bg-[#1affc5]">
				<div class="aspect-square h-full w-full">
					<img
						src={Career03}
						alt={m['careers_page.alt_why']()}
						class="h-full w-full object-cover"
					/>
				</div>
				<div class="flex aspect-square flex-col items-center justify-center px-16">
					<h2
						class="title mb-6 -rotate-3 text-center font-brand text-5xl text-black lg:text-[80px] xl:text-[112px]"
					>
						{m['careers_page.why_title_1']()}<br />{m['careers_page.why_title_2']()}
					</h2>
					<p class="text text-center text-base text-black lg:text-lg xl:text-2xl">
						{m['careers_page.why_description']()}
					</p>
				</div>
			</div>
		</div>

		<!-- Section 4: Nandoca Stories -->
		<div bind:this={section4} class="section-4 relative h-fit w-full">
			<div class="absolute inset-0">
				<img
					src={Career04}
					alt={m['careers_page.alt_stories']()}
					class="h-full w-full object-cover brightness-50"
				/>
			</div>
			<div class="relative flex flex-col items-center justify-start pt-30 pb-12">
				<h2
					class="title mb-6 -rotate-3 px-6 text-center font-brand text-5xl text-white lg:text-[80px] xl:text-[112px]"
				>
					{m['careers_page.stories_title']()}
				</h2>

				<!-- Desktop: Grid layout -->
				<div class="grid max-w-6xl grid-cols-3 items-stretch gap-6 px-6 lg:pt-8">
					{#each testimonials as testimonial (testimonial.name)}
						<div class="flex flex-col rounded-2xl bg-black/70 p-6 text-center backdrop-blur-sm">
							<img
								src={testimonial.image}
								alt={testimonial.name}
								class="mx-auto mb-4 h-24 w-24 rounded-full object-cover"
							/>
							<p class="mb-4 flex-1 text-xl leading-[1.4] font-normal text-white">
								"{testimonial.quote}"
							</p>
							<p class="mt-auto text-xl leading-[1.4] font-bold text-white">
								– {testimonial.name}, {testimonial.role}
							</p>
						</div>
					{/each}
				</div>
			</div>
		</div>

		<div class="clip-container">
			<!-- Section 5: The Nando's Family -->
			<div bind:this={section5} class="section-5 relative aspect-2/1 w-full">
				<img
					src={Career05}
					alt={m['careers_page.alt_family']()}
					class="h-full w-full object-cover"
				/>
				<div class="absolute inset-0 flex items-center justify-end px-16">
					<div class="max-w-2xl rounded-2xl bg-black/70 p-8 backdrop-blur-sm">
						<h2 class="title mb-4 text-center font-brand text-5xl text-white lg:text-[80px]">
							{m['careers_page.family_title_1']()}<br />{m['careers_page.family_title_2']()}
						</h2>
						<p class="text text-base text-white lg:text-lg xl:text-2xl">
							{m['careers_page.family_description']()}
						</p>
					</div>
				</div>
			</div>

			<!-- Section 6: Our Nandocas -->
			<div bind:this={section6} class="section-6 relative aspect-2/1 w-full">
				<img
					src={Career06}
					alt={m['careers_page.alt_nandocas']()}
					class="h-full w-full object-cover"
				/>
				<div class="absolute inset-0 flex items-center px-16">
					<div class="max-w-2xl rounded-2xl bg-black/70 p-8 backdrop-blur-sm">
						<h2 class="title mb-4 text-center font-brand text-5xl text-white lg:text-[80px]">
							{m['careers_page.nandocas_title']()}
						</h2>
						<p class="text text-base text-white lg:text-lg xl:text-2xl">
							{m['careers_page.nandocas_description']()}
						</p>
					</div>
				</div>
			</div>

			<!-- Section 7: Are you ready? CTA -->
			<div
				bind:this={section7}
				class="section-7 relative flex aspect-3/1 w-full flex-col items-center justify-center bg-black bg-cover bg-center bg-no-repeat py-[20%] bg-blend-lighten"
				style="background-image: url('{ParticleBg}');"
			>
				<div class="px-6">
					<h2 class="mb-8 text-center text-[32px] leading-none font-bold text-white md:text-[48px]">
						{m['careers_page.cta_title']()}
					</h2>

					<!-- Join us now button -->
					<div class="mb-12 flex justify-center">
						<a
							href={careersUrl}
							target="_blank"
							rel="noopener noreferrer"
							class="flex items-center justify-center gap-2 rounded-full bg-white py-2 pr-2 pl-5 text-2xl leading-none font-bold text-black transition-colors hover:underline md:py-3 md:pr-3.5 md:pl-6"
						>
							{m['careers_page.cta_button']()}
							<img src={BaselineArrowRight} alt="" class="h-6 w-6" />
						</a>
					</div>
				</div>
				<!-- Edge Pattern -->
				<div class="absolute bottom-0 left-0 w-full">
					<img src={EdgePattern} alt="" class="w-full" aria-hidden="true" />
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	/* Typography */
	.title {
		line-height: 1.1;
	}
	.text {
		line-height: 1.6;
	}
</style>
