import { pgTable, uuid, varchar, text, timestamp } from "drizzle-orm/pg-core";
export const pickupSchedules = pgTable("pickup_schedules", {
    id: uuid("id").primaryKey().defaultRandom(),
    area: varchar("area", { length: 100 }).notNull(),
    wasteType: varchar("waste_type", { length: 50 }).notNull(),
    scheduledAt: timestamp("scheduled_at").notNull(),
    notes: text("notes"),
    createdAt: timestamp("created_at").defaultNow()
});
