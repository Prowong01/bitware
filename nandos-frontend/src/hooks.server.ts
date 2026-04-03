import type { Handle } from '@sveltejs/kit';
import { paraglideMiddleware } from '$lib/paraglide/server';
// import { auth } from '$lib/server/auth';
import { sequence } from '@sveltejs/kit/hooks';

const handleParaglide: Handle = ({ event, resolve }) =>
	paraglideMiddleware(event.request, ({ request, locale }) => {
		event.request = request;

		return resolve(event, {
			transformPageChunk: ({ html }) => html.replace('%paraglide.lang%', locale)
		});
	});

const handleHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);

	response.headers.set('X-Frame-Options', 'SAMEORIGIN'); // Prevent clickjacking
	response.headers.set('X-Content-Type-Options', 'nosniff'); // Prevent MIME-type sniffing
	response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin'); // Restrict referrer
	response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)'); // Restrict access to browser APIs (allow geolocation for map)
	response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload'); // Enforce HTTPS

	// CSP - make sure this is one continuous string
	const csp = [
		"default-src 'self'",
		"img-src 'self' data: blob: http://localhost:1337 http://211.24.90.67:8090 https://stagingapi.nandos.com.my https://stagingapi.nandos.com.sg https://*.googleapis.com https://*.gstatic.com https://*.google.com https://*.ggpht.com https://www.googletagmanager.com",
		"media-src 'self' http://localhost:1337 https://stagingapi.nandos.com.my https://stagingapi.nandos.com.sg https://*.s3.ap-southeast-1.amazonaws.com",
		"script-src 'self' 'unsafe-inline' 'unsafe-eval' https://maps.googleapis.com https://www.googletagmanager.com",
		"style-src 'self' 'unsafe-inline' https://fonts.googleapis.com/",
		"font-src 'self' data: https://fonts.googleapis.com/ https://fonts.gstatic.com/",
		"connect-src 'self' https://*.s3.ap-southeast-1.amazonaws.com https://maps.googleapis.com https://*.google.com https://*.googleapis.com https://www.googletagmanager.com https://www.google-analytics.com https://cdn.jsdelivr.net https://nandos.freshdesk.com",
		"worker-src 'self' blob:",
		'frame-src https://maps.googleapis.com https://*.google.com https://www.youtube-nocookie.com https://www.youtube.com'
	].join('; ');

	response.headers.set('Content-Security-Policy', csp);

	return response;
};

export const handle: Handle = sequence(handleHeaders, handleParaglide);
