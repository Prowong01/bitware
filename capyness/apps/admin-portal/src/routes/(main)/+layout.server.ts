import { Role } from "@db/models/enum";
import type { LayoutServerLoad } from "./$types";
import { redirect } from "@sveltejs/kit";
import type { MenuItemModel } from "$lib/server/models/general-model";

export const load: LayoutServerLoad = async (event) => {
    if (!event.locals.user || event.locals.user.role === Role.USER) {
        return redirect(302, "/login");
    }

    const menuItems: MenuItemModel[] = [];

    if (event.locals.user.role === Role.SUPERADMIN) {
        menuItems.push(
            {
                name: 'Dashboard',
                link: '/dashboard'
            },
            {
                name: 'Calendar',
                link: '/calendar'
            },
            {
                name: 'Therapists',
                link: '/therapists'
            },
            {
                name: 'Clients',
                link: '/clients'
            },
            {
                name: 'Packages',
                link: '/packages'
            },
            {
                name: 'Payments',
                link: '/payments'
            }
        );
    } else if (event.locals.user.role === Role.THERAPIST) { 
        menuItems.push(
            {
                name: 'Dashboard',
                link: '/dashboard'
            },
            {
                name: 'Calendar',
                link: '/calendar'
            },
            {
                name: 'Clients',
                link: '/clients'
            },
            {
                name: 'Profile',
                link: '/profile'
            },
        );
    }

    return {
        user: event.locals.user,
        menuItems: menuItems
    };
}