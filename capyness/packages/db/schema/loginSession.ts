import { datetime, mysqlTable, varchar, boolean } from "drizzle-orm/mysql-core";
import { users } from "./user";

export const session = mysqlTable('session', {
	id: varchar('id', { length: 255 }).primaryKey(),
	userId: varchar('user_id', { length: 255 })
		.notNull()
		.references(() => users.id),
	expiresAt: datetime('expires_at').notNull(),
    rememberMe: boolean('remember_me').notNull().default(false)
});

export type Session = typeof session.$inferSelect;