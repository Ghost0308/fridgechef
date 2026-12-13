<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { page } from '$app/state';
	// Fonts are bundled with the app so no page load goes out to a font CDN.
	import '@fontsource/barlow/400.css';
	import '@fontsource/barlow/500.css';
	import '@fontsource/barlow/600.css';
	import '@fontsource/barlow-condensed/600.css';
	import '@fontsource/barlow-condensed/700.css';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const links = [
		{ href: '/', label: 'Today' },
		{ href: '/items', label: 'Fridge' },
		{ href: '/recipes', label: 'Recipes' },
		{ href: '/shopping', label: 'Shopping' }
	];
	const current = (href: string) =>
		href === '/' ? page.url.pathname === '/' : page.url.pathname.startsWith(href);
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<a
	href="#main"
	class="btn btn-secondary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50"
>
	Skip to content
</a>

<header class="border-b border-[var(--color-line)] bg-[var(--color-shelf)]">
	<div
		class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-8"
	>
		<a href="/" class="font-display text-3xl font-bold no-underline">
			Fridge<span class="text-[var(--color-leaf)]">Chef</span>
		</a>
		<nav aria-label="Main">
			<ul class="flex items-center gap-1">
				{#each links as link}
					<li>
						<a
							href={link.href}
							aria-current={current(link.href) ? 'page' : undefined}
							class="block rounded-lg px-3 py-2 font-semibold text-[var(--color-ink-soft)] no-underline hover:bg-[var(--color-frost)] hover:text-[var(--color-ink)] aria-[current=page]:bg-[var(--color-ink)] aria-[current=page]:text-white"
						>
							{link.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</div>
</header>

<main id="main" class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
	{@render children()}
</main>

<footer class="mx-auto max-w-6xl px-4 pb-10 pt-4 text-sm text-[var(--color-ink-soft)] sm:px-6 lg:px-8">
	Your list lives in a database on the machine running FridgeChef. Nothing is sent anywhere else.
</footer>
