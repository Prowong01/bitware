<script lang="ts">
	import Button from '$lib/components/Button.svelte';
	import Turnstile from '$lib/components/Turnstile.svelte';

	const data = $props();
	const form = data.form || null;

	let turnstileToken = $state('');

	const handleTurnstileSuccess = (token: string) => {
		turnstileToken = token;
	};
</script>

<div class="flex w-full flex-col items-center justify-center">
	<div class="w-1/3 max-w-200 min-w-100">
		<h1 class="text-primary mb-8 px-8 text-center text-4xl font-semibold">
			Welcome Back to Capyness
		</h1>
		<form
			method="POST"
			action="?/register"
			class="flex w-full flex-col items-center justify-center gap-4 px-8"
		>
			<input type="text" id="name" name="name" placeholder="Your Name as per IC" required />
			<input type="text" id="email" name="email" placeholder="Your E-Mail" required />
			<input type="password" id="password" name="password" placeholder="Create Password" required />
			<div class="checkbox justify-center">
				<div class="custom-checkbox">
					<input type="checkbox" id="terms" name="terms" required />
					<span class="checkmark"></span>
				</div>
				<label class="ml-2 font-semibold text-black" for="terms"
					>I agree with the <a href="/privacy-policy">Terms & Privacy Policy</a></label
				>
			</div>
			<input type="hidden" name="cf-turnstile-response" value={turnstileToken} />
			<div class="w-full flex justify-center">
				<Turnstile
					onSuccess={handleTurnstileSuccess}
					theme="light"
				/>
			</div>
			{#if form?.captchaError}
				<small class="w-full text-red-500">{form.captchaError}</small>
			{/if}
			{#if form?.error}
				<small class="w-full text-red-500">{form.error}</small>
			{/if}
			<div class="mb-4 flex w-full flex-row items-center justify-center">
				<Button label="Create Account" type="submit" color="one" size="medium" padding="medium"
				></Button>
			</div>
		</form>
		<!-- <div class="text-center">or</div>
		<div class="mb-4 flex flex-row items-center justify-center gap-4">
			<div class="w-full flex-grow border-b border-black"></div>
			<span class="text-nowrap">Sign In with</span>
			<div class="w-full flex-grow border-b border-black"></div>
		</div>
		<div class="mb-7 flex flex-row items-center justify-center gap-4">
			<a href="">
				<svg
					width="37"
					height="38"
					viewBox="0 0 37 38"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M35.4373 15.5381H20.4163C20.0981 15.5381 19.7928 15.6645 19.5678 15.8896C19.3427 16.1146 19.2163 16.4198 19.2163 16.7381V21.5381C19.2163 21.8563 19.3427 22.1616 19.5678 22.3866C19.7928 22.6117 20.0981 22.7381 20.4163 22.7381H28.8753C27.9507 25.1358 26.236 27.1465 24.0143 28.4381L27.6213 34.6821C30.4222 33.1075 32.7521 30.814 34.3706 28.0383C35.9891 25.2625 36.8375 22.1052 36.8283 18.8921C36.8361 18.1012 36.7668 17.3115 36.6213 16.5341C36.5721 16.2556 36.4265 16.0033 36.2101 15.8212C35.9937 15.6391 35.7201 15.5389 35.4373 15.5381Z"
						fill="#167EE6"
					/>
					<path
						d="M18.4141 29.9469C16.4482 29.9444 14.5176 29.4248 12.8161 28.4403C11.1146 27.4558 9.70194 26.041 8.72007 24.3379L2.47607 27.9379C3.68307 30.033 5.29116 31.8697 7.20842 33.343C9.12569 34.8162 11.3145 35.8971 13.6498 36.5239C15.9851 37.1507 18.421 37.3111 20.8183 36.9959C23.2155 36.6807 25.5272 35.8961 27.6211 34.6869V34.6779L24.0141 28.4339C22.3141 29.4246 20.3817 29.9467 18.4141 29.9469Z"
						fill="#12B347"
					/>
					<path
						d="M27.6211 34.6856V34.6766L24.0141 28.4326C22.3141 29.4236 20.3818 29.9461 18.4141 29.9466V37.1546C21.6468 37.1555 24.8226 36.3039 27.6211 34.6856Z"
						fill="#0F993E"
					/>
					<path
						d="M7.20617 18.7391C7.20671 16.7713 7.72914 14.839 8.72017 13.1391L2.47617 9.53906C0.854249 12.3338 0 15.5077 0 18.7391C0 21.9704 0.854249 25.1443 2.47617 27.9391L8.72017 24.3391C7.72914 22.6391 7.20671 20.7068 7.20617 18.7391Z"
						fill="#FFD500"
					/>
					<path
						d="M18.4141 7.53138C21.0112 7.52879 23.5278 8.43238 25.5301 10.0864C25.7596 10.2762 26.0516 10.3739 26.3492 10.3604C26.6467 10.3469 26.9286 10.2232 27.1401 10.0134L30.5401 6.61338C30.6572 6.49549 30.7488 6.35474 30.8092 6.19989C30.8695 6.04505 30.8973 5.87943 30.8909 5.71336C30.8844 5.5473 30.8438 5.38434 30.7715 5.23466C30.6993 5.08499 30.597 4.95179 30.4711 4.84338C28.4241 3.06087 26.0077 1.75404 23.3954 1.01683C20.7832 0.279622 18.04 0.130353 15.3632 0.579756C12.6864 1.02916 10.1424 2.06607 7.91415 3.61594C5.68588 5.16581 3.82868 7.19013 2.47607 9.54338L8.72007 13.1434C9.70156 11.4397 11.114 10.0243 12.8156 9.03927C14.5171 8.0542 16.4479 7.53417 18.4141 7.53138Z"
						fill="#FF4B26"
					/>
					<path
						d="M25.5301 10.0862C25.7596 10.276 26.0516 10.3737 26.3492 10.3602C26.6467 10.3467 26.9286 10.223 27.1401 10.0132L30.5401 6.61317C30.6572 6.49529 30.7488 6.35453 30.8091 6.19968C30.8695 6.04484 30.8973 5.87922 30.8908 5.71315C30.8844 5.54709 30.8438 5.38414 30.7715 5.23446C30.6993 5.08478 30.597 4.95158 30.4711 4.84317C27.1292 1.9313 22.8466 0.326889 18.4141 0.326172V7.53117C21.0111 7.52867 23.5277 8.43225 25.5301 10.0862Z"
						fill="#D93F21"
					/>
				</svg>
			</a>
			<a href="">
				<svg
					width="38"
					height="37"
					viewBox="0 0 38 37"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M19.2031 37C29.4204 37 37.7031 28.7173 37.7031 18.5C37.7031 8.28273 29.4204 0 19.2031 0C8.98586 0 0.703125 8.28273 0.703125 18.5C0.703125 28.7173 8.98586 37 19.2031 37Z"
						fill="#3A559F"
					/>
					<path
						d="M25.2061 16.5119L24.8371 19.7119C24.8214 19.8577 24.753 19.9926 24.6447 20.0914C24.5363 20.1901 24.3956 20.2458 24.2491 20.2479H20.9111L20.8941 29.7299C20.8951 29.8422 20.852 29.9505 20.774 30.0313C20.696 30.1121 20.5893 30.159 20.4771 30.1619H17.0951C17.0388 30.162 16.9832 30.1506 16.9314 30.1286C16.8797 30.1066 16.833 30.0744 16.794 30.0338C16.7551 29.9933 16.7247 29.9453 16.7048 29.8927C16.6849 29.8401 16.6758 29.7841 16.6781 29.7279V20.2479H14.1691C14.0103 20.2461 13.8587 20.1814 13.7475 20.0679C13.6364 19.9545 13.5747 19.8017 13.5761 19.6429L13.5631 16.4429C13.5619 16.364 13.5763 16.2855 13.6055 16.2122C13.6346 16.1388 13.678 16.0719 13.7331 16.0153C13.7882 15.9587 13.8539 15.9136 13.9265 15.8824C13.9991 15.8513 14.0771 15.8348 14.1561 15.8339H16.6721V12.7469C16.6721 9.16291 18.8001 7.21191 21.9211 7.21191H24.4791C24.5582 7.21256 24.6364 7.22886 24.7092 7.25987C24.782 7.29088 24.848 7.33598 24.9033 7.39259C24.9586 7.44919 25.0022 7.51618 25.0315 7.58969C25.0608 7.66321 25.0752 7.74179 25.0741 7.82092V10.5119C25.0752 10.591 25.0608 10.6696 25.0315 10.7431C25.0022 10.8166 24.9586 10.8836 24.9033 10.9402C24.848 10.9968 24.782 11.0419 24.7092 11.073C24.6364 11.104 24.5582 11.1203 24.4791 11.1209H22.9161C21.2161 11.1209 20.8901 11.9559 20.8901 13.1609V15.8339H24.6181C24.7029 15.8349 24.7865 15.8538 24.8634 15.8895C24.9404 15.9251 25.0089 15.9767 25.0644 16.0408C25.12 16.1048 25.1613 16.1799 25.1858 16.2612C25.2102 16.3424 25.2171 16.4278 25.2061 16.5119Z"
						fill="white"
					/>
				</svg>
			</a>
		</div> -->
		<div class="text-center">
			I'm already a member! <a class="text-secondary underline" href="/login">Sign In</a>
		</div>
	</div>
</div>

<style></style>
