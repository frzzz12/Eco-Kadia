import { Router } from 'express';
import { ReportService } from '../services/report.service.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
router.post('/', requireAuth, async (req, res) => {
    try {
        // Note: If using multer for file uploads, it would be added as middleware here
        // For now we assume req.body.photos is an array of URLs provided by the client
        const report = await ReportService.create(req.user.id, req.body);
        res.status(201).json(report);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/', requireAuth, async (req, res) => {
    try {
        const reports = await ReportService.listByUser(req.user.id);
        res.json(reports);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export const reportRouter = router;
