import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';

// Users table
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  fullName: text('full_name').notNull(),
  email: text('email').notNull().unique(),
  phone: text('phone').notNull(),
  passwordHash: text('password_hash').notNull(),
  resetToken: text('reset_token'),
  resetTokenExpiry: text('reset_token_expiry'),
  emailVerified: integer('email_verified', { mode: 'boolean' }).default(false).notNull(),
  verificationToken: text('verification_token'),
  verificationTokenExpiry: text('verification_token_expiry'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// Emergency contacts table
export const emergencyContacts = sqliteTable('emergency_contacts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  contactName: text('contact_name').notNull(),
  contactPhone: text('contact_phone').notNull(),
  email: text('email').notNull(),
  relationship: text('relationship').notNull(),
  createdAt: text('created_at').notNull(),
});

// SOS alerts table
export const sosAlerts = sqliteTable('sos_alerts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  latitude: real('latitude').notNull(),
  longitude: real('longitude').notNull(),
  alertMessage: text('alert_message'),
  status: text('status').notNull().default('active'),
  createdAt: text('created_at').notNull(),
  resolvedAt: text('resolved_at'),
});