<script lang="ts">
	import Hair from '#lib/Hair.svelte';
	import { weekdays } from '#lib/dates.ts';
	import { formatDuration, formatPrice, phoneHref, salon } from '#lib/salon.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// Od senke do odsjaja
	const shades = [
		{ name: 'Bakarna', tones: ['#6b1f12', '#96311a', '#bd4a22', '#da6b35', '#f09a5e'] },
		{ name: 'Čokoladna', tones: ['#2a120d', '#431f16', '#613022', '#834733', '#ab6a4e'] },
		{ name: 'Medno plava', tones: ['#8a5a26', '#b07a35', '#cf9a4c', '#e6ba70', '#f7dba0'] },
		{ name: 'Trešnja', tones: ['#3d0618', '#620a26', '#8a1034', '#b21d47', '#d94a6c'] },
		{ name: 'Crna', tones: ['#0f0d14', '#1c1922', '#2c2833', '#443f4e', '#6f697c'] }
	];
	let selected = $state(0);
	const hairVars = $derived(shades[selected].tones.map((c, i) => `--h${i}:${c}`).join(';'));

	const todayHours = $derived(data.closedToday ? null : data.openingHours[data.today]);

	const steps = [
		{ title: 'Izaberite uslugu', text: 'Uz svaku uslugu odmah vidite cenu i koliko traje.' },
		{ title: 'Izaberite termin', text: 'Prikazuju se samo termini koji su zaista slobodni.' },
		{ title: 'Potvrdite', text: 'Ostavite ime i telefon. Termin je vaš, bez pozivanja salona.' }
	];
</script>

<svelte:head>
	<title>{salon.name}</title>
	<meta
		name="description"
		content="Ženski frizerski salon: šišanje, boja, nega i svečane frizure. Pogledajte usluge i cene i zakažite termin onlajn."
	/>
</svelte:head>

<section class="hero" style={hairVars}>
	<div class="copy">
		<h1>{salon.name}</h1>
		<p class="lead">
			Šišanje, boja, nega i svečane frizure. Izaberite uslugu i vreme koje vam odgovara, u bilo
			koje doba dana.
		</p>
		<div class="actions">
			<a class="button" href="/zakazivanje">Zakažite termin</a>
			<a class="text-link" href="#usluge">Usluge i cene</a>
		</div>
		<fieldset>
			<legend>Isprobajte nijansu: <strong>{shades[selected].name}</strong></legend>
			<div class="swatches">
				{#each shades as shade, i (shade.name)}
					<label
						style="background:linear-gradient(120deg,{shade.tones[4]},{shade.tones[2]} 45%,{shade
							.tones[0]})"
					>
						<input type="radio" name="nijansa" value={i} bind:group={selected} />
						<span class="sr-only">{shade.name}</span>
					</label>
				{/each}
			</div>
		</fieldset>
	</div>
	<div class="hair"><Hair /></div>
</section>

<section class="band" id="usluge">
	<div class="wrap">
		<h2>Usluge i cene</h2>
		<div class="categories">
			{#each data.categories as category (category.id)}
				<article>
					<h3>{category.name}</h3>
					<p>{category.description}</p>
					<ul>
						{#each category.services as service (service.id)}
							<li>
								<a class="service" href="/zakazivanje?usluga={service.id}">{service.name}</a>
								<span class="price">{formatPrice(service)}</span>
								<span class="duration">{formatDuration(service.durationMin)}</span>
							</li>
						{/each}
					</ul>
				</article>
			{/each}
		</div>
	</div>
</section>

<section class="band booking" id="zakazivanje">
	<div class="wrap">
		<h2>Termin zakazujete za minut</h2>
		<ol>
			{#each steps as step (step.title)}
				<li>
					<h3>{step.title}</h3>
					<p>{step.text}</p>
				</li>
			{/each}
		</ol>
		<a class="button" href="/zakazivanje">Zakažite termin</a>
	</div>
</section>

<section class="band contact" id="kontakt">
	<div class="wrap">
		<div>
			<h2>Dođite kod nas</h2>
			<p class="address">{salon.address}</p>
			<a class="phone" href={phoneHref}>{salon.phone}</a>
			<p>
				{todayHours
					? `Danas radimo od ${todayHours.open} do ${todayHours.close}.`
					: 'Danas ne radimo, ali termin možete da zakažete onlajn.'}
			</p>
		</div>
		<dl aria-label="Radno vreme">
			{#each data.openingHours as hours, i (i)}
				<div class={{ today: i === data.today }}>
					<dt>{weekdays[i]}</dt>
					<dd>{hours ? `${hours.open} – ${hours.close}` : 'Ne radimo'}</dd>
				</div>
			{/each}
		</dl>
	</div>
</section>

<style>
	.hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 0.95fr);
		height: calc(100svh - 70px);
		min-height: 560px;
		max-height: 900px;
		background: var(--pink);
		overflow: hidden;
	}
	.copy {
		align-self: center;
		padding: 32px 24px 48px max(var(--gutter), calc((100vw - 1240px) / 2));
	}
	h1 {
		font-size: clamp(56px, 8.6vw, 136px);
		line-height: 0.95;
	}
	.lead {
		max-width: 30em;
		margin-top: 28px;
		font-size: clamp(17px, 1.5vw, 20px);
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px 28px;
		margin-top: 32px;
	}
	.text-link {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-weight: 600;
		text-underline-offset: 5px;
	}
	fieldset {
		margin: 44px 0 0;
		padding: 0;
		border: 0;
	}
	legend {
		padding: 0;
		font-size: 15px;
	}
	.swatches {
		display: flex;
		gap: 12px;
		margin-top: 12px;
	}
	.swatches label {
		width: 44px;
		height: 44px;
		border-radius: 50%;
		cursor: pointer;
	}
	.swatches label:has(:checked) {
		box-shadow:
			0 0 0 3px var(--pink),
			0 0 0 5px var(--wine);
	}
	.swatches label:has(:focus-visible) {
		outline: 3px solid var(--red);
		outline-offset: 7px;
	}
	.swatches input,
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: 0;
		opacity: 0;
		overflow: hidden;
		pointer-events: none;
	}

	.categories {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(48px, 6vw, 80px) clamp(40px, 8vw, 120px);
		margin-top: clamp(40px, 5vw, 72px);
	}
	article h3 {
		font-size: clamp(26px, 2.6vw, 34px);
	}
	article > p {
		margin-top: 10px;
		color: var(--wine-soft);
	}
	article ul {
		margin-top: 20px;
	}
	article li {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0 20px;
		padding: 14px 0;
		border-top: 1px solid var(--line);
	}
	.service,
	.price {
		font-size: 18px;
		font-weight: 600;
	}
	.service {
		text-decoration: none;
	}
	.service:hover {
		text-decoration: underline;
		text-underline-offset: 5px;
	}
	.price {
		font-variant-numeric: tabular-nums;
	}
	.duration {
		color: var(--wine-soft);
		font-size: 15px;
	}

	.booking {
		background: var(--wine);
		color: #fff;
	}
	.booking ol {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 40px;
		margin: clamp(40px, 5vw, 72px) 0 clamp(40px, 4vw, 56px);
	}
	.booking li {
		position: relative;
		padding-top: 34px;
	}
	/* Linija sa tačkama povezuje korake */
	.booking li::before {
		content: '';
		position: absolute;
		top: 7px;
		left: 0;
		right: -40px;
		height: 2px;
		background: var(--wine-soft);
	}
	.booking li:last-child::before {
		display: none;
	}
	.booking li::after {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--pink);
	}
	.booking h3 {
		font-size: clamp(26px, 2.6vw, 34px);
		color: var(--pink);
	}
	.booking p {
		max-width: 26em;
		margin-top: 12px;
	}

	.contact {
		background: var(--pink);
	}
	.contact .wrap {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 48px clamp(40px, 8vw, 120px);
		align-items: center;
	}
	.address {
		margin-top: 28px;
		font-size: 20px;
	}
	.phone {
		display: inline-block;
		margin: 6px 0 18px;
		font: 500 clamp(32px, 3.6vw, 48px) / 1.3 var(--display);
		text-decoration-thickness: 1px;
		text-underline-offset: 8px;
	}
	dl div {
		display: flex;
		justify-content: space-between;
		gap: 20px;
		padding: 11px 18px;
		border-radius: 999px;
		font-variant-numeric: tabular-nums;
	}
	dl .today {
		background: var(--wine);
		color: #fff;
		font-weight: 600;
	}

	@media (max-width: 720px) {
		.hero {
			display: flex;
			flex-direction: column;
			height: auto;
			max-height: none;
		}
		.copy {
			align-self: stretch;
			padding: 24px var(--gutter) 28px;
		}
		.lead {
			margin-top: 18px;
		}
		.actions {
			margin-top: 22px;
		}
		fieldset {
			margin-top: 24px;
		}
		.hair {
			height: 380px;
		}
		.categories,
		.contact .wrap {
			grid-template-columns: minmax(0, 1fr);
		}
		.booking ol {
			grid-template-columns: minmax(0, 1fr);
			gap: 0;
		}
		.booking li {
			padding: 0 0 36px 36px;
		}
		.booking li::before {
			top: 8px;
			bottom: -8px;
			left: 7px;
			right: auto;
			width: 2px;
			height: auto;
		}
		.booking li::after {
			top: 8px;
		}
		dl div {
			padding-inline: 16px;
			margin-inline: -16px;
		}
	}
</style>
