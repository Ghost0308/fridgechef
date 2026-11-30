<script lang="ts">
	import type { PageData, ActionData } from './$types';
	import { expiryStatus, daysUntil } from '#lib/util/expiry';

	let { data, form }: { data: PageData; form: ActionData } = $props();

	const defaultExpiry = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
</script>

<svelte:head>
	<title>FridgeChef - Items</title>
</svelte:head>

<section class="mb-6 flex items-end justify-between gap-4">
	<div>
		<p class="font-mono text-xs uppercase tracking-widest text-[var(--color-terra)]">Items</p>
		<h1 class="mt-1 text-3xl">Fridge inventory</h1>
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
			<input id="name" name="name" class="input" required placeholder="Tomatoes" />
		</div>
		<div class="field">
			<label for="quantity">Quantity</label>
			<input id="quantity" name="quantity" type="number" step="0.1" min="0" class="input" value="1" />
		</div>
		<div class="field">
			<label for="unit">Unit</label>
			<input id="unit" name="unit" class="input" value="pc" placeholder="pc, kg, L" />
		</div>
		<div class="field">
			<label for="categoryId">Category</label>
			<select id="categoryId" name="categoryId" class="input">
				<option value="">—</option>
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
			<input id="notes" name="notes" class="input" placeholder="Where it is, how to use" />
		</div>
		<div class="flex items-end">
			<button type="submit" class="btn btn-primary w-full">Add to fridge</button>
		</div>
	</form>
</section>

<section>
	<h2 class="mb-3 text-xl">All items ({data.items.length})</h2>
	{#if data.items.length === 0}
		<div class="panel text-center text-[var(--color-ink-soft)]">Your fridge is empty. Add something above.</div>
	{:else}
		<div class="grid gap-3">
			{#each data.items as item}
				{@const status = expiryStatus(item.expiresAt)}
				<div class="panel flex flex-wrap items-center gap-4 py-3">
					<div class="flex-1 min-w-0">
						<div class="flex items-center gap-2">
							<span class="font-semibold">{item.name}</span>
							{#if item.used}<span class="badge badge-out">used</span>{/if}
							<span class="badge {status === 'fresh' ? 'badge-fresh' : status === 'soon' ? 'badge-soon' : 'badge-expired'}">
								{status === 'fresh' ? 'fresh' : status === 'soon' ? `${daysUntil(item.expiresAt)}d left` : `${Math.abs(daysUntil(item.expiresAt))}d ago`}
							</span>
						</div>
						<p class="mt-1 text-sm text-[var(--color-ink-soft)]">
							{item.quantity} {item.unit} · expires {item.expiresAt.toLocaleDateString()}
							{#if item.notes} · {item.notes}{/if}
						</p>
					</div>
					<div class="flex items-center gap-2">
						<form method="POST" action="?/toggle">
							<input type="hidden" name="id" value={item.id} />
							<input type="hidden" name="used" value={String(item.used)} />
							<button type="submit" class="btn btn-secondary btn-small">{item.used ? 'Unmark' : 'Mark used'}</button>
						</form>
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
