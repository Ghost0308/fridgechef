<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>FridgeChef - Shopping list</title>
</svelte:head>

<section class="mb-6">
	<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">Shopping</p>
	<h1 class="mt-1 text-3xl">What to buy next</h1>
	<p class="mt-2 text-[var(--color-ink-soft)]">
		Ingredients that unlock the recipes closest to what you already have.
	</p>
</section>

{#if data.missing.length === 0}
	<div class="panel text-center text-[var(--color-ink-soft)]">
		You have everything for your top recipes. Nothing to buy!
	</div>
{:else}
	<div class="panel">
		<ul class="divide-y divide-[var(--color-line)]">
			{#each data.missing as item}
				<li class="flex items-center gap-3 py-2">
					<input type="checkbox" class="size-4 accent-[var(--color-terra)]" />
					<span class="font-semibold">{item}</span>
				</li>
			{/each}
		</ul>
	</div>
{/if}

<section class="mt-8">
	<h2 class="mb-3 text-xl">Recipes these unlock</h2>
	<div class="grid gap-4 sm:grid-cols-3">
		{#each data.suggestions as s}
			<a href="/recipes/{s.recipe.id}" class="panel card-hover block">
				<h3 class="text-lg">{s.recipe.title}</h3>
				<p class="mt-1 text-sm text-[var(--color-ink-soft)]">Missing: {s.missing.join(', ') || 'none'}</p>
			</a>
		{/each}
	</div>
</section>
