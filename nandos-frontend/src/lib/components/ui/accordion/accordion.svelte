<script lang="ts">
	import { Accordion as AccordionPrimitive } from "bits-ui";
	import { cn } from "$lib/utils.js";

	let {
		ref = $bindable(null),
		class: className,
		type = "single",
		collapsible = false,
		children,
		...restProps
	}: AccordionPrimitive.RootProps = $props();
</script>

<AccordionPrimitive.Root
	bind:ref
	{type}
	{collapsible}
	data-slot="accordion"
	class={cn(className)}
	{...restProps}
>
	{@render children?.()}
</AccordionPrimitive.Root>
