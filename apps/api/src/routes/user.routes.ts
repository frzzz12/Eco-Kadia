import { Router } from 'express';
import { UserService } from '../services/user.service.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const profile = await UserService.getProfile(user.id);
    res.json({ ...user, profile });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/me', requireAuth, async (req, res) => {
  try {
    const user = (req as any).user;
    const updated = await UserService.updateProfile(user.id, req.body);
    res.json(updated);
  } catch (err: any) {
    console.error("Error in PUT /me:", err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/leaderboard', async (req, res) => {
  try {
    const leaderboard = await UserService.getLeaderboard();
    res.json(leaderboard);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export const userRouter = router;
