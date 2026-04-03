<script lang="ts">
    interface Props {
        size?: number | string;
        color?: string;
        class?: string;
    }

    let { size = 81, color = '#FF7338', class: className = '' }: Props = $props();

    // Calculate width based on original aspect ratio (81:82)
    const width = typeof size === 'number' ? size : 81;
    const height = typeof size === 'number' ? (size * 82) / 81 : 82;
</script>

<svg
    width={width}
    height={height}
    viewBox="0 0 81 82"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class={className}
>
    <path
        d="M67.3345 15.0306C55.5171 10.1722 47.1821 19.2075 46.9126 19.5045C46.8592 19.1069 45.1299 6.9367 32.6438 4.2247C19.9501 1.46777 7.05351 13.6658 16.6684 41.8035C25.9654 69.0118 30.3748 71.5289 30.6559 71.6655L30.6558 71.6678L30.6637 71.6693C30.6665 71.6705 30.671 71.6726 30.671 71.6726L30.672 71.6705C30.9813 71.7178 36.0401 72.15 59.1437 55.0342C83.0367 37.3339 79.3485 19.9699 67.3345 15.0306Z"
        fill={color}
    />
</svg>
