import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, serial, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  titleFr: text("title_fr"),
  price: integer("price"),
  description: text("description"),
  descriptionFr: text("description_fr"),
  maxStock: integer("max_stock").notNull(),
  currentStock: integer("current_stock").notNull(),
  isLimited: boolean("is_limited").notNull().default(true),
  isAmountPublic: boolean("is_amount_public").notNull().default(true),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  productId: integer("product_id").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  userEmail: text("user_email").notNull().default(""),
  userPhone: text("user_phone").notNull(),
  vulgo: text("vulgo"),
  comment: text("comment"),
  amountPledged: integer("amount_pledged").notNull(),
  isPublic: boolean("is_public").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  productIdIdx: index("orders_product_id_idx").on(table.productId),
  publicProductIdx: index("orders_public_product_idx").on(table.productId, table.isPublic),
}));

export const insertProductSchema = createInsertSchema(products).omit({ id: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true });

export const orderFormSchema = z.object({
  productId: z.number(),
  firstName: z.string().min(1, "Vorname ist erforderlich"),
  lastName: z.string().min(1, "Nachname ist erforderlich"),
  userEmail: z.string().email("Ungültige E-Mail-Adresse").optional().or(z.literal("")),
  userPhone: z.string().min(1, "Telefonnummer ist erforderlich"),
  vulgo: z.string().nullable().optional(),
  comment: z.string().nullable().optional(),
  amountPledged: z.number().min(0, "Betrag ist erforderlich"),
  isPublic: z.boolean().default(true),
});

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;
