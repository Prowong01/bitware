import { and, eq, gt, lt, or } from 'drizzle-orm';
import { db } from '../';
import { bookings, type Booking } from '../schema/booking';
import { clients, sessionTypes, therapists, users } from '../schema';
import type { BookingSlotCountModel, BookingSlotModel } from '../models/booking-model';
import { alias } from 'drizzle-orm/mysql-core';
import { getAllTherapistBlocksByDate } from './therapistBlock-operation';
import { getAllActiveTherapists } from './therapist-operation';
import { isToday } from 'date-fns';
import { BookingStatus } from '../models/enum';
import { nowUtc, utcToMalaysia, malaysiaToUtc } from '../utils/date';

const SLOT_START_HOUR = 10;
const SLOT_END_HOUR = 18;
const ADMIN_SLOT_END_HOUR = 18;
const ADMIN_SLOT_END_MINUTE_EXTRA = 30;
const BREAK_HOUR = 14;
const SLOT_START_MINUTE = SLOT_START_HOUR * 60; // 600 minutes (10:00 AM)
const SLOT_END_MINUTE = SLOT_END_HOUR * 60; // 1080 minutes (6:00 PM)
const ADMIN_SLOT_END_MINUTE = (ADMIN_SLOT_END_HOUR * 60) + ADMIN_SLOT_END_MINUTE_EXTRA; // 1110 minutes (6:30 PM)
const BREAK_MINUTE = BREAK_HOUR * 60; // 840 minutes (2:00 PM)

export const getBaseBookingQuery = () => {
    const clientUsers = alias(users, 'client_users');
    const therapistUsers = alias(users, 'therapist_users');
    return db.select({
        id: bookings.id,
        clientId: bookings.clientId,
        clientName: clientUsers.fullName,
        therapistId: bookings.therapistId,
        therapistName: therapistUsers.fullName,
        therapistCalendarColor: therapists.calendarColor,
        sessionTypeId: bookings.sessionTypeId,
        sessionTypeName: sessionTypes.name,
        mode: bookings.mode,
        date: bookings.date,
        startTime: bookings.startTime,
        endTime: bookings.endTime,
        status: bookings.status,
        remarks: bookings.remarks,
    })
    .from(bookings)
    .leftJoin(sessionTypes, eq(bookings.sessionTypeId, sessionTypes.id))
    .leftJoin(clients, eq(bookings.clientId, clients.id))
        .leftJoin(clientUsers, eq(clients.userId, clientUsers.id))
    .leftJoin(therapists, eq(bookings.therapistId, therapists.id))
        .leftJoin(therapistUsers, eq(therapists.userId, therapistUsers.id));
}

export const insertBooking = async (booking: Booking, tx: any = null) => {
    // Dates are already in UTC from frontend, store directly
    booking.createdAt = nowUtc();

    if (tx) {
        await tx.insert(bookings).values(booking).execute();
    } else {
        await db.insert(bookings).values(booking).execute();
    }

    return booking;
}

// Admin version - same business hours (10 AM - 6 PM) but allows past times
// Still checks therapist availability
export const getBookingTimeSlotsForAdmin = async (date: Date) => {
    // date is already in UTC
    const { getAllTherapistBlocksByDate } = await import('./therapistBlock-operation');
    const blockedSlots: BookingSlotCountModel[] = await getAllTherapistBlocksByDate(date);
    const blockedSlotsMap = new Map<number, number>();

    blockedSlots.forEach(slot => {
        blockedSlotsMap.set(slot.time, slot.count);
    });

    const existingBookings = await getAllBookingsByDate(date, ADMIN_SLOT_END_MINUTE);
    const existingBookingsMap = new Map<number, number>();

    existingBookings.forEach(slot => {
        existingBookingsMap.set(slot.time, slot.count);
    });

    // get Therapist Count
    const therapistCount = (await getAllActiveTherapists()).length;

    const bookingSlots: BookingSlotModel[] = [];

    // Loop through business hours 10 AM - 6:30 PM in 30-minute intervals
    // No restriction on past times for admin (unlike customer portal)
    for (let minutes = SLOT_START_MINUTE; minutes <= ADMIN_SLOT_END_MINUTE; minutes += 30) {
        const blockedCount = blockedSlotsMap.get(minutes) ?? 0;
        const existingCount = existingBookingsMap.get(minutes) ?? 0;
        const slot: BookingSlotModel = {
            time: minutes,
            label: getTimeLabel(minutes),
            // Check therapist availability for admin too
            // Admin can book past times (no isAfterCurrentTime check)
            isAvailable: (therapistCount - blockedCount - existingCount > 0)
        };

        bookingSlots.push(slot);
    }

    return bookingSlots;
}

// Customer version - restricted hours but no break hour
export const getBookingTimeSlots = async (date: Date) => {
    // date is already in UTC
    const blockedSlots: BookingSlotCountModel[] = await getAllTherapistBlocksByDate(date);
    const blockedSlotsMap = new Map<number, number>();

    blockedSlots.forEach(slot => {
        blockedSlotsMap.set(slot.time, slot.count);
    });

    const existingBookings = await getAllBookingsByDate(date, SLOT_END_MINUTE);
    const existingBookingsMap = new Map<number, number>();

    existingBookings.forEach(slot => {
        existingBookingsMap.set(slot.time, slot.count);
    });

    // get Therapist Count
    const therapistCount = (await getAllActiveTherapists()).length;

    const bookingSlots: BookingSlotModel[] = [];

    // Convert UTC date to Malaysia time for isToday check
    const dateMalaysia = utcToMalaysia(date);
    const now = utcToMalaysia(new Date());
    const currentMalaysiaMinutes = now.getHours() * 60 + now.getMinutes();
    const isTodayCheck = isToday(dateMalaysia);

    // Loop through 30-minute intervals
    for (let minutes = SLOT_START_MINUTE; minutes <= SLOT_END_MINUTE; minutes += 30) {
        // Break hour removed for customers - no longer skipping 2-3 PM

        const isAfterCurrentTime = !isTodayCheck || minutes > currentMalaysiaMinutes;
        const blockedCount = blockedSlotsMap.get(minutes) ?? 0;
        const existingCount = existingBookingsMap.get(minutes) ?? 0;
        const slot: BookingSlotModel = {
            time: minutes,
            label: getTimeLabel(minutes),
            isAvailable: isAfterCurrentTime && (therapistCount - blockedCount - existingCount > 0)
        };

        bookingSlots.push(slot);
    }

    return bookingSlots;
}

export const getAllBookingsByDate = async (date: Date, endMinute: number = SLOT_END_MINUTE) => {
    // date is already in UTC, create start/end of day in UTC
    const startOfDay = new Date(date);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setUTCHours(23, 59, 59, 999);

    // No conversion needed - dates are already UTC
    const allBookings = await db.select()
        .from(bookings)
        .where(and(
            eq(bookings.status, BookingStatus.Confirmed),
            gt(bookings.endTime, startOfDay),
            lt(bookings.startTime, endOfDay)
        ))
        .execute();

    const result: BookingSlotCountModel[] = [];
    
    // Convert UTC date to Malaysia time to get the date components (year, month, day)
    const dateMalaysia = utcToMalaysia(date);
    const year = dateMalaysia.getFullYear();
    const month = dateMalaysia.getMonth();
    const day = dateMalaysia.getDate();

    // Loop through business hours in 30-minute intervals
    for (let minutes = SLOT_START_MINUTE; minutes <= endMinute; minutes += 30) {
        const hour = Math.floor(minutes / 60);
        const minute = minutes % 60;

        // Create slot times in Malaysia time, then convert to UTC
        // Each slot is 30 minutes long
        const slotStart = malaysiaToUtc(new Date(year, month, day, hour, minute));
        const slotEnd = malaysiaToUtc(new Date(year, month, day, hour, minute + 30));

        // Count bookings that overlap with this 30-minute slot
        // Since bookings are 1 hour long, they may overlap multiple 30-minute slots
        const count = allBookings.filter(b => b.startTime < slotEnd && b.endTime > slotStart).length;

        result.push({
            time: minutes,
            count: count
        });
    }

    return result;
}

export const checkBookingByClientIdAndDateTime = async (clientId: string, startTime: Date) => {
    // startTime is already in UTC from frontend
    // Calculate endTime (1 hour after startTime)
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    // Check for overlapping bookings
    // Two bookings overlap if: booking.startTime < newEndTime AND booking.endTime > newStartTime
    const booking = await db.select()
        .from(bookings)
        .where(and(
            eq(bookings.clientId, clientId),
            lt(bookings.startTime, endTime),
            gt(bookings.endTime, startTime),
            or(
                eq(bookings.status, BookingStatus.Confirmed),
                eq(bookings.status, BookingStatus.CheckedIn)
            )
        ));
    
    return booking.length > 0;
}

export const checkBookingByTherapistIdAndDateTime = async (therapistId: string, startTime: Date) => {
    // startTime is already in UTC from frontend
    // Calculate endTime (1 hour after startTime)
    const endTime = new Date(startTime.getTime() + 60 * 60 * 1000);

    // Check for overlapping bookings
    // Two bookings overlap if: booking.startTime < newEndTime AND booking.endTime > newStartTime
    const booking = await db.select()
    .from(bookings)
    .where(and(
        eq(bookings.therapistId, therapistId),
        lt(bookings.startTime, endTime),
        gt(bookings.endTime, startTime),
        or(
        eq(bookings.status, BookingStatus.Confirmed),
        eq(bookings.status, BookingStatus.CheckedIn)
        )
    ));
    
    return booking.length > 0;
}

export const updateBooking = async (booking: Booking, tx: any = null) => {
    // Dates are already in UTC from frontend, store directly
    
    if (tx) {
        await tx.update(bookings).set(booking).where(eq(bookings.id, booking.id)).execute();
    } else {
        await db.update(bookings).set(booking).where(eq(bookings.id, booking.id)).execute();
    }

    return booking;
}

const getTimeLabel = (minutes: number): string => {
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour;
    const displayMinute = minute.toString().padStart(2, '0');
    return `${displayHour}:${displayMinute} ${period}`;
}