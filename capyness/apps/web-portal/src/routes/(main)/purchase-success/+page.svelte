<script lang="ts">
	import { page } from '$app/stores';
	
	// Get status from query parameter
	const status = $page.url.searchParams.get('status');
	
	// Determine message and styling based on status
	const isSuccess = status !== 'failed';
	const statusText = isSuccess ? 'Success!' : 'Payment Failed';
	const messageText = isSuccess 
		? 'You have successfully made the purchase!' 
		: 'Payment failed, we couldn\'t verify your payment. Please try again.';
	const linkText = isSuccess ? 'Back to Profile' : 'Try Again';
	const linkHref = isSuccess ? '/profile' : '/packages';
</script>

<div class="message-page">
	<h2 class="message-status" class:success={isSuccess} class:failed={!isSuccess}>{statusText}</h2>
	<h1 class="message">{messageText}</h1>
	<a class="link" href={linkHref}>{linkText}</a>
</div>
<img class="message-capy" src="images/footer-capy.png" alt="Capybara sitting" />

<style>
	.message-status.success {
		color: #10b981; /* green-500 */
	}
	
	.message-status.failed {
		color: #ef4444; /* red-500 */
	}
	
	.message-page {
		text-align: center;
		padding: 2rem;
	}
	
	.message-status {
		font-size: 1.5rem;
		font-weight: 600;
		margin-bottom: 1rem;
	}
	
	.message {
		font-size: 1.25rem;
		margin-bottom: 2rem;
		color: #374151; /* gray-700 */
	}
	
	.link {
		display: inline-block;
		padding: 0.75rem 1.5rem;
		background-color: var(--color-primary, #3b82f6);
		color: white;
		text-decoration: none;
		border-radius: 0.5rem;
		font-weight: 500;
		transition: background-color 0.2s;
	}
	
	.link:hover {
		background-color: var(--color-primary-dark, #2563eb);
	}
	
	.message-capy {
		display: block;
		margin: 2rem auto 0;
		max-width: 200px;
	}
</style>
