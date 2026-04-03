import { ProductGroup } from "./product-model";

export interface PromoPrice {
	ValidFor: string;
	Tier: string;
	Price: string; // Note: Represented as string in your JSON (e.g., "28.24")
}

export interface PromoListItem {
	ItemType: string;
	ItemCode: string;
	SizeCode: string;
	MenuSurcharge: string; // Note: Represented as string (e.g., "2" or "2.2")
}

export interface PromoItemSequence {
	Seq: number;
	List: PromoListItem[];
}

export interface NandosPromotion {
	PromoType: string;
	PromoGroup: string;
	PromoCode: string;
	PromoName: string;
	PromoName2: string;
	PromoStartDate: string; // ISO Date string format
	PromoEndDate: string; // ISO Date string format
	Prices: PromoPrice[];
	ProductChargeItemCount: number;
	ItemList: PromoItemSequence[];
	DayControl: string;
	TimeControl: any[];
	DateControl: any[];
	PromoImage: string;
}
