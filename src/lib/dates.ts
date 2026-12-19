/** Datumi su tekst oblika „2026-12-21“, uvek po vremenu u Srbiji. */

export const weekdays = [
	'Ponedeljak',
	'Utorak',
	'Sreda',
	'Četvrtak',
	'Petak',
	'Subota',
	'Nedelja'
];

const months = [
	'januar',
	'februar',
	'mart',
	'april',
	'maj',
	'jun',
	'jul',
	'avgust',
	'septembar',
	'oktobar',
	'novembar',
	'decembar'
];

const belgrade = new Intl.DateTimeFormat('en-GB', {
	timeZone: 'Europe/Belgrade',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit',
	hourCycle: 'h23'
});

export function inBelgrade(date: Date): { day: string; time: string } {
	const p = Object.fromEntries(belgrade.formatToParts(date).map((x) => [x.type, x.value]));
	return { day: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}

export function addDays(day: string, count: number): string {
	const d = new Date(`${day}T00:00:00Z`);
	d.setUTCDate(d.getUTCDate() + count);
	return d.toISOString().slice(0, 10);
}

/** 0 = ponedeljak */
export function weekdayIndex(day: string): number {
	return (new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7;
}

export const dayOfMonth = (day: string) => Number(day.slice(8));
export const monthName = (day: string) => months[Number(day.slice(5, 7)) - 1];

/** „ponedeljak, 21. decembar“ */
export function formatDay(day: string): string {
	return `${weekdays[weekdayIndex(day)].toLowerCase()}, ${dayOfMonth(day)}. ${monthName(day)}`;
}
