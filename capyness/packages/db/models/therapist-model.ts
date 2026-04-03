export interface TherapistModel {
    id: string;
    userId: string;
    imageURL: string | null;
    introduction1: string | null;
    introduction2: string | null;
    introduction3: string | null;
    professionalQualifications: string | null;
    professionalAffiliation: string | null;
    languages: string | null;
    calendarColor: string | null;
    name: string | null;
    email: string | null;
    phoneNumber: string | null;
    joinDate: Date | null;
}

export interface TherapistDetailsModel {
    id: string;
    userId: string;
    imageURL: string | null;
    introduction1: string | null;
    introduction2: string | null;
    introduction3: string | null;
    professionalQualifications: string | null;
    professionalAffiliation: string | null;
    languages: string | null;
    calendarColor: string | null;
    name: string | null;
    email: string | null;
    phoneNumber: string | null;
    joinDate: Date | null;
}

export interface TherapistDropdownModel {
    id: string;
    name: string | null;
}