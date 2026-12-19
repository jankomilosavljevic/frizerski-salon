import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';

export const actions: Actions = {
	prijava: async ({ request, locals }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('lozinka') ?? '');

		const { error } = await locals.supabase.auth.signInWithPassword({ email, password });
		if (error) {
			const wrong = error.code === 'invalid_credentials' || error.code === 'validation_failed';
			if (!wrong) console.error('Prijava:', error.message);
			return fail(wrong ? 400 : 503, {
				email,
				message: wrong
					? 'Imejl ili lozinka nisu ispravni.'
					: 'Prijava trenutno ne radi. Pokušajte ponovo za koji minut.'
			});
		}
		const { data: isAdmin } = await locals.supabase.rpc('is_admin');
		if (!isAdmin) {
			await locals.supabase.auth.signOut({ scope: 'local' });
			return fail(403, { email, message: 'Ovaj nalog nema pristup admin panelu.' });
		}
		redirect(303, '/admin');
	},
	odjava: async ({ locals }) => {
		await locals.supabase.auth.signOut({ scope: 'local' });
		redirect(303, '/admin/prijava');
	}
};
