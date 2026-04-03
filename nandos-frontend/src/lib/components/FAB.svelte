<script lang="ts">
	import { fabState, isSgFoodAggregatorOpen } from '$lib/store';
	import { CountryCode, FabState } from '$lib/types/enum';
	import { DotLottieSvelte } from '@lottiefiles/dotlottie-svelte';
	import type { DotLottie } from '@lottiefiles/dotlottie-svelte';
	import ContactImg from '$lib/assets/images/fab/Contact.png';
	import MobileContactImg from '$lib/assets/images/fab/Contact (M).png';

	interface Props {
		countryCode: string;
	}

	let { countryCode }: Props = $props();

	let dotLottie: DotLottie | null = null;

	// Draggable state
	let isDragging = $state(false);
	let position = $state<{ x: number; y: number } | null>(null);
	let offset = { x: 0, y: 0 };

	const handlePointerDown = (e: PointerEvent) => {
		isDragging = true;
		const target = e.currentTarget as HTMLElement;
		target.setPointerCapture(e.pointerId);

		const rect = target.getBoundingClientRect();
		offset = {
			x: e.clientX - rect.left,
			y: e.clientY - rect.top
		};

		// Convert from right/bottom to left/top on first drag
		if (!position) {
			position = { x: rect.left, y: rect.top };
		}
	};

	const handlePointerMove = (e: PointerEvent) => {
		if (!isDragging) return;

		position = {
			x: e.clientX - offset.x,
			y: e.clientY - offset.y
		};
	};

	const handlePointerUp = () => {
		isDragging = false;
	};

	const redirectOrderNow = () => {
		if (countryCode === CountryCode.MY) {
			window.open(
				'https://food.grab.com/my/en/chain/nandos-delivery',
				'_blank',
				'noopener,noreferrer'
			);
		} else {
			isSgFoodAggregatorOpen.set(true);
		}
	};

	const redirectContact = () => {
		window.location.href = 'contact-us';
	};
</script>

<div
	class="fixed z-500 cursor-grab touch-none"
	class:cursor-grabbing={isDragging}
	style={position ? `left: ${position.x}px; top: ${position.y}px;` : 'right: 24px; bottom: 24px;'}
	onpointerdown={handlePointerDown}
	onpointermove={handlePointerMove}
	onpointerup={handlePointerUp}
>
	{#if $fabState === FabState.ORDER}
		<button class="aspect-square h-[65px] cursor-pointer md:h-[100px]" onclick={redirectOrderNow}>
			<DotLottieSvelte
				src="/animations/fab/Order Now.lottie"
				loop
				autoplay
				dotLottieRefCallback={(ref) => (dotLottie = ref)}
			/>
		</button>
	{:else if $fabState === FabState.CONTACT}
		<button class="aspect-square h-[65px] cursor-pointer md:h-[100px]" onclick={redirectContact}>
			<img class="hidden h-full w-auto md:block" src={ContactImg} alt="Contact" />
			<img class="block h-full w-auto md:hidden" src={MobileContactImg} alt="Contact" />
		</button>
	{:else}{/if}
</div>
