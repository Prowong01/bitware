<script lang="ts">
	import { fabState } from '$lib/store';
	import { FabState } from '$lib/types/enum';
	import { DotLottieSvelte } from '@lottiefiles/dotlottie-svelte';
	import type { DotLottie } from '@lottiefiles/dotlottie-svelte';
	import { onMount } from 'svelte';
	import FlyingChilis from '$lib/assets/images/brand/Flying Chillies.png';
	import BlackVector from '$lib/assets/images/brand/Pattern.svg';
	import MobileBlackVector from '$lib/assets/images/brand/Mobile Pattern.svg';
	import Section3Bg from '$lib/assets/images/brand/Section 3 Bg.jpg';
	import BaselineArrowRight from '$lib/assets/icons/careers/baseline-arrow-right.svg';
	import PlayIcon from '$lib/assets/icons/common/play.svg';
	import PeriVector from '$lib/assets/images/brand/peri-vector.svg';
	import MobilePeriVector from '$lib/assets/images/brand/mobile-peri-vector.svg';
	import SemiTransparentFlame from '$lib/assets/images/brand/semi-transparent-flame.svg';
	import NandosMascot from "$lib/assets/images/brand/Nando's Logos.png";
	import YellowChiliHeart from '$lib/assets/images/brand/Animated Heart.png';
	import YellowChili from '$lib/assets/images/brand/Yellow Chili.png';
	import MapChilis from '$lib/assets/images/brand/Map Chilli.png';
	import MulticolorChili from '$lib/assets/images/brand/Vector.png';
	import ActiveCarousel from '$lib/assets/icons/careers/active-carousel.svg';
	import { breakpoint } from '$lib/store';
	import * as m from '$lib/paraglide/messages';
	import { fadeInOnView } from '$lib/utils/fadeInOnView';

	const labels = [
		{
			title: m['our_brand_story_page.extra_hot_title'](),
			color: '#46230F',
			contrast: '#CE0A24',
			description: m['our_brand_story_page.extra_hot_description']()
		},
		{
			title: m['our_brand_story_page.hot_title'](),
			color: '#CE0A24',
			contrast: '#FFE641',
			description: m['our_brand_story_page.hot_description']()
		},
		{
			title: m['our_brand_story_page.mild_title'](),
			color: '#FAA500',
			contrast: '#FAFA00',
			description: m['our_brand_story_page.mild_description']()
		},
		{
			title: m['our_brand_story_page.lemon_herb_title'](),
			color: '#96C31E',
			contrast: '#FFE641',
			description: m['our_brand_story_page.lemon_herb_description']()
		},
		{
			title: m['our_brand_story_page.plainish_title'](),
			color: '#5A642D',
			contrast: '#08D9A7',
			description: m['our_brand_story_page.plainish_description']()
		}
	];

	let clipPathStart = $state('polygon(0 0, 100% 0, 100% 90%, 0% 100%)');
	let clipPathMiddle = $state('polygon(0 10%, 100% 0%, 100% 90%, 0% 100%)');
	let clipPathEnd = $state('polygon(0 10%, 100% 0%, 100% 100%, 0% 90%)');
	let offset = $state(0);
	let offsetPercent = $state(0);
	let section6OffsetPercent = $state(0);
	let mobileSection1: HTMLDivElement | null = $state(null);
	let mobileSection2: HTMLDivElement | null = $state(null);
	let mobileSection3: HTMLDivElement | null = $state(null);
	let mobileSection4: HTMLDivElement | null = $state(null);
	let mobileSection5: HTMLDivElement | null = $state(null);

	let scrollContainer: HTMLDivElement | null = null;
	let scrollContainerMobile: HTMLDivElement | null = null;
	let scrollItem: HTMLDivElement | null = null;
	let scrollItemMobile: HTMLDivElement | null = null;
	let section6: HTMLDivElement | null = null;
	let triggeredThresholds = $state<Set<number>>(new Set());
	let triggeredThresholdsMobile = $state<Set<number>>(new Set());

	let DesktopAnimation: DotLottie | null = $state(null);
	let desktopAnimationContainer: HTMLDivElement | null = null;

	let AnimationOneMobile: DotLottie | null = null;
	let AnimationTwoMobile: DotLottie | null = null;
	let AnimationThreeMobile: DotLottie | null = null;
	let AnimationFourMobile: DotLottie | null = null;
	let AnimationFiveMobile: DotLottie | null = null;

	let isAnimationOneCompleted = $state(false);
	let isAnimationOneMobileCompleted = $state(false);
	let isAnimationTwoMobileCompleted = $state(false);
	let isAnimationThreeMobileCompleted = $state(false);
	let isAnimationFourMobileCompleted = $state(false);
	let isAnimationFiveMobileCompleted = $state(false);
	let isAnimationFiveCompleted = $state(false);

	let section2Triggered = $state(false);
	let section2Paragraph1: HTMLDivElement | null = null;
	let section2Paragraph1Mobile: HTMLDivElement | null = null;
	let section2Paragraph2: HTMLDivElement | null = null;
	let section2Paragraph2Mobile: HTMLDivElement | null = null;
	let section3Triggered = $state(false);
	let section3Paragraph1: HTMLDivElement | null = null;
	let section3Paragraph2: HTMLDivElement | null = null;
	let section4Triggered = $state(false);
	let section4Paragraph1: HTMLDivElement | null = null;
	let section4Paragraph1Mobile: HTMLDivElement | null = null;
	let section4Paragraph2: HTMLDivElement | null = null;
	let section4Paragraph2Mobile: HTMLDivElement | null = null;
	let section4Paragraph3: HTMLDivElement | null = null;
	let section4Paragraph3Mobile: HTMLDivElement | null = null;
	let section5Triggered = $state(false);

	let mobileLevelScroller: HTMLDivElement | null = $state(null);
	let isManualScroll = $state(false);
	let currentLevelIndex = $state(0);

	const scrollToLevel = () => {
		if (!mobileLevelScroller) return;

		isManualScroll = true;

		const levelWidth = mobileLevelScroller.scrollWidth / labels.length;
		const targetScrollLeft = levelWidth * currentLevelIndex;

		mobileLevelScroller.scrollTo({
			left: targetScrollLeft,
			behavior: 'smooth'
		});

		setTimeout(() => {
			isManualScroll = false;
		}, 500);
	};

	const triggerSectionTwo = (backwards: boolean = false) => {
		if (backwards) {
			scrollItem!.style.transform = 'translateY(0)';
			desktopAnimationContainer!.style.transform = 'translateY(0%)';
			scrollItemMobile!.style.transform = 'translateY(0)';
			section2Triggered = false;
			return;
		}

		scrollItem!.style.transform = `translateY(calc(-15% + ${offset}px))`;
		desktopAnimationContainer!.style.transform = `translateY(calc(-20% + ${offset}px))`;
		scrollItemMobile!.style.transform = `translateY(-${mobileSection1!.getBoundingClientRect().height - offset}px)`;
		if (!isAnimationTwoMobileCompleted) {
			AnimationTwoMobile?.play();
		}

		setTimeout(() => {
			section2Triggered = true;
		}, 750);
	};

	const triggerSectionTwoParagraph = (backwards: boolean = false) => {
		if (backwards) {
			section2Paragraph1!.classList.remove('hidden');
			section2Paragraph1Mobile!.classList.remove('hidden');
			section2Paragraph2!.classList.add('hidden');
			section2Paragraph2Mobile!.classList.add('hidden');

			setTimeout(() => {
				section2Paragraph1!.style.transform = 'translateY(0)';
				section2Paragraph1Mobile!.style.transform = 'translateY(0)';
				section2Paragraph2!.style.transform = 'translateY(100%)';
				section2Paragraph2Mobile!.style.transform = 'translateY(100%)';
			}, 100);
			return;
		}

		section2Paragraph1!.classList.add('hidden');
		section2Paragraph1Mobile!.classList.add('hidden');
		section2Paragraph2!.classList.remove('hidden');
		section2Paragraph2Mobile!.classList.remove('hidden');
		section2Paragraph2!.style.transform = 'translateY(100%)';
		section2Paragraph2Mobile!.style.transform = 'translateY(100%)';

		setTimeout(() => {
			section2Paragraph2!.style.transform = 'translateY(0)';
			section2Paragraph2Mobile!.style.transform = 'translateY(0)';
			section2Paragraph1!.style.transform = 'translateY(-100%)';
			section2Paragraph1Mobile!.style.transform = 'translateY(100%)';
		}, 100);
	};

	const triggerSectionThree = (backwards: boolean = false) => {
		if (backwards) {
			scrollItem!.style.transform = `translateY(calc(-15% + ${offset}px))`;
			desktopAnimationContainer!.style.transform = `translateY(calc(-20% + ${offset}px))`;
			scrollItemMobile!.style.transform = `translateY(-${mobileSection1!.getBoundingClientRect().height - offset}px)`;
			section3Triggered = false;
			return;
		}

		setTimeout(() => {
			section3Triggered = true;
		}, 750);

		scrollItem!.style.transform = `translateY(calc(-40% + ${offset * 2}px))`;
		desktopAnimationContainer!.style.transform = `translateY(calc(-45% + ${offset * 2}px))`;
		scrollItemMobile!.style.transform = `translateY(-${mobileSection1!.getBoundingClientRect().height + mobileSection2!.getBoundingClientRect().height - offset * 2}px)`;
		if (!isAnimationThreeMobileCompleted) {
			AnimationThreeMobile?.play();
		}
	};

	const triggerSectionThreeParagraph = (backwards: boolean = false) => {
		if (backwards) {
			section3Paragraph1!.classList.remove('hidden');
			section3Paragraph2!.classList.add('hidden');

			setTimeout(() => {
				section3Paragraph1!.style.transform = 'translateY(0)';
				section3Paragraph2!.style.transform = 'translateY(100%)';
			}, 100);
			return;
		}

		section3Paragraph1!.classList.add('hidden');
		section3Paragraph2!.classList.remove('hidden');
		section3Paragraph2!.style.transform = 'translateY(100%)';

		setTimeout(() => {
			section3Paragraph2!.style.transform = 'translateY(0)';
			section3Paragraph1!.style.transform = 'translateY(-100%)';
		}, 100);
	};

	const triggerSectionFour = (backwards: boolean = false) => {
		if (backwards) {
			scrollItem!.style.transform = `translateY(calc(-40% + ${offset * 2}px))`;
			desktopAnimationContainer!.style.transform = `translateY(calc(-45% + ${offset * 2}px))`;
			scrollItemMobile!.style.transform = `translateY(-${mobileSection1!.getBoundingClientRect().height + mobileSection2!.getBoundingClientRect().height - offset * 2}px)`;
			section4Triggered = false;
			return;
		}

		setTimeout(() => {
			section4Triggered = true;
		}, 750);
		scrollItem!.style.transform = `translateY(calc(-60% + ${offset * 3}px))`;
		desktopAnimationContainer!.style.transform = `translateY(calc(-63% + ${offset * 3}px))`;
		scrollItemMobile!.style.transform = `translateY(-${mobileSection1!.getBoundingClientRect().height + mobileSection2!.getBoundingClientRect().height + mobileSection3!.getBoundingClientRect().height - offset * 3}px)`;
		if (!isAnimationFourMobileCompleted) {
			AnimationFourMobile?.play();
		}
	};

	const triggerSectionFourParagraph2 = (backwards: boolean = false) => {
		if (backwards) {
			section4Paragraph1!.classList.remove('hidden');
			section4Paragraph1Mobile!.classList.remove('hidden');
			section4Paragraph2!.classList.add('hidden');
			section4Paragraph2Mobile!.classList.add('hidden');

			setTimeout(() => {
				section4Paragraph1!.style.transform = 'translateY(0)';
				section4Paragraph1Mobile!.style.transform = 'translateY(0)';
				section4Paragraph2!.style.transform = 'translateY(100%)';
				section4Paragraph2Mobile!.style.transform = 'translateY(100%)';
			}, 100);
			return;
		}

		section4Paragraph1!.classList.add('hidden');
		section4Paragraph1Mobile!.classList.add('hidden');
		section4Paragraph2!.classList.remove('hidden');
		section4Paragraph2Mobile!.classList.remove('hidden');
		section4Paragraph2!.style.transform = 'translateY(100%)';
		section4Paragraph2Mobile!.style.transform = 'translateY(100%)';

		setTimeout(() => {
			section4Paragraph2!.style.transform = 'translateY(0)';
			section4Paragraph2Mobile!.style.transform = 'translateY(0)';
			section4Paragraph1!.style.transform = 'translateY(-100%)';
			section4Paragraph1Mobile!.style.transform = 'translateY(100%)';
		}, 100);
	};
	const triggerSectionFourParagraph3 = (backwards: boolean = false) => {
		if (backwards) {
			section4Paragraph2!.classList.remove('hidden');
			section4Paragraph2Mobile!.classList.remove('hidden');
			section4Paragraph3!.classList.add('hidden');
			section4Paragraph3Mobile!.classList.add('hidden');

			setTimeout(() => {
				section4Paragraph2!.style.transform = 'translateY(0)';
				section4Paragraph2Mobile!.style.transform = 'translateY(0)';
				section4Paragraph3!.style.transform = 'translateY(100%)';
				section4Paragraph3Mobile!.style.transform = 'translateY(100%)';
			}, 100);
			return;
		}

		section4Paragraph2!.classList.add('hidden');
		section4Paragraph2Mobile!.classList.add('hidden');
		section4Paragraph3!.classList.remove('hidden');
		section4Paragraph3Mobile!.classList.remove('hidden');
		section4Paragraph3!.style.transform = 'translateY(100%)';
		section4Paragraph3Mobile!.style.transform = 'translateY(100%)';

		setTimeout(() => {
			section4Paragraph3!.style.transform = 'translateY(0)';
			section4Paragraph3Mobile!.style.transform = 'translateY(0)';
			section4Paragraph2!.style.transform = 'translateY(-100%)';
			section4Paragraph2Mobile!.style.transform = 'translateY(100%)';
		}, 100);
	};

	const triggerSectionFive = (backwards: boolean = false) => {
		if (backwards) {
			scrollItem!.style.transform = `translateY(calc(-60% + ${offset * 3}px))`;
			desktopAnimationContainer!.style.transform = `translateY(calc(-63% + ${offset * 3}px))`;
			scrollItemMobile!.style.transform = `translateY(-${mobileSection1!.getBoundingClientRect().height + mobileSection2!.getBoundingClientRect().height + mobileSection3!.getBoundingClientRect().height - offset * 3}px)`;
			section5Triggered = false;
			return;
		}

		setTimeout(() => {
			section5Triggered = true;
		}, 750);
		scrollItem!.style.transform = `translateY(calc(-80% + ${offset * 4}px))`;
		desktopAnimationContainer!.style.transform = `translateY(calc(-83% + ${offset * 4}px))`;
		scrollItemMobile!.style.transform = `translateY(-${mobileSection1!.getBoundingClientRect().height + mobileSection2!.getBoundingClientRect().height + mobileSection3!.getBoundingClientRect().height + mobileSection4!.getBoundingClientRect().height - offset * 4}px)`;
		if (!isAnimationFiveMobileCompleted) {
			AnimationFiveMobile?.play();
		}
	};

	const calculateClipPath = () => {
		// 16:9 with 10% diagonal angle
		const angleInRadians = Math.atan((9 * 0.1) / 16);
		offset = window.innerWidth * Math.tan(angleInRadians);
		// offsetPercent = (offset / window.innerHeight) * 100;
		offsetPercent = 10;

		section6OffsetPercent = (offset / section6?.getBoundingClientRect().height!) * 100;

		clipPathStart = `polygon(0 0, 100% 0, 100% ${100 - offsetPercent}%, 0 100%)`;
		clipPathMiddle = `polygon(0 ${offsetPercent}%, 100% 0, 100% ${100 - offsetPercent}%, 0 100%)`;
		clipPathEnd = `polygon(0 ${section6OffsetPercent}%, 100% 0, 100% 100%, 0 100%)`;

		if (mobileSection1) {
			const offsetPercentMobile = (offset / mobileSection1?.getBoundingClientRect().height) * 100;
			mobileSection1.style.clipPath = `polygon(0 0, 100% 0, 100% ${100 - offsetPercentMobile}%, 0 100%)`;
		}

		if (mobileSection2) {
			const offsetPercentMobile = (offset / mobileSection2.getBoundingClientRect().height) * 100;
			mobileSection2.style.clipPath = `polygon(0 ${offsetPercentMobile}%, 100% 0, 100% ${100 - offsetPercentMobile}%, 0 100%)`;
			mobileSection2.style.marginTop = `-${offset}px`;
		}

		if (mobileSection3) {
			const offsetPercentMobile = (offset / mobileSection3.getBoundingClientRect().height) * 100;
			mobileSection3.style.clipPath = `polygon(0 ${offsetPercentMobile}%, 100% 0, 100% ${100 - offsetPercentMobile}%, 0 100%)`;
			mobileSection3.style.marginTop = `-${offset}px`;
		}

		if (mobileSection4) {
			const offsetPercentMobile = (offset / mobileSection4.getBoundingClientRect().height) * 100;
			mobileSection4.style.clipPath = `polygon(0 ${offsetPercentMobile}%, 100% 0, 100% ${100 - offsetPercentMobile}%, 0 100%)`;
			mobileSection4.style.marginTop = `-${offset}px`;
		}

		if (mobileSection5) {
			const offsetPercentMobile = (offset / mobileSection5.getBoundingClientRect().height) * 100;
			mobileSection5.style.clipPath = `polygon(0 ${offsetPercentMobile}%, 100% 0, 100% 100%, 0 100%)`;
			mobileSection5.style.marginTop = `-${offset}px`;
		}
	};

	const onScrollMobile = () => {
		if (!scrollContainerMobile || !scrollItemMobile) return;

		const rect = scrollContainerMobile.getBoundingClientRect();
		const containerHeight = rect.height;
		const containerTop = rect.top;
		const viewportHeight = window.innerHeight;

		const scrollProgress = (viewportHeight - containerTop) / (containerHeight + viewportHeight);

		const thresholds = [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.6];

		thresholds.forEach((threshold) => {
			if (scrollProgress >= threshold && !triggeredThresholdsMobile.has(threshold)) {
				triggeredThresholdsMobile = new Set([...triggeredThresholdsMobile, threshold]);

				if (threshold === 0.2) {
					triggerSectionTwo();
				} else if (threshold === 0.25) {
					triggerSectionTwoParagraph();
				} else if (threshold === 0.3) {
					triggerSectionThree();
				} else if (threshold === 0.35) {
					triggerSectionThreeParagraph();
				} else if (threshold === 0.4) {
					triggerSectionFour();
				} else if (threshold === 0.45) {
					triggerSectionFourParagraph2();
				} else if (threshold === 0.5) {
					triggerSectionFourParagraph3();
				} else if (threshold === 0.6) {
					triggerSectionFive();
				}
			} else if (scrollProgress < threshold && triggeredThresholdsMobile.has(threshold)) {
				const newSet = new Set(triggeredThresholdsMobile);
				newSet.delete(threshold);
				triggeredThresholdsMobile = newSet;

				if (threshold === 0.2) {
					triggerSectionTwo(true);
				} else if (threshold === 0.25) {
					triggerSectionTwoParagraph(true);
				} else if (threshold === 0.3) {
					triggerSectionThree(true);
				} else if (threshold === 0.35) {
					triggerSectionThreeParagraph(true);
				} else if (threshold === 0.4) {
					triggerSectionFour(true);
				} else if (threshold === 0.45) {
					triggerSectionFourParagraph2(true);
				} else if (threshold === 0.5) {
					triggerSectionFourParagraph3(true);
				} else if (threshold === 0.6) {
					triggerSectionFive(true);
				}
			}
		});
	};

	const calculateHeight = () => {
		if (scrollItem && scrollContainer) {
			const itemHeight = scrollItem.getBoundingClientRect().height;
			scrollContainer.style.height = `${itemHeight}px`;
		}
		if (scrollItemMobile && scrollContainerMobile) {
			const itemHeight = scrollItemMobile.getBoundingClientRect().height;
			scrollContainerMobile.style.height = `${itemHeight}px`;
		}
	};

	const frameSegments = {
		section1: [0, 60],
		section2: [60, 120],
		section3: [120, 180],
		section4: [180, 230],
		section5: [230, 292]
	};

	let triggeredThresholdsDesktop = $state<Set<number>>(new Set());

	const onScrollDesktop = () => {
		if (!scrollContainer || !scrollItem) return;

		const rect = scrollContainer.getBoundingClientRect();
		const containerHeight = rect.height;
		const containerTop = rect.top;
		const viewportHeight = window.innerHeight;

		const scrollProgress = (viewportHeight - containerTop) / (containerHeight + viewportHeight);

		// Adjusted thresholds - section 2 starts at 0.27 so backward can trigger at 0.25 (top of page)
		const thresholds = [0.27, 0.32, 0.37, 0.42, 0.47, 0.52, 0.57, 0.67];

		thresholds.forEach((threshold) => {
			if (scrollProgress >= threshold && !triggeredThresholdsDesktop.has(threshold)) {
				triggeredThresholdsDesktop = new Set([...triggeredThresholdsDesktop, threshold]);

				if (threshold === 0.27) {
					// Play section 2 animation segment
					DesktopAnimation?.setSegment(frameSegments.section2[0], frameSegments.section2[1]);
					DesktopAnimation?.play();
					triggerSectionTwo();
				} else if (threshold === 0.32) {
					triggerSectionTwoParagraph();
				} else if (threshold === 0.37) {
					// Play section 3 animation segment
					DesktopAnimation?.setSegment(frameSegments.section3[0], frameSegments.section3[1]);
					DesktopAnimation?.play();
					triggerSectionThree();
				} else if (threshold === 0.42) {
					triggerSectionThreeParagraph();
				} else if (threshold === 0.47) {
					// Play section 4 animation segment
					DesktopAnimation?.setSegment(frameSegments.section4[0], frameSegments.section4[1]);
					DesktopAnimation?.play();
					triggerSectionFour();
				} else if (threshold === 0.52) {
					triggerSectionFourParagraph2();
				} else if (threshold === 0.57) {
					triggerSectionFourParagraph3();
				} else if (threshold === 0.67) {
					// Play section 5 animation segment
					DesktopAnimation?.setSegment(frameSegments.section5[0], frameSegments.section5[1]);
					DesktopAnimation?.play();
					triggerSectionFive();
					isAnimationFiveCompleted = true;
				}
			} else if (scrollProgress < threshold && triggeredThresholdsDesktop.has(threshold)) {
				const newSet = new Set(triggeredThresholdsDesktop);
				newSet.delete(threshold);
				triggeredThresholdsDesktop = newSet;

				if (threshold === 0.27) {
					// Reset section 1 state and play animation
					isAnimationOneCompleted = false;
					DesktopAnimation?.setSegment(frameSegments.section1[0], frameSegments.section1[1]);
					DesktopAnimation?.play();
					triggerSectionTwo(true);
				} else if (threshold === 0.32) {
					triggerSectionTwoParagraph(true);
				} else if (threshold === 0.37) {
					DesktopAnimation?.setFrame(frameSegments.section2[1]);
					triggerSectionThree(true);
				} else if (threshold === 0.42) {
					triggerSectionThreeParagraph(true);
				} else if (threshold === 0.47) {
					DesktopAnimation?.setFrame(frameSegments.section3[1]);
					triggerSectionFour(true);
				} else if (threshold === 0.52) {
					triggerSectionFourParagraph2(true);
				} else if (threshold === 0.57) {
					triggerSectionFourParagraph3(true);
				} else if (threshold === 0.67) {
					DesktopAnimation?.setFrame(frameSegments.section4[1]);
					triggerSectionFive(true);
					isAnimationFiveCompleted = false;
				}
			}
		});
	};

	const setupScrollAnimation = () => {
		// Play section 1 on load (autoplay handles this)
		DesktopAnimation?.setSegment(frameSegments.section1[0], frameSegments.section1[1]);
		DesktopAnimation?.play();
	};

	onMount(() => {
		fabState.set(FabState.ORDER);

		calculateClipPath();
		calculateHeight();
		window.scrollTo(0, 0);
	});
</script>

<svelte:window
	onresize={() => {
		calculateClipPath();
		calculateHeight();
	}}
	onscroll={() => {
		if ($breakpoint === 'sm') {
			onScrollMobile();
		} else {
			onScrollDesktop();
		}
	}}
/>

<!-- Mobile -->
<div bind:this={scrollContainerMobile} class="-mb-[6.5%] block bg-black md:hidden">
	<div class="sticky top-0 h-screen">
		<div bind:this={scrollItemMobile} class="h-fit transition-transform duration-1500">
			<!-- Section 1 -->
			<div
				bind:this={mobileSection1}
				class="first-bg clip-start relative flex flex-col justify-center overflow-visible py-20"
			>
				<div class="absolute top-1/2 left-0 z-1 aspect-square w-full -translate-y-1/2">
					<DotLottieSvelte
						src="/animations/our-brand-story/M-01.json"
						autoplay
						dotLottieRefCallback={(ref) => {
							AnimationOneMobile = ref;

							if (ref) {
								ref.addEventListener('complete', () => {
									isAnimationOneMobileCompleted = true;
								});
							}
						}}
					/>
				</div>
				<div class="relative z-2 w-full">
					<div class="flex flex-col items-center justify-start pt-[10%]">
						<h1 class="mb-5 flex flex-col items-center justify-center gap-2 text-white">
							<span class="text-center text-[38px] leading-[90%] font-bold"
								>{m['our_brand_story_page.section_one_title_part_one']()}</span
							>
							<span class="font-brand text-[76px] leading-[90%]"
								>{m['our_brand_story_page.section_one_title_part_two']()}</span
							>
						</h1>
						<div
							class="mb-3 w-fit rounded-[8px] bg-[#0AFFC5] px-2 py-1 text-[clamp(20px,1.25vw,28px)] font-bold text-black transition-all duration-300"
							class:opacity-0={!isAnimationOneMobileCompleted}
							class:opacity-100={isAnimationOneMobileCompleted}
							class:rotate-0={!isAnimationOneMobileCompleted}
							class:-rotate-3={isAnimationOneMobileCompleted}
						>
							{m['our_brand_story_page.section_one_subtitle']()}
						</div>
					</div>
				</div>
				<p
					class=" relative z-2 px-10 text-center text-[clamp(18px,1.25vw,24px)] text-white transition-opacity duration-300"
					class:opacity-0={!isAnimationOneMobileCompleted}
					class:opacity-100={isAnimationOneMobileCompleted}
				>
					{m['our_brand_story_page.section_one_paragraph']()}
				</p>
			</div>
			<!-- Section 2 -->
			<div
				bind:this={mobileSection2}
				class="clip-middle relative flex items-center overflow-visible bg-black py-20"
			>
				<div class="bg-particle-effect absolute inset-0 z-1"></div>
				<div class="absolute top-1/2 left-0 z-1 aspect-square w-full -translate-y-1/2">
					<DotLottieSvelte
						src="/animations/our-brand-story/M-02.json"
						dotLottieRefCallback={(ref) => {
							AnimationTwoMobile = ref;

							if (ref) {
								ref.addEventListener('complete', () => {
									isAnimationTwoMobileCompleted = true;
								});
							}
						}}
					/>
				</div>
				<div
					class="relative z-2 flex flex-col items-stretch justify-center"
					class:opacity-0={!isAnimationTwoMobileCompleted}
					class:opacity-100={isAnimationTwoMobileCompleted}
				>
					<div class="justify-content mb-6 flex h-1/2 flex-row items-end justify-center">
						<div
							class="transition-transform duration-700"
							class:scale-0={!isAnimationTwoMobileCompleted}
							class:scale-100={isAnimationTwoMobileCompleted}
						>
							<img src={NandosMascot} alt="Nando's Mascot" />
						</div>
						<div
							class="transition-opacity duration-700"
							class:opacity-0={!isAnimationTwoMobileCompleted}
							class:opacity-100={isAnimationTwoMobileCompleted}
						>
							<h1 class="mb-5 flex flex-col items-center justify-center gap-2 text-white">
								<span class="-rotate-3 text-center text-[28px] leading-[90%] font-bold"
									>{m['our_brand_story_page.section_two_title_part_one']()}</span
								>
								<span class="font-brand text-[56px] leading-[90%]"
									>{m['our_brand_story_page.section_two_title_part_two']()}</span
								>
							</h1>
							<div
								class="mb-2 w-fit rounded-[8px] bg-[#FAFA00] px-2 py-1 text-[clamp(18px,1.5vw,30px)] font-bold"
							>
								{m['our_brand_story_page.section_two_subtitle_part_one']()}
							</div>
							<div
								class="w-fit rounded-[8px] bg-[#FAFA00] px-2 py-1 text-[clamp(18px,1.5vw,30px)] font-bold"
							>
								{m['our_brand_story_page.section_two_subtitle_part_two']()}
							</div>
						</div>
					</div>
					<div
						class="z-2 h-1/2 px-10 text-center text-[clamp(18px,1.25vw,24px)] text-white transition-transform duration-700"
					>
						<div
							class="transition-transform duration-700"
							bind:this={section2Paragraph1Mobile}
							class:translate-y-full={!isAnimationTwoMobileCompleted}
							class:translate-y-0={isAnimationTwoMobileCompleted}
						>
							<p>{m['our_brand_story_page.section_two_paragraph_one']()}</p>
							<br />
							<p>
								{m['our_brand_story_page.section_two_paragraph_two']()}
							</p>
						</div>
						<div
							class="hidden transition-transform duration-700"
							bind:this={section2Paragraph2Mobile}
						>
							<p>
								{m['our_brand_story_page.section_two_paragraph_three']()}
							</p>
							<br />
							<p>
								{m['our_brand_story_page.section_two_paragraph_four']()}
							</p>
						</div>
					</div>
				</div>
			</div>
			<!-- Section 3 -->
			<div
				bind:this={mobileSection3}
				class="clip-middle relative flex items-center overflow-visible bg-black py-20"
			>
				<div class="absolute top-0 left-0 z-2 w-full">
					<img
						class="block w-full object-cover md:hidden"
						src={MobileBlackVector}
						alt="Black Vector"
					/>
					<img class="hidden w-full object-cover md:block" src={BlackVector} alt="Black Vector" />
				</div>
				<div class="absolute inset-0 z-1">
					<img class="h-full w-full object-cover" src={Section3Bg} alt="Section 3 Background" />
				</div>
				<div class="absolute top-0 left-0 z-2 w-full">
					<img class="w-full object-cover" src={FlyingChilis} alt="Flying Chillies" />
				</div>
				<div class="absolute top-1/2 left-0 z-1 aspect-square w-full -translate-y-1/2">
					<DotLottieSvelte
						src="/animations/our-brand-story/M-03.json"
						dotLottieRefCallback={(ref) => {
							AnimationThreeMobile = ref;

							if (ref) {
								ref.addEventListener('complete', () => {
									isAnimationThreeMobileCompleted = true;
								});
							}
						}}
					/>
				</div>
				<div
					class="z-3"
					class:opacity-0={!isAnimationThreeMobileCompleted}
					class:opacity-100={isAnimationThreeMobileCompleted}
				>
					<div class="justify-content flex flex-row items-center px-5">
						<div
							class="ransition-transform duration-700"
							class:scale-0={!isAnimationThreeMobileCompleted}
							class:scale-100={isAnimationThreeMobileCompleted}
						>
							<img src={YellowChiliHeart} alt="Yellow Chili Heart" />
						</div>
						<div
							class="transition-opacity duration-700"
							class:opacity-0={!isAnimationThreeMobileCompleted}
							class:opacity-100={isAnimationThreeMobileCompleted}
						>
							<h1 class="mb-5 flex flex-col items-center justify-center gap-2 text-white">
								<span class="-rotate-3 text-center text-[28px] leading-[90%] font-bold"
									>{m['our_brand_story_page.section_three_title_part_one']()}</span
								>
								<span class="font-brand text-[56px] leading-[90%]"
									>{m['our_brand_story_page.section_three_title_part_two']()}</span
								>
							</h1>
						</div>
					</div>
					<div
						class="z-2 px-10 text-center text-[clamp(18px,1.25vw,24px)] text-white transition-all duration-700"
					>
						<p>
							{m['our_brand_story_page.section_three_paragraph_one']()}
						</p>
						<br />
						<p>
							{m['our_brand_story_page.section_three_paragraph_two']()}
						</p>
					</div>
				</div>
			</div>
			<!-- Section 4 -->
			<div
				bind:this={mobileSection4}
				class=" clip-middle relative flex h-screen items-center overflow-hidden bg-primary-600"
			>
				<!-- <div class="absolute top-1/2 left-0 w-full -translate-y-1/2">
					<img src={MapChilis} alt="" />
				</div> -->
				<div class="absolute top-1/2 left-1/2 z-1 aspect-square w-[250%] -translate-1/2">
					<DotLottieSvelte
						src="/animations/our-brand-story/M-04.json"
						dotLottieRefCallback={(ref) => {
							AnimationFourMobile = ref;

							if (ref) {
								ref.addEventListener('complete', () => {
									isAnimationFourMobileCompleted = true;
								});
							}
						}}
					/>
				</div>
				<div
					class="z-3 flex h-screen flex-col items-stretch justify-center"
					class:opacity-0={!isAnimationFourMobileCompleted}
					class:opacity-100={isAnimationFourMobileCompleted}
				>
					<div class="mb-6 flex h-1/2 items-end justify-center">
						<div class="flex flex-row items-center justify-center px-5">
							<div
								class="transition-opacity duration-700"
								class:opacity-0={!isAnimationFourMobileCompleted}
								class:opacity-100={isAnimationFourMobileCompleted}
							>
								<h1
									class="mb-5 flex flex-col items-center justify-center gap-2 text-nowrap text-white"
								>
									<span class="-rotate-3 text-center text-[28px] leading-[90%] font-bold"
										>{m['our_brand_story_page.section_four_title_part_one']()}</span
									>
									<span class="font-brand text-[56px] leading-[90%]"
										>{m['our_brand_story_page.section_four_title_part_two']()}</span
									>
								</h1>
								<div class="w-fit -rotate-3 rounded-[8px] bg-[#08D9A7] px-2 py-1 text-sm font-bold">
									{m['our_brand_story_page.section_four_subtitle']()}
								</div>
							</div>

							<div
								class="transition-transform duration-700"
								class:scale-0={!isAnimationFourMobileCompleted}
								class:scale-100={isAnimationFourMobileCompleted}
							>
								<img src={YellowChili} alt="Yellow Chili" />
							</div>
						</div>
					</div>

					<div
						class="z-2 h-1/2 px-10 text-center text-[clamp(18px,1.25vw,24px)] text-white transition-all duration-700"
					>
						<div class="transition-transform duration-700" bind:this={section4Paragraph1Mobile}>
							<p>
								{m['our_brand_story_page.section_four_paragraph_one']()}
							</p>
							<br />
							<p>
								{m['our_brand_story_page.section_four_paragraph_two']()}
							</p>
						</div>
						<div
							class="hidden transition-transform duration-700"
							bind:this={section4Paragraph2Mobile}
						>
							<p>
								{m['our_brand_story_page.section_four_paragraph_three']()}
							</p>
						</div>
						<div
							class="hidden transition-transform duration-700"
							bind:this={section4Paragraph3Mobile}
						>
							<p>
								{m['our_brand_story_page.section_four_paragraph_four']()}
							</p>
							<br />
							<p>
								{m['our_brand_story_page.section_four_paragraph_five']()}
							</p>
						</div>
					</div>
				</div>
			</div>
			<!-- Section 5 -->
			<div bind:this={mobileSection5} class=" clip-middle last-bg relative flex items-center py-20">
				<div class="flame-bg-particle-effect absolute inset-0"></div>
				<div class="absolute top-1/2 left-0 z-1 w-full -translate-y-1/2">
					<img src={SemiTransparentFlame} alt=" Flame Background" />
				</div>
				<div class="absolute top-1/2 left-0 z-1 aspect-square w-full -translate-y-1/2">
					<DotLottieSvelte
						src="/animations/our-brand-story/M-05.json"
						dotLottieRefCallback={(ref) => {
							AnimationFiveMobile = ref;

							if (ref) {
								ref.addEventListener('complete', () => {
									isAnimationFiveMobileCompleted = true;
								});
							}
						}}
					/>
				</div>
				<div
					class="z-2"
					class:opacity-0={!isAnimationFiveMobileCompleted}
					class:opacity-100={isAnimationFiveMobileCompleted}
				>
					<div
						class="transition-transform duration-700"
						class:scale-0={!isAnimationFiveMobileCompleted}
						class:scale-100={isAnimationFiveMobileCompleted}
					>
						<img class="mx-auto" src={MulticolorChili} alt="" />
					</div>
					<div
						class="px-10 text-center text-white transition-opacity duration-700"
						class:opacity-0={!isAnimationFiveMobileCompleted}
						class:opacity-100={isAnimationFiveMobileCompleted}
					>
						<h1 class="mb-4 -rotate-3 font-brand text-[64px] leading-[80%]">
							{m['our_brand_story_page.section_five_title']()}
						</h1>
						<p class="text-lg">
							{m['our_brand_story_page.section_five_paragraph']()}
						</p>
					</div>
					<div>
						<div bind:this={mobileLevelScroller} class="no-scrollbar w-screen overflow-auto">
							<div class="my-6 flex flex-row flex-nowrap items-stretch justify-start gap-3.5 px-10">
								{#each labels as label, i}
									<div
										class="relative flex min-w-[80vw] items-center justify-center gap-4 rounded-[8px] px-5 py-3"
										style="background-color: {label.color};"
										use:fadeInOnView={{
											once: false,
											threshold: 0.6,
											root: mobileLevelScroller
										}}
										onenterview={() => {
											if (isManualScroll) return;
											currentLevelIndex = i;
										}}
									>
										<div
											class="absolute top-4 left-0 h-0 w-0 border-t-12 border-b-12 border-l-20 border-t-transparent border-b-transparent"
											style="border-left-color: {label.contrast};"
										></div>
										<h2 class="-rotate-3 font-brand text-[32px] leading-[84%] text-white">
											{label.title}
										</h2>
										<p class="text-center text-lg font-medium text-white">{label.description}</p>
									</div>
								{/each}
							</div>
						</div>
						<div class="flex items-center justify-center gap-2">
							{#each Array(5) as _, i}
								<button
									onclick={() => {
										currentLevelIndex = i;
										scrollToLevel();
									}}
									aria-label="Go to card {i + 1}"
								>
									{#if currentLevelIndex === i}
										<img src={ActiveCarousel} alt="" class="h-3" />
									{:else}
										<div class="h-3 w-3 rounded-full bg-white"></div>
									{/if}
								</button>
							{/each}
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

<!-- Desktop -->
<div
	bind:this={scrollContainer}
	class="relative -mb-[6.5%] hidden w-full overflow-x-clip bg-black md:block"
>
	<div class="absolute inset-0 z-1 h-full">
		<div class="sticky top-0 aspect-36/17 h-1/5 w-full">
			<div
				bind:this={desktopAnimationContainer}
				class="aspect-36/85 w-full transition-all duration-700"
			>
				<DotLottieSvelte
					src="/animations/our-brand-story/desktop-full.lottie"
					dotLottieRefCallback={(ref) => {
						DesktopAnimation = ref;

						if (ref) {
							ref.addEventListener('complete', () => {
								// Set section 1 completed when animation segment finishes
								if (!isAnimationOneCompleted) {
									isAnimationOneCompleted = true;
								}
							});
						}

						setTimeout(() => {
							setupScrollAnimation();
						}, 1000);
					}}
				/>
			</div>
		</div>
	</div>
	<div class="sticky top-0 aspect-36/17 h-1/5 w-full">
		<div bind:this={scrollItem} class="h-fit transition-transform duration-3000">
			<!-- Section 1 -->
			<div
				class="first-bg clip-start relative flex aspect-36/17 items-center justify-center overflow-visible"
				style="clip-path: {clipPathStart};"
			>
				<div class="bg-particle-effect absolute inset-0 z-1"></div>
				<div class="relative w-full overflow-visible">
					<div
						class="lg:1/2 absolute left-[5%] z-2 max-w-2/5 -translate-y-1/2 text-left md:top-1/4 lg:top-1/2"
					>
						<h1 class="font-brand text-[clamp(40px,7vw,140px)] leading-[90%] text-white">
							{m['our_brand_story_page.section_one_title']()}
						</h1>
					</div>
					<div
						class="absolute right-[5%] z-2 max-w-3/10 -translate-y-1/2 text-left md:top-3/4 lg:top-1/2"
					>
						<div
							class="mb-3 w-fit rounded-[8px] bg-[#0AFFC5] px-2 py-1 text-[clamp(20px,1.25vw,28px)] font-bold text-black transition-all duration-300"
							class:opacity-0={!isAnimationOneCompleted}
							class:opacity-100={isAnimationOneCompleted}
							class:rotate-0={!isAnimationOneCompleted}
							class:-rotate-3={isAnimationOneCompleted}
						>
							{m['our_brand_story_page.section_one_subtitle']()}
						</div>
						<p
							class="text-[clamp(18px,1.25vw,24px)] text-white transition-opacity duration-300"
							class:opacity-0={!isAnimationOneCompleted}
							class:opacity-100={isAnimationOneCompleted}
						>
							{m['our_brand_story_page.section_one_paragraph']()}
						</p>
					</div>
				</div>
			</div>

			<!-- Section 2 -->
			<div
				class=" clip-middle relative flex aspect-36/17 items-center overflow-visible bg-black"
				style="clip-path: {clipPathMiddle}; transform: translateY(-{offsetPercent + 0.1}%);"
			>
				<div class="bg-particle-effect absolute inset-0 z-1"></div>
				<div class="relative z-2 mx-auto aspect-video w-full -translate-y-1/10 overflow-visible">
					<div
						class="absolute top-1/2 left-[5%] z-2 max-w-3/10 -translate-y-1/2 text-left transition-transform duration-700"
						class:-translate-x-full={!section2Triggered}
						class:translate-x-0={section2Triggered}
					>
						<h1 class="mb-5 font-brand text-[clamp(40px,7vw,140px)] leading-[90%] text-white">
							{m['our_brand_story_page.section_two_title']()}
						</h1>
						<div
							class="w-fit -rotate-3 rounded-[8px] bg-[#FAFA00] px-2 py-1 text-[clamp(18px,1.5vw,30px)] font-bold"
						>
							{m['our_brand_story_page.section_two_subtitle']()}
						</div>
					</div>
					<div
						class="absolute top-1/2 right-[5%] z-2 max-w-3/10 -translate-y-1/2 overflow-hidden text-left text-[clamp(18px,1.25vw,24px)] text-white transition-transform duration-700"
						class:translate-x-full={!section2Triggered}
						class:translate-x-0={section2Triggered}
					>
						<div class="transition-transform duration-700" bind:this={section2Paragraph1}>
							<p>{m['our_brand_story_page.section_two_paragraph_one']()}</p>
							<br />
							<p>
								{m['our_brand_story_page.section_two_paragraph_two']()}
							</p>
						</div>
						<div class="hidden transition-transform duration-700" bind:this={section2Paragraph2}>
							<p>
								{m['our_brand_story_page.section_two_paragraph_three']()}
							</p>
							<br />
							<p>
								{m['our_brand_story_page.section_two_paragraph_four']()}
							</p>
						</div>
					</div>
				</div>
			</div>

			<!-- Section 3 & 4 -->
			<div class="relative">
				<div class="absolute top-0 left-0 z-2 w-full">
					<img class="w-full object-cover" src={FlyingChilis} alt="Flying Chillies" />
				</div>

				<!-- Section 3 -->
				<div
					class="clip-middle relative flex aspect-36/17 items-center overflow-visible bg-black"
					style="clip-path: {clipPathMiddle}; transform: translateY(-{offsetPercent * 2 + 0.2}%);"
				>
					<div class="absolute top-0 left-0 z-2 w-full">
						<img
							class="block w-full object-cover md:hidden"
							src={MobileBlackVector}
							alt="Black Vector"
						/>
						<img class="hidden w-full object-cover md:block" src={BlackVector} alt="Black Vector" />
					</div>
					<div class="absolute inset-0">
						<img class="h-full w-full object-cover" src={Section3Bg} alt="Section 3 Background" />
					</div>
					<div class="relative z-3 aspect-video w-full">
						<div
							class="absolute top-1/2 left-[5%] z-2 max-w-3/10 -translate-y-1/2 text-left transition-all duration-700"
							class:translate-x-full={!section3Triggered}
							class:translate-x-0={section3Triggered}
							class:opacity-0={!section3Triggered}
							class:opacity-100={section3Triggered}
						>
							<h1 class="font-brand text-[clamp(40px,7vw,140px)] leading-[90%] text-white">
								{m['our_brand_story_page.section_three_title']()}
							</h1>
						</div>
						<div
							class="absolute top-1/2 right-[5%] z-2 max-w-3/10 -translate-y-1/2 text-left text-[clamp(18px,1.25vw,24px)] text-white transition-all duration-700"
							class:-translate-x-full={!section3Triggered}
							class:translate-x-0={section3Triggered}
							class:opacity-0={!section3Triggered}
							class:opacity-100={section3Triggered}
						>
							<div class="transition-transform duration-700" bind:this={section3Paragraph1}>
								<p>
									{m['our_brand_story_page.section_three_paragraph_one']()}
								</p>
							</div>
							<div class="hidden transition-transform duration-700" bind:this={section3Paragraph2}>
								<p>
									{m['our_brand_story_page.section_three_paragraph_two']()}
								</p>
							</div>
						</div>
					</div>
				</div>

				<!-- Section 4 -->
				<div
					class=" clip-middle relative flex aspect-36/17 items-center overflow-visible bg-primary-600"
					style="clip-path: {clipPathMiddle}; transform: translateY(-{offsetPercent * 3 + 0.3}%);"
				>
					<div class="aspect-video w-full">
						<div
							class="absolute top-1/2 left-[5%] z-2 max-w-3/10 text-left transition-all duration-700 {section4Triggered
								? 'translate-x-0 -translate-y-1/2'
								: '-translate-x-full translate-y-full'}"
						>
							<h1
								class="text-[clamp(40px, 5vq, 70px)] mb-5 font-brand leading-[90%] text-white md:text-[clamp(40px,6vw,70px)] xl:text-[clamp(40px,6vw,120px)]"
							>
								{m['our_brand_story_page.section_four_title']()}
							</h1>
							<div
								class="w-fit -rotate-3 rounded-[8px] bg-[#08D9A7] px-2 py-1 text-[clamp(18px,1.5vw,30px)] font-bold"
							>
								{m['our_brand_story_page.section_four_subtitle']()}
							</div>
						</div>
						<div
							class="absolute top-1/2 right-[5%] z-2 max-w-3/10 text-left text-[clamp(18px,1.25vw,24px)] text-white transition-all duration-700 {section4Triggered
								? 'translate-x-0 -translate-y-1/2'
								: 'translate-x-full -translate-y-full'}"
						>
							<div class="transition-transform duration-700" bind:this={section4Paragraph1}>
								<p>
									{m['our_brand_story_page.section_four_paragraph_one']()}
								</p>
								<br />
								<p>
									{m['our_brand_story_page.section_four_paragraph_two']()}
								</p>
							</div>
							<div class="hidden transition-transform duration-700" bind:this={section4Paragraph2}>
								<p>
									{m['our_brand_story_page.section_four_paragraph_three']()}
								</p>
							</div>
							<div class="hidden transition-transform duration-700" bind:this={section4Paragraph3}>
								<p>
									{m['our_brand_story_page.section_four_paragraph_four']()}
								</p>
								<br />
								<p>
									{m['our_brand_story_page.section_four_paragraph_five']()}
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>

			<!-- Section 5 -->
			<div
				class="clip-end last-bg relative flex aspect-36/17 items-center overflow-visible"
				style="clip-path: {clipPathMiddle}; transform: translateY(-{offsetPercent * 4 + 0.4}%);"
			>
				<div class="flame-bg-particle-effect absolute inset-0"></div>
				<div class="relative aspect-video w-full">
					<div class="absolute top-1/2 left-0 w-4/10 -translate-y-1/2">
						<img src={SemiTransparentFlame} alt="Semi Transparent Flame" class="w-full" />
					</div>
					<div
						class="absolute top-1/2 left-[5%] z-2 max-w-3/10 -translate-y-1/2 text-left transition-transform duration-700"
						class:-translate-x-full={!section5Triggered}
						class:translate-x-0={section5Triggered}
					>
						<h1 class="mb-2 font-brand text-[clamp(40px,7vw,93px)] leading-[90%] text-white">
							{m['our_brand_story_page.section_five_title']()}
						</h1>
						<p class="text-2xl leading-[140%] text-white">
							{m['our_brand_story_page.section_five_paragraph']()}
						</p>
					</div>
					<div
						class="absolute top-1/2 right-[5%] z-2 max-w-3/10 -translate-y-1/2 text-left text-white transition-all duration-700"
					>
						{#each labels as label, index}
							<div
								class="{isAnimationFiveCompleted
									? 'translate-x-0'
									: 'translate-x-[150%]'} mb-5 transition-transform duration-700"
								style="transition-delay: {index * 150}ms;"
							>
								<div
									class="w-fit -rotate-3 rounded-[8px] px-2 py-1 font-brand text-4xl"
									style="background-color: {label.color};"
								>
									{label.title}
								</div>
								<div class="text-lg text-white">{label.description}</div>
							</div>
						{/each}
					</div>
				</div>
			</div>
		</div>
	</div>
</div>

<!-- Section 6 -->
<div bind:this={section6} class="bg-black" style="clip-path: {clipPathEnd}">
	<div
		class="mx-auto flex w-fit flex-col items-stretch justify-center gap-6 pt-20 pb-10 md:flex-row md:items-center md:pt-40"
	>
		<a
			href="/gold-standard-chicken"
			class="flex items-center justify-center gap-2 rounded-full bg-white py-2 pr-2 pl-5 text-2xl leading-none font-bold text-black transition-colors hover:underline md:py-3 md:pr-3.5 md:pl-6"
		>
			{m['our_brand_story_page.cta_one']()}
			<img src={BaselineArrowRight} alt="" class="h-10 w-10 transition-all group-hover:invert" />
		</a>
		<a
			href="/menu"
			class="flex items-center justify-center gap-2 rounded-full border-2 border-white py-2 pr-2 pl-5 text-2xl leading-none font-bold text-white transition-colors hover:underline md:py-3 md:pr-3.5 md:pl-6"
		>
			{m['our_brand_story_page.cta_two']()}
			<div class="h-10 w-10 p-2">
				<img src={PlayIcon} alt="" class="transition-all group-hover:invert" />
			</div>
		</a>
	</div>
	<div class="w-full">
		<img src={PeriVector} alt="" class="hidden w-full md:block" />
		<img src={MobilePeriVector} alt="" class="w-full md:hidden" />
	</div>
</div>

<style>
	.first-bg {
		background: linear-gradient(180deg, #ce0a24 0%, #000000 100%);
	}

	.last-bg {
		background: linear-gradient(180deg, rgba(102, 5, 18, 0.6) 7.64%, rgba(0, 0, 0, 0.6) 88.6%);
	}

	.flame-bg-particle-effect {
		background-image: url('images/particle-bg.png');
		background-size: cover;
		background-blend-mode: hard-light;
		opacity: 0.6;
	}
</style>
