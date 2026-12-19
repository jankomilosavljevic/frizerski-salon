<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDay, weekdays } from '#lib/dates.ts';
	import { salon } from '#lib/salon.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Radno vreme | {salon.name}</title>
</svelte:head>

{#snippet message(part: string)}
	{#if form?.part === part}
		<div class={['message', !form.saved && 'bad']} role="status">
			{form.message}
			{#if form.conflict}
				Već zakazanih termina tog dana: {form.conflict.booked}. Nisu otkazani.
				<a href="/admin?od={form.conflict.day}">Pogledajte ih</a>
			{/if}
		</div>
	{/if}
{/snippet}

<h1>Radno vreme</h1>
<form
	method="POST"
	action="?/sacuvaj"
	use:enhance={() =>
		({ update }) =>
			update({ reset: false })}
>
	{#each weekdays as name, i (name)}
		{const hours = $derived(data.openingHours[i])}
		<div class="row">
			<label class="check">
				<input type="checkbox" name="radi-{i}" checked={hours !== null} />
				{name}
			</label>
			<div class="times">
				<input
					type="time"
					name="od-{i}"
					aria-label="{name}, početak"
					value={hours?.open ?? '09:00'}
				/>
				<span>do</span>
				<input
					type="time"
					name="do-{i}"
					aria-label="{name}, kraj"
					value={hours?.close ?? '17:00'}
				/>
			</div>
			<span class="closed">Ne radimo</span>
		</div>
	{/each}
	{@render message('vreme')}
	<button class="button save">Sačuvajte radno vreme</button>
</form>

<h2>Neradni dani</h2>
<p class="intro">Praznici, odmor i drugi datumi kada se ne može zakazati.</p>
{#if data.closedDays.length > 0}
	<ul>
		{#each data.closedDays as { day, reason } (day)}
			<li>
				<span>
					<strong>{formatDay(day)} {day.slice(0, 4)}.</strong>{reason ? `, ${reason}` : ''}
				</span>
				<form method="POST" action="?/obrisi" use:enhance>
					<input type="hidden" name="dan" value={day} />
					<button class="quiet" aria-label="Uklonite: {formatDay(day)}">Uklonite</button>
				</form>
			</li>
		{/each}
	</ul>
{/if}
<form class="add" method="POST" action="?/dodaj" use:enhance>
	<label class="field">Datum <input type="date" name="dan" min={data.today} required /></label>
	<label class="field">Razlog (nije obavezno) <input name="razlog" maxlength="80" /></label>
	<button class="button">Dodajte</button>
</form>
{@render message('neradni')}

<style>
	form:first-of-type {
		margin-top: 24px;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 20px;
		padding: 8px 0;
		border-bottom: 1px solid var(--line);
	}
	.row .check {
		width: 150px;
	}
	.times {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.times input {
		width: 140px;
	}
	.closed {
		color: var(--wine-soft);
	}
	.row:has(:checked) .closed,
	.row:not(:has(:checked)) .times {
		display: none;
	}
	.save {
		margin-top: 20px;
	}
	.intro {
		margin-top: 6px;
		color: var(--wine-soft);
	}
	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 8px 0;
		border-bottom: 1px solid var(--line);
	}
	li form:first-of-type {
		margin: 0;
	}
	.add {
		display: grid;
		grid-template-columns: 200px minmax(0, 1fr) auto;
		align-items: end;
		gap: 12px 16px;
		margin-top: 20px;
	}
	@media (max-width: 560px) {
		.add {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
