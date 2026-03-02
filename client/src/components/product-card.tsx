import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Gift, Infinity, User } from "lucide-react";

interface ProductCardProps {
  product: Product;
  onSupport: (product: Product, amount?: number) => void;
}

export function ProductCard({ product, onSupport }: ProductCardProps) {
  const [customAmount, setCustomAmount] = useState("");
  const [amountError, setAmountError] = useState("");

  const { data: supporters } = useQuery<string[]>({
    queryKey: ["/api/products", product.id, "supporters"],
    queryFn: async () => {
      const res = await fetch(`/api/products/${product.id}/supporters`);
      if (!res.ok) return [];
      return res.json();
    },
  });

  const isFreeContribution = product.price === null;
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

  const stockPercentage = product.isLimited
    ? (product.currentStock / product.maxStock) * 100
    : 100;

  const progressBarClass = () => {
    if (stockPercentage > 50) return "bg-primary/30";
    if (stockPercentage > 20) return "bg-primary/60";
    return "bg-primary";
  };

  return (
    <Card
      className={`flex flex-col transition-all duration-200 ${
        isSoldOut
          ? "opacity-50 grayscale-[30%]"
          : "hover:border-primary/20 hover:shadow-md"
      }`}
      data-testid={`card-product-${product.id}`}
    >
      <CardContent className="flex flex-col flex-1 p-6 gap-3">
        <div className="flex items-start justify-between gap-2 flex-wrap">
          <h3
            className="font-serif text-lg font-bold leading-snug flex-1"
            data-testid={`text-title-${product.id}`}
          >
            {product.title}
          </h3>
          <span
            className="font-serif text-lg font-bold text-primary whitespace-nowrap"
            data-testid={`text-price-${product.id}`}
          >
            {formatPrice()}
          </span>
        </div>

        {product.description && (
          <p
            className="text-sm text-muted-foreground leading-relaxed"
            data-testid={`text-desc-${product.id}`}
          >
            {product.description}
          </p>
        )}

        <div className="mt-auto pt-4 flex flex-col gap-3">
          {product.isLimited &&
            (isSoldOut ? (
              <Badge
                variant="destructive"
                className="text-xs"
                data-testid={`badge-stock-${product.id}`}
              >
                Ausverkauft
              </Badge>
            ) : (
              <div
                className="flex items-center gap-2"
                data-testid={`progress-stock-${product.id}`}
              >
                <div className="flex-1 bg-muted rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${progressBarClass()}`}
                    style={{ width: `${stockPercentage}%` }}
                  />
                </div>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {product.currentStock}/{product.maxStock}
                </span>
              </div>
            ))}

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

          {supporters && supporters.length > 0 && (
            <div
              className="flex flex-wrap gap-1.5 items-center"
              data-testid={`supporters-${product.id}`}
            >
              <span className="text-xs text-muted-foreground font-medium" data-testid={`label-supporters-${product.id}`}>
                Unterstützer:
              </span>
              {supporters.map((name, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 text-xs bg-muted text-muted-foreground rounded-full px-2.5 py-0.5"
                >
                  <User className="w-3 h-3" />
                  {name}
                </span>
              ))}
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
                  disabled={isSoldOut}
                  data-testid={`input-amount-${product.id}`}
                />
                <Button
                  onClick={handleFreeContribution}
                  disabled={isSoldOut}
                  data-testid={`button-support-${product.id}`}
                >
                  <Gift className="w-4 h-4 mr-1" />
                  {isSoldOut ? "Ausverkauft" : "Spenden"}
                </Button>
              </div>
              {amountError && (
                <p
                  className="text-xs text-destructive"
                  data-testid={`text-error-${product.id}`}
                >
                  {amountError}
                </p>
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
