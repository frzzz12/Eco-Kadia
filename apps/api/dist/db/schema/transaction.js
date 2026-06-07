import { pgTable, uuid, text, varchar, integer, timestamp } from "drizzle-orm/pg-core";
import { user } from "./auth.js";
export const transactions = pgTable("transactions", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id),
    type: varchar("type", { length: 20 }).notNull(), // earn | spend | pickup_fee
    amount: integer("amount").notNull(),
    description: text("description").notNull(),
    referenceType: varchar("reference_type", { length: 50 }), // deposit | reward_redemption | order
    referenceId: uuid("reference_id"),
    createdAt: timestamp("created_at").defaultNow()
});
