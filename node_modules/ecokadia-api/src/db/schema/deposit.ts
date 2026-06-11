import { pgTable, uuid, text, varchar, integer, numeric, timestamp, date } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";
import { wasteCategories } from "./waste";

export const deposits = pgTable("deposits", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => user.id),
  method: varchar("method", { length: 20 }).notNull(), // pickup | dropoff
  status: varchar("status", { length: 20 }).default('pending'),
  pickupDate: date("pickup_date"),
  pickupTime: varchar("pickup_time", { length: 50 }),
  pickupAddress: text("pickup_address"),
  paymentMethod: varchar("payment_method", { length: 20 }), // cod | ewallet | poin
  pickupFee: integer("pickup_fee").default(0),
  totalWeight: numeric("total_weight", { precision: 10, scale: 2 }).default('0'),
  totalPoints: integer("total_points").default(0),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const depositItems = pgTable("deposit_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  depositId: uuid("deposit_id").notNull().references(() => deposits.id),
  categoryId: uuid("category_id").notNull().references(() => wasteCategories.id),
  weightKg: numeric("weight_kg", { precision: 10, scale: 2 }).notNull(),
  pointsEarned: integer("points_earned").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

export const depositsRelations = relations(deposits, ({ one, many }) => ({
  user: one(user, {
    fields: [deposits.userId],
    references: [user.id]
  }),
  items: many(depositItems)
}));

export const depositItemsRelations = relations(depositItems, ({ one }) => ({
  deposit: one(deposits, {
    fields: [depositItems.depositId],
    references: [deposits.id]
  }),
  category: one(wasteCategories, {
    fields: [depositItems.categoryId],
    references: [wasteCategories.id]
  })
}));
