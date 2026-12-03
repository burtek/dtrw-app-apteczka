import { integer, sqliteTable as table, text } from 'drizzle-orm/sqlite-core';


export const medicines = table('medicines', {
    id: integer('id').primaryKey({ autoIncrement: true }),
    name: text('name').notNull(),
    description: text('description').notNull(),
    isOTC: integer('is_otc', { mode: 'boolean' }).notNull()
});

export type SelectMedicine = typeof medicines.$inferSelect;
export type InsertMedicine = typeof medicines.$inferInsert;
