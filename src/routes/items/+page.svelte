<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { expiryStatus, daysUntil } from '#lib/util/expiry';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const defaultExpiry = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
	let filterTab = $state<'active' | 'urgent' | 'used' | 'wasted' | 'all'>('active');
	let search = $state('');

	const categoryMap = $derived(new Map(data.categories.map((c) => [c.id, c])));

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
		});
	});
</script>

<svelte:head>
	<title>FridgeChef - Items</title>
</svelte:head>

<section class="mb-6 flex flex-wrap items-end justify-between gap-4">
	<div>
		<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">Items</p>
		<h1 class="mt-1 text-3xl">Fridge inventory</h1>
	</div>
	<div class="flex flex-wrap items-center gap-3 text-xs font-mono text-[var(--color-ink-soft)]">
		<span class="badge badge-fresh">{data.waste.usedCount} used</span>
		<span class="badge badge-expired">{data.waste.wastedCount} wasted</span>
		<span class="badge badge-out">{data.waste.savedPercent}% saved</span>
	</div>
</section>

<section class="panel mb-8">
	<h2 class="text-xl">Add an item</h2>
	{#if form?.message}
		<p class="mt-2 rounded-lg bg-[var(--color-danger-soft)] px-3 py-2 text-sm text-[var(--color-danger)]">{form.message}</p>
	{/if}
	<form method="POST" action="?/add" class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
		<div class="field">
			<label for="name">Name</label>
			<input id="name" name="name" class="input" required maxlength="80" placeholder="Tomatoes" />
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
			<select id="categoryId" name="categoryId" class="input">
				<option value="">-</option>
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
		<h2 class="text-xl">Items ({filteredItems.length})</h2>
		<div class="flex flex-wrap items-center gap-2">
			<input
				type="search"
				bind:value={search}
				placeholder="Filter items..."
				aria-label="Filter fridge items"
				class="input w-44 py-1.5 text-sm"
			/>
			<div class="flex flex-wrap gap-1">
				<button type="button" onclick={() => (filterTab = 'active')} class="btn btn-small {filterTab === 'active' ? 'btn-primary' : 'btn-secondary'}">Active</button>
				<button type="button" onclick={() => (filterTab = 'urgent')} class="btn btn-small {filterTab === 'urgent' ? 'btn-primary' : 'btn-secondary'}">Expiring</button>
				<button type="button" onclick={() => (filterTab = 'used')} class="btn btn-small {filterTab === 'used' ? 'btn-primary' : 'btn-secondary'}">Used</button>
				<button type="button" onclick={() => (filterTab = 'wasted')} class="btn btn-small {filterTab === 'wasted' ? 'btn-primary' : 'btn-secondary'}">Wasted</button>
				<button type="button" onclick={() => (filterTab = 'all')} class="btn btn-small {filterTab === 'all' ? 'btn-primary' : 'btn-secondary'}">All</button>
			</div>
		</div>
	</div>

	{#if filteredItems.length === 0}
		<div class="panel text-center text-[var(--color-ink-soft)]">No items match this view.</div>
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
								<span class="badge badge-expired">wasted</span>
							{:else}
								<span class="badge {status === 'fresh' ? 'badge-fresh' : status === 'soon' ? 'badge-soon' : 'badge-expired'}">
									{status === 'fresh' ? 'fresh' : status === 'soon' ? `${daysUntil(item.expiresAt)}d left` : `${Math.abs(daysUntil(item.expiresAt))}d ago`}
								</span>
							{/if}
						</div>
						<p class="mt-1 text-sm text-[var(--color-ink-soft)]">
							{item.quantity} {item.unit} · expires {item.expiresAt.toLocaleDateString()}
							{#if item.notes} · {item.notes}{/if}
						</p>
					</div>
					<div class="flex flex-wrap items-center gap-2">
						{#if outcome === 'active'}
							<form method="POST" action="?/outcome">
								<input type="hidden" name="id" value={item.id} />
								<input type="hidden" name="outcome" value="used" />
								<button type="submit" class="btn btn-secondary btn-small">Mark used</button>
							</form>
							<form method="POST" action="?/outcome">
								<input type="hidden" name="id" value={item.id} />
								<input type="hidden" name="outcome" value="wasted" />
								<button type="submit" class="btn btn-ghost btn-small">Wasted</button>
							</form>
						{:else}
							<form method="POST" action="?/outcome">
								<input type="hidden" name="id" value={item.id} />
								<input type="hidden" name="outcome" value="active" />
								<button type="submit" class="btn btn-secondary btn-small">Restore</button>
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
