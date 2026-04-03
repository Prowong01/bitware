import { redirect } from "@sveltejs/kit";
import { Role } from "@db/models/enum";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async (event) => {
    if (!event.locals.user || event.locals.user.role !== Role.USER) {
        const redirectTo = encodeURIComponent(event.url.pathname + event.url.search);
        return redirect(302, `/login?redirectTo=${redirectTo}`);
    }
}

