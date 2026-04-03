import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import * as auth from '$lib/server/auth';

export const load: PageServerLoad = async (event) => {
    if (!event.locals.user || !event.cookies.get(auth.sessionCookieName)) {
        return redirect(302, "/login");
    };

    const sessionToken = event.cookies.get(auth.sessionCookieName)!;

    await auth.invalidateSession(sessionToken);
    await auth.deleteSessionTokenCookie(event);
}