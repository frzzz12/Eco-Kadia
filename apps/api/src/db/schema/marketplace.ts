import { pgTable, uuid, text, varchar, integer, boolean, numeric, timestamp } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { user } from "./auth";

export const products = pgTable("products", {
  id: uuid("id").primaryKey().defaultRandom(),
  sellerId: text("seller_id").references(() => user.id), // Mitra who owns this product
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  price: integer("price").notNull(),
  pointsPrice: integer("points_price").notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  imageUrl: text("image_url"),
  rating: numeric("rating", { precision: 2, scale: 1 }).default('0'),
  stock: integer("stock").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => user.id),
  paymentMethod: varchar("payment_method", { length: 20 }).notNull(), // points | cash
  totalPrice: integer("total_price").default(0),
  totalPoints: integer("total_points").default(0),
  status: varchar("status", { length: 20 }).default('pending'),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});

export const orderItems = pgTable("order_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id").notNull().references(() => orders.id),
  productId: uuid("product_id").notNull().references(() => products.id),
  quantity: integer("quantity").notNull().default(1),
  unitPrice: integer("unit_price").notNull(),
  unitPoints: integer("unit_points").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});

// --- Relations ---

export const productsRelations = relations(products, ({ one, many }) => ({
  seller: one(user, { fields: [products.sellerId], references: [user.id] }),
  orderItems: many(orderItems)
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(user, { fields: [orders.userId], references: [user.id] }),
  items: many(orderItems)
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, { fields: [orderItems.orderId], references: [orders.id] }),
  product: one(products, { fields: [orderItems.productId], references: [products.id] })
}));
