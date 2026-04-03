<script lang="ts">
    // imports
	import type { MenuItemModel } from '$lib/server/models/general-model';
    import { breakpoint, activeMenu } from '$lib/store';
	import { onMount } from 'svelte';
    import { isSidebarOpen } from '$lib/store';
    import Button from '$lib/components/Button.svelte';

    // variables
    let { children, data } = $props();
    let menuItems: MenuItemModel[] = data.menuItems || [];

    // Derived state for mobile detection
    let isMobile = $derived($breakpoint === 'sm');

    // functions
    const toggleSidenav = (status: boolean) => {
        $isSidebarOpen = status;
    }

    // Close sidebar when clicking overlay on mobile
    const handleOverlayClick = () => {
        if (isMobile) {
            $isSidebarOpen = false;
        }
    }

    // onMount
    onMount(() => {
        // Close sidebar by default on mobile
        if ($breakpoint === 'sm') {
            $isSidebarOpen = false;
        }
    })
</script>

<style>
    /* State-based transitions that require CSS */
    .sidenav-opened { transform: translateX(0); }
    .sidenav-closed { transform: translateX(-100%); }
    .overlay-visible { opacity: 1; pointer-events: auto; }
    .selected-menu-item { background-color: var(--color-primary-light); color: white; }
</style>

<!-- Mobile Header -->
<header class="flex md:hidden fixed top-0 left-0 right-0 h-14 bg-tertiary border-b-2 border-primary z-999 px-4 items-center justify-between">
    <button class="w-11 h-11 flex items-center justify-center cursor-pointer rounded-lg bg-transparent border-none hover:bg-background-dark" onclick="{() => toggleSidenav(true)}" aria-label="Open Menu">
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="#897157" viewBox="0 0 256 256"><path d="M224,128a8,8,0,0,1-8,8H40a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM40,72H216a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16ZM216,184H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Z"></path></svg>
    </button>
    <img class="h-9 w-auto" src="/images/Capyness Logo-Wordmark - Colored.png" alt="Capyness Logo">
    <div class="w-11"></div>
</header>

<!-- Overlay for mobile sidebar -->
<div
    class="fixed inset-0 bg-black/50 z-999 opacity-0 pointer-events-none transition-opacity duration-300"
    class:overlay-visible={$isSidebarOpen && isMobile}
    onclick={handleOverlayClick}
    role="button"
    tabindex="-1"
    aria-label="Close sidebar"
></div>

<div class="min-h-screen flex flex-row w-screen">
    <!-- Standalone expand button - shown when sidebar is closed on desktop -->
    {#if !$isSidebarOpen && !isMobile}
        <button class="hidden md:block fixed top-2.5 left-2.5 z-1001 cursor-pointer" onclick="{() => toggleSidenav(true)}" aria-label="Open Sidenav">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="#897157" viewBox="0 0 256 256"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm29.66,109.66-40,40a8,8,0,0,1-11.32-11.32L140.69,128,106.34,93.66a8,8,0,0,1,11.32-11.32l40,40A8,8,0,0,1,157.66,133.66Z"></path></svg>
        </button>
    {/if}

    <div
        class="h-screen bg-tertiary fixed left-0 top-0 z-1000 transition-all duration-300 pt-6 md:pt-[50px] pb-[50px] border-r-2 border-primary flex flex-col justify-between overflow-hidden w-[280px] max-w-[85vw] md:max-w-none shadow-[4px_0_20px_rgba(0,0,0,0.15)] md:shadow-none
        {$isSidebarOpen ? 'translate-x-0 md:w-[250px] md:overflow-hidden' : '-translate-x-full md:translate-x-0 md:w-0 md:overflow-visible'}"
    >
        <!-- Mobile close button -->
        <button class="absolute top-4 right-4 w-9 h-9 flex md:hidden items-center justify-center cursor-pointer rounded-lg bg-transparent border-none hover:bg-background-dark" onclick="{() => toggleSidenav(false)}" aria-label="Close Menu">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="#897157" viewBox="0 0 256 256"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"></path></svg>
        </button>

        <div>
            {#if $isSidebarOpen}
                <button class="hidden md:block absolute top-2.5 right-2.5 cursor-pointer" onclick="{() => toggleSidenav(false)}" aria-label="Close Sidenav">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="#897157" viewBox="0 0 256 256"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm21.66,138.34a8,8,0,0,1-11.32,11.32l-40-40a8,8,0,0,1,0-11.32l40-40a8,8,0,0,1,11.32,11.32L115.31,128Z"></path></svg>
                </button>
            {/if}
            <img class="mb-10 px-4" src="/images/Capyness Logo-Wordmark - Colored.png" alt="Capyness Logo">
            <ul class="overflow-x-hidden w-full text-xl md:text-2xl">
                {#each menuItems as item}
                    <li class="p-0!" class:selected-menu-item={$activeMenu == item.name}>
                        <a class="block py-3 px-6 md:py-2.5 md:px-[30px]" href="{item.link}" onclick="{() => isMobile && toggleSidenav(false)}">{item.name}</a>
                    </li>
                {/each}
            </ul>
        </div>
        <div class="mt-10 overflow-hidden px-4">
            <Button
                label="Log Out"
                type="button"
                size="small"
                padding="small"
                isMinWidth={false}
                isUrl={true}
                url="/logout"
                isFullWidth={true}
                isNewTab={false}
            ></Button>
        </div>
    </div>
    <div class="min-h-screen h-fit bg-background pt-[72px] px-4 pb-6 md:p-6 lg:pt-[52px] lg:pr-8 lg:pb-5 lg:pl-[52px] transition-[margin-left] duration-300 relative w-full ml-0
        {$isSidebarOpen && !isMobile ? 'md:ml-[250px] md:w-[calc(100%-250px)]' : ''}">
        {@render children()}
    </div>
</div>


