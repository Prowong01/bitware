<script lang="ts">
	import { enhance } from "$app/forms";
	import Button from "$lib/components/Button.svelte";
	import Table from "$lib/components/Table.svelte";
	import type { TableActionModel, TableHeaderModel } from "$lib/server/models/general-model";

    // imports
    import { activeMenu, alertMessage } from "$lib/store";
	import { onEnhance } from "$lib/utils.js";
	import type { PackageModel } from "@db/models/package-model.js";
	import type { SessionTypeDropdownModel, SessionTypePackageModel } from "@db/models/sessionType-model.js";
	import { onMount } from "svelte";

    // variables
    let { data, form } = $props();
    let sessionTypePackages: SessionTypePackageModel[] = data.sessionTypePackages;
    let sessionTypes: SessionTypeDropdownModel[] = data.sessionTypes;

    // Compute limits for checkboxes
    const allPackagesList = sessionTypePackages.flatMap(stp => stp.packages);
    let selectedPackage: PackageModel | null = $state(null);

    // Count OTHER packages' flags (excluding the one being edited)
    let otherMostPopularCount = $derived(
        allPackagesList.filter(p => p.isMostPopular && p.id !== selectedPackage?.id).length
    );
    let otherFeaturedCount = $derived(
        allPackagesList.filter(p => p.isFeatured && p.id !== selectedPackage?.id).length
    );

    // Total counts for display labels
    const totalMostPopularCount = allPackagesList.filter(p => p.isMostPopular).length;
    const totalFeaturedCount = allPackagesList.filter(p => p.isFeatured).length;

    // Category filter
    let selectedCategory: string = $state('all');

    // Filtered packages based on selected category
    let filteredSessionTypePackages = $derived(
        selectedCategory === 'all'
            ? sessionTypePackages.filter(stp => stp.packages.length > 0)
            : sessionTypePackages.filter(stp => stp.id === selectedCategory && stp.packages.length > 0)
    );

    // Get total package count for each category
    const getCategoryCount = (categoryId: string) => {
        if (categoryId === 'all') {
            return sessionTypePackages.reduce((sum, stp) => sum + stp.packages.length, 0);
        }
        const category = sessionTypePackages.find(stp => stp.id === categoryId);
        return category ? category.packages.length : 0;
    };

    let headers: TableHeaderModel[] = $state([
        { name: 'Name', key: 'name', isSortable: false, sortOrder: null },
        { name: 'Description', key: 'description', isSortable: false, sortOrder: null },
        { name: 'Original Price', key: 'originalPrice', isCurrency: true, isSortable: false, sortOrder: null },
        { name: 'Price', key: 'price', isCurrency: true, isSortable: false, sortOrder: null },
        { name: 'Price / Session', key: 'pricePerSession', isCurrency: true, isSortable: false, sortOrder: null },
    ]);

    let viewModal: HTMLDialogElement | null = $state(null);
    let createModal: HTMLDialogElement | null = $state(null);

    // functions
    const dynamicActions = (row: any) => {
        let actions: TableActionModel[] = $state([
            {
                name: 'Edit',
                action: (row: any) => {
                    selectedPackage = row;
                    viewModal?.showModal();
                }
            },
        ]);

         return actions;   
    }

    const openAddPackageModal = () => {
        createModal?.showModal();
    }

    const handleDeletePackage = async () => {
        if (!selectedPackage) return;
        
        const ok = window.confirm(`Are you sure you want to delete package "${selectedPackage.name}"? This action cannot be undone.`);
        if (!ok) return;

        try {
            const formData = new FormData();
            formData.append('id', selectedPackage.id);

            const response = await fetch('?/delete', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                const data = await response.json();
                $alertMessage = data.error || 'Failed to delete package';
                return;
            }

            // Close modal and reload page
            viewModal?.close();
            window.location.reload();
        } catch (err) {
            $alertMessage = 'Network error while deleting package';
        }
    }
    
    // onMount
    onMount(() => {
        $activeMenu = 'Packages';
    });
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Packages</title>
</svelte:head>

<style>
    /* Scrollbar hiding - can't be done with Tailwind */
    .category-nav {
        scrollbar-width: none;
        -ms-overflow-style: none;
    }
    .category-nav::-webkit-scrollbar {
        display: none;
    }
</style>

<div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 md:gap-0 mb-4 md:mb-6">
    <h1>Packages</h1>
    <Button
        label="Add Package"
        size="small"
        padding="small"
        isMinWidth={false}
        type="button"
        onClick={openAddPackageModal}
    ></Button>
</div>

<!-- Category Filter Buttons - Mobile Only -->
<div class="category-nav flex md:hidden flex-nowrap gap-2 py-3 overflow-x-auto">
    <button
        class="inline-flex items-center gap-2 py-2 px-3.5 md:py-2.5 md:px-4 rounded-full text-[13px] md:text-sm font-semibold cursor-pointer transition-all bg-tertiary text-primary border-2 border-transparent whitespace-nowrap hover:bg-background-dark hover:border-primary-lighter {selectedCategory === 'all' ? 'bg-primary! text-white! border-primary-dark!' : ''}"
        onclick={() => selectedCategory = 'all'}
    >
        All Packages
        <span class="inline-flex items-center justify-center min-w-5 md:min-w-[22px] h-5 md:h-[22px] px-1.5 rounded-full text-[11px] md:text-xs font-bold {selectedCategory === 'all' ? 'bg-white/25' : 'bg-black/10'}">{getCategoryCount('all')}</span>
    </button>
    {#each sessionTypePackages as sessionType}
        {#if sessionType.packages.length > 0}
            <button
                class="inline-flex items-center gap-2 py-2 px-3.5 md:py-2.5 md:px-4 rounded-full text-[13px] md:text-sm font-semibold cursor-pointer transition-all bg-tertiary text-primary border-2 border-transparent whitespace-nowrap hover:bg-background-dark hover:border-primary-lighter {selectedCategory === sessionType.id ? 'bg-primary! text-white! border-primary-dark!' : ''}"
                onclick={() => selectedCategory = sessionType.id}
            >
                {sessionType.name}
                <span class="inline-flex items-center justify-center min-w-5 md:min-w-[22px] h-5 md:h-[22px] px-1.5 rounded-full text-[11px] md:text-xs font-bold {selectedCategory === sessionType.id ? 'bg-white/25' : 'bg-black/10'}">{getCategoryCount(sessionType.id)}</span>
            </button>
        {/if}
    {/each}
</div>

<!-- Desktop: Show all packages (original layout) -->
<div class="hidden md:block">
    {#each sessionTypePackages as sessionTypePackage}
        {#if sessionTypePackage.packages.length > 0}
            <div class="mb-8">
                <h2 class="text-2xl mb-4">{sessionTypePackage.name}</h2>
                <Table
                    {headers}
                    data={sessionTypePackage.packages}
                    {dynamicActions}
                    onSort={() => {}}
                ></Table>
            </div>
        {/if}
    {/each}
</div>

<!-- Mobile: Show filtered packages with card styling -->
<div class="md:hidden">
    {#each filteredSessionTypePackages as sessionTypePackage}
        <div class="bg-background rounded-xl p-4 mb-4 border border-primary-lighter">
            <div class="flex flex-wrap items-center gap-2 gap-x-3 mb-4">
                <h2 class="text-lg m-0">{sessionTypePackage.name}</h2>
                <span class="inline-flex items-center py-1 px-2.5 rounded-full text-xs font-semibold bg-secondary text-white shrink-0">{sessionTypePackage.packages.length} {sessionTypePackage.packages.length === 1 ? 'package' : 'packages'}</span>
            </div>
            <Table
                {headers}
                data={sessionTypePackage.packages}
                {dynamicActions}
                onSort={() => {}}
            ></Table>
        </div>
    {/each}

    {#if filteredSessionTypePackages.length === 0}
        <div class="bg-background rounded-xl p-4 mb-4 border border-primary-lighter text-center py-8">
            <p class="text-primary-lighter">No packages found in this category.</p>
        </div>
    {/if}
</div>

<dialog bind:this={viewModal} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto md:w-auto md:max-w-none md:mx-0 md:max-h-[85vh] p-6">
        <h2>Package Details</h2>
        {#if selectedPackage} 
            <form method="POST" action="?/update" use:enhance={onEnhance}>
                <input name="id" id="id" type="hidden" bind:value={selectedPackage.id}>
                <div class="mb-4">
                    <label for="name">Name</label>
                    <input name="name" id="name" type="text" required bind:value={selectedPackage.name}>
                </div>
                <div class="mb-4">
                    <label for="description">Description</label>
                    <textarea name="description" id="description" bind:value={selectedPackage.description}></textarea>
                </div>
                <div class="mb-4">
                    <label for="originalPrice">Original Price</label>
                    <input name="originalPrice" id="originalPrice" type="number" min="0" required bind:value={selectedPackage.originalPrice}>
                </div>
                <div class="mb-4">
                    <label for="price">Current Price</label>
                    <input name="price" id="price" type="number" min="0" required bind:value={selectedPackage.price}>
                </div>
                <div class="mb-4">
                    <label for="pricePerSession">Price / Session</label>
                    <input name="pricePerSession" id="pricePerSession" type="number" min="0" required bind:value={selectedPackage.pricePerSession}>
                </div>
                <div class="mb-4">
                    <label for="sessionCount">Session Count</label>
                    <input name="sessionCount" id="sessionCount" type="number" min="0" required bind:value={selectedPackage.sessionCount}>
                </div>
                <div class="mb-4">
                    <div class="flex flex-row items-center gap-2">
                        <div class="custom-checkbox">
                            <input type="checkbox" id="isFeatured" name="isFeatured" bind:checked={selectedPackage.isFeatured} disabled={otherFeaturedCount >= 4} />
                            <span class="checkmark"></span>
                        </div>
                        <label for="isFeatured">Is Featured ({totalFeaturedCount}/4)</label>
                    </div>
                </div>
                <div class="mb-4">
                    <div class="flex flex-row items-center gap-2">
                        <div class="custom-checkbox">
                            <input type="checkbox" id="isSingleSession" name="isSingleSession" bind:checked={selectedPackage.isSingleSession} />
                            <span class="checkmark"></span>
                        </div>
                        <label for="isSingleSession">Is Single Session</label>
                    </div>
                </div>
                <div class="mb-4">
                    <div class="flex flex-row items-center gap-2">
                        <div class="custom-checkbox">
                            <input type="checkbox" id="isFirstTrial" name="isFirstTrial" bind:checked={selectedPackage.isFirstTrial} />
                            <span class="checkmark"></span>
                        </div>
                        <label for="isFirstTrial">Is First Trial</label>
                    </div>
                </div>
                <div class="mb-4">
                    <div class="flex flex-row items-center gap-2">
                        <div class="custom-checkbox">
                            <input type="checkbox" id="isBestValue" name="isBestValue" bind:checked={selectedPackage.isBestValue} />
                            <span class="checkmark"></span>
                        </div>
                        <label for="isBestValue">Is Best Value</label>
                    </div>
                </div>
                <div class="mb-4">
                    <div class="flex flex-row items-center gap-2">
                        <div class="custom-checkbox">
                            <input type="checkbox" id="isPackageDeal" name="isPackageDeal" bind:checked={selectedPackage.isPackageDeal} />
                            <span class="checkmark"></span>
                        </div>
                        <label for="isPackageDeal">Is Package Deal</label>
                    </div>
                </div>
                <div class="mb-4">
                    <div class="flex flex-row items-center gap-2">
                        <div class="custom-checkbox">
                            <input type="checkbox" id="isMostPopular" name="isMostPopular" bind:checked={selectedPackage.isMostPopular} disabled={otherMostPopularCount >= 1} />
                            <span class="checkmark"></span>
                        </div>
                        <label for="isMostPopular">Is Most Popular ({totalMostPopularCount}/1)</label>
                    </div>
                </div>
                <div class="flex justify-center gap-2">
                    <Button
                        label="Save"
                        type="submit"
                        size="small"
                        padding="small"
                        isMinWidth={false}
                    ></Button>
                    <Button
                        label="Delete"
                        type="button"
                        size="small"
                        padding="small"
                        isMinWidth={false}
                        onClick={handleDeletePackage}
                    ></Button>
                </div>
            </form>
        {/if}
        
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>

<dialog bind:this={createModal} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 max-h-[80vh] overflow-y-auto md:w-auto md:max-w-none md:mx-0 md:max-h-[85vh] p-6">
        <h2>Add Package</h2>
        <form method="POST" action="?/add" use:enhance={onEnhance}>
            <div class="mb-4">
                <label for="sessionType">Type</label>
                <select name="sessionType" id="sessionType">
                    {#each sessionTypes as sessionType}
                        <option value={sessionType.id}>{sessionType.name}</option>
                    {/each}
                </select>
            </div>
            <div class="mb-4">
                <label for="name">Name</label>
                <input name="name" id="name" type="text" placeholder="Package name" required>
            </div>
            <div class="mb-4">
                <label for="description">Description</label>
                <textarea name="description" id="description" placeholder="Package description"></textarea>
            </div>
            <div class="mb-4">
                <label for="originalPrice">Original Price</label>
                <input name="originalPrice" id="originalPrice" type="number" placeholder="0" min="0" required>
            </div>
            <div class="mb-4">
                <label for="price">Current Price</label>
                <input name="price" id="price" type="number" placeholder="0" min="0" required>
            </div>
            <div class="mb-4">
                <label for="pricePerSession">Price / Session</label>
                <input name="pricePerSession" id="pricePerSession" type="number" placeholder="0" min="0" required>
            </div>
            <div class="mb-4">
                <label for="sessionCount">Session Count</label>
                <input name="sessionCount" id="sessionCount" type="number" min="0" required>
            </div>
            <div class="mb-4">
                <div class="flex flex-row items-center gap-2">
                    <div class="custom-checkbox">
                        <input type="checkbox" id="isFeatured" name="isFeatured" disabled={totalFeaturedCount >= 4} />
                        <span class="checkmark"></span>
                    </div>
                    <label for="isFeatured">Is Featured ({totalFeaturedCount}/4)</label>
                </div>
            </div>
            <div class="mb-4">
                <div class="flex flex-row items-center gap-2">
                    <div class="custom-checkbox">
                        <input type="checkbox" id="isSingleSession" name="isSingleSession" />
                        <span class="checkmark"></span>
                    </div>
                    <label for="isSingleSession">Is Single Session</label>
                </div>
            </div>
            <div class="mb-4">
                <div class="flex flex-row items-center gap-2">
                    <div class="custom-checkbox">
                        <input type="checkbox" id="isFirstTrial" name="isFirstTrial" />
                        <span class="checkmark"></span>
                    </div>
                    <label for="isFirstTrial">Is First Trial</label>
                </div>
            </div>
            <div class="mb-4">
                <div class="flex flex-row items-center gap-2">
                    <div class="custom-checkbox">
                        <input type="checkbox" id="isBestValue" name="isBestValue" />
                        <span class="checkmark"></span>
                    </div>
                    <label for="isBestValue">Is Best Value</label>
                </div>
            </div>
            <div class="mb-4">
                <div class="flex flex-row items-center gap-2">
                    <div class="custom-checkbox">
                        <input type="checkbox" id="isPackageDeal" name="isPackageDeal" />
                        <span class="checkmark"></span>
                    </div>
                    <label for="isPackageDeal">Is Package Deal</label>
                </div>
            </div>
            <div class="mb-4">
                <div class="flex flex-row items-center gap-2">
                    <div class="custom-checkbox">
                        <input type="checkbox" id="isMostPopular" name="isMostPopular" disabled={totalMostPopularCount >= 1} />
                        <span class="checkmark"></span>
                    </div>
                    <label for="isMostPopular">Is Most Popular ({totalMostPopularCount}/1)</label>
                </div>
            </div>
            <div class="flex justify-center">
                <Button
                    label="Add"
                    type="submit"
                    size="small"
                    padding="small"
                    isMinWidth={false}
                ></Button>
            </div>
        </form>
        
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>
