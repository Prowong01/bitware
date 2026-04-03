import type { SessionMode } from "./enum";

export interface BookingSlotModel {
    time: number;
    label: string;
    isAvailable: boolean;
}

export interface BookingSlotCountModel {
    time: number
    count: number;
}

export interface BookingModel {
    id: string;
    clientId: string;
    clientName: string | null;
    therapistId: string;
    therapistName: string | null;
    therapistCalendarColor: string | null;
    sessionTypeId: string;
    sessionTypeName: string | null;
    mode: string;
    date: Date;
    startTime: Date;
    endTime: Date;
    status: string;
    remarks: string | null; // Optional field for additional notes or remarks
}

export interface AddBookingModel {
    clientId: string;
    sessionTypeId: string;
    startTime: Date; // Full UTC datetime
    endTime: Date; // Full UTC datetime
    mode: SessionMode;
    remarks: string; // Optional field for additional notes or remarks
}