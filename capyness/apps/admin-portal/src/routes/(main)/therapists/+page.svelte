<script lang="ts">
	import Table from '$lib/components/Table.svelte';
	import type {
		PaginationModel,
		TableHeaderModel
	} from '$lib/server/models/general-model';
	import type { GetTherapistListingRequestModel } from '$lib/server/models/therapist-model';
	import Button from '$lib/components/Button.svelte';

	// imports
	import { activeMenu, alertMessage } from '$lib/store';
	import type { TherapistModel } from '@db/models/therapist-model.js';
	import { onMount } from 'svelte';
	import { enhance } from '$app/forms';
	import { onEnhance } from '$lib/utils.js';

	// variables
	let { data, form } = $props();

	let therapistList: TherapistModel[] = $state(data.therapists || []);
	let totalCount: number = $state(data.totalCount || 0);
	let skip: number = $state(data.skip || 0);
	let take: number = $state(data.take || 10);
	let searchString: string = $state('');

	// Mobile-specific pagination (2 cards per page)
	const MOBILE_PAGE_SIZE = 2;
	let mobileTherapistPage: number = $state(1);

	const mobileTherapists = $derived(
		therapistList.slice((mobileTherapistPage - 1) * MOBILE_PAGE_SIZE, mobileTherapistPage * MOBILE_PAGE_SIZE)
	);
	const mobileTherapistTotalPages = $derived(
		Math.ceil(therapistList.length / MOBILE_PAGE_SIZE) || 1
	);

	let createModal: HTMLDialogElement | null = $state(null);
    let imageUpload: HTMLInputElement | null = $state(null);
    let preview: HTMLImageElement | null = $state(null);

	let headers: TableHeaderModel[] = $state([
		{ name: 'Name', key: 'name', isSortable: true, sortOrder: null, isLink: true, link: '/therapists/', linkKey: 'id' },
		{ name: 'Email', key: 'email', isSortable: true, sortOrder: null },
		{ name: 'Phone', key: 'phoneNumber', isSortable: true, sortOrder: null },
		{ name: 'Join Date', key: 'joinDate', isDate: true, isSortable: true, sortOrder: 'desc' }
	]);

	let pagination: PaginationModel = $derived({
		page: Math.floor(skip / take) + 1,
		pageSize: take,
		totalItems: totalCount,
		totalPages: Math.ceil(totalCount / take) == 0 ? 1 : Math.ceil(totalCount / take),
		onPageChange: async (page: number) => {
			skip = (page - 1) * take;
			await getData();
		}
	});

	// functions

	const getData = async () => {
		const model: GetTherapistListingRequestModel = {
			skip,
			take,
			orderBy: headers.find((h) => h.sortOrder)?.key || 'joinDate',
			isOrderByDesc: headers.find((h) => h.sortOrder)?.sortOrder === 'desc',
			searchString: searchString.trim() || undefined
		};

		const response = await fetch('/api/v1/therapists', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json'
			},
			body: JSON.stringify(model)
		});

		if (!response.ok) {
			console.error('Failed to fetch therapists:', response.statusText);
			return;
		}

		const result = await response.json();
		therapistList = result.data || [];
		totalCount = result.totalCount || 0;
		skip = result.skip || 0;
		take = result.take || 10;
	};

	const onSearch = async () => {
		await getData();
	};

	const onSort = async (header: TableHeaderModel) => {
		for (const h of headers) {
			if (h.isSortable && h.key !== header.key) {
				h.sortOrder = null;
			}
		}

		const index = headers.findIndex((h) => h.key === header.key);

		if (headers[index].sortOrder === null || headers[index].sortOrder === 'desc') {
			headers[index].sortOrder = 'asc';
		} else if (headers[index].sortOrder === 'asc') {
			headers[index].sortOrder = 'desc';
		}

		await getData();
	};

	const openAddTherapistModal = () => {
		createModal?.showModal();
	};

    const previewImage = (event: any) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                preview!.src = e.target!.result as string;
            };
            reader.readAsDataURL(file);
        } else {
            preview!.src = '';
        }

        preview!.classList.add('h-24', 'w-24', 'rounded-full');
    }

	// onMount
	onMount(() => {
		$activeMenu = 'Therapists';
	});
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Therapists</title>
</svelte:head>

<h1 class="mb-6">Therapists</h1>

<!-- Desktop: Original toolbar -->
<div class="toolbar mb-4 hidden md:flex flex-row items-center justify-between">
	<div class="w-1/2">
		<input bind:value={searchString} type="text" placeholder="Search by name" oninput={onSearch} />
	</div>
	<Button
		label="Add Therapist"
		size="small"
		isMinWidth={false}
		padding="small"
		onClick={openAddTherapistModal}
	></Button>
</div>

<!-- Mobile: Responsive toolbar -->
<div class="toolbar mb-4 flex md:hidden flex-col items-stretch gap-3">
	<input bind:value={searchString} type="text" placeholder="Search by name" oninput={onSearch} class="w-full" />
	<Button
		label="Add Therapist"
		size="small"
		isMinWidth={false}
		padding="small"
		isFullWidth={true}
		onClick={openAddTherapistModal}
	></Button>
</div>

<!-- Desktop: Table -->
<div class="hidden md:block">
	<Table {headers} data={therapistList} {onSort} {pagination}></Table>
</div>

<!-- Mobile: Cards (2 per page) -->
<div class="md:hidden">
	<div class="space-y-3">
		{#each mobileTherapists as therapist}
			<a href="/therapists/{therapist.id}" class="block bg-white rounded-xl p-4 border border-primary shadow-sm hover:shadow-md transition-shadow">
				<div class="font-bold text-primary text-lg mb-2">{therapist.name}</div>
				<div class="text-sm text-primary-light space-y-1">
					<p><span class="font-medium">Email:</span> {therapist.email}</p>
					<p><span class="font-medium">Phone:</span> {therapist.phoneNumber}</p>
					<p><span class="font-medium">Joined:</span> {new Date(therapist.joinDate).toLocaleDateString()}</p>
				</div>
			</a>
		{/each}
	</div>
	{#if therapistList.length === 0}
		<div class="text-center py-8 text-primary-lighter">No therapists found.</div>
	{/if}
	<!-- Mobile Pagination -->
	<div class="flex justify-center items-center gap-4 mt-4">
		<button
			class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
			onclick={() => mobileTherapistPage = Math.max(1, mobileTherapistPage - 1)}
			disabled={mobileTherapistPage === 1}
		>
			<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
		</button>
		<span class="text-sm text-primary">Page {mobileTherapistPage} of {mobileTherapistTotalPages}</span>
		<button
			class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
			onclick={() => mobileTherapistPage = Math.min(mobileTherapistTotalPages, mobileTherapistPage + 1)}
			disabled={mobileTherapistPage === mobileTherapistTotalPages}
		>
			<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
		</button>
	</div>
</div>

<dialog bind:this={createModal} class="modal">
	<div class="modal-box rounded-xl bg-white max-h-[80vh] w-full max-w-md mx-4 overflow-y-auto md:max-h-[720px] md:w-auto md:max-w-none md:mx-0 md:overflow-visible">
		<h2 class="mb-6">Add Therapist</h2>
		<form method="POST" action="?/add" enctype="multipart/form-data" use:enhance={onEnhance}>
			<div class="mb-4 flex flex-col gap-3">
                <img bind:this={preview} src="" alt="" />
                <div class="flex flex-col gap-1">
					<label for="image">Profile Picture:</label>
					<input bind:this={imageUpload} id="image" name="image" class="hidden" type="file" accept="image/*" onchange={previewImage} />
                    <Button
                        label="Upload Photo"
                        type="button"
                        size="small"
                        padding="small"
                        isMinWidth={false}
                        onClick={() => {
                            imageUpload?.click();
                        }}
                    ></Button>
				</div>
				<div class="flex flex-col gap-1">
					<label for="name">Name:</label>
					<input id="name" name="name" class="h-full min-h-14" type="text" />
				</div>
				<div class="flex flex-col gap-1">
					<label for="email">Email:</label>
					<input id="email" name="email" class="h-full min-h-14" type="email" />
				</div>
				<div class="flex flex-col gap-1">
					<label for="password">Password:</label>
					<input id="password" name="password" class="h-full min-h-14" type="password" />
				</div>
				<div class="flex flex-col gap-1">
					<label for="phoneNumber">Phone:</label>
					<input id="phoneNumber" name="phoneNumber" class="h-full min-h-14" type="tel" />
				</div>
				<div class="flex flex-col gap-1">
					<label for="professionalQualifications">Professional Qualifications:</label>
					<input id="professionalQualifications" name="professionalQualifications" class="h-full min-h-14" type="text" />
				</div>
				<div class="flex flex-col gap-1">
					<label for="professionalAffiliation">Professional Affiliation:</label>
					<input id="professionalAffiliation" name="professionalAffiliation" class="h-full min-h-14" type="text" />
				</div>
				<div class="flex flex-col gap-1">
					<label for="languages">Languages:</label>
					<input id="languages" name="languages" class="h-full min-h-14" type="text" />
				</div>
				<div class="flex flex-col gap-1">
					<label for="introduction1">Introduction 1:</label>
					<textarea id="introduction1" name="introduction1" class="h-full min-h-26 resize-none"
					></textarea>
				</div>
				<div class="flex flex-col gap-1">
					<label for="introduction2">Introduction 2:</label>
					<textarea id="introduction2" name="introduction2" class="h-full min-h-26 resize-none"></textarea>
				</div>
				<div class="flex flex-col gap-1">
					<label for="introduction3">Introduction 3:</label>
					<textarea id="introduction3" name="introduction3" class="h-full min-h-26 resize-none"></textarea>
				</div>
			</div>
			<div class="flex justify-center">
				<Button label="Add" type="submit" size="small" padding="small" isMinWidth={false}></Button>
			</div>
		</form>
	</div>
	<form method="dialog" class="modal-backdrop">
		<button>close</button>
	</form>
</dialog>
