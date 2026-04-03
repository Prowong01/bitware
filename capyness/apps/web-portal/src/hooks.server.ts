import { sequence } from '@sveltejs/kit/hooks';
// import * as auth from '$lib/server/auth';
import type { Handle } from '@sveltejs/kit';
import { paraglideMiddleware } from '$lib/paraglide/server';
import * as auth from '$lib/server/auth.js';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		event.request = request;

		return resolve(event, {
			transformPageChunk: ({ html }) => html.replace('%paraglide.lang%', locale)
		});
	});

const handleAuth: Handle = async ({ event, resolve }) => {
	const sessionToken = event.cookies.get(auth.sessionCookieName);

	if (!sessionToken) {
		event.locals.user = null;
		event.locals.session = null;
		return resolve(event);
	}

	const { session, user } = await auth.validateSessionToken(sessionToken);

	if (session) {
		auth.setSessionTokenCookie(event, sessionToken, session.expiresAt);
	} else {
		auth.deleteSessionTokenCookie(event);
	}

	event.locals.user = user;
	event.locals.session = session;
	return resolve(event);
};

const handleHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);

	response.headers.set('X-Frame-Options', 'SAMEORIGIN'); // Prevent clickjacking
	response.headers.set('X-Content-Type-Options', 'nosniff'); // Prevent MIME-type sniffing
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin'); // Restrict referrer
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()'); // Restrict access to browser APIs
	response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload'); // Enforce HTTPS

	// CSP - make sure this is one continuous string
	const csp = [
		"default-src 'self'",
		"img-src 'self' data: https://*.s3.ap-southeast-1.amazonaws.com https://capyness-staging.s3.ap-southeast-1.amazonaws.com",
		"script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
		"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com/",
		"font-src 'self' data: https://fonts.googleapis.com/ https://fonts.gstatic.com/",
		"connect-src 'self' https://*.s3.ap-southeast-1.amazonaws.com https://challenges.cloudflare.com",
		"frame-src 'self' https://challenges.cloudflare.com"
	].join('; ');

	response.headers.set('Content-Security-Policy', csp);

	return response;
};

export const handle: Handle = sequence(handleAuth, handleHeaders, handleParaglide);
