import { Router } from 'express';
import { LeaderboardService } from '../services/leaderboard.service.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
router.get('/', async (req, res) => {
    try {
        const period = req.query.period || 'monthly';
        const rankings = await LeaderboardService.getRankings(period);
        res.json(rankings);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/me', requireAuth, async (req, res) => {
    try {
        const period = req.query.period || 'monthly';
        const rank = await LeaderboardService.getUserRank(req.user.id, period);
        if (!rank)
            return res.status(404).json({ error: 'Not ranked yet' });
        res.json(rank);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export const leaderboardRouter = router;
