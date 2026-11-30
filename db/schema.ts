import { index, bigint, mysqlTable, varchar, text } from "drizzle-orm/mysql-core";

export const citizens = mysqlTable("citizens", {
  platformUserId: varchar("platform_user_id", { length: 32 }).primaryKey(),
  citizenId: varchar("citizen_id", { length: 14 }).notNull().unique(),
  displayName: varchar("display_name", { length: 100 }).notNull(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
});

export const citizenRequests = mysqlTable("citizen_requests", {
  id: varchar("id", { length: 36 }).primaryKey(),
  platformUserId: varchar("platform_user_id", { length: 32 }).notNull().references(() => citizens.platformUserId),
  citizenId: varchar("citizen_id", { length: 14 }).notNull(),
  serviceCode: varchar("service_code", { length: 40 }).notNull(),
  serviceName: varchar("service_name", { length: 160 }).notNull(),
  details: text("details").notNull(),
  status: varchar("status", { length: 32 }).notNull(),
  createdAt: bigint("created_at", { mode: "number" }).notNull(),
}, (table) => [index("citizen_requests_owner_created_idx").on(table.platformUserId, table.createdAt)]);
