import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { orderFormSchema, insertProductSchema } from "@shared/schema";
import { seedDatabase } from "./seed";
import { sendOrderEmails, ADMIN_EMAIL } from "./email";
import { log } from "./index";

const ADMIN_PASSWORD = process.env.SESSION_SECRET || "admin123";

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  await seedDatabase();

  app.get("/api/products", async (_req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (err) {
      log(`Error fetching products: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.get("/api/stats", async (_req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (err) {
      log(`Error fetching stats: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.get("/api/products/:id/supporters", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
      const supporters = await storage.getPublicSupporters(id);
      res.json(supporters);
    } catch (err) {
      log(`Error fetching supporters: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.get("/api/products/:id/leaderboard", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
      const leaderboard = await storage.getLeaderboard(id);
      res.json(leaderboard);
    } catch (err) {
      log(`Error fetching leaderboard: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.post("/api/orders", async (req, res) => {
    try {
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

      // Duplicate protection: same person + same product within 60s
      const isDuplicate = await storage.hasRecentDuplicate(
        parsed.data.firstName,
        parsed.data.lastName,
        parsed.data.productId,
      );
      if (isDuplicate) {
        return res
          .status(409)
          .json({ message: "Doppelte Zusage erkannt. Bitte warte einen Moment." });
      }

      const decremented = await storage.decrementStock(parsed.data.productId);
      if (!decremented) {
        return res
          .status(400)
          .json({ message: "Bestand konnte nicht aktualisiert werden" });
      }

      const order = await storage.createOrder(parsed.data);

      // Extract language from request (sent by client)
      const lang = req.body.lang === "fr" ? "fr" : "de";

      sendOrderEmails({
        firstName: order.firstName,
        lastName: order.lastName,
        vulgo: order.vulgo,
        userEmail: order.userEmail || undefined,
        productTitle: product.title,
        amountPledged: order.amountPledged,
        lang,
      }).catch((err) => log(`Email sending failed: ${err}`));

      res.json(order);
    } catch (err) {
      log(`Error creating order: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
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
    try {
      const prods = await storage.getProducts();
      res.json(prods);
    } catch (err) {
      log(`Error fetching admin products: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.get("/api/admin/orders", async (req, res) => {
    const password = req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    try {
      const allOrders = await storage.getOrders();
      res.json(allOrders);
    } catch (err) {
      log(`Error fetching admin orders: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.post("/api/admin/products", authMiddleware, async (req, res) => {
    try {
      const { password, ...productData } = req.body;
      const parsed = insertProductSchema.safeParse(productData);
      if (!parsed.success) {
        return res.status(400).json({ message: "Ungültige Produktdaten" });
      }
      const product = await storage.createProduct(parsed.data);
      res.json(product);
    } catch (err) {
      log(`Error creating product: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.patch("/api/admin/products/:id", authMiddleware, async (req, res) => {
    try {
      const { password, ...productData } = req.body;
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
      const product = await storage.updateProduct(id, productData);
      if (!product) {
        return res.status(404).json({ message: "Produkt nicht gefunden" });
      }
      res.json(product);
    } catch (err) {
      log(`Error updating product: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.delete("/api/admin/products/:id", async (req, res) => {
    const password = req.body?.password || req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
      const deleted = await storage.deleteProduct(id);
      if (!deleted) {
        return res.status(404).json({ message: "Produkt nicht gefunden" });
      }
      res.json({ success: true });
    } catch (err) {
      log(`Error deleting product: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.post("/api/admin/products/:id/reset", authMiddleware, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
      const product = await storage.resetProductStock(id);
      if (!product) {
        return res.status(404).json({ message: "Produkt nicht gefunden" });
      }
      res.json(product);
    } catch (err) {
      log(`Error resetting stock: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.patch("/api/admin/orders/:id", async (req, res) => {
    const password = req.body?.password || req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
      const { isPublic } = req.body;
      const update: { isPublic?: boolean } = {};
      if (typeof isPublic === "boolean") update.isPublic = isPublic;
      if (Object.keys(update).length === 0) {
        return res.status(400).json({ message: "isPublic muss gesetzt sein" });
      }
      const order = await storage.updateOrder(id, update);
      if (!order) {
        return res.status(404).json({ message: "Bestellung nicht gefunden" });
      }
      res.json(order);
    } catch (err) {
      log(`Error updating order: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  app.delete("/api/admin/orders/:id", async (req, res) => {
    const password = req.body?.password || req.headers["x-admin-password"];
    if (password !== ADMIN_PASSWORD) {
      return res.status(401).json({ message: "Nicht autorisiert" });
    }
    try {
      const id = parseInt(req.params.id);
      if (isNaN(id)) return res.status(400).json({ message: "Ungültige ID" });
      const order = await storage.deleteOrder(id);
      if (!order) {
        return res.status(404).json({ message: "Bestellung nicht gefunden" });
      }
      res.json({ success: true });
    } catch (err) {
      log(`Error deleting order: ${err}`);
      res.status(500).json({ message: "Interner Fehler" });
    }
  });

  return httpServer;
}
