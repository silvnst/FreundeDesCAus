import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { Product } from "@shared/schema";
import { ProductCard } from "@/components/product-card";
import { CheckoutDialog } from "@/components/checkout-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart } from "lucide-react";

export default function Home() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [customAmount, setCustomAmount] = useState<number | undefined>(undefined);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const handleSupport = (product: Product, amount?: number) => {
    setSelectedProduct(product);
    setCustomAmount(amount);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedProduct(null);
    setCustomAmount(undefined);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            <h1 className="font-serif text-xl font-bold tracking-tight" data-testid="text-site-title">
              Donatoren des CAus
            </h1>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4 tracking-tight" data-testid="text-hero-title">
            Unterstütze den CAus
          </h2>
          <p className="text-muted-foreground text-base leading-relaxed" data-testid="text-hero-description">
            Wähle eine der untenstehenden Optionen, um den CAus zu unterstützen.
            Jeder Beitrag hilft uns, unsere Aktivitäten und Veranstaltungen zu finanzieren.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-md" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="grid-products">
            {products?.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSupport={handleSupport}
              />
            ))}
          </div>
        )}
      </section>

      <footer className="border-t py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-sm text-muted-foreground">
            CAus &mdash; Vielen Dank für Ihre Unterstützung.
          </p>
        </div>
      </footer>

      {selectedProduct && (
        <CheckoutDialog
          open={dialogOpen}
          onOpenChange={handleDialogClose}
          product={selectedProduct}
          customAmount={customAmount}
        />
      )}
    </div>
  );
}
