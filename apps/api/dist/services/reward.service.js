import { eq, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { rewards, rewardRedemptions, userProfiles, transactions } from '../db/schema/index.js';
export class RewardService {
    static async list() {
        return await db.query.rewards.findMany({
            where: eq(rewards.isAvailable, true),
            orderBy: [desc(rewards.createdAt)]
        });
    }
    static async redeem(userId, rewardId) {
        return await db.transaction(async (tx) => {
            const reward = await tx.query.rewards.findFirst({ where: eq(rewards.id, rewardId) });
            if (!reward || !reward.isAvailable)
                throw new Error("Reward not available");
            const profile = await tx.query.userProfiles.findFirst({ where: eq(userProfiles.userId, userId) });
            if (!profile || (profile.totalPoints ?? 0) < reward.pointsCost) {
                throw new Error("Insufficient points");
            }
            // Create redemption
            const [redemption] = await tx.insert(rewardRedemptions).values({
                userId,
                rewardId,
                pointsSpent: reward.pointsCost,
                status: 'pending'
            }).returning();
            // Create transaction
            await tx.insert(transactions).values({
                userId,
                type: 'spend',
                amount: -reward.pointsCost,
                description: `Tukar Reward: ${reward.title}`,
                referenceType: 'reward_redemption',
                referenceId: redemption.id
            });
            // Deduct points
            await tx.update(userProfiles)
                .set({ totalPoints: (profile.totalPoints ?? 0) - reward.pointsCost })
                .where(eq(userProfiles.userId, userId));
            return redemption;
        });
    }
    static async getHistory(userId) {
        return await db.query.rewardRedemptions.findMany({
            where: eq(rewardRedemptions.userId, userId),
            orderBy: [desc(rewardRedemptions.createdAt)]
        });
    }
}
