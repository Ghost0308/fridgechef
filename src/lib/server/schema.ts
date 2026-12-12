import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const categories = sqliteTable('categories', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	emoji: text('emoji').notNull().default('🥗'),
	sortOrder: integer('sort_order').notNull().default(0)
});

export const items = sqliteTable('items', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	name: text('name').notNull(),
	categoryId: integer('category_id').references(() => categories.id),
	quantity: real('quantity').notNull().default(1),
	unit: text('unit').notNull().default('pc'),
	purchasedAt: integer('purchased_at', { mode: 'timestamp' }).notNull(),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
	notes: text('notes').default(''),
	used: integer('used', { mode: 'boolean' }).notNull().default(false),
	outcome: text('outcome').notNull().default('active'),
	resolvedAt: integer('resolved_at', { mode: 'timestamp' }),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull()
});

export const recipes = sqliteTable('recipes', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	title: text('title').notNull(),
	description: text('description').notNull().default(''),
	minutes: integer('minutes').notNull().default(30),
	servings: integer('servings').notNull().default(2),
	tags: text('tags').notNull().default(''),
	steps: text('steps').notNull().default('')
});

export const recipeIngredients = sqliteTable('recipe_ingredients', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	recipeId: integer('recipe_id').notNull().references(() => recipes.id, { onDelete: 'cascade' }),
	name: text('name').notNull(),
	optional: integer('optional', { mode: 'boolean' }).notNull().default(false)
});
