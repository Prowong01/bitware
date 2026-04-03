export interface ClientNoteModel {
    id: string;
    createdAt: Date;
    therapist: string | null;
    note: string;
}