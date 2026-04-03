<script lang="ts">
	import Footer from '$lib/components/Footer.svelte';
	import Header from '$lib/components/Header.svelte';
	import '../app.css';
	import { onMount } from 'svelte';
	import type { LayoutProps, PageProps } from './$types';
	import { alertMessage } from '$lib/store';
	import { slide } from 'svelte/transition';

	let { data, children }: LayoutProps = $props();
	const userProfile = data.user || null;
	const canBook = data.canBook ?? true;
	let showAlert = $state(false);
	let alertTimeout: any;

	onMount(() => {
		const headerBackground = document.getElementById('header-background');

		window.addEventListener('scroll', () => {
			if (headerBackground) {
				if (window.scrollY > 0) {
					headerBackground.style.maxHeight = '128px';
				} else {
					headerBackground.style.maxHeight = '0';
				}
			}
		});

		alertMessage.subscribe((message) => {
			if (message) {
				showAlert = true;
				alertTimeout = setTimeout(() => {
					showAlert = false;
					alertMessage.set(null); // Clear the message after showing the alert
				}, 3000);
			} else {
				showAlert = false;
			}
		});
	});
</script>

<div class="min-h-screen bg-background">
	<Header {userProfile} {canBook} />
	{@render children()}
	<Footer />	
</div>

{#if showAlert}
    <div 
        role="alert" 
        class="alert rounded-2xl z-[100003] fixed top-5 left-1/2 -translate-x-1/2 shadow-lg"
        transition:slide={{ duration: 300 }}
        >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 shrink-0 stroke-current" fill="none" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>{$alertMessage}</span>
    </div>
{/if}
