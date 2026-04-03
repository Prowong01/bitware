<script lang="ts">
	import { RightArrowIcon, HeartIcon } from '$lib/components/icons';

	interface Props {
		id: string;
		documentId: string;
		title: string;
		date: string;
		content: string;
	}

	let { id, documentId, title, date, content }: Props = $props();

	// Format date for display
	const formatDate = (dateStr: string) => {
		const d = new Date(dateStr);
		return d.toLocaleDateString('en-US', {
			year: 'numeric',
			month: 'short',
			day: 'numeric'
		});
	};
</script>

<article
	class="group relative flex h-70 flex-col gap-4 overflow-hidden rounded-2xl bg-white p-6 md:h-[340px] md:rounded-3xl md:p-10"
>
	<!-- Decorative Heart Icon -->
	<div class="pointer-events-none absolute -right-16 -bottom-20 md:right-10 md:-bottom-12">
		<HeartIcon size={180} color="#F7F1EE" />
	</div>

	<!-- Title -->
	<h2 class="relative z-10 text-lg leading-[1.1] font-bold group-hover:text-primary md:text-2xl">
		{title}
	</h2>

	<!-- Date -->
	<p class="relative z-10 text-sm leading-[1.1] text-gray-500">
		Posted on {formatDate(date)}
	</p>

	<!-- Content Preview -->
	<p
		class="relative z-10 line-clamp-3 text-sm leading-[1.4] text-black md:line-clamp-4 md:text-base"
	>
		{content}
	</p>

	<!-- Read More Button -->
	<a
		href="/terms-and-conditions/{documentId}"
		class="relative z-10 mt-auto inline-flex w-fit items-center gap-6 rounded-full border-2 border-black px-5 py-2 text-xl font-bold text-black transition-colors hover:underline"
	>
		Read more
		<RightArrowIcon size={14} color="currentColor" />
	</a>
</article>
