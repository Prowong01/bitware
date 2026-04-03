import { getClientByUserId } from "@db/operations/client-operation";
import { getPackagesById } from "@db/operations/package-operation";
import type { PageServerLoad } from "./$types";
import { redirect } from "@sveltejs/kit";

export const load: PageServerLoad = async (event: any) => {
    const packageId = event.url.searchParams.get('packageId');
    
    // Redirect to packages if no packageId provided
    if (!packageId) {
        console.log('No packageId provided, redirecting to packages');
        return redirect(302, '/packages');
    }
    
    console.log('Loading checkout for package:', packageId);
    const id = event.locals.user!.id;
    
    // Get client details by ID
    const client = await getClientByUserId(id);
    if (!client) {
        return redirect(302, '/logout');
    }

    // Get package details
    const packageData = await getPackagesById(packageId);
    if (!packageData) {
        return redirect(302, '/packages');
    }

    return {
        client,
        packageData
    };
};
