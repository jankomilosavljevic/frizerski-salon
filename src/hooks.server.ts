import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit/hooks';
import { createServerClient } from '@supabase/ssr';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '$app/env/private';

const LOGIN = '/admin/prijava';

// Jedina provera pristupa za ceo /admin: važi i za stranice i za slanje formi.
// Baza (RLS) nezavisno proverava isto.
export const handle: Handle = async ({ event, resolve }) => {
	if (!event.route.id?.startsWith('/admin')) return resolve(event);

	const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
		cookies: {
			getAll: () => event.cookies.getAll(),
			setAll: (cookies) => {
				for (const { name, value, options } of cookies) {
					event.cookies.set(name, value, { ...options, path: '/', httpOnly: true });
				}
			}
		}
	});
	event.locals.supabase = supabase;

	const { data } = await supabase.auth.getUser();
	const isAdmin = data.user ? (await supabase.rpc('is_admin')).data === true : false;

	const onLogin = event.route.id === LOGIN;
	if (!isAdmin && !onLogin) redirect(303, LOGIN);
	if (isAdmin && onLogin && event.request.method === 'GET') redirect(303, '/admin');

	const response = await resolve(event);
	response.headers.set('cache-control', 'private, no-store');
	return response;
};
