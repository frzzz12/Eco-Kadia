import { db } from '../db/index.js';
import { user, account, session } from '../db/schema/auth.js';
import { deposits } from '../db/schema/deposit.js';
import { rewardRedemptions, rewards } from '../db/schema/reward.js';
import { userProfiles } from '../db/schema/profile.js';
import { eq, sql, desc, and, ne, inArray } from 'drizzle-orm';
import { forumPosts, forumComments, forumLikes } from '../db/schema/forum.js';
import { transactions } from '../db/schema/transaction.js';
import { reports } from '../db/schema/report.js';
import { notifications } from '../db/schema/notification.js';
import { leaderboardCache } from '../db/schema/leaderboard.js';
import { orders, orderItems } from '../db/schema/marketplace.js';
import { depositItems } from '../db/schema/deposit.js';
import { wasteCategories } from '../db/schema/waste.js';
import { locations } from '../db/schema/location.js';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { NotificationService } from './notification.service.js';

export class AdminService {
  static async getDashboardStats() {
    // Total users (non-admin)
    const usersResult = await db.select({ count: sql`count(*)`.mapWith(Number) })
      .from(user).where(ne(user.role, 'admin'));
    const totalUsers = usersResult[0].count;

    // Total weight of completed deposits
    const depositsResult = await db.select({ totalWeight: sql`COALESCE(sum(${deposits.totalWeight}::numeric), 0)`.mapWith(Number) })
      .from(deposits).where(eq(deposits.status, 'selesai'));
    const totalWeight = Math.round(depositsResult[0].totalWeight || 0);

    // Count of completed deposits
    const depositCountResult = await db.select({ count: sql`count(*)`.mapWith(Number) })
      .from(deposits).where(eq(deposits.status, 'selesai'));
    const totalDeposits = depositCountResult[0].count;

    // Pending rewards
    const rewardsResult = await db.select({ count: sql`count(*)`.mapWith(Number) })
      .from(rewardRedemptions).where(eq(rewardRedemptions.status, 'pending'));
    const pendingRewards = rewardsResult[0].count;

    // Pending complaints (laporan warga)
    const complaintsResult = await db.select({ count: sql`count(*)`.mapWith(Number) })
      .from(reports).where(eq(reports.status, 'pending'));
    const pendingComplaints = complaintsResult[0].count;

    // Total locations (bank sampah, smart bin, tps)
    const locationsResult = await db.select({ count: sql`count(*)`.mapWith(Number) }).from(locations);
    const totalLocations = locationsResult[0].count;

    // Total points distributed
    const pointsResult = await db.select({ totalPoints: sql`COALESCE(sum(${deposits.totalPoints}), 0)`.mapWith(Number) })
      .from(deposits).where(eq(deposits.status, 'selesai'));
    const totalPoints = pointsResult[0].totalPoints || 0;

    // Carbon Offset (1kg waste = 0.5kg CO2 offset)
    const carbonOffset = Math.round(totalWeight * 0.5);

    // Health score based on real activity (deposits per user ratio capped at 100)
    const healthScore = totalUsers > 0 
      ? Math.min(100, Math.round(50 + (totalDeposits / totalUsers) * 10 + Math.min(totalWeight / 10, 30)))
      : 50;

    // Recent activities (deposits + rewards, sorted by time)
    const recentDeposits = await db.query.deposits.findMany({
      orderBy: [desc(deposits.createdAt)],
      limit: 4,
      with: { user: true }
    });

    const recentRewards = await db.query.rewardRedemptions.findMany({
      orderBy: [desc(rewardRedemptions.createdAt)],
      limit: 3,
      with: { user: true, reward: true }
    });

    const recentComplaints = await db.query.reports.findMany({
      orderBy: [desc(reports.createdAt)],
      limit: 3,
      with: { user: true }
    });

    const activities = [
      ...recentDeposits.map((d: any) => ({
        id: `dep_${d.id}`,
        user: d.user?.name || 'Warga',
        action: `Setor Sampah ${d.totalWeight ? parseFloat(d.totalWeight).toFixed(1) : '0'} kg via ${d.method === 'pickup' ? 'Pick-up' : 'Drop-off'}`,
        time: d.createdAt,
        status: d.status === 'selesai' ? 'Selesai' : 'Pending',
        type: 'deposit'
      })),
      ...recentRewards.map((r: any) => ({
        id: `rew_${r.id}`,
        user: r.user?.name || 'Warga',
        action: `Tukar Reward: ${r.reward?.title || 'Barang'}`,
        time: r.createdAt,
        status: r.status === 'selesai' ? 'Selesai' : r.status === 'revision' ? 'Revisi' : 'Pending',
        type: 'reward'
      })),
      ...recentComplaints.map((c: any) => ({
        id: `rep_${c.id}`,
        user: c.user?.name || 'Warga',
        action: `Laporan: ${c.title || c.category || 'Masalah Lingkungan'}`,
        time: c.createdAt,
        status: c.status === 'resolved' ? 'Selesai' : c.status === 'in_progress' ? 'Diproses' : 'Pending',
        type: 'complaint'
      }))
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 6);

    // Pending pickup deposits (antrian Petugas)
    const pendingPickupsResult = await db.select({ count: sql`count(*)`.mapWith(Number) })
      .from(deposits).where(and(eq(deposits.status, 'pending'), eq(deposits.method, 'pickup')));
    const pendingPickups = pendingPickupsResult[0].count;

    // Active marketplace products (Mitra)
    const { products } = await import('../db/schema/marketplace.js');
    const activeProductsResult = await db.select({ count: sql`count(*)`.mapWith(Number) })
      .from(products).where(eq(products.isActive, true));
    const activeProducts = activeProductsResult[0].count;

    return {
      totalUsers,
      totalWeight,
      totalDeposits,
      pendingRewards,
      pendingComplaints,
      pendingPickups,
      activeProducts,
      totalLocations,
      totalPoints,
      carbonOffset,
      healthScore,
      recentActivity: activities
    };
  }

  static async getUsers() {
    const result = await db.select({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      image: user.image,
      createdAt: user.createdAt,
      avatarUrl: userProfiles.avatarUrl,
      tier: userProfiles.tier,
      totalPoints: userProfiles.totalPoints,
      district: userProfiles.district,
      village: userProfiles.village
    })
    .from(user)
    .leftJoin(userProfiles, eq(user.id, userProfiles.userId))
    .where(ne(user.role, 'admin'))
    .orderBy(desc(user.createdAt));
    
    return result;
  }

  static async getPendingRewards() {
    return await db.query.rewardRedemptions.findMany({
      where: eq(rewardRedemptions.status, 'pending'),
      with: {
        user: true,
        reward: true
      },
      orderBy: [desc(rewardRedemptions.createdAt)]
    });
  }

  static async approveReward(redemptionId: string) {
    const result = await db.update(rewardRedemptions)
      .set({ status: 'selesai', updatedAt: new Date() })
      .where(eq(rewardRedemptions.id, redemptionId))
      .returning();
      
    if (!result.length) {
      throw new Error('Redemption not found');
    }
    
    const redemption = result[0];
    
    const reward = await db.query.rewards.findFirst({
      where: eq(rewards.id, redemption.rewardId)
    });

    await NotificationService.create(
      redemption.userId,
      'REWARD_APPROVED',
      'Penukaran Reward Berhasil',
      `Selamat! Penukaran reward ${reward?.title || 'Anda'} telah disetujui. Silakan cek riwayat Anda.`
    );
    
    return redemption;
  }

  static async requestRewardRevision(redemptionId: string) {
    const result = await db.update(rewardRedemptions)
      .set({ status: 'revision', updatedAt: new Date() })
      .where(eq(rewardRedemptions.id, redemptionId))
      .returning();
      
    if (!result.length) {
      throw new Error('Redemption not found');
    }
    
    const redemption = result[0];
    
    const reward = await db.query.rewards.findFirst({
      where: eq(rewards.id, redemption.rewardId)
    });

    await NotificationService.create(
      redemption.userId,
      'REWARD_REVISION',
      'Revisi Penukaran Reward',
      `Penukaran reward ${reward?.title || 'Anda'} memerlukan revisi. Silakan periksa pesan dari admin.`
    );
    
    return redemption;
  }

  static async getComplaints() {
    const records = await db.select({
      report: reports,
      user: user,
      profile: userProfiles
    })
    .from(reports)
    .innerJoin(user, eq(reports.userId, user.id))
    .leftJoin(userProfiles, eq(user.id, userProfiles.userId))
    .orderBy(desc(reports.createdAt));

    return records.map(r => ({
      ...r.report,
      user: {
        ...r.user,
        image: r.profile?.avatarUrl || r.user.image
      }
    }));
  }

  static async updateComplaintStatus(reportId: string, status: string) {
    const result = await db.update(reports)
      .set({ status, updatedAt: new Date() })
      .where(eq(reports.id, reportId))
      .returning();
      
    if (!result.length) {
      throw new Error('Report not found');
    }
    
    const report = result[0];
    
    // Create notification for the user
    let notifTitle = 'Status Laporan Berubah';
    let notifMsg = `Laporan Anda tentang "${report.category}" kini berstatus: ${status}.`;
    
    if (status === 'diproses') {
      notifTitle = 'Laporan Diproses';
      notifMsg = `Laporan Anda tentang "${report.category}" sedang diproses oleh tim kami.`;
    } else if (status === 'selesai') {
      notifTitle = 'Laporan Selesai';
      notifMsg = `Laporan Anda tentang "${report.category}" telah selesai ditangani. Terima kasih atas laporannya!`;
    }

    await NotificationService.create(
      report.userId,
      'REPORT_UPDATE',
      notifTitle,
      notifMsg
    );
    
    return report;
  }

  static async createUser(data: any) {
    const userId = crypto.randomUUID();
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    const newUser = await db.insert(user).values({
      id: userId,
      name: data.name,
      email: data.email,
      role: data.role || 'warga',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }).returning();

    await db.insert(account).values({
      id: crypto.randomUUID(),
      accountId: data.email,
      providerId: 'credentials',
      userId: userId,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    await db.insert(userProfiles).values({
      id: crypto.randomUUID(),
      userId: userId,
      district: 'Kadia',
      village: data.village || 'Kadia',
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return newUser[0];
  }

  static async updateUser(id: string, data: any) {
    if (data.name || data.email) {
      await db.update(user).set({
        name: data.name,
        email: data.email,
        updatedAt: new Date()
      }).where(eq(user.id, id));
    }

    if (data.village || data.district) {
      await db.update(userProfiles).set({
        village: data.village,
        district: data.district,
        updatedAt: new Date()
      }).where(eq(userProfiles.userId, id));
    }

    return { id, ...data };
  }

  static async deleteUser(id: string) {
    // Delete forum related
    const userPosts = await db.select({ id: forumPosts.id }).from(forumPosts).where(eq(forumPosts.userId, id));
    if (userPosts.length > 0) {
      const postIds = userPosts.map(p => p.id);
      await db.delete(forumLikes).where(inArray(forumLikes.postId, postIds));
      await db.delete(forumComments).where(inArray(forumComments.postId, postIds));
    }
    await db.delete(forumLikes).where(eq(forumLikes.userId, id));
    await db.delete(forumComments).where(eq(forumComments.userId, id));
    await db.delete(forumPosts).where(eq(forumPosts.userId, id));

    // Delete orders related
    const userOrders = await db.select({ id: orders.id }).from(orders).where(eq(orders.userId, id));
    if (userOrders.length > 0) {
      const orderIds = userOrders.map(o => o.id);
      await db.delete(orderItems).where(inArray(orderItems.orderId, orderIds));
    }
    await db.delete(orders).where(eq(orders.userId, id));

    // Delete deposits related
    const userDeposits = await db.select({ id: deposits.id }).from(deposits).where(eq(deposits.userId, id));
    if (userDeposits.length > 0) {
      const depIds = userDeposits.map(d => d.id);
      await db.delete(depositItems).where(inArray(depositItems.depositId, depIds));
    }
    await db.delete(deposits).where(eq(deposits.userId, id));

    // Delete other flat relations
    await db.delete(transactions).where(eq(transactions.userId, id));
    await db.delete(reports).where(eq(reports.userId, id));
    await db.delete(notifications).where(eq(notifications.userId, id));
    await db.delete(leaderboardCache).where(eq(leaderboardCache.userId, id));
    await db.delete(rewardRedemptions).where(eq(rewardRedemptions.userId, id));

    // Finally delete user core data
    await db.delete(session).where(eq(session.userId, id));
    await db.delete(account).where(eq(account.userId, id));
    await db.delete(userProfiles).where(eq(userProfiles.userId, id));
    await db.delete(user).where(eq(user.id, id));
    
    return { success: true };
  }

  static async getReportsData() {
    // 1. Monthly Trends (last 6 months)
    const allDeposits = await db.query.deposits.findMany({
      where: eq(deposits.status, 'selesai')
    });

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyDataMap: Record<string, number> = {};
    
    const d = new Date();
    for (let i = 5; i >= 0; i--) {
      const monthIndex = new Date(d.getFullYear(), d.getMonth() - i, 1).getMonth();
      monthlyDataMap[months[monthIndex]] = 0;
    }

    allDeposits.forEach(dep => {
      const m = months[new Date(dep.createdAt).getMonth()];
      if (monthlyDataMap[m] !== undefined) {
        monthlyDataMap[m] += parseFloat(dep.totalWeight as any || '0');
      }
    });

    const monthlyData = Object.keys(monthlyDataMap).map(m => ({
      month: m,
      weight: Math.round(monthlyDataMap[m] * 10) / 10
    }));

    // 2. Waste Composition — from real depositItems JOIN wasteCategories
    const categoryColors: Record<string, string> = {
      'plastik': 'bg-[#064E3B]',
      'kertas': 'bg-emerald-500',
      'kaca': 'bg-teal-400',
      'logam': 'bg-slate-400',
      'organik': 'bg-amber-500',
      'b3': 'bg-red-500',
    };

    const itemsWithCategory = await db
      .select({
        categoryName: wasteCategories.name,
        categorySlug: wasteCategories.slug,
        totalWeight: sql<number>`COALESCE(sum(${depositItems.weightKg}::numeric), 0)`
      })
      .from(depositItems)
      .innerJoin(wasteCategories, eq(depositItems.categoryId, wasteCategories.id))
      .groupBy(wasteCategories.name, wasteCategories.slug);

    const totalCategoryWeight = itemsWithCategory.reduce((s, i) => s + Number(i.totalWeight), 0);

    const composition = itemsWithCategory
      .filter(i => Number(i.totalWeight) > 0)
      .map(i => ({
        name: i.categoryName,
        value: totalCategoryWeight > 0 ? Math.round((Number(i.totalWeight) / totalCategoryWeight) * 100) : 0,
        weightKg: Math.round(Number(i.totalWeight) * 10) / 10,
        color: categoryColors[i.categorySlug || ''] || 'bg-slate-400',
      }))
      .sort((a, b) => b.value - a.value);

    // 3. Summary stats
    const totalWeightAll = Math.round(totalCategoryWeight);
    const totalDepositsAll = allDeposits.length;
    const avgWeight = totalDepositsAll > 0 ? Math.round((totalWeightAll / totalDepositsAll) * 10) / 10 : 0;

    // 4. Top Kelurahans
    const villageData = await db
      .select({
        village: userProfiles.village,
        totalWeight: sql<number>`COALESCE(sum(${deposits.totalWeight}::numeric), 0)`
      })
      .from(deposits)
      .innerJoin(userProfiles, eq(deposits.userId, userProfiles.userId))
      .where(eq(deposits.status, 'selesai'))
      .groupBy(userProfiles.village);

    const kelurahanMap: Record<string, number> = {};
    villageData.forEach(row => {
      const v = row.village || 'Kadia';
      kelurahanMap[v] = (kelurahanMap[v] || 0) + Number(row.totalWeight);
    });

    const topKelurahans = Object.keys(kelurahanMap)
      .map(k => ({ name: k, value: Math.round(kelurahanMap[k] * 10) / 10 }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 4);

    if (topKelurahans.length > 0) {
      const maxK = topKelurahans[0].value;
      topKelurahans.forEach(k => {
        (k as any).percentage = Math.floor((k.value / (maxK || 1)) * 100);
      });
    }

    return {
      monthlyData,
      composition,
      topKelurahans,
      summary: { totalWeightAll, totalDepositsAll, avgWeight }
    };
  }

  // Locations Management
  static async getLocations() {
    return await db.query.locations.findMany({
      orderBy: [desc(locations.createdAt)]
    });
  }

  static async createLocation(data: any) {
    const [newLocation] = await db.insert(locations).values({
      ...data,
      capacity: data.type === 'smart_bin' ? data.capacity || 0 : null
    }).returning();
    return newLocation;
  }

  static async updateLocation(id: string, data: any) {
    // Only pick known schema fields to avoid Drizzle unknown column errors
    const safeData = {
      name: data.name,
      type: data.type,
      address: data.address,
      latitude: data.latitude,
      longitude: data.longitude,
      operatingHours: data.operatingHours || null,
      isActive: data.isActive !== undefined ? data.isActive : true,
      capacity: data.type === 'smart_bin' ? (data.capacity ?? 0) : null,
      updatedAt: new Date()
    };

    const [updated] = await db.update(locations)
      .set(safeData)
      .where(eq(locations.id, id))
      .returning();
      
    if (!updated) {
      throw new Error('Location not found');
    }
    return updated;
  }

  static async deleteLocation(id: string) {
    const [deleted] = await db.delete(locations).where(eq(locations.id, id)).returning();
    if (!deleted) {
      throw new Error('Location not found');
    }
    return deleted;
  }

  // ─── Deposit monitoring (for Petugas flow oversight) ─────────────
  static async getAllDeposits() {
    return await db.query.deposits.findMany({
      orderBy: [desc(deposits.createdAt)],
      with: {
        user: true,
        items: { with: { category: true } }
      }
    });
  }

  // ─── Marketplace monitoring (for Mitra flow oversight) ─────────────
  static async getAllProducts() {
    const { products } = await import('../db/schema/marketplace.js');
    return await db.query.products.findMany({
      orderBy: [desc(products.createdAt)],
      with: { seller: true }
    });
  }

  static async toggleProduct(productId: string) {
    const { products } = await import('../db/schema/marketplace.js');
    const existing = await db.query.products.findFirst({
      where: eq(products.id, productId)
    });
    if (!existing) throw new Error('Product not found');

    const [updated] = await db.update(products)
      .set({ isActive: !existing.isActive, updatedAt: new Date() })
      .where(eq(products.id, productId))
      .returning();
    return updated;
  }
}

