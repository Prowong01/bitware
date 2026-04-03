import { mysqlTable, varchar, timestamp, int, mysqlEnum } from 'drizzle-orm/mysql-core';
import { clients } from './client';
import { therapists } from './therapist';
import { sessionTypes } from './sessionType';
import { relations } from 'drizzle-orm';

const bookingStatusEnum = mysqlEnum('status', ['Confirmed', 'Rescheduled', 'Canceled', 'Completed', 'Checked In']);
const sessionModeEnum = mysqlEnum('session_mode', ['In Person', 'Online']);

export const bookings = mysqlTable('bookings', {
  id: varchar('id', { length: 255 }).primaryKey(),
  clientId: varchar('client_id', { length: 255 }).notNull().references(() => clients.id),
  therapistId: varchar('therapist_id', { length: 255 }).references(() => therapists.id),
  sessionTypeId: varchar('session_type_id', { length: 255 }).notNull().references(() => sessionTypes.id),
  mode: sessionModeEnum.notNull(),
  date: timestamp('date').notNull(),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time').notNull(),
  status: bookingStatusEnum.notNull(),
  remarks: varchar('remarks', { length: 500 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const bookingsRelations = relations(bookings, ({ one }) => ({
  client: one(clients, {
    fields: [bookings.clientId],
    references: [clients.id],
  }),
  therapist: one(therapists, {
    fields: [bookings.therapistId],
    references: [therapists.id],
  }),
  sessionType: one(sessionTypes, {
    fields: [bookings.sessionTypeId],
    references: [sessionTypes.id],
  }),
}));

export type Booking = typeof bookings.$inferSelect;