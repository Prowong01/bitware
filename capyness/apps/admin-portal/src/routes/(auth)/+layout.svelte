<script lang="ts">
    let { children } = $props();
</script>

<div id="auth-layout" class="flex flex-row items-center justify-center bg-background">
	{@render children()}
</div>

<style>
	#auth-layout {
		height: 100vh;
		min-height: 600px;
		overflow-y: auto;
	}
</style>