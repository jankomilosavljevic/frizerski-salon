# Frizerski salon

Sajt za frizerske salone sa onlajn zakazivanjem termina.

**Tehnologije:** SvelteKit, TypeScript, običan CSS. Baza i prijava biće na Supabase-u.

## Pokretanje

```sh
npm install
npm run dev
```

Ostale komande: `npm run check` (provera tipova), `npm run build` (produkcija), `npm run preview`.

## Struktura

- `src/routes/+page.svelte`: početna stranica
- `src/routes/zakazivanje`: privremena stranica dok se ne napravi zakazivanje
- `src/lib/salon.ts`: podaci o salonu, usluge, cene i radno vreme (primer, kasnije iz baze)
- `src/lib/Hair.svelte`: ilustracija kose
- `src/app.css`: boje, fontovi i zajednički stilovi

## Plan

1. Početna stranica (gotovo)
2. Supabase: usluge, radno vreme, termini
3. Onlajn zakazivanje
4. Admin panel
5. Više frizera, svaki sa svojim nalogom i rasporedom
