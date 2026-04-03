<script lang="ts">
    const { data } = $props();
</script>

{#if data.paymentHtml}
    {@html data.paymentHtml}
{:else}
    <div class="container">
        <div class="payment-processing">
            <div class="spinner"></div>
            <h1>Processing Payment...</h1>
            <p>Please wait while we redirect you to the payment gateway.</p>
            <p class="note">If you are not redirected automatically, please check your internet connection and try again.</p>
        </div>
    </div>
{/if}

<style>
    .container {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 100vh;
        margin: 0;
        padding: 20px;
    }
    
    .payment-processing {
        text-align: center;
        background: white;
        padding: 3rem 2rem;
        border-radius: 12px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.1);
        max-width: 400px;
        width: 100%;
    }
    
    .spinner {
        border: 4px solid #f3f3f3;
        border-top: 4px solid var(--color-primary, #3498db);
        border-radius: 50%;
        width: 50px;
        height: 50px;
        animation: spin 1s linear infinite;
        margin: 0 auto 1.5rem;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
    
    h1 {
        color: var(--color-primary, #333);
        margin-bottom: 0.5rem;
        font-size: 1.5rem;
        font-weight: 600;
    }
    
    p {
        color: #666;
        margin: 0.5rem 0;
        line-height: 1.5;
    }
    
    .note {
        font-size: 0.875rem;
        color: #888;
        margin-top: 1rem;
    }
</style>
