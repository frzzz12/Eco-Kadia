import { Router } from 'express';
import { ClassifyService } from '../services/classify.service';

const router = Router();

router.post('/', async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'Image is required' });
    }

    const result = await ClassifyService.classifyImage(image);
    res.json(result);
  } catch (error: any) {
    console.error('Classification Route Error:', error);
    res.status(500).json({ error: error.message || 'Failed to classify image' });
  }
});

export default router;
