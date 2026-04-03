<script lang="ts">
	import Button from '$lib/components/Button.svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';

	const { form } = $props();

	let email = $state(form?.email ?? '');
	let isRedirecting = $state(false);

	$effect(() => {
		if (typeof form?.email === 'string') {
			email = form.email;
		}

		if (form?.success && !isRedirecting) {
			isRedirecting = true;
			const target = form?.email ?? email;
			goto(`/verify-email?email=${encodeURIComponent(target ?? '')}`);
		}

		if (!form?.success) {
			isRedirecting = false;
		}
	});
</script>

<div class="flex w-full flex-col items-center justify-center">
	<div class="w-1/3 max-w-200 min-w-100">
		<h1 class="text-primary mb-8 px-8 text-center text-4xl font-semibold">
			Send Verification Code
		</h1>
		<p class="mb-6 px-8 text-center text-gray-700">
			Enter your email address and we will send you a verification code.
		</p>
		<form method="POST" use:enhance class="flex w-full flex-col items-center justify-center gap-4 px-8">
			<input type="email" id="email" name="email" placeholder="Email" bind:value={email} required />
			{#if form?.error}
				<small class="w-full text-center text-red-500">{form.error}</small>
			{/if}
			<div class="mb-4 flex w-full flex-row items-center justify-center">
				<Button label="Send Code" type="submit" color="one" size="medium" padding="medium"></Button>
			</div>
		</form>
		<div class="text-center">
			<a class="text-secondary underline" href="/login">Back to Login</a>
		</div>
	</div>
</div>
