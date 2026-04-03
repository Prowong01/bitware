<script lang="ts">
	import { enhance } from '$app/forms';

	// imports
	import { goto } from '$app/navigation';
	import Button from '$lib/components/Button.svelte';
	import { alertMessage } from '$lib/store.js';
	import { onEnhance } from '$lib/utils.js';
	import { LeavePeriod, LeaveType } from '@db/models/enum.js';

	// variables
	let { data, form } = $props();
	let therapist = $state(data.therapist);
	// Removed dateList - using calendar input instead

	// Calendar colour options (Google Calendar style)
	const calendarColors = [
		{ value: '#7986CB', name: 'Lavender' },
		{ value: '#33B679', name: 'Sage' },
		{ value: '#8E24AA', name: 'Grape' },
		{ value: '#E67C73', name: 'Flamingo' },
		{ value: '#F6BF26', name: 'Banana' },
		{ value: '#F4511E', name: 'Tangerine' },
		{ value: '#039BE5', name: 'Peacock' },
		{ value: '#616161', name: 'Graphite' },
		{ value: '#3F51B5', name: 'Blueberry' },
		{ value: '#0B8043', name: 'Basil' }
	];

    let imageUpload: HTMLInputElement | null = $state(null);
    let confirmDialog: HTMLDialogElement | null = $state(null);
    let blockDialog: HTMLDialogElement | null = $state(null);

    // functions
    const previewImage = (event: any) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                therapist.imageURL = e.target!.result as string;
            };
            reader.readAsDataURL(file);
        } else {
            therapist.imageURL = null;
        }
    }

    const openConfirmDialog = () => {
        confirmDialog?.showModal()
    }

    const deleteUser = async () => {
        const response = await fetch('/api/v1/therapists/' + therapist.id, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            console.error('Failed to delete therapist:', response.statusText);
            return;
        }

        goto('/therapists');
    }
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Therapist Details</title>
</svelte:head>

<form method="POST" action="?/update" enctype="multipart/form-data" use:enhance={onEnhance}>
	<!-- Header with back button and actions -->
	<div class="mb-4 md:mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
		<div class="flex items-center justify-start gap-2">
			<button
				type="button"
				class="cursor-pointer"
				onclick={() => goto('/therapists')}
				aria-label="Back Button"
			>
				<svg
					xmlns="http://www.w3.org/2000/svg"
					width="32"
					height="32"
					fill="#897157"
					viewBox="0 0 256 256"
					><path
						d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM149.66,93.66,115.31,128l34.35,34.34a8,8,0,0,1-11.32,11.32l-40-40a8,8,0,0,1,0-11.32l40-40a8,8,0,0,1,11.32,11.32Z"
					></path></svg
				>
			</button>
			<h1>Therapist Details</h1>
		</div>
		<div class="flex items-center gap-2 w-full md:w-auto">
			<Button label="Save" type="submit" size="small" padding="small" isMinWidth={false} isFullWidth={true}></Button>
			<Button label="Delete" type="button" size="small" padding="small" isMinWidth={false} isFullWidth={true} onClick={openConfirmDialog}></Button>
		</div>
	</div>
	<!-- Photo upload and block dates -->
	<div class="mb-4 md:mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
		<div class="flex flex-col md:flex-row items-start md:items-center gap-3">
			{#if therapist.imageURL}
				<img src={therapist.imageURL} alt="Therapist Photo" class="h-20 w-20 md:h-24 md:w-24 rounded-full" />
			{/if}
            <input
                bind:this={imageUpload}
                id="image"
                name="image"
                class="hidden"
                type="file"
                accept="image/*"
                onchange={previewImage}
            />
			<Button
                label="Upload Photo"
                type="button"
                size="small"
                padding="small"
                isMinWidth={false}
                onClick={() => imageUpload?.click() }
			></Button>
		</div>
		<div class="w-full md:w-auto">
			<Button label="Block Out Dates" type="button" size="small" padding="small" isMinWidth={false} isFullWidth={true} onClick={() => blockDialog?.showModal()}
			></Button>
		</div>
	</div>
	<!-- Form fields grid - responsive -->
	<div class="grid grid-cols-1 md:grid-cols-2 gap-4">
		<input type="hidden" name="id" value={therapist.id} />
		<div class="flex flex-col gap-1">
			<label for="name">Name:</label>
			<input
				id="name"
				name="name"
				class="h-full min-h-14"
				type="text"
				bind:value={therapist.name}
			/>
		</div>
		<div class="flex flex-col gap-1">
			<label for="email">Email:</label>
			<input
				id="email"
				name="email"
				class="h-full min-h-14"
				type="email"
				bind:value={therapist.email}
			/>
		</div>
		<div class="flex flex-col gap-1">
			<label for="phoneNumber">Phone:</label>
			<input
				id="phoneNumber"
				name="phoneNumber"
				class="h-full min-h-14"
				type="tel"
				bind:value={therapist.phoneNumber}
			/>
		</div>
		<div class="flex flex-col gap-1">
			<label for="professionalQualifications">Professional Qualifications:</label>
			<input
				id="professionalQualifications"
				name="professionalQualifications"
				class="h-full min-h-14"
				type="text"
				bind:value={therapist.professionalQualifications}
			/>
		</div>
		<div class="flex flex-col gap-1">
			<label for="professionalAffiliation">Professional Affiliation:</label>
			<input
				id="professionalAffiliation"
				name="professionalAffiliation"
				class="h-full min-h-14"
				type="text"
				bind:value={therapist.professionalAffiliation}
			/>
		</div>
		<div class="flex flex-col gap-1">
			<label for="languages">Languages:</label>
			<input
				id="languages"
				name="languages"
				class="h-full min-h-14"
				type="text"
				bind:value={therapist.languages}
			/>
		</div>
		<div class="flex flex-col gap-1">
			<label>Calendar Colour:</label>
			<input type="hidden" name="calendarColor" bind:value={therapist.calendarColor} />
			<div class="flex flex-wrap gap-2 p-2 bg-tertiary rounded-lg">
				{#each calendarColors as color}
					<button
						type="button"
						class="w-8 h-8 rounded-full cursor-pointer transition-transform hover:scale-110 {therapist.calendarColor === color.value ? 'ring-2 ring-offset-2 ring-primary' : ''}"
						style="background-color: {color.value}"
						title={color.name}
						onclick={() => therapist.calendarColor = color.value}
					></button>
				{/each}
			</div>
		</div>
		<div class="flex flex-col gap-1 md:col-span-2">
			<label for="introduction1">Introduction 1:</label>
			<textarea
				id="introduction1"
				name="introduction1"
				class="min-h-24 resize-none"
				bind:value={therapist.introduction1}
			></textarea>
		</div>
		<div class="flex flex-col gap-1 md:col-span-2">
			<label for="introduction2">Introduction 2:</label>
			<textarea
				id="introduction2"
				name="introduction2"
				class="min-h-24 resize-none"
				bind:value={therapist.introduction2}
			></textarea>
		</div>
		<div class="flex flex-col gap-1 md:col-span-2">
			<label for="introduction3">Introduction 3:</label>
			<textarea
				id="introduction3"
				name="introduction3"
				class="min-h-24 resize-none"
				bind:value={therapist.introduction3}
			></textarea>
		</div>
	</div>
</form>

<dialog bind:this={confirmDialog} class="modal">
	<div class="modal-box rounded-xl bg-white w-full max-w-md mx-4 md:mx-auto max-h-[80vh] overflow-y-auto">
		<h2 class="text-center">Confirm Delete Therapist</h2>
		<h2 class="mb-6 text-center">{therapist.name}?</h2>
		<div class="flex items-center justify-center gap-4">
            <Button
                label="Yes"
                isMinWidth={false}
                type="button"
                size="small"
                padding="small"
                onClick={deleteUser}
            ></Button>
			<Button
                label="No"
                isMinWidth={false}
                type="button"
                size="small"
                padding="small"
                onClick={() => confirmDialog?.close() }
            ></Button>
        </div>
	</div>
	<form method="dialog" class="modal-backdrop">
		<button>close</button>
	</form>
</dialog>

<dialog bind:this={blockDialog} class="modal">
	<div class="modal-box rounded-xl bg-white w-full max-w-md mx-4 md:mx-auto max-h-[80vh] overflow-y-auto">
		<h2 class="mb-6">Add Block Date</h2>
		<form method="POST" action="?/block" use:enhance={onEnhance}>
			<input type="hidden" id="id" name="id" bind:value={therapist.id}>
			<div class="mb-4 flex flex-col gap-3">
				<div class="flex flex-col gap-1">
					<label for="date">Date:</label>
					<input type="date" name="date" id="date" required />
				</div>
				<div class="flex flex-col gap-1">
					<label for="leaveType">Leave Type:</label>
					<select name="leaveType" id="leaveType">
						<option value={LeaveType.AnnualLeave}>AL</option>
						<option value={LeaveType.EmergencyLeave}>EL</option>
						<option value={LeaveType.MedicalLeave}>ML</option>
						<option value={LeaveType.Others}>Others</option>
					</select>
				</div>
				<div class="flex flex-col gap-1">
					<label for="leavePeriod">Leave Period:</label>
					<select name="leavePeriod" id="leavePeriod">
						<option value={LeavePeriod.AM}>AM (10am - 2pm)</option>
						<option value={LeavePeriod.PM}>PM (3pm - 7pm)</option>
						<option value={LeavePeriod.FullDay}>Full Day (10am - 7pm)</option>
					</select>
				</div>
				<div class="flex flex-col gap-1">
					<label for="reason">Reason:</label>
					<textarea id="reason" name="reason" class="h-full min-h-26 resize-none"></textarea>
				</div>
			</div>
			<div class="flex justify-center">
				<Button
					label="Block"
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