import { and, eq, desc } from 'drizzle-orm';
import { db } from '..';
import { clients, type ClientSession, clientSessions, sessionTypes, users } from '../schema';
import type { ClientSessionModel } from '../models/clientSession-model';

export const getBaseClientSessionQuery = () => {
    return db
        .select({
            id: clientSessions.id,
            clientId: clientSessions.clientId,
            clientName: users.fullName,
            sessionTypeId: clientSessions.sessionTypeId,
            sessionTypeName: sessionTypes.name,
            count: clientSessions.count
        })
        .from(clientSessions)
        .leftJoin(sessionTypes, eq(clientSessions.sessionTypeId, sessionTypes.id))
        .leftJoin(clients, eq(clientSessions.clientId, clients.id))
            .leftJoin(users, eq(clients.userId, users.id))
}

export const getClientSessionCount = async (clientId: string) => {
    const sessionTypeList = await db.select().from(sessionTypes)
        .where(eq(sessionTypes.isPurchaseable, true))
        .orderBy(desc(sessionTypes.sequence))
        .execute();
    const clientSessionList: ClientSessionModel[] = await getBaseClientSessionQuery()
        .where(and(eq(clientSessions.clientId, clientId), eq(sessionTypes.isPurchaseable, true)))
        .orderBy(desc(sessionTypes.sequence))
        .execute();

    const result: ClientSessionModel[] = [];

    for (const sessionType of sessionTypeList) { 
        let clientSession = clientSessionList.find(cs => cs.sessionTypeId === sessionType.id);
        if (!clientSession) {
            clientSession = await createClientSession(clientId, sessionType.id);
        } 

        result.push(clientSession);
    }

    return result;
}

export const createClientSession = async (clientId: string, sessionTypeId: string) => {
    const existingClientSession = await db
        .select()
        .from(clientSessions)
        .where(and(
            eq(clientSessions.clientId, clientId), 
            eq(clientSessions.sessionTypeId, sessionTypeId)
        )).execute();

    if (existingClientSession.length > 0) {
        throw new Error('Client session already exists for this client and session type');
    }

    const newClientSession: ClientSession = {
        id: crypto.randomUUID(),
        clientId,
        sessionTypeId,
        count: 0
    }

    await db.insert(clientSessions).values(newClientSession).execute();

    const clientSession: ClientSessionModel = (await getBaseClientSessionQuery().where(and(eq(clientSessions.clientId, clientId),eq(sessionTypes.id, sessionTypeId))).execute())[0]; 

    return clientSession;
}   

export const checkClientSessionCount = async (clientId: string, clientParentId: string, isSubUser: boolean, sessionTypeId: string, count: number = 1): Promise<{ hasSufficient: boolean; deductFromClientId: string }> => {
    // For sub-users: check sub-user's sessions first, then fall back to parent's
    if (isSubUser && clientParentId) {
        // First, check if sub-user has sessions
        let subUserResult: any = await db.select()
            .from(clientSessions)
            .where(and(
                eq(clientSessions.clientId, clientId), 
                eq(clientSessions.sessionTypeId, sessionTypeId as string)
            )).execute();

        if (subUserResult.length > 0 && subUserResult[0].count >= count) {
            // Sub-user has sufficient sessions
            return { hasSufficient: true, deductFromClientId: clientId };
        }

        // Sub-user doesn't have sessions or has insufficient, check parent
        let parentResult: any = await db.select()
            .from(clientSessions)
            .where(and(
                eq(clientSessions.clientId, clientParentId), 
                eq(clientSessions.sessionTypeId, sessionTypeId as string)
            )).execute();

        if (parentResult.length > 0 && parentResult[0].count >= count) {
            // Parent has sufficient sessions
            return { hasSufficient: true, deductFromClientId: clientParentId };
        }

        // Neither sub-user nor parent has sufficient sessions
        // Create session record for sub-user if it doesn't exist
        if (subUserResult.length === 0) {
            await createClientSession(clientId, sessionTypeId);
        }
        return { hasSufficient: false, deductFromClientId: clientId };
    }

    // For regular clients (not sub-users), check their own sessions
    let result: any = await db.select()
        .from(clientSessions)
        .where(and(
            eq(clientSessions.clientId, clientId), 
            eq(clientSessions.sessionTypeId, sessionTypeId as string)
        )).execute();

    if (result.length === 0) {
        await createClientSession(clientId, sessionTypeId);
        return { hasSufficient: false, deductFromClientId: clientId };
    }
    
    const existingClientSession = result[0];
    return { 
        hasSufficient: existingClientSession.count >= count, 
        deductFromClientId: clientId 
    };
}

export const addClientSessionCount = async (clientId: string, sessionTypeId: string, count: number = 1, tx: any = null) => {
    const result = await db.select()
        .from(clientSessions)
        .where(and(
            eq(clientSessions.clientId, clientId), 
            eq(clientSessions.sessionTypeId, sessionTypeId)
        )).execute();

    if (result.length === 0) {
        throw new Error('Client session does not exist for this client and session type');
    }

    const existingClientSession = result[0];
    existingClientSession.count += count;

    if (tx) {
        // If a transaction is provided, use it to update the client session
        await tx.update(clientSessions)
            .set({ count: existingClientSession.count })
            .where(and(
                eq(clientSessions.clientId, clientId), 
                eq(clientSessions.sessionTypeId, sessionTypeId)
            )).execute();
    } else {
        // If no transaction is provided, use the main db connection
        await db.update(clientSessions)
            .set({ count: existingClientSession.count })
            .where(and(
                eq(clientSessions.clientId, clientId), 
                eq(clientSessions.sessionTypeId, sessionTypeId)
            )).execute();
    }
}

export const deductClientSessionCount = async (clientId: string, sessionTypeId: string, count: number = 1, tx: any = null) => {
    const result = await db.select()
        .from(clientSessions)
        .where(and(
            eq(clientSessions.clientId, clientId), 
            eq(clientSessions.sessionTypeId, sessionTypeId)
        )).execute();

    if (result.length === 0) {
        throw new Error('Client session does not exist for this client and session type');
    }

    const existingClientSession = result[0];
    if (existingClientSession.count < count) {
        throw new Error('Insufficient session count');
    }

    existingClientSession.count -= count;

    if (tx) {
        // If a transaction is provided, use it to update the client session
        await tx.update(clientSessions)
            .set({ count: existingClientSession.count })
            .where(and(
                eq(clientSessions.clientId, clientId), 
                eq(clientSessions.sessionTypeId, sessionTypeId)
            )).execute();
    } else {
        await db.update(clientSessions)
        .set({ count: existingClientSession.count })
        .where(and(
            eq(clientSessions.clientId, clientId), 
            eq(clientSessions.sessionTypeId, sessionTypeId)
        )).execute();
    }

    
}

export const setClientSessionCount = async (clientId: string, sessionTypeId: string, count: number, tx: any = null) => {
    if (count < 0) {
        throw new Error('Session count cannot be negative');
    }

    const result = await db.select()
        .from(clientSessions)
        .where(and(
            eq(clientSessions.clientId, clientId), 
            eq(clientSessions.sessionTypeId, sessionTypeId)
        )).execute();

    if (result.length === 0) {
        // Create client session if it doesn't exist
        const newClientSession: ClientSession = {
            id: crypto.randomUUID(),
            clientId,
            sessionTypeId,
            count: count
        };

        if (tx) {
            await tx.insert(clientSessions).values(newClientSession).execute();
        } else {
            await db.insert(clientSessions).values(newClientSession).execute();
        }
    } else {
        // Update existing client session
        if (tx) {
            await tx.update(clientSessions)
                .set({ count: count })
                .where(and(
                    eq(clientSessions.clientId, clientId), 
                    eq(clientSessions.sessionTypeId, sessionTypeId)
                )).execute();
        } else {
            await db.update(clientSessions)
                .set({ count: count })
                .where(and(
                    eq(clientSessions.clientId, clientId), 
                    eq(clientSessions.sessionTypeId, sessionTypeId)
                )).execute();
        }
    }
}