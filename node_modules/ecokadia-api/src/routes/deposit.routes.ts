import { Router } from 'express';
import { DepositService } from '../services/deposit.service.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { db } from '../db/index.js';

const router = Router();

router.get('/categories', async (req, res) => {
  try {
    const categories = await db.query.wasteCategories.findMany();
    res.json(categories);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', requireAuth, async (req, res) => {
  try {
    const deposit = await DepositService.create((req as any).user.id, req.body);
    res.status(201).json(deposit);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const deposits = await DepositService.list((req as any).user.id);
    res.json(deposits);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/all-pending', requireAuth, async (req, res) => {
  try {
    const deposits = await DepositService.listAllPending();
    res.json(deposits);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /deposits/completed-today — laporan petugas hari ini
router.get('/completed-today', requireAuth, requireRole('petugas', 'admin'), async (req, res) => {
  try {
    const data = await DepositService.getCompletedToday();
    res.json(data);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', requireAuth, async (req, res) => {
  try {
    const deposit = await DepositService.getById((req as any).user.id, req.params.id);
    if (!deposit) return res.status(404).json({ error: 'Not found' });
    res.json(deposit);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/complete', requireAuth, requireRole('petugas', 'admin'), async (req, res) => {
  try {
    const deposit = await DepositService.complete(req.params.id);
    res.json(deposit);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export const depositRouter = router;

