import { eq, desc, sql } from 'drizzle-orm';
import { db } from '../db/index.js';
import { articles } from '../db/schema/index.js';

export class ArticleService {
  static async list(page = 1, limit = 6) {
    const offset = (page - 1) * limit;
    const [items, countRes] = await Promise.all([
      db.query.articles.findMany({
        orderBy: [desc(articles.publishedAt)],
        limit,
        offset
      }),
      db.select({ count: sql`count(*)`.mapWith(Number) }).from(articles)
    ]);
    const total = countRes[0].count;
    return { articles: items, total, page, limit, hasMore: offset + items.length < total };
  }

  static async getFeatured() {
    return await db.query.articles.findFirst({
      where: eq(articles.isFeatured, true)
    });
  }

  static async getById(id: string) {
    return await db.query.articles.findFirst({
      where: eq(articles.id, id)
    });
  }

  static async create(data: any) {
    const [article] = await db.insert(articles).values({
      title: data.title,
      content: data.content,
      tag: data.tag || 'Beginner Guide',
      imageUrl: data.imageUrl,
      readTime: data.readTime || '3',
      isFeatured: data.isFeatured || false,
      publishedAt: new Date()
    }).returning();
    return article;
  }

  static async update(id: string, data: any) {
    const updateData: any = { updatedAt: new Date() };
    if (data.title !== undefined) updateData.title = data.title;
    if (data.content !== undefined) updateData.content = data.content;
    if (data.tag !== undefined) updateData.tag = data.tag;
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.readTime !== undefined) updateData.readTime = data.readTime;
    if (data.isFeatured !== undefined) updateData.isFeatured = data.isFeatured;

    const [updated] = await db.update(articles).set(updateData).where(eq(articles.id, id)).returning();
    if (!updated) throw new Error('Article not found');
    return updated;
  }

  static async remove(id: string) {
    const [deleted] = await db.delete(articles).where(eq(articles.id, id)).returning();
    if (!deleted) throw new Error('Article not found');
    return deleted;
  }
}
