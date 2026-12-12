<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { parseSteps } from '#lib/util/recipes';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let scale = $state(1);

	const steps = $derived(parseSteps(data.recipe.steps));
	const haveCount = $derived(data.ingredients.filter((i) => i.inFridge).length);
</script>

<svelte:head>
	<title>FridgeChef - {data.recipe.title}</title>
</svelte:head>

<a href="/recipes" class="mb-4 inline-flex items-center gap-1 text-sm text-[var(--color-ink-soft)] hover:text-[var(--color-terra)]">&larr; Back to recipes</a>

{#if form?.cooked}
	<p class="mb-4 rounded-xl border border-[var(--color-sage)] bg-[var(--color-sage-soft)] px-4 py-3 text-sm font-medium text-[var(--color-sage-deep)]" role="status">
		Nice! Marked {form.markedCount} matching fridge item{form.markedCount === 1 ? '' : 's'} as used.
	</p>
{/if}

<section class="panel">
	<div class="flex flex-wrap items-start justify-between gap-4">
		<div>
			<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">{data.recipe.tags}</p>
			<h1 class="mt-1 text-3xl">{data.recipe.title}</h1>
			<p class="mt-2 text-[var(--color-ink-soft)]">{data.recipe.description}</p>
			<div class="mt-4 flex flex-wrap items-center gap-4 text-sm text-[var(--color-ink-soft)]">
				<span>{data.recipe.minutes} minutes</span>
				<span>·</span>
				<span>{Math.max(1, Math.round(data.recipe.servings * scale))} servings</span>
				<span>·</span>
				<span>{haveCount} of {data.ingredients.length} ingredients on hand</span>
			</div>
		</div>

		<div class="flex flex-wrap items-center gap-2">
			<span class="font-mono text-xs text-[var(--color-ink-soft)]">Scale:</span>
			{#each [0.5, 1, 2] as factor}
				<button
					type="button"
					onclick={() => (scale = factor)}
					class="btn btn-small {scale === factor ? 'btn-primary' : 'btn-secondary'}"
				>
					{factor}x
				</button>
			{/each}
			<form method="POST" action="?/cooked">
				<button type="submit" class="btn btn-primary btn-small">I cooked this</button>
			</form>
		</div>
	</div>

	<h2 class="mt-6 text-xl">Ingredients</h2>
	<ul class="mt-3 divide-y divide-[var(--color-line)]">
		{#each data.ingredients as ing}
			<li class="flex items-center justify-between gap-3 py-2">
				<span class={ing.optional ? 'text-[var(--color-ink-soft)]' : 'font-semibold'}>{ing.name}</span>
				<div class="flex items-center gap-2">
					{#if ing.inFridge}
						<span class="badge badge-fresh">in fridge</span>
					{:else if !ing.optional}
						<span class="badge badge-soon">missing</span>
					{/if}
					{#if ing.optional}<span class="badge badge-out">optional</span>{/if}
				</div>
			</li>
		{/each}
	</ul>

	<h2 class="mt-6 text-xl">Steps</h2>
	<ol class="mt-3 list-decimal space-y-2 pl-6 text-[var(--color-ink)]">
		{#each steps as step}
			<li>{step}</li>
		{/each}
	</ol>
</section>
