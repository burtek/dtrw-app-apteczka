import { index, sqliteTable } from 'drizzle-orm/sqlite-core';

import { medicineVariants } from './variant.js';


export const medicineStocks = sqliteTable('medicine-stock', t => ({
    id: t.integer('id').primaryKey({ autoIncrement: true }),
    medicineVariantId: t.integer('medicine_variant_id').references(() => medicineVariants.id).notNull(),

    fullAmount: t.integer('full_amount').notNull(),
    currentAmount: t.integer('current_amount').notNull(),
    expirationDefault: t.text('expiration_date').notNull(),
    expirationOpened: t.text('expiration_opened'),

    tags: t.text('tags', { mode: 'json' }).$type<string[]>().default([])
        .notNull(),

    notes: t.text('notes'),
    lastCheck: t.integer('last_check', { mode: 'timestamp' }).notNull()
}), t => [
    index('stock_medicine_id_idx').on(t.medicineVariantId)
]);

export type SelectMedicineStock = typeof medicineStocks.$inferSelect;
export type InsertMedicineStock = typeof medicineStocks.$inferInsert;
