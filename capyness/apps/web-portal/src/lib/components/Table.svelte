<script lang="ts">
	import type { PaginationModel, TableActionModel, TableHeaderModel } from "$lib/server/models/general-model";

    interface Props {
        color: 'one' | 'two';
        headers: TableHeaderModel[];
        data: any[]; 
        id?: string;
        dynamicActions?: (row: any) => TableActionModel[];
        pagination?: PaginationModel | null;
        onSort: (header: TableHeaderModel) => void;
    }

    const {
        color = 'one',
        headers,
        data = [],
        pagination = null,
        dynamicActions,
        onSort
    }: Props = $props();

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
    .table-container {
        width: 100%;
        overflow-x: auto;
        padding: 24px;
        border-radius: 24px;
        color: white;
    }

    .color-one {
        background-color: var(--color-primary);
    }

    .color-two {
        background-color: var(--color-primary-darker);
    }

    .color-one:disabled,
    .color-two:disabled {
        background-color: var(--color-focus);
    }

    .button-color-one { 
        background-color: var(--color-tertiary);
        color: var(--color-primary);
    }

    .button-color-two {
        background-color: var(--color-secondary-darker);
        color: white;
    }

    table {
        width: 100%;
    }

    th, td {
        padding-block: 8px;
        padding-inline: 16px;
        text-wrap: nowrap;
        text-align: left;
        
    }

    th {
        border-inline: solid 1px white;
    }

    td {
        border: solid 1px white;
    }

    tr:last-of-type td {
        border-bottom: none;
    }

    tr th:first-of-type,
    tr td:first-of-type {
        border-left: none;
    }

    tr th:last-of-type,
    tr td:last-of-type {
        border-right: none;
    }

    .table-btn {
        cursor: pointer;
        border: solid 1px var(--color-primary);
        padding: 0px 24px;
        border-radius: 99999px;
    }
</style>

<div class="table-container" class:color-one={color === 'one'} class:color-two={color === 'two'}>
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
                        {:else}
                            <td>{formatData(row, header)}</td>
                        {/if}                        
                    {/each}
                    {#if dynamicActions}
                        <td>
                            <div class="flex flex-row gap-4 justify-start items-center">
                                {#each dynamicActions(row) as action} 
                                    <button class="table-btn" class:button-color-one={action.color === 'one'} class:button-color-two={action.color === 'two'} onclick={() => action.action(row)}>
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
{#if pagination}
    <div class="flex flex-row justify-end items-center gap-4 mt-4">
        <button class="cursor-pointer rounded-full p-1 disabled:cursor-default" class:color-one={color === 'one'} class:color-two={color === 'two'} onclick="{() => pagination.onPageChange(pagination.page - 1)}" disabled="{pagination.page === 1}" aria-label="Previous Page">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="white" viewBox="0 0 256 256"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
        </button>
        <div>
            Page {pagination.page} of {pagination.totalPages}
        </div>
        <button class="cursor-pointer rounded-full p-1 disabled:cursor-default" class:color-one={color === 'one'} class:color-two={color === 'two'} onclick="{() => pagination.onPageChange(pagination.page + 1)}" disabled="{pagination.page === pagination.totalPages}" aria-label="Next Page">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="white" viewBox="0 0 256 256"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
        </button>
    </div>
{/if}