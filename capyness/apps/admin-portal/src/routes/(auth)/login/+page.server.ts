import { fail, redirect } from '@sveltejs/kit';
import type { RequestEvent } from './$types';
import { getUserByEmail, updateUser } from '@db/operations/user-operation';
import bcrypt from 'bcrypt';
import * as auth from '$lib/server/auth';
import { Role } from '@db/models/enum';

export const actions = {
    login: async (event: RequestEvent) => {
        const data = await event.request.formData();

        const email = data.get('email') as string;
        const password = data.get('password') as string;
        const rememberMe = data.get('rememberMe') === 'on';

        if (!email) {
            return fail(400, { field: 'email', error: 'Missing email' });
        }

        if (!password) {
            return fail(400, { field: 'password', error: 'Missing password' });
        }

        if (!validatePassword(password)) {
            return fail(400, { field: 'password', error: 'Invalid password' });
        }

        const user = await getUserByEmail(email);

        if (user === null || user.role === Role.USER) {
            return fail(400, { field: 'email', error: 'Invalid email' });
        }

        const result = await bcrypt.compare(password, user.password);

        if (!result) {
            return fail(400, { field: 'password', error: 'Invalid password' });
        }

        const sessionToken = auth.generateSessionToken();
        const session = await auth.createSession(sessionToken, user.id, rememberMe);
        auth.setSessionTokenCookie(event, sessionToken, session.expiresAt);

        if (user.code !== '') {
            user.code = '';
            await updateUser(user);
        }        

        return redirect(302, '/dashboard');
    },
}

function validatePassword(password: unknown): password is string {
	return (
		typeof password === 'string' &&
		password.length >= 6 &&
		password.length <= 255
	);
}