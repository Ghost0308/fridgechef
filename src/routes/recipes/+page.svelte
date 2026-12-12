<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
	let search = $state('');
	let activeTag = $state<'all' | 'quick' | 'vegetarian' | 'breakfast' | 'dinner'>('all');

	const filteredSuggestions = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return data.suggestions.filter((s) => {
			if (activeTag === 'quick' && s.recipe.minutes > 20) return false;
			if (activeTag !== 'all' && activeTag !== 'quick' && !s.recipe.tags.toLowerCase().includes(activeTag)) {
				return false;
			}
			if (
				q &&
				!s.recipe.title.toLowerCase().includes(q) &&
				!s.recipe.description.toLowerCase().includes(q) &&
				!s.ingredients.some((i) => i.name.toLowerCase().includes(q))
			) {
				return false;
			}
			return true;
		});
	});
</script>

<svelte:head>
	<title>FridgeChef - Recipes</title>
</svelte:head>

<section class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">Recipes</p>
		<h1 class="mt-1 text-3xl">Cook from what you have</h1>
		<p class="mt-2 text-[var(--color-ink-soft)]">
			Suggestions ranked by how many ingredients you already own.
		</p>
	</div>
	<div class="flex flex-wrap items-center gap-2">
		<input
			type="search"
			bind:value={search}
			placeholder="Search recipes or ingredients..."
			aria-label="Search recipes"
			class="input w-56 py-1.5 text-sm"
		/>
		<div class="flex flex-wrap gap-1">
			<button type="button" onclick={() => (activeTag = 'all')} class="btn btn-small {activeTag === 'all' ? 'btn-primary' : 'btn-secondary'}">All</button>
			<button type="button" onclick={() => (activeTag = 'quick')} class="btn btn-small {activeTag === 'quick' ? 'btn-primary' : 'btn-secondary'}">Quick &le;20m</button>
			<button type="button" onclick={() => (activeTag = 'vegetarian')} class="btn btn-small {activeTag === 'vegetarian' ? 'btn-primary' : 'btn-secondary'}">Vegetarian</button>
			<button type="button" onclick={() => (activeTag = 'breakfast')} class="btn btn-small {activeTag === 'breakfast' ? 'btn-primary' : 'btn-secondary'}">Breakfast</button>
			<button type="button" onclick={() => (activeTag = 'dinner')} class="btn btn-small {activeTag === 'dinner' ? 'btn-primary' : 'btn-secondary'}">Dinner</button>
		</div>
	</div>
</section>

<section class="mb-10">
	<h2 class="mb-3 text-xl">Best matches for your fridge ({filteredSuggestions.length})</h2>
	{#if filteredSuggestions.length === 0}
		<div class="panel text-center text-[var(--color-ink-soft)]">No recipes match your current filter.</div>
	{:else}
		<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
			{#each filteredSuggestions as s}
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
	{/if}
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
