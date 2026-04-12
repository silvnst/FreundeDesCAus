import {
  products,
  orders,
  type Product,
  type InsertProduct,
  type Order,
  type InsertOrder,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gt, sql } from "drizzle-orm";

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
  hasRecentDuplicate(firstName: string, lastName: string, productId: number): Promise<boolean>;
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
    // Atomic decrement for limited products: only succeeds if currentStock > 0
    const limited = await db
      .update(products)
      .set({ currentStock: sql`${products.currentStock} - 1` })
      .where(
        and(
          eq(products.id, id),
          eq(products.isLimited, true),
          gt(products.currentStock, 0),
        ),
      )
      .returning();

    if (limited.length > 0) return true;

    // Check if product exists and is non-limited (no decrement needed)
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product ? !product.isLimited : false;
  }

  async getOrders(): Promise<(Order & { productTitle: string })[]> {
    const rows = await db
      .select()
      .from(orders)
      .leftJoin(products, eq(orders.productId, products.id))
      .orderBy(desc(orders.createdAt));

    return rows.map(({ orders: o, products: p }) => ({
      ...o,
      productTitle: p?.title ?? "Unbekannt",
    }));
  }

  async createOrder(order: InsertOrder): Promise<Order> {
    const [created] = await db.insert(orders).values(order).returning();
    return created;
  }

  async deleteOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    // Atomic restore: increment stock but cap at maxStock
    await db
      .update(products)
      .set({
        currentStock: sql`LEAST(${products.currentStock} + 1, ${products.maxStock})`,
      })
      .where(
        and(eq(products.id, order.productId), eq(products.isLimited, true)),
      );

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
    const [result] = await db
      .select({
        totalOrders: sql<number>`cast(count(*) as int)`,
        totalPledged: sql<number>`cast(coalesce(sum(${orders.amountPledged}), 0) as int)`,
      })
      .from(orders)
      .where(eq(orders.isPublic, true));

    return result ?? { totalOrders: 0, totalPledged: 0 };
  }

  async hasRecentDuplicate(
    firstName: string,
    lastName: string,
    productId: number,
  ): Promise<boolean> {
    const cutoff = new Date(Date.now() - 60 * 1000);
    const result = await db
      .select({ id: orders.id })
      .from(orders)
      .where(
        and(
          eq(orders.firstName, firstName),
          eq(orders.lastName, lastName),
          eq(orders.productId, productId),
          sql`${orders.createdAt} > ${cutoff}`,
        ),
      )
      .limit(1);
    return result.length > 0;
  }
}

export const storage = new DatabaseStorage();
