<script lang="ts">
	import { page } from '$app/stores';
	import { derived } from 'svelte/store';

	const isHomePage = derived(page, ($page) => $page.url.pathname === '/');
</script>

<div class="footer" class:p-6={$isHomePage} class:md:p-10={$isHomePage} class:px-4={!$isHomePage} class:md:px-10={!$isHomePage}>
	<div class="w-full p-2 mx-auto">
		{#if $isHomePage }
		<div class="footer-content">
			<div class="footer-logo">
				<img src="/images/Capyness Logo - White Text.svg" alt="Capyness Logo" class="w-48 md:w-[300px] h-auto" />
			</div>
			<div class="footer-contact" style="color: white">
				<div>
					<h4 class="footer-heading">Contact Us</h4>
					<div class="custom-contact-flex">
						<img src="/images/phone.svg" alt="Phone" width="18" height="18">
						<a href="tel:+60175831120">+60 17-583 1120</a>
					</div>
					<div class="custom-contact-flex">
						<img src="/images/email.svg" alt="Email" width="18" height="18">
						<a href="mailto:info@capyness.com">hello@capynesspsychology.com</a>
					</div>
					<div class="custom-contact-flex">
						<img src="/images/location.svg" alt="Location" width="18" height="18">
						<span>9-2, Jalan PJU 5/4,<br/>Dataran Sunway Kota Damansara,<br>47810, Petaling Jaya, Selangor</span>
					</div>
				</div>
				<div>
					<h4 class="footer-heading">We're open from</h4>
					<div class="custom-contact-flex">
						<img src="/images/clock.svg" alt="Operation Time" width="18" height="18">
						<span>Monday - Saturday &nbsp; 10am - 7pm <br>*Close on Public Holidays</span>
					</div>
				</div>
				<div>
					<h4 class="footer-heading">Legal</h4>
					<div>
						<div class="custom-contact-flex">
							<a href="/terms-and-conditions" target="_blank">Terms & Conditions</a>
						</div>
						<div class="custom-contact-flex">
							<a href="/privacy-policy" target="_blank">Privacy Policy</a>
						</div>
						<div class="custom-contact-flex">
							<a href="/refund-policy" target="_blank">Refund Policy</a>
						</div>
					</div>
				</div>
			</div>
		</div>
		{/if}

		<div class="footer-social-media" style="color: white; padding-top: { $isHomePage ? '30px' : '15px' }">
			<div class="footer-copyright">
				<p id="copyright">Copyright © 2025 Capyness Psychology Sdn. Bhd. 202401051135 (1596978-M)</p>
			</div>
			<div id="social-media-group">
				<a
					href="https://wa.me/60175831120"
					target="_blank"
					rel="noopener noreferrer"
				>
					<div class="icon-bg" class:no-bg={!$isHomePage}>
						<img 
						src={$isHomePage ? "/images/whatsapp.svg" : "/images/ws-white.svg"} 
						alt="WhatsApp Icon" style="width: 35px; height: 35px;" />
					</div>
				</a>
				<a
					href="https://www.instagram.com/capynesspsychology?utm_source=ig_web_button_share_sheet&igsh=cHNpZ2Vzcmg5Yzlr"
					target="_blank"
				>
					<div class="icon-bg" class:no-bg={!$isHomePage}>
						<img 
						src={$isHomePage ? "/images/instagram.svg" : "/images/ig-white.svg"} 
						alt="Instagram Icon" style="width: 35px; height: 35px;" />
					</div>
				</a>
				<a href="https://www.facebook.com/share/1AsXez44z7/" target="_blank">
					<div class="icon-bg" class:no-bg={!$isHomePage}>
						<img 
						src={$isHomePage ? "/images/facebook.svg" : "/images/fb-white.svg"} 
						alt="Facebook Icon" />
					</div>
				</a>
				<a
					href="https://www.xiaohongshu.com/user/profile/674dd3ad000000001d02ebc6?xsec_token=YB7PukDZHlG2F0H3-0RukO-So05b0LdQ5izrBBk7mDBZ0%3D&xsec_source=app_share&xhsshare=CopyLink&appuid=629c761a000000001b02632c&apptime=1750171946&share_id=dd86129d7822429aa8b20936df126329&share_channel=copy_link"
					target="_blank"
				>
					<div class="icon-bg" class:no-bg={!$isHomePage}>
						<img
						src={$isHomePage ? "/images/xhs.svg" : "/images/xhs-white.svg"} 
						alt="RedNote Icon" />
					</div>
				</a>
			</div>
		</div>
	</div>
</div>

<style>
.footer {
	background-color: #897157;
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	row-gap: 10px;
	font-size: 12px;
	color: white;
}

.footer-content {
	display: flex;
	flex-direction: column;
	padding: 2rem 0;
	width: 100%;
	border-bottom: 2px solid rgba(255, 255, 255, 0.2);
	gap: 1.5rem;
}

.footer-logo {
	flex: 0 0 auto;
	display: flex;
	justify-content: center;
	align-items: flex-start;
}

.footer-contact {
	flex: 1;
	display: flex;
	flex-direction: column;
	gap: 1.5rem;
	align-items: flex-start;
	margin-top: 10px;
}

.footer-heading {
	font-size: 16px;
	font-weight: bold;
	margin-bottom: 15px;
}

.custom-contact-flex {
	display: flex;
	align-items: flex-start;
	gap: 8px;
	margin: 8px 0;
	font-size: 12px;
}

.footer-icon {
	padding: 5px 15px 5px 0;
	vertical-align: top;
	width: 24px;
}

.footer-icon img {
	width: 18px;
	height: 18px;
}

.footer-social-media {
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	gap: 15px;
	width: 100%;
}

.footer-social-media > div {
	margin-bottom: 8px;
}

#copyright {
	font-size: 11px;
	color: #fff;
	font-weight: 400;
	line-height: 16px;
	text-align: center;
}

#social-media-group {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	gap: 20px;
	width: 100%;
	order: 0;
}

#social-media-group > a img {
	background-color: white;
	padding: 5px;
	border-radius: 15px;
}

.no-bg img {
	background-color: transparent !important;
}

.icon-bg {
	width: 36px;
	height: 36px;
	background-color: white;
	justify-content: center;
	display: flex;
	align-items: center;
	border-radius: 50px;
}

.icon-bg.no-bg {
	background-color: transparent !important;
}

.footer-copyright {
	width: 100% !important;
	letter-spacing: 1px;
	order: 1;
}

.footer-links {
	display: flex;
	flex-direction: row;
	justify-content: center;
	align-items: center;
	gap: 20px;
	width: 100%;
}

/* Desktop styles */
@media (min-width: 768px) {
	.footer {
		font-size: 14px;
	}

	.footer-content {
		flex-direction: row;
		align-items: flex-start;
		padding: 4rem 0;
		gap: 2rem;
	}

	.footer-logo {
		flex: 0 0 30%;
		justify-content: flex-start;
	}

	.footer-contact {
		flex-direction: row;
		justify-content: space-evenly;
		align-items: flex-start;
		margin-top: 0;
		gap: 2rem;
	}

	.footer-heading {
		font-size: 18px;
		margin-bottom: 25px;
	}

	.custom-contact-flex {
		gap: 10px;
		margin: 10px 0;
		font-size: 14px;
	}

	.footer-social-media {
		flex-direction: row;
		justify-content: space-between;
		align-items: center;
		gap: 20px;
	}

	.footer-social-media > div {
		margin-bottom: 10px;
	}

	#copyright {
		font-size: 14px;
		text-align: left;
	}

	#social-media-group {
		justify-content: flex-end;
		gap: 30px;
		order: 0;
	}

	.icon-bg {
		width: 40px;
		height: 40px;
	}

	.footer-copyright {
		letter-spacing: 1.5px;
		order: 0;
	}
}
</style>
