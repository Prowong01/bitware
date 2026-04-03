import { TagColor } from '../ui/enum';
import { TableTagModel } from '../ui/table';

export enum DocumentType {
	Document = 1,
	Images = 2,
}

export const DocumentTypeDescription = {
	[DocumentType.Document]: 'Document',
	[DocumentType.Images]: 'Images',
};

export enum DocumentCategory {
	Drawings = 1,
	MaterialsAndFinishes = 2,
	FittingsAndLooseFurnitures = 3,
	ConstructionProgress = 4,
}

export const DocumentCategoryDescription = {
	[DocumentCategory.Drawings]: 'Drawings',
	[DocumentCategory.MaterialsAndFinishes]: 'Materials and Finishes',
	[DocumentCategory.FittingsAndLooseFurnitures]: 'Fittings and Loose Furnitures',
	[DocumentCategory.ConstructionProgress]: 'Construction Progress',
};

export enum ProjectStatus {
	Ongoing = 1,
	Completed = 2,
}

export const ProjectStatusDescription = {
	[ProjectStatus.Ongoing]: 'Ongoing',
	[ProjectStatus.Completed]: 'Completed',
};

export const ProjectStatusColorMapping: TableTagModel[] = [
	{ label: ProjectStatusDescription[ProjectStatus.Ongoing], color: TagColor.blue },
	{ label: ProjectStatusDescription[ProjectStatus.Completed], color: TagColor.green },
];

export enum QuotationStatus {
	Draft = 1,
	Submitted = 2,
	Approved = 3,
}

export const QuotationStatusDescription = {
	[QuotationStatus.Draft]: 'Draft',
	[QuotationStatus.Submitted]: 'Submitted',
	[QuotationStatus.Approved]: 'Approved',
};

export const QuotationStatusColorMapping: TableTagModel[] = [
	{ label: QuotationStatusDescription[QuotationStatus.Draft], color: TagColor.orange },
	{ label: QuotationStatusDescription[QuotationStatus.Submitted], color: TagColor.blue },
	{ label: QuotationStatusDescription[QuotationStatus.Approved], color: TagColor.green },
];

export enum VarianceStatus {
	Draft = 1,
	Submitted = 2,
	Approved = 3,
	Rejected = 4,
	Voided,
}

export const VarianceStatusDescription = {
	[VarianceStatus.Draft]: 'Draft',
	[VarianceStatus.Submitted]: 'Submitted',
	[VarianceStatus.Approved]: 'Approved',
	[VarianceStatus.Rejected]: 'Rejected',
	[VarianceStatus.Voided]: 'Voided',
};

export const VarianceStatusColorMapping: TableTagModel[] = [
	{ label: VarianceStatusDescription[VarianceStatus.Draft], color: TagColor.orange },
	{ label: VarianceStatusDescription[VarianceStatus.Submitted], color: TagColor.blue },
	{ label: VarianceStatusDescription[VarianceStatus.Approved], color: TagColor.green },
	{ label: VarianceStatusDescription[VarianceStatus.Rejected], color: TagColor.red },
	{ label: VarianceStatusDescription[VarianceStatus.Voided], color: TagColor.grey },
];

export enum ProjectTimelineCategory {
	Design = 1,
	HackingAndDismantling = 2,
	Wetworks = 3,
	FitOutWorks = 4,
	JoineryWorks = 5,
	LandscapingWorks = 6,
	FinalInstallation = 7,
	DefectsRectification = 8,
	Handover = 9,
	Deliveries = 10,
}

export const ProjectTimelineCategoryDescription = {
	[ProjectTimelineCategory.Design]: 'Design',
	[ProjectTimelineCategory.HackingAndDismantling]: 'Hacking and Dismantling',
	[ProjectTimelineCategory.Wetworks]: 'Wetworks',
	[ProjectTimelineCategory.FitOutWorks]: 'Fit Out Works',
	[ProjectTimelineCategory.JoineryWorks]: 'Joinery Works',
	[ProjectTimelineCategory.LandscapingWorks]: 'Landscaping Works',
	[ProjectTimelineCategory.FinalInstallation]: 'Final Installation',
	[ProjectTimelineCategory.DefectsRectification]: 'Defects Rectification',
	[ProjectTimelineCategory.Handover]: 'Handover',
	[ProjectTimelineCategory.Deliveries]: 'Deliveries',
};

export enum ProjectTimelineStatus {
	NotStarted = 1,
	InProgress = 2,
	Completed = 3,
}

export const ProjectTimelineStatusDescription = {
	[ProjectTimelineStatus.NotStarted]: 'Not Started',
	[ProjectTimelineStatus.InProgress]: 'In Progress',
	[ProjectTimelineStatus.Completed]: 'Completed',
};

export const ProjectTimelineStatusColorMapping: TableTagModel[] = [
	{
		label: ProjectTimelineStatusDescription[ProjectTimelineStatus.NotStarted],
		color: TagColor.grey,
	},
	{
		label: ProjectTimelineStatusDescription[ProjectTimelineStatus.InProgress],
		color: TagColor.blue,
	},
	{
		label: ProjectTimelineStatusDescription[ProjectTimelineStatus.Completed],
		color: TagColor.green,
	},
];

export enum ProjectPaymentTimelineStatus {
	NotDue = 1,
	Due = 2,
	Overdue = 3,
	PartiallyPaid = 4,
	Paid = 5,
}

export const ProjectPaymentTimelineStatusDescription = {
	[ProjectPaymentTimelineStatus.NotDue]: 'Not Due',
	[ProjectPaymentTimelineStatus.Due]: 'Due',
	[ProjectPaymentTimelineStatus.Overdue]: 'Overdue',
	[ProjectPaymentTimelineStatus.PartiallyPaid]: 'Partially Paid',
	[ProjectPaymentTimelineStatus.Paid]: 'Paid',
};

export const ProjectPaymentTimelineStatusColorMapping: TableTagModel[] = [
	{
		label: ProjectPaymentTimelineStatusDescription[ProjectPaymentTimelineStatus.NotDue],
		color: TagColor.grey,
	},
	{
		label: ProjectPaymentTimelineStatusDescription[ProjectPaymentTimelineStatus.Due],
		color: TagColor.blue,
	},
	{
		label: ProjectPaymentTimelineStatusDescription[ProjectPaymentTimelineStatus.Overdue],
		color: TagColor.red,
	},
	{
		label: ProjectPaymentTimelineStatusDescription[ProjectPaymentTimelineStatus.PartiallyPaid],
		color: TagColor.orange,
	},
	{
		label: ProjectPaymentTimelineStatusDescription[ProjectPaymentTimelineStatus.Paid],
		color: TagColor.green,
	},
];

export enum FormStatus {
	Draft = 1,
	Submitted = 2,
}

export const FormStatusDescription = {
	[FormStatus.Draft]: 'Draft',
	[FormStatus.Submitted]: 'Submitted',
};

export const FormStatusColorMapping: TableTagModel[] = [
	{ label: FormStatusDescription[FormStatus.Draft], color: TagColor.orange },
	{ label: FormStatusDescription[FormStatus.Submitted], color: TagColor.blue },
];

export enum DefectChecklistItemStatus {
	InProgress = 1,
	Completed = 2,
}
export const DefectChecklistItemStatusDescription = {
	[DefectChecklistItemStatus.InProgress]: 'In Progress',
	[DefectChecklistItemStatus.Completed]: 'Completed',
};

export enum ProjectFormType {
	WarrantyForm = 1,
	HandoverForm = 2,
	SiteUpdateForm = 3,
	DefectChecklistForm = 4,
}

export const ProjectFormTypeDescription = {
	[ProjectFormType.WarrantyForm]: 'Warranty Form',
	[ProjectFormType.HandoverForm]: 'Handover Form',
	[ProjectFormType.SiteUpdateForm]: 'Site Update Form',
	[ProjectFormType.DefectChecklistForm]: 'Defect Checklist Form',
};

