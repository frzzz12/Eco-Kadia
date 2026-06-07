import { eq } from 'drizzle-orm';
import { db } from '../db/index.js';
import { userProfiles } from '../db/schema/index.js';
export class UserService {
    static async getProfile(userId) {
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
    static async updateProfile(userId, data) {
        // Ensure profile exists
        await this.getProfile(userId);
        const [updated] = await db.update(userProfiles)
            .set({ ...data, updatedAt: new Date() })
            .where(eq(userProfiles.userId, userId))
            .returning();
        return updated;
    }
}
