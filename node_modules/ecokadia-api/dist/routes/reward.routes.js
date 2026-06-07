import { Router } from 'express';
import { RewardService } from '../services/reward.service.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
router.get('/', async (req, res) => {
    try {
        const rewards = await RewardService.list();
        res.json(rewards);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.post('/:id/redeem', requireAuth, async (req, res) => {
    try {
        const redemption = await RewardService.redeem(req.user.id, req.params.id);
        res.json(redemption);
    }
    catch (err) {
        res.status(400).json({ error: err.message });
    }
});
router.get('/history', requireAuth, async (req, res) => {
    try {
        const history = await RewardService.getHistory(req.user.id);
        res.json(history);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export const rewardRouter = router;
