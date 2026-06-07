import { pgTable, uuid, text, varchar, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth.js";
export const userProfiles = pgTable("user_profiles", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().unique().references(() => user.id),
    phone: varchar("phone", { length: 20 }),
    district: varchar("district", { length: 100 }),
    village: varchar("village", { length: 100 }),
    address: text("address"),
    avatarUrl: text("avatar_url"),
    totalPoints: integer("total_points").default(0),
    tier: varchar("tier", { length: 20 }).default('perunggu'),
    notifications: boolean("notifications").default(true),
    twoFactor: boolean("two_factor").default(false),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow()
});
