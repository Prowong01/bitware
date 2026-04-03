export enum Role {
    SUPERADMIN = 'superadmin',
    THERAPIST = 'therapist',
    USER = 'user',
}

export enum Gender {
    Male = 'Male',
    Female = 'Female',
    PreferNotToSay = 'Prefer Not to Say',
}

export enum Language 
{
    English = "English",
    Mandarin = "Mandarin",
    Malay = "Malay",
}

export enum LanguageCode
{
    English = "en",
    Mandarin = "zh-CN",
}

export enum BookingStatus {
    Confirmed = 'Confirmed',
    Rescheduled = 'Rescheduled',
    Canceled = 'Canceled',
    Completed = 'Completed',
    CheckedIn = 'Checked In',
}

export enum SessionMode {
    InPerson = 'In Person',
    Online = 'Online',
}

export enum LeaveType {
    AnnualLeave = 'AL',
    EmergencyLeave = 'EL',
    MedicalLeave = 'ML',
    Others = 'Others',
}

export enum LeavePeriod {
    AM = 'AM',
    PM = 'PM',
    FullDay = 'Full Day',
}

export enum PaymentMethod {
    CreditCard = "CreditCard",
    PayPal = "PayPal",
    BankTransfer = "BankTransfer"
}

export enum PaymentStatus {
    Pending = "Pending",
    Completed = "Completed",
    Failed = "Failed"
}