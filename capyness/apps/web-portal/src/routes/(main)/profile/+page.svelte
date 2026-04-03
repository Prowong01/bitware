<script lang="ts">
    // imports
	import type { BookingModel, BookingSlotModel } from '@db/models/booking-model.js';
	import type { ClientDetailsModel, SubClientListingModel } from '@db/models/client-model.js';
	import type { ClientSessionModel } from '@db/models/clientSession-model.js';
    import Button from '$lib/components/Button.svelte';
    import Tab from '$lib/components/Tab.svelte';
	import type { GetBookingListingRequestModel } from '$lib/server/models/booking-model.js';
    import type { DateDropdownModel, PaginationModel, TableActionModel, TableHeaderModel } from '$lib/server/models/general-model';
	import { BookingStatus, Gender } from '@db/models/enum.js';
	import { goto } from '$app/navigation';
    import Table from '$lib/components/Table.svelte';
	import type { PaymentModel } from '@db/models/payment-model.js';
	import type { BaseListingRequestModel } from '$lib/server/models/base-model.js';
	import { alertMessage } from '$lib/store.js';
	import { enhance } from '$app/forms';
	import { page } from '$app/state';


    // variables
    let { data } = $props();
    const client: ClientDetailsModel = data.client;
    const clientSessionList: ClientSessionModel[] = $state(data.clientSessionList);
    const subClientList: SubClientListingModel[] = $state(data.subClientList || []);
    let selectedClientId = $state(subClientList.length > 0 ? subClientList[0].clientId : "");
    let displayName = $state(client.name ?? "");
    let displayEmail = $state(client.email ?? "");
    let displayPhoneNumber = $state(client.phoneNumber ?? "");
    let isAllowBooking = $state(client.isFormFilled && client.consentFormStatus);
    const effectiveClientId = $derived(
        selectedClientId && subClientList.find(s => s.clientId === selectedClientId)
            ? selectedClientId
            : client.id
    );

    let name = $state("");
    let email = $state("");
    let phoneNumber = $state("");
    let password = $state("");
    let gender = $state("");
    let nationality = $state("");
    let location = $state("");
    let ic = $state("");
    let occupation = $state("");
    let reason = $state("");
    let preferredLanguage: string[] | string = $state([]);
    let eContactName = $state("");
    let eContactNumber = $state("");
    let eContactRelationship = $state("");
    let heardAboutUs = $state("");
    let heardAboutUsOther = $state("");

    let toastMessage = $state("");
    let clientDetailsPopup: HTMLDialogElement | null = $state(null);
    let showToast = $state(false);
    let isHiding = $state(false);
    let isEditMode = $state(false); // false = add user, true = edit profile

	// Change password state
	let changePasswordPopup: HTMLDialogElement | null = $state(null);
	let currentPassword = $state("");
	let newPassword = $state("");
	let confirmPassword = $state("");
	let changePasswordError = $state("");

    let bookings: BookingModel[] = $state(data.bookings || []);
    let totalBookingsCount: number = $state(data.totalBookingsCount || 0);
    let bookingSkip: number = $state(data.bookingSkip || 0);
    let bookingTake: number = $state(data.bookingTake || 10);
    let payments: PaymentModel[] = $state(data.payments || []);
    let paymentTotalCount: number = $state(data.totalPaymentsCount || 0);
    let paymentSkip: number = $state(data.paymentSkip || 0);
    let paymentTake: number = $state(data.paymentTake || 10);

    // Mobile-specific pagination (2 cards per page)
    const MOBILE_PAGE_SIZE = 2;
    let mobileBookingPage: number = $state(1);
    let mobilePaymentPage: number = $state(1);

    const mobileBookings = $derived(
        bookings.slice((mobileBookingPage - 1) * MOBILE_PAGE_SIZE, mobileBookingPage * MOBILE_PAGE_SIZE)
    );
    const mobileBookingTotalPages = $derived(
        Math.ceil(bookings.length / MOBILE_PAGE_SIZE) || 1
    );

    const mobilePayments = $derived(
        payments.slice((mobilePaymentPage - 1) * MOBILE_PAGE_SIZE, mobilePaymentPage * MOBILE_PAGE_SIZE)
    );
    const mobilePaymentTotalPages = $derived(
        Math.ceil(payments.length / MOBILE_PAGE_SIZE) || 1
    );
    let dateList: DateDropdownModel[] = $state(data.dateList || []);
    let timeList: BookingSlotModel[] = $state(data.timeList || []);
    const totalSessionCount: number = $derived(clientSessionList.reduce((acc, session) => acc + session.count, 0));
    let status: 'Upcoming' | 'Past' = $state('Upcoming');
    let selectedBookingId: string | null = $state(null);
    let reschedulePopup: HTMLDialogElement | null = $state(null);
    let selectedRemark: string | null = $state(null);
    let viewRemarkPopup: HTMLDialogElement | null = $state(null);
    let error: string | null = $state(null);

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

    let paymentHeaders: TableHeaderModel[] = $state([
        { name: 'Package', key: 'package', isSortable: true, sortOrder: null },
        { name: 'Session Type', key: 'sessionTypeName', isSortable: true, sortOrder: null },
        { name: 'Amount (RM)', key: 'amount', isCurrency: true, isSortable: true, sortOrder: null },
        { name: 'Payment Method', key: 'paymentMethod', isSortable: true, sortOrder: null },
        { name: 'Status', key: 'status', isSortable: true, sortOrder: null },
        { name: 'Date', key: 'createdAt', isDate: true, isSortable: true, sortOrder: null },
    ]);

    let paymentPagination: PaginationModel = $derived({
        page: Math.floor(paymentSkip / paymentTake) + 1,
        pageSize: paymentTake,
        totalItems: paymentTotalCount,
        totalPages: Math.ceil(paymentTotalCount / paymentTake) == 0 ? 1: Math.ceil(paymentTotalCount / paymentTake),
        onPageChange: async (page: number) => {
            paymentSkip = (page - 1) * paymentTake;
            await getPaymentData();
        },
    });

    // functions
    const viewRemarksAction: TableActionModel = {
        color: 'one',
        name: 'Remarks',
        action: (row: any) => {
            selectedRemark = row.remarks || null;
            
            if (viewRemarkPopup) {
                viewRemarkPopup.showModal();
            }
        }
    }

    const cancelAction: TableActionModel = {
        color: 'two',
        name: 'Cancel',
        action: async (row: any) => {
            const ok = window.confirm(
                `Are you sure you want to cancel your therapy session? This action cannot be undone.`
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

                window.location.reload();
            } catch (err) {
                alertMessage.set('Network error while cancelling booking');
            }
        }
    }

    const bookAgainAction: TableActionModel = {
        color: 'one',
        name: 'Book Again',
        action: async (row: any) => {
            goto('/booking');
        }
    }

    const rescheduleAction: TableActionModel = {
        color: 'one',
        name: 'Reschedule',
        action: (row: any) => {
            selectedBookingId = row.id;
            if (reschedulePopup) {
                reschedulePopup.showModal();
            }
        }
    }

    const downloadAction: TableActionModel = {
        color: 'one',
        name: 'Download',
        action: (row: any) => {
			if (row.invoiceUrl) {
				window.open(row.invoiceUrl, '_blank', 'noopener');
			} else {
				alertMessage.set('Invoice link is not available yet. Please contact customer service for assistance.');
			}
        }
    }

    const getBookingData = async () => {
        const body: GetBookingListingRequestModel = {
            skip: bookingSkip,
            take: bookingTake,
            orderBy: bookingHeaders.find(h => h.sortOrder)?.key || 'startTime',
            isOrderByDesc: bookingHeaders.find(h => h.sortOrder)?.sortOrder === 'desc',
            status: status,
        };

        const response = await fetch('/api/v1/clients/' + client.id + '/bookings', {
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

        bookings = data.data;
        totalBookingsCount = data.totalCount;
        bookingSkip = data.skip;
        bookingTake = data.take;
    }

    const getPaymentData = async () => {
        const body: BaseListingRequestModel = {
            skip: paymentSkip,
            take: paymentTake,
            orderBy: paymentHeaders.find(h => h.sortOrder)?.key || 'startTime',
            isOrderByDesc: paymentHeaders.find(h => h.sortOrder)?.sortOrder === 'desc',
        };

        const response = await fetch('/api/v1/clients/' + client.id + '/payments', {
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

        payments = data.data;
        paymentTotalCount = data.totalCount;
        paymentSkip = data.skip;
        paymentTake = data.take;
    }

    const bookingDynamicActions = (row: any) => {
        switch (row.status) {
            case BookingStatus.Confirmed:
                return [cancelAction, rescheduleAction, viewRemarksAction];
            case BookingStatus.Completed:
                return [bookAgainAction, viewRemarksAction];
            default:
                return [viewRemarksAction];
        }
    }

    const paymentDynamicActions = (row: any) => {
        return [downloadAction];
    }

    const onTabChange = async (tab: string) => {
        if (tab === 'Upcoming Sessions') {
            status = 'Upcoming';
        } else {
            status = 'Past';
        }

        // Reset mobile pagination when switching tabs
        mobileBookingPage = 1;

        await getBookingData();
    }; 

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

    const onPaymentSort = async (header: TableHeaderModel) => {
        for (const h of paymentHeaders) {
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
	};

    const onCustomEnhance = () => {
        return async (event: any) => {
            if (event?.result?.data?.error) {
                error = event?.result?.data?.error;
                return;
            }

            error = null;
            reschedulePopup?.close();
            window.location.reload();
        };
    };

    function handleBookNow() {
        guardedAction(() => goto(`/booking?clientId=${effectiveClientId}`));
    }

    function guardedAction(callback: () => void) {
        if (!isAllowBooking) {
            const reminderBtn = document.getElementById("reminderButton") as HTMLButtonElement;
            reminderBtn?.click();
            return;
        }
        callback();
    }

    function handleTopUp() {
        guardedAction(() => goto('/packages'));
    }

    function handleAddUser() {
        guardedAction(() => goto('/forms?mode=add'));
    }

    async function handleEditProfile() {
        isEditMode = true;
        
        // Fetch client data based on currently selected client
        try {
            const response = await fetch(`/api/v1/clients/${effectiveClientId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error('Failed to fetch client data:', response.statusText, errorData);
                alertMessage.set(errorData.errorMessage || 'Failed to load client data');
                return;
            }

            // handleResponse returns the data directly (not wrapped)
            const clientData = await response.json();

            // Pre-populate form with fetched client data
            name = clientData.name || "";
            email = clientData.email || "";
            phoneNumber = clientData.phoneNumber || "";
            gender = clientData.gender || "";
            nationality = clientData.nationality || "";
            location = clientData.location || "";
            ic = clientData.ic || "";
            occupation = clientData.occupation || "";
            reason = clientData.reasonForService || "";
            // For edit mode, preferredLanguage is a string (not array)
            preferredLanguage = clientData.preferredLanguage || "";
            eContactName = clientData.emergencyContactName || "";
            eContactNumber = clientData.emergencyContactPhone || "";
            eContactRelationship = clientData.emergencyContactRelationship || "";
            heardAboutUs = clientData.heardAboutUs || "";
            heardAboutUsOther = "";
        } catch (err) {
            console.error('Error fetching client data:', err);
            alertMessage.set('Failed to load client data');
            return;
        }
        
        clientDetailsPopup?.showModal();
    }

    function handleClientSwitch() {
        if (!selectedClientId) {
            displayName = client.name ?? "";
            displayEmail = client.email ?? "";
            displayPhoneNumber = client.phoneNumber ?? "";

            isAllowBooking = !!(client.consentFormURL && client.isFormFilled);
        } else {
            const sub = subClientList.find(s => s.clientId === selectedClientId);
            if (sub) {
                displayName = sub.fullName ?? "";
                displayEmail = sub.email ?? "";
                displayPhoneNumber = sub.phoneNumber ?? "";

                isAllowBooking = !!(sub.isConsentFormSigned && sub.isDetailsFormFilled);
            }
        }
    }

    // Generate temp password: MMM + first letters of name + YYYY
    function generatePassword(name: string) {
        const now = new Date();
        const month = now.toLocaleString("en-US", { month: "short" }).toUpperCase(); // MMM
        const year = now.getFullYear();

        // get first letter of each word in name
        const initials = name
        .split(" ")
        .filter(Boolean)
        .map((n) => n[0].toUpperCase())
        .join("");

        return `${month}${initials}${year}`;
    }

    function handleNameInput() {
        password = generatePassword(name);
    }

    let response: any;
    let hideTimer: any;


    async function submitForm() {
        try {
            const formData = new FormData();

            // Edit profile mode - use effectiveClientId (currently selected client)
            formData.append('clientId', effectiveClientId);
            formData.append('ic', ic);
            if (gender) formData.append('gender', gender);
            if (nationality) formData.append('nationality', nationality);
            if (location) formData.append('location', location);
            if (occupation) formData.append('occupation', occupation);
            if (reason) formData.append('reasonForService', reason);
            if (typeof preferredLanguage === 'string' && preferredLanguage) {
                formData.append('preferredLanguage', preferredLanguage);
            }
            if (eContactName) formData.append('emergencyContactName', eContactName);
            if (eContactNumber) formData.append('emergencyContactPhone', eContactNumber);
            if (eContactRelationship) formData.append('emergencyContactRelationship', eContactRelationship);
            if (heardAboutUs) formData.append('heardAboutUs', heardAboutUs);

            const res = await fetch(`?/updateProfile`, {
                method: 'POST',
                body: formData
            });

            const result = await res.json();

            response = JSON.parse(result.data);
            showToastMessage(response[2]);

            // reset modal state
            if (response[1] == true) {
                clientDetailsPopup?.close();
                window.location.reload();
            }
        } catch (err) {
            showToastMessage(response?.[2] ?? "Failed to update profile");
            console.error(err);
        }
    }

    function handleSignNow() {
        window.location.href = `/forms?clientId=${effectiveClientId}`;
    }

    function showToastMessage(msg: string) {
        toastMessage = msg;
        showToast = true;
        isHiding = false;

        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => {
            isHiding = true;
            hideTimer = setTimeout(() => (showToast = false), 300);
        }, 3000);
    }

	async function submitChangePassword() {
		changePasswordError = "";
		if (!currentPassword || !newPassword || !confirmPassword) {
			changePasswordError = "All fields are required";
			return;
		}
		if (newPassword.length < 6) {
			changePasswordError = "Password must be at least 6 characters";
			return;
		}
		if (newPassword !== confirmPassword) {
			changePasswordError = "Passwords do not match";
			return;
		}
		try {
			const formData = new FormData();
			formData.append('currentPassword', currentPassword);
			formData.append('newPassword', newPassword);
			formData.append('confirmPassword', confirmPassword);
			const res = await fetch('?/changePassword', {
				method: 'POST',
				body: formData
			});
			const result = await res.json();
			const response = JSON.parse(result.data);
			if (response[1] === true) {
				showToastMessage(response[2]);
				currentPassword = "";
				newPassword = "";
				confirmPassword = "";
				changePasswordPopup?.close();
			} else {
				changePasswordError = response[2] || "Failed to change password";
			}
		} catch (err) {
			changePasswordError = "An error occurred. Please try again.";
			console.error(err);
		}
	}

</script>

<style>
    /* Desktop table styles */
    th {
        text-align: left;
        padding-left: 0;
        padding-right: 40px;
        border-right: solid 2px var(--color-primary);
        font-weight: 700;
    }

    td {
        padding-left: 40px;
        font-weight: 700;
        color: var(--color-primary-light);
    }

    /* Chat box popover styles */
    .chat-box-container {
        margin-left: 12px;
        margin-top: 10px;
        overflow: visible;
        width: 220px;
    }

    .chat-box-pointer {
        position: absolute;
        left: -12px;
        top: 0px;
        width: 0;
        height: 0;
        border-bottom: 14px solid transparent;
        border-right: 14px solid var(--color-primary);
        content: "";
    }

    .chat-box-pointer::before {
        position: absolute;
        left: 4px;
        top: 2px;
        width: 0;
        height: 0;
        border-bottom: 10px solid transparent;
        border-right: 10px solid white;
        content: "";
    }

    /* Modal button styles */
    .add-user-modal-buttons .btn-cancel {
        background: #eee;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 8px;
        cursor: pointer;
    }

    .add-user-modal-buttons .btn-submit {
        background: var(--color-primary, #4f46e5);
        color: white;
        border: none;
        padding: 0.5rem 1rem;
        border-radius: 8px;
        cursor: pointer;
    }

    /* Toast notification styles */
    .toast {
        position: fixed;
        right: 1rem;
        background: var(--color-primary-lighter, #4f46e5);
        color: white;
        border-radius: 8px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.2);
        font-weight: 600;
        z-index: 99999;
        animation: slideIn 0.3s ease-out forwards;
        padding: 30px;
        font-size: 20px;
    }

    .toast-hide {
        animation: slideOut 0.3s ease-in forwards;
    }

    /* Scrollbar hide utility */
    .scrollbar-hide {
        -ms-overflow-style: none;
        scrollbar-width: none;
    }

    .scrollbar-hide::-webkit-scrollbar {
        display: none;
    }

    /* Toast animations */
    @keyframes slideIn {
        from {
            opacity: 0;
            transform: translateX(100%);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }

    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100%);
        }
    }
</style>

<div class="flex justify-center">
    <div class="px-4 md:px-32 lg:px-[10vw] w-full max-w-none">
        <div id="profile-header" class="flex flex-col justify-start items-start gap-4 md:gap-5 mb-8 md:mb-12">
            <svg class="w-16 h-auto md:w-[122px]" viewBox="0 0 122 70" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M5.865 61.7695H108.377C109.785 61.7695 111.135 62.3288 112.13 63.3242C113.126 64.3197 113.685 65.6698 113.685 67.0775V67.2385C113.685 67.9164 113.416 68.5666 112.936 69.0459C112.457 69.5252 111.807 69.7945 111.129 69.7945H2.952C2.2741 69.7945 1.62397 69.5252 1.14463 69.0459C0.665288 68.5666 0.395996 67.9164 0.395996 67.2385C0.395996 65.7881 0.972193 64.397 1.99783 63.3714C3.02347 62.3457 4.41453 61.7695 5.865 61.7695Z" fill="#897157"/>
                <path d="M89.34 20.5611C89.2231 20.5612 89.108 20.5323 89.005 20.4771C88.8805 20.4103 88.7786 20.3082 88.7121 20.1836C88.6456 20.0591 88.6173 19.9176 88.631 19.7771L89.241 13.1771L85.765 15.9531C85.6166 16.0708 85.4275 16.1248 85.2393 16.1032C85.0511 16.0815 84.8792 15.986 84.7615 15.8376C84.6437 15.6892 84.5897 15.5001 84.6114 15.3119C84.633 15.1237 84.7286 14.9518 84.877 14.8341L89.661 11.0121C89.7703 10.9243 89.9032 10.8709 90.0428 10.8583C90.1825 10.8458 90.3227 10.8748 90.446 10.9416C90.5692 11.0085 90.67 11.1102 90.7356 11.2341C90.8013 11.358 90.8289 11.4985 90.815 11.6381L90.207 18.2211L93.626 15.4381C93.7732 15.3187 93.9617 15.2627 94.1502 15.2824C94.3387 15.3021 94.5116 15.3959 94.631 15.5431C94.7503 15.6903 94.8063 15.8788 94.7866 16.0673C94.7669 16.2558 94.6732 16.4287 94.526 16.5481L89.793 20.4011C89.6651 20.5053 89.5049 20.5618 89.34 20.5611Z" fill="#897157"/>
                <path d="M97.795 13.6895C97.6713 13.6893 97.5498 13.6569 97.4424 13.5956C97.335 13.5344 97.2453 13.4462 97.1822 13.3399C97.1191 13.2335 97.0847 13.1126 97.0824 12.9889C97.0801 12.8653 97.1099 12.7432 97.169 12.6345L101.298 4.9785L95.544 6.56951C95.3611 6.61977 95.1658 6.59532 95.0009 6.50155C94.8361 6.40778 94.7152 6.25237 94.665 6.06951C94.6147 5.88664 94.6392 5.6913 94.7329 5.52645C94.8267 5.36161 94.9821 5.24077 95.165 5.19051L102.53 3.15451C102.665 3.11735 102.808 3.12071 102.941 3.16416C103.074 3.20762 103.192 3.28926 103.279 3.39893C103.366 3.50859 103.419 3.64145 103.431 3.78095C103.443 3.92045 103.414 4.06044 103.347 4.18351L99.229 11.8215L104.923 10.1895C105.104 10.1432 105.295 10.1693 105.457 10.2621C105.618 10.355 105.737 10.5073 105.788 10.6865C105.839 10.8658 105.818 11.0579 105.73 11.2219C105.641 11.3859 105.492 11.5089 105.314 11.5645L97.991 13.6645C97.9271 13.6819 97.8611 13.6903 97.795 13.6895Z" fill="#897157"/>
                <path d="M120.355 11.6517C120.337 11.6517 120.318 11.6517 120.299 11.6517L110.713 10.9027C110.573 10.8911 110.439 10.8386 110.329 10.7517C110.219 10.6648 110.136 10.5474 110.092 10.4141C110.048 10.2807 110.044 10.1373 110.081 10.0018C110.118 9.86621 110.193 9.74446 110.299 9.65165L118.871 2.12265L110.928 1.42765C110.739 1.41134 110.564 1.32063 110.442 1.17548C110.32 1.03033 110.261 0.842619 110.277 0.653652C110.293 0.464685 110.384 0.289937 110.529 0.16785C110.674 0.0457643 110.862 -0.0136596 111.051 0.00265117L120.66 0.843655C120.799 0.856633 120.931 0.910065 121.04 0.997356C121.15 1.08465 121.231 1.20198 121.274 1.33489C121.317 1.4678 121.321 1.61046 121.284 1.74529C121.247 1.88012 121.172 2.00122 121.067 2.09365L112.511 9.60865L120.411 10.2247C120.595 10.2385 120.768 10.3234 120.891 10.4615C121.014 10.5996 121.079 10.7802 121.072 10.9652C121.065 11.1502 120.986 11.3252 120.853 11.4534C120.719 11.5816 120.541 11.6531 120.356 11.6527L120.355 11.6517Z" fill="#897157"/>
                <g clip-path="url(#clip0_328_352)">
                    <path d="M89.1901 20.5603C89.0701 20.5603 88.9601 20.5303 88.8601 20.4803C88.7401 20.4103 88.6301 20.3103 88.5701 20.1903C88.5001 20.0703 88.4801 19.9203 88.4901 19.7803L89.1001 13.1803L85.6201 15.9603C85.4701 16.0803 85.2801 16.1303 85.0901 16.1103C84.9001 16.0903 84.7301 15.9903 84.6101 15.8403C84.4901 15.6903 84.4401 15.5003 84.4601 15.3103C84.4801 15.1203 84.5801 14.9503 84.7301 14.8303L89.5101 11.0103C89.6201 10.9203 89.7501 10.8703 89.8901 10.8603C90.0301 10.8503 90.1701 10.8803 90.2901 10.9403C90.4101 11.0103 90.5101 11.1103 90.5801 11.2303C90.6501 11.3503 90.6701 11.4903 90.6601 11.6303L90.0501 18.2103L93.4701 15.4303C93.6201 15.3103 93.8101 15.2503 93.9901 15.2703C94.1801 15.2903 94.3501 15.3803 94.4701 15.5303C94.5901 15.6803 94.6501 15.8703 94.6301 16.0503C94.6101 16.2403 94.5201 16.4103 94.3701 16.5303L89.6401 20.3803C89.5101 20.4803 89.3501 20.5403 89.1901 20.5403V20.5603Z" fill="#897157"/>
                    <path d="M97.65 13.6904C97.53 13.6904 97.4 13.6604 97.3 13.6004C97.19 13.5404 97.1 13.4504 97.04 13.3404C96.98 13.2304 96.94 13.1104 96.94 12.9904C96.94 12.8704 96.97 12.7404 97.03 12.6404L101.16 4.98041L95.41 6.57041C95.23 6.62041 95.03 6.60041 94.87 6.50041C94.71 6.41041 94.58 6.25041 94.53 6.07041C94.48 5.89041 94.5 5.69041 94.6 5.53041C94.69 5.37041 94.85 5.24041 95.03 5.19041L102.39 3.15041C102.53 3.11041 102.67 3.12041 102.8 3.15041C102.93 3.19041 103.05 3.28041 103.14 3.38041C103.23 3.49041 103.28 3.62041 103.29 3.76041C103.3 3.90041 103.27 4.04041 103.21 4.16041L99.09 11.8004L104.78 10.1704C104.96 10.1204 105.15 10.1504 105.31 10.2404C105.47 10.3304 105.59 10.4904 105.64 10.6604C105.69 10.8404 105.67 11.0304 105.58 11.2004C105.49 11.3604 105.34 11.4904 105.16 11.5404L97.84 13.6404C97.78 13.6604 97.71 13.6704 97.64 13.6604L97.65 13.6904Z" fill="#897157"/>
                    <path d="M120.21 11.6503H120.15L110.56 10.9003C110.42 10.8903 110.29 10.8403 110.18 10.7503C110.07 10.6603 109.99 10.5503 109.94 10.4103C109.9 10.2803 109.89 10.1303 109.93 10.0003C109.97 9.86033 110.04 9.74033 110.15 9.65033L118.72 2.12033L110.78 1.42033C110.59 1.40033 110.42 1.31033 110.29 1.17033C110.17 1.02033 110.11 0.840333 110.12 0.650333C110.14 0.460333 110.23 0.290333 110.37 0.160333C110.52 0.0403329 110.7 -0.0196671 110.89 -0.00966709L120.5 0.830333C120.64 0.840333 120.77 0.900333 120.88 0.980333C120.99 1.07033 121.07 1.18033 121.11 1.32033C121.15 1.45033 121.16 1.60033 121.11 1.73033C121.07 1.86033 121 1.99033 120.89 2.08033L112.33 9.60033L120.23 10.2203C120.41 10.2303 120.59 10.3203 120.71 10.4603C120.83 10.6003 120.9 10.7803 120.89 10.9603C120.89 11.1403 120.8 11.3203 120.67 11.4503C120.54 11.5803 120.36 11.6503 120.17 11.6503H120.21Z" fill="#897157"/>
                    <path d="M105.3 62.7303C115.1 62.3703 117.85 41.4903 115.48 38.4903C105.41 25.7603 83.5 23.3503 78.52 20.7103C69.95 16.1503 61.77 8.25032 49.74 5.36032C26.15 -0.319684 8.26004 12.4803 2.84004 33.4103C-0.129961 44.8803 3.41004 63.4603 16.49 62.7303H105.31H105.3Z" fill="#BE9170"/>
                    <path d="M37.1499 49.0999C35.1599 49.9799 34.6899 52.2999 34.4699 54.4999C33.9999 59.2099 35.2199 63.3099 37.9399 62.7399C40.1599 62.2799 41.0299 57.1899 40.9399 55.1099C40.6799 48.8899 38.1799 48.6399 37.1599 49.0899L37.1499 49.0999Z" fill="#9B7456"/>
                    <path d="M54.7699 36.6802C56.4899 37.0602 58.2899 37.2602 60.0399 36.9702C62.4399 36.5702 64.6399 35.2202 65.9799 33.3302C67.3099 31.4302 67.7699 29.0202 67.1999 26.8102C67.0899 26.4102 66.9499 26.0002 66.6399 25.7102C66.0099 25.1302 65.0099 25.2402 64.1399 25.3902C61.9699 25.7602 59.7699 26.1402 57.7699 26.9902C55.7699 27.8402 53.9499 29.2602 53.1199 31.1602C52.2899 33.0602 52.3799 36.1502 54.7699 36.6802Z" fill="#9B7456"/>
                    <path d="M71.12 61.5602C70.7 59.7602 71.53 57.7402 73.07 56.7502C74.61 55.7702 76.7 55.8502 78.2 56.9002C79.69 57.9502 80.51 59.8902 80.3 61.7302C77.12 61.7002 73.96 61.6702 71.13 61.5502L71.12 61.5602Z" fill="#9B7456"/>
                    <path d="M90.98 62.7302C89.83 57.3602 88.09 45.7202 90.87 38.7302C93.21 32.8702 107.48 30.0002 111.68 34.3002C113.15 35.8102 115.1 37.2902 115.84 39.2202C116.7 41.4702 116.1 48.0202 114.73 52.3102C113.35 56.6002 111.15 61.8602 106.26 62.4202C104.19 62.6502 93.73 62.5802 90.98 62.7302Z" fill="#9B7456"/>
                    <path d="M73.78 45.43C58.19 45.13 63.53 32.26 74.49 34.31C75.32 37.3 78.12 38.74 80.6 38.46C82.18 41.65 80.89 45.57 73.79 45.43H73.78Z" fill="#9B7456"/>
                    <path d="M80.4399 39.1798C79.0499 39.1798 77.6499 38.8198 76.5199 38.1498C75.0799 37.2998 74.0899 35.9698 73.7999 34.5198C73.7199 34.1198 73.9799 33.7498 74.3599 33.6698C74.7499 33.5898 75.1199 33.8498 75.1999 34.2398C75.3999 35.2798 76.1399 36.2498 77.2399 36.8898C78.3599 37.5498 79.8499 37.8398 81.2399 37.6798C81.6399 37.6398 81.9799 37.9198 82.0299 38.3198C82.0699 38.7198 81.7999 39.0798 81.3999 39.1298C81.0799 39.1698 80.7599 39.1798 80.4499 39.1798H80.4399Z" fill="#3D2B1C"/>
                    <path d="M104.75 45.5503C104.49 45.5503 104.25 45.4103 104.11 45.1503C103.39 43.7203 101.24 42.5103 97.7299 41.5603C97.3499 41.4603 97.1199 41.0603 97.2299 40.6703C97.3299 40.2803 97.7199 40.0503 98.0999 40.1603C102.07 41.2403 104.45 42.6503 105.38 44.4903C105.56 44.8503 105.42 45.2803 105.07 45.4703C104.96 45.5203 104.86 45.5503 104.74 45.5503H104.75Z" fill="#3D2B1C"/>
                    <path d="M112.54 44.7103C112.43 44.7103 112.34 44.6803 112.23 44.6403C111.88 44.4703 111.73 44.0403 111.9 43.6703C112.69 41.9603 114.08 40.4103 115.69 39.4303C116.02 39.2203 116.47 39.3403 116.66 39.6803C116.86 40.0203 116.75 40.4703 116.41 40.6803C114.45 41.8703 113.49 43.6003 113.17 44.3003C113.05 44.5603 112.79 44.7103 112.53 44.7103H112.54Z" fill="#3D2B1C"/>
                    <path d="M98.2699 59.9496C97.9199 59.9496 97.6199 59.6895 97.5599 59.3195C97.5099 58.9195 97.7799 58.5596 98.1699 58.4995C102.75 57.8595 106.39 56.5495 107.92 54.9795C108.25 54.6295 109.09 52.5596 109.59 49.1096C109.64 48.7096 110.01 48.4395 110.39 48.4995C110.78 48.5495 111.05 48.9296 110.99 49.3296C110.54 52.4796 109.69 55.2295 108.92 56.0195C106.42 58.5795 100.7 59.6296 98.3599 59.9496H98.2599H98.2699Z" fill="#3D2B1C"/>
                    <path d="M111.94 58.7396C111.84 58.7396 111.74 58.7196 111.64 58.6696C110.23 57.9996 108.99 56.9596 108.06 55.6796C107.82 55.3596 107.89 54.8996 108.21 54.6596C108.53 54.4196 108.97 54.4896 109.21 54.8096C110 55.8996 111.04 56.7696 112.25 57.3496C112.6 57.5196 112.76 57.9496 112.59 58.3096C112.47 58.5696 112.21 58.7296 111.95 58.7296L111.94 58.7396Z" fill="#3D2B1C"/>
                    <path d="M57.8101 38.0198C56.6301 38.0198 55.5001 37.8298 54.5601 37.4298C53.1701 36.8398 52.3101 35.8298 52.0501 34.5198C51.6301 32.3198 52.2001 30.2898 53.6901 28.6298C56.3601 25.6798 61.9601 24.1498 67.6001 24.8298C67.9901 24.8798 68.2701 25.2398 68.2301 25.6398C68.1901 26.0398 67.8201 26.3198 67.4401 26.2798C62.2201 25.6498 57.1101 26.9898 54.7401 29.6198C53.5501 30.9298 53.1201 32.4898 53.4501 34.2398C53.6101 35.0598 54.1601 35.6898 55.1101 36.0798C57.1701 36.9598 60.7301 36.5598 62.7101 35.2198C63.0401 34.9898 63.4801 35.0898 63.7001 35.4298C63.9201 35.7598 63.8201 36.2098 63.5001 36.4398C61.9801 37.4698 59.8201 38.0198 57.8001 38.0198H57.8101Z" fill="#3D2B1C"/>
                    <path d="M37.01 63.5095C36.63 63.5095 36.32 63.1995 36.3 62.8195C36.28 62.4195 36.58 62.0795 36.98 62.0595C38.17 62.0095 39.19 60.5195 39.72 58.1095C40.47 54.7095 39.89 50.7795 38.53 50.0495C37.79 49.6495 37.37 49.8395 37.24 49.9095C36.74 50.1495 35.79 51.0995 35.11 54.6295C35.03 55.0295 34.66 55.2795 34.27 55.2095C33.88 55.1295 33.63 54.7495 33.71 54.3595C34.32 51.1395 35.27 49.2595 36.61 48.5995C37.15 48.3395 38.03 48.1495 39.18 48.7695C41.4 49.9795 41.91 54.7295 41.09 58.4395C40.4 61.5795 38.92 63.4395 37.02 63.5295H36.98L37.01 63.5095Z" fill="#3D2B1C"/>
                    <path d="M35.8801 50.61C35.5201 50.61 35.2001 50.32 35.1701 49.94C34.5001 41.8 27.3401 39.23 23.1301 38.42C22.7401 38.35 22.4901 37.97 22.5701 37.57C22.6401 37.17 23.0101 36.91 23.4001 36.99C31.3501 38.51 36.0401 43.06 36.6001 49.81C36.6401 50.22 36.3401 50.57 35.9501 50.59H35.8901L35.8801 50.61Z" fill="#3D2B1C"/>
                    <path d="M80.11 62.4396H80C79.61 62.3796 79.35 62.0096 79.41 61.6096C79.92 58.2096 77.52 57.2496 75.24 56.6096C74.54 56.4096 74.16 56.3096 73.93 55.9796L73.89 55.9096C72.14 53.4096 67.26 47.2096 59.79 43.5596C59.44 43.3896 59.29 42.9596 59.45 42.5896C59.62 42.2296 60.04 42.0796 60.39 42.2496C68.12 46.0196 73.17 52.4096 75 55.0196C75.13 55.0596 75.39 55.1396 75.6 55.1996C77.38 55.6896 81.56 56.8596 80.81 61.8296C80.76 62.1896 80.46 62.4496 80.1 62.4496L80.11 62.4396Z" fill="#3D2B1C"/>
                    <path d="M11.4001 27.1698C11.2901 27.1698 11.1601 27.1398 11.0601 27.0798C10.7201 26.8798 10.5901 26.4398 10.7801 26.0898C11.3701 24.9998 12.0501 23.9398 12.7901 22.9498C13.0301 22.6298 13.4801 22.5698 13.7901 22.8098C14.1001 23.0498 14.1601 23.5098 13.9201 23.8298C13.2201 24.7698 12.5801 25.7598 12.0201 26.7898C11.8901 27.0298 11.6501 27.1698 11.3901 27.1698H11.4001Z" fill="#3D2B1C"/>
                    <path d="M15.4 20.9805C15.27 20.9805 15.14 20.9405 15.02 20.8705C14.68 20.6505 14.59 20.2005 14.8 19.8705C15.45 18.8105 16.18 17.7905 16.97 16.8505C17.23 16.5405 17.68 16.5105 17.98 16.7705C18.28 17.0305 18.32 17.4905 18.06 17.8005C17.31 18.6905 16.62 19.6505 16.01 20.6505C15.88 20.8705 15.64 20.9905 15.41 20.9905L15.4 20.9805Z" fill="#3D2B1C"/>
                    <path d="M10.6301 22.3702C10.5001 22.3702 10.3601 22.3302 10.2301 22.2402C9.90009 22.0202 9.82009 21.5702 10.0401 21.2302C10.7001 20.2202 11.4201 19.2602 12.1701 18.3602C12.4301 18.0502 12.8801 18.0202 13.1801 18.2802C13.4801 18.5402 13.5201 19.0002 13.2601 19.3102C12.5501 20.1702 11.8701 21.0902 11.2301 22.0502C11.0901 22.2602 10.8701 22.3702 10.6401 22.3702H10.6301Z" fill="#3D2B1C"/>
                    <path d="M69.56 36.9697C69.27 36.5897 69.36 35.7397 70.39 35.5597C71.51 35.3597 71.87 36.2697 71.78 36.5797C71.54 37.3897 69.85 37.3397 69.57 36.9797L69.56 36.9697Z" fill="#EDAE84"/>
                    <path d="M36.69 62.1C31.84 62.39 26.98 62.64 22.13 62.69C19.22 62.72 16.01 62.83 13.25 61.72C5.08 58.44 2.47 48.37 2.52 40.44C2.57 31.06 6.35 21.68 13.07 15.1C19.86 8.46001 29.31 4.81001 38.76 4.63001C49.69 4.42001 59.24 9.42001 68.13 15.3C72.72 18.34 77.23 21.46 82.48 23.27C87.73 25.08 93.65 26.27 99.06 28.43C101.71 29.48 104.3 30.69 106.82 32.04C109.11 33.26 111.5 34.53 113.36 36.37C115.48 38.47 115.97 40.9 115.6 43.8C115.23 46.7 114.6 49.54 113.79 52.32C113.11 54.67 112.27 57.12 110.64 59C109.01 60.88 106.44 61.9 103.91 62.1C101.61 62.29 99.25 61.87 96.95 61.75C90.44 61.4 83.91 61.4 77.39 61.4C67.26 61.4 57.13 61.52 47.01 61.67C44.1 61.71 41.18 61.76 38.27 61.81C37.31 61.83 37.3 63.33 38.27 63.31C49.72 63.12 61.17 62.95 72.63 62.91C80.16 62.88 87.71 62.86 95.23 63.17C97.52 63.27 99.81 63.56 102.1 63.64C106.83 63.8 111.11 61.87 113.37 57.59C114.61 55.24 115.32 52.6 115.94 50.02C116.6 47.27 117.33 44.27 117.23 41.42C117.05 36.1 112.14 33.22 107.97 30.96C102.71 28.11 97.12 25.87 91.36 24.26C88.45 23.45 85.5 22.75 82.64 21.75C79.78 20.75 76.96 19.25 74.33 17.59C69.38 14.49 64.66 11.05 59.45 8.37001C54.6 5.87001 49.45 4.02001 44.01 3.39001C34.3 2.26001 24.1 4.81001 16.17 10.54C8.24001 16.27 3.02 25.07 1.5 34.68C0.200004 42.88 1.24 52.78 7.09 59.13C9.52 61.76 12.59 63.49 16.13 63.95C20.33 64.49 24.67 64.17 28.89 63.99C31.49 63.88 34.09 63.76 36.69 63.61C37.65 63.55 37.66 62.05 36.69 62.11V62.1Z" fill="#3D2B1C"/>
                </g>
                <defs>
                    <clipPath id="clip0_328_352">
                        <rect width="120.16" height="64.25" fill="white" transform="translate(1)"/>
                    </clipPath>
                </defs>
            </svg>

            <div class="flex flex-col gap-4 w-full md:flex-row md:justify-between md:items-center md:gap-8">
                <div class="flex-1 min-w-0">
                    <div class="flex flex-row justify-start items-center gap-2">
                        <h1 class="text-xl md:text-3xl leading-tight">Welcome back, <span class="font-bold wrap-break-word">{client.name}</span></h1>
                    </div>
                    <div class="flex flex-row justify-start items-center gap-2 mt-1">
                        <h2 class="text-base md:text-2xl">You have <span class="underline text-primary-lighter">{totalSessionCount} Sessions</span> Remaining.</h2>
                    </div>
                </div>

                <div class="flex flex-col items-stretch gap-3 w-full md:flex-row md:items-center md:w-auto">
                    {#if subClientList.length > 0}
                        <select class="w-full md:w-52 py-3 px-4 rounded-lg border-2 border-primary bg-tertiary text-sm md:text-base" bind:value={selectedClientId} onchange={handleClientSwitch}>
                            {#each subClientList as option}
                                <option value="{option.clientId}">{option.fullName}</option>
                            {/each}
                        </select>
                    {/if}

                    <button onclick={handleBookNow} class="w-full md:w-auto whitespace-nowrap bg-primary-lighter text-white border border-primary rounded-2xl py-2.5 px-5 md:py-3 md:px-6 font-bold text-base md:text-lg hover:bg-primary-light transition-all">
                        Book Now
                    </button>
                </div>
            </div>

            {#if totalSessionCount < 3}
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-linear-to-r from-[#fffde7] to-[#fef9e7] rounded-2xl p-4 md:p-5 w-full">
                <div class="flex items-start gap-3 flex-1">
                    <span class="shrink-0 bg-primary-lighter text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">!</span>
                    <p class="text-sm md:text-lg text-primary leading-relaxed">
                    You're doing great on your therapy journey. To keep the momentum going,
                    consider topping up your sessions so you won't miss a step.
                    </p>
                </div>

                <button onclick={handleTopUp} class="w-full md:w-auto shrink-0 bg-white border border-primary rounded-2xl py-2.5 px-6 font-bold text-base md:text-lg hover:bg-primary-lighter hover:text-white transition-all">
                    Top Up Now
                </button>
            </div>
            {/if}

        </div>

        <div class="w-full h-px bg-primary my-8 md:my-16"></div>

        <div id="profile-details" class="mb-10 md:mb-16">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 md:gap-4">
                <div class="flex flex-row justify-start gap-3">
                    <h2 class="text-xl md:text-3xl font-bold">Your Profile Details</h2>

                    {#if !isAllowBooking}
                        <div class="relative w-fit inline">
                            <button 
                                id="reminderButton"
                                popovertarget="chat-box-container" 
                                style="anchor-name:--anchor-1" 
                                aria-label="signup reminder">
                                <div class="badge bg-red-600 aspect-square rounded-full p-1 w-[20px] h-[20px] cursor-pointer">
                                    <svg class="w-full h-full" viewBox="0 0 4 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M0.380333 13.0271C0.454349 12.8528 0.560099 12.6938 0.692284 12.5582C0.835385 12.4258 1.001 12.3202 1.1813 12.2462C1.36593 12.1665 1.56527 12.1267 1.76632 12.1292C1.96107 12.1284 2.15382 12.1682 2.3323 12.2462C2.50776 12.3181 2.66715 12.4241 2.80123 12.5582C2.93531 12.6923 3.04141 12.8517 3.1133 13.0271C3.19148 13.2126 3.23128 13.4119 3.23031 13.6132C3.23329 13.8146 3.1934 14.0143 3.1133 14.1992C3.039 14.3677 2.93308 14.5205 2.80129 14.6492C2.6656 14.7813 2.50658 14.8871 2.3323 14.9612C2.15378 15.039 1.96106 15.0788 1.76632 15.0782C1.56527 15.0806 1.36593 15.0408 1.1813 14.9612C1.001 14.8871 0.835385 14.7815 0.692284 14.6492C0.551569 14.5178 0.441838 14.3568 0.370934 14.1778C0.300029 13.9988 0.269748 13.8063 0.282311 13.6142C0.275144 13.4139 0.308499 13.2142 0.380333 13.0271ZM2.9183 6.41016C2.91507 6.9905 2.88171 7.57028 2.81832 8.14716C2.75965 8.71382 2.68165 9.31882 2.58431 9.96216H0.964318C0.867651 9.31816 0.789642 8.71316 0.730309 8.14716C0.667741 7.57021 0.63439 6.99047 0.630333 6.41016V0.827148H2.91329L2.9183 6.41016Z" fill="white"/>
                                    </svg>
                                </div>
                            </button>

                            <div id="chat-box-container" class="chat-box-container dropdown dropdown-right" popover style="position-anchor:--anchor-1">
                                <div class="chat-box-pointer"></div>
                                <div class="chat-box bg-white border-2 border-primary rounded-lg rounded-tl-none px-4 py-2 flex flex-col justify-center items-center text-center gap-2">
                                    Reminder to sign your Consent Form BEFORE your session.
                                    <Button
                                        label="Sign Now"
                                        color="three"
                                        withBorder={false}
                                        isMinWidth={false}
                                        size="small"
                                        padding="small"
                                        isUrl={false}
                                        isNewTab={false}
                                        onClick={handleSignNow}
                                    ></Button>
                                </div>
                            </div>
                        </div>
                    {/if}
                </div>

                <div class="flex flex-col items-start gap-3 w-full md:w-auto">
                    <p class="text-sm md:text-sm text-primary-light">Booking for someone else?</p>
                    <button onclick={handleAddUser} class="w-full md:w-auto bg-white border border-primary rounded-2xl py-2.5 px-5 md:py-2.5 md:px-6 font-bold text-sm md:text-lg hover:bg-primary-lighter hover:text-white transition-all">
                        Add Dependent
                    </button>
                </div>
            </div>

            <!-- Edit Profile Modal -->
            <dialog bind:this={clientDetailsPopup} class="modal">
                <form method="post" class="modal-box w-[95vw] md:w-auto md:max-w-xl bg-white rounded-xl max-h-[90vh] overflow-y-auto">
                    <h2 class="text-center text-2xl mb-4">Edit Profile</h2>

                    <input type="hidden" name="clientId" value={client.id} />

                    <div class="mb-4">
                        <label for="gender">Gender <span class="text-red-600">*</span></label>
                        <select name="gender" id="gender" bind:value={gender} required>
                            <option value="">-- Select Gender --</option>
                            <option value={Gender.Male}>Male</option>
                            <option value={Gender.Female}>Female</option>
                            <option value={Gender.PreferNotToSay}>Prefer Not to Say</option>
                        </select>
                    </div>

                    <div class="mb-4">
                        <label for="nationality">Nationality <span class="text-red-600">*</span></label>
                        <select name="nationality" id="nationality" bind:value={nationality} required>
                            <option value="">-- Select Nationality --</option>
                            <option value="Malaysian">Malaysian</option>
                            <option value="Non-Malaysian">Non-Malaysian</option>
                        </select>
                    </div>

                    <div class="mb-4">
                        <label for="location">Location <span class="text-red-600">*</span></label>
                        <input type="text" name="location" id="location" bind:value={location} placeholder="Your Area" required />
                    </div>

                    <div class="mb-4">
                        <label for="ic">IC/Passport Number <span class="text-red-600">*</span></label>
                        <input type="text" name="ic" id="ic" bind:value={ic} placeholder="IC or Passport Number" required />
                    </div>

                    <div class="mb-4">
                        <label for="phoneNumber">Phone Number <span class="text-red-600">*</span></label>
                        <input type="tel" name="phoneNumber" id="phoneNumber" bind:value={phoneNumber} placeholder="+60123456789" required />
                    </div>

                    <div class="mb-4">
                        <label for="occupation">Occupation <span class="text-red-600">*</span></label>
                        <input type="text" name="occupation" id="occupation" bind:value={occupation} placeholder="therapist" required />
                    </div>

                    <div class="mb-4">
                        <label for="reason">Reason to seek psychological service</label>
                        <textarea name="reasonForService" id="reason" bind:value={reason} rows="4"></textarea>
                    </div>

                    <div class="mb-4">
                        <label for="languages">Preferred Spoken Language</label>
                        <select name="preferredLanguage" id="languages" bind:value={preferredLanguage}>
                            <option value="">Select Language</option>
                            <option value="English">English</option>
                            <option value="Mandarin">Mandarin</option>
                        </select>
                    </div>

                    <div class="mb-4">
                        <label for="eContactName">Emergency Contact Name</label>
                        <input
                            type="text"
                            name="emergencyContactName"
                            id="eContactName"
                            placeholder="Emergency Contact Name"
                            bind:value={eContactName}
                        />
                    </div>

                    <div class="mb-4">
                        <label for="eContactNumber">Emergency Contact Number</label>
                        <input type="tel" name="emergencyContactPhone" id="eContactNumber" bind:value={eContactNumber} placeholder="+60123456789" />
                    </div>

                    <div class="mb-4">
                        <label for="eContactRelationship">Emergency Contact Relationship</label>
                        <input
                            type="text"
                            name="emergencyContactRelationship"
                            id="eContactRelationship"
                            placeholder="e.g., Spouse, Parent, Sibling, Friend"
                            bind:value={eContactRelationship}
                        />
                    </div>

                    <div class="mb-4">
                        <label for="heardAboutUs">How did you know about us?</label>
                        <select name="heardAboutUs" id="heardAboutUs" bind:value={heardAboutUs}>
                            <option value="">-- Select --</option>
                            <option value="Instagram">Instagram</option>
                            <option value="Xiao Hong Shu 小红书">Xiao Hong Shu 小红书</option>
                            <option value="Facebook">Facebook</option>
                            <option value="Friends/Family">Friends/Family</option>
                            <option value="Ads">Ads</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    {#if heardAboutUs === 'Other'}
                        <div class="mb-4">
                            <label for="heardAboutUsOther">Please specify:</label>
                            <input type="text" name="heardAboutUsOther" id="heardAboutUsOther" bind:value={heardAboutUsOther} placeholder="How did you know about us?" />
                        </div>
                    {/if}

                    <div class="flex justify-end gap-3 add-user-modal-buttons">
                        <button type="button" class="btn-cancel" onclick={() => clientDetailsPopup?.close()}>
                            Cancel
                        </button>
                        <button type="button" class="btn-submit" onclick={submitForm}>
                            Save
                        </button>
                    </div>
                </form>

                <form method="dialog" class="modal-backdrop">
                    <button>close</button>
                </form>
            </dialog>

            {#if showToast}
            <div class="toast {isHiding ? 'toast-hide' : ''}">
                {toastMessage}
            </div>
            {/if}

			<!-- Change Password Modal -->
			<dialog bind:this={changePasswordPopup} class="modal">
				<form method="post" class="modal-box w-[95vw] md:w-auto md:max-w-md bg-white rounded-xl max-h-[90vh] overflow-y-auto">
					<h2 class="text-center text-2xl mb-4">Change Password</h2>

					<label class="block mb-4">
						Current Password <span class="text-red-600">*</span>
						<input
							type="password"
							name="currentPassword"
							bind:value={currentPassword}
							class="border p-2 rounded w-full"
							required
						/>
					</label>

					<label class="block mb-4">
						New Password <span class="text-red-600">*</span>
						<input
							type="password"
							name="newPassword"
							bind:value={newPassword}
							class="border p-2 rounded w-full"
							required
						/>
					</label>

					<label class="block mb-4">
						Confirm New Password <span class="text-red-600">*</span>
						<input
							type="password"
							name="confirmPassword"
							bind:value={confirmPassword}
							class="border p-2 rounded w-full"
							required
						/>
					</label>

					{#if changePasswordError}
						<div class="text-red-500 text-center mb-4">{changePasswordError}</div>
					{/if}

					<div class="flex justify-end gap-3 add-user-modal-buttons">
						<button type="button" class="btn-cancel" onclick={() => { changePasswordPopup?.close(); changePasswordError = ""; }}>
							Cancel
						</button>
						<button type="button" class="btn-submit" onclick={submitChangePassword}>
							Change Password
						</button>
					</div>
				</form>

				<form method="dialog" class="modal-backdrop">
					<button>close</button>
				</form>
			</dialog>

            <div class="flex flex-row flex-wrap justify-start items-center gap-3 md:gap-3 text-sm md:text-sm mt-6 md:mt-0 mb-6 md:mb-6">
                <button type="button" class="cursor-pointer hover:underline bg-transparent border-none p-0" onclick={handleEditProfile}>Edit Profile</button>
                <div class="text-primary-light">|</div>
                <button type="button" class="cursor-pointer hover:underline bg-transparent border-none p-0" onclick={() => changePasswordPopup?.showModal()}>Change Password</button>
            </div>

            <!-- Mobile: Stacked cards -->
            <div class="flex flex-col gap-4 md:hidden">
                <div class="flex flex-col gap-1 p-3 bg-tertiary/30 rounded-lg">
                    <span class="text-sm font-bold text-primary">Full Name</span>
                    <span class="text-base text-primary-light font-semibold wrap-break-word">{displayName}</span>
                </div>
                <div class="flex flex-col gap-1 p-3 bg-tertiary/30 rounded-lg">
                    <span class="text-sm font-bold text-primary">Email</span>
                    <span class="text-base text-primary-light font-semibold break-all">{displayEmail}</span>
                </div>
                <div class="flex flex-col gap-1 p-3 bg-tertiary/30 rounded-lg">
                    <span class="text-sm font-bold text-primary">Contact Phone</span>
                    <span class="text-base text-primary-light font-semibold">{displayPhoneNumber}</span>
                </div>
            </div>

            <!-- Desktop: Original table -->
            <table class="hidden md:table w-auto">
                <tbody>
                    <tr>
                        <th class="text-left pl-0 pr-12 border-r-2 border-primary font-bold py-4 whitespace-nowrap">Full Name</th>
                        <td class="pl-8 font-bold text-primary-light whitespace-nowrap text-left">{displayName}</td>
                    </tr>
                    <tr>
                        <th class="text-left pl-0 pr-12 border-r-2 border-primary font-bold py-4 whitespace-nowrap">Email</th>
                        <td class="pl-8 font-bold text-primary-light whitespace-nowrap text-left">{displayEmail}</td>
                    </tr>
                    <tr>
                        <th class="text-left pl-0 pr-12 border-r-2 border-primary font-bold py-4 whitespace-nowrap">Contact Phone</th>
                        <td class="pl-8 font-bold text-primary-light whitespace-nowrap text-left">{displayPhoneNumber}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div id="client-sessions" class="mb-10 md:mb-16">
            <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-8 mb-8 md:mb-12">
                {#each clientSessionList as session}
                    <div class="rounded-2xl p-4 md:p-5 bg-white border border-primary shadow-md flex flex-col justify-between min-h-[120px] md:min-h-40">
                        <h3 class="text-sm md:text-lg font-bold text-center leading-tight">{session.sessionTypeName}</h3>
                        <p class="text-3xl md:text-5xl font-bold text-center mt-auto">{session.count}</p>
                    </div>
                {/each}
            </div>
        </div>
      
        <div id="profile-booking" class="mb-16">
            <h2 class="text-xl md:text-3xl font-bold mb-6">Your Bookings</h2>
            <div class="flex flex-row justify-start iterms-center mb-6 overflow-hidden">
                 <div class="flex overflow-x-auto scrollbar-hide -mx-2 px-2 w-full">
                    <Tab
                        tabNames={['Upcoming Sessions', 'Past Sessions']}
                        tabSize="medium"
                        onSelect={onTabChange}
                    />
                </div>
            </div>
            <!-- Desktop: Table -->
            <div class="hidden md:block">
                <Table color="one" headers={bookingHeaders} data={bookings} dynamicActions={bookingDynamicActions} onSort={onBookingSort} pagination={bookingPagination}></Table>
            </div>
            <!-- Mobile: Cards (2 per page) -->
            <div class="md:hidden">
                <div class="space-y-3">
                    {#each mobileBookings as booking}
                        <div class="bg-white rounded-xl p-4 border border-primary shadow-sm">
                            <div class="flex justify-between items-start mb-3">
                                <span class="font-bold text-primary">{booking.clientName}</span>
                                <span class="text-xs px-2 py-1 rounded-full {booking.status === 'Confirmed' ? 'bg-green-500' : booking.status === 'Completed' ? 'bg-primary-lighter' : 'bg-gray-400'} text-white">{booking.status}</span>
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
                                    <button class="text-xs px-3 py-1.5 rounded-full bg-primary-lighter text-white font-medium" onclick={() => rescheduleAction.action(booking)}>Reschedule</button>
                                {:else if booking.status === 'Completed'}
                                    <button class="text-xs px-3 py-1.5 rounded-full bg-primary-lighter text-white font-medium" onclick={() => bookAgainAction.action(booking)}>Book Again</button>
                                {/if}
                                {#if booking.remarks}
                                    <button class="text-xs px-3 py-1.5 rounded-full bg-gray-100 text-primary font-medium" onclick={() => viewRemarksAction.action(booking)}>Remarks</button>
                                {/if}
                            </div>
                        </div>
                    {/each}
                </div>
                {#if bookings.length === 0}
                    <div class="text-center py-8 text-primary-lighter">No sessions found.</div>
                {/if}
                <!-- Mobile Pagination (2 cards per page) -->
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
        </div>
        <div class="w-full h-px bg-primary my-8 md:my-16"></div>
        <div id="profile-payment" class="mb-16">
            <h2 class="text-xl md:text-3xl font-bold mb-6">Your Payments</h2>
            <!-- Desktop: Table -->
            <div class="hidden md:block">
                <Table color="two" headers={paymentHeaders} data={payments} dynamicActions={paymentDynamicActions} onSort={onPaymentSort} pagination={paymentPagination}></Table>
            </div>
            <!-- Mobile: Cards (2 per page) -->
            <div class="md:hidden">
                <div class="space-y-3">
                    {#each mobilePayments as payment}
                        <div class="bg-white rounded-xl p-4 border border-primary shadow-sm">
                            <div class="flex justify-between items-start mb-3">
                                <span class="font-bold text-primary">{payment.package}</span>
                                <span class="text-xs px-2 py-1 rounded-full {payment.status === 'Success' ? 'bg-green-500' : payment.status === 'Pending' ? 'bg-yellow-500' : 'bg-gray-400'} text-white">{payment.status}</span>
                            </div>
                            <div class="text-sm text-primary-light space-y-1">
                                <p><span class="font-medium">Session Type:</span> {payment.sessionTypeName}</p>
                                <p><span class="font-medium">Amount:</span> RM {payment.amount}</p>
                                <p><span class="font-medium">Payment:</span> {payment.paymentMethod}</p>
                                <p><span class="font-medium">Date:</span> {new Date(payment.createdAt).toLocaleDateString()}</p>
                            </div>
                            <!-- Action button -->
                            <div class="flex flex-wrap gap-2 mt-3 pt-3 border-t border-primary-lighter">
                                <button class="text-xs px-3 py-1.5 rounded-full bg-primary-lighter text-white font-medium" onclick={() => downloadAction.action(payment)}>Download Invoice</button>
                            </div>
                        </div>
                    {/each}
                </div>
                {#if payments.length === 0}
                    <div class="text-center py-8 text-primary-lighter">No payments found.</div>
                {/if}
                <!-- Mobile Pagination (2 cards per page) -->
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
        </div>
    </div>
</div>

<dialog bind:this={viewRemarkPopup} class="modal">
    <div class="modal-box bg-white rounded-xl">
        <h2 class="text-center text-2xl mb-4">Booking Remarks</h2>
        {#if selectedRemark}
            <textarea class="min-h-[200px]" name="note" id="note" disabled bind:value={selectedRemark}></textarea>
        {/if}
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>

<dialog bind:this={reschedulePopup} class="modal">
    <div class="modal-box bg-white rounded-xl">
        <h2 class="text-center text-2xl mb-4">Reschedule Booking</h2>
        <form method="POST" action="?/reschedule" use:enhance={onCustomEnhance}>
            <input type="hidden" bind:value={selectedBookingId} name="id" id="id">
            <div class="mb-4">
				<label for="date">Date</label>
				<select name="date" id="date" onchange={changeDate}>
					{#each dateList as date}
						<option value={date.date}>{date.day} - {date.date.toLocaleDateString()}</option>
					{/each}
				</select>
			</div>
            <div class="mb-4">
				<label for="startTime">Time</label>
				<select name="startTime" id="startTime">
					{#each timeList as time}
						<option value={time.time} disabled={!time.isAvailable}>{time.label}</option>
					{/each}
				</select>
			</div>
            <div class="flex justify-center items-center">
                <Button
                    label="Reschedule"
                    color="three"
                    size="medium"
                    padding="small"
                    isUrl={false}
                    isNewTab={false}
                    type="submit"
                ></Button>
            </div>
            {#if error}
                <div class="text-red-500 text-center mt-4">
                    {error}
                </div>
            {/if}
        </form>     
    </div>
    <form method="dialog" class="modal-backdrop">
        <button>close</button>
    </form>
</dialog>
