import { eq, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { articles } from '../db/schema/index.js';
export class ArticleService {
    static async list() {
        return await db.query.articles.findMany({
            orderBy: [desc(articles.publishedAt)]
        });
    }
    static async getFeatured() {
        return await db.query.articles.findFirst({
            where: eq(articles.isFeatured, true)
        });
    }
    static async getById(id) {
        return await db.query.articles.findFirst({
            where: eq(articles.id, id)
        });
    }
}
