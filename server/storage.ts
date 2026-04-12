import {
  products,
  orders,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export type PublicStats = { totalOrders: number; totalPledged: number };

export interface IStorage {
  getProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<boolean>;
  resetProductStock(id: number): Promise<Product | undefined>;
  decrementStock(id: number): Promise<boolean>;
  getOrders(): Promise<(Order & { productTitle: string })[]>;
  createOrder(order: InsertOrder): Promise<Order>;
  deleteOrder(id: number): Promise<Order | undefined>;
  getPublicSupporters(productId: number): Promise<string[]>;
  getLeaderboard(productId: number): Promise<{ vulgo: string | null; amountPledged: number | null }[]>;
  updateOrder(id: number, data: Partial<Pick<Order, "isPublic">>): Promise<Order | undefined>;
  getStats(): Promise<PublicStats>;
}

export class DatabaseStorage implements IStorage {
  async getProducts(): Promise<Product[]> {
    return db.select().from(products);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [created] = await db.insert(products).values(product).returning();
    return created;
  }

  async updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined> {
    const [updated] = await db.update(products).set(product).where(eq(products.id, id)).returning();
    return updated;
  }

  async deleteProduct(id: number): Promise<boolean> {
    await db.delete(orders).where(eq(orders.productId, id));
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  async resetProductStock(id: number): Promise<Product | undefined> {
    const product = await this.getProduct(id);
    if (!product) return undefined;
    const [updated] = await db
      .update(products)
      .set({ currentStock: product.maxStock })
      .where(eq(products.id, id))
      .returning();
    return updated;
  }

  async decrementStock(id: number): Promise<boolean> {
    const product = await this.getProduct(id);
    if (!product) return false;
    if (product.isLimited && product.currentStock <= 0) return false;
    if (product.isLimited) {
      await db
        .update(products)
        .set({ currentStock: product.currentStock - 1 })
        .where(eq(products.id, id));
    }
    return true;
  }

  async getOrders(): Promise<(Order & { productTitle: string })[]> {
    const allOrders = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt));

    const result = [];
    for (const order of allOrders) {
      const product = await this.getProduct(order.productId);
      result.push({
        ...order,
        productTitle: product?.title ?? "Unbekannt",
      });
    }
    return result;
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [created] = await db.insert(orders).values(order).returning();
    return created;
  }

  async deleteOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;
    const product = await this.getProduct(order.productId);
    if (product?.isLimited) {
      await db
        .update(products)
        .set({ currentStock: product.currentStock + 1 })
        .where(eq(products.id, order.productId));
    }
    const [deleted] = await db.delete(orders).where(eq(orders.id, id)).returning();
    return deleted;
  }

  async getPublicSupporters(productId: number): Promise<string[]> {
    const results = await db
      .select({ vulgo: orders.vulgo })
      .from(orders)
      .where(and(eq(orders.productId, productId), eq(orders.isPublic, true)));
    return results
      .map((r) => r.vulgo)
      .filter((v): v is string => v !== null && v !== "");
  }

  async getLeaderboard(productId: number): Promise<{ vulgo: string | null; amountPledged: number | null }[]> {
    const product = await this.getProduct(productId);
    if (!product) return [];

    const showAmounts = product.isAmountPublic;

    const results = await db
      .select({ vulgo: orders.vulgo, amountPledged: orders.amountPledged })
      .from(orders)
      .where(and(eq(orders.productId, productId), eq(orders.isPublic, true)))
      .orderBy(desc(orders.amountPledged));

    return results.slice(0, 10).map((r) => ({
      vulgo: r.vulgo || null,
      amountPledged: showAmounts ? r.amountPledged : null,
    }));
  }

  async updateOrder(id: number, data: Partial<Pick<Order, "isPublic">>): Promise<Order | undefined> {
    const [updated] = await db.update(orders).set(data).where(eq(orders.id, id)).returning();
    return updated;
  }

  async getStats(): Promise<PublicStats> {
    const publicOrders = await db
      .select({ amountPledged: orders.amountPledged })
      .from(orders)
      .where(eq(orders.isPublic, true));
    return {
      totalOrders: publicOrders.length,
      totalPledged: publicOrders.reduce((sum, o) => sum + o.amountPledged, 0),
    };
  }
}

export const storage = new DatabaseStorage();
