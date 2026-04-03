import { WeekDay } from "../models/enum";
import type { DateDropdownModel } from "../models/general-model";
import { utcToMalaysia } from "@db/utils/date";

// Customer version - restricted dates (no Sundays, 3 months ahead)
// Note: Admin portal now uses calendar inputs instead of dropdowns
export const getDateList = async () => {
    const result: DateDropdownModel[] = [];
    const now = new Date();
    const nowMalaysia = utcToMalaysia(now);
    
    const current = new Date(nowMalaysia);
    current.setHours(0, 0, 0, 0); // Set to start of today in Malaysia time
    const endDate = new Date(nowMalaysia);
    endDate.setMonth(endDate.getMonth() + 3);
    endDate.setHours(0, 0, 0, 0); // Set to start of endDate in Malaysia time

    while (current <= endDate) {
        if (current.getDay() !== 0) {
            const dateModel: DateDropdownModel = {
                day: getWeekDay(current.getDay()),
                date: new Date(current), // This will be at 00:00 in Malaysia time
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
        case 0: return WeekDay.Sunday;
        case 1: return WeekDay.Monday;
        case 2: return WeekDay.Tuesday;
        case 3: return WeekDay.Wednesday;
        case 4: return WeekDay.Thursday;
        case 5: return WeekDay.Friday;
        case 6: return WeekDay.Saturday;
        default: return WeekDay.Sunday;
    }
}