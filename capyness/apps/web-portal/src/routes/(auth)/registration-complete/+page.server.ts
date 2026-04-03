import { redirect } from "@sveltejs/kit";
import type { PageServerLoad } from "./$types";
import { getUserById } from "@db/operations/user-operation";

export const load: PageServerLoad = async (event) => {
    const userId = event.url.searchParams.get("userId");
    const code = event.url.searchParams.get("code");

    if (!userId || !code) {
        return redirect(302, "/");
    }

    const user = await getUserById(userId);
    if (!user) {
        return redirect(302, "/");
    }

    if (user.code !== code) {
        return redirect(302, "/");
    }
}