import { Router } from 'express';
import { MarketplaceService } from '../services/marketplace.service.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, '../../uploads/products');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1E9)}`;
    cb(null, `product-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only JPEG, PNG, and WebP images are allowed'));
    }
  }
});

const router = Router();

// --- Public / Buyer Routes ---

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

router.put('/orders/:id/complete', requireAuth, async (req, res) => {
  try {
    const order = await MarketplaceService.completeOrder((req as any).user.id, req.params.id);
    res.json(order);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// --- Mitra-Only Routes ---

/** GET /marketplace/mitra/products — List this mitra's own products */
router.get('/mitra/products', requireAuth, requireRole('mitra', 'admin'), async (req, res) => {
  try {
    const products = await MarketplaceService.listMitraProducts((req as any).user.id);
    res.json(products);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

/** POST /marketplace/mitra/products — Create new product with optional photo */
router.post('/mitra/products', requireAuth, requireRole('mitra', 'admin'), upload.single('image'), async (req, res) => {
  try {
    const imageUrl = req.file
      ? `/uploads/products/${req.file.filename}`
      : (req.body.imageUrl || null);

    const product = await MarketplaceService.createProduct((req as any).user.id, {
      ...req.body,
      imageUrl
    });
    res.status(201).json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/** PUT /marketplace/mitra/products/:id — Update product */
router.put('/mitra/products/:id', requireAuth, requireRole('mitra', 'admin'), upload.single('image'), async (req, res) => {
  try {
    const updateData: any = { ...req.body };
    if (req.file) {
      updateData.imageUrl = `/uploads/products/${req.file.filename}`;
    }
    const product = await MarketplaceService.updateProduct((req as any).user.id, req.params.id, updateData);
    res.json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/** DELETE /marketplace/mitra/products/:id — Soft-delete product */
router.delete('/mitra/products/:id', requireAuth, requireRole('mitra', 'admin'), async (req, res) => {
  try {
    const product = await MarketplaceService.deleteProduct((req as any).user.id, req.params.id);
    res.json(product);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/** GET /marketplace/mitra/orders — Incoming orders for this mitra */
router.get('/mitra/orders', requireAuth, requireRole('mitra', 'admin'), async (req, res) => {
  try {
    const orders = await MarketplaceService.listIncomingOrders((req as any).user.id);
    res.json(orders);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

/** PUT /marketplace/mitra/orders/:id/complete — Mark order as completed */
router.put('/mitra/orders/:id/complete', requireAuth, requireRole('mitra', 'admin'), async (req, res) => {
  try {
    const order = await MarketplaceService.completeOrder((req as any).user.id, req.params.id);
    res.json(order);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export const marketplaceRouter = router;
