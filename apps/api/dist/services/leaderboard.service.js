import { eq, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { leaderboardCache } from '../db/schema/index.js';
export class LeaderboardService {
    static async getRankings(period = 'monthly') {
        // In a real app, this would query the cache table ordered by points
        // For now we just return the query structure
        return await db.query.leaderboardCache.findMany({
            where: eq(leaderboardCache.period, period)
        });
    }
    static async getUserRank(userId, period = 'monthly') {
        return await db.query.leaderboardCache.findFirst({
            where: and(eq(leaderboardCache.userId, userId), eq(leaderboardCache.period, period))
        });
    }
}
