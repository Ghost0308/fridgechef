<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>FridgeChef - {data.recipe.title}</title>
</svelte:head>

<a href="/recipes" class="mb-4 inline-flex items-center gap-1 text-sm text-[var(--color-ink-soft)] hover:text-[var(--color-terra)]">← Back to recipes</a>

<section class="panel">
	<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">{data.recipe.tags}</p>
	<h1 class="mt-1 text-3xl">{data.recipe.title}</h1>
	<p class="mt-2 text-[var(--color-ink-soft)]">{data.recipe.description}</p>
	<div class="mt-4 flex items-center gap-4 text-sm text-[var(--color-ink-soft)]">
		<span>{data.recipe.minutes} minutes</span>
		<span>·</span>
		<span>{data.recipe.servings} servings</span>
	</div>

	<h2 class="mt-6 text-xl">Ingredients</h2>
	<ul class="mt-3 divide-y divide-[var(--color-line)]">
		{#each data.ingredients as ing}
			<li class="flex items-center justify-between py-2">
				<span class={ing.optional ? 'text-[var(--color-ink-soft)]' : 'font-semibold'}>{ing.name}</span>
				{#if ing.optional}<span class="badge badge-out">optional</span>{/if}
			</li>
		{/each}
	</ul>

	<h2 class="mt-6 text-xl">Steps</h2>
	<ol class="mt-3 list-decimal space-y-2 pl-6 text-[var(--color-ink)]">
		{#each data.recipe.steps.split('. ') as step}
			{#if step.trim()}<li>{step.trim()}{step.endsWith('.') ? '' : '.'}</li>{/if}
		{/each}
	</ol>
</section>
