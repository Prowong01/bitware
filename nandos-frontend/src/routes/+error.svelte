<script>
	import { page } from '$app/state';
	import ErrorVector from '$lib/assets/images/error/Background Pattern.svg';
	import MobileErrorVector from '$lib/assets/images/error/Mobile Background Pattern.svg';
</script>

<div
	class="relative flex min-h-[50vh] w-full flex-col items-center justify-center bg-black text-white"
>
	<h1 class="text-center font-brand text-[clamp(60px,10vw,120px)]">{page.status}</h1>
	<p class="text-center text-lg font-bold md:text-[32px]">
		{#if page.status === 404}
			Oops! Page not found.
		{:else}
			Sorry, an unexpected error has occurred.
		{/if}
	</p>
	<div class="absolute bottom-0 left-0 w-full">
		<img src={ErrorVector} alt="Error background pattern" class="hidden w-full md:block" />
		<img
			src={MobileErrorVector}
			alt="Mobile error background pattern"
			class="block w-full md:hidden"
		/>
	</div>
</div>
