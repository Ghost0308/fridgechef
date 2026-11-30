<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();
</script>

<svelte:head>
	<title>FridgeChef - Dashboard</title>
</svelte:head>

<section class="mb-8">
	<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">Dashboard</p>
	<h1 class="mt-1 text-3xl sm:text-4xl">Your fridge, at a glance</h1>
	<p class="mt-2 max-w-2xl text-[var(--color-ink-soft)]">
		{data.items.length} item{data.items.length === 1 ? '' : 's'} on hand. Use up the ones expiring soon before they turn.
	</p>
</section>

<section class="grid gap-4 sm:grid-cols-3 mb-8">
	<div class="panel card-hover">
		<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-danger)]">Expired</p>
		<p class="mt-2 text-4xl font-bold text-[var(--color-danger)]">{data.expired.length}</p>
		<p class="text-sm text-[var(--color-ink-soft)]">past their date</p>
	</div>
	<div class="panel card-hover">
		<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-amber)]">Expiring soon</p>
		<p class="mt-2 text-4xl font-bold text-[var(--color-amber)]">{data.soon.length}</p>
		<p class="text-sm text-[var(--color-ink-soft)]">within 3 days</p>
	</div>
	<div class="panel card-hover">
		<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-sage)]">Fresh</p>
		<p class="mt-2 text-4xl font-bold text-[var(--color-sage)]">{data.fresh.length}</p>
		<p class="text-sm text-[var(--color-ink-soft)]">good to go</p>
	</div>
</section>

{#if data.expired.length > 0}
	<section class="panel mb-8 border-[var(--color-danger)]/30">
		<h2 class="text-xl text-[var(--color-danger)]">Expired - handle now</h2>
		<ul class="mt-3 divide-y divide-[var(--color-line)]">
			{#each data.expired as item}
				<li class="flex items-center justify-between py-2">
					<span class="font-semibold">{item.name}</span>
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.soon.length > 0}
	<section class="panel mb-8 border-[var(--color-amber)]/30">
		<h2 class="text-xl text-[var(--color-amber)]">Use these soon</h2>
		<ul class="mt-3 divide-y divide-[var(--color-line)]">
			{#each data.soon as item}
				<li class="flex items-center justify-between py-2">
					<span class="font-semibold">{item.name}</span>
				</li>
			{/each}
		</ul>
	</section>
{/if}

<section>
	<div class="mb-4 flex items-end justify-between">
		<h2 class="text-2xl">Recipes you can make now</h2>
		<a href="/recipes" class="btn btn-ghost btn-small">See all</a>
	</div>
	<div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		{#each data.suggestions as s}
			<a href="/recipes/{s.recipe.id}" class="panel card-hover block">
				<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">{s.matchPercent}% match</p>
				<h3 class="mt-1 text-lg">{s.recipe.title}</h3>
				<p class="mt-1 text-sm text-[var(--color-ink-soft)]">{s.recipe.description}</p>
				<div class="mt-3 flex items-center gap-3 text-xs text-[var(--color-ink-soft)]">
					<span>{s.recipe.minutes} min</span>
					<span>·</span>
					<span>{s.recipe.servings} servings</span>
				</div>
				{#if s.missing.length > 0}
					<p class="mt-2 text-xs text-[var(--color-ink-soft)]">Missing: {s.missing.join(', ')}</p>
				{/if}
			</a>
		{/each}
	</div>
</section>
