import { Router } from 'express';
import { DepositService } from '../services/deposit.service.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
router.post('/', requireAuth, async (req, res) => {
    try {
        const deposit = await DepositService.create(req.user.id, req.body);
        res.status(201).json(deposit);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/', requireAuth, async (req, res) => {
    try {
        const deposits = await DepositService.list(req.user.id);
        res.json(deposits);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/:id', requireAuth, async (req, res) => {
    try {
        const deposit = await DepositService.getById(req.user.id, req.params.id);
        if (!deposit)
            return res.status(404).json({ error: 'Not found' });
        res.json(deposit);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export const depositRouter = router;
