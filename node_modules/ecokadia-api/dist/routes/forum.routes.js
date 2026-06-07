import { Router } from 'express';
import { ForumService } from '../services/forum.service.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
router.get('/posts', async (req, res) => {
    try {
        const posts = await ForumService.listPosts();
        res.json(posts);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/posts/:id', async (req, res) => {
    try {
        const post = await ForumService.getPost(req.params.id);
        if (!post)
            return res.status(404).json({ error: 'Not found' });
        res.json(post);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.post('/posts', requireAuth, async (req, res) => {
    try {
        const post = await ForumService.createPost(req.user.id, req.body);
        res.status(201).json(post);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
router.post('/posts/:id/like', requireAuth, async (req, res) => {
    try {
        const result = await ForumService.toggleLike(req.user.id, req.params.id);
        res.json(result);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
router.post('/posts/:id/comments', requireAuth, async (req, res) => {
    try {
        const comment = await ForumService.addComment(req.user.id, req.params.id, req.body.content);
        res.status(201).json(comment);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
router.get('/trending', async (req, res) => {
    try {
        const trending = await ForumService.getTrending();
        res.json(trending);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export const forumRouter = router;
