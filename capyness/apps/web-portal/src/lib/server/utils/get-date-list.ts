import { WeekDay } from "../models/enum";
import type { DateDropdownModel } from "../models/general-model";
import { utcToMalaysia } from "@db/utils/date";

export const getDateList = async () => {
    const result: DateDropdownModel[] = [];
    const now = new Date();
    const nowMalaysia = utcToMalaysia(now);
    
    // Calculate 24 hours from now - bookings must be at least 24 hours in the future
    const minBookingTime = new Date(nowMalaysia.getTime() + 24 * 60 * 60 * 1000);
    const minBookingDate = new Date(minBookingTime);
    minBookingDate.setHours(0, 0, 0, 0); // Start of the day that contains the 24-hour minimum
    
    // Set end date to 3 months from now (original behavior for maximum range)
    const endDate = new Date(nowMalaysia);
    endDate.setMonth(endDate.getMonth() + 3);
    endDate.setHours(0, 0, 0, 0);
    
    const current = new Date(minBookingDate);
    current.setHours(0, 0, 0, 0); // Start from the minimum booking date

    while (current <= endDate) {
        if (current.getDay() !== 0) {
            const dateModel: DateDropdownModel = {
                day: getWeekDay(current.getDay()),
                date: new Date(current), // This will be at 00:00
            }

            result.push(dateModel);
        };

        current.setDate(current.getDate() + 1);
        current.setHours(0, 0, 0, 0); // Ensure time is reset after increment
    }

    return result;
}

const getWeekDay = (day: number): WeekDay => {
    switch (day) {
        case 1: return WeekDay.Monday;
        case 2: return WeekDay.Tuesday;
        case 3: return WeekDay.Wednesday;
        case 4: return WeekDay.Thursday;
        case 5: return WeekDay.Friday;
        case 6: return WeekDay.Saturday;
        default: return WeekDay.Sunday; // Sunday is not included in the list
    }
}