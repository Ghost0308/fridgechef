<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>FridgeChef - Recipes</title>
</svelte:head>

<section class="mb-6">
	<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">Recipes</p>
	<h1 class="mt-1 text-3xl">Cook from what you have</h1>
	<p class="mt-2 text-[var(--color-ink-soft)]">
		Suggestions ranked by how many ingredients you already own.
	</p>
</section>

<section class="mb-10">
	<h2 class="mb-3 text-xl">Best matches for your fridge</h2>
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.suggestions as s}
			<a href="/recipes/{s.recipe.id}" class="panel card-hover block">
				<div class="flex items-start justify-between gap-2">
					<h3 class="text-lg">{s.recipe.title}</h3>
					<span class="badge {s.matchPercent >= 80 ? 'badge-fresh' : s.matchPercent >= 50 ? 'badge-soon' : 'badge-out'}">{s.matchPercent}%</span>
				</div>
				<p class="mt-1 text-sm text-[var(--color-ink-soft)]">{s.recipe.description}</p>
				<div class="mt-3 flex items-center gap-3 text-xs text-[var(--color-ink-soft)]">
					<span>{s.recipe.minutes} min</span>
					<span>·</span>
					<span>{s.recipe.servings} servings</span>
				</div>
				{#if s.missing.length > 0}
					<p class="mt-2 text-xs text-[var(--color-ink-soft)]">Need: {s.missing.join(', ')}</p>
				{:else}
					<p class="mt-2 text-xs font-semibold text-[var(--color-sage-deep)]">You have everything!</p>
				{/if}
			</a>
		{/each}
	</div>
</section>

<section>
	<h2 class="mb-3 text-xl">All recipes</h2>
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
		{#each data.all as { recipe, ingredients }}
			<a href="/recipes/{recipe.id}" class="panel card-hover block">
				<h3 class="text-lg">{recipe.title}</h3>
				<p class="mt-1 text-sm text-[var(--color-ink-soft)]">{recipe.description}</p>
				<p class="mt-2 text-xs text-[var(--color-ink-soft)]">{ingredients.map((i) => i.name).join(', ')}</p>
			</a>
		{/each}
	</div>
</section>
