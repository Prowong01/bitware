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
    width={width}
    height={height}
    viewBox="0 0 7 14"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class={className}
>
    <path d="M0 13.3333L6.66667 6.66667L0 0V13.3333Z" fill={color} />
</svg>
