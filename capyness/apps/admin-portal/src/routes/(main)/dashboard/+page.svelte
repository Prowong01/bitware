<script lang="ts">
    // imports
    import { activeMenu, alertMessage } from "$lib/store";
	import { onMount } from "svelte";
    import Table from "$lib/components/Table.svelte";
	import type { DateDropdownModel, PaginationModel, TableActionModel, TableHeaderModel } from "$lib/server/models/general-model";
    import Button from "$lib/components/Button.svelte";
    import Tab from "$lib/components/Tab.svelte";
	import { BookingStatus, Role, SessionMode } from "@db/models/enum";
	import type { BookingModel, BookingSlotModel } from "@db/models/booking-model.js";
	import type { GetBookingListingRequestModel } from "$lib/server/models/booking-model.js";
	import type { TherapistDetailsModel, TherapistDropdownModel } from "@db/models/therapist-model.js";
	import type { SessionTypeDropdownModel } from "@db/models/sessionType-model.js";
	import type { ClientDropdownModel } from "@db/models/client-model.js";
	import { enhance } from "$app/forms";
	import { onEnhance } from "$lib/utils.js";

    // variables
    let { data, form } = $props();

    let therapist: TherapistDetailsModel | null = data.therapist;
    let therapistDropdownList: TherapistDropdownModel[] = $state(data.therapistDropdownList || []);
    let selectedTherapistId: string = $state('');
    let sessionTypeDropdownList: SessionTypeDropdownModel[] = data.sessionTypeDropdownList;
    let clientDropdownList: ClientDropdownModel[] = data.clientDropdownList;
    let modeDropdownList: any = $state([]);
    // Initialize with empty state - getData() will populate on mount
    let bookingList: BookingModel[] = $state([]);
    let totalCount: number = $state(0);
    let skip: number = $state(0);
    let take: number = $state(10);
    let status: 'Upcoming' | 'Today' = $state('Today');

    // Mobile-specific pagination (2 cards per page)
    const MOBILE_PAGE_SIZE = 2;
    let mobileBookingPage: number = $state(1);

    const mobileBookings = $derived(
        bookingList.slice((mobileBookingPage - 1) * MOBILE_PAGE_SIZE, mobileBookingPage * MOBILE_PAGE_SIZE)
    );
    const mobileBookingTotalPages = $derived(
        Math.ceil(bookingList.length / MOBILE_PAGE_SIZE) || 1
    );
    // Removed dateList - using calendar input instead
    let timeList: BookingSlotModel[] = $state(data.timeList || []);

    let selectedClientId: string | null = $state(null);
    let selectedClientName: string = $state('');
    let clientSearchQuery: string = $state('');
    let clientSearchResults: ClientDropdownModel[] = $state([]);
    let showClientSearchResults: boolean = $state(false);
    let clientSearchContainer: HTMLElement | null = $state(null);
    let clientSearchTimeout: ReturnType<typeof setTimeout> | null = $state(null);
    let selectedBookingId: string | null = $state(null);
    let addNotePopup: HTMLDialogElement | null = $state(null);
    let reschedulePopup: HTMLDialogElement | null = $state(null);

    let headers: TableHeaderModel[] = $state([
        { name: 'Client', key: 'clientName', isSortable: true, sortOrder: null, isLink: true, link: '/clients/', linkKey: 'clientId' },
        { name: 'Therapist', key: 'therapistName', isSortable: true, sortOrder: null },
        { name: 'Session Type', key: 'sessionTypeName', isSortable: true, sortOrder: null },
        { name: 'Mode', key: 'mode', isSortable: true, sortOrder: null },
        { name: 'Date', key: 'date', isDate: true, isSortable: true, sortOrder: null },
        { name: 'Start Time', key: 'startTime', isTime: true, isSortable: true, sortOrder: 'desc' },
        { name: 'End Time', key: 'endTime', isTime: true, isSortable: true, sortOrder: null },
        { name: 'Status', key: 'status', isSortable: true, sortOrder: null },
    ]);

    const cancelAction: TableActionModel = {
        name: 'Cancel',
        action: async (row: any) => {
            const ok = window.confirm(
                `Are you sure you want to cancel this therapy session? This action cannot be undone.`
            );
            if (!ok) return;

            try {
                const response = await fetch('/api/v1/bookings/' + row.id + '/cancel', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    const data = await response.json();
                    alertMessage.set(data.errorMessage || 'Failed to cancel booking');
                    return;
                }

                // Refresh the booking list after cancellation
                await getData();
             } catch (err) {
                alertMessage.set('Network error while cancelling booking');
            }
        }
    }

    const checkInAction: TableActionModel = {
        name: 'Check In',
        action: async (row: any) => {
            const response = await fetch('/api/v1/bookings/' + row.id + '/check-in', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const data = await response.json();
                alertMessage.set(data.errorMessage || 'Failed to check in booking');
                return;
            }

            // Refresh the booking list after checking in
            await getData();
        }
    }

    const rescheduleAction: TableActionModel = {
        name: 'Reschedule',
        action: (row: any) => {
            selectedBookingId = row.id;
            if (reschedulePopup) {
                reschedulePopup.showModal();
            }
        }
    }

    const completeAction: TableActionModel = {
        name: 'Complete',
        action: async (row: any) => {
            const response = await fetch('/api/v1/bookings/' + row.id + '/complete', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const data = await response.json();
                alertMessage.set(data.errorMessage || 'Failed to complete booking');
                return;
            }

            // Refresh the booking list after completing a booking
            await getData();
        }
    }

    const addNoteAction: TableActionModel = {
        name: 'Add Note',
        action: (row: any) => {
            selectedClientId = row.clientId;
            if (addNotePopup) {
                addNotePopup.showModal();
            }
        }
    }

    const revertToConfirmedAction: TableActionModel = {
        name: 'Revert to Confirmed',
        action: async (row: any) => {
            const ok = window.confirm(
                `Are you sure you want to revert this completed session back to confirmed? This will allow the session to be checked in again.`
            );
            if (!ok) return;

            try {
                const response = await fetch('/api/v1/bookings/' + row.id + '/revert-to-confirmed', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });

                if (!response.ok) {
                    const data = await response.json();
                    alertMessage.set(data.errorMessage || 'Failed to revert booking to confirmed');
                    return;
                }

                // Refresh the booking list after reverting
                await getData();
            } catch (err) {
                alertMessage.set('Network error while reverting booking');
            }
        }
    }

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

    let modal: HTMLDialogElement | null = $state(null);

    // functions
    const getData = async () => {
        const body: GetBookingListingRequestModel & { excludeCancelledAndRescheduled?: boolean } = {
            skip: skip,
            take: take,
            orderBy: headers.find(h => h.sortOrder)?.key || 'startTime',
            isOrderByDesc: headers.find(h => h.sortOrder)?.sortOrder === 'desc',
            status: status,
            excludeCancelledAndRescheduled: true, // Flag to exclude cancelled and rescheduled in dashboard
        };

        // If status is 'Today', filter by today's date
        if (status === 'Today') {
            // Get today's date in Malaysia timezone (YYYY-MM-DD format)
            const now = new Date();
            const malaysiaDateStr = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kuala_Lumpur' });
            const [year, month, day] = malaysiaDateStr.split('-').map(Number);
            
            // Create UTC date for today (since all bookings 10am-7pm Malaysia = 2am-11am UTC, same UTC day)
            const todayUtc = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
            
            body.startDate = todayUtc;
            body.endDate = todayUtc;
        }

        // If status is 'Upcoming', filter by startTime >= current time
        if (status === 'Upcoming') {
            const now = new Date();
            body.minStartTime = now;
        }

        if (therapist) {
            body.therapistId = therapist.id;
        }

        const response = await fetch('/api/v1/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        if (!response.ok) {
            console.error('Failed to fetch bookings:', response.statusText);
            return;
        }

        const data = await response.json();

        bookingList = data.data;
        totalCount = data.totalCount;
        skip = data.skip;
        take = data.take;
    }

    const dynamicActions = (row: any) => {
        switch (row.status) {
            case BookingStatus.Confirmed:
                return [cancelAction, checkInAction, rescheduleAction];
            case BookingStatus.CheckedIn:
                return [completeAction];
            case BookingStatus.Completed:
                const actions = [revertToConfirmedAction];
                if (therapist !== null) {
                    actions.push(addNoteAction);
                }
                return actions;
            default:
                return [];
        }
    }

    const getModeOptions = (event: any) => {
        const options = [];

        const selectedSessionType: SessionTypeDropdownModel = sessionTypeDropdownList.find(st => st.id === event.target.value)!;
        
        if (selectedSessionType.isInPerson) {
            options.push({ value: SessionMode.InPerson, label: "In Person" });
        }

        if (selectedSessionType.isOnline) {
            options.push({ value: SessionMode.Online, label: "Online" });
        }

        if (options.length === 0) {
            options.push({ value: SessionMode.InPerson, label: "In Person" });
        }

        modeDropdownList = options;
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

    const onSelect = async (filter: string) => {
        status = filter as 'Upcoming' | 'Today';
        mobileBookingPage = 1; // Reset mobile pagination when switching tabs
        await getData();
    }

    const openModal = () => {
        // Reset client search when opening modal
        selectedClientId = null;
        selectedClientName = '';
        clientSearchQuery = '';
        clientSearchResults = [];
        showClientSearchResults = false;
        selectedTherapistId = therapistDropdownList[0]?.id || '';
        
        if (modal) {
            modal.showModal();
        }
    }

    const changeDate = async (event: any) => {
        const selectedDate = new Date(event.target.value);
        const response = await fetch(`/api/v1/bookings/slots?date=${selectedDate.toISOString()}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            console.error('Failed to fetch booking slots:', response.statusText);
            return;
        }

        const data = await response.json();
        timeList = data || [];
    }

    const searchClients = async (query: string) => {
        if (!query || query.trim().length < 2) {
            clientSearchResults = [];
            showClientSearchResults = false;
            return;
        }

        const response = await fetch('/api/v1/clients', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                skip: 0,
                take: 20,
                searchString: query.trim(),
                orderBy: 'name',
                isOrderByDesc: false
            })
        });

        if (!response.ok) {
            console.error('Failed to search clients:', response.statusText);
            return;
        }

        const result = await response.json();
        clientSearchResults = (result.data || []).map((c: any) => ({
            id: c.id,
            name: c.name,
            therapistId: null // Will be fetched when client is selected
        }));
        showClientSearchResults = clientSearchResults.length > 0;
    }

    const selectClient = async (client: ClientDropdownModel) => {
        selectedClientId = client.id;
        selectedClientName = client.name || '';
        clientSearchQuery = client.name || '';
        showClientSearchResults = false;

        // Fetch client details to get therapistId
        const clientDetailsResponse = await fetch(`/api/v1/clients/${client.id}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        let therapistId: string | null = null;
        if (clientDetailsResponse.ok) {
            const response = await clientDetailsResponse.json();
            const clientDetails = response;
            therapistId = clientDetails?.therapistId || null;
            console.log(response);
        }

        // Fetch therapist dropdown for selected client
        const response = await fetch(`/api/v1/therapists/dropdown?therapistId=${therapistId || ''}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            console.error('Failed to fetch therapist dropdown:', response.statusText);
            return;
        }

        const data = await response.json();
        therapistDropdownList = data || [];
        if (therapistId) {
            selectedTherapistId = therapistId;
        } else {
            selectedTherapistId = therapistDropdownList[0]?.id || '';
        }
    }

    const handleClientSearchInput = (event: any) => {
        const query = event.target.value;
        clientSearchQuery = query;
        
        // Clear existing timeout
        if (clientSearchTimeout) {
            clearTimeout(clientSearchTimeout);
        }
        
        // Debounce search - wait 300ms after user stops typing
        clientSearchTimeout = setTimeout(() => {
            searchClients(query);
        }, 300);
    }

    const handleClickOutside = (event: MouseEvent) => {
        if (clientSearchContainer && !clientSearchContainer.contains(event.target as Node)) {
            showClientSearchResults = false;
        }
    }

    // onMount
    onMount(() => {
        $activeMenu = 'Dashboard';

        getModeOptions({ target: { value: sessionTypeDropdownList[0]?.id || '' } });
        
        // Fetch filtered data on mount to apply the default "Today" filter
        getData();

        // Add click outside listener for client search
        document.addEventListener('click', handleClickOutside);
        
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    })
</script>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Dashboard</title>
</svelte:head>

<h1 class="mb-6">Dashboard</h1>

<!-- Desktop: Original toolbar -->
<div class="toolbar hidden md:flex flex-row justify-end items-center gap-4 mb-4">
    <Button
        label="Book a Session"
        color="one"
        size="small"
        padding="small"
        isMinWidth={false}
        onClick={openModal}
    ></Button>
    <Tab
        tabNames={['Today', 'Upcoming']}
        tabSize="small"
        {onSelect}
    ></Tab>
</div>

<!-- Mobile: Responsive toolbar -->
<div class="toolbar flex md:hidden flex-col items-stretch gap-3 mb-4">
    <Button
        label="Book a Session"
        color="one"
        size="small"
        padding="small"
        isMinWidth={false}
        isFullWidth={true}
        onClick={openModal}
    ></Button>
    <Tab
        tabNames={['Today', 'Upcoming']}
        tabSize="small"
        {onSelect}
    ></Tab>
</div>

<!-- Desktop: Table -->
<div class="hidden md:block">
    <Table {headers} data={bookingList} {dynamicActions} {onSort} {pagination}></Table>
</div>

<!-- Mobile: Cards (2 per page) -->
<div class="md:hidden">
    <div class="space-y-3">
        {#each mobileBookings as booking}
            <div class="bg-white rounded-xl p-4 border border-primary shadow-sm">
                <div class="flex justify-between items-start mb-3">
                    <a href="/clients/{booking.clientId}" class="font-bold text-primary hover:underline">{booking.clientName}</a>
                    <span class="text-xs px-2 py-1 rounded-full {booking.status === 'Confirmed' ? 'bg-blue-500' : booking.status === 'CheckedIn' ? 'bg-yellow-500' : booking.status === 'Completed' ? 'bg-green-500' : 'bg-gray-400'} text-white">{booking.status}</span>
                </div>
                <div class="text-sm text-primary-light space-y-1">
                    <p><span class="font-medium">Therapist:</span> {booking.therapistName}</p>
                    <p><span class="font-medium">Type:</span> {booking.sessionTypeName}</p>
                    <p><span class="font-medium">Mode:</span> {booking.mode}</p>
                    <p><span class="font-medium">Date:</span> {new Date(booking.date).toLocaleDateString()}</p>
                    <p><span class="font-medium">Time:</span> {new Date(booking.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(booking.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                </div>
                <!-- Action buttons -->
                <div class="flex flex-wrap gap-2 mt-3 pt-3 border-t border-primary-lighter">
                    {#if booking.status === 'Confirmed'}
                        <button class="text-xs px-3 py-1.5 rounded-full bg-red-100 text-red-600 font-medium" onclick={() => cancelAction.action(booking)}>Cancel</button>
                        <button class="text-xs px-3 py-1.5 rounded-full bg-yellow-100 text-yellow-700 font-medium" onclick={() => checkInAction.action(booking)}>Check In</button>
                        <button class="text-xs px-3 py-1.5 rounded-full bg-primary-lighter text-white font-medium" onclick={() => rescheduleAction.action(booking)}>Reschedule</button>
                    {:else if booking.status === 'CheckedIn'}
                        <button class="text-xs px-3 py-1.5 rounded-full bg-green-500 text-white font-medium" onclick={() => completeAction.action(booking)}>Complete</button>
                    {:else if booking.status === 'Completed'}
                        <button class="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-gray-700 font-medium" onclick={() => revertToConfirmedAction.action(booking)}>Revert</button>
                        {#if therapist !== null}
                            <button class="text-xs px-3 py-1.5 rounded-full bg-primary-lighter text-white font-medium" onclick={() => addNoteAction.action(booking)}>Add Note</button>
                        {/if}
                    {/if}
                </div>
            </div>
        {/each}
    </div>
    {#if bookingList.length === 0}
        <div class="text-center py-8 text-primary-lighter">No bookings found.</div>
    {/if}
    <!-- Mobile Pagination -->
    <div class="flex justify-center items-center gap-4 mt-4">
        <button
            class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
            onclick={() => mobileBookingPage = Math.max(1, mobileBookingPage - 1)}
            disabled={mobileBookingPage === 1}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
        </button>
        <span class="text-sm text-primary">Page {mobileBookingPage} of {mobileBookingTotalPages}</span>
        <button
            class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
            onclick={() => mobileBookingPage = Math.min(mobileBookingTotalPages, mobileBookingPage + 1)}
            disabled={mobileBookingPage === mobileBookingTotalPages}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
        </button>
    </div>
</div>

<dialog bind:this={modal} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:w-auto md:max-w-none md:mx-0">
        <h2>Book a Session</h2>
        <form method="POST" action="?/book" use:enhance={onEnhance}>
            <div class="mb-4">
                <label for="client">Client</label>
                <div class="relative" bind:this={clientSearchContainer}>
                    <input
                        type="text"
                        id="client-search"
                        name="client-search"
                        placeholder="Search for client..."
                        bind:value={clientSearchQuery}
                        oninput={handleClientSearchInput}
                        onfocus={() => { if (clientSearchQuery.length >= 2) showClientSearchResults = true; }}
                        class="w-full"
                        autocomplete="off"
                    />
                    <input type="hidden" name="client" id="client" bind:value={selectedClientId} required />
                    {#if showClientSearchResults && clientSearchResults.length > 0}
                        <div class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                            {#each clientSearchResults as client}
                                <div
                                    class="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                                    onclick={() => selectClient(client)}
                                >
                                    {client.name}
                                </div>
                            {/each}
                        </div>
                    {/if}
                    {#if showClientSearchResults && clientSearchQuery.length >= 2 && clientSearchResults.length === 0}
                        <div class="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg px-4 py-2">
                            No clients found
                        </div>
                    {/if}
                </div>
            </div>
            <div class="mb-4">
                <label for="therapist">Therapist</label>
                <select name="therapist" id="therapist" required bind:value={selectedTherapistId}>
                    {#each therapistDropdownList as option}
                        <option value="{option.id}">{option.name}</option>
                    {/each}
                </select>
            </div>
            <div class="mb-4">
                <label for="sessionType">Type</label>
                <select name="sessionType" id="sessionType" onchange={getModeOptions} required>
                    {#each sessionTypeDropdownList as option}
                        <option value="{option.id}">{option.name}</option>
                    {/each}
                </select>
            </div>
            <div class="mb-4">
                <label for="mode">Mode</label>
                <select name="mode" id="mode" required>
                    {#each modeDropdownList as option}
                        <option value="{option.value}">{option.label}</option>
                    {/each}
                </select>
            </div>
            <div class="mb-4">
                <label for="date">Date</label>
                <input type="date" name="date" id="book-date" onchange={changeDate} required />
            </div>
            <div class="mb-4">
                <label for="startTime">Time</label>
                <select name="startTime" id="startTime" required>
                    {#each timeList as time}
                        <option value={time.time} disabled={!time.isAvailable}>{time.label}</option>
                    {/each}
                </select>
            </div>
            <div class="flex flex-row justify-end items-center">
                <Button label="Confirm" type="submit" color="one" size="small" padding="small" isMinWidth={false}></Button>
            </div>
        </form>
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>

<dialog bind:this={addNotePopup} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:w-auto md:max-w-none md:mx-0">
        <h2 class="text-center mb-4">Add Client Note</h2>
        <form method="POST" action="?/addNote" use:enhance={onEnhance}>
            <input value={therapist?.id} type="hidden" name="therapistId" id="therapistId">
            <input bind:value={selectedClientId} type="hidden" name="clientId" id="clientId">
            <div class="mb-4">
                <label for="note">Note:</label>
                <textarea name="note" id="note"></textarea>
            </div>
            <div class="flex justify-center">
                <Button
                    label="Add Note"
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

<dialog bind:this={reschedulePopup} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:w-auto md:max-w-none md:mx-0">
        <h2 class="text-center mb-4">Reschedule</h2>
        <form method="POST" action="?/reschedule" use:enhance={onEnhance}>
            <input type="hidden" id="id" name="id" bind:value={selectedBookingId} >
            <div class="mb-4">
                <label for="date">Date</label>
                <input type="date" name="date" id="reschedule-date" onchange={changeDate} required />
            </div>
            <div class="mb-4">
                <label for="startTime">Time</label>
                <select name="startTime" id="startTime" required>
                    {#each timeList as time}
                        <option value={time.time} disabled={!time.isAvailable}>{time.label}</option>
                    {/each}
                </select>
            </div>
            <div class="flex flex-row justify-end items-center">
                <Button label="Confirm" type="submit" color="one" size="small" padding="small" isMinWidth={false}></Button>
            </div>
        </form>
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>