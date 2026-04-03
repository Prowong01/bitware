// request models
export interface CreateCompanyBankDetailsRequestModel {
	bankName: string;
	accountNumber: string;
	accountName: string;
}

export interface UpdateCompanyBankDetailsRequestModel {
	bankName: string;
	accountNumber: string;
	accountName: string;
}

export interface UpdateCompanyProfileRequestModel {
	logoAttachmentId?: string;
	companyName: string;
	companyRegistrationNumber: string;
	emailAddress: string;
	contactNumber: string;
	companyAddress: string;
	currency: string;
}

export interface UpdateDocumentPrefixSettingsRequestModel {
	projectPrefix?: string;
	quotationPrefix?: string;
	varianceOrderPrefix?: string;
	clientInvoicePrefix?: string;
	clientPaymentPrefix?: string;
	vendorInvoicePrefix?: string;
	vendorPaymentPrefix?: string;
}

// response models
export interface CompanyBankDetailsListingResponseModel {
	id: string;
	bankName: string;
	accountNumber: string;
	accountName: string;
	isDefault: boolean;
}

export interface CompanyBankDetailsResponseModel {
	id: string;
	bankName: string;
	accountNumber: string;
	accountName: string;
	isDefault: boolean;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface CompanyProfileResponseModel {
	id: string;
	logoAttachmentId?: string;
	logoUrl: string;
	companyName: string;
	companyRegistrationNumber: string;
	emailAddress: string;
	contactNumber: string;
	companyAddress: string;
	currency: string;
}

export interface DocumentPrefixSettingsResponseModel {
	id: string;
	projectPrefix: string;
	quotationPrefix: string;
	varianceOrderPrefix: string;
	clientInvoicePrefix: string;
	clientPaymentPrefix: string;
	vendorInvoicePrefix: string;
	vendorPaymentPrefix: string;
}

// sub models

// extended models for UI
export interface TenantDropdownModel {
	id: string;
	fullName: string;
	isAdmin: boolean;
}
