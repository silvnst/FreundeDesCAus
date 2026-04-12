import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Gift, Infinity, User, Trophy } from "lucide-react";
import { useLanguage } from "@/lib/language";

interface ProductCardProps {
  product: Product;
  onSupport: (product: Product, amount?: number) => void;
}

export function ProductCard({ product, onSupport }: ProductCardProps) {
  const { t } = useLanguage();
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

  const { data: leaderboard } = useQuery<{ vulgo: string | null; amountPledged: number }[]>({
    queryKey: ["/api/products", product.id, "leaderboard"],
    queryFn: async () => {
      const res = await fetch(`/api/products/${product.id}/leaderboard`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: product.price === null,
  });

  const isFreeContribution = product.price === null;
  const isSoldOut = product.isLimited && product.currentStock <= 0;
  const isFree = product.price === 0;

  const handleFreeContribution = () => {
    const amount = parseInt(customAmount);
    if (isNaN(amount) || amount < 100) {
      setAmountError(t("minAmount"));
      return;
    }
    setAmountError("");
    onSupport(product, amount);
  };

  const formatPrice = () => {
    if (isFreeContribution) return t("freeContribLabel");
    if (isFree) return t("free");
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
                {t("soldOut")}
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
                  {t("unlimited")}
                </span>
              </Badge>
            </div>
          )}

          {supporters && supporters.length > 0 && (
            <div
              className="flex flex-wrap gap-1.5 items-center"
              data-testid={`supporters-${product.id}`}
            >
              <span
                className="text-xs text-muted-foreground font-medium"
                data-testid={`label-supporters-${product.id}`}
              >
                {t("supportersLabel")}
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

          {isFreeContribution && leaderboard && leaderboard.length > 0 && (
            <div
              className="rounded-md bg-muted/50 border border-border/50 p-3"
              data-testid={`leaderboard-${product.id}`}
            >
              <div className="flex items-center gap-1.5 mb-2">
                <Trophy className="w-3.5 h-3.5 text-primary" />
                <span className="text-xs font-semibold text-foreground">
                  {t("leaderboardTitle")}
                </span>
              </div>
              <ol className="space-y-1">
                {leaderboard.map((entry, i) => (
                  <li
                    key={i}
                    className="flex items-center justify-between text-xs text-muted-foreground"
                    data-testid={`leaderboard-entry-${product.id}-${i}`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="font-mono w-4 text-right text-foreground/50">
                        {i + 1}.
                      </span>
                      <span className={entry.vulgo ? "font-medium text-foreground" : "italic"}>
                        {entry.vulgo ?? t("anonymous")}
                      </span>
                    </span>
                    <span className="font-medium text-foreground tabular-nums">
                      {entry.amountPledged} CHF
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {isFreeContribution ? (
            <div className="flex flex-col gap-2">
              <div className="flex gap-2">
                <Input
                  type="number"
                  placeholder={t("amountPlaceholder")}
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
                  {isSoldOut ? t("soldOut") : t("donate")}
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
              {isSoldOut ? t("soldOut") : t("support")}
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
