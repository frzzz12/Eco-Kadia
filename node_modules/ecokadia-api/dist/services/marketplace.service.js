import { eq, desc } from 'drizzle-orm';
import { db } from '../db/index.js';
import { products, orders, orderItems, userProfiles, transactions } from '../db/schema/index.js';
export class MarketplaceService {
    static async listProducts() {
        return await db.query.products.findMany({
            where: eq(products.isActive, true),
            orderBy: [desc(products.createdAt)]
        });
    }
    static async getProduct(id) {
        return await db.query.products.findFirst({
            where: eq(products.id, id)
        });
    }
    static async createOrder(userId, data) {
        return await db.transaction(async (tx) => {
            let totalPrice = 0;
            let totalPoints = 0;
            // 1. Create order
            const [order] = await tx.insert(orders).values({
                userId,
                paymentMethod: data.paymentMethod,
                status: 'pending'
            }).returning();
            // 2. Add items
            for (const item of data.items) {
                const prod = await tx.query.products.findFirst({ where: eq(products.id, item.productId) });
                if (!prod)
                    continue;
                totalPrice += prod.price * item.quantity;
                totalPoints += prod.pointsPrice * item.quantity;
                await tx.insert(orderItems).values({
                    orderId: order.id,
                    productId: prod.id,
                    quantity: item.quantity,
                    unitPrice: prod.price,
                    unitPoints: prod.pointsPrice
                });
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
            const [updated] = await tx.update(orders).set({
                totalPrice,
                totalPoints
            }).where(eq(orders.id, order.id)).returning();
            return updated;
        });
    }
    static async listOrders(userId) {
        return await db.query.orders.findMany({
            where: eq(orders.userId, userId),
            orderBy: [desc(orders.createdAt)]
        });
    }
}
