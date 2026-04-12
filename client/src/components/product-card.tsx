import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { User, Trophy } from "lucide-react";
import { useLanguage } from "@/lib/language";

interface ProductCardProps {
  product: Product;
  onSupport: (product: Product) => void;
}

export function ProductCard({ product, onSupport }: ProductCardProps) {
  const { t, lang } = useLanguage();
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);

  const displayTitle =
    lang === "fr" && product.titleFr ? product.titleFr : product.title;
  const displayDescription =
    lang === "fr" && product.descriptionFr
      ? product.descriptionFr
      : product.description;

  const { data: supporters } = useQuery<string[]>({
    queryKey: ["/api/products", product.id, "supporters"],
    queryFn: async () => {
      const res = await fetch(`/api/products/${product.id}/supporters`);
      if (!res.ok) return [];
      return res.json();
    },
    enabled: product.price !== null,
  });

  const { data: leaderboard } = useQuery<
    { vulgo: string | null; amountPledged: number | null }[]
  >({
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

  const formatPrice = () => {
    if (isFreeContribution) return t("freeContribLabel");
    if (isFree) return t("free");
    if (!product.isAmountPublic) return t("priceUndisclosed");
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

  const isLowStock = product.isLimited && !isSoldOut && stockPercentage < 30;

  const top3 = leaderboard ? leaderboard.slice(0, 3) : [];
  const hasMore = leaderboard && leaderboard.length > 3;

  return (
    <>
      <Card
        className={`flex flex-col transition-all duration-200 shadow-sm ${
          isSoldOut
            ? "opacity-50 grayscale-[30%]"
            : "hover:border-primary/30 hover:shadow-md hover:-translate-y-0.5"
        }`}
        data-testid={`card-product-${product.id}`}
      >
        <CardContent className="flex flex-col flex-1 p-6 gap-3">
          <div className="flex items-start justify-between gap-2 flex-wrap">
            <h3
              className="font-serif text-lg font-bold leading-snug flex-1"
              data-testid={`text-title-${product.id}`}
            >
              {displayTitle}
            </h3>
            <span
              className="font-serif text-lg font-bold text-primary whitespace-nowrap"
              data-testid={`text-price-${product.id}`}
            >
              {formatPrice()}
            </span>
          </div>

          {displayDescription && (
            <p
              className="text-sm text-muted-foreground leading-relaxed"
              data-testid={`text-desc-${product.id}`}
            >
              {displayDescription}
            </p>
          )}

          <div className="mt-auto pt-4 flex flex-col gap-3">
            {product.isLimited &&
              (isSoldOut ? (
                <Badge
                  variant="destructive"
                  className="text-xs self-start rounded-full"
                  data-testid={`badge-stock-${product.id}`}
                >
                  {t("soldOut")}
                </Badge>
              ) : (
                <div className="flex flex-col gap-1.5">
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
                  {isLowStock && (
                    <Badge
                      variant="destructive"
                      className="text-xs self-start"
                      data-testid={`text-urgency-${product.id}`}
                    >
                      {t("urgencyPre")} {product.currentStock}{" "}
                      {t("urgencyPost")}
                    </Badge>
                  )}
                </div>
              ))}

            {!isFreeContribution && supporters && supporters.length > 0 && (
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

            {isFreeContribution && top3.length > 0 && (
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
                  {top3.map((entry, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between text-xs text-muted-foreground"
                      data-testid={`leaderboard-entry-${product.id}-${i}`}
                    >
                      <span className="flex items-center gap-1.5">
                        <span className="font-mono w-4 text-right text-foreground/50">
                          {i + 1}.
                        </span>
                        <span
                          className={
                            entry.vulgo
                              ? "font-medium text-foreground"
                              : "italic"
                          }
                        >
                          {entry.vulgo ?? t("anonymous")}
                        </span>
                      </span>
                      {entry.amountPledged !== null && (
                        <span className="font-medium text-foreground tabular-nums">
                          {entry.amountPledged} CHF
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
                {hasMore && (
                  <button
                    onClick={() => setLeaderboardOpen(true)}
                    className="mt-2 text-xs text-primary hover:underline w-full text-center"
                    data-testid={`button-leaderboard-all-${product.id}`}
                  >
                    {t("leaderboardShowAll")}
                  </button>
                )}
              </div>
            )}

            <Button
              onClick={() => onSupport(product)}
              disabled={isSoldOut}
              className="w-full"
              data-testid={`button-support-${product.id}`}
            >
              {isSoldOut ? t("soldOut") : t("support")}
            </Button>
          </div>
        </CardContent>
      </Card>

      {isFreeContribution && leaderboard && leaderboard.length > 3 && (
        <Dialog open={leaderboardOpen} onOpenChange={setLeaderboardOpen}>
          <DialogContent data-testid={`dialog-leaderboard-${product.id}`}>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 font-serif">
                <Trophy className="w-4 h-4 text-primary" />
                {t("leaderboardTitle")} — {displayTitle}
              </DialogTitle>
            </DialogHeader>
            <ol className="space-y-2 max-h-80 overflow-y-auto">
              {leaderboard.map((entry, i) => (
                <li
                  key={i}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-border/30 last:border-0"
                  data-testid={`dialog-leaderboard-entry-${product.id}-${i}`}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-mono w-5 text-right text-muted-foreground text-xs">
                      {i + 1}.
                    </span>
                    <span
                      className={
                        entry.vulgo
                          ? "font-medium"
                          : "italic text-muted-foreground"
                      }
                    >
                      {entry.vulgo ?? t("anonymous")}
                    </span>
                  </span>
                  {entry.amountPledged !== null && (
                    <span className="font-medium tabular-nums text-primary">
                      {entry.amountPledged} CHF
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
