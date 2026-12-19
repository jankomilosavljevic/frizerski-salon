import { fail } from '@sveltejs/kit';
import { addDays, inBelgrade, weekdayIndex } from '#lib/dates.ts';
import { getServiceCategories, supabase, unwrap } from '#lib/server/db.ts';
import type { Actions, PageServerLoad } from './$types';

const WEEKS = 5;

export const load: PageServerLoad = async ({ url }) => {
	const categories = await getServiceCategories();
	const service = categories
		.flatMap((c) => c.services)
		.find((s) => s.id === url.searchParams.get('usluga'));
	if (!service) return { categories, service: null, calendar: [], day: null, slots: [] };

	const today = inBelgrade(new Date()).day;
	const monday = addDays(today, -weekdayIndex(today));
	const days = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(monday, i));
	const free: string[] = unwrap(
		await supabase.rpc('available_days', {
			p_service: service.id,
			p_from: today,
			p_to: days[days.length - 1]
		})
	);

	// Bez izabranog dana nudimo prvi slobodan
	const wanted = url.searchParams.get('dan');
	const day = wanted && free.includes(wanted) ? wanted : (free[0] ?? null);
	const slots: { starts_at: string }[] = day
		? unwrap(
				await supabase.rpc('available_slots', { p_service: service.id, p_from: day, p_to: day })
			)
		: [];

	return {
		categories,
		service,
		calendar: days.map((d) => ({ day: d, free: free.includes(d) })),
		day,
		slots: slots.map((s) => ({
			value: s.starts_at,
			time: inBelgrade(new Date(s.starts_at)).time
		}))
	};
};

const messages: Record<string, string> = {
	invalid_name: 'Upišite ime i prezime.',
	invalid_phone: 'Proverite broj telefona, na primer 064 123 4567.',
	slot_taken: 'Taj termin više nije slobodan. Izaberite drugi.',
	too_many: 'Sa ovim brojem su već zakazana tri termina. Za još jedan nas pozovite.'
};

export const actions: Actions = {
	default: async ({ request }) => {
		const form = await request.formData();
		const text = (key: string) => String(form.get(key) ?? '').trim();
		const serviceId = text('usluga');
		const startsAt = new Date(text('termin'));
		const name = text('ime');
		const phone = text('telefon');

		if (isNaN(startsAt.getTime())) {
			return fail(400, { name, phone, message: 'Izaberite vreme.' });
		}
		const { error } = await supabase.rpc('book_appointment', {
			p_service: serviceId,
			p_starts_at: startsAt.toISOString(),
			p_name: name,
			p_phone: phone
		});
		if (error) {
			const message = messages[error.message];
			if (!message) console.error('Zakazivanje:', error.message);
			return fail(message ? 400 : 503, {
				name,
				phone,
				message: message ?? 'Zakazivanje nije uspelo. Pokušajte ponovo ili nas pozovite.'
			});
		}

		const services = (await getServiceCategories()).flatMap((c) => c.services);
		return {
			booked: {
				service: services.find((s) => s.id === serviceId)?.name ?? '',
				...inBelgrade(startsAt)
			}
		};
	}
};
