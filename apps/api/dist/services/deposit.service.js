import { db } from '../db/index.js';
import { deposits, depositItems, wasteCategories } from '../db/schema/index.js';
import { eq, desc } from 'drizzle-orm';
export class DepositService {
    static async create(userId, data) {
        return await db.transaction(async (tx) => {
            // 1. Create Deposit Record
            const [deposit] = await tx.insert(deposits).values({
                userId,
                method: data.method,
                pickupDate: data.pickupDate ? new Date(data.pickupDate).toISOString().split('T')[0] : null,
                pickupTime: data.pickupTime,
                pickupAddress: data.pickupAddress,
                paymentMethod: data.paymentMethod,
                notes: data.notes,
                status: 'pending'
            }).returning();
            let totalWeight = 0;
            let totalPoints = 0;
            // 2. Add items
            for (const item of data.items) {
                const cat = await tx.query.wasteCategories.findFirst({ where: eq(wasteCategories.id, item.categoryId) });
                if (!cat)
                    continue;
                const pts = Math.floor(Number(item.weightKg) * cat.pointsPerKg);
                totalWeight += Number(item.weightKg);
                totalPoints += pts;
                await tx.insert(depositItems).values({
                    depositId: deposit.id,
                    categoryId: item.categoryId,
                    weightKg: item.weightKg,
                    pointsEarned: pts
                });
            }
            // Deduct fee for pickup + points method
            if (data.method === 'pickup' && data.paymentMethod === 'poin') {
                totalPoints -= 1500;
            }
            // Update deposit total
            const [updatedDeposit] = await tx.update(deposits).set({
                totalWeight: totalWeight.toString(),
                totalPoints
            }).where(eq(deposits.id, deposit.id)).returning();
            return updatedDeposit;
        });
    }
    static async list(userId) {
        return await db.query.deposits.findMany({
            where: eq(deposits.userId, userId),
            orderBy: [desc(deposits.createdAt)],
            with: {
            // we'd need relations defined in schema for this to work natively with Drizzle Query Builder
            // for now, assuming standard relations or we join manually if needed.
            }
        });
    }
    static async getById(userId, id) {
        return await db.query.deposits.findFirst({
            where: (deposits, { and, eq }) => and(eq(deposits.id, id), eq(deposits.userId, userId))
        });
    }
}
