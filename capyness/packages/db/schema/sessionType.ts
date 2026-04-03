import { mysqlTable, varchar, text, int, decimal, boolean } from 'drizzle-orm/mysql-core';

export const sessionTypes = mysqlTable('session_types', {
  id: varchar('id', { length: 255 }).primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  isActive: boolean('is_active').notNull().default(true),
  isOnline: boolean('is_online').notNull().default(true),
  isInPerson: boolean('is_in_person').notNull().default(true),
  isPurchaseable: boolean('is_purchaseable').notNull().default(false),
  sequence: int('sequence').notNull().default(0), //Higher sequence means Higher priority - 0 = last, 999 = first
});

export type SessionType = typeof sessionTypes.$inferSelect;