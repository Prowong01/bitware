import { mysqlTable, varchar, text, int } from 'drizzle-orm/mysql-core';
import { users } from './user';
import { relations } from 'drizzle-orm';

export const therapists = mysqlTable('therapists', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id),
  imageURL: text('image_url'),
  introduction1: text('introduction1'),
  introduction2: text('introduction2'),
  introduction3: text('introduction3'),
  professionalQualifications: text('professional_qualifications'),
  professionalAffiliation: text('professional_affiliation'),
  languages: text('languages'),
  calendarColor: varchar('calendar_color', { length: 7 }),
});

export const therapistsRelations = relations(therapists, ({ one }) => ({
  user: one(users, {
    fields: [therapists.userId],
    references: [users.id],
  }),
}));

export type Therapist = typeof therapists.$inferSelect;