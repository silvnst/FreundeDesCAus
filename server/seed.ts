import { db } from "./db";
import { products } from "@shared/schema";
import { log } from "./index";

const seedProducts = [
  {
    title: "Freier Beitrag",
    price: null,
    description: null,
    maxStock: 9999,
    currentStock: 9999,
    isLimited: false,
  },
  {
    title: "CAus Übernachtung im HoZo am CF",
    price: 150,
    description: null,
    maxStock: 7,
    currentStock: 7,
    isLimited: true,
  },
  {
    title: "CAus Cuvée Support",
    price: 500,
    description: "Inkl. Degustation mit CAus und Flaschen zum Mitnehmen",
    maxStock: 4,
    currentStock: 4,
    isLimited: true,
  },
  {
    title: "Sponsoring für ein Prix Garantie Bier für die Antifa am CF",
    price: 150,
    description: "Inkl. Polizeischutz",
    maxStock: 2,
    currentStock: 2,
    isLimited: true,
  },
  {
    title: "Eine Runde für die Polizei am CF",
    price: 150,
    description: null,
    maxStock: 1,
    currentStock: 1,
    isLimited: true,
  },
  {
    title: "Persönlicher Fuxe am CF",
    price: 0,
    description: null,
    maxStock: 1,
    currentStock: 1,
    isLimited: true,
  },
  {
    title: "Foie Gras mit Champagne beim Besuch der Sektion Paris",
    price: 350,
    description: null,
    maxStock: 1,
    currentStock: 1,
    isLimited: true,
  },
  {
    title: "Spanferkel am GFA",
    price: 400,
    description: null,
    maxStock: 1,
    currentStock: 1,
    isLimited: true,
  },
];

export async function seedDatabase() {
  const existing = await db.select().from(products);
  if (existing.length > 0) {
    log("Database already seeded, skipping");
    return;
  }

  await db.insert(products).values(seedProducts);
  log("Database seeded with initial products");
}
