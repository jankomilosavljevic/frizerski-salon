<script lang="ts">
	import './admin.css';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const links = [
		{ href: '/admin', name: 'Termini' },
		{ href: '/admin/usluge', name: 'Usluge' },
		{ href: '/admin/radno-vreme', name: 'Radno vreme' }
	];
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

{#if page.route.id !== '/admin/prijava'}
	<header>
		<nav aria-label="Admin navigacija">
			{#each links as link (link.href)}
				<a href={link.href} aria-current={page.route.id === link.href ? 'page' : undefined}>
					{link.name}
				</a>
			{/each}
		</nav>
		<form method="POST" action="/admin/prijava?/odjava">
			<button>Odjavite se</button>
		</form>
	</header>
{/if}

<div class="admin">{@render children()}</div>

<style>
	header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0 24px;
		padding: 8px var(--gutter);
		background: var(--wine);
		color: #fff;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 24px;
	}
	a,
	button {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		text-decoration: none;
	}
	a[aria-current] {
		color: var(--pink);
		font-weight: 600;
		text-decoration: underline;
		text-underline-offset: 6px;
	}
	button {
		padding: 0;
		border: 0;
		background: none;
		color: var(--pink);
		font: inherit;
		cursor: pointer;
	}
</style>
