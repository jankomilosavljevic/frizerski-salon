import { fail } from '@sveltejs/kit';
import { addDays, inBelgrade } from '#lib/dates.ts';
import { unwrap } from '#lib/server/db.ts';
import type { Actions, PageServerLoad } from './$types';

type Row = {
	id: string;
	starts_at: string;
	ends_at: string;
	customer_name: string;
	customer_phone: string;
	services: { name: string };
};

export const load: PageServerLoad = async ({ url, locals }) => {
	const today = inBelgrade(new Date()).day;
	const wanted = url.searchParams.get('od') ?? '';
	const valid = /^20\d\d-\d\d-\d\d$/.test(wanted) && !isNaN(Date.parse(wanted));
	const from = valid ? addDays(wanted, 0) : today;
	const days = Array.from({ length: 7 }, (_, i) => addDays(from, i));

	// Granice su po UTC-u, pa uzimamo dan više sa obe strane i delimo po našem vremenu
	const rows = unwrap(
		await locals.supabase
			.from('appointments')
			.select('id, starts_at, ends_at, customer_name, customer_phone, services(name)')
			.eq('status', 'confirmed')
			.gte('starts_at', addDays(from, -1))
			.lt('starts_at', addDays(from, 8))
			.order('starts_at')
	) as unknown as Row[];

	const appointments = rows.map((a) => {
		const start = inBelgrade(new Date(a.starts_at));
		return {
			id: a.id,
			day: start.day,
			start: start.time,
			end: inBelgrade(new Date(a.ends_at)).time,
			name: a.customer_name,
			phone: a.customer_phone,
			service: a.services.name
		};
	});
	return {
		today,
		from,
		previous: addDays(from, -7),
		next: addDays(from, 7),
		days: days.map((day) => ({ day, appointments: appointments.filter((a) => a.day === day) }))
	};
};

export const actions: Actions = {
	otkazi: async ({ request, locals }) => {
		const id = String((await request.formData()).get('id') ?? '');
		const { data, error } = await locals.supabase
			.from('appointments')
			.update({ status: 'cancelled' })
			.eq('id', id)
			.select('id');
		if (error || data.length === 0) {
			if (error) console.error('Otkazivanje:', error.message);
			return fail(400, { message: 'Termin nije otkazan. Osvežite stranicu i pokušajte ponovo.' });
		}
	}
};
