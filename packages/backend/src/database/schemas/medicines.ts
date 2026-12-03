import { sqliteTable } from 'drizzle-orm/sqlite-core';


export const medicines = sqliteTable('medicines', t => ({
    id: t.integer('id').primaryKey({ autoIncrement: true }),
    name: t.text('name').notNull(),
    isOTC: t.integer('is_otc', { mode: 'boolean' }).notNull()
}));

export type SelectMedicine = typeof medicines.$inferSelect;
export type InsertMedicine = typeof medicines.$inferInsert;
