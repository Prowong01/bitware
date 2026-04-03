export interface PaymentModel {
    id: string;
    clientId: string;
    client: string;
    packageId: string;
    package: string;
    sessionTypeId: string;
    sessionTypeName: string;
    amount: number;
    paymentMethod: string;
    status: string;
    invoiceUrl?: string | null;
    createdAt: Date;
}