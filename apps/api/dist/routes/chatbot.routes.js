import { Router } from 'express';
import { ChatbotService } from '../services/chatbot.service.js';
import { requireAuth } from '../middleware/auth.js';
const router = Router();
router.post('/message', requireAuth, async (req, res) => {
    try {
        const reply = await ChatbotService.reply(req.user.id, req.body.message, req.body.attachment);
        res.json({ reply });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
export const chatbotRouter = router;
