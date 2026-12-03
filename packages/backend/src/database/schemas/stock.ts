import { index, sqliteTable } from 'drizzle-orm/sqlite-core';

import { medicineForms } from './forms.js';
import { medicines } from './medicines.js';


export const medicineStocks = sqliteTable('medicine-stock', t => ({
    id: t.integer('id').primaryKey({ autoIncrement: true }),
    medicineId: t.integer('medicine_id').references(() => medicines.id).notNull(),
    medicineFormId: t.integer('medicine_form_id').references(() => medicineForms.id).notNull(),

    fullAmount: t.integer('full_amount').notNull(),
    currentAmount: t.integer('current_amount').notNull(),
    expirationDefault: t.text('expiration_date').notNull(),
    expirationOpenedRule: t.text('expiration_opened_rule', { mode: 'json' }).$type<{ amount: number; unit: 'day' | 'week' | 'month' }>(),
    expirationOpened: t.text('expiration_opened'),

    tags: t.text('tags', { mode: 'json' }).$type<string[]>().default([])
        .notNull(),

    notes: t.text('notes'),
    lastCheck: t.integer('last_check', { mode: 'timestamp' }).notNull()
}), t => [
    index('medicine_id_idx').on(t.medicineId)
]);

export type SelectMedicineStock = typeof medicineStocks.$inferSelect;
export type InsertMedicineStock = typeof medicineStocks.$inferInsert;
