<script lang="ts">
	import type { MenuItemModel } from '$lib/server/models/general-model';
	import type { UserProfileModel } from '$lib/server/models/user-model';
	import { breakpoint, alertMessage } from '$lib/store';
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { derived } from 'svelte/store';
	import { goto } from '$app/navigation';

	interface Props {
		userProfile: UserProfileModel | null;
		canBook?: boolean;
	}

	const menuItems: MenuItemModel[] = [
		{ name: 'Our Services', link: '/?scrollTo=our-services' },
		{ name: 'Therapists', link: '/?scrollTo=therapist-info' },
		{ name: 'Contact Us', link: '/?scrollTo=contact' },
		{ name: 'FAQ', link: '/?scrollTo=faq' },
		{ name: 'Book a session', link: '/booking' },
		{ name: 'Login', link: '/login' }
	];
	let { userProfile, canBook = true }: Props = $props();
	let isMobileMenuOpenend = $state(false);
	const toggleMobileMenu = () => {
		isMobileMenuOpenend = !isMobileMenuOpenend;
	};

	const isHomePage = derived(page, ($page) => $page.url.pathname === '/');

	const guardNavigation = (callback: () => void) => {
		if (canBook) {
			callback();
			return;
		}

		if (typeof document !== 'undefined') {
			const reminderBtn = document.getElementById('reminderButton') as HTMLButtonElement | null;
			if (reminderBtn) {
				reminderBtn.click();
				return;
			}
		}

		alertMessage.set('Please complete your profile details before continuing.');
		goto('/profile#profile-details');
	};

	const handleProtectedNav = (path: string, closeMenu = false) => {
		guardNavigation(() => {
			if (closeMenu) {
				isMobileMenuOpenend = false;
			}
			goto(path);
		});
	};

	onMount(() => {
		document.getElementById('header-background')!.style.transition = 'none';

		if (window.scrollY > 0) {
			document.getElementById('header-background')!.style.maxHeight = '128px';
		} else {
			document.getElementById('header-background')!.style.maxHeight = '0';
		}

		document.getElementById('header-background')!.style.transition = 'all .5s ease-in-out';
	});
</script>

<div
	id="header"
	class="flex flex-row flex-nowrap items-center justify-between gap-x-3 md:gap-x-5 gap-y-2.5 p-4 md:p-8"
>
	<a href="/" class="z-10 min-w-28 md:min-w-50">
		<img src="/images/Capyness Logo-Wordmark - Colored.png" alt="Capyness Logo" />
	</a>
	<div id="menu-group" class="z-10 flex flex-row flex-nowrap items-center justify-center gap-x-4 md:gap-x-10">
		{#if $breakpoint !== 'md' && $breakpoint !== 'sm'}

			{#if userProfile && !$isHomePage}
				<!-- Logged in and NOT on home page: simplified menu -->
				<button type="button" class="text-center cursor-pointer" onclick={() => handleProtectedNav('/packages')}>
					Buy Sessions
				</button>
				<button type="button" class="text-center cursor-pointer" onclick={() => handleProtectedNav('/booking')}>
					Book an appointment
				</button>

				<button
					class="flex cursor-pointer flex-row items-center gap-x-2"
					popovertarget="popover-1"
					style="anchor-name:--anchor-2"
				>
					<svg
						width="34"
						height="32"
						viewBox="0 0 34 32"
						fill="none"
						xmlns="http://www.w3.org/2000/svg"
					>
						<path
							d="M16.7181 0.849609C13.4221 0.849762 10.203 1.79264 7.48229 3.5548C4.76154 5.31695 2.66595 7.81624 1.46994 10.7254C0.273937 13.6346 0.0331596 16.8181 0.779295 19.859C1.52543 22.8999 3.22362 25.6565 5.6515 27.768C5.661 27.7779 5.67193 27.7866 5.68395 27.7937C8.69877 30.4029 12.6349 31.8496 16.7186 31.8496C20.8023 31.8496 24.7384 30.4029 27.7532 27.7937C27.7653 27.7867 27.7763 27.778 27.7857 27.768C30.2136 25.6565 31.9118 22.8998 32.6579 19.8587C33.404 16.8177 33.1632 13.6342 31.9671 10.725C30.771 7.81574 28.6752 5.31646 25.9543 3.55438C23.2333 1.7923 20.0141 0.849562 16.7181 0.849609ZM16.7181 7.27715C17.8369 7.27695 18.9307 7.59103 19.861 8.17967C20.7914 8.76831 21.5167 9.60505 21.945 10.5841C22.3733 11.5631 22.4854 12.6405 22.2673 13.6799C22.0491 14.7194 21.5105 15.6742 20.7194 16.4236C19.9283 17.1731 18.9204 17.6835 17.8231 17.8903C16.7258 18.0971 15.5884 17.9911 14.5547 17.5856C13.521 17.1801 12.6374 16.4933 12.0158 15.6121C11.3941 14.731 11.0624 13.695 11.0624 12.6352C11.0654 11.2156 11.6624 9.85499 12.7225 8.85144C13.7826 7.84788 15.2193 7.2832 16.7181 7.28111V7.27715ZM27.0438 27.0008C26.9727 27.0633 26.9014 27.1247 26.8345 27.1772C24.0469 29.5205 20.4493 30.8147 16.7223 30.8147C12.9953 30.8147 9.39752 29.5205 6.61 27.1772C6.53885 27.1247 6.46775 27.0633 6.40078 27.0008C6.14965 26.7838 5.9048 26.5568 5.67565 26.3239C6.18439 24.2863 7.40393 22.471 9.13705 21.1714C10.8702 19.8719 13.0155 19.1642 15.2259 19.1629H18.226C20.4365 19.1642 22.5819 19.8718 24.3152 21.1713C26.0485 22.4709 27.2683 24.2863 27.7772 26.3239C27.5408 26.5627 27.2949 26.7897 27.0438 27.0068V27.0008Z"
							fill="#887358"
						/>
					</svg>
					<span>{userProfile.fullName}</span>
				</button>
				<ul
					class="menu dropdown dropdown-center border-primary mt-3 rounded-lg border-2 bg-white"
					id="popover-1"
					popover
					style="position-anchor:--anchor-2"
				>
					<li>
						<a href="/profile">
							<svg
								width="16"
								height="16"
								viewBox="0 0 16 16"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									fill-rule="evenodd"
									clip-rule="evenodd"
									d="M4.44444 3.55556C4.44444 2.61256 4.81905 1.70819 5.48584 1.0414C6.15264 0.374602 7.05701 0 8 0C8.94299 0 9.84736 0.374602 10.5142 1.0414C11.181 1.70819 11.5556 2.61256 11.5556 3.55556C11.5556 4.49855 11.181 5.40292 10.5142 6.06971C9.84736 6.73651 8.94299 7.11111 8 7.11111C7.05701 7.11111 6.15264 6.73651 5.48584 6.06971C4.81905 5.40292 4.44444 4.49855 4.44444 3.55556ZM4.44444 8.88889C3.2657 8.88889 2.13524 9.35714 1.30175 10.1906C0.468253 11.0241 0 12.1546 0 13.3333C0 14.0406 0.280952 14.7189 0.781049 15.219C1.28115 15.719 1.95942 16 2.66667 16H13.3333C14.0406 16 14.7189 15.719 15.219 15.219C15.719 14.7189 16 14.0406 16 13.3333C16 12.1546 15.5317 11.0241 14.6983 10.1906C13.8648 9.35714 12.7343 8.88889 11.5556 8.88889H4.44444Z"
									fill="#D77E56"
								/>
							</svg>
							Profile
						</a>
					</li>
					<li>
						<a href="/packages">
							<svg
								width="16"
								height="16"
								viewBox="0 0 16 16"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16Z"
									fill="#D77E56"
								/>
								<path
									d="M12.8167 7.60578H8.89072V3.67578H6.92072V7.60578H2.99072V9.57578H6.92072V13.5058H8.89072V9.57578H12.8207L12.8167 7.60578Z"
									fill="#FBFBF1"
								/>
							</svg>
							Purchase
						</a>
					</li>
					<li>
						<a href="/logout">
							<svg
								width="18"
								height="16"
								viewBox="0 0 18 16"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M12.076 8.86378V7.13878H4.313V4.55078L0 8.00078L4.313 11.4508V8.86378H12.076Z"
									fill="#D77E56"
								/>
								<path
									d="M15.5261 0.238281H7.76309C7.53656 0.238281 7.31224 0.282899 7.10296 0.369589C6.89367 0.456278 6.70351 0.583341 6.54333 0.743522C6.38315 0.903703 6.25608 1.09387 6.16939 1.30315C6.0827 1.51244 6.03809 1.73675 6.03809 1.96328V5.41328H7.76309V1.96328H15.5261V14.0383H7.76309V10.5883H6.03809V14.0383C6.03809 14.2648 6.0827 14.4891 6.16939 14.6984C6.25608 14.9077 6.38315 15.0979 6.54333 15.258C6.70351 15.4182 6.89367 15.5453 7.10296 15.632C7.31224 15.7187 7.53656 15.7633 7.76309 15.7633H15.5261C15.9836 15.7633 16.4223 15.5815 16.7458 15.258C17.0693 14.9345 17.2511 14.4958 17.2511 14.0383V1.96328C17.2511 1.50578 17.0693 1.06702 16.7458 0.743522C16.4223 0.420022 15.9836 0.238281 15.5261 0.238281Z"
									fill="#D77E56"
								/>
							</svg>
							Sign Out
						</a>
					</li>
				</ul>
			{:else}
				<!-- Everyone else (logged out anywhere, and logged in home): full menu -->
				{#each menuItems as item, index}
					{#if index === 5 && userProfile}
						<!-- Replace Login with profile dropdown when logged in -->
						<button
							class="flex cursor-pointer flex-row items-center gap-x-2"
							popovertarget="popover-1"
							style="anchor-name:--anchor-3"
						>
							<svg
								width="34"
								height="32"
								viewBox="0 0 34 32"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<path
									d="M16.7181 0.849609C13.4221 0.849762 10.203 1.79264 7.48229 3.5548C4.76154 5.31695 2.66595 7.81624 1.46994 10.7254C0.273937 13.6346 0.0331596 16.8181 0.779295 19.859C1.52543 22.8999 3.22362 25.6565 5.6515 27.768C5.661 27.7779 5.67193 27.7866 5.68395 27.7937C8.69877 30.4029 12.6349 31.8496 16.7186 31.8496C20.8023 31.8496 24.7384 30.4029 27.7532 27.7937C27.7653 27.7867 27.7763 27.778 27.7857 27.768C30.2136 25.6565 31.9118 22.8998 32.6579 19.8587C33.404 16.8177 33.1632 13.6342 31.9671 10.725C30.771 7.81574 28.6752 5.31646 25.9543 3.55438C23.2333 1.7923 20.0141 0.849562 16.7181 0.849609ZM16.7181 7.27715C17.8369 7.27695 18.9307 7.59103 19.861 8.17967C20.7914 8.76831 21.5167 9.60505 21.945 10.5841C22.3733 11.5631 22.4854 12.6405 22.2673 13.6799C22.0491 14.7194 21.5105 15.6742 20.7194 16.4236C19.9283 17.1731 18.9204 17.6835 17.8231 17.8903C16.7258 18.0971 15.5884 17.9911 14.5547 17.5856C13.521 17.1801 12.6374 16.4933 12.0158 15.6121C11.3941 14.731 11.0624 13.695 11.0624 12.6352C11.0654 11.2156 11.6624 9.85499 12.7225 8.85144C13.7826 7.84788 15.2193 7.2832 16.7181 7.28111V7.27715ZM27.0438 27.0008C26.9727 27.0633 26.9014 27.1247 26.8345 27.1772C24.0469 29.5205 20.4493 30.8147 16.7223 30.8147C12.9953 30.8147 9.39752 29.5205 6.61 27.1772C6.53885 27.1247 6.46775 27.0633 6.40078 27.0008C6.14965 26.7838 5.9048 26.5568 5.67565 26.3239C6.18439 24.2863 7.40393 22.471 9.13705 21.1714C10.8702 19.8719 13.0155 19.1642 15.2259 19.1629H18.226C20.4365 19.1642 22.5819 19.8718 24.3152 21.1713C26.0485 22.4709 27.2683 24.2863 27.7772 26.3239C27.5408 26.5627 27.2949 26.7897 27.0438 27.0068V27.0008Z"
									fill="#887358"
								/>
							</svg>
							<span>{userProfile.fullName}</span>
						</button>
						<ul
							class="menu dropdown dropdown-center border-primary mt-3 rounded-lg border-2 bg-white"
							id="popover-1"
							popover
							style="position-anchor:--anchor-3"
						>
							<li>
								<a href="/profile">
									<svg
										width="16"
										height="16"
										viewBox="0 0 16 16"
										fill="none"
										xmlns="http://www.w3.org/2000/svg"
									>
										<path
											fill-rule="evenodd"
											clip-rule="evenodd"
											d="M4.44444 3.55556C4.44444 2.61256 4.81905 1.70819 5.48584 1.0414C6.15264 0.374602 7.05701 0 8 0C8.94299 0 9.84736 0.374602 10.5142 1.0414C11.181 1.70819 11.5556 2.61256 11.5556 3.55556C11.5556 4.49855 11.181 5.40292 10.5142 6.06971C9.84736 6.73651 8.94299 7.11111 8 7.11111C7.05701 7.11111 6.15264 6.73651 5.48584 6.06971C4.81905 5.40292 4.44444 4.49855 4.44444 3.55556ZM4.44444 8.88889C3.2657 8.88889 2.13524 9.35714 1.30175 10.1906C0.468253 11.0241 0 12.1546 0 13.3333C0 14.0406 0.280952 14.7189 0.781049 15.219C1.28115 15.719 1.95942 16 2.66667 16H13.3333C14.0406 16 14.7189 15.719 15.219 15.219C15.719 14.7189 16 14.0406 16 13.3333C16 12.1546 15.5317 11.0241 14.6983 10.1906C13.8648 9.35714 12.7343 8.88889 11.5556 8.88889H4.44444Z"
											fill="#D77E56"
										/>
									</svg>
									Profile
								</a>
							</li>
							<li>
								<a href="/packages">
									<svg
										width="16"
										height="16"
										viewBox="0 0 16 16"
										fill="none"
										xmlns="http://www.w3.org/2000/svg"
									>
										<path
											d="M8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16Z"
											fill="#D77E56"
										/>
										<path
											d="M12.8167 7.60578H8.89072V3.67578H6.92072V7.60578H2.99072V9.57578H6.92072V13.5058H8.89072V9.57578H12.8207L12.8167 7.60578Z"
											fill="#FBFBF1"
										/>
									</svg>
									Purchase
								</a>
							</li>
							<li>
								<a href="/logout">
									<svg
										width="18"
										height="16"
										viewBox="0 0 18 16"
										fill="none"
										xmlns="http://www.w3.org/2000/svg"
									>
										<path
											d="M12.076 8.86378V7.13878H4.313V4.55078L0 8.00078L4.313 11.4508V8.86378H12.076Z"
											fill="#D77E56"
										/>
										<path
											d="M15.5261 0.238281H7.76309C7.53656 0.238281 7.31224 0.282899 7.10296 0.369589C6.89367 0.456278 6.70351 0.583341 6.54333 0.743522C6.38315 0.903703 6.25608 1.09387 6.16939 1.30315C6.0827 1.51244 6.03809 1.73675 6.03809 1.96328V5.41328H7.76309V1.96328H15.5261V14.0383H7.76309V10.5883H6.03809V14.0383C6.03809 14.2648 6.0827 14.4891 6.16939 14.6984C6.25608 14.9077 6.38315 15.0979 6.54333 15.258C6.70351 15.4182 6.89367 15.5453 7.10296 15.632C7.31224 15.7187 7.53656 15.7633 7.76309 15.7633H15.5261C15.9836 15.7633 16.4223 15.5815 16.7458 15.258C17.0693 14.9345 17.2511 14.4958 17.2511 14.0383V1.96328C17.2511 1.50578 17.0693 1.06702 16.7458 0.743522C16.4223 0.420022 15.9836 0.238281 15.5261 0.238281Z"
											fill="#D77E56"
										/>
									</svg>
									Sign Out
								</a>
							</li>
						</ul>
					{:else}
						<a
							class="text-center"
							href={item.link}
							onclick={(e) => { e.preventDefault(); handleProtectedNav(item.link); }}
						>
							{item.name}
						</a>
					{/if}
				{/each}
			{/if}
		{:else}
			<button class="cursor-pointer" onclick={() => toggleMobileMenu()}>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="32"
					height="32"
					fill="#897157"
					viewBox="0 0 256 256"
				>
					<path
						d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z"
					></path>
				</svg>
			</button>
		{/if}
	</div>
	<div id="header-background" class="absolute top-0 left-0 z-0 w-full bg-white shadow-lg"></div>
</div>

{#if $breakpoint === 'md' || $breakpoint === 'sm'}
	<div
		id="mobile-menu"
		class:mobile-menu-opened={isMobileMenuOpenend}
		class:mobile-menu-closed={!isMobileMenuOpenend}
	>
		<button class="cursor-pointer" id="mobile-close-button" onclick={() => toggleMobileMenu()}>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				width="32"
				height="32"
				fill="#ffffff"
				viewBox="0 0 256 256"
			>
				<path
					d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"
				></path>
			</svg>
		</button>
		{#if userProfile && !$isHomePage}
			<!-- Logged in and NOT on home page: simplified menu -->
			<button type="button" class="cursor-pointer" onclick={() => handleProtectedNav('/packages', true)}>
				Buy Sessions
			</button>
			<button type="button" class="cursor-pointer" onclick={() => handleProtectedNav('/booking', true)}>
				Book an appointment
			</button>
			<button
				class="flex cursor-pointer flex-row items-center gap-x-2"
				popovertarget="popover-1"
				style="anchor-name:--anchor-4"
			>
				<svg
					width="34"
					height="32"
					viewBox="0 0 34 32"
					fill="none"
					xmlns="http://www.w3.org/2000/svg"
				>
					<path
						d="M16.7181 0.849609C13.4221 0.849762 10.203 1.79264 7.48229 3.5548C4.76154 5.31695 2.66595 7.81624 1.46994 10.7254C0.273937 13.6346 0.0331596 16.8181 0.779295 19.859C1.52543 22.8999 3.22362 25.6565 5.6515 27.768C5.661 27.7779 5.67193 27.7866 5.68395 27.7937C8.69877 30.4029 12.6349 31.8496 16.7186 31.8496C20.8023 31.8496 24.7384 30.4029 27.7532 27.7937C27.7653 27.7867 27.7763 27.778 27.7857 27.768C30.2136 25.6565 31.9118 22.8998 32.6579 19.8587C33.404 16.8177 33.1632 13.6342 31.9671 10.725C30.771 7.81574 28.6752 5.31646 25.9543 3.55438C23.2333 1.7923 20.0141 0.849562 16.7181 0.849609ZM16.7181 7.27715C17.8369 7.27695 18.9307 7.59103 19.861 8.17967C20.7914 8.76831 21.5167 9.60505 21.945 10.5841C22.3733 11.5631 22.4854 12.6405 22.2673 13.6799C22.0491 14.7194 21.5105 15.6742 20.7194 16.4236C19.9283 17.1731 18.9204 17.6835 17.8231 17.8903C16.7258 18.0971 15.5884 17.9911 14.5547 17.5856C13.521 17.1801 12.6374 16.4933 12.0158 15.6121C11.3941 14.731 11.0624 13.695 11.0624 12.6352C11.0654 11.2156 11.6624 9.85499 12.7225 8.85144C13.7826 7.84788 15.2193 7.2832 16.7181 7.28111V7.27715ZM27.0438 27.0008C26.9727 27.0633 26.9014 27.1247 26.8345 27.1772C24.0469 29.5205 20.4493 30.8147 16.7223 30.8147C12.9953 30.8147 9.39752 29.5205 6.61 27.1772C6.53885 27.1247 6.46775 27.0633 6.40078 27.0008C6.14965 26.7838 5.9048 26.5568 5.67565 26.3239C6.18439 24.2863 7.40393 22.471 9.13705 21.1714C10.8702 19.8719 13.0155 19.1642 15.2259 19.1629H18.226C20.4365 19.1642 22.5819 19.8718 24.3152 21.1713C26.0485 22.4709 27.2683 24.2863 27.7772 26.3239C27.5408 26.5627 27.2949 26.7897 27.0438 27.0068V27.0008Z"
						fill="white"
					/>
				</svg>
				<span>{userProfile.fullName}</span>
			</button>
			<ul
				class="menu dropdown dropdown-center border-primary mt-3 rounded-lg border-2 bg-white"
				id="popover-1"
				popover
				style="position-anchor:--anchor-4"
			>
				<li>
					<a href="/profile" onclick={() => (isMobileMenuOpenend = false)}>
						<svg
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								fill-rule="evenodd"
								clip-rule="evenodd"
								d="M4.44444 3.55556C4.44444 2.61256 4.81905 1.70819 5.48584 1.0414C6.15264 0.374602 7.05701 0 8 0C8.94299 0 9.84736 0.374602 10.5142 1.0414C11.181 1.70819 11.5556 2.61256 11.5556 3.55556C11.5556 4.49855 11.181 5.40292 10.5142 6.06971C9.84736 6.73651 8.94299 7.11111 8 7.11111C7.05701 7.11111 6.15264 6.73651 5.48584 6.06971C4.81905 5.40292 4.44444 4.49855 4.44444 3.55556ZM4.44444 8.88889C3.2657 8.88889 2.13524 9.35714 1.30175 10.1906C0.468253 11.0241 0 12.1546 0 13.3333C0 14.0406 0.280952 14.7189 0.781049 15.219C1.28115 15.719 1.95942 16 2.66667 16H13.3333C14.0406 16 14.7189 15.719 15.219 15.219C15.719 14.7189 16 14.0406 16 13.3333C16 12.1546 15.5317 11.0241 14.6983 10.1906C13.8648 9.35714 12.7343 8.88889 11.5556 8.88889H4.44444Z"
								fill="#D77E56"
							/>
						</svg>
						Profile
					</a>
				</li>
				<li>
					<button type="button" class="cursor-pointer" onclick={() => handleProtectedNav('/packages', true)}>
						<svg
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16Z"
								fill="#D77E56"
							/>
							<path
								d="M12.8167 7.60578H8.89072V3.67578H6.92072V7.60578H2.99072V9.57578H6.92072V13.5058H8.89072V9.57578H12.8207L12.8167 7.60578Z"
								fill="#FBFBF1"
							/>
						</svg>
						Purchase
					</button>
				</li>
				<li>
					<a href="/logout" onclick={() => (isMobileMenuOpenend = false)}>
						<svg
							width="18"
							height="16"
							viewBox="0 0 18 16"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M12.076 8.86378V7.13878H4.313V4.55078L0 8.00078L4.313 11.4508V8.86378H12.076Z"
								fill="#D77E56"
							/>
							<path
								d="M15.5261 0.238281H7.76309C7.53656 0.238281 7.31224 0.282899 7.10296 0.369589C6.89367 0.456278 6.70351 0.583341 6.54333 0.743522C6.38315 0.903703 6.25608 1.09387 6.16939 1.30315C6.0827 1.51244 6.03809 1.73675 6.03809 1.96328V5.41328H7.76309V1.96328H15.5261V14.0383H7.76309V10.5883H6.03809V14.0383C6.03809 14.2648 6.0827 14.4891 6.16939 14.6984C6.25608 14.9077 6.38315 15.0979 6.54333 15.258C6.70351 15.4182 6.89367 15.5453 7.10296 15.632C7.31224 15.7187 7.53656 15.7633 7.76309 15.7633H15.5261C15.9836 15.7633 16.4223 15.5815 16.7458 15.258C17.0693 14.9345 17.2511 14.4958 17.2511 14.0383V1.96328C17.2511 1.50578 17.0693 1.06702 16.7458 0.743522C16.4223 0.420022 15.9836 0.238281 15.5261 0.238281Z"
								fill="#D77E56"
							/>
						</svg>
						Sign Out
					</a>
				</li>
			</ul>
		{:else}
			<!-- Everyone else (logged out anywhere, and logged in home): full menu -->
			{#each menuItems as item, index}
				{#if index === 5 && userProfile}
					<!-- Replace Login with profile dropdown when logged in -->
					<button
						class="flex cursor-pointer flex-row items-center gap-x-2"
						popovertarget="popover-1"
						style="anchor-name:--anchor-4"
					>
						<svg
							width="34"
							height="32"
							viewBox="0 0 34 32"
							fill="none"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								d="M16.7181 0.849609C13.4221 0.849762 10.203 1.79264 7.48229 3.5548C4.76154 5.31695 2.66595 7.81624 1.46994 10.7254C0.273937 13.6346 0.0331596 16.8181 0.779295 19.859C1.52543 22.8999 3.22362 25.6565 5.6515 27.768C5.661 27.7779 5.67193 27.7866 5.68395 27.7937C8.69877 30.4029 12.6349 31.8496 16.7186 31.8496C20.8023 31.8496 24.7384 30.4029 27.7532 27.7937C27.7653 27.7867 27.7763 27.778 27.7857 27.768C30.2136 25.6565 31.9118 22.8998 32.6579 19.8587C33.404 16.8177 33.1632 13.6342 31.9671 10.725C30.771 7.81574 28.6752 5.31646 25.9543 3.55438C23.2333 1.7923 20.0141 0.849562 16.7181 0.849609ZM16.7181 7.27715C17.8369 7.27695 18.9307 7.59103 19.861 8.17967C20.7914 8.76831 21.5167 9.60505 21.945 10.5841C22.3733 11.5631 22.4854 12.6405 22.2673 13.6799C22.0491 14.7194 21.5105 15.6742 20.7194 16.4236C19.9283 17.1731 18.9204 17.6835 17.8231 17.8903C16.7258 18.0971 15.5884 17.9911 14.5547 17.5856C13.521 17.1801 12.6374 16.4933 12.0158 15.6121C11.3941 14.731 11.0624 13.695 11.0624 12.6352C11.0654 11.2156 11.6624 9.85499 12.7225 8.85144C13.7826 7.84788 15.2193 7.2832 16.7181 7.28111V7.27715ZM27.0438 27.0008C26.9727 27.0633 26.9014 27.1247 26.8345 27.1772C24.0469 29.5205 20.4493 30.8147 16.7223 30.8147C12.9953 30.8147 9.39752 29.5205 6.61 27.1772C6.53885 27.1247 6.46775 27.0633 6.40078 27.0008C6.14965 26.7838 5.9048 26.5568 5.67565 26.3239C6.18439 24.2863 7.40393 22.471 9.13705 21.1714C10.8702 19.8719 13.0155 19.1642 15.2259 19.1629H18.226C20.4365 19.1642 22.5819 19.8718 24.3152 21.1713C26.0485 22.4709 27.2683 24.2863 27.7772 26.3239C27.5408 26.5627 27.2949 26.7897 27.0438 27.0068V27.0008Z"
								fill="white"
							/>
						</svg>
						<span>{userProfile.fullName}</span>
					</button>
					<ul
						class="menu dropdown dropdown-center border-primary mt-3 rounded-lg border-2 bg-white"
						id="popover-1"
						popover
						style="position-anchor:--anchor-4"
					>
						<li>
							<a href="/profile" onclick={() => (isMobileMenuOpenend = false)}>
								<svg
									width="16"
									height="16"
									viewBox="0 0 16 16"
									fill="none"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										fill-rule="evenodd"
										clip-rule="evenodd"
										d="M4.44444 3.55556C4.44444 2.61256 4.81905 1.70819 5.48584 1.0414C6.15264 0.374602 7.05701 0 8 0C8.94299 0 9.84736 0.374602 10.5142 1.0414C11.181 1.70819 11.5556 2.61256 11.5556 3.55556C11.5556 4.49855 11.181 5.40292 10.5142 6.06971C9.84736 6.73651 8.94299 7.11111 8 7.11111C7.05701 7.11111 6.15264 6.73651 5.48584 6.06971C4.81905 5.40292 4.44444 4.49855 4.44444 3.55556ZM4.44444 8.88889C3.2657 8.88889 2.13524 9.35714 1.30175 10.1906C0.468253 11.0241 0 12.1546 0 13.3333C0 14.0406 0.280952 14.7189 0.781049 15.219C1.28115 15.719 1.95942 16 2.66667 16H13.3333C14.0406 16 14.7189 15.719 15.219 15.219C15.719 14.7189 16 14.0406 16 13.3333C16 12.1546 15.5317 11.0241 14.6983 10.1906C13.8648 9.35714 12.7343 8.88889 11.5556 8.88889H4.44444Z"
										fill="#D77E56"
									/>
								</svg>
								Profile
							</a>
						</li>
						<li>
							<button type="button" class="cursor-pointer" onclick={() => handleProtectedNav('/packages', true)}>
								<svg
									width="16"
									height="16"
									viewBox="0 0 16 16"
									fill="none"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										d="M8 16C12.4183 16 16 12.4183 16 8C16 3.58172 12.4183 0 8 0C3.58172 0 0 3.58172 0 8C0 12.4183 3.58172 16 8 16Z"
										fill="#D77E56"
									/>
									<path
										d="M12.8167 7.60578H8.89072V3.67578H6.92072V7.60578H2.99072V9.57578H6.92072V13.5058H8.89072V9.57578H12.8207L12.8167 7.60578Z"
										fill="#FBFBF1"
									/>
								</svg>
								Purchase
							</button>
						</li>
						<li>
							<a href="/logout" onclick={() => (isMobileMenuOpenend = false)}>
								<svg
									width="18"
									height="16"
									viewBox="0 0 18 16"
									fill="none"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										d="M12.076 8.86378V7.13878H4.313V4.55078L0 8.00078L4.313 11.4508V8.86378H12.076Z"
										fill="#D77E56"
									/>
									<path
										d="M15.5261 0.238281H7.76309C7.53656 0.238281 7.31224 0.282899 7.10296 0.369589C6.89367 0.456278 6.70351 0.583341 6.54333 0.743522C6.38315 0.903703 6.25608 1.09387 6.16939 1.30315C6.0827 1.51244 6.03809 1.73675 6.03809 1.96328V5.41328H7.76309V1.96328H15.5261V14.0383H7.76309V10.5883H6.03809V14.0383C6.03809 14.2648 6.0827 14.4891 6.16939 14.6984C6.25608 14.9077 6.38315 15.0979 6.54333 15.258C6.70351 15.4182 6.89367 15.5453 7.10296 15.632C7.31224 15.7187 7.53656 15.7633 7.76309 15.7633H15.5261C15.9836 15.7633 16.4223 15.5815 16.7458 15.258C17.0693 14.9345 17.2511 14.4958 17.2511 14.0383V1.96328C17.2511 1.50578 17.0693 1.06702 16.7458 0.743522C16.4223 0.420022 15.9836 0.238281 15.5261 0.238281Z"
										fill="#D77E56"
									/>
								</svg>
								Sign Out
							</a>
						</li>
					</ul>
				{:else}
					<a 
						href={item.link} 
						onclick={() => (isMobileMenuOpenend = false)}
					>{item.name}</a>
				{/if}
			{/each}
		{/if}
	</div>
{/if}

<style>
	#header {
		background-color: transparent;
		width: 100%;
		position: fixed;
		top: 0;
		left: 0;
		z-index: 1000;
	}

	#header-background {
		max-height: 0;
		height: 80px;
	}

	#header img {
		height: 2.5rem;
	}

	#menu-group {
		color: #897157;
		font-weight: 700;
		font-size: 16px;
		line-height: 20px;
	}

	#mobile-menu {
		position: fixed;
		left: 0;
		top: 0;
		z-index: 1000;
		overflow: hidden;
		transition: all 0.5s ease-in-out;
		width: 100vw;
		height: 100vh;
		transform-origin: calc(100% - 60px) 60px;
		background-color: #897157;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 20px;
	}

	#mobile-menu > a,
	#mobile-menu > button {
		color: #fff;
		font-weight: 700;
		font-size: 20px;
		line-height: 24px;
		text-decoration: none;
		transition: all 0.5s ease-in-out;
	}

	#mobile-menu > a::after {
		content: '';
		display: block;
		width: 0;
		height: 2px;
		background: #fff;
		transition: width 0.5s ease-in-out;
	}

	#mobile-menu > a:hover::after {
		width: 100%;
	}

	.mobile-menu-opened {
		transform: scale(1);
	}

	.mobile-menu-closed {
		transform: scale(0);
	}

	#mobile-close-button {
		position: absolute;
		top: 24px;
		right: 16px;
		color: #fff;
	}

	/* Desktop styles */
	@media (min-width: 768px) {
		#header-background {
			height: 128px;
		}

		#header img {
			height: 4rem;
		}

		#menu-group {
			font-size: 22px;
			line-height: 27px;
		}

		#mobile-menu {
			transform-origin: calc(100% - 100px) 100px;
		}

		#mobile-close-button {
			top: 48px;
			right: 32px;
		}
	}
</style>
