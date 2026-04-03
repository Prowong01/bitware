<script lang="ts">
    // imports
	import Table from "$lib/components/Table.svelte";
	import type { PaginationModel, TableHeaderModel } from "$lib/server/models/general-model";
    import { activeMenu } from "$lib/store";
	import { onMount } from "svelte";
	import type { PaymentModel } from "@db/models/payment-model.js";
	import type { BaseListingRequestModel } from "$lib/server/models/base-model";

    // variables
    let { data } = $props();
    let paymentList: PaymentModel[] = $state(data.payments || []);
    let totalCount: number = $state(data.totalCount || 0);
    let skip: number = $state(data.skip || 0);
    let take: number = $state(data.take || 10);

    // Mobile-specific pagination (2 cards per page)
    const MOBILE_PAGE_SIZE = 2;
    let mobilePaymentPage: number = $state(1);

    const mobilePayments = $derived(
        paymentList.slice((mobilePaymentPage - 1) * MOBILE_PAGE_SIZE, mobilePaymentPage * MOBILE_PAGE_SIZE)
    );
    const mobilePaymentTotalPages = $derived(
        Math.ceil(paymentList.length / MOBILE_PAGE_SIZE) || 1
    );

    let headers: TableHeaderModel[] = $state([
        { name: 'Client', key: 'client', isSortable: true, sortOrder: null },
        { name: 'Package', key: 'package', isSortable: true, sortOrder: null },
        { name: 'Session Type', key: 'sessionTypeName', isSortable: true, sortOrder: null },
        { name: 'Amount (RM)', key: 'amount', isCurrency: true, isSortable: true, sortOrder: null },
        { name: 'Payment Method', key: 'paymentMethod', isSortable: true, sortOrder: null },
        { name: 'Status', key: 'status', isSortable: true, sortOrder: null },
        { name: 'Invoice URL', key: 'invoiceUrl', isSortable: false, sortOrder: null },
        { name: 'Date', key: 'createdAt', isDate: true, isSortable: true, sortOrder: 'desc' },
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
        const model: BaseListingRequestModel = {
            skip,
            take,
            orderBy: headers.find(h => h.sortOrder)?.key || 'createdAt',
            isOrderByDesc: headers.find(h => h.sortOrder)?.sortOrder === 'desc',
        };

        const response = await fetch('/api/v1/payments', {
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
        paymentList = result.data || [];
        totalCount = result.totalCount || 0;
        skip = result.skip || 0;
        take = result.take || 10;
    }
    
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
        $activeMenu = 'Payments';
    })
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Payments</title>
</svelte:head>
<h1 class="mb-6">Payments</h1>

<!-- Desktop: Table -->
<div class="hidden md:block">
    <Table {headers} data={paymentList} onSort={onSort} {pagination}></Table>
</div>

<!-- Mobile: Cards (2 per page) -->
<div class="md:hidden">
    <div class="space-y-3">
        {#each mobilePayments as payment}
            <div class="bg-white rounded-xl p-4 border border-primary shadow-sm">
                <div class="flex justify-between items-start mb-3">
                    <span class="font-bold text-primary">{payment.client}</span>
                    <span class="text-xs px-2 py-1 rounded-full {payment.status === 'Success' ? 'bg-green-500' : payment.status === 'Pending' ? 'bg-yellow-500' : 'bg-gray-400'} text-white">{payment.status}</span>
                </div>
                <div class="text-sm text-primary-light space-y-1">
                    <p><span class="font-medium">Package:</span> {payment.package}</p>
                    <p><span class="font-medium">Session Type:</span> {payment.sessionTypeName}</p>
                    <p><span class="font-medium">Amount:</span> RM {payment.amount}</p>
                    <p><span class="font-medium">Payment:</span> {payment.paymentMethod}</p>
                    <p><span class="font-medium">Date:</span> {new Date(payment.createdAt).toLocaleDateString()}</p>
                </div>
                {#if payment.invoiceUrl}
                    <div class="mt-3 pt-3 border-t border-primary-lighter">
                        <a href={payment.invoiceUrl} target="_blank" rel="noopener" class="text-xs px-3 py-1.5 rounded-full bg-primary-lighter text-white font-medium inline-block">View Invoice</a>
                    </div>
                {/if}
            </div>
        {/each}
    </div>
    {#if paymentList.length === 0}
        <div class="text-center py-8 text-primary-lighter">No payments found.</div>
    {/if}
    <!-- Mobile Pagination -->
    <div class="flex justify-center items-center gap-4 mt-4">
        <button
            class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
            onclick={() => mobilePaymentPage = Math.max(1, mobilePaymentPage - 1)}
            disabled={mobilePaymentPage === 1}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
        </button>
        <span class="text-sm text-primary">Page {mobilePaymentPage} of {mobilePaymentTotalPages}</span>
        <button
            class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
            onclick={() => mobilePaymentPage = Math.min(mobilePaymentTotalPages, mobilePaymentPage + 1)}
            disabled={mobilePaymentPage === mobilePaymentTotalPages}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
        </button>
    </div>
</div>