import { redirect } from "@sveltejs/kit";
import { Role } from "@db/models/enum";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async (event) => {
    if (event.locals.user && event.locals.user.role !== Role.USER) {
        console.log(event.locals.user.role);
        return redirect(302, "/dashboard");
    }
}