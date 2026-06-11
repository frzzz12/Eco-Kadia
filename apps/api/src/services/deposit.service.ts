import { db } from '../db/index.js';
import { deposits, depositItems, transactions, userProfiles, wasteCategories } from '../db/schema/index.js';
import { eq, desc, sql } from 'drizzle-orm';
import { locations } from '../db/schema/location.js';
import { NotificationService } from './notification.service.js';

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
      }
      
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

      // Only add points immediately for dropoff
      if (data.method !== 'pickup') {
        const profile = await tx.query.userProfiles.findFirst({
          where: eq(userProfiles.userId, userId)
        });
        
        const currentPoints = profile?.totalPoints || 0;
        const newPoints = currentPoints + finalPoints;
        
        const getTier = (pts: number) => {
          if (pts >= 10000) return 'emas';
          if (pts >= 5000) return 'perak';
          if (pts >= 1000) return 'perunggu';
          return 'warga';
        };

        if (profile) {
          await tx.update(userProfiles).set({
            totalPoints: newPoints,
            tier: getTier(newPoints)
          }).where(eq(userProfiles.userId, userId));
        } else {
          await tx.insert(userProfiles).values({
            userId,
            totalPoints: newPoints,
            tier: getTier(newPoints)
          });
        }

        // Auto-update Smart Bin capacity if user picked one
        if (data.smartBinId) {
          const capacityIncrease = Math.min(Math.round(totalWeight), 100);
          await tx.update(locations)
            .set({
              capacity: sql`LEAST(100, COALESCE(${locations.capacity}, 0) + ${capacityIncrease})`,
              updatedAt: new Date()
            })
            .where(eq(locations.id, data.smartBinId));
        }
      }

      // For pickup: points are given AFTER petugas verifies (no auto-simulation)
      // Pickup stays 'pending' until petugas manually calls PUT /:id/complete

      return updatedDeposit;
    });
  }

  static async list(userId: string) {
    return await db.query.deposits.findMany({
      where: eq(deposits.userId, userId),
      orderBy: [desc(deposits.createdAt)],
      with: { user: true }
    });
  }

  static async listAllPending() {
    return await db.query.deposits.findMany({
      where: eq(deposits.status, 'pending'),
      orderBy: [desc(deposits.createdAt)],
      with: { user: true, items: { with: { category: true } } }
    });
  }

  static async getById(userId: string, id: string) {
    return await db.query.deposits.findFirst({
      where: (deposits, { and, eq }) => and(eq(deposits.id, id), eq(deposits.userId, userId))
    });
  }

  static async complete(depositId: string) {
    const result = await db.transaction(async (tx) => {
      const deposit = await tx.query.deposits.findFirst({
        where: eq(deposits.id, depositId)
      });

      if (!deposit || deposit.status === 'selesai') {
        throw new Error('Deposit not found or already completed');
      }

      // Mark as completed
      const [updated] = await tx.update(deposits)
        .set({ status: 'selesai' })
        .where(eq(deposits.id, depositId))
        .returning();

      // Give points to the user who made the deposit
      const depositOwnerId = deposit.userId;

      const profile = await tx.query.userProfiles.findFirst({
        where: eq(userProfiles.userId, depositOwnerId)
      });
      
      const currentPoints = profile?.totalPoints || 0;
      const newPoints = currentPoints + (deposit.totalPoints || 0);
      
      const getTier = (pts: number) => {
        if (pts >= 10000) return 'emas';
        if (pts >= 5000) return 'perak';
        if (pts >= 1000) return 'perunggu';
        return 'warga';
      };

      if (profile) {
        await tx.update(userProfiles).set({
          totalPoints: newPoints,
          tier: getTier(newPoints)
        }).where(eq(userProfiles.userId, depositOwnerId));
      } else {
        await tx.insert(userProfiles).values({
          userId: depositOwnerId,
          totalPoints: newPoints,
          tier: getTier(newPoints)
        });
      }

      // Auto-update Smart Bin capacity if deposit had a linked location
      if (deposit.locationId) {
        const totalWeightKg = parseFloat(deposit.totalWeight || '0');
        const capacityIncrease = Math.round(totalWeightKg);
        await tx.update(locations)
          .set({ 
            capacity: sql`LEAST(100, COALESCE(${locations.capacity}, 0) + ${capacityIncrease})`,
            updatedAt: new Date()
          })
          .where(eq(locations.id, deposit.locationId));
      }

      return { updated, depositOwnerId: deposit.userId, depositMethod: deposit.method, depositPoints: deposit.totalPoints };
    });

    // Notify the warga outside the transaction (non-critical side-effect)
    const { updated, depositOwnerId, depositMethod, depositPoints } = result;
    try {
      const methodLabel = depositMethod === 'pickup' ? 'penjemputan' : 'setoran dropoff';
      await NotificationService.create(
        depositOwnerId,
        'deposit_verified',
        '✅ Setoran Sampah Diverifikasi!',
        `Setoran ${methodLabel} Anda telah diverifikasi oleh Petugas. +${depositPoints || 0} poin telah ditambahkan ke akun Anda!`
      );
    } catch (notifErr) {
      console.error('[Notification] Failed to send deposit verified notification:', notifErr);
    }

    return updated;
  }

  static async getCompletedToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const all = await db.query.deposits.findMany({
      where: eq(deposits.status, 'selesai'),
      orderBy: [desc(deposits.updatedAt)],
      with: { user: true, items: { with: { category: true } } }
    });

    // Filter by today (since drizzle doesn't easily filter by date range with query API)
    const todayDeposits = all.filter(d => {
      const updated = new Date(d.updatedAt || d.createdAt);
      return updated >= today && updated < tomorrow;
    });

    const totalWeight = todayDeposits.reduce((sum, d) => sum + parseFloat(d.totalWeight || '0'), 0);
    const totalPoints = todayDeposits.reduce((sum, d) => sum + (d.totalPoints || 0), 0);

    return {
      deposits: todayDeposits,
      summary: {
        count: todayDeposits.length,
        totalWeight: Math.round(totalWeight * 10) / 10,
        totalPoints
      }
    };
  }
}

