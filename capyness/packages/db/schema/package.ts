import { decimal, mysqlTable, varchar, text, boolean, int } from "drizzle-orm/mysql-core";
import { sessionTypes } from "./sessionType";
import { relations } from "drizzle-orm";

export const packages = mysqlTable('packages', {
    id: varchar('id', { length: 255 }).primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    description: text('description'),
    originalPrice: decimal('original_price', { precision: 10, scale: 2 }),
    price: decimal('price', { precision: 10, scale: 2 }).notNull(),
    pricePerSession: decimal('price_per_session', { precision: 10, scale: 2 }).notNull(),
    sessionTypeId: varchar('session_type_id', { length: 255 }).notNull().references(() => sessionTypes.id),
    sessionCount: int('session_count').notNull().default(1),
    isFeatured: boolean('is_featured').notNull().default(false),
    isSingleSession: boolean('is_single_session').notNull().default(false),
    isFirstTrial: boolean('is_first_trial').notNull().default(false),
    isBestValue: boolean('is_best_value').notNull().default(false),
    isPackageDeal: boolean('is_package_deal').notNull().default(false),
    isMentalHealthScreening: boolean('is_mental_health_screening').notNull().default(false),
    isMostPopular: boolean('is_most_popular').notNull().default(false),
});

export const packagesRelations = relations(packages, ({ one }) => ({
  sessionType: one(sessionTypes, {
    fields: [packages.sessionTypeId],
    references: [sessionTypes.id],
  }),
}));

export type Package = typeof packages.$inferSelect;