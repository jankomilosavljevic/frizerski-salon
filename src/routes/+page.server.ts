import { inBelgrade, weekdayIndex } from '#lib/dates.ts';
import { getOpeningHours, getServiceCategories, isClosedDay } from '#lib/server/db.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ setHeaders }) => {
	const today = inBelgrade(new Date()).day;
	const [categories, openingHours, closedToday] = await Promise.all([
		getServiceCategories(),
		getOpeningHours(),
		isClosedDay(today)
	]);
	// CDN čuva stranicu 5 minuta, pa je brza, a izmene cena se brzo vide.
	setHeaders({ 'cache-control': 'public, max-age=0, s-maxage=300' });
	return { categories, openingHours, closedToday, today: weekdayIndex(today) };
};
