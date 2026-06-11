import { Router } from 'express';
import { NotificationService } from '../services/notification.service.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { db } from '../db/index.js';
import { user } from '../db/schema/auth.js';
import { ne } from 'drizzle-orm';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const notifications = await NotificationService.listByUser(userId);
    res.json(notifications);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/read-all', requireAuth, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const result = await NotificationService.markAllAsRead(userId);
    res.json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Broadcast notification to all users (or by role)
router.post('/broadcast', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { title, message, type = 'broadcast', targetRole } = req.body;
    if (!title || !message) return res.status(400).json({ error: 'title and message are required' });

    // Get all users (optionally filtered by role)
    let query = db.select({ id: user.id }).from(user).where(ne(user.role, 'admin'));
    const allUsers = await query;

    let targets = allUsers;
    if (targetRole && targetRole !== 'semua') {
      const roleFiltered = await db.select({ id: user.id }).from(user)
        .where(ne(user.role, 'admin'));
      // filter in memory based on targetRole
      const { eq } = await import('drizzle-orm');
      const roleUsers = await db.select({ id: user.id }).from(user)
        .where(eq(user.role, targetRole));
      targets = roleUsers;
    }

    const results = await Promise.allSettled(
      targets.map(u => NotificationService.create(u.id, type, title, message))
    );
    const sent = results.filter(r => r.status === 'fulfilled').length;
    res.json({ success: true, sent, total: targets.length });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export const notificationRouter = router;
