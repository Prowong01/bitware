<script lang="ts">
    // imports
    import { activeMenu, alertMessage } from "$lib/store";
	import { onMount } from "svelte";
    import Button from "$lib/components/Button.svelte";
	import { enhance } from "$app/forms";
	import { onEnhance } from "$lib/utils.js";

    // variables
    let { data, form } = $props();
    const therapist = $state(data.therapist);
    let imageUpload: HTMLInputElement | null = $state(null);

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
    
    // onMount
    onMount(() => {
        $activeMenu = 'Profile';
    })
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Profile</title>
</svelte:head>

<form method="POST" action="?/update" enctype="multipart/form-data" use:enhance={onEnhance}>
	<div class="mb-4 md:mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <h1>Profile</h1>
		<div class="flex items-center justify-end gap-2 w-full md:w-auto">
			<Button label="Save" type="submit" size="small" padding="small" isMinWidth={false} isFullWidth={true}></Button>
		</div>
	</div>
	<div class="mb-6 flex flex-col md:flex-row items-center justify-start gap-4">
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