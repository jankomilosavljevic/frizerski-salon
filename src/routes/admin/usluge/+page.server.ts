import { fail } from '@sveltejs/kit';
import { unwrap } from '#lib/server/db.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => ({
	categories: unwrap(
		await locals.supabase
			.from('service_categories')
			.select('id, name, services(id, name, duration_min, price, price_from, active)')
			.order('sort_order')
			.order('sort_order', { referencedTable: 'services' })
	)
});

function readService(form: FormData) {
	const name = String(form.get('naziv') ?? '').trim();
	const duration_min = Number(form.get('trajanje') || NaN);
	const price = Number(form.get('cena') || NaN);
	if (name.length < 2 || name.length > 80) return { message: 'Naziv mora da ima 2 do 80 slova.' };
	if (!Number.isInteger(duration_min) || duration_min < 5 || duration_min > 600) {
		return { message: 'Trajanje mora da bude od 5 do 600 minuta.' };
	}
	if (!Number.isInteger(price) || price < 0 || price > 1_000_000) {
		return { message: 'Cena mora da bude ceo broj dinara.' };
	}
	return { service: { name, duration_min, price, price_from: form.has('od') } };
}

const slug = (name: string) =>
	name
		.toLowerCase()
		.replaceAll('đ', 'dj')
		.normalize('NFD')
		.replace(/\p{M}/gu, '')
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

export const actions: Actions = {
	sacuvaj: async ({ request, locals }) => {
		const form = await request.formData();
		const id = String(form.get('id') ?? '');
		const { service, message } = readService(form);
		if (!service) return fail(400, { id, message });

		const { data, error } = await locals.supabase
			.from('services')
			.update({ ...service, active: form.has('aktivna') })
			.eq('id', id)
			.select('id');
		if (error || data.length === 0) {
			if (error) console.error('Usluga:', error.message);
			return fail(400, { id, message: 'Usluga nije sačuvana. Pokušajte ponovo.' });
		}
		return { id, saved: true, message: 'Sačuvano.' };
	},
	dodaj: async ({ request, locals }) => {
		const form = await request.formData();
		const { service, message } = readService(form);
		if (!service) return fail(400, { id: 'nova', message });

		const { error } = await locals.supabase.from('services').insert({
			...service,
			id: slug(service.name) || crypto.randomUUID(),
			category_id: String(form.get('kategorija') ?? ''),
			sort_order: 1000 // na kraj kategorije
		});
		if (error) {
			const exists = error.code === '23505';
			if (!exists) console.error('Nova usluga:', error.message);
			return fail(400, {
				id: 'nova',
				message: exists
					? 'Usluga sa tim nazivom već postoji.'
					: 'Usluga nije dodata. Pokušajte ponovo.'
			});
		}
		return { id: 'nova', saved: true, message: 'Usluga je dodata.' };
	}
};
