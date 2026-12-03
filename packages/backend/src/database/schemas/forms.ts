import { sqliteTable } from 'drizzle-orm/sqlite-core';


export const medicineForms = sqliteTable('medicine-forms', t => ({
    id: t.integer('id').primaryKey({ autoIncrement: true }),
    name: t.text('name').unique().notNull(),
    unit: t.text('unit_type', { enum: ['item', 'ml', '%'] }).notNull()
}));

export type SelectMedicineForm = typeof medicineForms.$inferSelect;
export type InsertMedicineForm = typeof medicineForms.$inferInsert;
