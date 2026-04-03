import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";
import { clients } from "./client";
import { sessionTypes } from "./sessionType";

export const clientSessions = mysqlTable('client_sessions', {
    id: varchar('id', { length: 255 }).primaryKey(),
    clientId: varchar('client_id', { length: 255 }).notNull().references(() => clients.id),
    sessionTypeId: varchar('session_type_id', { length: 255 }).notNull().references(() => sessionTypes.id),
    count: int('count').notNull().default(0),
});

export type ClientSession = typeof clientSessions.$inferSelect;