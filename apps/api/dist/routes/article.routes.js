import { Router } from 'express';
import { ArticleService } from '../services/article.service.js';
const router = Router();
router.get('/', async (req, res) => {
    try {
        const articles = await ArticleService.list();
        res.json(articles);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/featured', async (req, res) => {
    try {
        const featured = await ArticleService.getFeatured();
        if (!featured)
            return res.status(404).json({ error: 'No featured article' });
        res.json(featured);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/:id', async (req, res) => {
    try {
        const article = await ArticleService.getById(req.params.id);
        if (!article)
            return res.status(404).json({ error: 'Not found' });
        res.json(article);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export const articleRouter = router;
