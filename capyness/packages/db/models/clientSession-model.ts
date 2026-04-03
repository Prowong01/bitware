export interface ClientSessionModel {
    id: string;
    clientId: string;
    clientName: string | null;
    sessionTypeId: string;
    sessionTypeName: string | null; 
    count: number;
}