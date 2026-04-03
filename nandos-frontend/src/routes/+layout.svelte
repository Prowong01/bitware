<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import 'vanilla-cookieconsent/dist/cookieconsent.css';
	import * as CookieConsent from 'vanilla-cookieconsent';
	import { onMount } from 'svelte';
	import Header from '$lib/components/Header.svelte';
	import Footer from '$lib/components/Footer.svelte';
	import Banner from '$lib/components/Banner.svelte';
	import FAB from '$lib/components/FAB.svelte';
	import { Language } from '$lib/types/enum';
	import SgFoodAggregatorOverlay from '$lib/components/SgFoodAggregatorOverlay.svelte';
	import { isSgFoodAggregatorOpen } from '$lib/store.js';

	let { children, data } = $props();

	if (data.countryCode !== 'SG') {
		isSgFoodAggregatorOpen.set(false);
	}

	const cookieConfig: CookieConsent.CookieConsentConfig = {
		categories: {
			necessary: {
				enabled: true,
				readOnly: true
			},
			analytics: {
				enabled: false,
				autoClear: {
					cookies: [
						{
							name: /^(_ga|_gid)/
						}
					]
				}
			},
			marketing: {
				enabled: false
			}
		},
		language: {
			default: data.language,
			translations: {
				en: async () => {
					const res = await fetch('/cookie-consent/en.json');
					return res.json();
				},
				ms: async () => {
					const res = await fetch('/cookie-consent/ms.json');
					return res.json();
				}
			}
		},
		guiOptions: {
			consentModal: {
				layout: 'box',
				position: 'bottom left',
				flipButtons: false,
				equalWeightButtons: true
			},
			preferencesModal: {
				layout: 'box',
				// position: 'left right',
				flipButtons: false,
				equalWeightButtons: true
			}
		},
		onConsent: ({ cookie }) => {
			if (CookieConsent.acceptedCategory('analytics')) {
				initGA();
			}
		},
		onChange: ({ cookie, changedCategories }) => {
			if (changedCategories.includes('analytics')) {
				if (!CookieConsent.acceptedCategory('analytics')) {
					location.reload();
				} else {
					initGA();
				}
			}
		}
	};

	const initGA = () => {
		// Only load if not already loaded
		if ((window as any).gtag) return;

		// Google Analytics
		const script = document.createElement('script');
		script.async = true;
		script.src = `https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX`;
		document.head.appendChild(script);

		(window as any).dataLayer = (window as any).dataLayer || [];
		function gtag(...args: any[]) {
			(window as any).dataLayer.push(args);
		}
		(window as any).gtag = gtag;

		gtag('js', new Date());
		gtag('config', 'G-XXXXXXXXXX');
	};

	onMount(() => {
		CookieConsent.run(cookieConfig);
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#each data.bannerTexts as bannerText}
	<Banner {bannerText}></Banner>
{/each}
<Header
	countryCode={data.countryCode}
	language={data.language as Language}
	singaporeMenuLink={data.singaporeMenuLink}
></Header>
<div class="min-h-[50vh]">
	{@render children()}
</div>
<Footer countryCode={data.countryCode}></Footer>
<FAB countryCode={data.countryCode} />
<SgFoodAggregatorOverlay />
