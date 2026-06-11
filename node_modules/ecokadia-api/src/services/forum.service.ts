import { eq, desc, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { forumPosts, forumComments, forumLikes, user } from '../db/schema/index.js';

export class ForumService {
  static async listPosts(currentUserId?: string) {
    const posts = await db.select({
      id: forumPosts.id,
      title: forumPosts.title,
      content: forumPosts.content,
      tag: forumPosts.tag,
      isPinned: forumPosts.isPinned,
      likes: forumPosts.likesCount,
      commentsCount: forumPosts.commentsCount,
      time: forumPosts.createdAt,
      author: user.name,
      avatar: user.image
    })
    .from(forumPosts)
    .innerJoin(user, eq(forumPosts.userId, user.id))
    .orderBy(desc(forumPosts.isPinned), desc(forumPosts.createdAt));

    const postsWithDetails = await Promise.all(posts.map(async (p) => {
      // Get comments
      const comments = await db.select({
        id: forumComments.id,
        text: forumComments.content,
        time: forumComments.createdAt,
        author: user.name,
        avatar: user.image
      })
      .from(forumComments)
      .innerJoin(user, eq(forumComments.userId, user.id))
      .where(eq(forumComments.postId, p.id))
      .orderBy(desc(forumComments.createdAt));

      // Get like status
      let isLiked = false;
      if (currentUserId) {
        const like = await db.query.forumLikes.findFirst({
          where: and(eq(forumLikes.postId, p.id), eq(forumLikes.userId, currentUserId))
        });
        isLiked = !!like;
      }

      return {
        ...p,
        verified: false,
        isLiked,
        showComments: false,
        comments: comments.map(c => ({
          ...c,
          author: c.author || 'Warga Kadia',
          avatar: c.avatar || 'U'
        }))
      };
    }));

    return postsWithDetails;
  }

  static async getPost(id: string) {
    return await db.query.forumPosts.findFirst({
      where: eq(forumPosts.id, id)
    });
  }

  static async createPost(userId: string, data: any) {
    const [post] = await db.insert(forumPosts).values({
      userId,
      title: data.title,
      content: data.content,
      tag: data.tag
    }).returning();
    return post;
  }

  static async toggleLike(userId: string, postId: string) {
    return await db.transaction(async (tx) => {
      const existingLike = await tx.query.forumLikes.findFirst({
        where: and(eq(forumLikes.postId, postId), eq(forumLikes.userId, userId))
      });

      const post = await tx.query.forumPosts.findFirst({ where: eq(forumPosts.id, postId) });
      if (!post) throw new Error("Post not found");

      if (existingLike) {
        await tx.delete(forumLikes).where(eq(forumLikes.id, existingLike.id));
        await tx.update(forumPosts).set({ likesCount: (post.likesCount ?? 0) - 1 }).where(eq(forumPosts.id, postId));
        return { liked: false };
      } else {
        await tx.insert(forumLikes).values({ postId, userId });
        await tx.update(forumPosts).set({ likesCount: (post.likesCount ?? 0) + 1 }).where(eq(forumPosts.id, postId));

        // Create notification for the post author if it's not their own like
        if (post.userId !== userId) {
          const rater = await tx.query.user.findFirst({ where: eq(user.id, userId) });
          const { notifications } = await import('../db/schema/notification.js');
          await tx.insert(notifications).values({
            userId: post.userId,
            type: 'FORUM_LIKE',
            title: 'Seseorang menyukai diskusi Anda',
            message: `${rater?.name || 'Seseorang'} menyukai diskusi "${post.title}".`
          });
        }

        return { liked: true };
      }
    });
  }

  static async addComment(userId: string, postId: string, content: string) {
    return await db.transaction(async (tx) => {
      const [comment] = await tx.insert(forumComments).values({
        postId,
        userId,
        content
      }).returning();

      const post = await tx.query.forumPosts.findFirst({ where: eq(forumPosts.id, postId) });
      if (post) {
        await tx.update(forumPosts).set({ commentsCount: (post.commentsCount ?? 0) + 1 }).where(eq(forumPosts.id, postId));

        // Create notification for the post author if it's not their own comment
        if (post.userId !== userId) {
          const commenter = await tx.query.user.findFirst({ where: eq(user.id, userId) });
          const { notifications } = await import('../db/schema/notification.js');
          await tx.insert(notifications).values({
            userId: post.userId,
            type: 'FORUM_COMMENT',
            title: 'Komentar baru pada diskusi Anda',
            message: `${commenter?.name || 'Seseorang'} mengomentari diskusi "${post.title}".`
          });
        }
      }

      return comment;
    });
  }

  static async getTrending() {
    const posts = await db.select({
      id: forumPosts.id,
      title: forumPosts.title,
      replies: forumPosts.commentsCount,
    })
    .from(forumPosts)
    .orderBy(desc(forumPosts.commentsCount), desc(forumPosts.likesCount))
    .limit(3);
    return posts;
  }
}
