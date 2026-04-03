import { from } from 'rxjs';
import { AttachmentResponseModel } from '../attachment/attachment-model';
import { ListingRequestModel } from '../base.model';
import { VarianceOrderSummaryModel } from '../project/project-model';
import { CompanyBankDetailsResponseModel } from '../tenant/tenant-model';
import { BudgetStatus, InvoiceStatus, PaymentMethod, PaymentStageStatus } from './enum';

// request models
export interface CreateClientInvoiceRequestModel {
	stageNumber: number;
	amountInvoiced: number;
	dueDate: Date;
	remarks: string;
}

export interface CreateClientPaymentRequestModel {
	contactName: string;
	amountReceived: number;
	paymentDate: Date;
	paymentMethod: PaymentMethod;
	depositTo?: string; // company bank details id
	transactionNumber: string;
	remarks: string;
	taxDeducted: boolean;
	paymentAttachment: File;
}

export interface CreatePaymentTermRequestModel {
	name: string;
	isDefault: boolean;
	stages: PaymentTermStageRequestModel[];
}

export interface CreateVendorInvoiceRequestModel {
	vendorId: string;
	categoryId?: string;
	dateInvoiced: Date;
	dueDate?: Date;
	lumpSumDiscountPercentage?: number;
	lumpSumDiscountAmount?: number;
	remarks: string;
	invoiceAttachment: File;
	saveAsDraft: boolean;
	rows: VendorInvoiceRowRequestModel[];
}

export interface CreateVendorPaymentRequestModel {
	paymentDate: Date;
	amountPaid: number;
	paymentMethod: PaymentMethod;
	transactionNumber: string;
	remarks: string;
	paymentAttachment: File;
}

export interface GetClientCollectionsRequestModel extends ListingRequestModel {
	projectId?: string;
	invoiceId?: string;
	fromDate?: Date;
	toDate?: Date;
	invoiceStatus?: InvoiceStatus;
}

export interface GetClientInvoicesRequestModel extends ListingRequestModel {
	status?: InvoiceStatus;
	isOverdue?: boolean;
	fromDate?: Date;
	toDate?: Date;
}

export interface GetClientPaymentsRequestModel extends ListingRequestModel {
	projectId?: string;
	fromDate?: Date;
	toDate?: Date;
}

export interface GetVendorInvoicesRequestModel extends ListingRequestModel {
	vendorId?: string;
	status?: InvoiceStatus;
	isOverdue?: boolean;
	fromDate?: Date;
	toDate?: Date;
}

export interface GetVendorPaymentsListingRequestModel extends ListingRequestModel {
	projectId?: string;
	vendorId?: string;
	invoiceId?: string;
	fromDate?: Date;
	toDate?: Date;
	invoiceStatus?: InvoiceStatus;
}

export interface GetPortfolioVendorPaymentsRequestModel extends ListingRequestModel {
	projectId?: string;
	vendorId?: string;
	invoiceId?: string;
	fromDate?: Date;
	toDate?: Date;
	invoiceStatus?: InvoiceStatus;
}

export interface PaymentTermStageRequestModel {
	stageNumber: number;
	milestone: string;
	percentage: number;
}

export interface UpdateClientInvoiceRequestModel {
	amountInvoiced: number;
	dueDate?: Date;
	remarks: string;
}

export interface UpdateClientPaymentRequestModel {
	contactName: string;
	paymentDue: Date;
	paymentMethod: PaymentMethod;
	depositTo?: string; // company bank details id
	transactionNumber: string;
	remarks: string;
	taxDeducted: boolean;
	file?: File;
}

export interface UpdateCostEstimateRequestModel {
	vendorQuoteReceived: number;
}

export interface UpdatePaymentTermRequestModel {
	name: string;
	isDefault: boolean;
	stages?: PaymentTermStageRequestModel[];
}

export interface UpdateVendorInvoiceRequestModel {
	vendorInvoiceId: string;
	categoryId?: string;
	dateInvoiced: Date;
	dueDate?: Date;
	lumpSumDiscountPercentage?: number;
	lumpSumDiscountAmount?: number;
	remarks: string;
	invoiceAttachment?: File;
	rows: VendorInvoiceRowRequestModel[];
}

export interface UpdateVendorPaymentRequestModel {
	paymentDate: Date;
	paymentMethod: PaymentMethod;
	transactionNumber: string;
	remarks: string;
	receiptAttachment?: File;
}

export interface VendorInvoiceRowRequestModel {
	rowNumber: number;
	itemName: string;
	itemDescription: string;
	quantity: number;
	rate: number;
	taxPercentage: number;
	rowAmount: number;
}

export interface VoidInvoiceRequestModel {
	reason: string;
}

export interface VoidPaymentRequestModel {
	reason: string;
}

export interface GetVendorInvoicesByVendorIdRequestModel extends ListingRequestModel {
	vendorId: string;
	projectId?: string;
	status?: InvoiceStatus;
	isOverdue?: boolean;
	fromDate?: Date;
	toDate?: Date;
}

// response models
export interface ClientCollectionListingResponseModel {
	id: string;
	projectCode: string;
	propertyName: string;
	clientName: string;
	stages: number;
	paymentMethod: PaymentMethod;
	amountReceived: number;
	transactionNumber: string;
	dateReceived: Date;
	status: PaymentStageStatus;
	projectId: string;
	invoiceId: string;
	invoiceNumber: string;
}

export interface ClientInvoiceListingResponseModel {
	id: string;
	projectCode: string;
	propertyName: string;
	clientName: string;
	stages: number;
	amountReceived: number;
	amountInvoiced: number;
	dateReceived?: Date;
	status: InvoiceStatus;
	projectId: string;
}

export interface ClientInvoiceResponseModel {
	id: string;
	projectId: string;
	projectName: string;
	projectTitle: string;
	clientName: string;
	quotationId: string;
	quotationNumber: string;
	invoiceNumber: string;
	status: InvoiceStatus;
	issuedDate?: Date;
	dueDate?: Date;
	amountInvoiced: number;
	amountReceived: number;
	outstandingAmount: number;
	remarks: string;
	voidReason?: string;
	createdAt: Date;
	modifiedAt?: Date;

	isOverdue: boolean;
	paymentPercentage: number;
	daysOverdue: number;

	paymentTermStage: PaymentTermStageResponseModel;
}

export interface ClientPaymentListingResponseModel {
	id: string;
	contactName: string;
	paymentMethod: PaymentMethod;
	amountReceived: number;
	paymentDate: Date;
}

export interface ClientPaymentResponseModel {
	id: string;
	clientInvoiceId: string;
	invoiceNumber: string;
	paymentNumber: string;
	contactName: string;
	paymentDate: Date;
	amountReceived: number;
	paymentMethod: PaymentMethod;
	companyBankDetails: CompanyBankDetailsResponseModel;
	transactionNumber: string;
	remarks: string;
	taxDeducted: boolean;
	creditApplied: number;
	receiptAttachmentId?: string;
	receiptAttachment: AttachmentResponseModel;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface NextInvoiceStageResponseModel {
	hasNextStage: boolean;
	stageNumber?: number;
	milestone: string;
	stagePercentage: number;
	totalStageAmount: number;
	totalInvoicedAmount: number;
	totalPaidAmount: number;
	outstandingAmount: number;
	suggestedInvoiceAmount: number;
	isFirstInvoiceForStage: boolean;
	existingInvoiceCount: number;
}

export interface PaymentTermListingResponseModel {
	id: string;
	name: string;
	isDefault: boolean;
	stageCount: number;
	stages: PaymentTermStageResponseModel[];
	createdAt: Date;
	modifiedAt?: Date;
}

export interface PortfolioDashboardResponseModel {
	totalContractValue: number;
	activeProjectsCount: number;
	totalPaymentReceived: number;
	totalNextPayment: number;
	totalPaymentNotDue: number;
	paymentReceivedPercentage: number;
	nextPaymentPercentage: number;
	paymentNotDuePercentage: number;
	projects: PortfolioProjectSummaryModel[];
}

export interface PaymentTermResponseModel {
	id: string;
	name: string;
	isDefault: boolean;
	stageCount: number;
	stages: PaymentTermStageResponseModel[];
	createdAt: Date;
	modifiedAt?: Date;
}

export interface PortfolioVendorPaymentListingResponseModel {
	id: string;
	invoiceNumber: string;
	amountInvoiced: number;
	amountPaid: number;
	status: InvoiceStatus;
	vendorName: string;
	projectCode: string;
	propertyName: string;
	paymentDate: Date;
}

export interface ProfitMarginDetailResponseModel {
	projectId: string;
	projectCode: string;
	projectName: string;
	totalContractValue: number;
	estimatedProfit: number;
	estimatedProfitMarginPercentage: number;
	actualProfit: number;
	actualProfitMarginPercentage: number;
	totalIncurredCostAcrossAll: number;
	categories: CategoryProfitMarginModel[];
}

export interface StatementOfAccountResponseModel {
	projectId: string;
	projectCode: string;
	projectName: string;
	totalContractValue: number;
	paymentDue: number;
	signedContractValue: number;
	varianceOrders: SoaVarianceOrderModel[];
	paymentStages: SoaPaymentStageModel[];
	generatedAt: Date;
	documentNumber: string;
	clientName: string;
	clientContract: string;
	clientAddress: string;
	consultantName: string;
	quotationNumber: string;
	companyName: string;
	companyRegistrationNumber: string;
	companyAddress: string;
	companyContact: string;
}

export interface VendorInvoiceListingResponseModel {
	id: string;
	projectId: string;
	projectCode: string;
	propertyName: string;
	vendorName: string;
	amountInvoiced: number;
	amountPaid: number;
	dateInvoiced: Date;
	status: InvoiceStatus;
}

export interface VendorInvoiceResponseModel {
	id: string;
	projectId: string;
	projectCode: string;
	projectName: string;
	vendorId: string;
	vendorName: string;
	categoryId?: string;
	categoryName?: string;
	vendorInvoiceNumber: string;
	dateInvoiced: Date;
	dueDate?: Date;
	subTotal: number;
	discountPercentage: number;
	discountAmount: number;
	totalTax: number;
	totalAmount: number;
	paidAmount: number;
	outstandingAmount: number;
	status: InvoiceStatus;
	attachmentId?: string;
	remarks: string;
	createdAt: Date;
	modifiedAt?: Date;
	rows: VendorInvoiceRowResponseModel[];
}

export interface PaymentTermStageResponseModel {
	id: string;
	stageNumber: number;
	milestone: string;
	percentage: number;
}

export interface VendorInvoiceRowResponseModel {
	id: string;
	rowNumber: number;
	itemName: string;
	itemDescription: string;
	quantity: number;
	rate: number;
	taxPercentage: number;
	taxAmount: number;
	subTotal: number;
	amount: number;
}

export interface VendorPaymentListingResponseModel {
	id: string;
	paymentMethod: PaymentMethod;
	amountPaid: number;
	paymentDate: Date;
	paymentCode: string;
	projectId: string;
	invoiceId: string;
}

export interface VendorPaymentResponseModel {
	id: string;
	vendorInvoiceId: string;
	invoiceNumber: string;
	paymentNumber: string;
	paymentDate: Date;
	amountPaid: number;
	paymentMethod: PaymentMethod;
	transactionNumber: string;
	remarks: string;
	receiptAttachment: AttachmentResponseModel;
	createdAt: Date;
	modifiedAt?: Date;
}

export interface ProjectPaymentDashboardResponseModel {
	projectId: string;
	projectCode: string;
	projectName: string;
	clientName: string;
	quotationNumber: string;
	personInCharge: string;
	wonDealDate: Date;
	projectValue: ProjectValueInfoModel;
	projectCollection: ProjectCollectionInfoModel;
	projectCashflow: ProjectCashflowInfoModel;
	profitMargin: ProjectProfitMarginInfoModel;
}

// sub models
export interface PortfolioProjectSummaryModel {
	projectId: string;
	projectCode: string;
	projectName: string;
	totalContractValue: number;
	paymentReceived: number;
	nextPayment: number;
	paymentNotDue: number;
	paymentReceivedPercentage: number;
	nextPaymentPercentage: number;
	paymentNotDuePercentage: number;
	outstandingAmount: number;
}

export interface CategoryProfitMarginModel {
	rowNumber: number;
	categoryId: string;
	scopeOfWork: string;
	displayOrder: number;
	quotationValue: number;
	budgetedCost: number;
	vendorQuoteReceived: number;
	budgetStatus: BudgetStatus;
	totalIncurredCost: number;
	profit: number;
	profitMarginPercentage: number;
}

export interface PaymentStageProgressModel {
	// Association with ProjectPaymentTermStage
	paymentTermStageId: string;
	stageNumber: number;
	milestone: string;
	percentage: number;
	amount: number;

	// Payment status
	status: PaymentStageStatus;
	invoiceAmount: number;
	outstandingAmount: number;

	// List of invoices for this stage (can be multiple)
	invoices: StageInvoiceInfoModel[];

	// Payment categorization (based on stage amount)
	paymentReceived: number;
	paymentDue: number;
	paymentNotDue: number;
}

export interface StageInvoiceInfoModel {
	invoiceId: string;
	invoiceNumber: string;
	status: InvoiceStatus;
	amountInvoiced: number;
	amountReceived: number;
	outstandingAmount: number;
}

export interface SoaVarianceOrderModel {
	id: string;
	code: string;
	description: string;
	amount: number;
	approvedDate: Date;
}

export interface SoaPaymentStageModel {
	stageNumber: number;
	stageName: string;
	percentage: number;
	amount: number;
	status: PaymentStageStatus;
	paidDate?: Date;
	dueDate?: Date;
	invoiceId?: string;
	invoiceNumber?: string;
	amountPaid: number;
	outstanding: number;
}

export interface ProjectValueInfoModel {
	signedContractValue: number;
	varianceOrders: VarianceOrderSummaryModel[];
}

export interface ProjectCollectionInfoModel {
	totalContractValue: number;
	paymentDue: number; // Sum of outstanding amounts from unpaid invoices
	paymentStages: PaymentStageProgressModel[];
}

export interface ProjectCashflowInfoModel {
	cashflowAmount: number;
	cashflowPercentage: number;
	totalPaidToContractors: number;
	totalReceivedFromClient: number;
}

export interface ProjectProfitMarginInfoModel {
	projectValue: number;
	projectCosting: number;
	projectProfitMargin: number;
	projectProfitMarginPercentage: number;
}
