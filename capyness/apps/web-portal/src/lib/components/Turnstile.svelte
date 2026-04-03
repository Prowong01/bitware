<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import { browser } from '$app/environment';
	import { PUBLIC_TURNSTILE_SITE_KEY } from '$env/static/public';

	interface Props {
		onSuccess?: (token: string) => void;
		onError?: () => void;
		onExpired?: () => void;
		theme?: 'light' | 'dark' | 'auto';
		size?: 'normal' | 'compact';
		language?: string; // 'auto', 'en', 'zh-cn', 'zh-tw', 'ms', etc.
	}

	const {
		onSuccess,
		onError,
		onExpired,
		theme = 'light',
		size = 'normal',
		language = 'en'
	}: Props = $props();

	let container: HTMLDivElement;
	let widgetId: string | null = null;

	const renderWidget = () => {
		if (browser && (window as any).turnstile && container) {
			widgetId = (window as any).turnstile.render(container, {
				sitekey: PUBLIC_TURNSTILE_SITE_KEY,
				theme,
				size,
				language,
				callback: (token: string) => onSuccess?.(token),
				'error-callback': () => onError?.(),
				'expired-callback': () => onExpired?.()
			});
		}
	};

	export const reset = () => {
		if (browser && (window as any).turnstile && widgetId) {
			(window as any).turnstile.reset(widgetId);
		}
	};

	onMount(() => {
		if (!browser) return;

		if ((window as any).turnstile) {
			renderWidget();
			return;
		}

		const checkInterval = setInterval(() => {
			if ((window as any).turnstile) {
				clearInterval(checkInterval);
				renderWidget();
			}
		}, 100);

		return () => clearInterval(checkInterval);
	});

	onDestroy(() => {
		if (browser && (window as any).turnstile && widgetId) {
			(window as any).turnstile.remove(widgetId);
		}
	});
</script>

<svelte:head>
	<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
</svelte:head>

<div bind:this={container} class="cf-turnstile"></div>
