import { clientNotes, therapists, users, type ClientNote } from "../schema"
import { db } from "../"
import { eq } from "drizzle-orm"
import { nowUtc } from '../utils/date';

export const getBaseClientNoteQuery = () => {
    return db
        .select({
            id: clientNotes.id,
            createdAt: clientNotes.createdAt,
            therapist: users.fullName,
            note: clientNotes.note,
        })
        .from(clientNotes)
        .leftJoin(therapists, eq(clientNotes.therapistId, therapists.id))
            .leftJoin(users, eq(therapists.userId, users.id))
}

export const insertClientNote = async (newClientNote: ClientNote, tx: any = null) => {
    newClientNote.createdAt = nowUtc();
    newClientNote.modifiedAt = nowUtc();

    if (tx) {
        // If a transaction is provided, use it to insert the new package
        await tx.insert(clientNotes).values(newClientNote);
    } else {
        // If no transaction is provided, use the main db connection
        await db.insert(clientNotes).values(newClientNote);
    }

    return newClientNote;
}