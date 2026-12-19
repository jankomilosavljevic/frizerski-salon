<script lang="ts">
	import { enhance } from '$app/forms';
	import { salon } from '#lib/salon.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Usluge | {salon.name}</title>
</svelte:head>

{#snippet message(id: string)}
	{#if form?.id === id}
		<p class={['message', !form.saved && 'bad']} role="status">{form.message}</p>
	{/if}
{/snippet}

{#snippet fields(s?: { name: string; duration_min: number; price: number; price_from: boolean })}
	<label class="field name">
		Naziv
		<input name="naziv" minlength="2" maxlength="80" required value={s?.name ?? ''} />
	</label>
	<label class="field">
		Minuta
		<input
			name="trajanje"
			type="number"
			min="5"
			max="600"
			step="1"
			required
			value={s?.duration_min ?? ''}
		/>
	</label>
	<label class="field">
		Cena u dinarima
		<input
			name="cena"
			type="number"
			min="0"
			max="1000000"
			step="1"
			required
			value={s?.price ?? ''}
		/>
	</label>
	<label class="check">
		<input name="od" type="checkbox" checked={s?.price_from ?? false} /> Cena „od“
	</label>
{/snippet}

<h1>Usluge</h1>
<p class="intro">
	Izmene se na početnoj stranici vide u roku od pet minuta. Već zakazani termini zadržavaju svoje
	trajanje.
</p>

{#each data.categories as category (category.id)}
	<h2>{category.name}</h2>
	{#each category.services as service (service.id)}
		<form
			method="POST"
			action="?/sacuvaj"
			use:enhance={() =>
				({ update }) =>
					update({ reset: false })}
		>
			<input type="hidden" name="id" value={service.id} />
			{@render fields(service)}
			<label class="check">
				<input name="aktivna" type="checkbox" checked={service.active} /> Na sajtu
			</label>
			<button class="quiet" aria-label="Sačuvajte: {service.name}">Sačuvajte</button>
			{@render message(service.id)}
		</form>
	{/each}
{/each}

<h2>Nova usluga</h2>
<form method="POST" action="?/dodaj" use:enhance>
	{@render fields()}
	<label class="field">
		Kategorija
		<select name="kategorija">
			{#each data.categories as category (category.id)}
				<option value={category.id}>{category.name}</option>
			{/each}
		</select>
	</label>
	<button class="button">Dodajte</button>
	{@render message('nova')}
</form>

<style>
	.intro {
		margin-top: 12px;
		color: var(--wine-soft);
	}
	form {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		align-items: end;
		gap: 10px 16px;
		padding: 18px 0;
		border-bottom: 1px solid var(--line);
	}
	.name {
		grid-column: span 2;
	}
	button {
		justify-content: center;
		justify-self: start;
	}
	form .message {
		grid-column: 1 / -1;
		margin: 0;
	}
	@media (max-width: 640px) {
		form {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
</style>
