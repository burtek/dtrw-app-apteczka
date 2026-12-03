import { integer, sqliteTable as table, text } from 'drizzle-orm/sqlite-core';


export const medicineForms = table('medicine-forms', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').unique().notNull(),
    unit: text('unit_type', { enum: ['item', 'ml', '%'] }).notNull()
});

export type SelectMedicineForm = typeof medicineForms.$inferSelect;
export type InsertMedicineForm = typeof medicineForms.$inferInsert;
