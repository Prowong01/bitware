<script lang="ts">
	import type { CarouselSlide } from '$lib/types/carousel';
	import { Splide, SplideSlide, SplideTrack } from '@splidejs/svelte-splide';
	import '@splidejs/splide/css/core';
	import ActiveIndicator from '$lib/assets/icons/home/home-active-carousel.svg';
	import { isVideoUrl } from '$lib/utils/media';
	import { FastAverageColor } from 'fast-average-color';
	import PlayIcon from '$lib/components/icons/PlayIcon.svelte';

	let { slides = [] }: { slides: CarouselSlide[] } = $props();

	let splideInstance: Splide | undefined = $state();
	let currentIndex = $state(0);
	let buttonColor = $state<'black' | 'white'>('white');
	let mediaElements = new Map<string, HTMLVideoElement | HTMLImageElement>();

	// Register event listener when Splide instance is available
	$effect(() => {
		if (splideInstance?.splide) {
			const splide = splideInstance.splide;
			splide.on('moved', (newIndex: number) => {
				currentIndex = newIndex;
			});
		}
	});

	// Detect background color and update button color (only for videos)
	$effect(() => {
		const currentSlide = slides[currentIndex];
		if (!currentSlide) return;

		// Detect color dynamically
		const mediaElement = mediaElements.get(currentSlide.id);
		if (!mediaElement) return;

		try {
			const fac = new FastAverageColor();
			const color = fac.getColor(mediaElement, { mode: 'speed' });
			buttonColor = color.isDark ? 'white' : 'black';
		} catch (e) {
			// Fallback to black on error
			buttonColor = 'black';
		}
	});

	function goToSlide(index: number) {
		splideInstance?.splide?.go(index);
	}

	function handleMediaLoad(slideId: string, element: HTMLVideoElement | HTMLImageElement) {
		mediaElements.set(slideId, element);
		// Trigger color detection when media loads
		if (slides[currentIndex]?.id === slideId) {
			// Detect color
			try {
				const fac = new FastAverageColor();
				const color = fac.getColor(element, { mode: 'speed' });
				buttonColor = color.isDark ? 'white' : 'black';
			} catch (e) {
				buttonColor = 'black';
			}
		}
	}
</script>

<div class="relative w-full overflow-hidden">
	<Splide
		bind:this={splideInstance}
		hasTrack={false}
		options={{
			type: 'loop',
			drag: true,
			pagination: false,
			arrows: false,
			speed: 500,
			easing: 'ease-in-out',
			autoplay: true,
			interval: 5000,
			pauseOnHover: false
		}}
	>
		<SplideTrack>
			{#each slides as slide (slide.id)}
				<SplideSlide>
					<div class="carousel-slide relative w-full">
						{#if isVideoUrl(slide.desktopMedia) || isVideoUrl(slide.mobileMedia)}
							<video
								autoplay
								loop
								muted
								playsinline
								crossorigin="anonymous"
								class="absolute inset-0 h-full w-full object-cover"
								onloadeddata={(e) => handleMediaLoad(slide.id, e.currentTarget as HTMLVideoElement)}
							>
								<source src={slide.desktopMedia} media="(min-width: 421px)" />
								<source src={slide.mobileMedia} />
							</video>
						{:else}
							<picture class="absolute inset-0">
								<source media="(min-width: 421px)" srcset={slide.desktopMedia} />
								<img
									src={slide.mobileMedia}
									alt=""
									class="h-full w-full object-cover"
									crossorigin="anonymous"
									onload={(e) => handleMediaLoad(slide.id, e.currentTarget as HTMLImageElement)}
								/>
							</picture>
						{/if}
					</div>
				</SplideSlide>
			{/each}
		</SplideTrack>
	</Splide>

	<!-- Play Button - positioned above dot indicators -->
	{#if slides[currentIndex]?.buttonText}
		{#if slides[currentIndex]?.isAutoColor}
			<div class="absolute bottom-[20%] left-1/2 z-10 -translate-x-1/2 md:bottom-[25%]">
				<a
					href={slides[currentIndex].buttonLink || '#'}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex items-center gap-2 rounded-full pt-3 pr-3.5 pb-3 pl-6 transition-colors duration-300 {buttonColor ===
					'white'
						? 'bg-white text-black hover:bg-white/90'
						: 'bg-black text-white hover:bg-black/50'}"
				>
					<span class="font-barlow leading-none font-bold md:text-xl lg:text-2xl"
						>{slides[currentIndex].buttonText}</span
					>
					<PlayIcon class="h-3 w-3" color={buttonColor === 'white' ? 'black' : 'white'}></PlayIcon>
				</a>
			</div>
		{:else}
			<div class="absolute bottom-[20%] left-1/2 z-10 -translate-x-1/2 md:bottom-[25%]">
				<a
					href={slides[currentIndex].buttonLink || '#'}
					target="_blank"
					rel="noopener noreferrer"
					class="inline-flex items-center gap-2 rounded-full pt-3 pr-3.5 pb-3 pl-6 duration-300"
					style="background-color: {slides[currentIndex].buttonColor}; color: {slides[currentIndex]
						.buttonTextColor};"
				>
					<span class="font-barlow leading-none font-bold md:text-xl lg:text-2xl"
						>{slides[currentIndex].buttonText}</span
					>
					<PlayIcon class="h-3 w-3" color={slides[currentIndex].buttonTextColor}></PlayIcon>
				</a>
			</div>
		{/if}
	{/if}

	<!-- Custom Dot Indicators -->
	{#if slides.length > 1}
		<div
			class="absolute bottom-[10%] left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 md:bottom-[10%]"
		>
			{#each slides as slide, index (slide.id)}
				<button
					type="button"
					onclick={() => goToSlide(index)}
					class="transition-all duration-300"
					aria-label="Go to slide {index + 1}"
					aria-current={index === currentIndex ? 'true' : 'false'}
				>
					{#if index === currentIndex}
						<img src={ActiveIndicator} alt="" class="h-4" />
					{:else}
						<span class="block h-3 w-3 cursor-pointer rounded-full bg-white"></span>
					{/if}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.carousel-slide {
		aspect-ratio: 0.83;
	}

	@media (min-width: 768px) {
		.carousel-slide {
			aspect-ratio: 2/1;
		}
	}
</style>
