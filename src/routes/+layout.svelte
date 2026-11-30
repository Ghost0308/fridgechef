<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import '../app.css';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Lora:wght@500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
</svelte:head>

<header class="sticky top-0 z-40 border-b border-[var(--color-line)] bg-[var(--color-cream)]/85 backdrop-blur-sm">
	<div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
		<a href="/" class="flex items-center gap-2.5">
			<span class="grid size-9 place-items-center rounded-xl bg-[var(--color-terra)] text-white text-lg">🥗</span>
			<span class="flex flex-col leading-tight">
				<span class="font-display text-lg font-bold text-[var(--color-ink)]">FridgeChef</span>
				<span class="text-[10px] uppercase tracking-widest text-[var(--color-ink-soft)]">Use what you have</span>
			</span>
		</a>
		<nav class="flex items-center gap-1">
			<a href="/" class="btn btn-ghost btn-small">Dashboard</a>
			<a href="/items" class="btn btn-ghost btn-small">Items</a>
			<a href="/recipes" class="btn btn-ghost btn-small">Recipes</a>
			<a href="/shopping" class="btn btn-ghost btn-small">Shopping</a>
		</nav>
	</div>
</header>

<main class="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
	{@render children()}
</main>

<footer class="border-t border-[var(--color-line)] px-4 py-6 text-center text-xs text-[var(--color-ink-soft)]">
	FridgeChef - keep food out of the bin. Data stays in your browser's database.
</footer>
