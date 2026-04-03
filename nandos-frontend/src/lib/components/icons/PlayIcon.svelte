<script lang="ts">
	interface Props {
		size?: number | string;
		color?: string;
		class?: string;
	}

	let { size = 14, color = 'currentColor', class: className = '' }: Props = $props();

	// Calculate width based on original aspect ratio (7:14 = 1:2)
	const width = typeof size === 'number' ? size / 2 : size;
	const height = size;
</script>

<svg
	{width}
	{height}
	viewBox="0 0 10 20"
	fill="none"
	xmlns="http://www.w3.org/2000/svg"
	class={className}
>
	<path d="M0 20L10 10L0 0V20Z" fill={color} />
</svg>
