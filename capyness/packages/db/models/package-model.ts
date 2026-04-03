export interface PackageModel {
    id: string;
    name: string;
    description: string | null;
    originalPrice: number | null;
    price: number;
    pricePerSession: number;
    sessionCount: number;
    isFeatured: boolean;
    isSingleSession: boolean;
    isFirstTrial: boolean;
    isBestValue: boolean;
    isPackageDeal: boolean;
    isMentalHealthScreening: boolean;
    isMostPopular: boolean;
}

export interface UpdatePackageModel {
    id: string;
    name: string;
    description: string | null; 
    originalPrice: string;
    price: string;
    pricePerSession: string;
}