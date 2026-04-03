import type { ClientDetailsModel, ClientDropdownModel, ClientModel, NewClientModel, SubClientListingModel, UpdateClientModel } from "../models/client-model";
import { clients, type Client } from "../schema/client";
import { db } from "..";
import { therapists, users } from "../schema";
import { and, eq } from "drizzle-orm";
import { alias } from "drizzle-orm/mysql-core";
import { deleteUser } from "./user-operation";

export const getBaseClientQuery = () => {
    const therapistUsers = alias(users, 'therapist_users');
    const parentUsers = alias(users, 'parent_users');

    return db
        .select({
            id: clients.id,
            name: users.fullName,
            gender: clients.gender,
            nationality: clients.nationality,
            email: users.email,
            phoneNumber: users.phoneNumber,
            therapist: therapistUsers.fullName,
            consentFormStatus: clients.isConsentFormSigned,
            createdAt: users.createdAt,
            parentUserId: users.parentUserId,
            parentName: parentUsers.fullName
        })
        .from(clients)
        .leftJoin(users, eq(clients.userId, users.id))
        .leftJoin(therapists, eq(clients.therapistId, therapists.id))
        .leftJoin(therapistUsers, eq(therapists.userId, therapistUsers.id))
        .leftJoin(parentUsers, eq(users.parentUserId, parentUsers.id))
}

export const insertClient = async (client: NewClientModel, tx: any = null) => {
    const newClient: Client = {
        id: crypto.randomUUID().toString(),
        userId: client.userId,
        ic: null,
        gender: null,
        nationality: null,
        location: null,
        occupation: null,
        reasonForService: null,
        preferredLanguage: null,
        emergencyContactName: null,
        emergencyContactPhone: null,
        emergencyContactRelationship: null,
        therapistId: null,
        signatureURL: null,
        consentFormURL: null,
        isDetailsFormFilled: false,
        isConsentFormSigned: false,
        hasPurchasedMentalHealthScreening: false,
        hasPurchasedFirstTrial: false,
        heardAboutUs: null,
    }

    if (tx) {
        // If a transaction is provided, use it to insert the new client
        await tx.insert(clients).values(newClient).execute();
    } else {
        // If no transaction is provided, use the main db connection
        await db.insert(clients).values(newClient).execute();
    }

    return newClient;
}

export const updateClient = async (client: UpdateClientModel, tx: any = null) => {
    const existingClient = await db.select().from(clients).where(eq(clients.id, client.id)).execute();
    if (existingClient.length === 0) {
        throw new Error(`Client with ID ${client.id} does not exist.`);
    }

    existingClient[0].ic = client.ic ? client.ic : existingClient[0].ic;
    existingClient[0].gender = client.gender ? client.gender : existingClient[0].gender;
    existingClient[0].nationality = client.nationality ? client.nationality : existingClient[0].nationality;
    existingClient[0].location = client.location ? client.location : existingClient[0].location;
    existingClient[0].occupation = client.occupation ? client.occupation : existingClient[0].occupation;
    existingClient[0].reasonForService = client.reasonForService ? client.reasonForService : existingClient[0].reasonForService;
    existingClient[0].preferredLanguage = client.preferredLanguage ? client.preferredLanguage : existingClient[0].preferredLanguage;
    existingClient[0].emergencyContactName = client.emergencyContactName ? client.emergencyContactName : existingClient[0].emergencyContactName;
    existingClient[0].emergencyContactPhone = client.emergencyContactPhone ? client.emergencyContactPhone : existingClient[0].emergencyContactPhone;
    existingClient[0].emergencyContactRelationship = client.emergencyContactRelationship !== undefined ? client.emergencyContactRelationship : existingClient[0].emergencyContactRelationship;
    existingClient[0].consentFormURL = client.consentFormURL ? client.consentFormURL : existingClient[0].consentFormURL;
    existingClient[0].signatureURL = client.signatureURL ? client.signatureURL : existingClient[0].signatureURL;
    existingClient[0].isDetailsFormFilled = client.isDetailsFormFilled !== undefined ? client.isDetailsFormFilled : existingClient[0].isDetailsFormFilled;
    existingClient[0].isConsentFormSigned = client.isConsentFormSigned !== undefined ? client.isConsentFormSigned : existingClient[0].isConsentFormSigned;
    existingClient[0].therapistId = client.therapistId ? client.therapistId : existingClient[0].therapistId;
    existingClient[0].hasPurchasedMentalHealthScreening = client.hasPurchasedMentalHealthScreening !== undefined ? client.hasPurchasedMentalHealthScreening : existingClient[0].hasPurchasedMentalHealthScreening;
    existingClient[0].hasPurchasedFirstTrial = client.hasPurchasedFirstTrial !== undefined ? client.hasPurchasedFirstTrial : existingClient[0].hasPurchasedFirstTrial;
    existingClient[0].heardAboutUs = client.heardAboutUs !== undefined ? client.heardAboutUs : existingClient[0].heardAboutUs;

    if (tx) {
        // If a transaction is provided, use it to update the client
        await tx.update(clients).set(existingClient[0]).where(eq(clients.id, client.id)).execute();
    } else {
        // If no transaction is provided, use the main db connection
        await db.update(clients).set(existingClient[0]).where(eq(clients.id, client.id)).execute();
    }
}

export const updateClientPurchaseFlags = async (clientId: string, isMentalHealthScreening: boolean, isFirstTrial: boolean, tx: any = null) => {
    const updateData: any = {};
    
    if (isMentalHealthScreening) {
        updateData.hasPurchasedMentalHealthScreening = true;
    }
    
    if (isFirstTrial) {
        updateData.hasPurchasedFirstTrial = true;
    }
    
    if (Object.keys(updateData).length === 0) {
        return; // Nothing to update
    }

    if (tx) {
        await tx.update(clients).set(updateData).where(eq(clients.id, clientId)).execute();
    } else {
        await db.update(clients).set(updateData).where(eq(clients.id, clientId)).execute();
    }
}

export const getAllClients = async () => {
    try {
        const query = getBaseClientQuery();

        const allClients: ClientModel[] = await query.where(eq(users.isDeleted, false));
    
        return allClients;
    } catch (error) {
        console.error('Error fetching clients:', error);
        return [];
    }
}

export const getClientById = async (id: string) => {
    try {
        const therapistUsers = alias(users, 'therapist_users');

        const client: ClientDetailsModel[] = await db
            .select({
                id: clients.id,
                name: users.fullName,
                ic: clients.ic,
                gender: clients.gender,
                nationality: clients.nationality,
                location: clients.location,
                occupation: clients.occupation,
                reasonForService: clients.reasonForService,
                preferredLanguage: clients.preferredLanguage,
                email: users.email,
                phoneNumber: users.phoneNumber,
                therapistId: clients.therapistId,
                therapist: therapistUsers.fullName,
                emergencyContactName: clients.emergencyContactName,
                emergencyContactPhone: clients.emergencyContactPhone,
                emergencyContactRelationship: clients.emergencyContactRelationship,
                consentFormURL: clients.consentFormURL,
                signatureURL: clients.signatureURL,
                detailsFormStatus: clients.isDetailsFormFilled,
                consentFormStatus: clients.isConsentFormSigned,
                isSubUser: users.isSubUser,
                parentUserId: users.parentUserId ?? null,
                hasPurchasedMentalHealthScreening: clients.hasPurchasedMentalHealthScreening,
                hasPurchasedFirstTrial: clients.hasPurchasedFirstTrial,
                heardAboutUs: clients.heardAboutUs
            })
            .from(clients)
            .leftJoin(users, eq(clients.userId, users.id))
            .leftJoin(therapists, eq(clients.therapistId, therapists.id))
            .leftJoin(therapistUsers, eq(therapists.userId, therapistUsers.id)) // therapist user alias
            .where(and(eq(users.isDeleted, false), eq(clients.id, id)));
    
        return client[0] || null;
    } catch (error) {
        console.error('Error fetching client:', error);
        return null;
    }
}

export const getClientByUserId = async (userId: string) => {
    try {
        const therapistUsers = alias(users, 'therapist_users');

        const client: ClientDetailsModel[] = await db
            .select({
                id: clients.id,
                name: users.fullName,
                ic: clients.ic,
                gender: clients.gender,
                nationality: clients.nationality,
                location: clients.location,
                occupation: clients.occupation,
                reasonForService: clients.reasonForService,
                preferredLanguage: clients.preferredLanguage,
                email: users.email,
                phoneNumber: users.phoneNumber,
                therapistId: clients.therapistId,
                therapist: therapistUsers.fullName,
                emergencyContactName: clients.emergencyContactName,
                emergencyContactPhone: clients.emergencyContactPhone,
                emergencyContactRelationship: clients.emergencyContactRelationship,
                consentFormURL: clients.consentFormURL,
                signatureURL: clients.signatureURL,
                detailsFormStatus: clients.isDetailsFormFilled,
                consentFormStatus: clients.isConsentFormSigned,
                isFormFilled: clients.isDetailsFormFilled,
                isSubUser: users.isSubUser,
                parentUserId: users.parentUserId ?? null,
                hasPurchasedMentalHealthScreening: clients.hasPurchasedMentalHealthScreening,
                hasPurchasedFirstTrial: clients.hasPurchasedFirstTrial,
                heardAboutUs: clients.heardAboutUs
            })
            .from(clients)
            .leftJoin(users, eq(clients.userId, users.id))
            .leftJoin(therapists, eq(clients.therapistId, therapists.id))
            .leftJoin(therapistUsers, eq(therapists.userId, therapistUsers.id)) // therapist user alias
            .where(and(eq(users.isDeleted, false), eq(clients.userId, userId)));
    
        return client[0] || null;
    } catch (error) {
        console.error('Error fetching client:', error);
        return null;
    }
}

export const getClientDropdownList = async (id: string | null = null) => {
    let query: any = db.select({
            id: clients.id,
            therapistsId: clients.therapistId,
            name: users.fullName
        })
        .from(clients)
        .leftJoin(users, eq(clients.userId, users.id));
    
    if (id) {
        query = query.where(and(
            eq(clients.therapistId, id),
            eq(users.isDeleted, false)
        ));
    } else {
        query = query.where(eq(users.isDeleted, false))
    }

    const result = await query
        .orderBy(users.fullName)
        .execute();

    const clientList: ClientDropdownModel[] = result.map((client: any) => {
        return {
            id: client.id,
            therapistId: client.therapistsId,
            name: client.name
        }
    });

    return clientList;
}

export const getSubClientDropdownList = async (parentUserId: string) => {
    // Query parent user
    const parentResult = await db
        .select({
            id: users.id,
            clientId: clients.id,
            fullName: users.fullName,
            email: users.email,
            phoneNumber: users.phoneNumber,
            role: users.role,
            isSubUser: users.isSubUser,
            parentUserId: users.parentUserId,
            isDetailsFormFilled: clients.isDetailsFormFilled,
            isConsentFormSigned: clients.isConsentFormSigned
        })
        .from(users)
        .leftJoin(clients, eq(clients.userId, users.id))
        .where(and(eq(users.id, parentUserId), eq(users.isDeleted, false)))
        .execute();

    // Query sub users
    const subResult = await db
        .select({
            id: users.id,
            clientId: clients.id,
            fullName: users.fullName,
            email: users.email,
            phoneNumber: users.phoneNumber,
            role: users.role,
            isSubUser: users.isSubUser,
            parentUserId: users.parentUserId,
            isDetailsFormFilled: clients.isDetailsFormFilled,
            isConsentFormSigned: clients.isConsentFormSigned
        })
        .from(users)
        .leftJoin(clients, eq(clients.userId, users.id))
        .where(
            and(
                eq(users.parentUserId, parentUserId),
                eq(users.isSubUser, true),
                eq(users.isDeleted, false)
            )
        )
        .orderBy(users.fullName)
        .execute();

    // Merge with parent always on top
    const result: SubClientListingModel[] = [
        ...parentResult, // parent user (first)
        ...subResult     // then sub-users
    ];

    return result;
};

export const deleteClient = async (id: string) => {
    const result: Client[] = await db.select().from(clients)
        .where(eq(clients.id, id)).limit(1).execute();

    if (result.length === 0) {
        throw new Error('Client not found');
    }

    const client = result[0];
    
    await deleteUser(client.userId);

    return true;
}