/**
 * Osnovni podaci o salonu i zajednički tipovi. Usluge, cene i radno vreme su u
 * Supabase bazi (src/lib/server/db.ts).
 */

export type Service = {
	id: string;
	name: string;
	durationMin: number;
	/** Cena u dinarima */
	price: number;
	/** Cena zavisi od dužine kose, pa se prikazuje kao „od“ */
	priceFrom: boolean;
};

export type ServiceCategory = {
	id: string;
	name: string;
	description: string;
	services: Service[];
};

/** Radno vreme za jedan dan; null znači da salon ne radi. */
export type OpeningHours = { open: string; close: string } | null;

export const salon = {
	name: 'Frizerski salon',
	phone: '011 555 0123',
	address: 'Ulica i broj, Beograd'
};

export const phoneHref = `tel:${salon.phone.replaceAll(' ', '')}`;

export function formatPrice(s: Service): string {
	// Ručno grupisanje: isti rezultat na serveru i u svakom pregledaču.
	const amount = String(s.price).replace(/\B(?=(\d{3})+$)/g, '.');
	return `${s.priceFrom ? 'od ' : ''}${amount} din`;
}

export function formatDuration(min: number): string {
	const h = Math.floor(min / 60);
	const m = min % 60;
	return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ');
}
