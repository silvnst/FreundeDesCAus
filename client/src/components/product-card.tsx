import { useState } from "react";
import type { Product } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ShoppingBag, Gift, Infinity } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onSupport: (product: Product, amount?: number) => void;
}

export function ProductCard({ product, onSupport }: ProductCardProps) {
  const [customAmount, setCustomAmount] = useState("");
  const [amountError, setAmountError] = useState("");

  const isFreeContribution = !product.isLimited && product.price === null;
  const isSoldOut = product.isLimited && product.currentStock <= 0;
  const isFree = product.price === 0;

  const handleFreeContribution = () => {
    const amount = parseInt(customAmount);
    if (isNaN(amount) || amount < 100) {
      setAmountError("Mindestbetrag: 100 CHF");
      return;
    }
    setAmountError("");
    onSupport(product, amount);
  };

  const formatPrice = () => {
    if (isFreeContribution) return "ab 100 CHF";
    if (isFree) return "Gratis";
    return `${product.price} CHF`;
  };

  const stockLabel = () => {
    if (!product.isLimited) return null;
    if (isSoldOut) return "Ausverkauft";
    return `${product.currentStock}/${product.maxStock} verfügbar`;
  };

  const stockBadgeVariant = () => {
    if (isSoldOut) return "destructive" as const;
    if (product.currentStock <= 1) return "secondary" as const;
    return "secondary" as const;
  };

  return (
    <Card
      className={`flex flex-col transition-opacity ${isSoldOut ? "opacity-60" : ""}`}
      data-testid={`card-product-${product.id}`}
    >
      <CardContent className="flex flex-col flex-1 p-5 gap-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h3 className="font-serif text-lg font-bold leading-snug flex-1" data-testid={`text-title-${product.id}`}>
            {product.title}
          </h3>
          <span className="font-serif text-lg font-bold text-primary whitespace-nowrap" data-testid={`text-price-${product.id}`}>
            {formatPrice()}
          </span>
        </div>

        {product.description && (
          <p className="text-sm text-muted-foreground leading-relaxed" data-testid={`text-desc-${product.id}`}>
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-3 flex flex-col gap-3">
          {product.isLimited && (
            <div className="flex items-center gap-2">
              <Badge variant={stockBadgeVariant()} className="text-xs" data-testid={`badge-stock-${product.id}`}>
                {isSoldOut ? (
                  stockLabel()
                ) : (
                  <span className="flex items-center gap-1">
                    <ShoppingBag className="w-3 h-3" />
                    {stockLabel()}
                  </span>
                )}
              </Badge>
            </div>
          )}

          {!product.isLimited && (
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                <span className="flex items-center gap-1">
                  <Infinity className="w-3 h-3" />
                  Unbegrenzt
                </span>
              </Badge>
            </div>
          )}

          {isFreeContribution ? (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder="Betrag in CHF"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    setAmountError("");
                  }}
                  min={100}
                  data-testid={`input-amount-${product.id}`}
                />
                <Button
                  onClick={handleFreeContribution}
                  data-testid={`button-support-${product.id}`}
                >
                  <Gift className="w-4 h-4 mr-1" />
                  Spenden
                </Button>
              </div>
              {amountError && (
                <p className="text-xs text-destructive" data-testid={`text-error-${product.id}`}>{amountError}</p>
              )}
            </div>
          ) : (
            <Button
              onClick={() => onSupport(product)}
              disabled={isSoldOut}
              className="w-full"
              data-testid={`button-support-${product.id}`}
            >
              {isSoldOut ? "Ausverkauft" : "Unterstützen"}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
