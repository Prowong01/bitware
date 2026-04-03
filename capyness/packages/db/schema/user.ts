import { mysqlTable, varchar, timestamp, boolean, mysqlEnum } from 'drizzle-orm/mysql-core';

const userRoleEnum = mysqlEnum('user_role', ['user', 'therapist', 'superadmin']);

export const users = mysqlTable('users', {
  id: varchar('id', { length: 255 }).primaryKey(),
  fullName: varchar('full_name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phoneNumber: varchar('phone_number', { length: 50 }),
  password: varchar('password', { length: 255 }).notNull(),
  role: userRoleEnum.notNull(),
  code: varchar('code', { length: 50 }).notNull().default(''),
  isSubUser: boolean('is_sub_user').notNull().default(false),
  parentUserId: varchar('parent_user_id', { length: 255 }),
  isEmailVerified: boolean('is_email_verified').notNull().default(false),
  emailVerificationCode: varchar('email_verification_code', { length: 6 }),
  emailVerificationCodeExpiresAt: timestamp('email_verification_code_expires_at'),
  passwordResetCode: varchar('password_reset_code', { length: 6 }),
  passwordResetCodeExpiresAt: timestamp('password_reset_code_expires_at'),
  bukkuContactId: varchar('bukku_contact_id', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  modifiedAt: timestamp('modified_at').notNull().defaultNow(),
  isDeleted: boolean('is_deleted').notNull().default(false),
  deletedAt: timestamp('deleted_at'),
});

export type User = typeof users.$inferSelect;