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
	<!-- Background decorative vector -->
	<div class="w-full overflow-hidden">
		<img class="w-full -translate-y-1/2" src={BackgroundVector} alt="Background Vector" />
	</div>

	<!-- Content container -->
	<div class="container flex w-full flex-col gap-6 px-6 pb-8 md:gap-10 md:px-40 md:pb-20">
		<!-- Title -->
		<h1 class="font-brand text-[clamp(40px,6vw,112px)] leading-[100%] font-normal text-black">
			{m['legal_content.whistleblowing_policy.whistleblowing_policy']()}
		</h1>

		<!-- Content -->
		<div class="policy-content flex flex-col gap-6 md:gap-10">
			<!-- Section 1: Purpose -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_1_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_1_p1']()}</p>
			</section>

			<!-- Section 2: Associated Policies -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_2_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_2_p1']()}</p>
			</section>

			<!-- Section 3: Definitions -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p9']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_3_p10']()}</p>
			</section>

			<!-- Section 4: Scope -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p9']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p10']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p11']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p12']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p13']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p14']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p16']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p15']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p17']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_4_p18']()}</p>
			</section>

			<!-- Section 5: General Principles -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p9']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p10']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p11']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p12']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p13']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_5_p14']()}</p>
			</section>

			<!-- Section 6: Procedures for Reporting Improper Conduct -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p9']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p10']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p11']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p12']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p13']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p14']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p15']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p16']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p17']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p18']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p19']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p20']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p21']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p22']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p23']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p24']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p25']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p26']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p27']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p28']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p29']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p30']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p31']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p32']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p33']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p34']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p35']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p36']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p37']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p38']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p39']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p40']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p41']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p42']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p43']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p44']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_6_p45']()}</p>
			</section>

			<!-- Section 7: Procedure for Dealing with Concerns Raised by the Whistleblower -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_7_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_7_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_7_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_7_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_7_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_7_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_7_p6']()}</p>
			</section>

			<!-- Section 8: Preliminary Screening -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_8_p8']()}</p>
			</section>

			<!-- Section 9: Initial Examination -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p9']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p10']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p11']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p12']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p13']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p14']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_9_p15']()}</p>
			</section>

			<!-- Section 10: Approval to Initiate Investigation -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p9']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p10']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p11']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p12']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p13']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p14']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p15']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p16']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p17']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p18']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_10_p19']()}</p>
			</section>

			<!-- Section 11: Investigation -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p9']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p10']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p11']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p12']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p13']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p14']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p15']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p16']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p17']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p18']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_11_p19']()}</p>
			</section>

			<!-- Section 12: Report Closure and Quarterly Status Reporting -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p9']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p10']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p11']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p12']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_12_p13']()}</p>
			</section>

			<!-- Section 13: Protection Accorded to Whistleblower -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_13_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_13_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_13_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_13_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_13_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_13_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_13_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_13_p7']()}</p>
			</section>

			<!-- Section 14: Record-Keeping -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_14_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_14_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_14_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_14_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_14_p4']()}</p>
			</section>

			<!-- Section 15: Monitoring and Review -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p4']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p5']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p6']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p7']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p8']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_15_p9']()}</p>
			</section>

			<!-- Section 16: Waiver -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_16_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_16_p1']()}</p>
			</section>

			<!-- Section 17: Governance -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_17_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_17_p1']()}</p>
			</section>

			<!-- Section 18: Breaches of the Policy -->
			<section>
				<h2>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_18_title']()}</h2>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_18_p1']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_18_p2']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_18_p3']()}</p>
				<p>{m['legal_content.whistleblowing_policy.whistleblowing_my_section_18_p4']()}</p>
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
		gap: 0.5rem;
	}
</style>
