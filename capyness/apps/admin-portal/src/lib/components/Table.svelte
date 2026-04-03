<script lang="ts">
	import type { PaginationModel, TableActionModel, TableHeaderModel } from "$lib/server/models/general-model";
    import { breakpoint } from "$lib/store";

    interface Props {
        headers: TableHeaderModel[];
        data: any[];
        id?: string;
        dynamicActions?: (row: any) => TableActionModel[];
        pagination?: PaginationModel | null;
        onSort: (header: TableHeaderModel) => void;
    }

    const {
        headers,
        data = [],
        pagination = null,
        dynamicActions,
        onSort
    }: Props = $props();

    // Mobile detection
    let isMobile = $derived($breakpoint === 'sm');

    const formatData = (row: any, header: TableHeaderModel) => {
        if (header.isCurrency) {
            const value = row[header.key];
            if (typeof value === 'number') {
                return new Intl.NumberFormat('en-MY', {
                    style: 'currency',
                    currency: 'MYR'
                }).format(value);
            }
            return value; // Return as is if not a number
        }

        if (header.isDate) {
            const date = new Date(row[header.key]);
            return new Intl.DateTimeFormat('en-MY', {
                timeZone: 'Asia/Kuala_Lumpur',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit'
            }).format(date);
        } 

        if (header.isTime) {
            const date = new Date(row[header.key]);
            return new Intl.DateTimeFormat('en-MY', {
                timeZone: 'Asia/Kuala_Lumpur',
                hour: '2-digit',
                minute: '2-digit'
            }).format(date);
        }

        if (header.isDateTime) {
            const date = new Date(row[header.key]);
            return new Intl.DateTimeFormat('en-MY', {
                timeZone: 'Asia/Kuala_Lumpur',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            }).format(date);
        }

        return row[header.key] ?? '-';
    }
</script>

<style>
    table {
        width: 100%;
    }

    thead {
        border-bottom: 1px solid var(--color-primary);
    }

    th, td {
        padding-block: 8px;
        padding-inline: 16px;
        text-wrap: nowrap;
        text-align: left;
    }
</style>

<!-- Desktop Table View -->
<div class="hidden md:block w-full overflow-x-auto bg-tertiary p-6 rounded-xl outline-2 outline-primary">
    <table>
        <thead>
            <tr>
                {#each headers as header}
                    <th class="cursor-pointer" onclick="{() => onSort(header)}">
                        <div class="flex flex-row justify-start items-center gap-2">
                            {header.name}
                            {#if header.isSortable && header.sortOrder}
                                {#if header.sortOrder === 'asc'}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#897157" viewBox="0 0 256 256"><path d="M213.66,165.66a8,8,0,0,1-11.32,0L128,91.31,53.66,165.66a8,8,0,0,1-11.32-11.32l80-80a8,8,0,0,1,11.32,0l80,80A8,8,0,0,1,213.66,165.66Z"></path></svg>
                                {:else}
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#897157" viewBox="0 0 256 256"><path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z"></path></svg>
                                {/if}
                            {/if}
                        </div>
                    </th>
                {/each}
                {#if dynamicActions}
                    <th>Actions</th>
                 {/if}
            </tr>
        </thead>
        <tbody>
            {#each data as row}
                <tr>
                    {#each headers as header}
                        {#if header.isLink && header.link && header.linkKey}
                            <td>
                                <a class="underline" href={header.link + row[header.linkKey]}>{formatData(row, header)}</a>
                            </td>
                        {:else if row[header.key] && typeof row[header.key] === 'string' && (row[header.key].startsWith('http://') || row[header.key].startsWith('https://'))}
                            <td>
                                <a class="underline" href={row[header.key]}>{formatData(row, header)}</a>
                            </td>
                        {:else}
                            <td>{formatData(row, header)}</td>
                        {/if}
                    {/each}
                    {#if dynamicActions}
                        <td>
                            <div class="flex flex-row gap-4 justify-start items-center">
                                {#each dynamicActions(row) as action}
                                    <button class="cursor-pointer border border-primary py-1.5 px-3 rounded-xl" onclick={() => action.action(row)}>
                                        {action.name}
                                    </button>
                                {/each}
                            </div>
                        </td>
                    {/if}
                </tr>
            {/each}
        </tbody>
    </table>
</div>

<!-- Mobile Card View -->
<div class="flex flex-col gap-3 md:hidden">
    {#if data.length === 0}
        <div class="text-center py-8 px-4 text-primary-darker text-sm">No data available</div>
    {:else}
        {#each data as row}
            <div class="bg-tertiary border-2 border-primary rounded-xl p-4">
                <div class="flex flex-col gap-2">
                    {#each headers as header}
                        <div class="flex justify-between items-start gap-2">
                            <span class="font-semibold text-[13px] text-primary-dark shrink-0 min-w-[100px]">{header.name}</span>
                            <span class="text-right text-sm wrap-break-word">
                                {#if header.isLink && header.link && header.linkKey}
                                    <a class="underline" href={header.link + row[header.linkKey]}>{formatData(row, header)}</a>
                                {:else if row[header.key] && typeof row[header.key] === 'string' && (row[header.key].startsWith('http://') || row[header.key].startsWith('https://'))}
                                    <a class="underline" href={row[header.key]}>{formatData(row, header)}</a>
                                {:else}
                                    {formatData(row, header)}
                                {/if}
                            </span>
                        </div>
                    {/each}
                </div>
                {#if dynamicActions && dynamicActions(row).length > 0}
                    <div class="flex flex-wrap gap-2 mt-3 pt-3 border-t border-primary-lighter">
                        {#each dynamicActions(row) as action}
                            <button class="flex-1 min-w-[calc(50%-4px)] cursor-pointer border-2 border-primary py-2.5 px-3 rounded-lg bg-transparent text-sm font-medium text-primary text-center transition-colors hover:bg-primary hover:text-white" onclick={() => action.action(row)}>
                                {action.name}
                            </button>
                        {/each}
                    </div>
                {/if}
            </div>
        {/each}
    {/if}
</div>
{#if pagination}
    <div class="flex flex-row justify-end items-center gap-4 mt-4">
        <button class="cursor-pointer border-2 rounded-md bg-tertiary p-1 disabled:cursor-default disabled:bg-gray-300" onclick="{() => pagination.onPageChange(pagination.page - 1)}" disabled="{pagination.page === 1}" aria-label="Previous Page">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#897157" viewBox="0 0 256 256"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
        </button>
        <div>
            Page {pagination.page} of {pagination.totalPages}
        </div>
        <button class="cursor-pointer border-2 rounded-md bg-tertiary p-1 disabled:cursor-default disabled:bg-gray-300" onclick="{() => pagination.onPageChange(pagination.page + 1)}" disabled="{pagination.page === pagination.totalPages}" aria-label="Next Page">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#897157" viewBox="0 0 256 256"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
        </button>
    </div>
{/if}