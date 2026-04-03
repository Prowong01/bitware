import { mysqlTable, varchar, decimal, text, boolean, mysqlEnum } from 'drizzle-orm/mysql-core';
import { users } from './user';
import { therapists } from './therapist';
import { relations } from 'drizzle-orm';

const genderEnum = mysqlEnum('gender', ['Male', 'Female', 'Prefer Not to Say']);
const languageEnum = mysqlEnum('language', ['Englist', 'Mandarin']);

export const clients = mysqlTable('clients', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: varchar('user_id', { length: 255 }).notNull().references(() => users.id),
  ic: varchar('ic', { length: 50 }),
  gender: genderEnum,
  nationality: varchar('nationality', { length: 100 }),
  location: varchar('location', { length: 255 }),
  occupation: varchar('occupation', { length: 255 }),
  reasonForService: text('reason_for_service'),
  preferredLanguage: varchar('preferred_language', { length: 50 }),
  emergencyContactName: varchar('emergency_contact_name', { length: 255 }),
  emergencyContactPhone: varchar('emergency_contact_phone', { length: 50 }),
  emergencyContactRelationship: varchar('emergency_contact_relationship', { length: 100 }),
  therapistId: varchar('therapist_id', { length: 255 }).references(() => therapists.id),
  signatureURL: text('signature_url'),
  consentFormURL: text('consent_form_url'),
  isDetailsFormFilled: boolean('is_details_form_filled').notNull().default(false),
  isConsentFormSigned: boolean('is_consent_form_signed').notNull().default(false),
  hasPurchasedMentalHealthScreening: boolean('has_purchased_mental_health_screening').notNull().default(false),
  hasPurchasedFirstTrial: boolean('has_purchased_first_trial').notNull().default(false),
  heardAboutUs: varchar('heard_about_us', { length: 255 }),
});

export const clientsRelations = relations(clients, ({ one }) => ({
  user: one(users, {
    fields: [clients.userId],
    references: [users.id],
  }),
  therapist: one(therapists, {
    fields: [clients.therapistId],
    references: [therapists.id],
  }),
}));

export type Client = typeof clients.$inferSelect;