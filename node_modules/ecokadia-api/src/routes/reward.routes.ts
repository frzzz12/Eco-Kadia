import { Router } from 'express';
import { RewardService } from '../services/reward.service.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const rewards = await RewardService.list();
    res.json(rewards);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/redeem', requireAuth, async (req, res) => {
  try {
    const redemption = await RewardService.redeem((req as any).user.id, req.params.id);
    res.json(redemption);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/history', requireAuth, async (req, res) => {
  try {
    const history = await RewardService.getHistory((req as any).user.id);
    res.json(history);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export const rewardRouter = router;
