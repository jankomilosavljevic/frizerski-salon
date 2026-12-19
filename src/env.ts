import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	SUPABASE_URL: { description: 'Adresa Supabase projekta' },
	SUPABASE_PUBLISHABLE_KEY: { description: 'Javni (publishable) Supabase ključ' }
});
