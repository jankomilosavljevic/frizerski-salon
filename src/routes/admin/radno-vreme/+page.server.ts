import { fail } from '@sveltejs/kit';
import { addDays, inBelgrade, weekdays } from '#lib/dates.ts';
import { getOpeningHours, unwrap } from '#lib/server/db.ts';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const today = inBelgrade(new Date()).day;
	const [openingHours, closedDays] = await Promise.all([
		getOpeningHours(),
		locals.supabase.from('closed_days').select('day, reason').gte('day', today).order('day')
	]);
	return { today, openingHours, closedDays: unwrap(closedDays) };
};

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export const actions: Actions = {
	sacuvaj: async ({ request, locals }) => {
		const form = await request.formData();
		const rows = weekdays.map((name, weekday) => ({
			name,
			weekday,
			works: form.has(`radi-${weekday}`),
			open: String(form.get(`od-${weekday}`) ?? ''),
			close: String(form.get(`do-${weekday}`) ?? '')
		}));
		const bad = rows.find(
			(r) => r.works && !(TIME.test(r.open) && TIME.test(r.close) && r.open < r.close)
		);
		if (bad) {
			return fail(400, { part: 'vreme', message: `${bad.name}: kraj mora da bude posle početka.` });
		}
		const results = await Promise.all(
			rows.map((r) =>
				locals.supabase
					.from('opening_hours')
					.update({ opens_at: r.works ? r.open : null, closes_at: r.works ? r.close : null })
					.eq('weekday', r.weekday)
					.select('weekday')
			)
		);
		const failed = results.find((r) => r.error || r.data.length === 0);
		if (failed) {
			console.error('Radno vreme:', failed.error?.message);
			return fail(503, {
				part: 'vreme',
				message: 'Nisu sačuvani svi dani. Proverite ih i pokušajte ponovo.'
			});
		}
		return { part: 'vreme', saved: true, message: 'Radno vreme je sačuvano.' };
	},
	dodaj: async ({ request, locals }) => {
		const form = await request.formData();
		const day = String(form.get('dan') ?? '');
		const reason = String(form.get('razlog') ?? '')
			.trim()
			.slice(0, 80);
		const { error } = await locals.supabase.from('closed_days').insert({ day, reason });
		if (error) {
			const exists = error.code === '23505';
			if (!exists) console.error('Neradni dan:', error.message);
			return fail(400, {
				part: 'neradni',
				message: exists ? 'Taj dan je već neradan.' : 'Dan nije dodat. Proverite datum.'
			});
		}

		// Zakazani termini ostaju, pa salon mora da zna da ih ima
		const { data } = await locals.supabase
			.from('appointments')
			.select('starts_at')
			.eq('status', 'confirmed')
			.gte('starts_at', addDays(day, -1))
			.lt('starts_at', addDays(day, 2));
		const booked = (data ?? []).filter((a) => inBelgrade(new Date(a.starts_at)).day === day).length;
		return {
			part: 'neradni',
			saved: true,
			message: 'Neradni dan je dodat.',
			conflict: booked > 0 ? { day, booked } : null
		};
	},
	obrisi: async ({ request, locals }) => {
		const day = String((await request.formData()).get('dan') ?? '');
		const { error } = await locals.supabase.from('closed_days').delete().eq('day', day);
		if (error) {
			console.error('Neradni dan:', error.message);
			return fail(400, { part: 'neradni', message: 'Dan nije uklonjen. Pokušajte ponovo.' });
		}
		return { part: 'neradni', saved: true, message: 'Dan je ponovo radni.' };
	}
};
