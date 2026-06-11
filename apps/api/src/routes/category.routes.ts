import { Router } from 'express';
import { db } from '../db/index.js';
import { wasteCategories } from '../db/schema/waste.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { eq } from 'drizzle-orm';

const router = Router();

// GET /categories — public
router.get('/', async (req, res) => {
  try {
    const cats = await db.query.wasteCategories.findMany();
    res.json(cats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /categories — admin only
router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { slug, name, description, icon, pointsPerKg } = req.body;
    const [cat] = await db.insert(wasteCategories).values({
      slug, name, description, icon, pointsPerKg: Number(pointsPerKg)
    }).returning();
    res.status(201).json(cat);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// PUT /categories/:id — admin only
router.put('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { slug, name, description, icon, pointsPerKg } = req.body;
    const [updated] = await db.update(wasteCategories)
      .set({ slug, name, description, icon, pointsPerKg: Number(pointsPerKg) })
      .where(eq(wasteCategories.id, req.params.id))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Category not found' });
    res.json(updated);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /categories/:id — admin only
router.delete('/:id', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const [deleted] = await db.delete(wasteCategories)
      .where(eq(wasteCategories.id, req.params.id))
      .returning();
    if (!deleted) return res.status(404).json({ error: 'Category not found' });
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export const categoryRouter = router;
