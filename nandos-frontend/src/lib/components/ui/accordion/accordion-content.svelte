<script lang="ts">
	import { Accordion as AccordionPrimitive } from "bits-ui";
	import { cn } from "$lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		children,
		...restProps
	}: AccordionPrimitive.ContentProps = $props();
</script>

<AccordionPrimitive.Content
	bind:ref
	data-slot="accordion-content"
	class={cn(
		"overflow-hidden text-sm md:text-base transition-all data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down",
		className
	)}
	{...restProps}
>
	<div class="py-2 pl-3 pr-13 md:pb-4 md:pt-0 md:pl-6 md:pr-22">
		{@render children?.()}
	</div>
</AccordionPrimitive.Content>
