export enum AttachmentModule {
	Inventory = 1,
	Lead = 2,
	Payment = 3,
	Project = 4,
	ThirdParty = 5,
}

export enum AttachmentSubModule {
	VendorSupplier = 1,
	Client = 2,
	Item = 3,
	Activity = 4,
	Catalogue = 5,
	ClientPayment = 6,
	VendorPayment = 7,
	ClientInvoice = 8,
	VendorInvoice = 9,
	ProjectDrawing = 10,
	ProjectMaterialsAndFinishes = 11,
	ProjectFittingsAndLoseFurniture = 12,
	ProjectDocument = 13,
}

export const AttachmentSubModuleDescription = {
	[AttachmentSubModule.VendorSupplier]: 'Vendor/Supplier',
	[AttachmentSubModule.Client]: 'Client',
	[AttachmentSubModule.Item]: 'Item',
	[AttachmentSubModule.Activity]: 'Activity',
	[AttachmentSubModule.Catalogue]: 'Catalogue',
	[AttachmentSubModule.ClientPayment]: 'Client Payment',
	[AttachmentSubModule.VendorPayment]: 'Vendor Payment',
	[AttachmentSubModule.ClientInvoice]: 'Client Invoice',
	[AttachmentSubModule.VendorInvoice]: 'Vendor Invoice',
	[AttachmentSubModule.ProjectDrawing]: 'Project Drawing',
	[AttachmentSubModule.ProjectMaterialsAndFinishes]: 'Project Materials And Finishes',
	[AttachmentSubModule.ProjectFittingsAndLoseFurniture]: 'Project Fittings And Lose Furniture',
	[AttachmentSubModule.ProjectDocument]: 'Project Document',
};

export enum AttachmentCollectionType {
	Photos = 0,
	Documents = 1,
}

export enum AttachmentContentCategory {
	Photos = 'Photos',
	Documents = 'Documents',
	Videos = 'Videos',
}
