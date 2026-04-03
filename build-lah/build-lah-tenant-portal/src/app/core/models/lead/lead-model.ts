import { FormControl } from '@angular/forms';
import { AttachmentResponseModel } from '../attachment/attachment-model';
import { ListingRequestModel } from '../base.model';
import { ActivityStatus, LeadSource, LeadStatus, PropertyType } from './enum';

// request models
export interface CreateLeadRequestModel {
	source: LeadSource;
	propertyType: PropertyType;
	property: CreateLeadPropertyModel;
	budget: number;
	status: LeadStatus;
	remark: string;
	handlerId: string;
	client: CreateLeadClientModel;
}

export interface UpdateLeadRequestModel {
	id: string;
	source: LeadSource;
	propertyType: PropertyType;
	property: UpdateLeadPropertyModel;
	budget: number;
	status: LeadStatus;
	remark: string;
	handlerId: string;
	client: UpdateLeadClientModel;
}

export interface GetLeadListingRequestModel extends ListingRequestModel {
	sources?: LeadSource[];
	statuses?: LeadStatus[];
	propertyTypes?: PropertyType[];
	handlerIds?: string[];
	clientIds?: string[];
	minBudget?: number;
	maxBudget?: number;
	fromDate?: Date;
	toDate?: Date;
}

export interface GetLeadActivityListingRequestModel extends ListingRequestModel {
	leadId: string;
	statuses?: ActivityStatus[];
	fromDate?: Date;
	toDate?: Date;
}

export interface CreateLeadActivityRequestModel {
	activityName: string;
	activityDate: Date;
	activityTime: string;
	status: ActivityStatus;
	attendeeIds: string[];
	activityLocation: string;
	activitySummaryLog: string;
}

export interface UpdateLeadActivityRequestModel {
	id: string;
	activityName: string;
	followUpDate: Date;
	followUpTime: string;
	status: ActivityStatus;
	attendeeIds: string[];
	activityLocation: string;
	notes: string;
}

export interface TransferLeadRequestModel {
	newHandlerId: string;
	remarks?: string;
}

// response models
export interface CreateLeadResponseModel {
	id: string;
	source: LeadSource;
	propertyType: PropertyType;
	propertyName: string;
	budget: number;
	status: LeadStatus;
	handlerName: string;
	clientName: string;
	createdAt: Date;
}

export interface GetLeadListingResponseModel {
	id: string;
	source: LeadSource;
	propertyType: PropertyType;
	propertyName: string;
	budget: number;
	status: LeadStatus;
	handlerName: string;
	clientName: string;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface GetLeadResponseModel {
	id: string;
	source: LeadSource;
	propertyType: PropertyType;
	property: GetPropertyResponseModel;
	budget: number;
	status: LeadStatus;
	remark: string;
	handler: GetHandlerResponseModel;
	client: GetClientResponseModel;
	activitiesCount: number;
	filesCount: number;
	photosCount: number;
	allPhotosCount: number;
	allDocumentsCount: number;
	allAttachmentsCount: number;
	allPhotos: AttachmentResponseModel[];
	allDocuments: AttachmentResponseModel[];
	createdAt: Date;
	modifiedAt?: Date;
}

export interface CreateLeadActivityResponseModel {
	id: string;
	leadId: string;
	activityName: string;
	activityDate: Date;
	activityTime: Date;
	status: ActivityStatus;
	attendeeIds: string[];
	activityLocation: string;
	activitySummaryLog: string;
	createdAt: Date;
}

export interface UpdateLeadActivityResponseModel {
	id: string;
	leadId: string;
	activityName: string;
	status: ActivityStatus;
	followUpDate: Date;
	followUpTime: Date;
	attendeeIds: string[];
	activityLocation: string;
	notes: string;
	photos: AttachmentResponseModel[];
	documents: AttachmentResponseModel[];
	createdAt: Date;
	modifiedAt?: Date;
}

export interface GetLeadActivityListingResponseModel {
	id: string;
	date: Date;
	activityName: string;
	status: ActivityStatus;
	attendees: AttendeeResponseModel[];
}

export interface AttendeeResponseModel {
	id: string;
	fullName: string;
}

export interface GetLeadActivityResponseModel {
	id: string;
	leadId: string;
	activityName: string;
	status: ActivityStatus;
	followUpDate: Date;
	followUpTime: string;
	attendees: AttendeeResponseModel[];
	activityLocation: string;
	notes: string;
	// photos: AttachmentResponseModel[];
	// documents: AttachmentResponseModel[];
	createdAt: Date;
	modifiedAt?: Date;
}

export interface TransferLeadResponseModel {
	leadId: string;
	previousHandler: GetHandlerResponseModel;
	newHandler: GetHandlerResponseModel;
	transferredAt: Date;
	remarks?: string;
}

// sub models
export interface CreateLeadPropertyModel {
	propertyName: string;
	address: string;
	country: string;
	postCode: string;
	city: string;
	state: string;
}

export interface UpdateLeadPropertyModel {
	id: string;
	propertyName: string;
	address: string;
	country: string;
	postCode: string;
	city: string;
	state: string;
}

export interface CreateLeadClientModel {
	name: string;
	ic: string;
	countryCode: string;
	phoneNumber: string;
	email: string;
}

export interface UpdateLeadClientModel {
	id: string;
	name: string;
	ic: string;
	countryCode: string;
	phoneNumber: string;
	email: string;
}

export interface GetPropertyResponseModel {
	id: string;
	propertyName: string;
	address: string;
	country: string;
	postCode: string;
	city: string;
	state: string;
}

export interface GetHandlerResponseModel {
	id: string;
	fullName: string;
	email: string;
	phoneNumber: string;
}

export interface GetClientResponseModel {
	id: string;
	name: string;
	email: string;
	ic: string;
	phoneNumber: string;
}

// UI models
export interface QuotationFormCategoryModel {
	categoryName: string;
	items: QuotationFormItemModel[];
	isExpanded: boolean;
}
export interface QuotationFormItemModel {
	itemName: FormControl<string>;
	quantity: FormControl<number>;
	unit: FormControl<string>;
	discount: FormControl<number>;
	rate: FormControl<number>;
	tax: FormControl<number>;
	amount: FormControl<number>;
}

export interface LeadActivityListingModel {
	id: string;
	date: Date;
	activityName: string;
	status: ActivityStatus;
	attendees: string;
}
