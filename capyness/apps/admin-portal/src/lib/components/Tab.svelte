<script lang="ts">
    interface Props {
        tabNames: string[];
        tabSize?: 'small' | 'medium' | 'large';
        onSelect?: (filter: string) => void;
    }

    let { 
        tabNames,
        tabSize = 'medium',
        onSelect
    }: Props = $props();

    let selectedTab: HTMLDivElement;

    const selectTab = (index: number) => {
        const tabWidth = selectedTab.offsetWidth;
        const offset = index * tabWidth;
        selectedTab.style.transform = `translateX(${offset}px)`;

        onSelect?.(tabNames[index]);
    }
</script>

<script context="module">
    const sizeClasses = {
        small: { mobile: 'w-[calc(100%/var(--tab-count,2))]', desktop: 'md:w-[100px]', btnDesktop: 'md:w-[100px] md:flex-none' },
        medium: { mobile: 'w-[calc(100%/var(--tab-count,2))]', desktop: 'md:w-[180px]', btnDesktop: 'md:w-[180px] md:flex-none' },
        large: { mobile: 'w-[calc(100%/var(--tab-count,2))]', desktop: 'md:w-[260px]', btnDesktop: 'md:w-[260px] md:flex-none' }
    };
</script>

<div class="w-full md:w-fit flex flex-row items-center relative bg-primary-lighter rounded-full py-2 z-0" style="--tab-count: {tabNames.length}">
    <div bind:this={selectedTab} class="absolute top-0 left-0 h-full bg-primary rounded-full transition-transform duration-300 ease-in-out {sizeClasses[tabSize].mobile} {sizeClasses[tabSize].desktop}"></div>
    {#each tabNames as tabName, index}
        <button class="flex-1 min-w-0 text-white flex items-center justify-center px-3 z-10 cursor-pointer {sizeClasses[tabSize].btnDesktop}" onclick="{() => selectTab(index)}">
            {tabName}
        </button>
    {/each}
</div>