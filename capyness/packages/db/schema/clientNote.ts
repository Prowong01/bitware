import { mysqlTable, varchar, text, timestamp, boolean } from 'drizzle-orm/mysql-core';
import { clients } from './client';
import { therapists } from './therapist';
import { relations } from 'drizzle-orm';

export const clientNotes = mysqlTable('client_notes', {
  id: varchar('id', { length: 255 }).primaryKey(),
  clientId: varchar('client_id', { length: 255 }).notNull().references(() => clients.id),
  therapistId: varchar('therapist_id', { length: 255 }).notNull().references(() => therapists.id),
  note: text('note').notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  isDeleted: boolean('is_deleted').notNull().default(false),
  deletedAt: timestamp('deleted_at'),
  modifiedAt: timestamp('modified_at').notNull().defaultNow(),
});

export const clientNotesRelations = relations(clientNotes, ({ one }) => ({
  client: one(clients, {
    fields: [clientNotes.clientId],
    references: [clients.id],
  }),
  therapist: one(therapists, {
    fields: [clientNotes.therapistId],
    references: [therapists.id],
  }),
}));

export type ClientNote = typeof clientNotes.$inferSelect;