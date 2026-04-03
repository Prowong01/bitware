<script lang="ts">
	import { Accordion as AccordionPrimitive } from 'bits-ui';
	import { cn } from '$lib/utils.js';
	import { ChevronDown } from '@lucide/svelte';

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: AccordionPrimitive.TriggerProps = $props();
</script>

<AccordionPrimitive.Trigger
	bind:ref
	data-slot="accordion-trigger"
	class={cn(
		'flex w-full items-center justify-between px-3 py-2 text-left text-base leading-[1.2] font-semibold text-black transition-all hover:cursor-pointer data-[state=open]:text-primary md:px-6 md:py-6 md:text-lg lg:text-2xl [&[data-state=open]>svg]:rotate-180',
		className
	)}
	{...restProps}
>
	{@render children?.()}
	<ChevronDown class="h-5 w-5 shrink-0 transition-transform duration-300" />
</AccordionPrimitive.Trigger>
