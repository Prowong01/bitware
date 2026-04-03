<script lang="ts">
	interface Props {
		size?: number | string;
		color?: string;
		class?: string;
	}

	let { size = 368, color = '#CE0A24', class: className = '' }: Props = $props();

	// Calculate width based on original aspect ratio (402:368)
	const width = typeof size === 'number' ? (size * 402) / 368 : size;
	const height = size;
</script>

<svg
	{width}
	{height}
	viewBox="0 0 402 368"
	fill="none"
	xmlns="http://www.w3.org/2000/svg"
	class={className}
>
	<path
		d="M199.023 71.9285C200.009 69.667 228.703 -2.87928 308.712 0.088623C389.851 3.54668 449.35 98.4617 347.561 258.005C317.5 304.542 293.841 337.714 275.421 361.35L152.974 367.763C132.057 346.189 104.958 315.677 70.198 272.539C-47.7059 124.509 1.54285 23.8949 81.8777 11.9753C161.139 0.662971 198.355 69.7514 199.023 71.9285Z"
		fill={color}
	/>
</svg>
