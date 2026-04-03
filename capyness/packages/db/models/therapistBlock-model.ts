import { LeavePeriod, LeaveType } from "./enum";

export interface NewTherapistBlockModel {
    therapistId: string;
    date: Date;
    leaveType: LeaveType;
    leavePeriod: LeavePeriod;
    reason: string | null;
}

export interface TherapistBlockModel {
    id: string;
    therapistId: string;
    date: Date;
    startTime: Date;
    endTime: Date;
    leaveType: string;
    reason: string | null;
}