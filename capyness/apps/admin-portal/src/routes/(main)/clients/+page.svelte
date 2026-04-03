<script lang="ts">
    // imports
    import { activeMenu } from "$lib/store";
	import { onMount } from "svelte";
    import Table from "$lib/components/Table.svelte";
	import type { PaginationModel, TableHeaderModel } from "$lib/server/models/general-model";
	import type { ClientModel } from "@db/models/client-model";
	import type { GetClientListingRequestModel } from "$lib/server/models/client-model";

    // variables
    let { data } = $props();

    type ClientWithLabel = ClientModel & { consentFormStatusLabel?: string; parentNameLabel?: string };
    let clientList: ClientWithLabel[] = $state(
        (data.clients || []).map((c: ClientModel) => ({
            ...c,
            consentFormStatusLabel: c.consentFormStatus === true
                ? "Signed"
                : c.consentFormStatus === false
                    ? "Not Signed"
                    : "",
            parentNameLabel: c.parentName || '-'
        }))
    );
    let totalCount: number = $state(data.totalCount || 0);
    let skip: number = $state(data.skip || 0);
    let take: number = $state(data.take || 10);
    let searchString: string = $state('');

    // Mobile-specific pagination (2 cards per page)
    const MOBILE_PAGE_SIZE = 2;
    let mobileClientPage: number = $state(1);

    const mobileClients = $derived(
        clientList.slice((mobileClientPage - 1) * MOBILE_PAGE_SIZE, mobileClientPage * MOBILE_PAGE_SIZE)
    );
    const mobileClientTotalPages = $derived(
        Math.ceil(clientList.length / MOBILE_PAGE_SIZE) || 1
    );

    // Alphabet navigation
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    let selectedLetter: string | null = $state(null);

    let headers: TableHeaderModel[] = $state([
        { name: 'Name', key: 'name', isSortable: true, sortOrder: null, isLink: true, link: '/clients/', linkKey: 'id' },
        { name: 'Email', key: 'email', isSortable: true, sortOrder: null },
        { name: 'Phone', key: 'phoneNumber', isSortable: true, sortOrder: null },
        { name: 'Gender', key: 'gender', isSortable: false, sortOrder: null },
        { name: 'Nationality', key: 'nationality', isSortable: true, sortOrder: null },
        { name: 'Parent', key: 'parentNameLabel', isSortable: false, sortOrder: null },
        { name: 'Therapists', key: 'therapist', isSortable: true, sortOrder: null },
        { name: 'Consent Form Status', key: 'consentFormStatusLabel', isSortable: false, sortOrder: null },
        { name: 'Created Date', key: 'createdAt', isDate: true, isSortable: true, sortOrder: 'desc' },
    ]);

    let pagination: PaginationModel = $derived({
        page: Math.floor(skip / take) + 1,
        pageSize: take,
        totalItems: totalCount,
        totalPages: Math.ceil(totalCount / take) == 0 ? 1: Math.ceil(totalCount / take),
        onPageChange: async (page: number) => {
            skip = (page - 1) * take;
            await getData();
        },
    });

    // functions
    const getData = async () => {
        const model: GetClientListingRequestModel = {
            skip,
            take,
            orderBy: headers.find(h => h.sortOrder)?.key || 'createdAt',
            isOrderByDesc: headers.find(h => h.sortOrder)?.sortOrder === 'desc',
            searchString: searchString.trim() || undefined
        };

        const response = await fetch('/api/v1/clients', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(model)
        });

        if (!response.ok) {
            console.error('Failed to fetch clients:', response.statusText);
            return;
        } 

        const result = await response.json();
        clientList = (result.data || []).map((c: ClientModel) => ({
            ...c,
            consentFormStatusLabel: c.consentFormStatus === true
                ? "Signed"
                : c.consentFormStatus === false
                    ? "Not Signed"
                    : "",
            parentNameLabel: c.parentName || '-'
        }));
        totalCount = result.totalCount || 0;
        skip = result.skip || 0;
        take = result.take || 10;
    }

    const onSearch = async () => {
        selectedLetter = null; // Clear letter filter when searching
        skip = 0; // Reset to first page
        mobileClientPage = 1; // Reset mobile pagination
        await getData();
    };

    const onLetterSelect = async (letter: string | null) => {
        selectedLetter = letter;
        searchString = letter || ''; // Use letter as search prefix
        skip = 0; // Reset to first page
        mobileClientPage = 1; // Reset mobile pagination
        await getData();
    };

    const onSort = async (header: TableHeaderModel) => {
        for (const h of headers) {
            if (h.isSortable && h.key !== header.key) {
                h.sortOrder = null;
            }
        }

        const index = headers.findIndex(h => h.key === header.key);

        if (headers[index].sortOrder === null || headers[index].sortOrder === 'desc') {
            headers[index].sortOrder = 'asc';
        } else if (headers[index].sortOrder === 'asc') {
            headers[index].sortOrder = 'desc';
        }

        await getData();
    }

    // onMount
    onMount(() => {
        $activeMenu = 'Clients';
    })
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Clients</title>
</svelte:head>

<h1 class="mb-6">Clients</h1>

<!-- Desktop: Original simple toolbar -->
<div class="toolbar hidden md:flex flex-row justify-start items-center mb-4">
    <input bind:value={searchString} type="text" placeholder="Search by name" oninput={onSearch} />
</div>

<!-- Mobile: Enhanced toolbar with alphabet filter -->
<div class="toolbar flex md:hidden flex-col gap-3 mb-4">
    <!-- Search input row -->
    <div class="flex flex-col items-stretch gap-3">
        <input
            bind:value={searchString}
            type="text"
            placeholder="Search by name, email, or phone"
            oninput={onSearch}
            class="w-full"
        />
        {#if selectedLetter}
            <button class="py-1.5 px-3 rounded-md text-[13px] font-medium cursor-pointer bg-secondary text-white transition-all hover:bg-secondary-dark" onclick={() => onLetterSelect(null)}>
                Clear Filter
            </button>
        {/if}
    </div>

    <!-- Alphabet quick navigation -->
    <div class="flex flex-wrap gap-1 py-2">
        {#each alphabet as letter}
            <button
                class="w-7 h-7 flex items-center justify-center rounded-md text-xs font-semibold cursor-pointer transition-all bg-tertiary text-primary border border-transparent hover:bg-primary-lighter hover:text-white {selectedLetter === letter ? 'bg-primary! text-white! border-primary-dark!' : ''}"
                onclick={() => onLetterSelect(letter)}
                aria-label="Filter by letter {letter}"
            >
                {letter}
            </button>
        {/each}
    </div>

    <!-- Results summary -->
    <p class="text-sm text-primary-lighter">
        {#if selectedLetter}
            Showing clients starting with "{selectedLetter}" ({totalCount} found)
        {:else if searchString}
            Showing results for "{searchString}" ({totalCount} found)
        {:else}
            Showing all clients ({totalCount} total)
        {/if}
    </p>
</div>

<!-- Desktop: Table -->
<div class="hidden md:block">
    <Table {headers} data={clientList} onSort={onSort} {pagination}></Table>
</div>

<!-- Mobile: Cards (2 per page) -->
<div class="md:hidden">
    <div class="space-y-3">
        {#each mobileClients as client}
            <a href="/clients/{client.id}" class="block bg-white rounded-xl p-4 border border-primary shadow-sm hover:shadow-md transition-shadow">
                <div class="flex justify-between items-start mb-2">
                    <div class="font-bold text-primary text-lg">{client.name}</div>
                    <span class="text-xs px-2 py-1 rounded-full {client.consentFormStatus === true ? 'bg-green-500' : client.consentFormStatus === false ? 'bg-red-500' : 'bg-gray-400'} text-white">
                        {client.consentFormStatusLabel || 'N/A'}
                    </span>
                </div>
                <div class="text-sm text-primary-light space-y-1">
                    <p><span class="font-medium">Email:</span> {client.email}</p>
                    <p><span class="font-medium">Phone:</span> {client.phoneNumber}</p>
                    <p><span class="font-medium">Gender:</span> {client.gender || '-'}</p>
                    <p><span class="font-medium">Therapist:</span> {client.therapist || '-'}</p>
                    <p><span class="font-medium">Joined:</span> {new Date(client.createdAt).toLocaleDateString()}</p>
                </div>
            </a>
        {/each}
    </div>
    {#if clientList.length === 0}
        <div class="text-center py-8 text-primary-lighter">No clients found.</div>
    {/if}
    <!-- Mobile Pagination -->
    <div class="flex justify-center items-center gap-4 mt-4">
        <button
            class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
            onclick={() => mobileClientPage = Math.max(1, mobileClientPage - 1)}
            disabled={mobileClientPage === 1}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
        </button>
        <span class="text-sm text-primary">Page {mobileClientPage} of {mobileClientTotalPages}</span>
        <button
            class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
            onclick={() => mobileClientPage = Math.min(mobileClientTotalPages, mobileClientPage + 1)}
            disabled={mobileClientPage === mobileClientTotalPages}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
        </button>
    </div>
</div>
