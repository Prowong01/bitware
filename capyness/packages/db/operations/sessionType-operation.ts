import { desc, eq } from "drizzle-orm";
import { db } from ".."
import type { SessionTypeDropdownModel, SessionTypePackageModel } from "../models/sessionType-model";
import { sessionTypes } from "../schema"
import { getPackagesBySessionTypeId } from "./package-operation";


export const getAllSessionTypeGroup = async () => {
    const result = await db.select().from(sessionTypes).where(eq(sessionTypes.isPurchaseable, true)).orderBy(desc(sessionTypes.sequence));

    const sessionTypeGroup: SessionTypePackageModel[] = await Promise.all(result.map(async (sessionType) => {
        const model: SessionTypePackageModel = {
            id: sessionType.id,
            name: sessionType.name,
            description: sessionType.description ?? null,
            isOnline: sessionType.isOnline,
            isInPerson: sessionType.isInPerson,
            packages: await getPackagesBySessionTypeId(sessionType.id),
        }

        return model;
    }));

    return sessionTypeGroup;
}

export const getSessionTypeDropdownList = async (includeNonPurchaseable: boolean = false) => {
    const query = db.select().from(sessionTypes).orderBy(desc(sessionTypes.sequence));

    if (!includeNonPurchaseable) {
        query.where(eq(sessionTypes.isPurchaseable, true));
    }

    const result = await query.execute();

    const sessionTypeList: SessionTypeDropdownModel[] = result.map((sessionType) => {
        return {
            id: sessionType.id,
            name: sessionType.name,
            isOnline: sessionType.isOnline,
            isInPerson: sessionType.isInPerson
        }
    });

    return sessionTypeList;
}