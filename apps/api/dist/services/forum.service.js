import { eq, desc, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { forumPosts, forumComments, forumLikes } from '../db/schema/index.js';
export class ForumService {
    static async listPosts() {
        return await db.query.forumPosts.findMany({
            orderBy: [desc(forumPosts.isPinned), desc(forumPosts.createdAt)]
        });
    }
    static async getPost(id) {
        return await db.query.forumPosts.findFirst({
            where: eq(forumPosts.id, id)
        });
    }
    static async createPost(userId, data) {
        const [post] = await db.insert(forumPosts).values({
            userId,
            title: data.title,
            content: data.content,
            tag: data.tag
        }).returning();
        return post;
    }
    static async toggleLike(userId, postId) {
        return await db.transaction(async (tx) => {
            const existingLike = await tx.query.forumLikes.findFirst({
                where: and(eq(forumLikes.postId, postId), eq(forumLikes.userId, userId))
            });
            const post = await tx.query.forumPosts.findFirst({ where: eq(forumPosts.id, postId) });
            if (!post)
                throw new Error("Post not found");
            if (existingLike) {
                await tx.delete(forumLikes).where(eq(forumLikes.id, existingLike.id));
                await tx.update(forumPosts).set({ likesCount: (post.likesCount ?? 0) - 1 }).where(eq(forumPosts.id, postId));
                return { liked: false };
            }
            else {
                await tx.insert(forumLikes).values({ postId, userId });
                await tx.update(forumPosts).set({ likesCount: (post.likesCount ?? 0) + 1 }).where(eq(forumPosts.id, postId));
                return { liked: true };
            }
        });
    }
    static async addComment(userId, postId, content) {
        return await db.transaction(async (tx) => {
            const [comment] = await tx.insert(forumComments).values({
                postId,
                userId,
                content
            }).returning();
            const post = await tx.query.forumPosts.findFirst({ where: eq(forumPosts.id, postId) });
            if (post) {
                await tx.update(forumPosts).set({ commentsCount: (post.commentsCount ?? 0) + 1 }).where(eq(forumPosts.id, postId));
            }
            return comment;
        });
    }
    static async getTrending() {
        return await db.query.forumPosts.findMany({
            orderBy: [desc(forumPosts.commentsCount), desc(forumPosts.likesCount)],
            limit: 3
        });
    }
}
