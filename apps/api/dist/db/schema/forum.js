import { pgTable, uuid, text, varchar, integer, boolean, timestamp, unique } from "drizzle-orm/pg-core";
import { user } from "./auth.js";
export const forumPosts = pgTable("forum_posts", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id),
    title: varchar("title", { length: 255 }).notNull(),
    content: text("content").notNull(),
    tag: varchar("tag", { length: 50 }).notNull(),
    isPinned: boolean("is_pinned").default(false),
    likesCount: integer("likes_count").default(0),
    commentsCount: integer("comments_count").default(0),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow()
});
export const forumComments = pgTable("forum_comments", {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id").notNull().references(() => forumPosts.id),
    userId: text("user_id").notNull().references(() => user.id),
    content: text("content").notNull(),
    createdAt: timestamp("created_at").defaultNow()
});
export const forumLikes = pgTable("forum_likes", {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id").notNull().references(() => forumPosts.id),
    userId: text("user_id").notNull().references(() => user.id),
    createdAt: timestamp("created_at").defaultNow()
}, (t) => [
    unique().on(t.postId, t.userId)
]);
