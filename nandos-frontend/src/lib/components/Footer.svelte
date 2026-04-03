<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import { CountryCode } from '$lib/types/enum';
	import { onMount } from 'svelte';
	import OpenInNewIcon from '$lib/assets/images/open_in_new.svg';
	import HalalCertIcon from '$lib/assets/images/halal.svg';
	import AppStoreImage from '$lib/assets/images/footer/App Store Image.png';
	import GooglePlayImage from '$lib/assets/images/footer/Google Play Image.png';
	import FacebookIcon from '$lib/assets/images/footer/gg_facebook.svg';
	import TikTokIcon from '$lib/assets/images/footer/ic_outline-tiktok.svg';
	import InstagramIcon from '$lib/assets/images/footer/basil_instagram-solid.svg';
	import XIcon from '$lib/assets/images/footer/fa6-brands_x-twitter.svg';
	import YoutubeIcon from '$lib/assets/images/footer/line-md_youtube-filled.svg';

	interface Props {
		countryCode: string;
	}

	let { countryCode }: Props = $props();

	let fBUrl = $state('');
	let tiktokUrl = $state('');
	let instagramUrl = $state('');
	let xUrl = $state('');
	let youtubeUrl = $state('');
	let googlePlayUrl = $state('');
	let appStoreUrl = $state('');
	if (countryCode === CountryCode.MY) {
		fBUrl = 'https://www.facebook.com/NandosMY/';
		tiktokUrl = 'https://www.tiktok.com/@nandosmy?lang=en';
		instagramUrl = 'https://www.instagram.com/nandosmy/';
		xUrl = 'https://x.com/NandosMY';
		youtubeUrl = 'https://www.youtube.com/channel/UCP9aT48_vPKnQWUX8gqEJHw';
		googlePlayUrl =
			'https://play.google.com/store/apps/details?id=nandos.android.appmy&pcampaignid=web_share';
		appStoreUrl = 'https://apps.apple.com/my/app/nandos-malaysia/id891200254';
	} else if (countryCode === CountryCode.SG) {
		fBUrl = 'https://www.facebook.com/nandosSG/';
		tiktokUrl = ' https://www.tiktok.com/@nandossg?lang=en';
		instagramUrl = 'https://www.instagram.com/nandossg/';
		xUrl = 'https://x.com/NandosSG';
		youtubeUrl = 'https://www.youtube.com/user/NandosPPCSingapore';
		googlePlayUrl =
			'https://play.google.com/store/apps/details?id=nandos.android.appsg&pcampaignid=web_share';
		appStoreUrl = 'https://apps.apple.com/my/app/nandos-singapore/id891222132';
	}
</script>

<div class="relative z-100 bg-black text-white">
	<div
		class="container flex flex-col items-center justify-center gap-6 p-6 md:gap-10 md:px-[120px] md:py-20"
	>
		<div
			class="mx-auto grid w-fit grid-cols-2 gap-6 md:flex md:w-full md:flex-row md:items-start md:justify-between md:gap-5"
		>
			<div class="flex flex-col items-start justify-start gap-4 md:gap-6">
				<h1 class="-rotate-3 font-brand">{m.about_us()}</h1>
				<a class="text-text-light" href="/our-brand-story">{m.our_brand_story()}</a>
				<a class="text-text-light" href="/gold-standard-chicken">{m.gold_standard_chicken()}</a>
				<a class="text-text-light" href="/our-purpose">{m.our_purpose()}</a>
				<a class="text-text-light" href="/extra-hot-news">{m.extra_hot_news()}</a>
				<a class="text-text-light" href="/careers">{m.careers()}</a>
			</div>
			<div class="flex flex-col items-start justify-start gap-4 md:gap-6">
				<h1 class="-rotate-3 font-brand">{m.our_food()}</h1>
				<a class="text-text-light" href="/menu">{m.our_menu()}</a>
				<a class="text-text-light" href="/halal-policy">
					{m.halal_policy()}
					<img src={HalalCertIcon} alt="Halal Certification Icon" class="ms-1 inline-block" />
				</a>
				<a class="text-text-light" href="/peri-peri">{m.peri_peri_home()}</a>
				<a class="text-text-light" href="/recipes">{m.recipes()}</a>
			</div>
			<div class="flex flex-col items-start justify-start gap-4 md:gap-6">
				<h1 class="-rotate-3 font-brand">{m.our_services()}</h1>
				<a class="text-text-light" href="/" target="_blank">
					{m.order_delivery()}
					<img src={OpenInNewIcon} alt="Open in new window icon" class="ms-1 inline-block" />
				</a>
				<a class="text-text-light" href="/" target="_blank">
					{m.order_takeaway()}
					<img src={OpenInNewIcon} alt="Open in new window icon" class="ms-1 inline-block" />
				</a>
				<a class="text-text-light" href="/rewards">{m.rewards()}</a>
				<!-- <a class="text-text-light" href="/" target="_blank">{m.gift_vouchers()}</a> -->
				<!-- <a class="text-text-light" href="/rate-our-griller">{m.rate_our_griller()}</a> -->
			</div>
			<div class="flex flex-col items-start justify-start gap-4 md:gap-6">
				<h1 class="-rotate-3 font-brand">{m.help_and_support()}</h1>
				{#if countryCode === CountryCode.MY}
					<a class="text-text-light" href="/e-invoice">{m.e_invoice()}</a>
				{/if}
				<a class="text-text-light" href="/restaurants">{m.find_a_nandos()}</a>
				<a class="text-text-light" href="/contact-us">{m.contact_us()}</a>
				<a class="text-text-light" href="/faqs">{m.faqs()}</a>
				<a class="text-text-light" href="/terms-and-conditions">{m.terms_and_conditions()}</a>
			</div>
		</div>
		<div class="w-full border-t border-border"></div>
		<div class="flex flex-col items-center justify-center gap-6 md:gap-10">
			<div class="flex flex-row items-center justify-center gap-4">
				<a href={fBUrl} target="_blank">
					<img src={FacebookIcon} alt="Facebook" class="h-9 w-9" />
				</a>
				<a href={tiktokUrl} target="_blank">
					<img src={TikTokIcon} alt="TikTok" class="h-9 w-9" />
				</a>
				<a href={instagramUrl} target="_blank">
					<img src={InstagramIcon} alt="Instagram" class="h-9 w-9" />
				</a>
				<a href={xUrl} target="_blank">
					<img src={XIcon} alt="X" class="h-9 w-9" />
				</a>
				<a href={youtubeUrl} target="_blank">
					<img src={YoutubeIcon} alt="YouTube" class="h-9 w-9" />
				</a>
			</div>
			<div class="flex flex-row items-center justify-center gap-4">
				<a href={appStoreUrl} target="_blank">
					<img src={AppStoreImage} alt="App Store" />
				</a>
				<a href={googlePlayUrl} target="_blank">
					<img src={GooglePlayImage} alt="Google Play" />
				</a>
			</div>
			<div
				class="grid grid-cols-2 gap-4 text-xs font-bold text-text-light md:flex md:h-fit md:flex-row md:items-stretch md:justify-center md:gap-5 md:text-sm"
			>
				<button
					class="cursor-pointer text-left md:text-center"
					type="button"
					data-cc="show-preferencesModal">{m.cookie_preferences()}</button
				>
				<div class="hidden border-l border-border md:block"></div>
				<a class="text-left md:text-center" href="/personal-data-protection-policy"
					>{m.personal_data_protection_policy()}</a
				>
				<div class="hidden border-l border-border md:block"></div>
				<a class="text-left md:text-center" href="/anti-corruption-policy"
					>{m['legal_content.anti_corruption_policy.anti_corruption_policy']()}</a
				>
				<div class="hidden border-l border-border md:block"></div>
				<a class="text-left md:text-center" href="/whistleblowing-policy"
					>{m['legal_content.whistleblowing_policy.whistleblowing_policy']()}</a
				>
			</div>
			<p class="text-center text-xs text-text-light md:text-sm">
				© Copyright {new Date().getFullYear()}
				{#if countryCode === CountryCode.MY}
					Nando's Chickenland Malaysia Sdn Bhd (199701036064) (451564-W)
				{:else if countryCode === CountryCode.SG}
					Nando's Chickenland Singapore Pte Ltd (200208738-D)
				{/if}
			</p>
		</div>
	</div>
</div>

<style>
	h1 {
		font-size: 1.5rem;
		line-height: 100%;
	}

	a {
		line-height: 150%;
	}

	@media (min-width: 768px) {
		h1 {
			font-size: 2.5rem;
		}
	}
</style>
