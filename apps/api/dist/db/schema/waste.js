import { pgTable, uuid, varchar, text, integer, timestamp } from "drizzle-orm/pg-core";
export const wasteCategories = pgTable("waste_categories", {
    id: uuid("id").primaryKey().defaultRandom(),
    slug: varchar("slug", { length: 50 }).notNull().unique(),
    name: varchar("name", { length: 100 }).notNull(),
    description: text("description"),
    icon: varchar("icon", { length: 50 }),
    pointsPerKg: integer("points_per_kg").notNull(),
    createdAt: timestamp("created_at").defaultNow()
});
