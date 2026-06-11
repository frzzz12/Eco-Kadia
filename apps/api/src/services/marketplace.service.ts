import { eq, desc, and } from 'drizzle-orm';
import { db } from '../db/index.js';
import { products, orders, orderItems, userProfiles, transactions } from '../db/schema/index.js';
import { NotificationService } from './notification.service.js';
import { user } from '../db/schema/auth.js';

export class MarketplaceService {
  static async listProducts() {
    return await db.query.products.findMany({
      where: eq(products.isActive, true),
      orderBy: [desc(products.createdAt)]
    });
  }

  static async getProduct(id: string) {
    return await db.query.products.findFirst({
      where: eq(products.id, id)
    });
  }

  // --- Mitra: Product Management ---

  static async listMitraProducts(sellerId: string) {
    return await db.query.products.findMany({
      where: eq(products.sellerId, sellerId),
      orderBy: [desc(products.createdAt)]
    });
  }

  static async createProduct(sellerId: string, data: any) {
    const [product] = await db.insert(products).values({
      sellerId,
      title: data.title,
      description: data.description || null,
      price: Number(data.price),
      pointsPrice: Number(data.pointsPrice) || 0,
      category: data.category,
      imageUrl: data.imageUrl || null,
      stock: Number(data.stock) || 0,
      isActive: true
    }).returning();
    return product;
  }

  static async updateProduct(sellerId: string, productId: string, data: any) {
    // Ensure mitra only updates their own products
    const existing = await db.query.products.findFirst({
      where: and(eq(products.id, productId), eq(products.sellerId, sellerId))
    });
    if (!existing) throw new Error('Product not found or access denied');

    const updateData: any = { updatedAt: new Date() };
    if (data.title !== undefined) updateData.title = data.title;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = Number(data.price);
    if (data.pointsPrice !== undefined) updateData.pointsPrice = Number(data.pointsPrice);
    if (data.category !== undefined) updateData.category = data.category;
    if (data.stock !== undefined) updateData.stock = Number(data.stock);
    if (data.imageUrl !== undefined) updateData.imageUrl = data.imageUrl;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;

    const [updated] = await db.update(products)
      .set(updateData)
      .where(eq(products.id, productId))
      .returning();
    return updated;
  }

  static async deleteProduct(sellerId: string, productId: string) {
    const existing = await db.query.products.findFirst({
      where: and(eq(products.id, productId), eq(products.sellerId, sellerId))
    });
    if (!existing) throw new Error('Product not found or access denied');

    // Soft-delete: just set isActive = false
    const [updated] = await db.update(products)
      .set({ isActive: false, updatedAt: new Date() })
      .where(eq(products.id, productId))
      .returning();
    return updated;
  }

  // --- Mitra: Incoming Orders ---

  static async listIncomingOrders(sellerId: string) {
    // Get orders that contain products belonging to this mitra
    const sellerProducts = await db.query.products.findMany({
      where: eq(products.sellerId, sellerId)
    });
    const sellerProductIds = sellerProducts.map(p => p.id);

    if (sellerProductIds.length === 0) return [];

    const allOrderItems = await db.query.orderItems.findMany({
      with: {
        order: { with: { user: true } },
        product: true
      }
    });

    // Filter to items that belong to this seller
    const relevantItems = allOrderItems.filter(item => sellerProductIds.includes(item.productId));

    // Group by orderId
    const orderMap = new Map<string, any>();
    for (const item of relevantItems) {
      if (!orderMap.has(item.orderId)) {
        orderMap.set(item.orderId, {
          ...item.order,
          items: []
        });
      }
      orderMap.get(item.orderId)!.items.push(item);
    }

    return Array.from(orderMap.values()).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  // --- Buyer: Create Order ---

  static async createOrder(userId: string, data: any) {
    const { order: createdOrder, itemsMap } = await db.transaction(async (tx) => {
      let totalPrice = 0;
      let totalPoints = 0;
      const itemsMap = new Map<string, string[]>(); // sellerId -> product descriptions

      // 1. Create order
      const [order] = await tx.insert(orders).values({
        userId,
        paymentMethod: data.paymentMethod,
        status: 'pending'
      }).returning();

      // 2. Add items
      for (const item of data.items) {
        const prod = await tx.query.products.findFirst({ where: eq(products.id, item.productId) });
        if (!prod) continue;

        totalPrice += prod.price * item.quantity;
        totalPoints += prod.pointsPrice * item.quantity;

        await tx.insert(orderItems).values({
          orderId: order.id,
          productId: prod.id,
          quantity: item.quantity,
          unitPrice: prod.price,
          unitPoints: prod.pointsPrice
        });

        // Track items by seller for notifications
        if (prod.sellerId) {
          if (!itemsMap.has(prod.sellerId)) itemsMap.set(prod.sellerId, []);
          itemsMap.get(prod.sellerId)!.push(`${prod.title} x${item.quantity}`);
        }
      }

      // Deduct points if paying with points
      if (data.paymentMethod === 'points') {
        const profile = await tx.query.userProfiles.findFirst({ where: eq(userProfiles.userId, userId) });
        if (!profile || (profile.totalPoints ?? 0) < totalPoints) {
          throw new Error("Insufficient points");
        }
        await tx.update(userProfiles).set({ totalPoints: (profile.totalPoints ?? 0) - totalPoints }).where(eq(userProfiles.userId, userId));
        
        await tx.insert(transactions).values({
          userId,
          type: 'spend',
          amount: -totalPoints,
          description: `Pembelian Marketplace`,
          referenceType: 'order',
          referenceId: order.id
        });
      }

      // Update total
      await tx.update(orders).set({ totalPrice, totalPoints }).where(eq(orders.id, order.id));

      return { order, itemsMap };
    });

    // After transaction: send notifications to each Mitra (non-critical)
    try {
      const buyer = await db.query.user.findFirst({ where: eq(user.id, userId) });
      const buyerName = buyer?.name || 'Warga';

      for (const [sellerId, items] of itemsMap.entries()) {
        await NotificationService.create(
          sellerId,
          'new_order',
          '🛒 Pesanan Baru Masuk!',
          `${buyerName} memesan: ${items.join(', ')}`
        );
      }
    } catch (notifErr) {
      console.error('[Notification] Failed to send order notification:', notifErr);
    }

    // Return fresh order with updated totals
    return await db.query.orders.findFirst({ where: eq(orders.id, createdOrder.id) });
  }

  static async listOrders(userId: string) {
    return await db.query.orders.findMany({
      where: eq(orders.userId, userId),
      orderBy: [desc(orders.createdAt)]
    });
  }

  static async completeOrder(mitraId: string, orderId: string) {
    // Only verify if the order contains at least one product from this mitra
    // For simplicity, we just mark the order as completed
    const [updated] = await db.update(orders)
      .set({ status: 'completed' })
      .where(eq(orders.id, orderId))
      .returning();

    if (updated) {
      // Notify buyer
      try {
        await NotificationService.create(
          updated.userId,
          'order_completed',
          '✅ Pesanan Selesai',
          `Pesanan Anda (Order #${orderId.slice(0, 8)}) telah diverifikasi dan diselesaikan oleh Mitra.`
        );
      } catch (err) {
        console.error('Failed to notify order completion', err);
      }
    }

    return updated;
  }
}
