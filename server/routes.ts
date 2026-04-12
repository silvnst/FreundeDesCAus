import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { orderFormSchema } from "@shared/schema";
import { seedDatabase } from "./seed";
import { sendOrderConfirmation, ADMIN_EMAIL } from "./email";

const ADMIN_PASSWORD = process.env.SESSION_SECRET || "admin123";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await seedDatabase();

  app.get("/api/products", async (_req, res) => {
    const products = await storage.getProducts();
    res.json(products);
  });

  app.get("/api/stats", async (_req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  app.get("/api/products/:id/supporters", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
    const supporters = await storage.getPublicSupporters(id);
    res.json(supporters);
  });

  app.get("/api/products/:id/leaderboard", async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
    const leaderboard = await storage.getLeaderboard(id);
    res.json(leaderboard);
  });

  app.post("/api/orders", async (req, res) => {
    const parsed = orderFormSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Ungültige Daten" });
    }

    const product = await storage.getProduct(parsed.data.productId);
    if (!product) {
      return res.status(404).json({ message: "Produkt nicht gefunden" });
    }

    if (product.isLimited && product.currentStock <= 0) {
      return res.status(400).json({ message: "Dieses Produkt ist ausverkauft" });
    }

    if (product.price === null && parsed.data.amountPledged < 50) {
      return res.status(400).json({ message: "Mindestbetrag: 50 CHF" });
    }

    const decremented = await storage.decrementStock(parsed.data.productId);
    if (!decremented) {
      return res.status(400).json({ message: "Bestand konnte nicht aktualisiert werden" });
    }

    const order = await storage.createOrder(parsed.data);

    sendOrderConfirmation({
      firstName: order.firstName,
      lastName: order.lastName,
      vulgo: order.vulgo,
      userEmail: ADMIN_EMAIL,
      productTitle: product.title,
      amountPledged: order.amountPledged,
    }).catch(() => {});

    res.json(order);
  });

  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Falsches Passwort" });
    }
    res.json({ success: true });
  });

  const authMiddleware = (req: any, res: any, next: any) => {
    const password = req.body?.password || req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    next();
  };

  app.get("/api/admin/products", async (req, res) => {
    const password = req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    const prods = await storage.getProducts();
    res.json(prods);
  });

  app.get("/api/admin/orders", async (req, res) => {
    const password = req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    const allOrders = await storage.getOrders();
    res.json(allOrders);
  });

  app.post("/api/admin/products", authMiddleware, async (req, res) => {
    const { password, ...productData } = req.body;
    const product = await storage.createProduct(productData);
    res.json(product);
  });

  app.patch("/api/admin/products/:id", authMiddleware, async (req, res) => {
    const { password, ...productData } = req.body;
    const id = parseInt(req.params.id);
    const product = await storage.updateProduct(id, productData);
    if (!product) {
      return res.status(404).json({ message: "Produkt nicht gefunden" });
    }
    res.json(product);
  });

  app.delete("/api/admin/products/:id", async (req, res) => {
    const password = req.body?.password || req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    const id = parseInt(req.params.id);
    const deleted = await storage.deleteProduct(id);
    if (!deleted) {
      return res.status(404).json({ message: "Produkt nicht gefunden" });
    }
    res.json({ success: true });
  });

  app.post("/api/admin/products/:id/reset", authMiddleware, async (req, res) => {
    const id = parseInt(req.params.id);
    const product = await storage.resetProductStock(id);
    if (!product) {
      return res.status(404).json({ message: "Produkt nicht gefunden" });
    }
    res.json(product);
  });

  app.patch("/api/admin/orders/:id", async (req, res) => {
    const password = req.body?.password || req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    const id = parseInt(req.params.id);
    const { isPublic, isAmountPublic } = req.body;
    const update: { isPublic?: boolean; isAmountPublic?: boolean } = {};
    if (typeof isPublic === "boolean") update.isPublic = isPublic;
    if (typeof isAmountPublic === "boolean") update.isAmountPublic = isAmountPublic;
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: "isPublic oder isAmountPublic muss gesetzt sein" });
    }
    const order = await storage.updateOrder(id, update);
    if (!order) {
      return res.status(404).json({ message: "Bestellung nicht gefunden" });
    }
    res.json(order);
  });

  app.delete("/api/admin/orders/:id", async (req, res) => {
    const password = req.body?.password || req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    const id = parseInt(req.params.id);
    const order = await storage.deleteOrder(id);
    if (!order) {
      return res.status(404).json({ message: "Bestellung nicht gefunden" });
    }
    res.json({ success: true });
  });

  return httpServer;
}
