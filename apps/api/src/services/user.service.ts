import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { userProfiles, user } from '../db/schema/index.js';

export class UserService {
  static async getProfile(userId: string) {
    const profile = await db.query.userProfiles.findFirst({
      where: eq(userProfiles.userId, userId)
    });
    
    // If no profile exists, create a default one
    if (!profile) {
      const [newProfile] = await db.insert(userProfiles).values({
        userId,
      }).returning();
      return newProfile;
    }
    
    return profile;
  }

  static async updateProfile(userId: string, data: Partial<typeof userProfiles.$inferInsert> & { name?: string }) {
    console.log("updateProfile called with:", { userId, data });
    // Ensure profile exists
    await this.getProfile(userId);
    
    const { name, ...profileData } = data;

    if (name) {
      console.log("Updating user table name:", name);
      await db.update(user).set({ name, updatedAt: new Date() }).where(eq(user.id, userId));
    }

    console.log("Updating userProfiles table with:", profileData);
    const [updated] = await db.update(userProfiles)
      .set({ ...profileData, updatedAt: new Date() })
      .where(eq(userProfiles.userId, userId))
      .returning();
      
    console.log("updateProfile result:", updated);
    return updated;
  }
}
