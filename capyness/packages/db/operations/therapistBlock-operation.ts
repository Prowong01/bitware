import { type TherapistLeave, therapistLeaves } from '../schema/therapistBlock';
import type { NewTherapistBlockModel, TherapistBlockModel } from '../models/therapistBlock-model';
import { db } from '../';
import { and, eq, gt, lt } from 'drizzle-orm';
import type { BookingSlotCountModel } from '../models/booking-model';
import { LeavePeriod, type LeaveType } from '../models/enum';
import { nowUtc, malaysiaToUtc, utcToMalaysia } from '../utils/date';

const SLOT_START_HOUR = 10;
const SLOT_END_HOUR = 18;
const AM_LEAVE_START_HOUR = 10;
const AM_LEAVE_END_HOUR = 14;
const BREAK_HOUR = 14;
const PM_LEAVE_START_HOUR = 15;
const PM_LEAVE_END_HOUR = 19;
const SLOT_START_MINUTE = SLOT_START_HOUR * 60; // 600 minutes (10:00 AM)
const SLOT_END_MINUTE = SLOT_END_HOUR * 60; // 1080 minutes (6:00 PM)
const BREAK_MINUTE = BREAK_HOUR * 60; // 840 minutes (2:00 PM)

export const getBaseTherapistBlockQuery = () => {
    return db
        .select({
            id: therapistLeaves.id,
            therapistId: therapistLeaves.therapistId,
            leaveType: therapistLeaves.leaveType,
            startTime: therapistLeaves.startTime,
            endTime: therapistLeaves.endTime,
            reason: therapistLeaves.reason
        })
        .from(therapistLeaves)
}

export const checkExistingTherapistBlock = async (therapistId: string, date: Date, leavePeriod: LeavePeriod) => {
    let startTimeNumber: number = AM_LEAVE_START_HOUR;
    let endTimeNumber: number = AM_LEAVE_END_HOUR;

    if (leavePeriod == LeavePeriod.AM) {
        startTimeNumber = AM_LEAVE_START_HOUR;
        endTimeNumber = AM_LEAVE_END_HOUR;
    } else if (leavePeriod == LeavePeriod.PM) {
        startTimeNumber = PM_LEAVE_START_HOUR;
        endTimeNumber = PM_LEAVE_END_HOUR;
    }

    const startUtc = malaysiaToUtc(new Date(date.getFullYear(), date.getMonth(), date.getDate(), startTimeNumber));
    const endUtc = malaysiaToUtc(new Date(date.getFullYear(), date.getMonth(), date.getDate(), endTimeNumber));

    const existingBlock = await db.select()
        .from(therapistLeaves)
        .where(and(
            eq(therapistLeaves.therapistId, therapistId),
            eq(therapistLeaves.isDeleted, false),
            eq(therapistLeaves.startTime, startUtc),
            eq(therapistLeaves.endTime, endUtc)
        ))
        .execute();

    return existingBlock.length > 0;
}

export const getTherapistBlockByTherapistId = async (therapistId: string) => {
    const query = getBaseTherapistBlockQuery();
    const therapistBlocks = await query
        .where(and(
            eq(therapistLeaves.therapistId, therapistId),
            eq(therapistLeaves.isDeleted, false)
        ))
        .execute();

    const result: TherapistBlockModel[] = therapistBlocks.map(block => ({
        id: block.id,
        therapistId: block.therapistId,
       date: utcToMalaysia(block.startTime), // daily date
        startTime: utcToMalaysia(block.startTime),
        endTime: utcToMalaysia(block.endTime),
        leaveType: block.leaveType,
        reason: block.reason ?? null
    }));

    return result;
}

export const insertTherapistBlock = async (model: NewTherapistBlockModel, tx: any = null) => {
    let startTimeNumber: number = AM_LEAVE_START_HOUR;
    let endTimeNumber: number = AM_LEAVE_END_HOUR;

    if (model.leavePeriod == LeavePeriod.AM) {
        startTimeNumber = AM_LEAVE_START_HOUR;
        endTimeNumber = AM_LEAVE_END_HOUR;
    } else if (model.leavePeriod == LeavePeriod.PM) {
        startTimeNumber = PM_LEAVE_START_HOUR;
        endTimeNumber = PM_LEAVE_END_HOUR;
    }

    const newTherapistBlock: TherapistLeave = {
        id: crypto.randomUUID(),
        therapistId: model.therapistId,
        leaveType: model.leaveType,
        startTime: malaysiaToUtc(new Date(model.date.getFullYear(), model.date.getMonth(), model.date.getDate(), startTimeNumber)),
        endTime: malaysiaToUtc(new Date(model.date.getFullYear(), model.date.getMonth(), model.date.getDate(), endTimeNumber)),
        isDeleted: false,
        createdAt: nowUtc(),
        reason: model.reason
    };

    if (tx) {
        // If a transaction is provided, use it to insert the new package
        await tx.insert(therapistLeaves).values(newTherapistBlock);
    } else {
        // If no transaction is provided, use the main db connection
        await db.insert(therapistLeaves).values(newTherapistBlock);
    }

    return newTherapistBlock;
}

export const deleteTherapistBlock = async (therapistBlockId: string, tx: any) => { 
    const therapistBlock = await db.select()
        .from(therapistLeaves)
        .where(and(
            eq(therapistLeaves.id, therapistBlockId),
            eq(therapistLeaves.isDeleted, false)
        ));

    if (therapistBlock.length === 0) {
        throw new Error('Therapist block not found');
    }

    therapistBlock[0].isDeleted = true;

    if (tx) {
        // If a transaction is provided, use it to update the therapist block
        await tx.update(therapistLeaves).set(therapistBlock[0]).where(eq(therapistLeaves.id, therapistBlockId));
    } else {
        // If no transaction is provided, use the main db connection
        await db.update(therapistLeaves).set(therapistBlock[0]).where(eq(therapistLeaves.id, therapistBlockId));
    }

    return true;
}

export const getAllTherapistBlocksByDate = async (date: Date) => {
    // date is already in UTC, convert to Malaysia time to get date components
    const dateMalaysia = utcToMalaysia(date);
    const year = dateMalaysia.getFullYear();
    const month = dateMalaysia.getMonth();
    const day = dateMalaysia.getDate();
    
    const startUtc = malaysiaToUtc(new Date(year, month, day, 0, 0, 0));
    const endUtc = malaysiaToUtc(new Date(year, month, day, 23, 59, 59));

    const therapistBlocks = await db.select()
        .from(therapistLeaves)
        .where(and(
            eq(therapistLeaves.isDeleted, false),
            gt(therapistLeaves.endTime, startUtc),
            lt(therapistLeaves.startTime, endUtc)
        ))
        .execute();

    const result: BookingSlotCountModel[] = []
    
    // Loop through business hours (10 AM - 6 PM) in 30-minute intervals
    for (let minutes = SLOT_START_MINUTE; minutes <= SLOT_END_MINUTE; minutes += 30) {
        const hour = Math.floor(minutes / 60);
        const minute = minutes % 60;

        // Create slot times in Malaysia time, then convert to UTC
        // Each slot is 30 minutes long
        const slotStart = malaysiaToUtc(new Date(year, month, day, hour, minute));
        const slotEnd = malaysiaToUtc(new Date(year, month, day, hour, minute + 30));

        // Count therapist blocks that overlap with this 30-minute slot
        const count = therapistBlocks.filter(block => block.startTime < slotEnd && block.endTime > slotStart).length;

        result.push({
            time: minutes,
            count: count
        });
    }

    return result;
}