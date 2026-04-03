import { asc, eq } from 'drizzle-orm';
import { db } from '..';
import { packages, type Package } from '../schema';
import type { PackageModel, UpdatePackageModel } from '../models/package-model';

export const getPackagesBySessionTypeId = async (sessionTypeId: string) => {
    const result = await db.select().from(packages).where(eq(packages.sessionTypeId, sessionTypeId)).orderBy(asc(packages.price));

    const packageList = result.map((pkg) => {
        const model: PackageModel = {
            id: pkg.id,
            name: pkg.name,
            description: pkg.description,
            originalPrice: pkg.originalPrice ? Number(pkg.originalPrice) : null,
            price: Number(pkg.price),
            pricePerSession: Number(pkg.pricePerSession),
            sessionCount: pkg.sessionCount,
            isFeatured: pkg.isFeatured,
            isSingleSession: pkg.isSingleSession,
            isFirstTrial: pkg.isFirstTrial,
            isBestValue: pkg.isBestValue,
            isPackageDeal: pkg.isPackageDeal,
            isMentalHealthScreening: pkg.isMentalHealthScreening,
            isMostPopular: pkg.isMostPopular
        }

        return model;
    });

    return packageList;
}

export const getPackagesById = async (id: string) => {
    const pkg = await db.query.packages.findFirst({
        where: eq(packages.id, id),
    });

    return pkg;
}

export const insertPackage = async (newPackage: Package, tx: any = null) => {
    if (tx) {
        // If a transaction is provided, use it to insert the new package
        await tx.insert(packages).values(newPackage);
    } else {
        // If no transaction is provided, use the main db connection
        await db.insert(packages).values(newPackage);
    }

    return newPackage;
}

export const updatePackage = async (updatedPackage: Package, tx: any = null) => {
    if (tx) {
        await tx.update(packages).set(updatedPackage).where(eq(packages.id, updatedPackage.id));
    } else {
        await db.update(packages).set(updatedPackage).where(eq(packages.id, updatedPackage.id));
    }

    return updatedPackage;
}

export const deletePackage = async (id: string, tx: any = null) => {
    const pkg = await getPackagesById(id);
    
    if (!pkg) {
        throw new Error('Package not found');
    }

    if (tx) {
        await tx.delete(packages).where(eq(packages.id, id));
    } else {
        await db.delete(packages).where(eq(packages.id, id));
    }

    return true;
}