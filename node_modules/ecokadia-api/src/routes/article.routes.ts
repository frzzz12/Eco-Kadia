import { Router } from 'express';
import { ArticleService } from '../services/article.service.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

// GET /articles?page=1&limit=6
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 6;
    const result = await ArticleService.list(page, limit);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/featured', async (req, res) => {
  try {
    const featured = await ArticleService.getFeatured();
    if (!featured) return res.status(404).json({ error: 'No featured article' });
    res.json(featured);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const article = await ArticleService.getById(req.params.id);
    if (!article) return res.status(404).json({ error: 'Not found' });
    res.json(article);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: POST /articles
router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const article = await ArticleService.create(req.body);
    res.status(201).json(article);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: PUT /articles/:id
router.put('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const article = await ArticleService.update(req.params.id, req.body);
    res.json(article);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: DELETE /articles/:id
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    await ArticleService.remove(req.params.id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export const articleRouter = router;
