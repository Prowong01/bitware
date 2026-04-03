<script lang="ts">
    // imports
    import Tab from '$lib/components/Tab.svelte';
	import type { BaseListingRequestModel } from '$lib/server/models/base-model.js';
	import type { DateDropdownModel, PaginationModel, TableActionModel, TableHeaderModel } from '$lib/server/models/general-model.js';
	import type { BookingModel, BookingSlotModel } from '@db/models/booking-model.js';
	import type { ClientDetailsModel } from '@db/models/client-model.js';
	import type { ClientNoteModel } from '@db/models/clientNote-model.js';
	import { BookingStatus, Role } from '@db/models/enum.js';
	import type { TherapistDetailsModel, TherapistDropdownModel } from '@db/models/therapist-model.js';
	import type { ClientSessionModel } from '@db/models/clientSession-model.js';
    import Table from '$lib/components/Table.svelte';
    import Button from '$lib/components/Button.svelte';
	import { enhance } from '$app/forms';
	import { alertMessage } from '$lib/store.js';
	import { onEnhance } from '$lib/utils.js';
	import { goto } from '$app/navigation';

    // variables
    let { data, form } = $props();

    let therapist: TherapistDetailsModel | null = data.therapist;
    let client: ClientDetailsModel = data.client;
    let parentName: string | null = data.parentName || null;
    let clientSessions = data.clientSessions;
    let bookings: BookingModel[] = $state(data.bookings || []);
    let totalBookingsCount: number = $state(data.totalBookingsCount || 0);
    let bookingSkip: number = $state(data.bookingSkip || 0);
    let bookingTake: number = $state(data.bookingTake || 10);
    let notes: ClientNoteModel[] = $state(data.notes || []);
    let totalNotesCount: number = $state(data.totalNotesCount || 0);
    let noteSkip: number = $state(data.noteSkip || 0);
    let noteTake: number = $state(data.noteTake || 10);

    // Mobile-specific pagination (2 cards per page)
    const MOBILE_PAGE_SIZE = 2;
    let mobileBookingPage: number = $state(1);
    let mobileNotePage: number = $state(1);

    const mobileBookings = $derived(
        bookings.slice((mobileBookingPage - 1) * MOBILE_PAGE_SIZE, mobileBookingPage * MOBILE_PAGE_SIZE)
    );
    const mobileBookingTotalPages = $derived(
        Math.ceil(bookings.length / MOBILE_PAGE_SIZE) || 1
    );

    const mobileNotes = $derived(
        notes.slice((mobileNotePage - 1) * MOBILE_PAGE_SIZE, mobileNotePage * MOBILE_PAGE_SIZE)
    );
    const mobileNoteTotalPages = $derived(
        Math.ceil(notes.length / MOBILE_PAGE_SIZE) || 1
    );

    let tabNames = ['Bookings', 'Notes'];
    let addNotePopup: HTMLDialogElement | null = $state(null);
    let viewNotePopup: HTMLDialogElement | null = $state(null);
    let assignTherapostPopup: HTMLDialogElement | null = $state(null);
    let selectedNote: ClientNoteModel | null = $state(null);
    let isBookings: boolean = $state(true);
    let therapistDropdownList: TherapistDropdownModel[] = $state(data.therapistDropdownList || []);
    let selectedTherapistId: string = $state(client.therapistId || therapistDropdownList[0]?.id || '');
    let selectedBookingId: string | null = $state(null);
    let reschedulePopup: HTMLDialogElement | null = $state(null);
    // Removed dateList - using calendar input instead
    let timeList: BookingSlotModel[] = $state(data.timeList || []);
    let selectedRemark: string | null = $state(null);
    let viewRemarkPopup: HTMLDialogElement | null = $state(null);
    let editSessionPopup: HTMLDialogElement | null = $state(null);
    let selectedSession: ClientSessionModel | null = $state(null);
    let sessionCountInput: number = $state(0);

    let bookingHeaders: TableHeaderModel[] = $state([
        { name: 'Client', key: 'clientName', isSortable: true, sortOrder: null },
        { name: 'Therapist', key: 'therapistName', isSortable: true, sortOrder: null },
        { name: 'Session Type', key: 'sessionTypeName', isSortable: true, sortOrder: null },
        { name: 'Mode', key: 'mode', isSortable: true, sortOrder: null },
        { name: 'Date', key: 'date', isDate: true, isSortable: true, sortOrder: null },
        { name: 'Start Time', key: 'startTime', isTime: true, isSortable: true, sortOrder: 'desc' },
        { name: 'End Time', key: 'endTime', isTime: true, isSortable: true, sortOrder: null },
        { name: 'Status', key: 'status', isSortable: true, sortOrder: null },
    ]);

    let noteHeaders: TableHeaderModel[] = $state([
        { name: 'Date', key: 'createdAt', isDateTime: true, isSortable: true, sortOrder: 'desc' },
        { name: 'Therapist', key: 'therapist', isSortable: true, sortOrder: null },
    ]);

    const viewRemarksAction: TableActionModel = {
        name: 'Remarks',
        action: (row: any) => {
            selectedRemark = row.remarks || null;
            
            if (viewRemarkPopup) {
                viewRemarkPopup.showModal();
            }
        }
    }

    const cancelAction: TableActionModel = {
        name: 'Cancel',
        action: async (row: any) => {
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
            await getBookingData();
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
            await getBookingData();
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
            await getBookingData();
        }
    }

    let bookingPagination: PaginationModel = $derived({
        page: Math.floor(bookingSkip / bookingTake) + 1,
        pageSize: bookingTake,
        totalItems: totalBookingsCount,
        totalPages: Math.ceil(totalBookingsCount / bookingTake) == 0 ? 1: Math.ceil(totalBookingsCount / bookingTake),
        onPageChange: async (page: number) => {
            bookingSkip = (page - 1) * bookingTake;
            await getBookingData();
        },
    });

    let notePagination: PaginationModel = $derived({
        page: Math.floor(noteSkip / noteTake) + 1,
        pageSize: noteTake,
        totalItems: totalNotesCount,
        totalPages: Math.ceil(totalNotesCount / noteTake) == 0 ? 1: Math.ceil(totalNotesCount / noteTake),
        onPageChange: async (page: number) => {
            noteSkip = (page - 1) * noteTake;
            await getNoteData();
        },
    });

    // functions
    const openAddNotePopup = () => {
        if (!therapist) {
            return;
        }
        
        if (addNotePopup) {
            addNotePopup.showModal();
        }
    }

    const bookingDynamicActions = (row: any) => {
        switch (row.status) {
            case BookingStatus.Confirmed:
                return [cancelAction, checkInAction, rescheduleAction, viewRemarksAction];
            case BookingStatus.CheckedIn:
                return [completeAction, viewRemarksAction];
            default:
                return [viewRemarksAction];
        }
    }

    const noteDynamicActions = (row: any) => {
        return [
            {
                name: 'View',
                action: (row: any) => {
                    selectedNote = row;
                    if (viewNotePopup) {
                        viewNotePopup.showModal();
                    }
                }
            }
        ];
    } 
    
    const getBookingData = async () => {
        const body: BaseListingRequestModel = {
            skip: bookingSkip,
            take: bookingTake,
            orderBy: bookingHeaders.find(h => h.sortOrder)?.key  || 'startTime',
            isOrderByDesc: bookingHeaders.find(h => h.sortOrder)?.sortOrder === 'desc',
        };
       

        const response = await fetch('/api/v1/clients/' + client.id + '/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        bookings = data.data;
        totalBookingsCount = data.totalCount;
        bookingSkip = data.skip;
        bookingTake = data.take;
    }

    const getNoteData = async () => {
        const body: BaseListingRequestModel = {
            skip: noteSkip,
            take: noteTake,
            orderBy: noteHeaders.find(h => h.sortOrder)?.key  || 'createdAt',
            isOrderByDesc: noteHeaders.find(h => h.sortOrder)?.sortOrder === 'desc',
        };
       

        const response = await fetch('/api/v1/clients/' + client.id + '/notes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        const data = await response.json();

        notes = data.data;
        totalNotesCount = data.totalCount;
        noteSkip = data.skip;
        noteTake = data.take;
    }

    const onBookingSort = async (header: TableHeaderModel) => {
        for (const h of bookingHeaders) {
            if (h.isSortable && h.key !== header.key) {
                h.sortOrder = null;
            }
        }

        const index = bookingHeaders.findIndex(h => h.key === header.key);

        if (bookingHeaders[index].sortOrder === null || bookingHeaders[index].sortOrder === 'desc') {
            bookingHeaders[index].sortOrder = 'asc';
        } else if (bookingHeaders[index].sortOrder === 'asc') {
            bookingHeaders[index].sortOrder = 'desc';
        }

        await getBookingData();
    }

    const onNoteSort = async (header: TableHeaderModel) => {
        for (const h of noteHeaders) {
            if (h.isSortable && h.key !== header.key) {
                h.sortOrder = null;
            }
        }

        const index = noteHeaders.findIndex(h => h.key === header.key);

        if (noteHeaders[index].sortOrder === null || noteHeaders[index].sortOrder === 'desc') {
            noteHeaders[index].sortOrder = 'asc';
        } else if (noteHeaders[index].sortOrder === 'asc') {
            noteHeaders[index].sortOrder = 'desc';
        }

        await getNoteData();
    }

    const onTabSelect = (tabName: string) => {
        isBookings = tabName === 'Bookings';
        // Reset mobile pagination when switching tabs
        mobileBookingPage = 1;
        mobileNotePage = 1;
    }

    const openAssignTherapistPopup = () => {
        selectedTherapistId = client.therapistId || therapistDropdownList[0]?.id || '';
        if (assignTherapostPopup) {
            assignTherapostPopup.showModal();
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

    const handleDeleteClient = async () => {
        if (!confirm(`Are you sure you want to delete client "${client.name || 'this client'}"? This action cannot be undone.`)) {
            return;
        }

        const response = await fetch('/api/v1/clients/' + client.id, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const data = await response.json();
            alertMessage.set(data.errorMessage || 'Failed to delete client');
            return;
        }

        goto('/clients');
    }
</script>

<style>
    /* Table styling for nested elements - can't be done with Tailwind */
    .detail-card table {
        width: 100%;
    }

    .detail-card th,
    .detail-card td {
        text-align: left;
        padding: 6px 2px;
        vertical-align: top;
        font-size: 14px;
    }

    .detail-card th {
        font-weight: 600;
        white-space: nowrap;
        width: 40%;
    }

    .detail-card td {
        word-break: break-word;
    }

    @media (min-width: 768px) {
        .detail-card th,
        .detail-card td {
            padding: 8px 4px;
            font-size: 16px;
        }
    }
</style>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Client Details</title>
</svelte:head>

<!-- Header with title and actions -->
<div class="mb-4 md:mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
    <h1>Client Details</h1>
    <div class="flex items-center gap-2 w-full md:w-auto">
        {#if therapist && client.therapistId === therapist.id}
            <Button
                label="Add Note"
                onClick={openAddNotePopup}
                size="small"
                padding="small"
                isMinWidth={false}
                isFullWidth={true}
            ></Button>
        {:else if !therapist && !client.therapistId}
            <Button
                label="Assign Therapist"
                onClick={openAssignTherapistPopup}
                size="small"
                padding="small"
                isMinWidth={false}
                isFullWidth={true}
            ></Button>
        {:else if !therapist && client.therapistId}
            <Button
                label="Reassign Therapist"
                onClick={openAssignTherapistPopup}
                size="small"
                padding="small"
                isMinWidth={false}
            ></Button>
        {/if}
        <Button
            label="Delete Client"
            onClick={handleDeleteClient}
            size="small"
            padding="small"
            isMinWidth={false}
            isFullWidth={true}
        ></Button>
    </div>
</div>

<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 md:mb-10">
    <!-- Personal Info Card -->
    <div class="detail-card bg-tertiary rounded-xl p-3 md:p-4 border border-primary-lighter">
        <h3 class="text-sm font-semibold text-primary-lighter mb-3 uppercase tracking-wide">Personal Info</h3>
        <table>
            <tbody>
                <tr>
                    <th>Name</th>
                    <td>{client.name || '-'}</td>
                </tr>
                <tr>
                    <th>IC/Passport</th>
                    <td>{client.ic || '-'}</td>
                </tr>
                <tr>
                    <th>Gender</th>
                    <td>{client.gender || '-'}</td>
                </tr>
                <tr>
                    <th>Therapist</th>
                    <td>{client.therapist || '-'}</td>
                </tr>
                <tr>
                    <th>Consent</th>
                    <td>{client.consentFormStatus ? "Signed" : "Not Signed"}</td>
                </tr>
                <tr>
                    <th>Nationality</th>
                    <td>{client.nationality || '-'}</td>
                </tr>
                {#if parentName}
                    <tr>
                        <th>Parent</th>
                        <td>{parentName}</td>
                    </tr>
                {/if}
            </tbody>
        </table>
    </div>

    <!-- Contact Info Card -->
    <div class="detail-card bg-tertiary rounded-xl p-3 md:p-4 border border-primary-lighter">
        <h3 class="text-sm font-semibold text-primary-lighter mb-3 uppercase tracking-wide">Contact & Background</h3>
        <table>
            <tbody>
                <tr>
                    <th>Location</th>
                    <td>{client.location || '-'}</td>
                </tr>
                <tr>
                    <th>Phone</th>
                    <td>{client.phoneNumber || '-'}</td>
                </tr>
                <tr>
                    <th>Occupation</th>
                    <td>{client.occupation || '-'}</td>
                </tr>
                <tr>
                    <th>Language</th>
                    <td>{client.preferredLanguage || '-'}</td>
                </tr>
                <tr>
                    <th>Emergency</th>
                    <td>{client.emergencyContactName || '-'}, {client.emergencyContactPhone || '-'}{#if client.emergencyContactRelationship} ({client.emergencyContactRelationship}){/if}</td>
                </tr>
                <tr>
                    <th>Referral</th>
                    <td>{client.heardAboutUs || '-'}</td>
                </tr>
                <tr>
                    <th>Reason</th>
                    <td>{client.reasonForService || '-'}</td>
                </tr>
            </tbody>
        </table>
    </div>

    <!-- Sessions Card -->
    <div class="detail-card bg-tertiary rounded-xl p-3 md:p-4 border border-primary-lighter">
        <h3 class="text-sm font-semibold text-primary-lighter mb-3 uppercase tracking-wide">Session Balance</h3>
        <table>
            <tbody>
                {#each clientSessions as session}
                <tr>
                    <th>{session.sessionTypeName || '-'}</th>
                    <td class="flex items-center gap-2">
                        <span>{session.count}</span>
                        {#if data.user?.role === Role.SUPERADMIN}
                            <button
                                type="button"
                                onclick={() => {
                                    selectedSession = session;
                                    sessionCountInput = session.count;
                                    editSessionPopup?.showModal();
                                }}
                                class="text-primary hover:text-primary-dark cursor-pointer"
                                title="Edit session count"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                                    <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
                                </svg>
                            </button>
                        {/if}
                    </td>
                </tr>
                {/each}
            </tbody>
        </table>
    </div>
</div>

<div class="flex mb-6">
    <Tab
        {tabNames}
        tabSize="small"
        onSelect={onTabSelect}
    ></Tab>
</div>
{#if isBookings}
    <!-- Desktop: Bookings Table -->
    <div class="hidden md:block">
        <Table headers={bookingHeaders} data={bookings} onSort={onBookingSort} pagination={bookingPagination} dynamicActions={bookingDynamicActions}></Table>
    </div>
    <!-- Mobile: Booking Cards (2 per page) -->
    <div class="md:hidden">
        <div class="space-y-3">
            {#each mobileBookings as booking}
                <div class="bg-white rounded-xl p-4 border border-primary shadow-sm">
                    <div class="flex justify-between items-start mb-2">
                        <div class="font-bold text-primary">{booking.sessionTypeName}</div>
                        <span class="text-xs px-2 py-1 rounded-full {booking.status === 'Confirmed' ? 'bg-blue-500' : booking.status === 'CheckedIn' ? 'bg-yellow-500' : booking.status === 'Completed' ? 'bg-green-500' : booking.status === 'Cancelled' ? 'bg-red-500' : 'bg-gray-400'} text-white">
                            {booking.status}
                        </span>
                    </div>
                    <div class="text-sm text-primary-light space-y-1 mb-3">
                        <p><span class="font-medium">Therapist:</span> {booking.therapistName || '-'}</p>
                        <p><span class="font-medium">Mode:</span> {booking.mode}</p>
                        <p><span class="font-medium">Date:</span> {new Date(booking.date).toLocaleDateString()}</p>
                        <p><span class="font-medium">Time:</span> {new Date(booking.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(booking.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                    <!-- Dynamic Actions -->
                    <div class="flex flex-wrap gap-2 pt-2 border-t border-primary-lighter">
                        {#each bookingDynamicActions(booking) as action}
                            <button
                                class="text-xs px-3 py-1.5 rounded-full bg-primary-lighter text-white font-medium cursor-pointer hover:bg-primary transition-colors"
                                onclick={() => action.action(booking)}
                            >
                                {action.name}
                            </button>
                        {/each}
                    </div>
                </div>
            {/each}
        </div>
        {#if bookings.length === 0}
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
{:else}
    <!-- Desktop: Notes Table -->
    <div class="hidden md:block">
        <Table headers={noteHeaders} data={notes} onSort={onNoteSort} pagination={notePagination} dynamicActions={noteDynamicActions}></Table>
    </div>
    <!-- Mobile: Note Cards (2 per page) -->
    <div class="md:hidden">
        <div class="space-y-3">
            {#each mobileNotes as note}
                <div class="bg-white rounded-xl p-4 border border-primary shadow-sm">
                    <div class="flex justify-between items-start mb-2">
                        <div class="font-bold text-primary">{note.therapist || 'Unknown'}</div>
                        <span class="text-xs text-primary-lighter">{new Date(note.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div class="text-sm text-primary-light mb-3 line-clamp-3">
                        {note.note || '-'}
                    </div>
                    <div class="flex gap-2 pt-2 border-t border-primary-lighter">
                        <button
                            class="text-xs px-3 py-1.5 rounded-full bg-primary-lighter text-white font-medium cursor-pointer hover:bg-primary transition-colors"
                            onclick={() => {
                                selectedNote = note;
                                viewNotePopup?.showModal();
                            }}
                        >
                            View
                        </button>
                    </div>
                </div>
            {/each}
        </div>
        {#if notes.length === 0}
            <div class="text-center py-8 text-primary-lighter">No notes found.</div>
        {/if}
        <!-- Mobile Pagination -->
        <div class="flex justify-center items-center gap-4 mt-4">
            <button
                class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
                onclick={() => mobileNotePage = Math.max(1, mobileNotePage - 1)}
                disabled={mobileNotePage === 1}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"></path></svg>
            </button>
            <span class="text-sm text-primary">Page {mobileNotePage} of {mobileNoteTotalPages}</span>
            <button
                class="w-8 h-8 flex items-center justify-center rounded-full bg-primary-lighter text-white disabled:opacity-50"
                onclick={() => mobileNotePage = Math.min(mobileNoteTotalPages, mobileNotePage + 1)}
                disabled={mobileNotePage === mobileNoteTotalPages}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 256 256"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"></path></svg>
            </button>
        </div>
    </div>
{/if}

<dialog bind:this={addNotePopup} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:mx-auto max-h-[80vh] overflow-y-auto">
        <h2 class="text-center mb-4">Add Client Note</h2>
        <form method="POST" action="?/addNote" use:enhance={onEnhance}>
            <input value={therapist?.id} type="hidden" name="therapistId" id="therapistId">
            <input bind:value={client.id} type="hidden" name="clientId" id="clientId">
            <div class="mb-4">
                <label for="note">Note:</label>
                <textarea class="min-h-[200px]" name="note" id="note"></textarea>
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

<dialog bind:this={viewNotePopup} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:mx-auto max-h-[80vh] overflow-y-auto">
        <h2 class="text-center mb-4">Client Note</h2>
        {#if selectedNote}
            <textarea class="min-h-[200px]" name="note" id="note" disabled bind:value={selectedNote.note}></textarea>
        {/if}        
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>

<dialog bind:this={assignTherapostPopup} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:mx-auto max-h-[80vh] overflow-y-auto">
        <h2 class="text-center mb-4">Assign Therapist</h2>
        <form method="POST" action="?/assignTherapist" use:enhance={onEnhance}>
            <input type="hidden" name="id" id="id" bind:value={client.id}>
            <div class="mb-4">
                <label for="therapist">Therapist:</label>
                <select name="therapist" id="therapist" bind:value={selectedTherapistId}>
                    {#each therapistDropdownList as therapist}
                        <option value={therapist.id}>{therapist.name}</option>
                    {/each}
                </select>
            </div>
            <div class="flex justify-center">
                <Button
                    label="Assign"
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
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:mx-auto max-h-[80vh] overflow-y-auto">
        <h2 class="text-center mb-4">Reschedule</h2>
        <form method="POST" action="?/reschedule" use:enhance={onEnhance}>
            <input type="hidden" id="id" name="id" bind:value={selectedBookingId} >
            <div class="mb-4">
                <label for="date">Date</label>
                <input type="date" name="date" id="date" onchange={changeDate} required />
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

<dialog bind:this={viewRemarkPopup} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:mx-auto max-h-[80vh] overflow-y-auto">
        <h2 class="text-center mb-4">Booking Remarks</h2>
        {#if selectedRemark}
            <textarea class="min-h-[200px]" name="note" id="note" disabled bind:value={selectedRemark}></textarea>
        {/if}        
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>

<dialog bind:this={editSessionPopup} class="modal">
    <div class="modal-box bg-white rounded-xl w-full max-w-md mx-4 md:mx-auto max-h-[80vh] overflow-y-auto">
        <h2 class="text-center mb-4">Edit Session Count</h2>
        {#if selectedSession}
            <form method="POST" action="?/updateSessionCount" use:enhance={onEnhance}>
                <input type="hidden" name="clientId" id="clientId" bind:value={client.id} />
                <input type="hidden" name="sessionTypeId" id="sessionTypeId" bind:value={selectedSession.sessionTypeId} />
                <div class="mb-4">
                    <label for="sessionTypeName">Session Type</label>
                    <input 
                        type="text" 
                        id="sessionTypeName" 
                        name="sessionTypeName" 
                        value={selectedSession.sessionTypeName || '-'} 
                        disabled 
                        class="w-full"
                    />
                </div>
                <div class="mb-4">
                    <label for="count">Count <span class="text-red-600">*</span></label>
                    <input 
                        type="number" 
                        id="count" 
                        name="count" 
                        min="0" 
                        required 
                        bind:value={sessionCountInput}
                        class="w-full"
                    />
                </div>
                <div class="flex flex-row justify-end items-center">
                    <Button 
                        label="Update" 
                        type="submit" 
                        color="one" 
                        size="small" 
                        padding="small" 
                        isMinWidth={false}
                    ></Button>
                </div>
            </form>
        {/if}
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>