<script lang="ts">
	import { onMount } from 'svelte';
	import type { ActionData, PageData } from './$types';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let checked = $state<Record<string, boolean>>({});
	const STORAGE_KEY = 'fridgechef.shopping.checked';

	onMount(() => {
		try {
			const raw = localStorage.getItem(STORAGE_KEY);
			if (raw) checked = JSON.parse(raw);
		} catch {
			// Ignore storage failures
		}
	});

	function toggle(item: string) {
		checked = { ...checked, [item]: !checked[item] };
		try {
			localStorage.setItem(STORAGE_KEY, JSON.stringify(checked));
		} catch {
			// Ignore storage failures
		}
	}

	const checkedCount = $derived(data.missing.filter((m) => checked[m]).length);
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

{#if form?.addedCount}
	<p class="mb-4 rounded-xl border border-[var(--color-sage)] bg-[var(--color-sage-soft)] px-4 py-3 text-sm font-medium text-[var(--color-sage-deep)]" role="status">
		Added {form.addedCount} item{form.addedCount === 1 ? '' : 's'} to your fridge with a 7-day default expiry.
	</p>
{/if}
{#if form?.message}
	<p class="mb-4 rounded-xl bg-[var(--color-danger-soft)] px-4 py-3 text-sm text-[var(--color-danger)]" role="alert">
		{form.message}
	</p>
{/if}

{#if data.missing.length === 0}
	<div class="panel text-center text-[var(--color-ink-soft)]">
		You have everything for your top recipes. Nothing to buy!
	</div>
{:else}
	<form method="POST" action="?/addToFridge" class="panel">
		<ul class="divide-y divide-[var(--color-line)]">
			{#each data.missing as item}
				<li class="py-2">
					<label class="flex cursor-pointer items-center gap-3">
						<input
							type="checkbox"
							name="items"
							value={item}
							checked={Boolean(checked[item])}
							onchange={() => toggle(item)}
							class="size-4 accent-[var(--color-terra)]"
						/>
						<span class="font-semibold {checked[item] ? 'line-through text-[var(--color-ink-soft)]' : ''}">{item}</span>
					</label>
				</li>
			{/each}
		</ul>
		<div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-4">
			<span class="text-xs text-[var(--color-ink-soft)]">{checkedCount} checked</span>
			<button type="submit" class="btn btn-primary btn-small" disabled={checkedCount === 0}>
				Add checked to fridge
			</button>
		</div>
	</form>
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
