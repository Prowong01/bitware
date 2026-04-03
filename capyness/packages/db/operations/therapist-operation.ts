import { db } from '..';
import type { TherapistDetailsModel, TherapistDropdownModel, TherapistModel } from '../models/therapist-model';
import { therapists, users, type Therapist } from '../schema';
import { and, eq } from 'drizzle-orm';
import { deleteUser } from './user-operation';

export const getBaseTherapistQuery = () => {
    return db
        .select({
            id: therapists.id,
            userId: therapists.userId,
            imageURL: therapists.imageURL,
            introduction1: therapists.introduction1,
            introduction2: therapists.introduction2,
            introduction3: therapists.introduction3,
            professionalQualifications: therapists.professionalQualifications,
            professionalAffiliation: therapists.professionalAffiliation,
            languages: therapists.languages,
            calendarColor: therapists.calendarColor,
            name: users.fullName,
            email: users.email,
            phoneNumber: users.phoneNumber,
            joinDate: users.createdAt
        })
        .from(therapists)
        .leftJoin(users, eq(therapists.userId, users.id));
}

export const getAllActiveTherapists = async () => {
    try {
        const query = getBaseTherapistQuery();
        const allTherapists: TherapistModel[] = await query.where(eq(users.isDeleted, false));

        return allTherapists;
    } catch (error) {
        console.error('Error fetching therapists:', error);
        return [];
    }
}

export const getTherapistById = async (id: string) => {
    try {
        const therapist: TherapistDetailsModel[] = await db
            .select({
                id: therapists.id,
                userId: therapists.userId,
                imageURL: therapists.imageURL,
                introduction1: therapists.introduction1,
                introduction2: therapists.introduction2,
                introduction3: therapists.introduction3,
                professionalQualifications: therapists.professionalQualifications,
                professionalAffiliation: therapists.professionalAffiliation,
                languages: therapists.languages,
                calendarColor: therapists.calendarColor,
                name: users.fullName,
                email: users.email,
                phoneNumber: users.phoneNumber,
                joinDate: users.createdAt
            })
            .from(therapists)
            .leftJoin(users, eq(therapists.userId, users.id))
            .where(and(eq(therapists.id, id), eq(users.isDeleted, false)))
            .limit(1);

        return therapist[0] || null;
    } catch (error) {
        console.error('Error fetching therapist:', error);
        return null;
    }
} 

export const getTherapistDropdownList = async (id: string | null = null) => {
    let query: any = db.select({
            id: therapists.id,
            name: users.fullName
        })
        .from(therapists)
        .leftJoin(users, eq(therapists.userId, users.id));

    if (id) {
        query = query.where(and(eq(therapists.id, id), eq(users.isDeleted, false)));
    } else {
        query = query.where(eq(users.isDeleted, false))
    }
    const result = await query
        .orderBy(users.fullName)
        .execute();

    const therapistList: TherapistDropdownModel[] = result.map((therapist: any) => {
        return {
            id: therapist.id,
            name: therapist.name
        }
    });

    return therapistList;
}

export const getTherapistByUserId = async (userId: string) => {
    try {
        const therapist: TherapistDetailsModel[] = await db
            .select({
                id: therapists.id,
                userId: therapists.userId,
                imageURL: therapists.imageURL,
                introduction1: therapists.introduction1,
                introduction2: therapists.introduction2,
                introduction3: therapists.introduction3,
                professionalQualifications: therapists.professionalQualifications,
                professionalAffiliation: therapists.professionalAffiliation,
                languages: therapists.languages,
                calendarColor: therapists.calendarColor,
                name: users.fullName,
                email: users.email,
                phoneNumber: users.phoneNumber,
                joinDate: users.createdAt
            })
            .from(therapists)
            .leftJoin(users, eq(therapists.userId, users.id))
            .where(and(eq(therapists.userId, userId), eq(users.isDeleted, false)))
            .limit(1);

        return therapist[0] || null;
    } catch (error) {
        console.error('Error fetching therapist:', error);
        return null;
    }
}

export const updateTherapist = async (therapist: Therapist, tx: any = null) => {
    if (tx) {
        // If a transaction is provided, use it to update the user
        await tx.update(therapists).set(therapist).where(eq(therapists.id, therapist.id)).execute();
    } else {
        // If no transaction is provided, use the main db connection
        await db.update(therapists).set(therapist).where(eq(therapists.id, therapist.id)).execute();
    }

    return therapist;
}

export const deleteTherapist = async (id: string) => {
    const result: Therapist[] = await db.select().from(therapists)
        .where(eq(therapists.id, id)).limit(1).execute();

    if (result.length === 0) {
        throw new Error('Therapist not found');
    }

    const therapist = result[0];
    
    await deleteUser(therapist.userId);

    return true;
}

export const insertTherapist = async (therapist: Therapist, tx: any = null) => {
    if (tx) {
        // If a transaction is provided, use it to insert the therapist
        await tx.insert(therapists).values(therapist).execute();
    } else {
        // If no transaction is provided, use the main db connection
        await db.insert(therapists).values(therapist).execute();
    }

    return therapist;
}