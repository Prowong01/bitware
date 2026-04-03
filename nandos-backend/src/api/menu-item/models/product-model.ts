export interface NandosProduct {
	ProductCode: string;
	ProductName: string;
	ProductName2: string;
	ProductType: string;
	ProductGroup: ExternalProductGroup;
	ProductSub: SubProductGroup;
	Size: ProductSize[];
	StoreControl: string;
	DayControl: string;
	TimeControl: any[]; // Based on empty array in sample
	DateControl: any[]; // Based on empty array in sample
	Product_Img: string;
	PRODUCT_DESC: string;
	Remarks: string;
}

export interface ProductSize {
	ProductSizeID: string;
	SizeCode: string;
	Price: ProductPrice[];
}

export interface ProductPrice {
	ProductTierNo: string;
	ProductPrice: number;
	ExcludeFromAlaCarte: "Y" | "N";
	/** * String containing slash-separated values
	 * e.g., "PICKUP/DELIVERY/DINEIN/EATIN/TAKEAWAY/STAFFMEAL"
	 */
	ValidFor: string;
	Crust?: ProductCrust[]; // Optional field
}

export interface ProductCrust {
	CrustCode: string;
	CrustName: string;
	Surcharge: string; // Keep as string as per JSON "0"
}

export interface PriceGroup {
	Description?: string;
	Price: number;
}

export enum ExternalProductGroup {
	PERi_PERi_Chicken = "PERi-PERi-Chicken",
	Loyalty = "Loyalty",
	Desserts = "Desserts",
	Beverage = "Beverage",
	PERi_PERi_Wings = "PERi-PERi-Wings",
	Burgers_Wraps = "Burgers-Wraps",
	Signature_Meal = "Signature Meal",
	Designer_Drinks_More = "Designer-Drinks-More",
	Bottomless_Cool_Drinks = "Bottomless-Cool-Drinks",
	PERi_PERi_Bowls = "PERi-PERi-Bowls",
	Sides = "Sides",
	Add_Ons = "Add-Ons",
	Nandinos = "Nandinos",
	PERi_Honey_Yuzu = "PERi- honey Yuzu",
	Veg_PERidise = "Veg-PERidise",
	Dino_Chicken_Strips = "Dino Chicken Strips",
	Promotion = "Promotion",
	Nandos_At_Home = "Nando s At Home",
}

export enum ProductGroup {
	Snacks = "Snacks",
	PeriPeri_Wings = "PeriPeri Wings",
	PeriPeri_Bowls = "PeriPeri Bowls",
	PeriPeri_Chicken = "PeriPeri Chicken",
	Burgers_and_Wraps = "Burgers and Wraps",
	Sides = "Sides",
	Seasonal_Sides = "Seasonal Sides",
	Add_ons = "Add-ons",
	Designer_Drinks = "Designer Drinks",
	Bottomless_Drinks = "Bottomless Drinks",
	More_Drinks = "More Drinks",
	Desserts = "Desserts",
	Nandinos = "Nandinos",
}

export enum SubProductGroup {
	Members_Chicken_Meal_Rewards = "Members Chicken Meal Rewards",
	Bottomless_Coffee_Tea_Choco = "Bottomless Coffee Tea Choco",
	Designer_Drinks_More = "Designer Drinks More",
	Bottomless_Cool_Drinks = "Bottomless Cool Drinks",
	Sides = "Sides",
	Can_Drinks = "Can Drinks",
	Add_On = "Add On",
	Snacks = "SNACKS",
	Designer_Drinks_For_2 = "Designer Drinks (for 2)",
	Members_Birthday_Carafe_Drink = "Members Birthday Carafe Drink",
	Seasonal_Sides = "SEASONAL SIDES",
	Peri_BBQ = "PERI BBQ",
	PERi_PERi_Wings = "PERi- PERi WINGS",
	Add_On_Upper = "ADD ON",
}
