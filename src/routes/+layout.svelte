<script lang="ts">
	import '@fontsource-variable/bodoni-moda';
	import '@fontsource-variable/figtree';
	import '../app.css';
	import { page } from '$app/state';
	import favicon from '#lib/assets/favicon.svg';
	import { salon } from '#lib/salon.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Admin panel ima svoje zaglavlje
	const isAdmin = $derived(page.route.id?.startsWith('/admin') ?? false);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<meta name="theme-color" content="#ffffff" />
</svelte:head>

{#if !isAdmin}
	<header>
		<div class="wrap">
			<a class="name" href="/">{salon.name}</a>
			<nav aria-label="Glavna navigacija">
				<a href="/#usluge">Usluge i cene</a>
				<a href="/#zakazivanje">Kako se zakazuje</a>
				<a href="/#kontakt">Kontakt</a>
			</nav>
			<a class="button" href="/zakazivanje">Zakažite</a>
		</div>
	</header>
{/if}

<main>{@render children()}</main>

{#if !isAdmin}
	<footer>
		<div class="wrap">
			<p>{salon.name}</p>
			<nav aria-label="Navigacija u podnožju">
				<a href="/#usluge">Usluge i cene</a>
				<a href="/#kontakt">Kontakt</a>
				<a href="/zakazivanje">Zakazivanje</a>
			</nav>
		</div>
	</footer>
{/if}

<style>
	header {
		position: sticky;
		top: 0;
		z-index: 10;
		padding: 12px var(--gutter);
		background: #fff;
	}
	header .wrap {
		display: flex;
		align-items: center;
		gap: 32px;
	}
	.name {
		margin-right: auto;
		font: 600 22px/1.1 var(--display);
		text-decoration: none;
		white-space: nowrap;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 28px;
	}
	nav a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		text-decoration: none;
	}
	nav a:hover {
		text-decoration: underline;
		text-underline-offset: 5px;
	}
	header .button {
		min-height: 46px;
		padding: 0 24px;
	}
	@media (max-width: 820px) {
		header nav {
			display: none;
		}
	}
	footer {
		padding: 32px var(--gutter);
		background: var(--wine);
		color: var(--pink);
	}
	footer .wrap {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px 32px;
	}
	footer p {
		font: 500 22px/1.1 var(--display);
	}
</style>
