<script lang="ts">
    import Button from '$lib/components/Button.svelte';
    import { enhance } from '$app/forms';
    import { goto } from '$app/navigation';

    const { form } = $props();

    let email = $state(form?.email ?? '');
    let showModal = $state(false);
    let redirectEmail = $state('');
    let hasHandledSuccess = $state(false);

    $effect(() => {
        if (typeof form?.email === 'string') {
            email = form.email;
        }

        if (form?.success && !hasHandledSuccess) {
            showModal = true;
            redirectEmail = form?.email ?? email;
            hasHandledSuccess = true;
        }

        if (!form?.success) {
            hasHandledSuccess = false;
        }
    });

    const handleCloseModal = () => {
        showModal = false;
        const target = redirectEmail || email;
        goto(`/reset-password?email=${encodeURIComponent(target ?? '')}`);
    };
</script>

<div class="flex w-full flex-col items-center justify-center">
    <div class="w-1/3 max-w-200 min-w-100">
        <h1 class="text-primary mb-8 px-8 text-center text-4xl font-semibold">
            Reset Your Password
        </h1>
        <p class="mb-6 px-8 text-center text-gray-700">
            Enter the email address associated with your account and we will send you a verification code to reset your password.
        </p>
        <form method="POST" use:enhance class="flex w-full flex-col items-center justify-center gap-4 px-8">
            <input type="email" id="email" name="email" placeholder="Email" bind:value={email} required />
            {#if form?.error}
                <small class="w-full text-center text-red-500">{form.error}</small>
            {/if}
            {#if form?.success}
                <small class="w-full text-center text-green-600">
                    If the email is registered with Capyness, a reset code has been sent.
                </small>
            {/if}
            <div class="mb-4 flex w-full flex-row items-center justify-center">
                <Button label="Send Reset Code" type="submit" color="one" size="medium" padding="medium"></Button>
            </div>
        </form>
        <div class="text-center">
            Remembered your password? <a class="text-secondary underline" href="/login">Back to Login</a>
        </div>
    </div>

    {#if showModal}
        <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
            <div class="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-lg">
                <h2 class="mb-3 text-2xl font-semibold text-primary">Check your inbox</h2>
                <p class="text-gray-700">
                    If an account exists for <strong>{email}</strong>, we have sent a 6-digit code. Click OK to continue to the reset page.
                </p>
                <div class="mt-6 flex justify-center">
                    <Button label="OK" type="button" color="one" size="medium" padding="small" onClick={handleCloseModal}></Button>
                </div>
            </div>
        </div>
    {/if}
</div>
