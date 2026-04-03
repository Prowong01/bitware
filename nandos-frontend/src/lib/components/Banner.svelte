<script lang="ts">
	import { onMount } from 'svelte';
	import DOMPurify from 'dompurify';
	import { marked } from 'marked';

	interface Props {
		bannerText: string;
	}

	let { bannerText }: Props = $props();
	let htmlBannerText: string = $state('');

	marked.setOptions({
		breaks: true, // Convert \n to <br>
		gfm: true // GitHub Flavored Markdown
	});

	onMount(async () => {
		const parsed = await marked.parse(bannerText);
		htmlBannerText = DOMPurify.sanitize(parsed);
	});
</script>

<div class="relative z-10 w-full bg-black p-3">
	<p class="text-center text-sm text-white md:text-base">{@html htmlBannerText}</p>
</div>

<style></style>
