import { TagColor } from '../ui/enum';
import { TableTagModel } from '../ui/table';

export enum InvoiceStatus {
	Draft = 1,
	Issued = 2,
	PartiallyPaid = 3,
	FullyPaid = 4,
	Voided = 5,
}

export const InvoiceStatusDescription = {
	[InvoiceStatus.Draft]: 'Draft',
	[InvoiceStatus.Issued]: 'Issued',
	[InvoiceStatus.PartiallyPaid]: 'Partially Paid',
	[InvoiceStatus.FullyPaid]: 'Fully Paid',
	[InvoiceStatus.Voided]: 'Voided',
};

export const InvoiceStatusColorMapping: TableTagModel[] = [
	{ label: InvoiceStatusDescription[InvoiceStatus.Draft], color: TagColor.grey },
	{ label: InvoiceStatusDescription[InvoiceStatus.Issued], color: TagColor.blue },
	{ label: InvoiceStatusDescription[InvoiceStatus.PartiallyPaid], color: TagColor.orange },
	{ label: InvoiceStatusDescription[InvoiceStatus.FullyPaid], color: TagColor.green },
	{ label: InvoiceStatusDescription[InvoiceStatus.Voided], color: TagColor.red },
];

export enum PaymentMethod {
	Cash = 1,
	BankTransfer = 2,
	Cheque = 3,
	CreditCard = 4,
	OnlineBanking = 5,
	Other = 6,
}

export const PaymentMethodDescription = {
	[PaymentMethod.Cash]: 'Cash',
	[PaymentMethod.BankTransfer]: 'Bank Transfer',
	[PaymentMethod.Cheque]: 'Cheque',
	[PaymentMethod.CreditCard]: 'Credit Card',
	[PaymentMethod.OnlineBanking]: 'Online Banking',
	[PaymentMethod.Other]: 'Other',
};

export enum PaymentStageStatus {
	NotDue = 1,
	Due = 2,
	Overdue = 3,
	PartiallyPaid = 4,
	Paid = 5,
}

export const PaymentStageStatusDescription = {
	[PaymentStageStatus.NotDue]: 'Not Due',
	[PaymentStageStatus.Due]: 'Due',
	[PaymentStageStatus.Overdue]: 'Overdue',
	[PaymentStageStatus.PartiallyPaid]: 'Partially Paid',
	[PaymentStageStatus.Paid]: 'Paid',
};

export const PaymentStageStatusColorMapping: TableTagModel[] = [
	{ label: PaymentStageStatusDescription[PaymentStageStatus.NotDue], color: TagColor.grey },
	{ label: PaymentStageStatusDescription[PaymentStageStatus.Due], color: TagColor.red },
	{ label: PaymentStageStatusDescription[PaymentStageStatus.Overdue], color: TagColor.red },
	{
		label: PaymentStageStatusDescription[PaymentStageStatus.PartiallyPaid],
		color: TagColor.orange,
	},
	{ label: PaymentStageStatusDescription[PaymentStageStatus.Paid], color: TagColor.green },
];

export enum BudgetStatus {
	NotAvailable = 0,
	WithinBudget = 1,
	OverBudget = 2,
}

export const BudgetStatusDescription = {
	[BudgetStatus.NotAvailable]: 'N/A',
	[BudgetStatus.WithinBudget]: 'Within Budget',
	[BudgetStatus.OverBudget]: 'Over Budget',
};

export const BudgetStatusColorMapping: TableTagModel[] = [
	{ label: BudgetStatusDescription[BudgetStatus.NotAvailable], color: TagColor.grey },
	{ label: BudgetStatusDescription[BudgetStatus.WithinBudget], color: TagColor.green },
	{ label: BudgetStatusDescription[BudgetStatus.OverBudget], color: TagColor.red },
];
