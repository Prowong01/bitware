<script lang="ts">
	interface Props {
		isUrl?: boolean;
		url?: string;
		isNewTab?: boolean;
		color?: 'one' | 'two' | 'three';
		label: string;
		icon?: string;
		iconPosition?: 'left' | 'right';
		type?: 'button' | 'submit' | 'reset';
		disabled?: boolean;
		borderRadius?: 'partial' | 'full';
		withBorder?: boolean;
		padding?: 'small' | 'medium' | 'large';
		size?: 'small' | 'medium' | 'large';
		isMinWidth?: boolean;
		isFullWidth?: boolean;
		isLoading?: boolean;
		onClick?: () => void;
	}

	const {
		isUrl = false,
		url,
		isNewTab = true,
		color = 'one',
		label,
		icon,
		iconPosition = 'left',
		type = 'button',
		disabled = false,
		borderRadius = 'full',
		withBorder = true,
		padding = 'medium',
		size = 'medium',
		isMinWidth = true,
		isFullWidth = false,
		isLoading = false,
		onClick
	}: Props = $props();
</script>

{#if isUrl && url}
	<a
		href={url}
		target={isNewTab ? '_blank' : '_self'}
		class="default-btn"
		class:btn-border={withBorder}
		class:btn-corner-type-1={borderRadius === 'full'}
		class:btn-corner-type-2={borderRadius === 'partial'}
		class:btn-color-1={color === 'one'}
		class:btn-color-2={color === 'two'}
		class:btn-color-3={color === 'three'}
		class:btn-with-icon={icon}
		class:btn-with-icon-left={icon && iconPosition === 'left'}
		class:btn-with-icon-right={icon && iconPosition === 'right'}
		class:btn-padding-small={padding === 'small'}
		class:btn-padding-medium={padding === 'medium'}
		class:btn-padding-large={padding === 'large'}
		class:text-small={size === 'small'}
		class:text-medium={size === 'medium'}
		class:text-large={size === 'large'}
		class:w-full={isFullWidth}
		class:btn-min-width={isMinWidth}
	>
		{#if icon}
			{label}
			<img src={icon} alt="Icon" />
		{:else}
			{label}
		{/if}
	</a>
{:else}
	<button
		class="default-btn"
		class:btn-border={withBorder}
		class:btn-corner-type-1={borderRadius === 'full'}
		class:btn-corner-type-2={borderRadius === 'partial'}
		class:btn-color-1={color === 'one'}
		class:btn-color-2={color === 'two'}
		class:btn-color-3={color === 'three'}
		class:btn-with-icon={icon}
		class:btn-with-icon-left={icon && iconPosition === 'left'}
		class:btn-with-icon-right={icon && iconPosition === 'right'}
		class:btn-padding-small={padding === 'small'}
		class:btn-padding-medium={padding === 'medium'}
		class:btn-padding-large={padding === 'large'}
		class:text-small={size === 'small'}
		class:text-medium={size === 'medium'}
		class:text-large={size === 'large'}
		class:w-full={isFullWidth}
		class:btn-min-width={isMinWidth}
		{type}
		onclick={onClick}
		{disabled}
	>
		{#if isLoading}
			<span class="loading loading-dots loading-md"></span>
		{:else if icon}
			{label}
			<img src={icon} alt="Icon" />
		{:else}
			{label}
		{/if}
	</button>
{/if}

<style>
	.default-btn {
		cursor: pointer;
		border: none;
		display: flex;
		justify-content: center;
		align-items: center;
		font-weight: 700;
		text-align: center;
	}

	.btn-border {
		border: solid 2px var(--color-primary);
	}

	.btn-with-icon {
		display: flex;
		justify-content: center;
		align-items: center;
		gap: 8px;
	}

	.btn-with-icon-left {
		flex-direction: row-reverse;
	}

	.btn-with-icon-right {
		flex-direction: row;
	}

	.btn-corner-type-1 {
		border-radius: calc(infinity * 1px);
	}

	.btn-corner-type-2 {
		border-radius: 16px;
	}

	.btn-color-1 {
		background-color: transparent;
		color: var(--color-primary);
	}

	/* .btn-color-1:hover {
    background-color: var(--color-primary-light);
    color: white;
  } */

	.btn-color-2 {
		background-color: white;
		color: var(--color-primary);
	}

	/* .btn-color-2:hover {
    background-color: var(--color-primary-light);
    color: white;
  } */

	.btn-color-3 {
		background-color: var(--color-primary-lighter);
		color: white;
	}

	/* .btn-color-3:hover {
    background-color: var(--color-primary-light);
  } */

	.default-btn:disabled {
		background-color: var(--color-focus);
		color: white;
		cursor: default;
		border-color: var(--color-focus);
	}

	/* .default-btn:disabled:hover {
    background-color: var(--color-focus);
    color: white;
  } */

	.btn-padding-small {
		padding: 8px 36px;
	}

	.btn-padding-medium {
		padding: 12px 36px;
	}

	.btn-padding-large {
		padding: 18px 36px;
	}

	.text-small {
		font-size: 17px;
	}

	.text-medium {
		font-size: 23px;
	}

	.text-large {
		font-size: 25px;
	}

	.btn-min-width {
		min-width: 268px;
	}
</style>
