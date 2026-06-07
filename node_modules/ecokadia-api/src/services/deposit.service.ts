import { db } from '../db/index.js';
import { deposits, depositItems, transactions, userProfiles, wasteCategories } from '../db/schema/index.js';
import { eq, desc } from 'drizzle-orm';

export class DepositService {
  static async create(userId: string, data: any) {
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
        if (!cat) continue;
        
        const pts = Math.floor(Number(item.weightKg) * cat.pointsPerKg);
        totalWeight += Number(item.weightKg);
        totalPoints += pts;

        await tx.insert(depositItems).values({
          depositId: deposit.id,
          categoryId: item.categoryId,
          weightKg: item.weightKg,
          pointsEarned: pts
        });
      // Removed pickup fee deduction so points don't go negative during demo
      let finalPoints = totalPoints;
      // if (data.method === 'pickup' && data.paymentMethod === 'poin') {
      //   finalPoints -= 1500;
      // }

      // Update deposit total
      const [updatedDeposit] = await tx.update(deposits).set({
        totalWeight: totalWeight.toString(),
        totalPoints: finalPoints
      }).where(eq(deposits.id, deposit.id)).returning();

      // Update user profile points
      const profile = await tx.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, userId)
      });
      
      const currentPoints = profile?.totalPoints || 0;
      await tx.update(userProfiles).set({
        totalPoints: currentPoints + finalPoints
      }).where(eq(userProfiles.userId, userId));

      return updatedDeposit;
    });
  }

  static async list(userId: string) {
    return await db.query.deposits.findMany({
      where: eq(deposits.userId, userId),
      orderBy: [desc(deposits.createdAt)]
    });
  }

  static async getById(userId: string, id: string) {
    return await db.query.deposits.findFirst({
      where: (deposits, { and, eq }) => and(eq(deposits.id, id), eq(deposits.userId, userId))
    });
  }
}
