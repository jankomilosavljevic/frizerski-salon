<script lang="ts">
	import { salon } from '#lib/salon.ts';
</script>

<svelte:head>
	<title>Zakazivanje | {salon.name}</title>
	<!-- Ukloniti kada zakazivanje proradi -->
	<meta name="robots" content="noindex" />
</svelte:head>

<section class="band">
	<div class="wrap">
		<h1>Onlajn zakazivanje uskoro</h1>
		<p>Dok ga ne pustimo u rad, termin možete da zakažete telefonom.</p>
		<a class="button" href="tel:{salon.phone.replaceAll(' ', '')}">Pozovite {salon.phone}</a>
	</div>
</section>

<style>
	section {
		min-height: 70svh;
		background: var(--pink);
	}
	h1 {
		font-size: clamp(40px, 6vw, 80px);
	}
	p {
		margin: 24px 0 32px;
		font-size: 19px;
	}
</style>
