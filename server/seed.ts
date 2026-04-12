import { db } from "./db";
import { products } from "@shared/schema";
import { log } from "./index";
import { isNull, eq } from "drizzle-orm";

const seedProducts = [
  {
    title: "Freier Beitrag",
    titleFr: "Contribution libre",
    price: null,
    description: null,
    descriptionFr: null,
    maxStock: 9999,
    currentStock: 9999,
    isLimited: false,
  },
  {
    title: "CAus Übernachtung im HoZo am CF",
    titleFr: "Nuit CAus au HoZo pendant le CF",
    price: 150,
    description: null,
    descriptionFr: null,
    maxStock: 7,
    currentStock: 7,
    isLimited: true,
  },
  {
    title: "CAus Cuvée Support",
    titleFr: "CAus Cuvée Support",
    price: 500,
    description: "Inkl. Degustation mit CAus und Flaschen zum Mitnehmen",
    descriptionFr: "Incl. dégustation avec le CAus et bouteilles à emporter",
    maxStock: 4,
    currentStock: 4,
    isLimited: true,
  },
  {
    title: "Sponsoring für ein Prix Garantie Bier für die Antifa am CF",
    titleFr: "Sponsoring d'une bière Prix Garantie pour l'Antifa au CF",
    price: 150,
    description: "Inkl. Polizeischutz",
    descriptionFr: "Incl. protection policière",
    maxStock: 2,
    currentStock: 2,
    isLimited: true,
  },
  {
    title: "Eine Runde für die Polizei am CF",
    titleFr: "Une tournée pour la police au CF",
    price: 150,
    description: null,
    descriptionFr: null,
    maxStock: 1,
    currentStock: 1,
    isLimited: true,
  },
  {
    title: "Persönlicher Fuxe am CF",
    titleFr: "Fuxe personnel au CF",
    price: 0,
    description: null,
    descriptionFr: null,
    maxStock: 1,
    currentStock: 1,
    isLimited: true,
  },
  {
    title: "Foie Gras mit Champagne beim Besuch der Sektion Paris",
    titleFr: "Foie Gras avec Champagne lors de la visite de la section Paris",
    price: 350,
    description: null,
    descriptionFr: null,
    maxStock: 1,
    currentStock: 1,
    isLimited: true,
  },
  {
    title: "Spanferkel am GFA",
    titleFr: "Cochon de lait au GFA",
    price: 400,
    description: null,
    descriptionFr: null,
    maxStock: 1,
    currentStock: 1,
    isLimited: true,
  },
];

const frTitlesByDe: Record<string, { titleFr: string; descriptionFr: string | null }> = {
  "Freier Beitrag": { titleFr: "Contribution libre", descriptionFr: null },
  "CAus Übernachtung im HoZo am CF": { titleFr: "Nuit CAus au HoZo pendant le CF", descriptionFr: null },
  "CAus Cuvée Support": { titleFr: "CAus Cuvée Support", descriptionFr: "Incl. dégustation avec le CAus et bouteilles à emporter" },
  "Sponsoring für ein Prix Garantie Bier für die Antifa am CF": { titleFr: "Sponsoring d'une bière Prix Garantie pour l'Antifa au CF", descriptionFr: "Incl. protection policière" },
  "Eine Runde für die Polizei am CF": { titleFr: "Une tournée pour la police au CF", descriptionFr: null },
  "Persönlicher Fuxe am CF": { titleFr: "Fuxe personnel au CF", descriptionFr: null },
  "Foie Gras mit Champagne beim Besuch der Sektion Paris": { titleFr: "Foie Gras avec Champagne lors de la visite de la section Paris", descriptionFr: null },
  "Spanferkel am GFA": { titleFr: "Cochon de lait au GFA", descriptionFr: null },
};

export async function seedDatabase() {
  const existing = await db.select().from(products);

  if (existing.length === 0) {
    await db.insert(products).values(seedProducts);
    log("Database seeded with initial products");
    return;
  }

  log("Database already seeded, skipping");

  for (const row of existing) {
    if (row.titleFr === null && frTitlesByDe[row.title]) {
      const { titleFr, descriptionFr } = frTitlesByDe[row.title];
      await db
        .update(products)
        .set({ titleFr, descriptionFr })
        .where(eq(products.id, row.id));
    }
  }
}
