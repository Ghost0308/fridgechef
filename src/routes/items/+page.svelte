<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { expiryStatus, freshnessLabel, shortDate } from '#lib/util/expiry';
	import { guessCategory } from '#lib/util/categories';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const defaultExpiry = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
	let filterTab = $state<'active' | 'urgent' | 'used' | 'wasted' | 'all'>('active');
	let search = $state('');

	const categoryMap = $derived(new Map(data.categories.map((c) => [c.id, c])));

	// The category follows the name you type until you pick one yourself.
	let newName = $state('');
	let pickedCategory = $state<string | null>(null);
	const guessedCategory = $derived(
		String(data.categories.find((c) => c.name === guessCategory(newName))?.id ?? '')
	);
	const categoryValue = $derived(pickedCategory ?? guessedCategory);

	const filteredItems = $derived.by(() => {
		const q = search.trim().toLowerCase();
		return data.items.filter((item) => {
			const outcome = item.outcome ?? (item.used ? 'used' : 'active');
			if (filterTab === 'active' && outcome !== 'active') return false;
			if (filterTab === 'used' && outcome !== 'used') return false;
			if (filterTab === 'wasted' && outcome !== 'wasted') return false;
			if (filterTab === 'urgent') {
				if (outcome !== 'active') return false;
				const st = expiryStatus(item.expiresAt);
				if (st === 'fresh') return false;
			}
			if (q && !item.name.toLowerCase().includes(q) && !(item.notes ?? '').toLowerCase().includes(q)) {
				return false;
			}
			return true;
		}).sort((a, b) => a.expiresAt.getTime() - b.expiresAt.getTime());
	});

	const tabs = [
		{ key: 'active', label: 'In the fridge' },
		{ key: 'urgent', label: 'Use soon' },
		{ key: 'used', label: 'Used' },
		{ key: 'wasted', label: 'Thrown out' },
		{ key: 'all', label: 'All' }
	] as const;
</script>

<svelte:head>
	<title>Fridge - FridgeChef</title>
</svelte:head>

<section class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<h1>What's in the fridge</h1>
	</div>
	<div class="flex flex-wrap items-center gap-3 text-xs font-display text-[var(--color-ink-soft)]">
		<span class="badge badge-fresh">{data.waste.usedCount} used</span>
		<span class="badge badge-expired">{data.waste.wastedCount} thrown out</span>
		<span class="badge badge-out">{data.waste.savedPercent}% saved</span>
	</div>
</section>

<section class="panel mb-8">
	<h2>Add food</h2>
	{#if form?.message}
		<p class="mt-2 rounded-lg bg-[var(--color-tomato-soft)] px-3 py-2 text-sm text-[var(--color-tomato)]">{form.message}</p>
	{/if}
	<form method="POST" action="?/add" class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		<div class="field">
			<label for="name">Name</label>
			<input id="name" name="name" class="input" required maxlength="80" placeholder="Tomatoes" bind:value={newName} />
		</div>
		<div class="field">
			<label for="quantity">Quantity</label>
			<input id="quantity" name="quantity" type="number" step="0.1" min="0.1" max="100000" class="input" value="1" />
		</div>
		<div class="field">
			<label for="unit">Unit</label>
			<input id="unit" name="unit" class="input" maxlength="20" value="pc" placeholder="pc, kg, L" />
		</div>
		<div class="field">
			<label for="categoryId">Category</label>
			<select
				id="categoryId"
				name="categoryId"
				class="input"
				value={categoryValue}
				onchange={(e) => (pickedCategory = e.currentTarget.value)}
			>
				<option value="">Not sure</option>
				{#each data.categories as c}
					<option value={c.id}>{c.emoji} {c.name}</option>
				{/each}
			</select>
		</div>
		<div class="field">
			<label for="expiresAt">Expires on</label>
			<input id="expiresAt" name="expiresAt" type="date" class="input" value={defaultExpiry} required />
		</div>
		<div class="field sm:col-span-2 lg:col-span-2">
			<label for="notes">Notes</label>
			<input id="notes" name="notes" class="input" maxlength="500" placeholder="Where it is, how to use" />
		</div>
		<div class="flex items-end">
			<button type="submit" class="btn btn-primary w-full">Add to fridge</button>
		</div>
	</form>
</section>

<section>
	<div class="mb-4 flex flex-wrap items-center justify-between gap-3">
		<h2>{filteredItems.length} item{filteredItems.length === 1 ? '' : 's'}</h2>
		<div class="flex flex-wrap items-center gap-2">
			<input
				type="search"
				bind:value={search}
				placeholder="Search"
				aria-label="Search the fridge"
				class="input w-44 py-1.5 text-sm"
			/>
			<div class="flex flex-wrap gap-1" role="group" aria-label="Show">
				{#each tabs as tab (tab.key)}
					<button
						type="button"
						aria-pressed={filterTab === tab.key}
						onclick={() => (filterTab = tab.key)}
						class="btn btn-small {filterTab === tab.key ? 'btn-primary' : 'btn-secondary'}"
					>
						{tab.label}
					</button>
				{/each}
			</div>
		</div>
	</div>

	{#if filteredItems.length === 0}
		<div class="panel text-center text-[var(--color-ink-soft)]">
			{search.trim() ? `Nothing in this list matches "${search.trim()}".` : 'Nothing here yet.'}
		</div>
	{:else}
		<div class="grid gap-3">
			{#each filteredItems as item}
				{@const status = expiryStatus(item.expiresAt)}
				{@const outcome = item.outcome ?? (item.used ? 'used' : 'active')}
				{@const category = item.categoryId ? categoryMap.get(item.categoryId) : null}
				<div class="panel flex flex-wrap items-center gap-4 py-3">
					<div class="flex-1 min-w-0">
						<div class="flex flex-wrap items-center gap-2">
							<span class="font-semibold">{item.name}</span>
							{#if category}
								<span class="badge badge-out">{category.emoji} {category.name}</span>
							{/if}
							{#if outcome === 'used'}
								<span class="badge badge-fresh">used</span>
							{:else if outcome === 'wasted'}
								<span class="badge badge-expired">thrown out</span>
							{:else}
								<span class="badge {status === 'fresh' ? 'badge-fresh' : status === 'soon' ? 'badge-soon' : 'badge-expired'}">
									{freshnessLabel(item.expiresAt)}
								</span>
							{/if}
						</div>
						<p class="mt-1 text-sm text-[var(--color-ink-soft)]">
							{item.quantity} {item.unit}, good until {shortDate(item.expiresAt)}{#if item.notes}. {item.notes}{/if}
						</p>
					</div>
					<div class="flex flex-wrap items-center gap-2">
						{#if outcome === 'active'}
							<form method="POST" action="?/outcome">
								<input type="hidden" name="id" value={item.id} />
								<input type="hidden" name="outcome" value="used" />
								<button type="submit" class="btn btn-secondary btn-small">Used it</button>
							</form>
							<form method="POST" action="?/outcome">
								<input type="hidden" name="id" value={item.id} />
								<input type="hidden" name="outcome" value="wasted" />
								<button type="submit" class="btn btn-ghost btn-small">Threw it out</button>
							</form>
						{:else}
							<form method="POST" action="?/outcome">
								<input type="hidden" name="id" value={item.id} />
								<input type="hidden" name="outcome" value="active" />
								<button type="submit" class="btn btn-secondary btn-small">Put back</button>
							</form>
						{/if}
						<form method="POST" action="?/delete">
							<input type="hidden" name="id" value={item.id} />
							<button type="submit" class="btn btn-danger btn-small">Delete</button>
						</form>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</section>
