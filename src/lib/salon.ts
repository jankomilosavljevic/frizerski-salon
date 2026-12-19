/**
 * Podaci o salonu. Za sada su ovde kao primer, a kasnije dolaze iz Supabase
 * baze i menjaju se kroz admin panel. Stranice koriste samo ove tipove.
 */

export type Service = {
	id: string;
	name: string;
	durationMin: number;
	/** Cena u dinarima */
	price: number;
	/** Cena zavisi od dužine kose, pa se prikazuje kao „od“ */
	priceFrom?: boolean;
};

export type ServiceCategory = {
	id: string;
	name: string;
	description: string;
	services: Service[];
};

/** Radno vreme za jedan dan; null znači da salon ne radi. */
export type OpeningHours = { day: string; open: string; close: string } | { day: string; open: null };

export const salon = {
	name: 'Frizerski salon',
	phone: '011 555 0123',
	address: 'Ulica i broj, Beograd'
};

/** Ponedeljak je prvi. */
export const openingHours: OpeningHours[] = [
	{ day: 'Ponedeljak', open: '09:00', close: '20:00' },
	{ day: 'Utorak', open: '09:00', close: '20:00' },
	{ day: 'Sreda', open: '09:00', close: '20:00' },
	{ day: 'Četvrtak', open: '09:00', close: '20:00' },
	{ day: 'Petak', open: '09:00', close: '20:00' },
	{ day: 'Subota', open: '09:00', close: '16:00' },
	{ day: 'Nedelja', open: null }
];

export const serviceCategories: ServiceCategory[] = [
	{
		id: 'sisanje',
		name: 'Šišanje i feniranje',
		description: 'Uz svako šišanje idu pranje i kratak razgovor o obliku koji vam odgovara.',
		services: [
			{ id: 'zensko-sisanje', name: 'Žensko šišanje', durationMin: 45, price: 2200 },
			{ id: 'sisanje-feniranje', name: 'Šišanje i feniranje', durationMin: 75, price: 3200 },
			{ id: 'feniranje', name: 'Feniranje', durationMin: 40, price: 1500, priceFrom: true }
		]
	},
	{
		id: 'boja',
		name: 'Boja',
		description: 'Nijansu biramo zajedno, prema tenu i stanju kose.',
		services: [
			{ id: 'izrastak', name: 'Farbanje izrastka', durationMin: 90, price: 3500 },
			{ id: 'cela-kosa', name: 'Farbanje cele kose', durationMin: 120, price: 4800, priceFrom: true },
			{ id: 'balayage', name: 'Balayage', durationMin: 210, price: 12000, priceFrom: true }
		]
	},
	{
		id: 'nega',
		name: 'Nega',
		description: 'Za kosu oštećenu bojom, suncem ili peglom.',
		services: [
			{ id: 'dubinska-nega', name: 'Dubinska nega', durationMin: 30, price: 1800 },
			{ id: 'keratin', name: 'Keratinski tretman', durationMin: 150, price: 9000, priceFrom: true },
			{ id: 'krajevi', name: 'Osvežavanje krajeva', durationMin: 30, price: 1200 }
		]
	},
	{
		id: 'svecane',
		name: 'Svečane frizure',
		description: 'Za venčanja, mature i proslave, uz probu po dogovoru.',
		services: [
			{ id: 'svecana', name: 'Svečana frizura', durationMin: 75, price: 4000, priceFrom: true },
			{ id: 'mlada', name: 'Frizura za mladu', durationMin: 120, price: 9500 },
			{ id: 'lokne', name: 'Lokne i talasi', durationMin: 50, price: 2400 }
		]
	}
];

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

/** Indeks današnjeg dana (0 = ponedeljak) po vremenu u Srbiji. */
export function todayIndex(now = new Date()): number {
	const short = new Intl.DateTimeFormat('en-US', {
		weekday: 'short',
		timeZone: 'Europe/Belgrade'
	}).format(now);
	return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(short);
}
