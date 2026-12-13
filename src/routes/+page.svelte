<script lang="ts">
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const onShelf = $derived(data.shelf.reduce((n, day) => n + day.items.length, 0));
	const groupTotal = $derived(data.foodGroups.reduce((n, g) => n + g.count, 0));
	// Food-group bar segments, in a fixed order of greens so the bar reads as one object.
	const shades = ['#1f5c38', '#2b7a4b', '#4f9a6b', '#7cb893', '#a9d3b6', '#cfe6d6', '#e1f0e6', '#eef6f0'];

	const summary = $derived.by(() => {
		const past = data.expired.length;
		const soon = data.soon.length;
		if (data.items.length === 0) return 'The fridge is empty. Add what you bought and FridgeChef will tell you what to use first.';
		const parts = [`${data.items.length} thing${data.items.length === 1 ? '' : 's'} in the fridge.`];
		if (past > 0) parts.push(`${past} ${past === 1 ? 'is' : 'are'} past the date.`);
		if (soon > 0) parts.push(`${soon} need${soon === 1 ? 's' : ''} using in the next 3 days.`);
		if (past === 0 && soon === 0) parts.push('Nothing needs using in the next 3 days.');
		return parts.join(' ');
	});
</script>

<svelte:head>
	<title>Use first - FridgeChef</title>
</svelte:head>

<section class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1>Use first</h1>
		<p class="mt-2 max-w-2xl text-lg text-[var(--color-ink-soft)]">{summary}</p>
	</div>
	<a href="/items" class="btn btn-primary">Add food</a>
</section>

{#if onShelf > 0}
	<section aria-label="Food to use first, by day" class="shelf mb-10">
		{#each data.shelf as column (column.day)}
			<div class="shelf-day {column.day === 'past' ? 'tone-past' : 'tone-soon'}">
				<h3 class="mb-3">{column.label}</h3>
				{#if column.items.length === 0}
					<p class="text-sm text-[var(--color-ink-soft)]">Nothing</p>
				{:else}
					<ul>
						{#each column.items as item (item.id)}
							<li class="tag">
								<p class="tag-name">{item.name}</p>
								<p class="tag-qty">{item.quantity} {item.unit}</p>
								<div class="mt-2 flex flex-wrap gap-1.5">
									<form method="POST" action="?/resolve">
										<input type="hidden" name="id" value={item.id} />
										<input type="hidden" name="outcome" value="used" />
										<button type="submit" class="btn btn-secondary btn-small" aria-label="Used the {item.name}">
											Used it
										</button>
									</form>
									{#if column.day === 'past'}
										<form method="POST" action="?/resolve">
											<input type="hidden" name="id" value={item.id} />
											<input type="hidden" name="outcome" value="wasted" />
											<button type="submit" class="btn btn-danger btn-small" aria-label="Threw out the {item.name}">
												Threw it out
											</button>
										</form>
									{/if}
								</div>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{/each}
	</section>
{/if}

<section class="mb-10">
	<div class="mb-3 flex items-baseline justify-between gap-4">
		<h2>Cook with what you have</h2>
		<a href="/recipes" class="font-semibold text-[var(--color-leaf-deep)] underline-offset-4 hover:underline">All recipes</a>
	</div>
	{#if data.suggestions.length === 0}
		<p class="panel text-[var(--color-ink-soft)]">
			None of the recipes use what's in your fridge yet. Add a few things and matches show up here.
		</p>
	{:else}
		<ul class="panel divide-y divide-[var(--color-line)] !p-0">
			{#each data.suggestions as s (s.recipe.id)}
				<li>
					<a href="/recipes/{s.recipe.id}" class="grid gap-1 px-5 py-4 no-underline hover:bg-[var(--color-frost)] sm:grid-cols-[1fr_auto] sm:items-center sm:gap-6">
						<span>
							<span class="block font-display text-2xl font-semibold">{s.recipe.title}</span>
							<span class="block text-[var(--color-ink-soft)]">
								Uses your {s.have.join(', ')}{s.missing.length > 0 ? `. You'd need ${s.missing.join(', ')}.` : '. You have everything.'}
							</span>
						</span>
						<span class="text-[var(--color-ink-soft)] sm:text-right">
							{s.recipe.minutes} min, serves {s.recipe.servings}
						</span>
					</a>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<section class="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
	<div class="panel">
		<h2 class="text-2xl">Food saved</h2>
		{#if data.waste.usedCount + data.waste.wastedCount === 0}
			<p class="mt-2 text-[var(--color-ink-soft)]">
				When you mark food as used or thrown out, this shows how much you saved.
			</p>
		{:else}
			<p class="mt-1 font-display text-5xl font-bold text-[var(--color-leaf-deep)]">{data.waste.savedPercent}%</p>
			<p class="text-[var(--color-ink-soft)]">
				{data.waste.usedCount} used and {data.waste.wastedCount} thrown out so far.
			</p>
		{/if}
	</div>
	{#if data.foodGroups.length > 0}
		<div class="panel">
			<h2 class="text-2xl">What's in the fridge</h2>
			<div class="mt-3 flex h-4 overflow-hidden rounded" role="img" aria-label={data.foodGroups.map((g) => `${g.label} ${g.count}`).join(', ')}>
				{#each data.foodGroups as group, i (group.label)}
					<span style="width: {(group.count / groupTotal) * 100}%; background: {shades[i % shades.length]}"></span>
				{/each}
			</div>
			<ul class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[var(--color-ink-soft)]">
				{#each data.foodGroups as group, i (group.label)}
					<li class="flex items-center gap-2">
						<span class="inline-block size-3 rounded-sm" style="background: {shades[i % shades.length]}"></span>
						{group.label} <span class="font-semibold text-[var(--color-ink)]">{group.count}</span>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</section>
