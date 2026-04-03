<script lang="ts">
    // imports
    import FullCalendar, { type CalendarOptions } from 'svelte-fullcalendar';
    import daygridPlugin from '@fullcalendar/daygrid';
    import timegridPlugin from '@fullcalendar/timegrid';
    import { activeMenu, breakpoint } from "$lib/store";
	import { onMount } from "svelte";
    import Tab from '$lib/components/Tab.svelte';
    import { isSidebarOpen } from '$lib/store';
	import type { TherapistDropdownModel } from '@db/models/therapist-model.js';
	import type { BookingModel } from '@db/models/booking-model.js';
	import type { GetBookingListingRequestModel } from '$lib/server/models/booking-model.js';

    // variables
    let { data, form } = $props();
    const therapistDropdownList: TherapistDropdownModel[] = data.therapistDropdownList;
    let selectedTherapistId: string | null = $state("");
    const therapist = data.therapist;
    let bookingList: BookingModel[] = $state([]);

    let events: any[] = $state([]);

    // Mobile detection
    let isMobile = $derived($breakpoint === 'sm');

    let calendarRef: any = $state(null);
    let calendarTitle: string = $state('');
    let calendarStartDate: Date = $state(new Date());
    let calendarEndDate: Date = $state(new Date());
    let options: CalendarOptions = $derived({
        initialView: isMobile ? 'timeGridDay' : 'timeGridWeek',
        events: events,
        eventColor: '#897157',
        eventBorderColor: '#897157',
        plugins: [timegridPlugin, daygridPlugin],
        hiddenDays: [0], // Hide Sundays
        height: isMobile ? 'auto' : 700,
        expandRows: true,
        headerToolbar: false,
        eventContent: (arg: any) => {
            const modeLabel = arg.event.extendedProps.modeLabel || '';
            const timeText = arg.timeText || '';
            return {
                html: `<div class="fc-event-time-container"><span class="fc-event-time">${timeText}</span> <span class="fc-event-mode">${modeLabel}</span></div><div class="fc-event-title">${arg.event.title}</div>`
            };
        },
        slotEventOverlap: true,
        eventMaxStack: 3,
        views: {
            timeGridWeek: {
                allDaySlot: false,
                slotMinTime: '10:00:00',
                slotMaxTime: '20:00:00',
            },
            timeGridDay: {
                allDaySlot: false,
                slotMinTime: '10:00:00',
                slotMaxTime: '20:00:00',
            },
        }
    });

    // Calendar range options - include Day on mobile
    let calendarRange: string[] = $derived(isMobile ? ['Day', 'Week', 'Month'] : ['Week', 'Month']);

    // functions
    const getEvents = async () => {
        let therapistId = undefined;

        if (therapist) {
            therapistId = therapist.id;
        } else if (selectedTherapistId && selectedTherapistId !== '') {
            therapistId = selectedTherapistId;
        }

        const model: GetBookingListingRequestModel = {
            skip: 0,
            take: 1000, // Fetch all bookings for the calendar
            therapistId: therapistId,
            startDate: calendarStartDate,
            endDate: calendarEndDate,
            isOrderByDesc: true,
        };

        const response = await fetch('/api/v1/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(model)
        });

        if (!response.ok) {
            console.error('Failed to fetch bookings:', response.statusText);
            return;
        }

        const result = await response.json();
        bookingList = result.data || [];
        // Filter to show confirmed and completed bookings
        const visibleBookings = bookingList.filter(booking => 
            booking.status === 'Confirmed' || booking.status === 'Completed'
        );
        const defaultColor = '#897157';
        events = visibleBookings.map(booking => {
            const modeLabel = booking.mode === 'In Person' ? 'In Person' : 'Online';
            const eventColor = booking.therapistCalendarColor || defaultColor;
            return {
                title: `${booking.clientName} - ${booking.sessionTypeName}`,
                start: booking.startTime,
                end: booking.endTime,
                allDay: false,
                backgroundColor: eventColor,
                borderColor: eventColor,
                extendedProps: {
                    status: booking.status,
                    therapistName: booking.therapistName || 'Unassigned',
                    mode: booking.mode,
                    modeLabel: modeLabel
                }
            };
        });
    }
    
    const onSelectRange = async (range: string) => {
        if (!calendarRef) {
            return;
        }

        if (range === 'Day') {
            calendarRef.getAPI().changeView('timeGridDay');
        } else if (range === 'Week') {
            calendarRef.getAPI().changeView('timeGridWeek');
        } else if (range === 'Month') {
            calendarRef.getAPI().changeView('dayGridMonth');
        }

        calendarTitle = calendarRef.getAPI().view.title;
        calendarStartDate = calendarRef.getAPI().view.currentStart;
        calendarEndDate = calendarRef.getAPI().view.currentEnd;
        await getEvents();
    }

    const onNext = async () => {
        if (!calendarRef) {
            return;
        }

        calendarRef.getAPI().next();
        calendarTitle = calendarRef.getAPI().view.title;
        calendarStartDate = calendarRef.getAPI().view.currentStart;
        calendarEndDate = calendarRef.getAPI().view.currentEnd;
        await getEvents();
    }

    const onPrev = async () => {
        if (!calendarRef) {
            return;
        }

        calendarRef.getAPI().prev();
        calendarTitle = calendarRef.getAPI().view.title;
        calendarStartDate = calendarRef.getAPI().view.currentStart;
        calendarEndDate = calendarRef.getAPI().view.currentEnd;
        await getEvents();
    }

    const onToday = async () => {
        if (!calendarRef) {
            return;
        }

        calendarRef.getAPI().today();
        calendarTitle = calendarRef.getAPI().view.title;
        calendarStartDate = calendarRef.getAPI().view.currentStart;
        calendarEndDate = calendarRef.getAPI().view.currentEnd;
        await getEvents();
    }

    const calendarResize = () => {
        if (!calendarRef) {
            return;
        }

        calendarRef.getAPI().updateSize();
    }

    // onMount
    onMount(async () => {
        $activeMenu = 'Calendar';
        calendarTitle = calendarRef.getAPI().view.title;
        calendarStartDate = calendarRef.getAPI().view.currentStart;
        calendarEndDate = calendarRef.getAPI().view.currentEnd;

        await getEvents();

        isSidebarOpen.subscribe(() => {
            setTimeout(() => {
                calendarResize();
            }, 300);
        });
    });
</script>

<style>
    /* FullCalendar global styles - must stay in CSS */
    :global(.fc-event) { overflow: hidden; padding: 1px 2px !important; font-size: 11px; line-height: 1.3; }
    :global(.fc-event-main) { overflow: hidden; }
    :global(.fc-event-time-container) { display: flex; align-items: center; gap: 4px; font-weight: 600; margin-bottom: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :global(.fc-event-time) { flex-shrink: 0; }
    :global(.fc-event-mode) { font-size: 0.9em; opacity: 0.9; }
    :global(.fc-event-title) { overflow: hidden; text-overflow: ellipsis; }
    :global(.fc-more-link) { font-size: 11px; font-weight: 600; color: var(--color-primary); }
    :global(.fc-timegrid-axis) { width: 45px !important; }
    :global(.fc-timegrid-slot-label) { font-size: 11px; }
    :global(.fc-col-header-cell-cushion) { font-size: 12px; padding: 4px 2px; }

    @media (min-width: 768px) {
        :global(.fc-event) { padding: 2px 4px !important; font-size: 12px; }
        :global(.fc-timegrid-axis) { width: auto !important; }
        :global(.fc-timegrid-slot-label) { font-size: 12px; }
        :global(.fc-col-header-cell-cushion) { font-size: 14px; padding: 8px 4px; }
    }
</style>

<!-- Page Metadata -->
<svelte:head>
	<title>Capyness Admin - Calendar</title>
</svelte:head>

<h1 class="mb-6">Calendar</h1>

<!-- Desktop: Original toolbar -->
<div class="hidden md:flex flex-row justify-between items-center gap-4 mb-4">
    <div class="flex flex-row justify-start items-center gap-4">
        {#if !therapist}
            <select bind:value={selectedTherapistId} onchange={getEvents}>
                <option value="">All Therapists</option>
                {#each therapistDropdownList as option}
                    <option value="{option.id}">{option.name}</option>
                {/each}
            </select>
        {/if}
        <h2 class="text-2xl font-semibold whitespace-nowrap">{ calendarTitle }</h2>
    </div>
    <div class="flex flex-row justify-end items-center gap-4">
        <div class="flex flex-row justify-center items-center gap-2">
            <button class="bg-primary-lighter py-2 px-4 h-10 text-base text-white rounded-full cursor-pointer hover:bg-primary" onclick="{onPrev}" aria-label="Previous">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#ffffff" viewBox="0 0 256 256"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM149.66,93.66,115.31,128l34.35,34.34a8,8,0,0,1-11.32,11.32l-40-40a8,8,0,0,1,0-11.32l40-40a8,8,0,0,1,11.32,11.32Z"></path></svg>
            </button>
            <button class="bg-primary-lighter py-2 px-4 h-10 text-base text-white rounded-full cursor-pointer hover:bg-primary" onclick="{onToday}">Today</button>
            <button class="bg-primary-lighter py-2 px-4 h-10 text-base text-white rounded-full cursor-pointer hover:bg-primary" onclick="{onNext}" aria-label="Next">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#ffffff" viewBox="0 0 256 256"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm29.66-93.66a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32L140.69,128,106.34,93.66a8,8,0,0,1,11.32-11.32Z"></path></svg>
            </button>
        </div>
        <Tab
            tabNames={calendarRange}
            onSelect={onSelectRange}
            tabSize="small"
        ></Tab>
    </div>
</div>

<!-- Mobile: Responsive toolbar -->
<div class="flex md:hidden flex-col gap-3 mb-4">
    <div class="flex flex-col gap-2">
        {#if !therapist}
            <select bind:value={selectedTherapistId} onchange={getEvents} class="w-full">
                <option value="">All Therapists</option>
                {#each therapistDropdownList as option}
                    <option value="{option.id}">{option.name}</option>
                {/each}
            </select>
        {/if}
        <h2 class="text-lg font-semibold">{ calendarTitle }</h2>
    </div>
    <div class="flex flex-col gap-3">
        <div class="flex flex-row justify-center items-center gap-2">
            <button class="bg-primary-lighter py-1.5 px-3 h-9 text-sm text-white rounded-full cursor-pointer hover:bg-primary" onclick="{onPrev}" aria-label="Previous">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#ffffff" viewBox="0 0 256 256"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM149.66,93.66,115.31,128l34.35,34.34a8,8,0,0,1-11.32,11.32l-40-40a8,8,0,0,1,0-11.32l40-40a8,8,0,0,1,11.32,11.32Z"></path></svg>
            </button>
            <button class="bg-primary-lighter py-1.5 px-3 h-9 text-sm text-white rounded-full cursor-pointer hover:bg-primary" onclick="{onToday}">Today</button>
            <button class="bg-primary-lighter py-1.5 px-3 h-9 text-sm text-white rounded-full cursor-pointer hover:bg-primary" onclick="{onNext}" aria-label="Next">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="#ffffff" viewBox="0 0 256 256"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm29.66-93.66a8,8,0,0,1,0,11.32l-40,40a8,8,0,0,1-11.32-11.32L140.69,128,106.34,93.66a8,8,0,0,1,11.32-11.32Z"></path></svg>
            </button>
        </div>
        <Tab
            tabNames={calendarRange}
            onSelect={onSelectRange}
            tabSize="small"
        ></Tab>
    </div>
</div>

<div class="w-full overflow-auto min-h-[400px] md:h-[700px]">
    <FullCalendar bind:this="{calendarRef}" {options} />
</div>

