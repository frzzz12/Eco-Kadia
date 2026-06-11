import { eq, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { notifications } from '../db/schema/index.js';

export class NotificationService {
  static async create(userId: string, type: string, title: string, message: string) {
    const [notification] = await db.insert(notifications).values({
      userId,
      type,
      title,
      message
    }).returning();
    return notification;
  }

  static async listByUser(userId: string) {
    return await db.query.notifications.findMany({
      where: eq(notifications.userId, userId),
      orderBy: [desc(notifications.createdAt)]
    });
  }

  static async markAllAsRead(userId: string) {
    await db.update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
    return { success: true };
  }
}
