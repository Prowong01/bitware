<script lang="ts">
	import * as m from '$lib/paraglide/messages';

	// Import images
	import Chicken from '$lib/assets/images/gsc/chicken.png';
	import VectorPattern from '$lib/assets/images/gsc/hero-vector.png';
	import VectorPatternMobile from '$lib/assets/images/gsc/hero-mobile-vector.png';
	import InnunandosBg from '$lib/assets/images/gsc/innunandos-bg.jpg';
	import VideoBg from '$lib/assets/images/gsc/video-bg.png';
	import GscChickenBg from '$lib/assets/images/gsc/gsc-chicken-bg.png';
	import BgWhiteVector from '$lib/assets/images/gsc/bg-white-vector.png';
	import BgWhiteVectorMobile from '$lib/assets/images/gsc/bg-mobile-white-vector.png';
	import AppBg from '$lib/assets/images/gsc/app-bg.png';
	import AppBgMobile from '$lib/assets/images/gsc/app-mobile-bg.png';
	import AppStoreIcon from '$lib/assets/icons/app-store.svg';
	import GooglePlayIcon from '$lib/assets/icons/google-play.svg';
	import RedFlameIcon from '$lib/assets/icons/red-flame.svg';
	import IgcPeople from '$lib/assets/images/gsc/igc/people.jpg';
	import MobileIgcPeople from '$lib/assets/images/gsc/igc/people mobile.png';
	import LineOne from '$lib/assets/images/gsc/line-1.png';
	import LineTwo from '$lib/assets/images/gsc/line-2.png';
	import LineThree from '$lib/assets/images/gsc/line-3.png';
	import LineFour from '$lib/assets/images/gsc/line-4.png';
	import LineFive from '$lib/assets/images/gsc/line-5.png';
	import MobileLineOne from '$lib/assets/images/gsc/mobile-line-1.png';
	import MobileLineTwo from '$lib/assets/images/gsc/mobile-line-2.png';
	import MobileLineThree from '$lib/assets/images/gsc/mobile-line-3.png';
	import MobileLineFour from '$lib/assets/images/gsc/mobile-line-4.png';
	import MobileLineFive from '$lib/assets/images/gsc/mobile-line-5.png';

	// Get data from server
	let { data } = $props();

	let section2: HTMLElement;
	let section3: HTMLElement;
	let section4: HTMLElement | null = $state(null);
	let section5: HTMLElement | null = $state(null);
	let section6: HTMLElement | null = $state(null);

	// Import video
	import HeroVideo from '$lib/assets/videos/gsc-hero.mp4';
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { CountryCode, FabState } from '$lib/types/enum.js';
	import { fabState } from '$lib/store.js';

	// State for click-based chicken rotation
	let rotatingContainer: HTMLElement | null = $state(null);
	let rotationAngle = $state(0);
	let pointCircle: HTMLElement | null = $state(null);
	let pointLine: HTMLElement | null = $state(null);
	let mobilePointLine: HTMLElement | null = $state(null);
	let pointLabel: HTMLElement | null = $state(null);
	let mobilePointLabel: HTMLElement | null = $state(null);
	let line1: HTMLImageElement | null = $state(null);
	let mobileLine1: HTMLImageElement | null = $state(null);
	let label1: HTMLDivElement | null = $state(null);
	let mobileLabel1: HTMLDivElement | null = $state(null);
	let line2: HTMLImageElement | null = $state(null);
	let mobileLine2: HTMLImageElement | null = $state(null);
	let label2: HTMLDivElement | null = $state(null);
	let mobileLabel2: HTMLDivElement | null = $state(null);
	let line3: HTMLImageElement | null = $state(null);
	let mobileLine3: HTMLImageElement | null = $state(null);
	let label3: HTMLDivElement | null = $state(null);
	let mobileLabel3: HTMLDivElement | null = $state(null);
	let line4: HTMLImageElement | null = $state(null);
	let mobileLine4: HTMLImageElement | null = $state(null);
	let label4: HTMLDivElement | null = $state(null);
	let mobileLabel4: HTMLDivElement | null = $state(null);
	let line5: HTMLImageElement | null = $state(null);
	let mobileLine5: HTMLImageElement | null = $state(null);
	let label5: HTMLDivElement | null = $state(null);
	let mobileLabel5: HTMLDivElement | null = $state(null);

	// Track which scroll thresholds have triggered rotation
	let triggeredThresholds = $state<Set<number>>(new Set());

	// Click to rotate chicken - spins and changes image
	function rotateChicken(threshold: number, backwards = false) {
		if (backwards) {
			if (threshold === 0.2) {
				rotationAngle += 72;
				pointCircle!.style.transform = 'translate(700%, 650%)';
				pointLabel!.style.bottom = '-210%';
				pointLabel!.style.right = '84%';
				line1!.classList.remove('h-0', 'w-0', 'opacity-0');
				label1!.classList.remove('h-0', 'w-0', 'opacity-0');
				line2!.classList.add('h-0', 'w-0', 'opacity-0');
				label2!.classList.add('h-0', 'w-0', 'opacity-0');
				pointLine!.style.width = '600%';
				pointLine!.style.transform = 'translateY(-100%)';
				pointLine!.style.top = '50%';
				pointLine!.style.right = 'auto';
				pointLine!.style.left = '100%';

				mobileLine1!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLabel1!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLine2!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLabel2!.classList.add('h-0', 'w-0', 'opacity-0');
				mobilePointLabel!.style.bottom = '100%';
				mobilePointLabel!.style.right = '0%';
				mobilePointLine!.style.width = '600%';
				mobilePointLine!.style.transform = 'translateY(-100%)';
				mobilePointLine!.style.top = '50%';
				mobilePointLine!.style.right = 'auto';
				mobilePointLine!.style.left = '100%';

				return;
			} else if (threshold === 0.3) {
				rotationAngle += 72;
				pointCircle!.style.transform = 'translate(1000%, 635%)';
				pointLabel!.style.bottom = '90%';
				pointLabel!.style.right = '85%';
				line2!.classList.remove('h-0', 'w-0', 'opacity-0');
				label2!.classList.remove('h-0', 'w-0', 'opacity-0');
				line3!.classList.add('h-0', 'w-0', 'opacity-0');
				label3!.classList.add('h-0', 'w-0', 'opacity-0');
				pointLine!.style.width = '750%';
				pointLine!.style.transform = 'translateY(-100%)';
				pointLine!.style.top = '50%';
				pointLine!.style.right = '100%';
				pointLine!.style.left = 'auto';

				mobileLine2!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLabel2!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLine3!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLabel3!.classList.add('h-0', 'w-0', 'opacity-0');
				mobilePointLabel!.style.bottom = '100%';
				mobilePointLabel!.style.right = '45%';
				mobilePointLine!.style.width = '600%';
				mobilePointLine!.style.transform = 'translateY(-100%)';
				mobilePointLine!.style.top = '0%';
				mobilePointLine!.style.right = 'auto';
				mobilePointLine!.style.left = '-30%';

				return;
			} else if (threshold === 0.4) {
				rotationAngle += 72;
				pointCircle!.style.transform = 'translate(1130%, 635%)';
				pointLabel!.style.bottom = '98%';
				pointLabel!.style.right = '-85%';
				line3!.classList.remove('h-0', 'w-0', 'opacity-0');
				label3!.classList.remove('h-0', 'w-0', 'opacity-0');
				line4!.classList.add('h-0', 'w-0', 'opacity-0');
				label4!.classList.add('h-0', 'w-0', 'opacity-0');
				pointLine!.style.width = '130%';
				pointLine!.style.transform = 'translateY(-100%)';
				pointLine!.style.top = '50%';
				pointLine!.style.right = '100%';
				pointLine!.style.left = 'auto';

				mobileLine3!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLabel3!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLine4!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLabel4!.classList.add('h-0', 'w-0', 'opacity-0');
				mobilePointLabel!.style.bottom = '100%';
				mobilePointLabel!.style.right = '60%';
				mobilePointLine!.style.width = '600%';
				mobilePointLine!.style.transform = 'translateY(-100%)';
				mobilePointLine!.style.top = '57%';
				mobilePointLine!.style.right = 'auto';
				mobilePointLine!.style.left = '-120%';

				return;
			} else if (threshold === 0.5) {
				rotationAngle += 72;
				pointCircle!.style.transform = 'translate(1230%, 900%)';
				pointLabel!.style.bottom = '99%';
				pointLabel!.style.right = '-170%';
				line4!.classList.remove('h-0', 'w-0', 'opacity-0');
				label4!.classList.remove('h-0', 'w-0', 'opacity-0');
				line5!.classList.add('h-0', 'w-0', 'opacity-0');
				label5!.classList.add('h-0', 'w-0', 'opacity-0');
				pointLine!.style.width = '350%';
				pointLine!.style.transform = 'translateY(-100%)';
				pointLine!.style.top = '50%';
				pointLine!.style.right = 'auto';
				pointLine!.style.left = '100%';

				mobileLine4!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLabel4!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLine5!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLabel5!.classList.add('h-0', 'w-0', 'opacity-0');
				mobilePointLabel!.style.bottom = '100%';
				mobilePointLabel!.style.right = '45%';
				mobilePointLine!.style.width = '600%';
				mobilePointLine!.style.transform = 'translateY(-100%)';
				mobilePointLine!.style.top = '0%';
				mobilePointLine!.style.right = 'auto';
				mobilePointLine!.style.left = '-260%';

				return;
			}
			return;
		} else {
			if (threshold === 0.2) {
				rotationAngle -= 72;
				pointCircle!.style.transform = 'translate(1000%, 635%)';
				pointLabel!.style.bottom = '90%';
				pointLabel!.style.right = '85%';
				line1!.classList.add('h-0', 'w-0', 'opacity-0');
				label1!.classList.add('h-0', 'w-0', 'opacity-0');
				line2!.classList.remove('h-0', 'w-0', 'opacity-0');
				label2!.classList.remove('h-0', 'w-0', 'opacity-0');
				pointLine!.style.width = '750%';
				pointLine!.style.transform = 'translateY(-100%)';
				pointLine!.style.top = '50%';
				pointLine!.style.right = '100%';
				pointLine!.style.left = 'auto';

				mobileLine1!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLabel1!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLine2!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLabel2!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobilePointLabel!.style.bottom = '100%';
				mobilePointLabel!.style.right = '45%';
				mobilePointLine!.style.width = '600%';
				mobilePointLine!.style.transform = 'translateY(-100%)';
				mobilePointLine!.style.top = '0%';
				mobilePointLine!.style.right = 'auto';
				mobilePointLine!.style.left = '-30%';

				return;
			} else if (threshold === 0.3) {
				rotationAngle -= 72;
				pointCircle!.style.transform = 'translate(1130%, 635%)';
				pointLabel!.style.bottom = '98%';
				pointLabel!.style.right = '-85%';
				line2!.classList.add('h-0', 'w-0', 'opacity-0');
				label2!.classList.add('h-0', 'w-0', 'opacity-0');
				line3!.classList.remove('h-0', 'w-0', 'opacity-0');
				label3!.classList.remove('h-0', 'w-0', 'opacity-0');
				pointLine!.style.width = '130%';
				pointLine!.style.transform = 'translateY(-100%)';
				pointLine!.style.top = '50%';
				pointLine!.style.right = '100%';
				pointLine!.style.left = 'auto';

				mobileLine2!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLabel2!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLine3!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLabel3!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobilePointLabel!.style.bottom = '100%';
				mobilePointLabel!.style.right = '60%';
				mobilePointLine!.style.width = '600%';
				mobilePointLine!.style.transform = 'translateY(-100%)';
				mobilePointLine!.style.top = '57%';
				mobilePointLine!.style.right = 'auto';
				mobilePointLine!.style.left = '-120%';

				return;
			} else if (threshold === 0.4) {
				rotationAngle -= 72;
				pointCircle!.style.transform = 'translate(1230%, 900%)';
				pointLabel!.style.bottom = '99%';
				pointLabel!.style.right = '-170%';
				line3!.classList.add('h-0', 'w-0', 'opacity-0');
				label3!.classList.add('h-0', 'w-0', 'opacity-0');
				line4!.classList.remove('h-0', 'w-0', 'opacity-0');
				label4!.classList.remove('h-0', 'w-0', 'opacity-0');
				pointLine!.style.width = '350%';
				pointLine!.style.transform = 'translateY(-100%)';
				pointLine!.style.top = '50%';
				pointLine!.style.right = 'auto';
				pointLine!.style.left = '100%';

				mobileLine3!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLabel3!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLine4!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLabel4!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobilePointLabel!.style.bottom = '100%';
				mobilePointLabel!.style.right = '45%';
				mobilePointLine!.style.width = '600%';
				mobilePointLine!.style.transform = 'translateY(-100%)';
				mobilePointLine!.style.top = '0%';
				mobilePointLine!.style.right = 'auto';
				mobilePointLine!.style.left = '-260%';

				return;
			} else if (threshold === 0.5) {
				rotationAngle -= 72;
				pointCircle!.style.transform = 'translate(1380%, 735%)';
				pointLabel!.style.bottom = '95%';
				pointLabel!.style.right = '-120%';
				line4!.classList.add('h-0', 'w-0', 'opacity-0');
				label4!.classList.add('h-0', 'w-0', 'opacity-0');
				line5!.classList.remove('h-0', 'w-0', 'opacity-0');
				label5!.classList.remove('h-0', 'w-0', 'opacity-0');
				pointLine!.style.width = '450%';
				pointLine!.style.transform = 'translateY(-100%)';
				pointLine!.style.top = '50%';
				pointLine!.style.right = 'auto';
				pointLine!.style.left = '100%';

				mobileLine4!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLabel4!.classList.add('h-0', 'w-0', 'opacity-0');
				mobileLine5!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobileLabel5!.classList.remove('h-0', 'w-0', 'opacity-0');
				mobilePointLabel!.style.bottom = '98%';
				mobilePointLabel!.style.right = '-50%';
				mobilePointLine!.style.width = '300%';
				mobilePointLine!.style.transform = 'translateY(-100%)';
				mobilePointLine!.style.top = '60%';
				mobilePointLine!.style.right = '100%';
				mobilePointLine!.style.left = 'auto';

				return;
			}
			return;
		}
	}

	const calculateClipPath = () => {
		// 16:9 with 10% diagonal angle
		const angleInRadians = Math.atan((9 * 0.1) / 16);
		const offset = window.innerWidth * Math.tan(angleInRadians);
		// offset is the exact pixel height of the diagonal clip

		// Section 2: clips bottom-right corner up
		// No translateY needed - this is the first clipped section
		const section2Offset = (offset / section2.getBoundingClientRect().height) * 100;
		section2.style.clipPath = `polygon(0 0, 100% 0, 100% ${100 - section2Offset}%, 0 100%)`;

		// Section 3: clips top (both corners) and bottom
		// translateY by -offset to pull up and cover the gap from section 2's bottom clip
		const section3Offset = (offset / section3.getBoundingClientRect().height) * 100;
		section3.style.clipPath = `polygon(0 ${section3Offset}%, 100% 0, 100% ${100 - section3Offset}%, 0 100%)`;
		section3.style.marginTop = `-${offset}px`;

		// Section 4: clips top (both corners) and bottom
		// Cumulative: needs to account for section 2 bottom + section 3 bottom gaps
		if (section4) {
			const section4Offset = (offset / section4.getBoundingClientRect().height) * 100;
			section4.style.clipPath = `polygon(0 ${section4Offset}%, 100% 0, 100% ${100 - section4Offset}%, 0 100%)`;
			section4.style.marginTop = `-${offset}px`;
		}

		// Section 5: clips top and bottom
		// Needs offset * 2 to cover section 4's bottom clip
		if (section5) {
			const section5Offset = (offset / section5.getBoundingClientRect().height) * 100;
			section5.style.clipPath = `polygon(0 ${section5Offset}%, 100% 0, 100% ${100 - section5Offset}%, 0 100%)`;
			section5.style.marginTop = `-${offset * 2}px`;
		}

		// Section 6: clips top only, needs extra margin to cover section 5's bottom clip
		if (section6) {
			const section6Offset = (offset / section6.getBoundingClientRect().height) * 100;
			section6.style.clipPath = `polygon(0 ${section6Offset}%, 100% 0, 100% 100%, 0 100%)`;
			section6.style.marginTop = `-${offset}px`;
		}
	};

	const rotateChickenOnScroll = () => {
		if (!rotatingContainer) return;

		const rect = rotatingContainer.getBoundingClientRect();
		const containerHeight = rect.height;
		const containerTop = rect.top;
		const viewportHeight = window.innerHeight;

		const scrollProgress = (viewportHeight - containerTop) / (containerHeight + viewportHeight);

		const thresholds = [0.2, 0.3, 0.4, 0.5];

		thresholds.forEach((threshold) => {
			if (scrollProgress >= threshold && !triggeredThresholds.has(threshold)) {
				// Mark this threshold as triggered and rotate forward
				triggeredThresholds = new Set([...triggeredThresholds, threshold]);
				rotateChicken(threshold);
			} else if (scrollProgress < threshold && triggeredThresholds.has(threshold)) {
				// Remove threshold and rotate backwards when scrolling back up
				const newSet = new Set(triggeredThresholds);
				newSet.delete(threshold);
				triggeredThresholds = newSet;
				rotateChicken(threshold, true);
			}
		});
	};

	onMount(() => {
		calculateClipPath();

		fabState.set(FabState.ORDER);
	});
</script>

<svelte:window onresize={calculateClipPath} onscroll={rotateChickenOnScroll} />

<div class="bg-black" style="--clip-offset: clamp(40px, 8vw, 80px);">
	<!-- Section 1: Hero with Video Background -->
	<section class="relative min-h-screen">
		<!-- Video Background Container -->
		<div class="absolute inset-0 overflow-hidden">
			<video autoplay muted loop playsinline class="h-full w-full scale-102 object-cover">
				<source src={HeroVideo} type="video/mp4" />
			</video>
		</div>

		<!-- Hero Content -->
		<div
			class="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center"
		>
			<div class="max-w-4xl">
				<!-- Red Badge -->
				<span
					class="mb-4 inline-block -rotate-3 rounded-[5px] bg-primary px-1.5 py-[3px] text-[clamp(16px,2vw,20px)] font-semibold text-white md:rounded-xl md:px-2 md:py-1"
				>
					{m['gsc_page.hero_badge']()}
				</span>

				<!-- Main Title -->
				<h1 class="-rotate-3 font-brand text-[clamp(50px,8vw,104px)] leading-tight text-white">
					{m['gsc_page.hero_title']()}
				</h1>

				<!-- Subtitle -->
				<p class="mt-6 text-[clamp(18px,3vw,32px)] text-white">
					{m['gsc_page.hero_subtitle']()}
				</p>
			</div>
		</div>

		<!-- Vector Pattern at Bottom -->
		<div class="absolute right-0 -bottom-7 left-0 z-100 lg:-bottom-16">
			<img src={VectorPatternMobile} alt="" class="w-full md:hidden" aria-hidden="true" />
			<img src={VectorPattern} alt="" class="hidden w-full md:block" aria-hidden="true" />
		</div>
	</section>

	<div bind:this={rotatingContainer} class="h-[500vh]">
		<div class="sticky top-0">
			<!-- Section 2: Interactive Rotating Chicken -->
			<section
				bind:this={section2}
				class="relative bg-bottom bg-no-repeat pb-90 md:pb-60 lg:pb-96"
				style="background-image: url('{GscChickenBg}'); background-size: 100% auto;"
			>
				<div class="flex flex-col items-center justify-center px-6 pt-12 md:pt-20">
					<!-- Yellow Badge -->
					<div class="mb-4">
						<span
							class="rounded-md bg-yellow-400 px-4 py-1 text-[clamp(16px,2vw,20px)] font-bold text-black"
						>
							{m['gsc_page.what_makes']()}
						</span>
					</div>

					<!-- Title -->
					<h2 class="mb-8 -rotate-3 text-center font-brand text-[clamp(50px,8vw,112px)] text-white">
						{m['gsc_page.section2_title']()}
					</h2>
				</div>
			</section>

			<!-- Rotating Chicken Image - positioned between sections, not affected by clip-path -->
			<div class="relative z-30 overflow-x-clip">
				<div
					class="chicken-container absolute left-1/2 w-[120vw] -translate-x-1/2 -translate-y-2/3 sm:-translate-y-1/2 md:w-[clamp(250px,50vw,800px)] xl:-translate-y-[45%]"
				>
					<div class="relative aspect-square w-full">
						<div
							bind:this={pointCircle}
							class="absolute top-0 left-0 z-2 h-[5%] w-[5%] rounded-full border border-white bg-transparent transition-transform duration-700 ease-out"
							style="transform: translate(700%, 650%);"
						>
							<div
								bind:this={mobilePointLine}
								class="absolute block md:hidden"
								style="top: 50%; left: 100%; transform:translateY(-100%); width: 600%"
							>
								<img bind:this={mobileLine1} src={MobileLineOne} alt="" class="opacity-100" />
								<img bind:this={mobileLine2} src={MobileLineTwo} alt="" class="h-0 w-0 opacity-0" />
								<img
									bind:this={mobileLine3}
									src={MobileLineThree}
									alt=""
									class="h-0 w-0 opacity-0"
								/>
								<img
									bind:this={mobileLine4}
									src={MobileLineFour}
									alt=""
									class="h-0 w-0 opacity-0"
								/>
								<img
									bind:this={mobileLine5}
									src={MobileLineFive}
									alt=""
									class="h-0 w-0 opacity-0"
								/>
								<div
									bind:this={mobilePointLabel}
									class="absolute -z-1 -rotate-3 text-[clamp(16px,2vw,32px)] leading-[100%] font-bold text-white"
									style="bottom: 100%; right: 0%;"
								>
									<div bind:this={mobileLabel1} class="text-nowrap">
										<div class="rounded-[8px] bg-primary px-4 py-2">Golden-brown perfection</div>
									</div>
									<div bind:this={mobileLabel2} class="h-0 w-0 text-nowrap opacity-0">
										<div class="rounded-[8px] bg-primary px-4 py-2">Even grill marks</div>
									</div>
									<div bind:this={mobileLabel3} class="h-0 w-0 text-nowrap opacity-0">
										<div class="rounded-[8px] bg-primary px-4 py-2">Crispy skin</div>
									</div>
									<div bind:this={mobileLabel4} class="h-0 w-0 text-nowrap opacity-0">
										<div class="rounded-[8px] bg-primary px-4 py-2">Juicy and tender</div>
									</div>
									<div bind:this={mobileLabel5} class="h-0 w-0 text-nowrap opacity-0">
										<div class="rounded-[8px] bg-primary px-4 py-2">
											Basted with PERi-PERi sauce
										</div>
									</div>
								</div>
							</div>
							<div
								bind:this={pointLine}
								class="absolute hidden md:block"
								style="top: 50%; right: 100%; transform: translateY(-50%); width: 600%"
							>
								<img bind:this={line1} src={LineOne} alt="" class="opacity-100" />
								<img bind:this={line2} src={LineTwo} alt="" class="h-0 w-0 opacity-0" />
								<img bind:this={line3} src={LineThree} alt="" class="h-0 w-0 opacity-0" />
								<img bind:this={line4} src={LineFour} alt="" class="h-0 w-0 opacity-0" />
								<img bind:this={line5} src={LineFive} alt="" class="h-0 w-0 opacity-0" />
								<div
									bind:this={pointLabel}
									class="absolute -z-1 -rotate-3 text-[clamp(16px,2vw,32px)] leading-[100%] font-bold text-white"
									style="bottom: -210%; right: 84%;"
								>
									<div
										bind:this={label1}
										class="flex flex-col items-center justify-center gap-1 text-nowrap"
									>
										<div class="rounded-[8px] bg-primary px-4 py-2">Golden-brown</div>
										<div class="rounded-[8px] bg-primary px-4 py-2">perfection</div>
									</div>
									<div bind:this={label2} class="h-0 w-0 text-nowrap opacity-0">
										<div class="rounded-[8px] bg-primary px-4 py-2">Even grill marks</div>
									</div>
									<div bind:this={label3} class="h-0 w-0 text-nowrap opacity-0">
										<div class="rounded-[8px] bg-primary px-4 py-2">Crispy skin</div>
									</div>
									<div bind:this={label4} class="h-0 w-0 text-nowrap opacity-0">
										<div class="rounded-[8px] bg-primary px-4 py-2">Juicy and tender</div>
									</div>
									<div
										bind:this={label5}
										class="flex h-0 w-0 flex-col items-center justify-center gap-1 text-nowrap opacity-0"
									>
										<div class="rounded-[8px] bg-primary px-4 py-2">Basted with</div>
										<div class="rounded-[8px] bg-primary px-4 py-2">PERi-PERi sauce</div>
									</div>
								</div>
							</div>
						</div>
						<div
							class="aspect-square h-full w-full transition-transform duration-700 ease-out"
							style="transform: rotate({rotationAngle}deg)"
						>
							<img
								src={Chicken}
								alt={m['gsc_page.alt_chicken']()}
								class="absolute inset-0 aspect-square h-full w-full object-contain transition-opacity duration-200"
							/>
						</div>
					</div>
				</div>
			</div>

			<!-- Section 3: InnuNando's -->
			<section
				bind:this={section3}
				class="relative -mt-10 bg-cover bg-center bg-no-repeat pt-[7%] md:-mt-12 lg:-mt-15"
				style="background-image: url('{InnunandosBg}')"
			>
				<div class="bg-particle-effect absolute inset-0 z-1"></div>
				<div
					class="z-2 flex flex-col items-center px-6"
					style="padding-top: clamp(128px, 35vw, 400px); padding-bottom: clamp(96px, 12vw, 180px);"
				>
					<!-- 1. Description -->
					<p class="max-w-5xl text-center text-[clamp(18px,1.75vw,32px)] text-white">
						{m['gsc_page.section3_description']()}
					</p>

					{#if page.data.countryCode === CountryCode.MY}
						<!-- 2. White Vector (break out of padding) -->
						<div class="-mx-6 my-8 w-[calc(100%+3rem)] md:my-12">
							<img src={BgWhiteVectorMobile} alt="" class="w-full md:hidden" aria-hidden="true" />
							<img src={BgWhiteVector} alt="" class="hidden w-full md:block" aria-hidden="true" />
						</div>

						<!-- 3. InnuNando's text -->
						<p class="mb-2 text-base font-bold text-white md:text-[40px]">
							{m['gsc_page.innunandos_intro']()}
						</p>
						<h2 class="mb-4 -rotate-3 font-brand text-[clamp(60px,10vw,130px)] text-white">
							{m['gsc_page.innunandos_title']()}
						</h2>
						<p
							class="-rotate-3 rounded-[5px] bg-primary px-1.5 py-px text-center text-[14px] font-bold text-white md:rounded-lg md:px-3 md:py-1 md:text-[32px]"
						>
							{m['gsc_page.innunandos_subtitle']()}
						</p>
					{/if}
				</div>
			</section>
		</div>
	</div>

	{#if page.data.countryCode === CountryCode.MY}
		<!-- Section 4: YouTube Video -->
		<section
			bind:this={section4}
			class="relative bg-cover bg-center bg-no-repeat"
			style="background-image: url('{VideoBg}');"
		>
			<div
				class="flex flex-col items-center justify-center"
				style="padding: clamp(80px, 12vw, 200px) clamp(24px, 5vw, 80px) clamp(112px, 15vw, 180px);"
			>
				<!-- Video Container -->
				<div
					class="relative mx-auto aspect-video w-full max-w-[1440px] overflow-hidden rounded-2xl"
				>
					<iframe
						src="https://www.youtube.com/embed/U4Zjamf1S0Y?si=WK9MFRkIk5TuC73-"
						title="YouTube video player"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
						referrerpolicy="strict-origin-when-cross-origin"
						allowfullscreen
						class="h-full w-full"
					></iframe>
				</div>
			</div>
		</section>
	{/if}

	<section bind:this={section5} class="igc-bg relative min-h-screen bg-no-repeat" style="">
		<div class="bg-particle-effect absolute inset-0 z-1"></div>
		<div class="relative z-2 md:my-12">
			<img src={BgWhiteVectorMobile} alt="" class="w-full md:hidden" aria-hidden="true" />
			<img src={BgWhiteVector} alt="" class="hidden w-full md:block" aria-hidden="true" />
		</div>
		<div class="relative z-2 container mx-auto px-6 pt-32 pb-6 md:pt-48 md:pb-20 lg:px-20 lg:pt-60">
			<!-- Title & Badge - Centered -->
			<div class="mb-8 text-center">
				<h2 class="mb-4 -rotate-3 font-brand text-[clamp(40px,8vw,112px)] leading-[96%] text-white">
					{m['gsc_page.igc_title']()}
				</h2>
				<span
					class="inline-block -rotate-3 rounded-md bg-primary px-4 py-1 text-[clamp(14px,2vw,32px)] leading-[150%] font-bold text-white"
				>
					{m['gsc_page.igc_badge']()}
				</span>
			</div>

			<!-- Two Column Layout -->
			<div
				class="relative z-0 grid grid-cols-1 items-center gap-8 md:z-auto md:grid-cols-2 lg:gap-16"
			>
				<!-- Left: Paragraphs -->
				<div class="space-y-4 text-[clamp(18px,2vw,20px)] text-white">
					<p>{m['gsc_page.igc_p1']()}</p>
					<p>{m['gsc_page.igc_p2']()}</p>
					<p>{m['gsc_page.igc_p3']()}</p>
				</div>

				<!-- Right: Flame with Text Inside (grows upward) -->
				<div
					class="relative -mx-6 flex w-[calc(100%+2.5rem)] items-end justify-center self-end md:mx-0 md:w-auto"
				>
					<div class="relative">
						<img src={RedFlameIcon} alt="" class="w-full md:w-[500px]" aria-hidden="true" />
						<div class="absolute inset-0 flex flex-col items-center justify-center text-center">
							<h3 class="mb-2 text-[clamp(20px,3vw,32px)] font-bold text-white">
								{m['gsc_page.igc_right_title']()}
							</h3>
							<p class="max-w-[280px] text-[clamp(16px,2vw,24px)] text-white">
								{m['gsc_page.igc_right_text']()}
							</p>
						</div>
					</div>
				</div>
			</div>

			<!-- IGC Video -->
			<div class="relative z-10 mt-12 -translate-y-25 md:mt-16 md:translate-y-0 lg:mt-20">
				<div class="relative aspect-video w-full overflow-hidden rounded-2xl">
					<iframe
						src="https://www.youtube.com/embed/MyR3fmApnxY?si=M8vzNv33ioiTkOGc"
						title="YouTube video player"
						allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
						referrerpolicy="strict-origin-when-cross-origin"
						allowfullscreen
						class="h-full w-full"
					></iframe>
				</div>
			</div>
		</div>
	</section>

	<!-- Section 5: Conditional based on isIGC -->
	{#if data.gscSettings?.isIGC}
		<!-- IGC Background Section (when isIGC = true) -->

		<!-- IGC People Image -->
		<div class="-mt-20 w-full overflow-hidden md:-mt-24 lg:-mt-20" bind:this={section6}>
			<img
				src={MobileIgcPeople}
				alt="Nando's grillers"
				class="h-full w-full object-cover md:hidden"
			/>
			<img
				src={IgcPeople}
				alt="Nando's grillers"
				class="hidden h-full w-full object-cover md:block"
			/>
		</div>
	{:else}
		<!-- App Download Section (when isIGC = false) -->
		<section class="relative min-h-screen" style="margin-top: clamp(-96px, -15vw, -80px);">
			<!-- Mobile Background -->
			<div
				class="absolute inset-0 bg-cover bg-center bg-no-repeat md:hidden"
				style="background-image: url('{AppBgMobile}');"
			></div>
			<!-- Desktop Background -->
			<div
				class="absolute inset-0 hidden bg-cover bg-bottom bg-no-repeat md:block"
				style="background-image: url('{AppBg}');"
			></div>

			<div
				class="relative z-10 container grid min-h-screen grid-cols-1 items-start px-6 md:grid-cols-2 md:items-center"
				style="padding-top: clamp(48px, 10vw, 128px); padding-bottom: clamp(48px, 6vw, 80px);"
			>
				<!-- Left: Empty (shows background) -->
				<div class="hidden md:block"></div>

				<!-- Right: Content -->
				<div class="text-center">
					<!-- Badge -->
					<span
						class="mx-auto mb-4 inline-block rounded-[4px] bg-primary px-4 px-[6px] text-[clamp(16px,3vw,32px)] leading-[150%] font-bold text-white md:rounded-[8px] md:px-3"
					>
						{m['gsc_page.app_badge']()}
					</span>

					<!-- Title -->
					<h2
						class="mb-4 -rotate-3 font-brand text-[clamp(48px,8vw,100px)] leading-[90%] text-white"
					>
						{m['gsc_page.app_title']()}
					</h2>

					<!-- Subtitle -->
					<p class="mb-8 text-[clamp(16px,2vw,20px)] text-white">
						{m['gsc_page.app_subtitle']()}
					</p>

					<!-- App Store Buttons -->
					<div class="flex justify-center" style="gap: clamp(8px, 2vw, 16px);">
						<a
							href={page.data.countryCode === CountryCode.MY
								? 'https://apps.apple.com/my/app/nandos-malaysia/id891200254'
								: 'https://apps.apple.com/my/app/nandos-singapore/id891222132'}
							target="_blank"
							rel="noopener noreferrer"
						>
							<img
								src={AppStoreIcon}
								alt="Download on the App Store"
								style="height: clamp(40px, 4vw, 48px);"
							/>
						</a>
						<a
							href={page.data.countryCode === CountryCode.MY
								? 'https://play.google.com/store/apps/details?id=nandos.android.appmy&pcampaignid=web_share'
								: 'https://play.google.com/store/apps/details?id=nandos.android.appsg&pcampaignid=web_share'}
							target="_blank"
							rel="noopener noreferrer"
						>
							<img
								src={GooglePlayIcon}
								alt="Get it on Google Play"
								style="height: clamp(40px, 4vw, 48px);"
							/>
						</a>
					</div>
				</div>
			</div>
		</section>
	{/if}
</div>

<style>
	.igc-bg {
		background:
			/* linear-gradient(0deg, var(--Primary-Black-800, #000000), var(--Primary-Black-800, #000000)), */ linear-gradient(
			180deg,
			#660512 0%,
			rgba(102, 5, 18, 0) 100%
		);
	}
</style>
