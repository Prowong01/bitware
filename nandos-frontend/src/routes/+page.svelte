<script lang="ts">
	import GreenVector from '$lib/assets/images/home-green-vector.svg';
	import RedVector from '$lib/assets/images/home-red-vector.svg';
	import Phone from '$lib/assets/images/home-phone.webp';
	import HomeCarousel from '$lib/components/HomeCarousel.svelte';
	import HomeActionButtons from '$lib/components/HomeActionButtons.svelte';
	import { fabState } from '$lib/store.js';
	import { FabState } from '$lib/types/enum.js';
	import { onMount } from 'svelte';
	import * as m from '$lib/paraglide/messages.js';
	import GSC from '$lib/assets/images/gsc.png';
	import GSCBg from '$lib/assets/images/gsc-bg.png';
	import BaselineArrowRight from '$lib/assets/icons/careers/baseline-arrow-right.svg';
	import BeginningBg from '$lib/assets/images/beginning.jpg';
	import Section4Bg from '$lib/assets/images/brand/Section 3 Bg.jpg';
	import Flame from '$lib/assets/images/flame.svg';
	import { fadeInOnView } from '$lib/utils/fadeInOnView.js';
	import { breakpoint } from '$lib/store.js';

	let { data } = $props();

	let section3: HTMLDivElement;
	let section4: HTMLDivElement;

	let isSection1Visible = $state(false);
	let isSection1Part2Visible = $state(false);
	let isSection2Visible = $state(false);
	let isSection2Part2Visible = $state(false);
	let isSection3Visible = $state(false);
	let isSection3Part2Visible = $state(false);
	let isSection4Visible = $state(false);
	let isSection4Part2Visible = $state(false);

	const calculateClipPath = () => {
		// 16:9 with 10% diagonal angle
		const angleInRadians = Math.atan((9 * 0.1) / 16);
		const offset = window.innerWidth * Math.tan(angleInRadians);

		const section3Offset = (offset / section3.getBoundingClientRect().height) * 100;
		section3.style.clipPath = `polygon(0 ${section3Offset}%, 100% 0, 100% ${100 - section3Offset}%, 0 100%)`;
		section3.style.marginTop = `-${offset}px`;

		const section8Offset = (offset / section4.getBoundingClientRect().height) * 100;
		section4.style.clipPath = `polygon(0 ${section8Offset}%, 100% 0, 100% 100%, 0 100%)`;
		section4.style.marginTop = `-${offset}px`;
	};

	onMount(() => {
		fabState.set(FabState.ORDER);

		breakpoint.subscribe(() => {
			console.log('breakpoint changed', $breakpoint);
		});

		calculateClipPath();
	});
</script>

<svelte:window on:resize={calculateClipPath} />

<HomeCarousel slides={data.carouselSlides} />
<HomeActionButtons countryCode={data.countryCode} sgMenuLink={data.singaporeMenuLink} />
<!-- Section 1 -->
<div
	class="relative w-full overflow-hidden bg-secondary px-6 py-4 md:px-20"
	use:fadeInOnView={{
		threshold: 0.9
	}}
	onenterview={() => {
		isSection1Visible = true;

		setTimeout(() => {
			isSection1Part2Visible = true;
		}, 1100);
	}}
>
	<div class="absolute bottom-0 left-0 z-1 h-fit w-full">
		<img class="w-full" src={GreenVector} alt="" />
	</div>
	{#if typeof window !== 'undefined'}
		<div
			class="relative z-2 mx-auto flex max-w-[1440px] flex-col-reverse items-center justify-center gap-0 md:flex-row md:gap-7 md:gap-20 lg:-my-[10%]"
		>
			<div
				class="-mt-[20%] -mb-[40%] transition-all md:mt-0 md:mb-0 md:w-1/2 {isSection1Visible
					? 'translate-y-[22%] duration-800 ease-in'
					: 'translate-y-4/5'} {isSection1Part2Visible
					? '-rotate-3 duration-500 ease-out'
					: 'rotate-0'}"
			>
				<img src={Phone} alt="Phone" />
			</div>
			<div
				class="-mb-[10%] transition-all delay-200 md:mb-0 md:w-1/2 {isSection1Visible
					? 'translate-y-0 opacity-100 duration-600 ease-in'
					: '-translate-y-[120%] opacity-0'}"
			>
				<div class="mx-auto mb-6 w-fit md:mx-[unset]">
					<div
						class="relative z-2 mx-auto w-fit rounded-[8px] bg-primary px-3 text-2xl leading-[150%] font-bold text-white md:mx-[unset] md:ml-1 md:text-4xl"
					>
						{m['home_page.section_one_subtitle_one']()}
					</div>
					<h2
						class="relative z-1 -mt-[5%] -mb-[2%] w-fit -rotate-3 rounded-[16px] bg-black px-5 font-brand text-[clamp(80px,4vw,124px)] text-white"
					>
						{m['home_page.section_one_title']()}
					</h2>
					<div
						class="relative z-2 mx-auto w-fit rounded-[8px] bg-primary px-3 text-2xl leading-[150%] font-bold text-white md:mx-[unset] md:ml-1 md:text-4xl"
					>
						{m['home_page.section_one_subtitle_two']()}
					</div>
				</div>
				<p class="mb-4 text-center text-[18px] md:mb-8 md:text-left md:text-[28px]">
					{m['home_page.section_one_description']()}
				</p>
				<a
					href="/rewards"
					class="mx-auto flex w-fit items-center justify-center gap-2 rounded-full bg-black py-2 pr-2 pl-5 text-xl leading-none font-bold text-white transition-colors hover:underline md:mx-[unset] md:py-3 md:pr-3.5 md:pl-6 md:text-2xl"
				>
					{m['home_page.section_one_cta']()}
					<img src={BaselineArrowRight} alt="" class="h-10 w-10 invert transition-all" />
				</a>
			</div>
		</div>
	{/if}
</div>
<!-- Section 2 -->
<div
	class="relative w-full overflow-x-hidden bg-red-500 px-6 py-16 md:px-20 md:py-30"
	use:fadeInOnView={{
		threshold: 0.9
	}}
	onenterview={() => {
		isSection2Visible = true;

		setTimeout(() => {
			isSection2Part2Visible = true;
		}, 500);
	}}
>
	<div class="absolute top-0 left-0 h-fit w-full">
		<img class="w-full" src={RedVector} alt="" />
	</div>

	{#if typeof window !== 'undefined'}
		<div
			class="mx-auto flex max-w-[1440px] flex-col items-center justify-center gap-7 md:flex-row md:gap-20"
		>
			<div
				class="transition-all duration-300 ease-out md:w-1/2 {$breakpoint === 'sm'
					? isSection2Visible
						? 'translate-y-0 opacity-100'
						: '-translate-y-[120%] opacity-0'
					: isSection2Visible
						? 'translate-x-0 opacity-100'
						: '-translate-x-[120%] opacity-0'}"
			>
				<div class="md:pr-4">
					<h2
						class="mb-4 -rotate-3 text-center font-brand text-[clamp(52px,6vw,124px)] leading-[100%] text-white md:text-left"
					>
						{m['home_page.section_two_title']()}
					</h2>
					<p class="mb-5 text-center text-white md:text-left md:text-2xl md:font-medium">
						{m['home_page.section_two_description']()}
					</p>
					<a
						href="/gold-standard-chicken"
						class="mx-auto flex w-fit items-center justify-center gap-2 rounded-full bg-black py-2 pr-2 pl-5 text-xl leading-none font-bold text-white transition-colors hover:underline md:mx-[unset] md:py-3 md:pr-3.5 md:pl-6 md:text-2xl"
					>
						{m['home_page.section_two_cta']()}
						<img src={BaselineArrowRight} alt="" class="h-10 w-10 invert transition-all" />
					</a>
				</div>
			</div>
			<div
				class="relative transition-all delay-100 duration-400 ease-out md:w-1/2 {$breakpoint ===
				'sm'
					? isSection2Visible
						? 'translate-y-0 opacity-100'
						: 'translate-y-[120%] opacity-0'
					: isSection2Visible
						? 'translate-x-0 opacity-100'
						: 'translate-x-[120%] opacity-0'}
				{isSection2Part2Visible ? 'rotate-0' : '-rotate-3'}"
			>
				<div class="absolute top-1/2 right-0 w-[120%] -translate-y-1/2">
					<img class="w-full" src={GSC} alt="Gold Standard Chicken" />
				</div>
				<img src={GSCBg} alt="Gold Standard Chicken Background" />
			</div>
		</div>
	{/if}
</div>
<!-- Section 3 -->
<div
	bind:this={section3}
	class="relative w-full overflow-x-hidden px-6 py-16 md:px-20 md:py-30"
	use:fadeInOnView={{
		threshold: 0.9
	}}
	onenterview={() => {
		isSection3Visible = true;

		setTimeout(() => {
			isSection3Part2Visible = true;
		}, 750);
	}}
>
	{#if typeof window !== 'undefined'}
		<div class="absolute inset-0 z-1">
			<img
				src={BeginningBg}
				alt="Our Beginning Background"
				class="h-full w-full origin-bottom object-cover md:origin-left {isSection3Visible
					? ' scale-x-100'
					: ' scale-x-115'} transition-transform duration-500 ease-out"
			/>
		</div>
		<div
			class="relative z-2 mx-auto flex max-w-[1440px] flex-col-reverse items-center justify-center gap-7 md:flex-row md:gap-20"
		>
			<div class="h-[400px] w-full md:h-0 md:w-1/2"></div>
			<div
				class="h-1/2 transition-all delay-150 duration-400 ease-out md:h-auto md:w-1/2 {$breakpoint ===
				'sm'
					? isSection3Visible
						? 'translate-y-0 opacity-100'
						: 'opacitiy-0 -translate-y-[120%]'
					: isSection3Visible
						? 'translate-x-0 opacity-100'
						: 'opacitiy-0 translate-x-[120%]'}"
			>
				<div class="rounded-[24px] bg-black/60 p-6 md:rounded-[40px] md:p-14">
					<div
						class="mb-3 flex flex-col items-center gap-0 text-white transition-transform duration-400 md:mb-6 md:items-start {isSection3Part2Visible
							? '-rotate-3'
							: 'rotate-0'}"
					>
						<div
							class="w-fit rounded-[8px] bg-[#CE0A24] px-1 text-xl font-bold md:px-2 md:text-[32px]"
						>
							{m['home_page.section_three_subtitle']()}
						</div>
						<h2 class="font-brand text-[clamp(58px,4vw,96px)] leading-[100%]">
							{m['home_page.section_three_title']()}
						</h2>
					</div>
					<p class="mb-6 text-center text-white md:mb-12 md:text-left md:text-2xl md:font-medium">
						{m['home_page.section_three_description']()}
					</p>
					<a
						href="/our-brand-story"
						class="mx-auto flex w-fit items-center justify-center gap-2 rounded-full bg-black py-2 pr-2 pl-5 text-xl leading-none font-bold text-white transition-colors hover:underline md:mx-[unset] md:py-3 md:pr-3.5 md:pl-6 md:text-2xl"
					>
						{m['home_page.section_three_cta']()}
						<img src={BaselineArrowRight} alt="" class="h-10 w-10 invert transition-all" />
					</a>
				</div>
			</div>
		</div>
	{/if}
</div>
<!-- Section 4 -->
<div
	bind:this={section4}
	class="flame-bg-particle-effect relative flex aspect-[1.3] w-full items-center justify-center px-6 py-16 md:aspect-auto md:px-[80px] md:py-30"
	use:fadeInOnView={{
		threshold: 0.9
	}}
	onenterview={() => {
		isSection4Visible = true;

		setTimeout(() => {
			isSection4Part2Visible = true;
		}, 600);
	}}
>
	<div class="absolute inset-0 z-1">
		<img class="h-full w-full object-cover" src={Section4Bg} alt="Section 4 Background" />
	</div>
	<div
		class="absolute -bottom-2/10 left-1/2 z-2 -translate-x-1/2 transition-all duration-600 ease-in {isSection4Visible
			? 'translate-y-0 scale-100'
			: 'translate-y-2 scale-90'}"
	>
		<img src={Flame} alt="Section 4 Background" />
	</div>
	<div class="relative z-3">
		<h2
			class="-rotate-3 text-center font-brand text-[clamp(47px,6.5vw,124px)] text-white transition-all duration-400 ease-in {isSection4Visible
				? 'translate-x-0 scale-100 opacity-100'
				: '-translate-x-[120%] scale-85 opacity-0'}
				{isSection4Part2Visible ? '-rotate-3' : 'rotate-0'}"
		>
			{m['home_page.section_four_title']()}
		</h2>
		<div
			class="mx-auto mb-4 w-fit rounded-[8px] bg-[#FFCD41] px-2 py-1 text-center text-[clamp(16px,2.5vw,36px)] font-bold md:mb-6"
		>
			{m['home_page.section_four_subtitle']()}
		</div>
		<p class="mb-4 text-center text-lg font-medium text-white md:mb-6 md:text-2xl">
			{m['home_page.section_four_description']()}
		</p>
		<a
			href="/extra-hot-news"
			class="mx-auto flex w-fit items-center justify-center gap-2 rounded-full bg-black py-2 pr-2 pl-5 text-xl leading-none font-bold text-white transition-colors hover:underline md:py-3 md:pr-3.5 md:pl-6 md:text-2xl"
		>
			{m['home_page.section_four_cta']()}
			<img src={BaselineArrowRight} alt="" class="h-10 w-10 invert transition-all" />
		</a>
	</div>
</div>

<style>
	.flame-bg-particle-effect {
		background-image: url('images/particle-bg.png');
		background-size: cover;
		background-blend-mode: lighten;
		/* opacity: 0.6; */
	}
</style>
