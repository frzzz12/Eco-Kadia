import { pgTable, uuid, text, varchar, integer, numeric, timestamp, unique } from "drizzle-orm/pg-core";
import { user } from "./auth.js";
export const leaderboardCache = pgTable("leaderboard_cache", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id").notNull().references(() => user.id),
    period: varchar("period", { length: 20 }).notNull(), // monthly | all_time
    totalWeight: numeric("total_weight", { precision: 10, scale: 2 }).default('0'),
    totalPoints: integer("total_points").default(0),
    rank: integer("rank"),
    badges: text("badges").array(),
    updatedAt: timestamp("updated_at").defaultNow()
}, (t) => [
    unique().on(t.userId, t.period)
]);
