import { eq, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { reports } from '../db/schema/index.js';
export class ReportService {
    static async create(userId, data) {
        const [report] = await db.insert(reports).values({
            userId,
            category: data.category,
            description: data.description,
            location: data.location,
            latitude: data.latitude,
            longitude: data.longitude,
            photos: data.photos
        }).returning();
        return report;
    }
    static async listByUser(userId) {
        return await db.query.reports.findMany({
            where: eq(reports.userId, userId),
            orderBy: [desc(reports.createdAt)]
        });
    }
}
