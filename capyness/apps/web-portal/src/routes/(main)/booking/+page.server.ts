import type { DateDropdownModel } from "$lib/server/models/general-model";
import { getDateList } from "$lib/server/utils/get-date-list";
import { getSessionTypeDropdownList } from "@db/operations/sessionType-operation";
import type { PageServerLoad } from "./$types";
import type { SessionTypeDropdownModel, SessionTypeSelectionModel } from "@db/models/sessionType-model";
import { getClientSessionCount } from "@db/operations/clientSession-operation";
import type { ClientSessionModel } from "@db/models/clientSession-model";
import { redirect } from "@sveltejs/kit";
import { getClientByUserId, getSubClientDropdownList } from "@db/operations/client-operation";
import { getBookingTimeSlots } from "@db/operations/booking-operation";
import type { BookingSlotModel } from "@db/models/booking-model";
import type { SubClientListingModel } from "@db/models/client-model";
import { utcToMalaysia } from "@db/utils/date";

export const load: PageServerLoad = async (event) => {
    if (!event.locals.user) {
        return redirect(302, '/login');
    }

    const id = event.locals.user.id;
    
    // Get client details by ID
    const client = await getClientByUserId(id);
    if (!client) {
        return redirect(302, '/logout');
    }

    // Get client sub-users
    const subClientList: SubClientListingModel[] = await getSubClientDropdownList(id);

    // Get session type list
    const sessionTypeDropdown: SessionTypeDropdownModel[] = await getSessionTypeDropdownList();
    const sessionTypeList: SessionTypeSelectionModel[] = sessionTypeDropdown.map((type, index) => {
        let isSelected = false;
        
        if (index == 0) {
            isSelected = true; // Select the first session type by default
        }

        return {
            id: type.id,
            name: type.name,
            isSelected: isSelected,
            isOnline: type.isOnline,
            isInPerson: type.isInPerson
        };
    });

    // Get date list
    const dateList: DateDropdownModel[] = await getDateList();

    // Get initial time slots
    const now = new Date();
    const nowMalaysia = utcToMalaysia(now);
    const today = new Date(nowMalaysia);
    today.setHours(0, 0, 0, 0); // Reset time to start of the day in Malaysia time
    const timeList: BookingSlotModel[] = await getBookingTimeSlots(today);

    // Get client sessions
    const clientSessionList: ClientSessionModel[] = await getClientSessionCount(client.id);

    return {
        client: client,
        dateList: dateList,
        sessionTypeList: sessionTypeList,
        clientSessionList: clientSessionList,
        subClientList: subClientList,
        timeList: timeList
    };
}