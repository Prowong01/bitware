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

<style>
    .selected-tab {
        position: absolute;
        top: 0;
        left: 0;
        height: 100%;
        width: 120px;
        background-color: var(--color-primary);
        transition: transform 0.3s ease-in-out;
    }

    .small-tab {
        width: 100px;
    }

    .medium-tab {
        width: 180px;
    }

    .large-tab {
        width: 260px;
    }
</style>

<div class="tab-group flex flex-row justify-center items-center relative bg-primary-lighter rounded-full py-2">
    <div bind:this={selectedTab} class="selected-tab rounded-full"  class:small-tab={tabSize === 'small'} class:medium-tab={tabSize === 'medium'} class:large-tab={tabSize === 'large'}></div>
    {#each tabNames as tabName, index}
        <button class="text-white flex items-center justify-center px-3 z-10 cursor-pointer" class:small-tab={tabSize === 'small'} class:medium-tab={tabSize === 'medium'} class:large-tab={tabSize === 'large'} onclick="{() => selectTab(index)}">
            {tabName}
        </button>
    {/each}
</div>