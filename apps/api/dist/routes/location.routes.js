import { Router } from 'express';
import { LocationService } from '../services/location.service.js';
const router = Router();
router.get('/', async (req, res) => {
    try {
        const type = req.query.type;
        const locations = await LocationService.list(type ? { type } : undefined);
        res.json(locations);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export const locationRouter = router;
