import { redirect } from "@sveltejs/kit";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async (event) => {
    if (event.locals.user) {
        const redirectTo = event.url.searchParams.get('redirectTo');
        if (redirectTo && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
            return redirect(302, redirectTo);
        }
        return redirect(302, "/profile");
    }
}