# Frizerski salon

Sajt za frizerske salone sa onlajn zakazivanjem termina.

**Tehnologije:** SvelteKit, TypeScript, običan CSS. Baza je na Supabase-u.

## Pokretanje

```sh
npm install
cp .env.example .env   # pa upisati podatke iz Supabase-a
npm run dev
```

Ostale komande: `npm run check` (provera tipova), `npm run build` (produkcija), `npm run preview`.

## Struktura

- `src/routes/+page.svelte`: početna stranica
- `src/routes/zakazivanje`: izbor usluge i termina, zakazivanje
- `src/lib/salon.ts`: ime, telefon i adresa salona (primer), zajednički tipovi
- `src/lib/server/db.ts`: čitanje iz baze
- `supabase/migrations`: struktura baze, pravila pristupa i početni podaci
- `src/lib/Hair.svelte`: ilustracija kose
- `src/app.css`: boje, fontovi i zajednički stilovi

## Plan

1. Početna stranica (gotovo)
2. Supabase: usluge, radno vreme, termini (gotovo)
3. Onlajn zakazivanje (gotovo)
4. Admin panel
5. Više frizera, svaki sa svojim nalogom i rasporedom
