import { pgTable, uuid, text, varchar, boolean, timestamp } from "drizzle-orm/pg-core";
export const articles = pgTable("articles", {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 255 }).notNull(),
    description: text("description"),
    content: text("content").notNull(),
    tag: varchar("tag", { length: 50 }).notNull(),
    imageUrl: text("image_url"),
    readTime: varchar("read_time", { length: 20 }),
    isFeatured: boolean("is_featured").default(false),
    publishedAt: timestamp("published_at"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow()
});
