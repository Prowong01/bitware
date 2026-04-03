import type { Gender, Language } from "./enum";

export interface NewClientModel {
    userId: string
}

export interface UpdateClientModel {
    id: string;
    ic?: string;
    gender?: Gender | null;
    nationality?: string;
    location?: string;
    occupation?: string;
    reasonForService?: string;
    preferredLanguage?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string | null;
    emergencyContactRelationship?: string | null;
    consentFormURL?: string | null;
    signatureURL?: string | null;
    isDetailsFormFilled?: boolean;
    isConsentFormSigned?: boolean;
    therapistId?: string | null;
    hasPurchasedMentalHealthScreening?: boolean;
    hasPurchasedFirstTrial?: boolean;
    heardAboutUs?: string | null;
}

export interface ClientModel {
    id: string;
    name: string | null;
    gender: string | null;
    nationality: string | null;
    email: string | null;
    phoneNumber: string | null;
    therapist: string | null;
    consentFormStatus: boolean | null;
    createdAt: Date | null;
    parentUserId: string | null;
    parentName: string | null;
}

export interface ClientDetailsModel {
    id: string;
    name: string | null;
    ic: string | null;
    gender: string | null;
    nationality: string | null;
    location: string | null;
    occupation: string | null;
    reasonForService: string | null;
    preferredLanguage: string | null;
    email: string | null;
    phoneNumber: string | null;
    therapistId: string | null;
    therapist: string | null;
    emergencyContactName: string | null;
    emergencyContactPhone: string | null;
    emergencyContactRelationship: string | null;
    consentFormURL: string | null;
    signatureURL: string | null;
    detailsFormStatus: boolean | null;
    consentFormStatus: boolean | null; 
    isFormFilled?: boolean;
    isSubUser: boolean | null;
    parentUserId: string | null;
    hasPurchasedMentalHealthScreening: boolean | null;
    hasPurchasedFirstTrial: boolean | null;
    heardAboutUs: string | null;
}

export interface ClientListingRequestModel {
    page: number;
    pageSize: number;
    sortBy: string | null;
    sortOrder: 'asc' | 'desc' | null;
    search: string | null;
}

export interface ClientDropdownModel {
    id: string;
    therapistId: string | null;
    name: string | null;
}

export interface SubClientListingModel {
    id: string;
    clientId: string | null;
    fullName: string;
    email: string;
    phoneNumber: string | null;
    role: string;
    isSubUser: boolean;
    parentUserId: string | null;
    isDetailsFormFilled: boolean | null;
    isConsentFormSigned: boolean | null;
};