import { pgTable, uuid, text, varchar, integer, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
export const locations = pgTable("locations", {
    id: uuid("id").primaryKey().defaultRandom(),
    type: varchar("type", { length: 30 }).notNull(), // smart_bin | bank_sampah | tps
    name: varchar("name", { length: 255 }).notNull(),
    address: text("address").notNull(),
    latitude: numeric("latitude", { precision: 10, scale: 7 }).notNull(),
    longitude: numeric("longitude", { precision: 10, scale: 7 }).notNull(),
    capacity: integer("capacity"), // % filled for smart bins
    operatingHours: varchar("operating_hours", { length: 100 }),
    isActive: boolean("is_active").default(true),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow()
});
