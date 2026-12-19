import { error } from '@sveltejs/kit';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '$app/env/private';
import type { OpeningHours, ServiceCategory } from '#lib/salon.ts';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
	auth: { persistSession: false, autoRefreshToken: false }
});

/** Vraća podatke upita ili prikazuje stranicu sa greškom. */
export function unwrap<T>(result: { data: T; error: { message: string } | null }): NonNullable<T> {
	if (result.error || result.data == null) {
		console.error('Supabase:', result.error?.message);
		error(503, 'Podaci trenutno nisu dostupni');
	}
	return result.data;
}

export async function getServiceCategories(): Promise<ServiceCategory[]> {
	const rows = unwrap(
		await supabase
			.from('service_categories')
			.select('id, name, description, services(id, name, duration_min, price, price_from)')
			.order('sort_order')
			.order('sort_order', { referencedTable: 'services' })
	);
	return rows
		.map((c) => ({
			id: c.id,
			name: c.name,
			description: c.description,
			services: c.services.map((s) => ({
				id: s.id,
				name: s.name,
				durationMin: s.duration_min,
				price: s.price,
				priceFrom: s.price_from
			}))
		}))
		.filter((c) => c.services.length > 0);
}

/** Ponedeljak je prvi. */
export async function getOpeningHours(): Promise<OpeningHours[]> {
	const rows = unwrap(
		await supabase.from('opening_hours').select('opens_at, closes_at').order('weekday')
	);
	return rows.map((h) =>
		h.opens_at ? { open: h.opens_at.slice(0, 5), close: h.closes_at.slice(0, 5) } : null
	);
}

export async function isClosedDay(day: string): Promise<boolean> {
	return unwrap(await supabase.from('closed_days').select('day').eq('day', day)).length > 0;
}
