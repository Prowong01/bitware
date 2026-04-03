import { db } from "@db";
import type { PageServerLoad } from "./$types";
import type { SessionTypeDropdownModel, SessionTypePackageModel } from "@db/models/sessionType-model";
import { getAllSessionTypeGroup, getSessionTypeDropdownList } from "@db/operations/sessionType-operation";
import { packages, type Package } from "@db/schema";
import { and, count, eq, ne } from "drizzle-orm";
import { fail, redirect } from "@sveltejs/kit";
import { deletePackage, insertPackage, updatePackage } from "@db/operations/package-operation";
import { isNullOrEmpty } from "$lib/server/utils/string-util";

export const load: PageServerLoad = async () => {
    const sessionTypePackages: SessionTypePackageModel[] = await getAllSessionTypeGroup();
    const sessionTypes: SessionTypeDropdownModel[] = await getSessionTypeDropdownList();

    return {
        sessionTypePackages: sessionTypePackages,
        sessionTypes: sessionTypes
    };
}

export const actions = {
    add: async (event) => {
        const formData = await event.request.formData();

        const sessionTypeId = formData.get('sessionType') as string;
        const isFeatured = formData.get('isFeatured') === 'on';
        const isSingleSession = formData.get('isSingleSession') === 'on';
        const isPackageDeal = formData.get('isPackageDeal') === 'on';
        const isFirstTrial = formData.get('isFirstTrial') === 'on';
        const isBestValue = formData.get('isBestValue') === 'on';
        const isMostPopular = formData.get('isMostPopular') === 'on';

        // Check for conflicting flags
        if (isSingleSession && isPackageDeal) {
            return fail(400, { field: 'isSingleSession', error: 'A package cannot be both a single session and a package deal.' });
        }

        if (isFirstTrial && isBestValue) {
            return fail(400, { field: 'isFirstTrial', error: 'A package cannot be both a first trial and a best value.' });
        }

        if (isMostPopular && isBestValue) {
            return fail(400, { field: 'isMostPopular', error: 'A package cannot be both most popular and best value.' });
        }

        // Check if first trial is already used for this session type
        const checkFirstTrialCount = await db.select({ count: count() }).from(packages).where(and(eq(packages.isFirstTrial, true), eq(packages.sessionTypeId, sessionTypeId))).execute();
        if (isFirstTrial && checkFirstTrialCount.length > 0 && checkFirstTrialCount[0].count >= 1) {
            return fail(400, { field: 'isFirstTrial', error: 'You can only have 1 first trial package per session type.' });
        }

        // Check if best value is already used for this session type
        const checkBestValueCount = await db.select({ count: count() }).from(packages).where(and(eq(packages.isBestValue, true), eq(packages.sessionTypeId, sessionTypeId))).execute();
        if (isBestValue && checkBestValueCount.length > 0 && checkBestValueCount[0].count >= 1) {
            return fail(400, { field: 'isBestValue', error: 'You can only have 1 best value package per session type.' });
        }

        // Check if most popular is already used (globally, across all session types)
        const checkMostPopularCount = await db.select({ count: count() }).from(packages).where(eq(packages.isMostPopular, true)).execute();
        if (isMostPopular && checkMostPopularCount.length > 0 && checkMostPopularCount[0].count >= 1) {
            return fail(400, { field: 'isMostPopular', error: 'You can only have 1 most popular package across all session types.' });
        }

        // Check if featured limit is reached (max 4 globally)
        const checkFeaturedCount = await db.select({ count: count() }).from(packages).where(eq(packages.isFeatured, true)).execute();
        if (isFeatured && checkFeaturedCount.length > 0 && checkFeaturedCount[0].count >= 4) {
            return fail(400, { field: 'isFeatured', error: 'You can only have up to 4 featured packages.' });
        }

        const newPackage: Package = {
            id: crypto.randomUUID(),
            name: formData.get('name') as string,
            description: isNullOrEmpty(formData.get('description') as string) ? null : (formData.get('description') as string),
            originalPrice: formData.get('originalPrice') as string,
            price: formData.get('price') as string,
            pricePerSession: formData.get('pricePerSession') as string,
            sessionTypeId: sessionTypeId,
            sessionCount: parseInt(formData.get('sessionCount') as string),
            isFeatured: isFeatured,
            isSingleSession: isSingleSession,
            isFirstTrial: isFirstTrial,
            isBestValue: isBestValue,
            isPackageDeal: isPackageDeal,
            isMentalHealthScreening: false,
            isMostPopular: isMostPopular
        }

        await insertPackage(newPackage);

        return redirect(303, '/packages');
    },
    update: async (event) => {
        const formData = await event.request.formData();
        const id = formData.get('id') as string;
        if (!id) {
            return fail(400, { field: 'id', error: 'Invalid ID' });
        }

        const packageResult = await db.select().from(packages).where(eq(packages.id, id)).limit(1).execute();
        if (packageResult.length === 0) {
            return fail(404, { field: '', error: 'Package not found' });
        }

        const existingPackage: Package = packageResult[0];

        const isFeatured = formData.get('isFeatured') === 'on';
        const isSingleSession = formData.get('isSingleSession') === 'on';
        const isPackageDeal = formData.get('isPackageDeal') === 'on';
        const isFirstTrial = formData.get('isFirstTrial') === 'on';
        const isBestValue = formData.get('isBestValue') === 'on';
        const isMostPopular = formData.get('isMostPopular') === 'on';

        // Check for conflicting flags
        if (isSingleSession && isPackageDeal) {
            return fail(400, { field: 'isSingleSession', error: 'A package cannot be both a single session and a package deal.' });
        }

        if (isFirstTrial && isBestValue) {
            return fail(400, { field: 'isFirstTrial', error: 'A package cannot be both a first trial and a best value.' });
        }

        if (isMostPopular && isBestValue) {
            return fail(400, { field: 'isMostPopular', error: 'A package cannot be both most popular and best value.' });
        }

        // Check if first trial is already used for this session type (excluding current package)
        const checkFirstTrialCount = await db.select({ count: count() }).from(packages).where(and(eq(packages.isFirstTrial, true), eq(packages.sessionTypeId, existingPackage.sessionTypeId), ne(packages.id, id))).execute();
        if (isFirstTrial && checkFirstTrialCount.length > 0 && checkFirstTrialCount[0].count >= 1) {
            return fail(400, { field: 'isFirstTrial', error: 'You can only have 1 first trial package per session type.' });
        }

        // Check if best value is already used for this session type (excluding current package)
        const checkBestValueCount = await db.select({ count: count() }).from(packages).where(and(eq(packages.isBestValue, true), eq(packages.sessionTypeId, existingPackage.sessionTypeId), ne(packages.id, id))).execute();
        if (isBestValue && checkBestValueCount.length > 0 && checkBestValueCount[0].count >= 1) {
            return fail(400, { field: 'isBestValue', error: 'You can only have 1 best value package per session type.' });
        }

        // Check if most popular is already used (globally, excluding current package)
        const checkMostPopularCount = await db.select({ count: count() }).from(packages).where(and(eq(packages.isMostPopular, true), ne(packages.id, id))).execute();
        if (isMostPopular && checkMostPopularCount.length > 0 && checkMostPopularCount[0].count >= 1) {
            return fail(400, { field: 'isMostPopular', error: 'You can only have 1 most popular package across all session types.' });
        }

        // Check if featured limit is reached (max 4 globally, excluding current package)
        const checkFeaturedCount = await db.select({ count: count() }).from(packages).where(and(eq(packages.isFeatured, true), ne(packages.id, id))).execute();
        if (isFeatured && checkFeaturedCount.length > 0 && checkFeaturedCount[0].count >= 4) {
            return fail(400, { field: 'isFeatured', error: 'You can only have up to 4 featured packages.' });
        }

        existingPackage.name = formData.get('name') as string;
        existingPackage.description = isNullOrEmpty(formData.get('description') as string) ? null : (formData.get('description') as string);
        existingPackage.originalPrice = formData.get('originalPrice') as string;
        existingPackage.price = formData.get('price') as string;
        existingPackage.pricePerSession = formData.get('pricePerSession') as string;
        existingPackage.sessionCount = parseInt(formData.get('sessionCount') as string);
        existingPackage.isFeatured = isFeatured;
        existingPackage.isSingleSession = isSingleSession;
        existingPackage.isFirstTrial = isFirstTrial;
        existingPackage.isBestValue = isBestValue;
        existingPackage.isPackageDeal = isPackageDeal;
        existingPackage.isMostPopular = isMostPopular;

        await updatePackage(existingPackage);

        return redirect(303, '/packages');
    },
    delete: async (event) => {
        const formData = await event.request.formData();
        const id = formData.get('id') as string;
        
        if (!id) {
            return fail(400, { field: 'id', error: 'Invalid ID' });
        }

        const packageResult = await db.select().from(packages).where(eq(packages.id, id)).limit(1).execute();
        if (packageResult.length === 0) {
            return fail(404, { field: '', error: 'Package not found' });
        }

        try {
            await deletePackage(id);
            return redirect(303, '/packages');
        } catch (error) {
            console.error('Error deleting package:', error);
            return fail(500, { field: '', error: 'Failed to delete package' });
        }
    }
}