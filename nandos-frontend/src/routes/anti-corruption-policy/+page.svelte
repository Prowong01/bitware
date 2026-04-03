<script lang="ts">
	import * as m from '$lib/paraglide/messages';
	import BackgroundVector from '$lib/assets/images/background-vector.svg';
	import { onMount } from 'svelte';
	import { fabState } from '$lib/store';
	import { FabState } from '$lib/types/enum';

	onMount(() => {
		fabState.set(FabState.CONTACT);
	});
</script>

<div class="relative min-h-screen bg-background">
	<!-- Background decorative vector - positioned to show half behind header -->
	<div class="w-full overflow-hidden">
		<img class="w-full -translate-y-1/2" src={BackgroundVector} alt="Background Vector" />
	</div>

	<!-- Content container -->
	<div class="container flex w-full flex-col gap-6 px-6 pb-8 md:gap-10 md:px-40 md:pb-20">
		<!-- Title -->
		<h1 class="font-brand text-[clamp(40px,6vw,112px)] leading-[100%] font-normal text-black">
			{m['legal_content.anti_corruption_policy.anti_corruption_policy']()}
		</h1>

		<!-- Content -->
		<div class="policy-content flex flex-col gap-6 md:gap-10">
			<!-- Section 1: Introduction -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_1_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_1_p1']()}</p>
				<br />
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_1_p2']()}</p>
			</section>

			<!-- Section 2: Facilitation Payments -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_2_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_2_p1']()}</p>
			</section>

			<!-- Section 3: Gifts, Entertainment, Sponsorship & Donation -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_3_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_3_p1']()}</p>
				<br />
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_3_p2']()}</p>
				<br />
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_3_p3']()}</p>
			</section>

			<!-- Section 4: Conflict of Interest -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_4_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_4_p1']()}</p>
				<br />
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_4_p2']()}</p>
			</section>

			<!-- Section 5: Business Partners Management -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_5_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_5_p1']()}</p>
			</section>

			<!-- Section 6: Whistleblowing and Report -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_6_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_6_p1']()}</p>
			</section>

			<!-- Section 7: Training and Communication -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_7_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_7_p1']()}</p>
			</section>

			<!-- Section 8: Record Keeping -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_8_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_8_p1']()}</p>
			</section>

			<!-- Section 9: Review of the Policy -->
			<section>
				<h2>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_9_title']()}</h2>
				<p>{m['legal_content.anti_corruption_policy.anti_corruption_my_section_9_p1']()}</p>
			</section>
		</div>
	</div>
</div>

<style>
	.policy-content h2 {
		font-size: clamp(18px, 1.5vw, 24px);
		font-weight: 700;
		color: black;
		line-height: 150%;
	}

	.policy-content p {
		font-size: clamp(18px, 1.5vw, 24px);
		font-weight: 400;
		line-height: 150%;
		color: black;
		text-align: justify;
	}

	.policy-content section {
		display: flex;
		flex-direction: column;
	}
</style>
