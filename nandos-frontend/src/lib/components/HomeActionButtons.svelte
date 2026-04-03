<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import DeliveryIcon from '$lib/assets/icons/home/delivery.svg';
	import PickupIcon from '$lib/assets/icons/home/pickup.svg';
	import MenuIcon from '$lib/assets/icons/home/menu.svg';
	import PlayIcon from '$lib/assets/icons/common/play.svg';
	import OrderBg from '$lib/assets/images/home/order-bg.jpg';
	import { CountryCode } from '$lib/types/enum';
	import { isSgFoodAggregatorOpen } from '$lib/store';
	import type { SingaporeMenuLink } from '$lib/types/sg-menu-link';

	let {
		countryCode = CountryCode.MY,
		sgMenuLink = []
	}: {
		countryCode?: CountryCode;
		sgMenuLink?: SingaporeMenuLink[];
	} = $props();

	const redirectOrderDelivery = () => {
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
</script>

<div
	class="relative -mt-6 w-full [clip-path:polygon(0_10%,100%_0,100%_100%,0_100%)] md:-mt-12 md:[clip-path:polygon(0_20%,100%_0,100%_100%,0_100%)] lg:-mt-16 lg:[clip-path:polygon(0_30%,100%_0,100%_100%,0_100%)]"
>
	<!-- Background Image -->
	<img
		src={OrderBg}
		alt=""
		class="absolute inset-0 h-full w-full object-cover"
		aria-hidden="true"
	/>
	<!-- Dark Overlay -->
	<div class="absolute inset-0 bg-black/60"></div>

	<!-- Content -->
	<div class="relative container px-4 pt-10 pb-6 md:px-10 md:pt-16 md:pb-6 lg:px-20 lg:pt-20">
		<div class="flex flex-row justify-center gap-2 md:gap-4 lg:gap-8">
			<button
				class="group relative flex flex-1 cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl px-4 pt-3 pb-4 text-white transition-all duration-300 md:flex-row md:justify-between md:gap-4 md:rounded-[100px] md:px-8 md:py-3"
				onclick={redirectOrderDelivery}
			>
				<!-- Button Background Image -->
				<img
					src={OrderBg}
					alt=""
					class="absolute inset-0 h-full w-full object-cover"
					aria-hidden="true"
				/>
				<div
					class="absolute inset-0 bg-black/40 transition-opacity duration-300 group-hover:opacity-0"
				></div>
				<!-- Primary color hover overlay -->
				<div
					class="absolute inset-0 bg-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100"
				></div>

				<div class="relative flex flex-col items-center gap-2 md:flex-row md:gap-4">
					<img
						src={DeliveryIcon}
						alt=""
						class="z-10 h-[clamp(3rem,2.5rem+1.5vw,4rem)] w-[clamp(3rem,2.5rem+1.5vw,4rem)]"
						aria-hidden="true"
					/>
					<span
						class="text-center text-[clamp(0.875rem,0.5rem+1.5vw,1.5rem)] leading-tight font-bold"
						>{m.home_order_delivery()}</span
					>
				</div>
				<img
					src={PlayIcon}
					alt=""
					class="relative z-10 hidden h-5 w-2.5 md:block"
					aria-hidden="true"
				/>
			</button>
			<a
				href={countryCode === CountryCode.MY
					? 'https://nandos.order.place/home/brand/5767590991364096(modal:directory/popup)?advertisement=true'
					: 'https://order.nandos.com.sg/order/store/2314623517/mode/takeaway?back=true&brandId=1618536414124'}
				target="_blank"
				rel="noopener noreferrer"
				class="group relative flex flex-1 flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl px-4 pt-3 pb-4 text-white transition-all duration-300 md:flex-row md:justify-between md:gap-4 md:rounded-[100px] md:px-8 md:py-3"
			>
				<!-- Button Background Image -->
				<img
					src={OrderBg}
					alt=""
					class="absolute inset-0 h-full w-full object-cover"
					aria-hidden="true"
				/>
				<div
					class="absolute inset-0 bg-black/40 transition-opacity duration-300 group-hover:opacity-0"
				></div>
				<!-- Primary color hover overlay -->
				<div
					class="absolute inset-0 bg-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100"
				></div>

				<div class="relative flex flex-col items-center gap-2 md:flex-row md:gap-4">
					<img
						src={PickupIcon}
						alt=""
						class="z-10 h-[clamp(3rem,2.5rem+1.5vw,4rem)] w-[clamp(3rem,2.5rem+1.5vw,4rem)] group-hover:brightness-0 group-hover:invert"
						aria-hidden="true"
					/>
					<span
						class="text-center text-[clamp(0.875rem,0.5rem+1.5vw,1.5rem)] leading-tight font-bold"
						>{m.home_order_pickup()}</span
					>
				</div>
				<img
					src={PlayIcon}
					alt=""
					class="relative z-10 hidden h-5 w-2.5 md:block"
					aria-hidden="true"
				/>
			</a>
			<a
				href={countryCode === CountryCode.SG ? sgMenuLink?.[0].file : '/menu'}
				target={countryCode === CountryCode.SG ? '_blank' : '_self'}
				rel={countryCode === CountryCode.SG ? 'noopener noreferrer' : ''}
				class="group relative flex flex-1 flex-col items-center justify-center gap-1 overflow-hidden rounded-2xl px-4 pt-3 pb-4 text-white transition-all duration-300 md:flex-row md:justify-between md:gap-4 md:rounded-[100px] md:px-8 md:py-3"
			>
				<!-- Button Background Image -->
				<img
					src={OrderBg}
					alt=""
					class="absolute inset-0 h-full w-full object-cover"
					aria-hidden="true"
				/>
				<div
					class="absolute inset-0 bg-black/40 transition-opacity duration-300 group-hover:opacity-0"
				></div>
				<!-- Primary color hover overlay -->
				<div
					class="absolute inset-0 bg-primary opacity-0 transition-opacity duration-300 group-hover:opacity-100"
				></div>

				<div class="relative flex flex-col items-center gap-2 md:flex-row md:gap-4">
					<img
						src={MenuIcon}
						alt=""
						class="z-10 h-[clamp(3rem,2.5rem+1.5vw,4rem)] w-[clamp(3rem,2.5rem+1.5vw,4rem)] group-hover:brightness-0 group-hover:invert"
						aria-hidden="true"
					/>
					<span
						class="text-center text-[clamp(0.875rem,0.5rem+1.5vw,1.5rem)] leading-tight font-bold"
						>{m.home_view_menu()}</span
					>
				</div>
				<img
					src={PlayIcon}
					alt=""
					class="relative z-10 hidden h-5 w-2.5 md:block"
					aria-hidden="true"
				/>
			</a>
		</div>
	</div>
</div>
