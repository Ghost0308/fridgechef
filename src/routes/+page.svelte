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
		{data.items.length} active item{data.items.length === 1 ? '' : 's'} on hand. Use up the ones expiring soon before they turn.
	</p>
</section>

<section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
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
	<div class="panel card-hover">
		<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">Food saved</p>
		<p class="mt-2 text-4xl font-bold text-[var(--color-terra)]">{data.waste.savedPercent}%</p>
		<p class="text-sm text-[var(--color-ink-soft)]">{data.waste.usedCount} used / {data.waste.wastedCount} wasted</p>
	</div>
</section>

{#if data.expired.length > 0}
	<section class="panel mb-8 border-[var(--color-danger)]/30">
		<h2 class="text-xl text-[var(--color-danger)]">Expired - handle now</h2>
		<ul class="mt-3 divide-y divide-[var(--color-line)]">
			{#each data.expired as item}
				<li class="flex flex-wrap items-center justify-between gap-3 py-2.5">
					<div>
						<span class="font-semibold">{item.name}</span>
						<span class="ml-2 text-xs text-[var(--color-ink-soft)]">{item.quantity} {item.unit}</span>
					</div>
					<div class="flex items-center gap-2">
						<form method="POST" action="?/resolve">
							<input type="hidden" name="id" value={item.id} />
							<input type="hidden" name="outcome" value="used" />
							<button type="submit" class="btn btn-secondary btn-small">Used it</button>
						</form>
						<form method="POST" action="?/resolve">
							<input type="hidden" name="id" value={item.id} />
							<input type="hidden" name="outcome" value="wasted" />
							<button type="submit" class="btn btn-danger btn-small">Wasted</button>
						</form>
					</div>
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
				<li class="flex flex-wrap items-center justify-between gap-3 py-2.5">
					<div>
						<span class="font-semibold">{item.name}</span>
						<span class="ml-2 text-xs text-[var(--color-ink-soft)]">{item.quantity} {item.unit}</span>
					</div>
					<form method="POST" action="?/resolve">
						<input type="hidden" name="id" value={item.id} />
						<input type="hidden" name="outcome" value="used" />
						<button type="submit" class="btn btn-secondary btn-small">Mark used</button>
					</form>
				</li>
			{/each}
		</ul>
	</section>
{/if}

{#if data.foodGroups.length > 0}
	<section class="panel mb-8">
		<div class="mb-3 flex items-baseline justify-between">
			<h2 class="text-xl">Fridge food-group balance</h2>
			<span class="font-mono text-xs text-[var(--color-ink-soft)]">active inventory</span>
		</div>
		<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{#each data.foodGroups as group}
				<div>
					<div class="flex items-center justify-between text-sm">
						<span class="font-semibold">{group.label}</span>
						<span class="font-mono text-xs text-[var(--color-ink-soft)]">{group.count} ({group.percent}%)</span>
					</div>
					<div class="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--color-line)]">
						<div class="h-full rounded-full bg-[var(--color-sage)]" style="width: {group.percent}%"></div>
					</div>
				</div>
			{/each}
		</div>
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
