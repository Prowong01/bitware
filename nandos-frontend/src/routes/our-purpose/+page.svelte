<script lang="ts">
	import * as m from '$lib/paraglide/messages';

	let section2: HTMLElement;
	let section3: HTMLElement | null = $state(null);
	let section4: HTMLElement | null = $state(null);
	let section5: HTMLElement;
	let section6: HTMLElement;
	let section7: HTMLElement;
	let section8: HTMLElement;

	// Hero image
	import HeroImage from '$lib/assets/images/our_purpose/hero.jpg';

	// Particle background
	import ParticleBg from '$lib/assets/images/particle-bg.png';

	// Charity images
	import Charity1 from '$lib/assets/images/our_purpose/charity-1.jpg';
	import Charity2 from '$lib/assets/images/our_purpose/charity-2.jpg';
	import Charity3 from '$lib/assets/images/our_purpose/charity-3.jpg';

	// Story images
	import Story1 from '$lib/assets/images/our_purpose/story-1.jpg';
	import Story2 from '$lib/assets/images/our_purpose/story-2.jpg';
	import Story3 from '$lib/assets/images/our_purpose/story-3.jpg';

	// Heart background for card back
	import HeartBg from '$lib/assets/images/our_purpose/heart-bg.png';

	// Card background for design cards
	import CardBg from '$lib/assets/images/our_purpose/card_bg.png';

	// Section transition vectors
	import Vector1 from '$lib/assets/images/our_purpose/vector-1.png';
	import Vector1Mobile from '$lib/assets/images/our_purpose/vector-1-mobile.png';
	import Vector2 from '$lib/assets/images/our_purpose/vector-2.png';
	import Vector2Mobile from '$lib/assets/images/our_purpose/vector-2-mobile.png';

	// Purple section background
	import PurpleBg from '$lib/assets/images/our_purpose/purple-bg.png';

	// Design images for 6 flip cards
	import Design1 from '$lib/assets/images/our_purpose/design-1.jpg';

	// Play icon
	import PlayIcon from '$lib/assets/icons/common/play.svg';

	// Carousel icons
	import ArrowLeft from '$lib/assets/icons/careers/arrow-left.svg';
	import ArrowRight from '$lib/assets/icons/careers/arrow-right.svg';
	import ActiveCarousel from '$lib/assets/icons/careers/active-carousel.svg';
	import Design2 from '$lib/assets/images/our_purpose/design-2.jpg';
	import Design3 from '$lib/assets/images/our_purpose/design-3.jpg';
	import Design4 from '$lib/assets/images/our_purpose/design-4.jpg';
	import Design5 from '$lib/assets/images/our_purpose/design-5.jpg';
	import Design6 from '$lib/assets/images/our_purpose/design-6.jpg';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store';
	import { CountryCode, FabState } from '$lib/types/enum';
	import { page } from '$app/state';

	import NewBeginning from '$lib/assets/images/our_purpose/new-beginning.jpg';
	import NewBeginningNoBg from '$lib/assets/images/our_purpose/new-beginning-no-bg.png';
	import ShapingTalent from '$lib/assets/images/our_purpose/shaping-talent.jpg';
	import ShapingTalentNoBg from '$lib/assets/images/our_purpose/shaping-talent-no-bg.png';

	// Flip state management for charity cards (3 cards)
	let flippedCards = $state<boolean[]>([false, false, false]);

	function toggleCard(index: number) {
		flippedCards[index] = !flippedCards[index];
	}

	// Flip state management for design cards (6 cards)
	let flippedDesignCards = $state<boolean[]>([false, false, false, false, false, false]);

	function toggleDesignCard(index: number) {
		flippedDesignCards[index] = !flippedDesignCards[index];
	}

	// Carousel state for design cards on mobile
	let currentDesignCardIndex = $state(0);

	function nextDesignCard() {
		currentDesignCardIndex = (currentDesignCardIndex + 1) % 6;
	}

	function prevDesignCard() {
		currentDesignCardIndex = (currentDesignCardIndex - 1 + 6) % 6;
	}

	// Swipe handling for design cards carousel
	let designTouchStartX = $state(0);
	let designTouchEndX = $state(0);

	function handleDesignTouchStart(e: TouchEvent) {
		designTouchStartX = e.touches[0].clientX;
	}

	function handleDesignTouchMove(e: TouchEvent) {
		designTouchEndX = e.touches[0].clientX;
	}

	function handleDesignTouchEnd() {
		const swipeThreshold = 300;
		const diff = designTouchStartX - designTouchEndX;

		if (Math.abs(diff) > swipeThreshold) {
			if (diff > 0) {
				nextDesignCard();
			} else {
				prevDesignCard();
			}
		}
	}

	// Carousel state for charity cards on mobile
	let currentCharityCardIndex = $state(0);

	function nextCharityCard() {
		currentCharityCardIndex = (currentCharityCardIndex + 1) % 3;
	}

	function prevCharityCard() {
		currentCharityCardIndex = (currentCharityCardIndex - 1 + 3) % 3;
	}

	// Swipe handling for charity cards carousel
	let charityTouchStartX = $state(0);
	let charityTouchEndX = $state(0);

	function handleCharityTouchStart(e: TouchEvent) {
		charityTouchStartX = e.touches[0].clientX;
	}

	function handleCharityTouchMove(e: TouchEvent) {
		charityTouchEndX = e.touches[0].clientX;
	}

	function handleCharityTouchEnd() {
		const swipeThreshold = 300;
		const diff = charityTouchStartX - charityTouchEndX;

		if (Math.abs(diff) > swipeThreshold) {
			if (diff > 0) {
				nextCharityCard();
			} else {
				prevCharityCard();
			}
		}
	}

	const calculateClipPath = () => {
		// 16:9 with 10% diagonal angle
		const angleInRadians = Math.atan((9 * 0.1) / 16);
		const offset = window.innerWidth * Math.tan(angleInRadians);

		const section2Offset = (offset / section2.getBoundingClientRect().height) * 100;
		section2.style.clipPath = `polygon(0 0, 100% 0, 100% ${100 - section2Offset}%, 0 100%)`;

		if (section3) {
			const section3Offset = (offset / section3.getBoundingClientRect().height) * 100;
			section3.style.clipPath = `polygon(0 ${section3Offset}%, 100% 0, 100% ${100 - section3Offset}%, 0 100%)`;
			section3.style.marginTop = `-${offset}px`;
		}

		if (section4) {
			const section4Offset = (offset / section4.getBoundingClientRect().height) * 100;
			section4.style.clipPath = `polygon(0 ${section4Offset}%, 100% 0, 100% ${100 - section4Offset}%, 0 100%)`;
			section4.style.marginTop = `-${offset}px`;
		}

		const section5Offset = (offset / section5.getBoundingClientRect().height) * 100;
		section5.style.clipPath = `polygon(0 ${section5Offset}%, 100% 0, 100% ${100 - section5Offset}%, 0 100%)`;
		section5.style.marginTop = `-${offset}px`;

		const section6Offset = (offset / section6.getBoundingClientRect().height) * 100;
		section6.style.clipPath = `polygon(0 ${section6Offset}%, 100% 0, 100% ${100 - section6Offset}%, 0 100%)`;
		section6.style.marginTop = `-${offset}px`;

		const section7Offset = (offset / section7.getBoundingClientRect().height) * 100;
		section7.style.clipPath = `polygon(0 ${section7Offset}%, 100% 0, 100% ${100 - section7Offset}%, 0 100%)`;
		section7.style.marginTop = `-${offset}px`;

		const section8Offset = (offset / section8.getBoundingClientRect().height) * 100;
		section8.style.clipPath = `polygon(0 ${section8Offset}%, 100% 0, 100% 100%, 0 100%)`;
		section8.style.marginTop = `-${offset}px`;
	};

	onMount(() => {
		fabState.set(FabState.ORDER);

		calculateClipPath();
	});
</script>

<svelte:window on:resize={calculateClipPath} />

<div class="min-h-screen">
	<!-- Section 1: Hero Section -->
	<section class="relative z-10 min-h-[600px] md:min-h-0">
		<img
			src={HeroImage}
			alt="Our Purpose"
			class="absolute inset-0 h-full w-full object-cover md:relative md:h-auto md:w-full"
		/>
		<div class="absolute inset-0 bg-black/60"></div>
		<div
			class="absolute inset-0 flex flex-col items-center justify-center gap-2.5 px-6 pt-16 pb-20 text-center lg:-mt-30"
		>
			<h1 class="-rotate-3 font-brand text-[clamp(50px,calc(31px+7.3vw),136px)] text-white">
				{m['our_purpose_page.hero.title']()}
			</h1>
			<p
				class="-rotate-3 rounded-lg bg-primary px-2 pb-1 text-[clamp(20px,calc(15px+1.15vw),32px)] font-bold text-white"
			>
				{m['our_purpose_page.hero.subtitle']()}
			</p>
			<p class="mt-4 max-w-4xl text-[clamp(16px,calc(10px+1.54vw),32px)] text-white">
				{m['our_purpose_page.hero.paragraph1']()}
			</p>
			<p class="mt-4 max-w-4xl text-[clamp(16px,calc(10px+1.54vw),32px)] text-white">
				{m['our_purpose_page.hero.purpose_statement']()}
				<span class="font-bold">{m['our_purpose_page.hero.purpose_highlight']()}</span><br />
				{m['our_purpose_page.hero.roots']()}
			</p>
		</div>
		<!-- Vector at bottom of section 1 -->
		<img src={Vector1Mobile} alt="" class="absolute bottom-0 left-0 z-20 w-full md:hidden" />
		<img src={Vector1} alt="" class="absolute bottom-0 left-0 z-20 hidden w-full md:block" />
	</section>

	<!-- Section 2: No chuckin' our chicken -->
	<section bind:this={section2} class="relative bg-orange-400 py-16 pb-24 md:py-24 md:pb-32">
		<div class="bg-particle-effect absolute inset-0 z-1"></div>
		<!-- Vector at top of section 2 -->
		<img src={Vector2Mobile} alt="" class="absolute top-0 left-0 z-30 w-full md:hidden" />
		<img src={Vector2} alt="" class="absolute top-0 left-0 z-30 hidden w-full md:block" />

		<div class="relative z-10 container px-[clamp(24px,calc(2vw),80px)]">
			<h2
				class="mb-4 -rotate-2 text-center font-brand text-[clamp(50px,10vw,130px)] leading-[96%] text-black"
			>
				{m['our_purpose_page.charity.section_title']()}
			</h2>

			<!-- 3 Flip Cards - Mobile Carousel -->
			<div class="md:hidden">
				<div
					class="relative h-[480px] w-full"
					ontouchstart={handleCharityTouchStart}
					ontouchmove={handleCharityTouchMove}
					ontouchend={handleCharityTouchEnd}
				>
					<!-- Card 1 -->
					<div
						class="h-full w-full transition-opacity duration-500 {currentCharityCardIndex === 0
							? 'opacity-100'
							: 'pointer-events-none absolute inset-0 opacity-0'}"
					>
						<div class="flip-card flip-card-click h-full w-full rounded-4xl">
							<div class="flip-card-inner h-full w-full" class:flipped={flippedCards[0]}>
								<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-4xl">
									<img src={Charity1} alt="" class="h-full w-full object-cover" />
									<div class="absolute inset-0 flex flex-col items-center p-6 pb-6">
										<div class="flex flex-col items-center pt-[6%]">
											<span
												class="z-10 inline-block rounded bg-[#5CE072] px-2 py-1 text-[22px] leading-[100%] font-bold text-black"
											>
												{m['our_purpose_page.charity.card1_label']()}
											</span>
											<h3
												class="inline-block -rotate-3 rounded-lg bg-black px-2 py-1 font-brand text-[clamp(40px,14vw,60px)] leading-none text-white"
											>
												{m['our_purpose_page.charity.card1_title_line1']()}
											</h3>
											<h3
												class="-mt-[0.5%] inline-block rounded-lg bg-black px-2 py-1 font-brand text-[clamp(40px,14vw,60px)] leading-none text-white"
											>
												{m['our_purpose_page.charity.card1_title_line2']()}
											</h3>
										</div>
										<button
											class="mt-auto cursor-pointer self-center rounded-full bg-white px-6 py-2 text-[20px] font-bold"
											onclick={() => toggleCard(0)}
										>
											{m['our_purpose_page.charity.btn_read_more']()}
										</button>
									</div>
								</div>
								<div
									class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-4xl bg-orange-100 px-5 pt-10 pb-10"
								>
									<img
										src={HeartBg}
										alt=""
										class="pointer-events-none absolute right-0 bottom-0 w-2/3"
									/>
									<div class="relative z-10 flex h-full flex-col gap-2">
										<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
											{m['our_purpose_page.charity.card1_back_title']()}
										</h4>
										<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
											{m['our_purpose_page.charity.card1_back_content']()}
										</p>
										<br />
										<p class="text-[clamp(10px,5vw,20px)] leading-[140%] font-bold text-black">
											{m['our_purpose_page.charity.card1_back_highlight']()}
										</p>
										<button
											class="relative z-20 mt-auto cursor-pointer self-center rounded-[100px] bg-white px-5 py-2 text-[20px] font-bold"
											onclick={() => toggleCard(0)}
											>{m['our_purpose_page.charity.btn_back']()}</button
										>
									</div>
								</div>
							</div>
						</div>
					</div>
					<!-- Card 2 -->
					<div
						class="h-full w-full transition-opacity duration-500 {currentCharityCardIndex === 1
							? 'opacity-100'
							: 'pointer-events-none absolute inset-0 opacity-0'}"
					>
						<div class="flip-card flip-card-click h-full w-full rounded-4xl">
							<div class="flip-card-inner h-full w-full" class:flipped={flippedCards[1]}>
								<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-4xl">
									<img src={Charity2} alt="" class="h-full w-full object-cover" />
									<div class="absolute inset-0 flex flex-col items-center p-6 pb-6">
										<div class="flex flex-1 flex-col items-center justify-center">
											<span
												class="z-10 -mb-2 inline-block w-fit -rotate-3 rounded bg-primary px-2 py-1 text-[24px] leading-[100%] font-bold text-white"
											>
												{m['our_purpose_page.charity.card2_label']()}
											</span>
											<h3
												class="inline-block w-fit rounded-lg bg-black px-2 py-1 font-brand text-[clamp(40px,16vw,80px)] leading-none text-white"
											>
												{m['our_purpose_page.charity.card2_title']()}
											</h3>
										</div>
										<button
											class="cursor-pointer self-center rounded-full bg-white px-6 py-2 text-[20px] font-bold"
											onclick={() => toggleCard(1)}
										>
											{m['our_purpose_page.charity.btn_read_more']()}
										</button>
									</div>
								</div>
								<div
									class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-4xl bg-orange-100 px-5 pt-10 pb-10"
								>
									<img
										src={HeartBg}
										alt=""
										class="pointer-events-none absolute right-0 bottom-0 w-2/3"
									/>
									<div class="relative z-10 flex h-full flex-col gap-2">
										<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
											{m['our_purpose_page.charity.card2_back_title']()}
										</h4>
										<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
											{m['our_purpose_page.charity.card2_back_content']()}
										</p>
										<button
											class="relative z-20 mt-auto cursor-pointer self-center rounded-[100px] bg-white px-5 py-2 text-[20px] font-bold"
											onclick={() => toggleCard(1)}
											>{m['our_purpose_page.charity.btn_back']()}</button
										>
									</div>
								</div>
							</div>
						</div>
					</div>
					<!-- Card 3 -->
					<div
						class="h-full w-full transition-opacity duration-500 {currentCharityCardIndex === 2
							? 'opacity-100'
							: 'pointer-events-none absolute inset-0 opacity-0'}"
					>
						<div class="flip-card flip-card-click h-full w-full rounded-4xl">
							<div class="flip-card-inner h-full w-full" class:flipped={flippedCards[2]}>
								<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-4xl">
									<img src={Charity3} alt="" class="h-full w-full object-cover" />
									<div class="absolute inset-0 flex flex-col items-center justify-end p-6 pb-8">
										<div class="flex flex-col items-center">
											<span
												class="z-10 -mb-2 inline-block rounded bg-[#FFE641] px-2 py-1 text-[20px] leading-[100%] font-bold text-black"
											>
												{m['our_purpose_page.charity.card3_label']()}
											</span>
											<h3
												class="mt-1 inline-block -rotate-3 rounded-lg bg-black px-2 py-1 font-brand text-[clamp(40px,12vw,60px)] leading-none text-white"
											>
												{m['our_purpose_page.charity.card3_title']()}
											</h3>
										</div>
										<button
											class="mt-6 cursor-pointer self-center rounded-full bg-white px-6 py-2 text-[20px] font-bold"
											onclick={() => toggleCard(2)}
										>
											{m['our_purpose_page.charity.btn_read_more']()}
										</button>
									</div>
								</div>
								<div
									class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-4xl bg-orange-100 px-5 pt-10 pb-10"
								>
									<img
										src={HeartBg}
										alt=""
										class="pointer-events-none absolute right-0 bottom-0 w-2/3"
									/>
									<div class="relative z-10 flex h-full flex-col gap-2">
										<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
											{m['our_purpose_page.charity.card3_back_title']()}
										</h4>
										<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
											{m['our_purpose_page.charity.card3_back_content']()}
										</p>
										<button
											class="relative z-20 mt-auto cursor-pointer self-center rounded-[100px] bg-white px-5 py-2 text-[20px] font-bold"
											onclick={() => toggleCard(2)}
											>{m['our_purpose_page.charity.btn_back']()}</button
										>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
				<!-- Navigation: Arrows + Dots -->
				<div class="mt-4 flex items-center justify-between">
					<button
						onclick={prevCharityCard}
						class="h-10 w-10 cursor-pointer"
						aria-label="Previous card"
					>
						<img src={ArrowLeft} alt="" class="h-full w-full" />
					</button>
					<div class="flex items-center gap-2">
						{#each Array(3) as _, i}
							<button
								onclick={() => {
									currentCharityCardIndex = i;
								}}
								aria-label="Go to card {i + 1}"
							>
								{#if currentCharityCardIndex === i}
									<img src={ActiveCarousel} alt="" class="h-3" />
								{:else}
									<div class="h-3 w-3 rounded-full bg-black/40"></div>
								{/if}
							</button>
						{/each}
					</div>
					<button onclick={nextCharityCard} class="h-10 w-10 cursor-pointer" aria-label="Next card">
						<img src={ArrowRight} alt="" class="h-full w-full" />
					</button>
				</div>
			</div>

			<!-- 3 Flip Cards - Desktop Grid -->
			<div class="hidden items-stretch justify-center gap-6 md:flex">
				<!-- Card 1: Text at TOP -->
				<div class="flip-card flip-card-click h-[480px] flex-1 rounded-4xl">
					<div class="flip-card-inner h-full w-full" class:flipped={flippedCards[0]}>
						<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-4xl">
							<img src={Charity1} alt="" class="h-full w-full object-cover" />
							<div class="absolute inset-0 flex flex-col items-center p-6 pb-6">
								<div class="flex flex-col items-center pt-[6%]">
									<span
										class="z-10 inline-block rounded bg-[#5CE072] px-2 py-1 text-[20px] leading-[100%] font-bold text-black"
									>
										{m['our_purpose_page.charity.card1_label']()}
									</span>
									<h3
										class="inline-block -rotate-3 rounded-lg bg-black px-2 py-1 font-brand text-[clamp(22px,12vw,60px)] leading-none text-white"
									>
										{m['our_purpose_page.charity.card1_title_line1']()}
									</h3>
									<h3
										class="-mt-[0.1%] inline-block rounded-lg bg-black px-2 py-1 font-brand text-[clamp(22px,4vw,60px)] leading-none text-white"
									>
										{m['our_purpose_page.charity.card1_title_line2']()}
									</h3>
								</div>
								<button
									class="mt-auto cursor-pointer self-center rounded-full bg-white px-6 py-2 text-[20px] font-bold"
									onclick={() => toggleCard(0)}
								>
									{m['our_purpose_page.charity.btn_read_more']()}
								</button>
							</div>
						</div>
						<div
							class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-4xl bg-orange-100 px-5 pt-10 pb-10"
						>
							<img
								src={HeartBg}
								alt=""
								class="pointer-events-none absolute right-0 bottom-0 w-2/3"
							/>
							<div class="relative z-10 flex h-full flex-col gap-2">
								<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
									{m['our_purpose_page.charity.card1_back_title']()}
								</h4>
								<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] text-black">
									{m['our_purpose_page.charity.card1_back_content']()}
								</p>
								<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] font-bold text-black">
									{m['our_purpose_page.charity.card1_back_highlight']()}
								</p>
								<button
									class="relative z-20 mt-auto cursor-pointer self-center rounded-[100px] bg-white px-5 py-2 text-[20px] font-bold"
									onclick={() => toggleCard(0)}>{m['our_purpose_page.charity.btn_back']()}</button
								>
							</div>
						</div>
					</div>
				</div>

				<!-- Card 2: Text at CENTER -->
				<div class="flip-card flip-card-click h-[480px] flex-1 rounded-4xl">
					<div class="flip-card-inner h-full w-full" class:flipped={flippedCards[1]}>
						<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-4xl">
							<img src={Charity2} alt="" class="h-full w-full object-cover" />
							<div class="absolute inset-0 flex flex-col items-center p-6 pb-6">
								<div class="flex flex-1 flex-col items-center justify-center">
									<span
										class="z-10 -mb-2 inline-block w-fit -rotate-3 rounded bg-primary px-2 py-1 text-[clamp(24px,5vw,32px)] leading-[100%] font-bold text-white"
									>
										{m['our_purpose_page.charity.card2_label']()}
									</span>
									<h3
										class="inline-block w-fit rounded-lg bg-black px-2 py-1 font-brand text-[clamp(28px,6vw,80px)] leading-none text-white"
									>
										{m['our_purpose_page.charity.card2_title']()}
									</h3>
								</div>
								<button
									class="cursor-pointer self-center rounded-full bg-white px-6 py-2 text-[20px] font-bold"
									onclick={() => toggleCard(1)}
								>
									{m['our_purpose_page.charity.btn_read_more']()}
								</button>
							</div>
						</div>
						<div
							class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-4xl bg-orange-100 px-5 pt-10 pb-10"
						>
							<img
								src={HeartBg}
								alt=""
								class="pointer-events-none absolute right-0 bottom-0 w-2/3"
							/>
							<div class="relative z-10 flex h-full flex-col gap-2">
								<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
									{m['our_purpose_page.charity.card2_back_title']()}
								</h4>
								<p class="text-[18px] leading-relaxed text-black">
									{m['our_purpose_page.charity.card2_back_content']()}
								</p>
								<button
									class="relative z-20 mt-auto cursor-pointer self-center rounded-[100px] bg-white px-5 py-2 text-[20px] font-bold"
									onclick={() => toggleCard(1)}>{m['our_purpose_page.charity.btn_back']()}</button
								>
							</div>
						</div>
					</div>
				</div>

				<!-- Card 3: Text at BOTTOM -->
				<div class="flip-card flip-card-click h-[480px] flex-1 rounded-4xl">
					<div class="flip-card-inner h-full w-full" class:flipped={flippedCards[2]}>
						<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-4xl">
							<img src={Charity3} alt="" class="h-full w-full object-cover" />
							<div class="absolute inset-0 flex flex-col items-center justify-end p-6 pb-6">
								<div class="flex flex-col items-center">
									<span
										class="z-10 -mb-2 inline-block rounded bg-[#FFE641] px-2 py-1 text-[20px] leading-[100%] font-bold text-black"
									>
										{m['our_purpose_page.charity.card3_label']()}
									</span>
									<h3
										class="mt-1 inline-block -rotate-3 rounded-lg bg-black px-2 py-1 font-brand text-[clamp(22px,5vw,50px)] leading-none text-white"
									>
										{m['our_purpose_page.charity.card3_title']()}
									</h3>
								</div>
								<button
									class="mt-6 cursor-pointer self-center rounded-full bg-white px-6 py-2 text-[20px] font-bold"
									onclick={() => toggleCard(2)}
								>
									{m['our_purpose_page.charity.btn_read_more']()}
								</button>
							</div>
						</div>
						<div
							class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-4xl bg-orange-100 px-5 pt-10 pb-10"
						>
							<img
								src={HeartBg}
								alt=""
								class="pointer-events-none absolute right-0 bottom-0 w-2/3"
							/>
							<div class="relative z-10 flex h-full flex-col gap-2">
								<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
									{m['our_purpose_page.charity.card3_back_title']()}
								</h4>
								<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] text-black">
									{m['our_purpose_page.charity.card3_back_content']()}
								</p>
								<button
									class="relative z-20 mt-auto cursor-pointer self-center rounded-[100px] bg-white px-5 py-2 text-[20px] font-bold"
									onclick={() => toggleCard(2)}>{m['our_purpose_page.charity.btn_back']()}</button
								>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</section>

	{#if page.data.countryCode === CountryCode.SG}
		<!-- Section 3: Singapore Specific Content - New Beginnings -->
		<section bind:this={section3} class="relative bg-tertiary">
			<div class="relative grid xl:grid-cols-2">
				<div
					class="relative z-10 hidden aspect-square flex-col items-center justify-center overflow-hidden px-6 text-center xl:flex"
				>
					<div class="w-full rounded-[40px] bg-black/75 p-6 text-center lg:max-w-3xl">
						<h3
							class="-rotate-2 text-center font-brand text-[clamp(26px,4vw,69px)] leading-[100%] text-white"
						>
							{m['our_purpose_page.new_beginnings.title']()}
						</h3>
						<p class="mt-4 text-[clamp(14px,1vw,18px)] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.new_beginnings.paragraph1']()}
						</p>
						<p class="mt-4 text-[clamp(14px,1vw,18px)] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.new_beginnings.paragraph2']()}
						</p>
						<p class="mt-4 text-[clamp(14px,1vw,18px)] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.new_beginnings.paragraph3']()}
						</p>
					</div>
				</div>
				<div class="relative aspect-square h-full w-full">
					<div class="absolute right-[-8%] bottom-[-7%] z-2 hidden w-[126%] xl:block">
						<img src={NewBeginningNoBg} alt="New Beginning No Background" class="w-full" />
					</div>
					<img src={NewBeginning} alt="New Beginning" class="h-full w-full object-cover" />
					<div
						class="absolute top-1/2 left-1/2 z-2 w-full -translate-1/2 rounded-[40px] bg-black/75 p-6 text-center lg:max-w-3xl xl:hidden"
					>
						<h3
							class="-rotate-2 text-center font-brand text-[clamp(26px,4vw,69px)] leading-[100%] text-white"
						>
							{m['our_purpose_page.new_beginnings.title']()}
						</h3>
						<p class="mt-4 text-[clamp(14px,1vw,18px)] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.new_beginnings.paragraph1']()}
						</p>
						<p class="mt-4 text-[clamp(14px,1vw,18px)] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.new_beginnings.paragraph2']()}
						</p>
						<p class="mt-4 text-[clamp(14px,1vw,18px)] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.new_beginnings.paragraph3']()}
						</p>
					</div>
				</div>
			</div>
		</section>

		<!-- Section 4: Singapore Specific Content - Shaping Talents -->
		<section bind:this={section4} class="relative bg-[#7245A6]">
			<div class="relative grid xl:grid-cols-2">
				<div class="relative aspect-square h-full w-full">
					<div class="absolute bottom-[-1.3%] left-[-0.3%] z-2 hidden w-[118%] xl:block">
						<img src={ShapingTalentNoBg} alt="New Beginning No Background" class="w-full" />
					</div>
					<img src={ShapingTalent} alt="New Beginning" class="h-full w-full object-cover" />
					<div
						class="absolute top-1/2 left-1/2 z-2 w-full -translate-1/2 rounded-[40px] bg-black/75 p-6 text-center lg:max-w-3xl xl:hidden"
					>
						<h3
							class="-rotate-2 text-center font-brand text-[clamp(26px,4vw,69px)] leading-[100%] text-white"
						>
							{m['our_purpose_page.shaping_talents.title']()}
						</h3>
						<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.shaping_talents.paragraph1']()}
						</p>
						<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.shaping_talents.paragraph2']()}
						</p>
					</div>
				</div>
				<div
					class="relative z-10 hidden aspect-square flex-col items-center justify-center overflow-hidden px-6 text-center xl:flex"
				>
					<div class="w-full rounded-[40px] bg-black/75 p-6 text-center lg:max-w-3xl">
						<h3
							class="-rotate-2 text-center font-brand text-[clamp(26px,4vw,69px)] leading-[100%] text-white"
						>
							{m['our_purpose_page.shaping_talents.title']()}
						</h3>
						<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.shaping_talents.paragraph1']()}
						</p>
						<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
							{m['our_purpose_page.shaping_talents.paragraph2']()}
						</p>
					</div>
				</div>
			</div>
		</section>
	{/if}

	<!-- Section 5: Art with a heart -->
	<section bind:this={section5} class="relative py-40">
		<img src={Story1} alt="" class="absolute inset-0 h-full w-full object-cover" />
		<div class="relative z-10 flex flex-col items-center justify-center px-6 text-center">
			<div class="w-full rounded-[40px] bg-black/75 p-6 lg:max-w-3xl">
				<h2
					class="-rotate-2 text-center font-brand text-[clamp(26px,calc(20px+4.5vw),88px)] leading-[100%] text-white"
				>
					{m['our_purpose_page.art.title']()}
				</h2>
				<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
					{m['our_purpose_page.art.content']()}
				</p>
			</div>
		</div>
	</section>

	<!-- Section 6: Story 2 (Text on RIGHT) -->
	<section bind:this={section6} class="relative py-40">
		<img src={Story2} alt="" class="absolute inset-0 h-full w-full object-cover" />
		<div
			class="relative z-10 flex flex-col items-center justify-center px-6 lg:h-full lg:items-end lg:px-24"
		>
			<div class="w-full rounded-[40px] bg-black/75 p-6 text-center lg:max-w-3xl">
				<h3
					class="-rotate-2 text-center font-brand text-[clamp(26px,calc(20px+4vw),80px)] leading-[100%] text-white"
				>
					{m['our_purpose_page.collection.title']()}
				</h3>
				<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
					{m['our_purpose_page.collection.paragraph1']()}
				</p>
				<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
					{m['our_purpose_page.collection.paragraph2']()}
				</p>
			</div>
		</div>
	</section>

	<!-- Section 7: Story 3 (Text on LEFT) -->
	<section bind:this={section7} class="relative py-40">
		<img src={Story3} alt="" class="absolute inset-0 h-full w-full object-cover" />
		<div
			class="relative z-10 flex flex-col items-center justify-center px-6 lg:h-full lg:items-start lg:px-24"
		>
			<div class="w-full rounded-[40px] bg-black/75 p-6 text-center lg:max-w-3xl">
				<h3
					class="-rotate-2 text-center font-brand text-[clamp(26px,calc(25px+2.5vw),65px)] leading-[100%] text-white"
				>
					{m['our_purpose_page.creativity.title']()}
				</h3>
				<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
					{m['our_purpose_page.creativity.paragraph1']()}
				</p>
				<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
					{m['our_purpose_page.creativity.paragraph2']()}
				</p>
				<p class="mt-4 text-[18px] leading-relaxed text-white md:text-[20px]">
					{m['our_purpose_page.creativity.paragraph3_prefix']()}
					<a href="https://houseunionblock.co.za/pages/about-us" target="_blank" class="underline"
						>{m['our_purpose_page.creativity.spier_link']()}</a
					>{m['our_purpose_page.creativity.paragraph3_suffix']()}
				</p>
			</div>
		</div>
	</section>

	<!-- Section 8: Purple Section with Flip Cards -->
	<section
		bind:this={section8}
		class="relative -mt-20 overflow-visible pt-32 pb-16 md:-mt-32 md:pt-40 md:pb-24"
	>
		<div class="mx-auto max-w-[1440px]">
			<!-- Purple background with vectors included -->
			<img src={PurpleBg} alt="" class="absolute inset-0 h-full w-full object-cover" />

			<div class="relative z-20 px-[clamp(24px,calc(10px+5vw),80px)]">
				<h2
					class="mb-4 -rotate-3 text-center font-brand text-[clamp(64px,10vw,130px)] leading-[90%] text-black"
				>
					{m['our_purpose_page.design.section_title']()}
				</h2>
				<p class="mx-auto mb-12 max-w-4xl text-center text-[18px] text-black md:text-[24px]">
					{m['our_purpose_page.design.section_subtitle']()}
				</p>

				<!-- 6 Flip Cards - Mobile Carousel -->
				<div class="px-6 md:hidden">
					<div
						class="relative mx-auto aspect-[0.85] max-w-[1440px]"
						ontouchstart={handleDesignTouchStart}
						ontouchmove={handleDesignTouchMove}
						ontouchend={handleDesignTouchEnd}
					>
						<!-- Card 1 -->
						<div
							class="h-full w-full transition-opacity duration-500 {currentDesignCardIndex === 0
								? 'opacity-100'
								: 'pointer-events-none absolute inset-0 opacity-0'}"
						>
							<div class="flip-card flip-card-click h-full w-full rounded-2xl">
								<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[0]}>
									<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-2xl">
										<img src={Design1} alt="" class="h-full w-full object-cover" />
										<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
											<div class="flex flex-1 flex-col items-center justify-center">
												<div class="relative">
													<span
														class="relative z-10 ml-[10%] rounded-md bg-black px-1.5 py-1 text-[28px] font-bold whitespace-nowrap text-white"
													>
														{m['our_purpose_page.design.card1_label']()}
													</span>
													<h3
														class="-mt-[6%] -rotate-3 rounded-lg bg-primary px-3 py-4 font-brand text-[clamp(48px,14vw,90px)] leading-none text-white"
													>
														{m['our_purpose_page.design.card1_title']()}
													</h3>
												</div>
											</div>
											<button
												class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(0)}
											>
												{m['our_purpose_page.design.btn_read_more']()}
											</button>
										</div>
									</div>
									<div
										class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
									>
										<img
											src={CardBg}
											alt=""
											class="pointer-events-none absolute right-0 bottom-0 w-2/3"
										/>
										<div class="relative z-10 flex h-full flex-col gap-2">
											<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
												{m['our_purpose_page.design.card1_back_title']()}
											</h4>
											<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
												{m['our_purpose_page.design.card1_back_content']()}
											</p>
											<button
												class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(0)}
												>{m['our_purpose_page.design.btn_back']()}</button
											>
										</div>
									</div>
								</div>
							</div>
						</div>
						<!-- Card 2 -->
						<div
							class="h-full w-full transition-opacity duration-500 {currentDesignCardIndex === 1
								? 'opacity-100'
								: 'pointer-events-none absolute inset-0 opacity-0'}"
						>
							<div class="flip-card flip-card-click h-full w-full rounded-2xl">
								<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[1]}>
									<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-2xl">
										<img src={Design2} alt="" class="h-full w-full object-cover" />
										<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
											<div class="flex flex-1 flex-col items-center justify-center">
												<h3
													class="-rotate-3 text-center font-brand text-[clamp(48px,14vw,90px)] leading-none text-white"
												>
													{m['our_purpose_page.design.card2_title']()}
												</h3>
											</div>
											<button
												class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(1)}
											>
												{m['our_purpose_page.design.btn_read_more']()}
											</button>
										</div>
									</div>
									<div
										class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
									>
										<img
											src={CardBg}
											alt=""
											class="pointer-events-none absolute right-0 bottom-0 w-2/3"
										/>
										<div class="relative z-10 flex h-full flex-col gap-2">
											<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
												{m['our_purpose_page.design.card2_back_title']()}
											</h4>
											<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
												{m['our_purpose_page.design.card2_back_content']()}
											</p>
											<button
												class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(1)}
												>{m['our_purpose_page.design.btn_back']()}</button
											>
										</div>
									</div>
								</div>
							</div>
						</div>
						<!-- Card 3 -->
						<div
							class="h-full w-full transition-opacity duration-500 {currentDesignCardIndex === 2
								? 'opacity-100'
								: 'pointer-events-none absolute inset-0 opacity-0'}"
						>
							<div class="flip-card flip-card-click h-full w-full rounded-2xl">
								<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[2]}>
									<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-2xl">
										<img src={Design3} alt="" class="h-full w-full object-cover" />
										<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
											<div class="flex flex-1 flex-col items-center justify-center pt-5">
												<div class="relative flex flex-col items-center">
													<span
														class="relative z-10 -rotate-3 rounded-[6px] bg-[#FFE641] px-1.5 py-1 text-[clamp(12px,5vw,28px)] font-bold whitespace-nowrap text-black"
													>
														{m['our_purpose_page.design.card3_label']()}
													</span>
													<h3
														class="-mt-[6%] -rotate-3 rounded-[10px] bg-black px-2 py-3 font-brand text-[clamp(48px,15vw,100px)] leading-none text-white"
													>
														{m['our_purpose_page.design.card3_title']()}
													</h3>
												</div>
											</div>
											<button
												class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(2)}
											>
												{m['our_purpose_page.design.btn_read_more']()}
											</button>
										</div>
									</div>
									<div
										class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
									>
										<img
											src={CardBg}
											alt=""
											class="pointer-events-none absolute right-0 bottom-0 w-2/3"
										/>
										<div class="relative z-10 flex h-full flex-col gap-2">
											<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
												{m['our_purpose_page.design.card3_back_title']()}
											</h4>
											<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
												{m['our_purpose_page.design.card3_back_content']()}
											</p>
											<button
												class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(2)}
												>{m['our_purpose_page.design.btn_back']()}</button
											>
										</div>
									</div>
								</div>
							</div>
						</div>
						<!-- Card 4 -->
						<div
							class="h-full w-full transition-opacity duration-500 {currentDesignCardIndex === 3
								? 'opacity-100'
								: 'pointer-events-none absolute inset-0 opacity-0'}"
						>
							<div class="flip-card flip-card-click h-full w-full rounded-2xl">
								<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[3]}>
									<div class="flip-card-front absolute inset-0 overflow-y-auto rounded-2xl">
										<img src={Design4} alt="" class="h-full w-full object-cover" />
										<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
											<div class="flex flex-1 flex-col items-center justify-center pt-5">
												<div class="relative flex flex-col items-center">
													<span
														class="relative z-10 rounded-[6px] bg-[#FA579F] px-1.5 py-1 text-[clamp(12px,5vw,32px)] font-bold whitespace-nowrap text-black"
													>
														{m['our_purpose_page.design.card4_label']()}
													</span>
													<h3
														class="-mt-[6%] -rotate-3 rounded-[10px] bg-black px-2 py-3 font-brand text-[clamp(48px,15vw,100px)] leading-none text-white"
													>
														{m['our_purpose_page.design.card4_title']()}
													</h3>
												</div>
											</div>
											<button
												class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(3)}
											>
												{m['our_purpose_page.design.btn_read_more']()}
											</button>
										</div>
									</div>
									<div
										class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
									>
										<img
											src={CardBg}
											alt=""
											class="pointer-events-none absolute right-0 bottom-0 w-2/3"
										/>
										<div class="relative z-10 flex h-full flex-col gap-2">
											<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
												{m['our_purpose_page.design.card4_back_title']()}
											</h4>
											<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
												{m['our_purpose_page.design.card4_back_content']()}
											</p>
											<button
												class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(3)}
												>{m['our_purpose_page.design.btn_back']()}</button
											>
										</div>
									</div>
								</div>
							</div>
						</div>
						<!-- Card 5 -->
						<div
							class="h-full w-full transition-opacity duration-500 {currentDesignCardIndex === 4
								? 'opacity-100'
								: 'pointer-events-none absolute inset-0 opacity-0'}"
						>
							<div class="flip-card flip-card-click h-full w-full rounded-2xl">
								<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[4]}>
									<div class="flip-card-front absolute inset-0 overflow-hidden rounded-2xl">
										<img src={Design5} alt="" class="h-full w-full object-cover" />
										<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
											<div class="flex flex-1 flex-col items-center justify-center">
												<div class="relative flex flex-col items-center">
													<span
														class="relative z-10 -rotate-3 rounded-[6px] bg-[#97FF85] px-1.5 py-1 text-[clamp(12px,5vw,25px)] font-bold whitespace-nowrap text-black"
													>
														{m['our_purpose_page.design.card5_label']()}
													</span>
													<h3
														class="-mt-[6%] rounded-[10px] bg-black px-2 py-3 font-brand text-[clamp(48px,15vw,76px)] leading-none text-white"
													>
														{m['our_purpose_page.design.card5_title']()}
													</h3>
												</div>
											</div>
											<button
												class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(4)}
											>
												{m['our_purpose_page.design.btn_read_more']()}
											</button>
										</div>
									</div>
									<div
										class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
									>
										<img
											src={CardBg}
											alt=""
											class="pointer-events-none absolute right-0 bottom-0 w-2/3"
										/>
										<div class="relative z-10 flex h-full flex-col gap-2">
											<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
												{m['our_purpose_page.design.card5_back_title']()}
											</h4>
											<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
												{m['our_purpose_page.design.card5_back_content']()}
											</p>
											<button
												class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(4)}
												>{m['our_purpose_page.design.btn_back']()}</button
											>
										</div>
									</div>
								</div>
							</div>
						</div>
						<!-- Card 6 -->
						<div
							class="h-full w-full transition-opacity duration-500 {currentDesignCardIndex === 5
								? 'opacity-100'
								: 'pointer-events-none absolute inset-0 opacity-0'}"
						>
							<div class="flip-card flip-card-click h-full w-full rounded-2xl">
								<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[5]}>
									<div class="flip-card-front absolute inset-0 overflow-hidden rounded-2xl">
										<img src={Design6} alt="" class="h-full w-full object-cover" />
										<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
											<div class="flex flex-1 flex-col items-center justify-center">
												<div class="relative flex flex-col items-center">
													<span
														class="relative z-10 -rotate-3 rounded-[6px] bg-[#FF7DFF] px-1.5 py-1 text-[28px] font-bold whitespace-nowrap text-black"
													>
														{m['our_purpose_page.design.card6_label']()}
													</span>
													<h3
														class="-mt-[6%] rounded-[10px] bg-black px-2 py-3 font-brand text-[82px] leading-none text-white"
													>
														{m['our_purpose_page.design.card6_title']()}
													</h3>
												</div>
											</div>
											<button
												class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(5)}
											>
												{m['our_purpose_page.design.btn_read_more']()}
											</button>
										</div>
									</div>
									<div
										class="flip-card-back absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
									>
										<img
											src={CardBg}
											alt=""
											class="pointer-events-none absolute right-0 bottom-0 w-2/3"
										/>
										<div class="relative z-10 flex h-full flex-col gap-2">
											<h4 class="text-[clamp(12px,6vw,24px)] leading-[120%] font-bold text-black">
												{m['our_purpose_page.design.card6_back_title']()}
											</h4>
											<p class="text-[clamp(10px,5vw,20px)] leading-[140%] text-black">
												{m['our_purpose_page.design.card6_back_content']()}
											</p>
											<button
												class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[16px] font-bold"
												onclick={() => toggleDesignCard(5)}
												>{m['our_purpose_page.design.btn_back']()}</button
											>
										</div>
									</div>
								</div>
							</div>
						</div>
					</div>
					<!-- Navigation: Arrows + Dots -->
					<div class="mt-4 flex items-center justify-between">
						<button
							onclick={prevDesignCard}
							class="h-10 w-10 cursor-pointer"
							aria-label="Previous card"
						>
							<img src={ArrowLeft} alt="" class="h-full w-full" />
						</button>
						<div class="flex items-center gap-2">
							{#each Array(6) as _, i}
								<button
									onclick={() => {
										currentDesignCardIndex = i;
									}}
									aria-label="Go to card {i + 1}"
								>
									{#if currentDesignCardIndex === i}
										<img src={ActiveCarousel} alt="" class="h-3" />
									{:else}
										<div class="h-3 w-3 rounded-full bg-black/40"></div>
									{/if}
								</button>
							{/each}
						</div>
						<button
							onclick={nextDesignCard}
							class="h-10 w-10 cursor-pointer"
							aria-label="Next card"
						>
							<img src={ArrowRight} alt="" class="h-full w-full" />
						</button>
					</div>
				</div>

				<!-- 6 Flip Cards Grid - Desktop Only -->
				<div class="hidden gap-6 md:grid md:grid-cols-3">
					<!-- Card 1: Seeing PERi-red -->
					<div class="flip-card flip-card-click aspect-[0.85] rounded-2xl">
						<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[0]}>
							<div class="flip-card-front absolute inset-0 overflow-hidden rounded-2xl">
								<img src={Design1} alt="" class="h-full w-full object-cover" />
								<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
									<div class="flex flex-1 flex-col items-center justify-center">
										<div class="relative">
											<span
												class="relative z-10 ml-[10%] rounded-md bg-black px-1.5 py-1 text-[clamp(16px,2vw,28px)] leading-[100%] font-bold whitespace-nowrap text-white"
											>
												{m['our_purpose_page.design.card1_label']()}
											</span>
											<h3
												class="-mt-[6%] -rotate-3 rounded-lg bg-primary px-3 py-4 font-brand text-[clamp(40px,5vw,80px)] leading-none text-white"
											>
												{m['our_purpose_page.design.card1_title']()}
											</h3>
										</div>
									</div>
									<button
										class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(0)}
									>
										{m['our_purpose_page.design.btn_read_more']()}
									</button>
								</div>
							</div>
							<div
								class="flip-card-back no-scrollbar absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
							>
								<img
									src={CardBg}
									alt=""
									class="pointer-events-none absolute right-0 bottom-0 w-2/3"
								/>
								<div class="relative z-10 flex h-full flex-col gap-2">
									<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
										{m['our_purpose_page.design.card1_back_title']()}
									</h4>
									<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] text-black">
										{m['our_purpose_page.design.card1_back_content']()}
									</p>
									<button
										class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(0)}
										>{m['our_purpose_page.design.btn_back']()}</button
									>
								</div>
							</div>
						</div>
					</div>

					<!-- Card 2: There is a pattern -->
					<div class="flip-card flip-card-click aspect-[0.85] rounded-2xl">
						<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[1]}>
							<div class="flip-card-front absolute inset-0 overflow-hidden rounded-2xl">
								<img src={Design2} alt="" class="h-full w-full object-cover" />
								<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
									<div class="flex flex-1 flex-col items-center justify-center">
										<h3
											class="-rotate-3 text-center font-brand text-[clamp(32px,4.5vw,70px)] leading-none text-white"
										>
											{m['our_purpose_page.design.card2_title']()}
										</h3>
									</div>
									<button
										class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(1)}
									>
										{m['our_purpose_page.design.btn_read_more']()}
									</button>
								</div>
							</div>
							<div
								class="flip-card-back no-scrollbar absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
							>
								<img
									src={CardBg}
									alt=""
									class="pointer-events-none absolute right-0 bottom-0 w-2/3"
								/>
								<div class="relative z-10 flex h-full flex-col gap-2">
									<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
										{m['our_purpose_page.design.card2_back_title']()}
									</h4>
									<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] text-black">
										{m['our_purpose_page.design.card2_back_content']()}
									</p>
									<button
										class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(1)}
										>{m['our_purpose_page.design.btn_back']()}</button
									>
								</div>
							</div>
						</div>
					</div>

					<!-- Card 3: The write stuff -->
					<div class="flip-card flip-card-click aspect-[0.85] rounded-2xl">
						<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[2]}>
							<div class="flip-card-front absolute inset-0 overflow-hidden rounded-2xl">
								<img src={Design3} alt="" class="h-full w-full object-cover" />
								<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
									<div class="flex flex-1 flex-col items-center justify-center pt-5">
										<div class="relative flex flex-col items-center">
											<span
												class="relative z-10 -rotate-3 rounded-[6px] bg-[#FFE641] px-1.5 py-1 text-[clamp(18px,2vw,30px)] leading-[100%] font-bold whitespace-nowrap text-black"
											>
												{m['our_purpose_page.design.card3_label']()}
											</span>
											<h3
												class="-mt-[6%] -rotate-3 rounded-[10px] bg-black px-2 py-3 font-brand text-[clamp(40px,6vw,80px)] leading-none text-white"
											>
												{m['our_purpose_page.design.card3_title']()}
											</h3>
										</div>
									</div>
									<button
										class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(2)}
									>
										{m['our_purpose_page.design.btn_read_more']()}
									</button>
								</div>
							</div>
							<div
								class="flip-card-back no-scrollbar absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
							>
								<img
									src={CardBg}
									alt=""
									class="pointer-events-none absolute right-0 bottom-0 w-2/3"
								/>
								<div class="relative z-10 flex h-full flex-col gap-2">
									<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
										{m['our_purpose_page.design.card3_back_title']()}
									</h4>
									<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] text-black">
										{m['our_purpose_page.design.card3_back_content']()}
									</p>
									<button
										class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(2)}
										>{m['our_purpose_page.design.btn_back']()}</button
									>
								</div>
							</div>
						</div>
					</div>

					<!-- Card 4: A plate with a story -->
					<div class="flip-card flip-card-click aspect-[0.85] rounded-2xl">
						<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[3]}>
							<div class="flip-card-front absolute inset-0 overflow-hidden rounded-2xl">
								<img src={Design4} alt="" class="h-full w-full object-cover" />
								<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
									<div class="flex flex-1 flex-col items-center justify-center pt-5">
										<div class="relative flex translate-y-[15%] flex-col items-center">
											<span
												class="relative z-10 rounded-[6px] bg-[#FA579F] px-1.5 py-1 text-[clamp(18px,2vw,32px)] leading-[100%] font-bold whitespace-nowrap text-black"
											>
												{m['our_purpose_page.design.card4_label']()}
											</span>
											<h3
												class="-mt-[6%] -rotate-3 rounded-[10px] bg-black px-2 py-3 font-brand text-[clamp(38px,6vw,90px)] leading-none text-white"
											>
												{m['our_purpose_page.design.card4_title']()}
											</h3>
										</div>
									</div>
									<button
										class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(3)}
									>
										{m['our_purpose_page.design.btn_read_more']()}
									</button>
								</div>
							</div>
							<div
								class="flip-card-back no-scrollbar absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
							>
								<img
									src={CardBg}
									alt=""
									class="pointer-events-none absolute right-0 bottom-0 w-2/3"
								/>
								<div class="relative z-10 flex h-full flex-col gap-2">
									<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
										{m['our_purpose_page.design.card4_back_title']()}
									</h4>
									<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] text-black">
										{m['our_purpose_page.design.card4_back_content']()}
									</p>
									<button
										class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(3)}
										>{m['our_purpose_page.design.btn_back']()}</button
									>
								</div>
							</div>
						</div>
					</div>

					<!-- Card 5: Menus with meaning -->
					<div class="flip-card flip-card-click aspect-[0.85] rounded-2xl">
						<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[4]}>
							<div class="flip-card-front absolute inset-0 overflow-hidden rounded-2xl">
								<img src={Design5} alt="" class="h-full w-full object-cover" />
								<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
									<div class="flex flex-1 flex-col items-center justify-center">
										<div class="relative flex translate-y-[15%] flex-col items-center">
											<span
												class="relative z-10 -rotate-3 rounded-[6px] bg-[#97FF85] px-1.5 py-1 text-[clamp(18px,2vw,25px)] leading-[100%] font-bold whitespace-nowrap text-black"
											>
												{m['our_purpose_page.design.card5_label']()}
											</span>
											<h3
												class="-mt-[6%] rounded-[10px] bg-black px-2 py-3 font-brand text-[clamp(30px,5vw,80px)] leading-none text-white"
											>
												{m['our_purpose_page.design.card5_title']()}
											</h3>
										</div>
									</div>
									<button
										class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(4)}
									>
										{m['our_purpose_page.design.btn_read_more']()}
									</button>
								</div>
							</div>
							<div
								class="flip-card-back no-scrollbar absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
							>
								<img
									src={CardBg}
									alt=""
									class="pointer-events-none absolute right-0 bottom-0 w-2/3"
								/>
								<div class="relative z-10 flex h-full flex-col gap-2">
									<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
										{m['our_purpose_page.design.card5_back_title']()}
									</h4>
									<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] text-black">
										{m['our_purpose_page.design.card5_back_content']()}
									</p>
									<button
										class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(4)}
										>{m['our_purpose_page.design.btn_back']()}</button
									>
								</div>
							</div>
						</div>
					</div>

					<!-- Card 6: Nando's music -->
					<div class="flip-card flip-card-click aspect-[0.85] rounded-2xl">
						<div class="flip-card-inner h-full w-full" class:flipped={flippedDesignCards[5]}>
							<div class="flip-card-front absolute inset-0 overflow-hidden rounded-2xl">
								<img src={Design6} alt="" class="h-full w-full object-cover" />
								<div class="absolute inset-0 flex flex-col items-center p-4 pb-6">
									<div class="flex flex-1 flex-col items-center justify-center">
										<div class="relative flex translate-y-[15%] flex-col items-center">
											<span
												class="relative z-10 -rotate-3 rounded-[6px] bg-[#FF7DFF] px-1.5 py-1 text-[clamp(18px,2vw,28px)] leading-[100%] font-bold whitespace-nowrap text-black"
											>
												{m['our_purpose_page.design.card6_label']()}
											</span>
											<h3
												class="-mt-[6%] rounded-[10px] bg-black px-2 py-3 font-brand text-[clamp(40px,calc(32px+2.5vw),58px)] leading-none text-white"
											>
												{m['our_purpose_page.design.card6_title']()}
											</h3>
										</div>
									</div>
									<button
										class="mt-auto cursor-pointer rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(5)}
									>
										{m['our_purpose_page.design.btn_read_more']()}
									</button>
								</div>
							</div>
							<div
								class="flip-card-back no-scrollbar absolute inset-0 flex flex-col overflow-y-auto rounded-2xl bg-[#ECD6FF] px-10 py-6"
							>
								<img
									src={CardBg}
									alt=""
									class="pointer-events-none absolute right-0 bottom-0 w-2/3"
								/>
								<div class="relative z-10 flex h-full flex-col gap-2">
									<h4 class="text-[clamp(12px,2vw,24px)] leading-[120%] font-bold text-black">
										{m['our_purpose_page.design.card6_back_title']()}
									</h4>
									<p class="text-[clamp(10px,1.4vw,20px)] leading-[140%] text-black">
										{m['our_purpose_page.design.card6_back_content']()}
									</p>
									<button
										class="mt-auto cursor-pointer self-center rounded-full bg-white px-5 py-2 text-[14px] font-bold md:text-[16px]"
										onclick={() => toggleDesignCard(5)}
										>{m['our_purpose_page.design.btn_back']()}</button
									>
								</div>
							</div>
						</div>
					</div>
				</div>

				<!-- Learn about our brand story button -->
				<div class="mt-8 mb-16 flex justify-center px-6">
					<a
						href="/our-brand-story"
						class="flex cursor-pointer items-center gap-6 rounded-full bg-black px-6 pt-3 pb-3 text-[clamp(16px,2vw,20px)] font-bold text-white hover:underline md:text-[24px]"
					>
						{m['our_purpose_page.design.cta_brand_story']()}
						<img src={PlayIcon} alt="" class="h-3.5 w-2" />
					</a>
				</div>
			</div>
		</div>
	</section>
</div>

<style>
	/* Flip card animation */
	.flip-card {
		perspective: 1000px;
	}

	.flip-card-inner {
		position: relative;
		transition: transform 0.6s;
		transform-style: preserve-3d;
	}

	/* Click-based flip for Section 2 cards */
	.flip-card-inner.flipped {
		transform: rotateY(180deg);
	}

	/* Disable pointer events on front when flipped */
	.flip-card-inner.flipped .flip-card-front {
		pointer-events: none;
	}

	/* Hover-based flip for Section 6 cards only (not click-only cards) */
	.flip-card:not(.flip-card-click):hover .flip-card-inner:not(.flipped) {
		transform: rotateY(180deg);
	}

	.flip-card-front,
	.flip-card-back {
		-webkit-backface-visibility: hidden;
		backface-visibility: hidden;
	}

	/* Back is hidden by default, no pointer events */
	.flip-card-back {
		transform: rotateY(180deg);
		pointer-events: none;
	}

	/* Enable pointer events on back when flipped */
	.flip-card-inner.flipped .flip-card-back {
		pointer-events: auto;
	}
</style>
