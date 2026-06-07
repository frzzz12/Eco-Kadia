import { Router } from 'express';
import { MarketplaceService } from '../services/marketplace.service.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/products', async (req, res) => {
  try {
    const products = await MarketplaceService.listProducts();
    res.json(products);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/products/:id', async (req, res) => {
  try {
    const product = await MarketplaceService.getProduct(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/orders', requireAuth, async (req, res) => {
  try {
    const order = await MarketplaceService.createOrder((req as any).user.id, req.body);
    res.status(201).json(order);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.get('/orders', requireAuth, async (req, res) => {
  try {
    const orders = await MarketplaceService.listOrders((req as any).user.id);
    res.json(orders);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export const marketplaceRouter = router;
