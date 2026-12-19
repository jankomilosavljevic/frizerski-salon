<script lang="ts">
	import { page } from '$app/state';
	import { phoneHref, salon } from '#lib/salon.ts';
</script>

<svelte:head>
	<title>Greška | {salon.name}</title>
</svelte:head>

<section class="band">
	<div class="wrap">
		{#if page.status === 404}
			<h1>Ova stranica ne postoji</h1>
			<p>Možda je adresa pogrešno ukucana.</p>
			<a class="button" href="/">Početna stranica</a>
		{:else}
			<h1>Nešto nije u redu</h1>
			<p>Pokušajte ponovo za koji minut, ili zakažite telefonom.</p>
			<a class="button" href={phoneHref}>Pozovite {salon.phone}</a>
		{/if}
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
