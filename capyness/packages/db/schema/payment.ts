import { mysqlTable, varchar, int, decimal, timestamp, text } from 'drizzle-orm/mysql-core';
import { clients } from './client';
import { packages } from './package';
import { relations } from 'drizzle-orm';

export const payments = mysqlTable('payments', {
  id: varchar('id', { length: 255 }).primaryKey(),
  clientId: varchar('client_id', { length: 255 }).notNull().references(() => clients.id),
  packageId: varchar('package_id', { length: 255 }).notNull().references(() => packages.id),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  paymentMethod: varchar('payment_method', { length: 50 }).notNull(),
  status: varchar('status', { length: 50 }).notNull(),
  invoiceUrl: varchar('invoice_url', { length: 512 }),
  bukkuInvoiceId: varchar('bukku_invoice_id', { length: 50 }),
  ipay88Key: varchar('ipay88_key', { length: 255 }),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const paymentsRelations = relations(payments, ({ one }) => ({
  client: one(clients, {
    fields: [payments.clientId],
    references: [clients.id],
  }),
  package: one(packages, {
    fields: [payments.packageId],
    references: [packages.id],
  }),
}));

export type Payment = typeof payments.$inferSelect;