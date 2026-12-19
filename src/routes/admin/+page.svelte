<script lang="ts">
	import { enhance } from '$app/forms';
	import { formatDay } from '#lib/dates.ts';
	import { salon } from '#lib/salon.ts';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

<svelte:head>
	<title>Termini | {salon.name}</title>
</svelte:head>

<div class="top">
	<h1>Termini</h1>
	<!-- Za mušterije koje zovu telefonom -->
	<a class="button" href="/zakazivanje">Dodajte termin</a>
</div>

<nav aria-label="Izbor nedelje">
	<a class="quiet" href="?od={data.previous}">Prethodnih 7 dana</a>
	<a class="quiet" href="/admin">Danas</a>
	<a class="quiet" href="?od={data.next}">Narednih 7 dana</a>
</nav>

{#if form?.message}<p class="message bad" role="alert">{form.message}</p>{/if}

{#each data.days as { day, appointments } (day)}
	<section>
		<h2>{day === data.today ? 'Danas, ' : ''}{formatDay(day)}</h2>
		{#if appointments.length === 0}
			<p class="empty">Nema termina.</p>
		{:else}
			<ul>
				{#each appointments as a (a.id)}
					<li>
						<strong class="time">{a.start} – {a.end}</strong>
						<div>
							<strong>{a.name}</strong>, <a href="tel:{a.phone}">{a.phone}</a><br />
							{a.service}
						</div>
						<form
							method="POST"
							action="?/otkazi&od={data.from}"
							use:enhance={({ cancel }) => {
								if (!confirm(`Otkazati termin: ${a.name}, ${formatDay(day)} u ${a.start}?`)) cancel();
							}}
						>
							<input type="hidden" name="id" value={a.id} />
							<button class="quiet" aria-label="Otkažite termin: {a.name}, {a.start}">Otkažite</button>
						</form>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
{/each}

<style>
	.top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-top: 24px;
	}
	section h2 {
		margin-top: 36px;
	}
	.empty {
		margin-top: 6px;
		color: var(--wine-soft);
	}
	ul {
		margin-top: 10px;
	}
	li {
		display: grid;
		grid-template-columns: 130px minmax(0, 1fr) auto;
		align-items: center;
		gap: 6px 20px;
		padding: 12px 0;
		border-top: 1px solid var(--line);
	}
	.time {
		font-variant-numeric: tabular-nums;
	}
	@media (max-width: 560px) {
		li {
			grid-template-columns: minmax(0, 1fr) auto;
		}
		.time {
			grid-column: 1 / -1;
		}
	}
</style>
