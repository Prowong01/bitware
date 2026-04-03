<script lang="ts">
	import { enhance } from "$app/forms";

    // imports
    import Button from "$lib/components/Button.svelte";

    // variables
    let { form } = $props();
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Login</title>
</svelte:head>

<img src="/images/Capyness Logo-Wordmark - Colored.png" alt="Capyness Logo" class="w-[200px] h-auto absolute left-5 top-5" />
<div class="shadow-lg rounded-2xl min-w-[400px] bg-white p-8 flex flex-col justify-center items-center gap-2">
    <h1>Sign In</h1>
    <p class="mb-2">Welcome back! Enter your details.</p>
    <form
		method="POST"
		action="?/login"
		class="flex w-full flex-col items-center justify-center gap-4"
		use:enhance
	>
		<input type="text" id="email" name="email" placeholder="Email" required />
		{#if form?.error && form?.field === 'email'}
			<small class="w-full text-red-500">{form.error}</small>
		{/if}
		<input type="password" id="password" name="password" placeholder="Password" required />
		{#if form?.error && form?.field === 'password'}
			<small class="w-full text-red-500">{form.error}</small>
		{/if}
		<div class="checkbox">
			<div class="custom-checkbox">
				<input type="checkbox" id="remember" name="remember" />
				<span class="checkmark"></span>
			</div>
			<label class="ml-2 font-semibold text-black" for="remember">Remember Me</label>
		</div>

		<div class="mb-4 flex w-full flex-row items-center justify-center">
				<Button label="Sign In" type="submit" color="one" size="small" padding="small" isMinWidth={false}></Button>
		</div>
	</form>
</div>