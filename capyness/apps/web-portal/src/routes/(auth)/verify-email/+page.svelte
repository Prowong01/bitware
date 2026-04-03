<script lang="ts">
	import Button from '$lib/components/Button.svelte';
	import { enhance } from '$app/forms';
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import { onMount } from 'svelte';

	const { data, form } = $props();

	let code = $state('');
	let resendCooldown = $state(30);
	let resendTimer: NodeJS.Timeout | null = null;
	let resendSuccess = $state(false);
	let resendError = $state('');
	let hasShownSuccess = $state(false);

	onMount(() => {
		startCooldown();
	});
	
	// Auto-focus code input
	let codeInput: HTMLInputElement;

	// Handle code input - only allow numbers and limit to 6 digits
	function handleCodeInput(e: Event) {
		const target = e.target as HTMLInputElement;
		const value = target.value.replace(/\D/g, '').slice(0, 6);
		code = value;
		target.value = value;
	}

	// Start cooldown timer
	function startCooldown() {
		resendCooldown = 30;
		resendTimer = setInterval(() => {
			resendCooldown--;
			if (resendCooldown <= 0) {
				if (resendTimer) {
					clearInterval(resendTimer);
					resendTimer = null;
				}
			}
		}, 1000);
	}

	// Handle resend
	async function handleResend(e: Event) {
		e.preventDefault();
		if (resendCooldown > 0) return;

		const formData = new FormData();
		formData.append('userId', data.userId);

		try {
			const response = await fetch('?/resend', {
				method: 'POST',
				body: formData
			});

			const result = await response.json();

			if (result.type === 'success') {
				resendSuccess = true;
				resendError = '';
				startCooldown();
				setTimeout(() => {
					resendSuccess = false;
				}, 3000);
			} else {
				resendError = result.data?.error || 'Failed to resend code';
			}
		} catch (error) {
			resendError = 'Failed to resend code. Please try again.';
		}
	}

	$effect(() => {
		if ($page.url.searchParams.get('verified') === 'true' && !hasShownSuccess) {
			hasShownSuccess = true;
			if (typeof window !== 'undefined') {
				window.alert('Email verified successfully! You can now log in.');
				goto('/login');
			}
		}

		// Cleanup timer on unmount
		return () => {
			if (resendTimer) {
				clearInterval(resendTimer);
			}
		};
	});
</script>

<div class="flex w-full flex-col items-center justify-center">
	<div class="w-1/3 max-w-200 min-w-100">
		<h1 class="text-primary mb-8 px-8 text-center text-4xl font-semibold">
			Verify Your Email
		</h1>
		
		<div class="px-8 mb-6">
			<p class="text-center text-gray-700 mb-2">
				We've sent a verification code to:
			</p>
			<p class="text-center font-semibold text-lg">
				{data.email}
			</p>
			<p class="mt-2 text-center text-sm text-gray-500">
				Didn’t receive it? Please check your spam or junk folder.
			</p>
		</div>

		<form
			method="POST"
			action="?/verify"
			use:enhance={() => {
				return ({ update }) => {
					update();
				};
			}}
			class="flex w-full flex-col items-center justify-center gap-4 px-8"
		>
			<input type="hidden" name="userId" value={data.userId} />
			
			<div class="w-full">
				<label for="code" class="block text-sm font-medium mb-2">Verification Code</label>
				<input
					type="text"
					id="code"
					name="code"
					bind:this={codeInput}
					oninput={handleCodeInput}
					placeholder="000000"
					maxlength="6"
					required
					autocomplete="one-time-code"
					class="w-full text-center text-2xl tracking-widest font-mono"
					style="letter-spacing: 0.5em;"
				/>
			</div>

			{#if form?.error}
				<small class="w-full text-red-500 text-center">{form.error}</small>
			{/if}

			<div class="mb-4 flex w-full flex-row items-center justify-center">
				<Button 
					label="Verify Email" 
					type="submit" 
					color="one" 
					size="medium" 
					padding="medium"
				></Button>
			</div>
		</form>

		<div class="px-8 mb-4">
			<div class="text-center mb-4">
				<p class="text-sm text-gray-600 mb-2">Didn't receive the code?</p>
				<div class="flex items-center justify-center gap-2">
					<button
						type="button"
						onclick={handleResend}
						disabled={resendCooldown > 0}
						class="text-secondary cursor-pointer underline disabled:text-gray-400 disabled:no-underline disabled:cursor-not-allowed"
					>
						Resend code
					</button>
					{#if resendCooldown > 0}
						<span class="text-sm text-gray-500">{resendCooldown}s</span>
					{/if}
				</div>
			</div>

			{#if resendSuccess}
				<small class="w-full text-green-600 text-center block">
					Verification code sent successfully! Please check your email.
				</small>
			{/if}

			{#if resendError}
				<small class="w-full text-red-500 text-center block">
					{resendError}
				</small>
			{/if}
		</div>

		<div class="text-center px-8">
			<a class="text-secondary underline" href="/login">Back to Login</a>
		</div>
	</div>

</div>

<style>
	input[type="text"]#code {
		padding: 12px;
		border: 2px solid #ccc;
		border-radius: 8px;
		font-size: 24px;
	}
	
	input[type="text"]#code:focus {
		outline: none;
		border-color: #3498db;
	}
</style>

