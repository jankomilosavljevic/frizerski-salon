<script lang="ts">
	import { salon } from '#lib/salon.ts';
	import type { PageProps } from './$types';

	let { form }: PageProps = $props();
</script>

<svelte:head>
	<title>Prijava | {salon.name}</title>
</svelte:head>

<form method="POST" action="?/prijava">
	<h1>Prijava</h1>
	<label class="field">
		Imejl
		<input name="email" type="email" autocomplete="username" required value={form?.email ?? ''} />
	</label>
	<label class="field">
		Lozinka
		<input name="lozinka" type="password" autocomplete="current-password" required />
	</label>
	{#if form?.message}<p class="message bad" role="alert">{form.message}</p>{/if}
	<button class="button">Prijavite se</button>
</form>

<style>
	form {
		display: grid;
		gap: 18px;
		max-width: 380px;
		margin: 8vh auto 0;
	}
	.message {
		margin: 0;
	}
</style>
