<script lang="ts">
	let { children } = $props();
</script>

<div id="auth-layout" class="flex flex-row items-center justify-center">
	{@render children()}
</div>

<style>
	#auth-layout {
		height: calc(100vh - 80px);
		min-height: 850px;
		overflow-y: auto;
	}
</style>
