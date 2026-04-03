import { mysqlTable, varchar, timestamp, text, mysqlEnum, boolean } from 'drizzle-orm/mysql-core';
import { therapists } from './therapist';
import { relations } from 'drizzle-orm';

const leaveTypes = mysqlEnum('leave_type', ['AL', 'EL', 'ML', 'Others']);

export const therapistLeaves = mysqlTable('therapist_leaves', {
  id: varchar('id', { length: 255 }).primaryKey(),
  therapistId: varchar('therapist_id', { length: 255 }).notNull().references(() => therapists.id),
  startTime: timestamp('start_time').notNull(),
  endTime: timestamp('end_time').notNull(),
  reason: text('reason'),
  leaveType: leaveTypes.notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  isDeleted: boolean('is_deleted').notNull().default(false),
});

export const therapistLeavesRelations = relations(therapistLeaves, ({ one }) => ({
  therapist: one(therapists, {
    fields: [therapistLeaves.therapistId],
    references: [therapists.id],
  }),
}));

export type TherapistLeave = typeof therapistLeaves.$inferSelect;