export enum TagColor {
	red = 'red',
	blue = 'blue',
	tiffany = 'tiffany',
	green = 'green',
	orange = 'orange',
	purple = 'purple',
	grey = 'grey',
}

export enum SortOrder {
	none = 'none',
	asc = 'asc',
	desc = 'desc',
}

export enum TableColumnType {
	default = 'default',
	currency = 'currency',
	date = 'date',
	tag = 'tag',
	multiTag = 'multiTag',
	progress = 'progress',
	actions = 'actions',
	enum = 'enum',
	multiLine = 'multiLine',
	enumTag = 'enumTag',
	boolean = 'boolean',
}

export enum EditableTableInputType {
	default = 'default',
	long = 'long',
	currency = 'currency',
	enum = 'enum',
	date = 'date',
	enumTag = 'enumTag',
	number = 'number',
	boolean = 'boolean',
}

export enum Bank {
	Maybank = 1,
	CIMB = 2,
	PublicBank = 3,
	RHB = 4,
	HongLeong = 5,
	AmBank = 6,
	AllianceBank = 7,
	AffinBank = 8,
	BankIslam = 9,
	BankMuamalat = 10,
	BankRakyat = 11,
	HSBC = 12,
	StandardChartered = 13,
	Citibank = 14,
	OCBC = 15,
	UOB = 16,
	BSN = 17,
	AEONBank = 18,
	GXBank = 19,
	Other = 99,
}

export const BankDescription = {
	[Bank.Maybank]: 'Maybank',
	[Bank.CIMB]: 'CIMB Bank',
	[Bank.PublicBank]: 'Public Bank',
	[Bank.RHB]: 'RHB Bank',
	[Bank.HongLeong]: 'Hong Leong Bank',
	[Bank.AmBank]: 'AmBank',
	[Bank.AllianceBank]: 'Alliance Bank',
	[Bank.AffinBank]: 'Affin Bank',
	[Bank.BankIslam]: 'Bank Islam',
	[Bank.BankMuamalat]: 'Bank Muamalat',
	[Bank.BankRakyat]: 'Bank Rakyat',
	[Bank.HSBC]: 'HSBC Bank Malaysia',
	[Bank.StandardChartered]: 'Standard Chartered Bank Malaysia',
	[Bank.Citibank]: 'Citibank Malaysia',
	[Bank.OCBC]: 'OCBC Bank Malaysia',
	[Bank.UOB]: 'United Overseas Bank (UOB) Malaysia',
	[Bank.BSN]: 'Bank Simpanan Nasional (BSN)',
	[Bank.AEONBank]: 'AEON Bank',
	[Bank.GXBank]: 'GXBank',
	[Bank.Other]: 'Other',
};

export enum FileNodeType {
	Image = 'image',
	Document = 'document',
	Folder = 'folder',
}

export enum FormInputType {
	Text = 'text',
	Email = 'email',
	Password = 'password',
	Select = 'select',
	Long = 'long',
	Number = 'number',
	Upload = 'upload',
	Tel = 'tel',
	MultiSelect = 'multi-select',
	Date = 'date',
	Time = 'time',
	Checkbox = 'checkbox',
	InputSelect = 'input-select',
	Display = 'display',
}
