<script lang="ts">
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { dayOfMonth, formatDay, monthName, weekdays } from '#lib/dates.ts';
	import { formatDuration, formatPrice, phoneHref, salon } from '#lib/salon.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	let chosen = $state('');
	let sending = $state(false);
	// Početna vrednost iz forme je za slanje bez JavaScript-a; posle toga ostaje šta je upisano
	let name = $state(untrack(() => form?.name ?? ''));
	let phone = $state(untrack(() => form?.phone ?? ''));
	const chosenTime = $derived(data.slots.find((s) => s.value === chosen)?.time);
	const slotGroups = $derived(
		[
			{ name: 'Pre podne', slots: data.slots.filter((s) => s.time < '12:00') },
			{ name: 'Posle podne', slots: data.slots.filter((s) => s.time >= '12:00') }
		].filter((g) => g.slots.length > 0)
	);
</script>

<svelte:head>
	<title>Zakazivanje | {salon.name}</title>
	<meta name="description" content="Izaberite uslugu i slobodan termin i zakažite onlajn." />
</svelte:head>

<section class="band">
	<div class="inner">
		{#if form?.booked}
			<div role="status">
				<h1 tabindex="-1" {@attach (h1) => h1.focus()}>Termin je zakazan</h1>
				<p class="booked">
					<strong>{form.booked.service}</strong><br />
					{formatDay(form.booked.day)} u {form.booked.time}
				</p>
				<p>
					{salon.address}. Ako ne možete da dođete, javite nam na
					<a href={phoneHref}>{salon.phone}</a>.
				</p>
			</div>
			<a class="button" href="/">Početna stranica</a>
		{:else if !data.service}
			<h1>Izaberite uslugu</h1>
			{#each data.categories as category (category.id)}
				<h2>{category.name}</h2>
				<ul class="services">
					{#each category.services as service (service.id)}
						<li>
							<a href="?usluga={service.id}">
								<strong>{service.name}</strong>
								<strong class="price">{formatPrice(service)}</strong>
								<span>{formatDuration(service.durationMin)}</span>
							</a>
						</li>
					{/each}
				</ul>
			{/each}
		{:else}
			<h1>Izaberite termin</h1>
			<div class="summary">
				<p>
					<strong>{data.service.name}</strong><br />
					{formatPrice(data.service)}, {formatDuration(data.service.durationMin)}
				</p>
				<a href="/zakazivanje">Promenite uslugu</a>
			</div>

			<h2>Dan</h2>
			<div class="calendar">
				{#each weekdays as name (name)}
					<span class="weekday"><abbr title={name}>{name.slice(0, 3)}</abbr></span>
				{/each}
				{#each data.calendar as { day, free }, i (day)}
					{const month = $derived(i === 0 || dayOfMonth(day) === 1 ? monthName(day).slice(0, 3) : '')}
					{#if free}
						<a
							class="day"
							href="?usluga={data.service.id}&dan={day}"
							aria-label={formatDay(day)}
							aria-current={day === data.day ? 'date' : undefined}
							data-sveltekit-reset="false"
							data-sveltekit-replacestate
						>
							{dayOfMonth(day)}<small>{month}</small>
						</a>
					{:else}
						<span class="day">{dayOfMonth(day)}<small>{month}</small></span>
					{/if}
				{/each}
			</div>

			{#if data.day}
				<form
					method="POST"
					use:enhance={() => {
						sending = true;
						return async ({ update }) => {
							// I posle greške osvežavamo termine: možda je neki upravo zauzet
							await update({ reset: false, refreshAll: true });
							sending = false;
						};
					}}
				>
					<input type="hidden" name="usluga" value={data.service.id} />
					<h2>Vreme</h2>
					<p class="chosen-day">{formatDay(data.day)}</p>
					{#each slotGroups as group (group.name)}
						<fieldset>
							<legend>{group.name}</legend>
							<div class="slots">
								{#each group.slots as slot (slot.value)}
									<label>
										<input
											type="radio"
											name="termin"
											value={slot.value}
											bind:group={chosen}
											required
										/>
										{slot.time}
									</label>
								{/each}
							</div>
						</fieldset>
					{/each}

					<h2>Vaši podaci</h2>
					<div class="fields">
						<label>
							Ime i prezime
							<input
								name="ime"
								autocomplete="name"
								minlength="2"
								maxlength="80"
								required
								bind:value={name}
							/>
						</label>
						<label>
							Telefon
							<input
								name="telefon"
								type="tel"
								autocomplete="tel"
								maxlength="30"
								required
								bind:value={phone}
							/>
						</label>
					</div>
					<p class="error" role="alert">{form?.message ?? ''}</p>
					<button class="button" disabled={sending}>
						{#if sending}
							Zakazujemo…
						{:else if chosenTime}
							Zakažite za {chosenTime}
						{:else}
							Zakažite termin
						{/if}
					</button>
				</form>
			{:else}
				<p class="none">
					U narednih pet nedelja nema slobodnih termina za ovu uslugu. Pozovite nas na
					<a href={phoneHref}>{salon.phone}</a>.
				</p>
			{/if}
		{/if}
	</div>
</section>

<style>
	section {
		min-height: 70svh;
		padding-top: clamp(32px, 5vw, 64px);
	}
	.inner {
		max-width: 720px;
		margin-inline: auto;
	}
	h1 {
		font-size: clamp(40px, 6vw, 72px);
	}
	h1:focus {
		outline: none;
	}
	h2 {
		margin-top: 44px;
		font-size: clamp(26px, 2.6vw, 34px);
	}

	.services {
		margin-top: 12px;
	}
	.services a {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0 20px;
		margin-inline: -16px;
		padding: 14px 16px;
		border-radius: 14px;
		text-decoration: none;
	}
	.services a:hover {
		background: var(--pink-pale);
	}
	.services strong {
		font-size: 18px;
		font-weight: 600;
	}
	.services span {
		color: var(--wine-soft);
		font-size: 15px;
	}
	.price {
		font-variant-numeric: tabular-nums;
	}

	.summary {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 24px;
		margin-top: 28px;
		padding: 18px 22px;
		border-radius: 18px;
		background: var(--pink);
	}
	.summary a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-weight: 600;
		text-underline-offset: 5px;
	}

	.calendar {
		display: grid;
		grid-template-columns: repeat(7, minmax(0, 1fr));
		gap: 6px;
		margin-top: 16px;
		text-align: center;
		font-variant-numeric: tabular-nums;
	}
	.weekday {
		color: var(--wine-soft);
		font-size: 14px;
	}
	abbr {
		text-decoration: none;
	}
	.day {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 52px;
		border-radius: 14px;
		line-height: 1.1;
		color: #8f6f7a;
	}
	.day small {
		font-size: 12px;
	}
	.day small:empty {
		display: none;
	}
	a.day {
		background: var(--pink-pale);
		color: var(--wine);
		font-weight: 600;
		text-decoration: none;
	}
	a.day:hover {
		background: var(--pink);
	}
	a.day[aria-current] {
		background: var(--wine);
		color: #fff;
	}

	.chosen-day {
		margin-top: 6px;
		color: var(--wine-soft);
	}
	fieldset {
		margin: 18px 0 0;
		padding: 0;
		border: 0;
	}
	legend {
		padding: 0;
		font-size: 15px;
		font-weight: 600;
	}
	.slots {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(76px, 1fr));
		gap: 8px;
		margin-top: 10px;
	}
	.slots label {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 46px;
		border: 1px solid var(--line);
		border-radius: 999px;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.slots label:hover {
		background: var(--pink-pale);
	}
	.slots label:has(:checked) {
		border-color: var(--wine);
		background: var(--wine);
		color: #fff;
	}
	.slots label:has(:focus-visible) {
		outline: 3px solid var(--red);
		outline-offset: 3px;
	}
	/* Ostaje preko cele oznake, da pregledač pokaže poruku na pravom mestu */
	.slots input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}

	.fields {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
		gap: 18px;
		margin-top: 18px;
	}
	.fields label {
		font-weight: 600;
	}
	.fields input {
		display: block;
		width: 100%;
		min-height: 54px;
		margin-top: 6px;
		padding: 0 18px;
		border: 1px solid #a9808e;
		border-radius: 14px;
		background: #fff;
		color: inherit;
		font: inherit;
		font-weight: 400;
	}
	.error {
		min-height: 1.55em;
		margin: 14px 0;
		color: var(--red-dark);
		font-weight: 600;
	}
	button {
		border: 0;
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
	button:disabled {
		opacity: 0.6;
		cursor: default;
	}
	.none {
		margin-top: 28px;
	}
	.booked {
		margin: 28px 0 18px;
		font-size: 22px;
	}
	.booked + p {
		margin-bottom: 32px;
	}
	@media (max-width: 480px) {
		form .button {
			width: 100%;
		}
	}
</style>
