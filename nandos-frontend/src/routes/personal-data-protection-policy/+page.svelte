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
		<h1 class="font-brand text-[clamp(40px,6vw,112px)] leading-[100%]">
			{m.personal_data_protection_policy()}
		</h1>

		<!-- Content -->
		<div class="policy-content flex flex-col gap-6 md:gap-10">
			<!-- Section 1 -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_1_title']()}</h2>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_1_p1']()}</p>
			</section>

			<!-- Section 2: Types of Personal Data We Collect -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_2_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_2_p1']()}</p>
				<br />
				<ul class="list-disc pl-6">
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_2_li1']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_2_li2']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_2_li3']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_2_li4']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_2_li5']()}</li>
				</ul>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_2_p3']()}</p>
			</section>

			<!-- Section 3: How We Use Your Personal Data -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_p1']()}</p>
				<br />
				<ul class="list-disc pl-6">
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_li1']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_li2']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_li3']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_li4']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_li5']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_p2']()}</li>
				</ul>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_3_p3']()}</p>
			</section>

			<!-- Section 4: Consent and Legal Basis -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_4_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_4_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_4_p2']()}</p>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_4_p3']()}</p>
			</section>

			<!-- Section 5: Cookies, Web Beacons, and Tracking Technologies -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_5_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_5_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_5_p2']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_5_p3']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_5_p4']()}</p>
			</section>

			<!-- Section 6: Forums and Public Disclosures -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_6_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_6_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_6_p2']()}</p>
			</section>

			<!-- Section 7: Direct Marketing -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_7_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_7_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_7_p2']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_7_p3']()}</p>
			</section>

			<!-- Section 8: Disclosure of Personal Data -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_8_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_8_p1']()}</p>
				<br />
				<ul class="list-disc pl-6">
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_8_li1']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_8_li2']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_8_li3']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_8_p2']()}</li>
				</ul>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_8_p3']()}</p>
			</section>

			<!-- Section 9: Cross-border Data Transfers -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_9_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_9_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_9_p2']()}</p>
			</section>

			<!-- Section 10: Data Retention -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_10_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_10_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_10_p2']()}</p>
			</section>

			<!-- Section 11: Your Rights -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_11_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_11_p1']()}</p>
				<br />
				<ul class="list-disc pl-6">
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_11_li1']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_11_li2']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_11_li3']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_11_li4']()}</li>
					<li>{m['legal_content.personal_data_protection_policy.pdpa_my_section_11_p2']()}</li>
				</ul>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_11_p3']()}</p>
			</section>

			<!-- Section 12: Data Security Measures -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_12_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_12_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_12_p2']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_12_p3']()}</p>
			</section>

			<!-- Section 13: Data Breach Notification -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_13_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_13_p1']()}</p>
			</section>

			<!-- Section 14: Third-party Advertising and Partners -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_14_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_14_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_14_p2']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_14_p3']()}</p>
			</section>

			<!-- Section 15: Contacting Us -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_15_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_15_p1']()}</p>
				<br />
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_15_p2']()}</p>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_15_p3']()}</p>
				<p class="text-left">
					{m['legal_content.personal_data_protection_policy.pdpa_my_section_15_p4']()}
				</p>
			</section>

			<!-- Section 16: Changes to this Policy -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_16_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_16_p1']()}</p>
			</section>

			<!-- Section 17: Governing Law -->
			<section>
				<h2>{m['legal_content.personal_data_protection_policy.pdpa_my_section_17_title']()}</h2>
				<p>{m['legal_content.personal_data_protection_policy.pdpa_my_section_17_p1']()}</p>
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

	.policy-content li {
		font-size: clamp(18px, 1.5vw, 24px);
		font-weight: 400;
		line-height: 150%;
		color: black;
	}

	.policy-content section {
		display: flex;
		flex-direction: column;
	}

	.text-left {
		text-align: left !important;
	}
</style>
