import { getClientByUserId, updateClientPurchaseFlags } from "@db/operations/client-operation";
import type { Actions, PageServerLoad } from "./$types";
import { getAllSessionTypeGroup, getSessionTypeDropdownList } from "@db/operations/sessionType-operation";
import { redirect, fail } from "@sveltejs/kit";
import { getPackagesById } from "@db/operations/package-operation";
import { addClientSessionCount, createClientSession } from "@db/operations/clientSession-operation";
import { db } from "@db";
import { clientSessions } from "@db/schema";
import { and, eq } from "drizzle-orm";

export const load: PageServerLoad = async (event) => {
    const id = event.locals.user!.id;
    
    // Get client details by ID
    const client = await getClientByUserId(id);
    if (!client) {
        return redirect(302, '/logout');
    }

    const sessionTypesWithPackages = await getAllSessionTypeGroup();
    const sessionTypesDropdown = await getSessionTypeDropdownList();

    return {
        client,
        sessionTypesWithPackages,
        sessionTypesDropdown
    };
};

export const actions: Actions = {
    purchaseFreePackage: async (event) => {
        const userId = event.locals.user?.id;
        if (!userId) {
            return fail(401, { error: 'User not authenticated' });
        }

        const client = await getClientByUserId(userId);
        if (!client) {
            return fail(404, { error: 'Client not found' });
        }

        const formData = await event.request.formData();
        const packageId = formData.get('packageId') as string;

        if (!packageId) {
            return fail(400, { error: 'Package ID is required' });
        }

        const packageData = await getPackagesById(packageId);
        if (!packageData) {
            return fail(404, { error: 'Package not found' });
        }

        // Check if package is free (price <= 0)
        const packagePrice = Number(packageData.price ?? 0);
        if (packagePrice > 0) {
            return fail(400, { error: 'Package is not free' });
        }

        const sessionTypeId = packageData.sessionTypeId;
        const sessionCount = Number(packageData.sessionCount ?? 0);

        try {
            // Ensure client session exists before transaction
            if (sessionTypeId && sessionCount > 0) {
                const clientSessionsResult = await db
                    .select()
                    .from(clientSessions)
                    .where(
                        and(
                            eq(clientSessions.clientId, client.id),
                            eq(clientSessions.sessionTypeId, sessionTypeId)
                        )
                    )
                    .execute();

                if (clientSessionsResult.length === 0) {
                    await createClientSession(client.id, sessionTypeId);
                }
            }

            // Use transaction to ensure both operations succeed or fail together
            await db.transaction(async (tx) => {
                // Add session count
                if (sessionTypeId && sessionCount > 0) {
                    await addClientSessionCount(client.id, sessionTypeId, sessionCount, tx);
                }

                // Update purchase flags
                const isMentalHealthScreening = packageData.isMentalHealthScreening ?? false;
                const isFirstTrial = packageData.isFirstTrial ?? false;
                if (isMentalHealthScreening || isFirstTrial) {
                    await updateClientPurchaseFlags(client.id, isMentalHealthScreening, isFirstTrial, tx);
                }
            });

            return { type: 'success' };
        } catch (error) {
            console.error('Error processing free package purchase:', error);
            return fail(500, { error: 'Failed to process free package purchase' });
        }
    }
};