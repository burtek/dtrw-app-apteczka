import { index, sqliteTable, uniqueIndex } from 'drizzle-orm/sqlite-core';

import { medicineForms } from './forms.js';
import { medicines } from './medicines.js';


export const medicineVariants = sqliteTable('medicine-variants', t => ({
    id: t.integer('id').primaryKey({ autoIncrement: true }),
    medicineId: t.integer('medicine_id').references(() => medicines.id).notNull(),
    formId: t.integer('form_id').references(() => medicineForms.id).notNull(),
    strength: t.integer('strength_desc').notNull(),
    description: t.text('description').notNull(),
    expirationOpenedRule: t.text('expiration_opened_rule', { mode: 'json' }).$type<{ amount: number; unit: 'day' | 'week' | 'month' }>()
}), t => [
    index('variant_medicine_id_idx').on(t.medicineId),
    index('variant_form_id_idx').on(t.formId),
    uniqueIndex('variant_medicine_form_idx').on(t.medicineId, t.formId, t.strength)
]);

export type SelectMedicineVariant = typeof medicineVariants.$inferSelect;
export type InsertMedicineVariant = typeof medicineVariants.$inferInsert;
