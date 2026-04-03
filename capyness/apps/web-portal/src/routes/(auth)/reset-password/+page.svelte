<script lang="ts">
    import Button from '$lib/components/Button.svelte';
    import { page } from '$app/stores';
    import { onDestroy } from 'svelte';

    const { form } = $props();

    let email = $state(form?.email ?? '');
    const unsubscribe = page.subscribe(($page) => {
        if (!form?.email) {
            const paramEmail = $page.url.searchParams.get('email');
            if (paramEmail) {
                email = paramEmail;
            }
        }
    });

    $effect(() => {
        if (typeof form?.email === 'string') {
            email = form.email;
        }
    });

    onDestroy(() => {
        unsubscribe();
    });
</script>

<div class="flex w-full flex-col items-center justify-center">
    <div class="w-1/3 max-w-200 min-w-100">
        <h1 class="text-primary mb-8 px-8 text-center text-4xl font-semibold">
            Set a New Password
        </h1>
        <p class="mb-6 px-8 text-center text-gray-700">
            Enter the email address you used to request the reset, the 6-digit code we sent, and your new password.
        </p>
        <form method="POST" class="flex w-full flex-col items-center justify-center gap-4 px-8">
            <input type="email" id="email" name="email" placeholder="Email" bind:value={email} required />
            <input type="text" id="code" name="code" placeholder="Reset Code" maxlength="6" required />
            <input type="password" id="password" name="password" placeholder="New Password" required />
            <input type="password" id="confirmPassword" name="confirmPassword" placeholder="Confirm New Password" required />
            {#if form?.error}
                <small class="w-full text-center text-red-500">{form.error}</small>
            {/if}
            <div class="mb-4 flex w-full flex-row items-center justify-center">
                <Button label="Update Password" type="submit" color="one" size="medium" padding="medium"></Button>
            </div>
        </form>
        <div class="text-center">
            <a class="text-secondary underline" href="/login">Back to Login</a>
        </div>
    </div>
</div>
