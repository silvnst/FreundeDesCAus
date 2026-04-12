import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { Product } from "@shared/schema";
import { ProductCard } from "@/components/product-card";
import { CheckoutDialog } from "@/components/checkout-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Gift, Star, Users, ExternalLink, Mail, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { useLanguage } from "@/lib/language";

export default function Home() {
  const { lang, setLang, t } = useLanguage();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<{
    totalOrders: number;
    totalPledged: number;
  }>({
    queryKey: ["/api/stats"],
  });

  const handleSupport = (product: Product) => {
    setSelectedProduct(product);
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedProduct(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <img
              src="/CAus%20Logo%20PNG.png"
              alt="CAus Logo"
              className="h-10 w-auto"
              data-testid="img-logo"
            />
            <h1
              className="font-serif text-xl font-bold tracking-tight"
              data-testid="text-site-title"
            >
              {t("siteTitle")}
            </h1>
          </div>
          <div
            className="flex items-center rounded-full border overflow-hidden text-sm"
            data-testid="toggle-language"
          >
            <button
              onClick={() => setLang("de")}
              className={`px-3 py-1 transition-colors ${
                lang === "de"
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted text-muted-foreground"
              }`}
              data-testid="button-lang-de"
            >
              DE
            </button>
            <button
              onClick={() => setLang("fr")}
              className={`px-3 py-1 transition-colors ${
                lang === "fr"
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-muted text-muted-foreground"
              }`}
              data-testid="button-lang-fr"
            >
              FR
            </button>
          </div>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="max-w-2xl mx-auto text-center mb-10">
          <h2
            className="font-serif text-3xl md:text-4xl font-bold mb-4 tracking-tight"
            data-testid="text-hero-title"
          >
            {t("heroTitle")}
          </h2>
          <p
            className="text-muted-foreground text-base leading-relaxed"
            data-testid="text-hero-description"
          >
            {t("heroDesc")}
          </p>

          <div
            className="flex items-center justify-center gap-6 flex-wrap mt-7"
            data-testid="section-stats"
          >
            {statsLoading ? (
              <Skeleton className="h-5 w-44" />
            ) : stats ? (
              <>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    <strong
                      className="font-bold text-foreground"
                      data-testid="text-stats-supporters"
                    >
                      {stats.totalOrders}
                    </strong>{" "}
                    <span className="text-muted-foreground">
                      {t("statsSupporters")}
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <TrendingUp className="w-4 h-4 text-primary shrink-0" />
                  <span>
                    <strong
                      className="font-bold text-foreground"
                      data-testid="text-stats-pledged"
                    >
                      {stats.totalPledged.toLocaleString("de-CH")}
                    </strong>{" "}
                    <span className="text-muted-foreground">
                      {t("statsPledged")}
                    </span>
                  </span>
                </div>
              </>
            ) : null}
          </div>
        </div>

        <div
          className="rounded-lg bg-primary/5 border border-primary/10 p-8 md:p-10 mb-12"
          data-testid="section-freunde"
        >
          <h3
            className="font-serif text-2xl font-bold mb-2 text-center"
            data-testid="text-freunde-title"
          >
            {t("benefitsTitle")}
          </h3>
          <p className="text-muted-foreground text-center mb-7 max-w-xl mx-auto text-sm">
            {t("benefitsSubtitle")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto mb-2">
            <div className="rounded-lg border bg-background p-5 flex gap-4 items-start shadow-sm">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Gift className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-1">
                  {t("benefitHeading1")}
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t("benefit1")}
                </p>
              </div>
            </div>
            <div className="rounded-lg border bg-background p-5 flex gap-4 items-start shadow-sm">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Star className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-sm mb-1">
                  {t("benefitHeading2")}
                </h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {t("benefit2")}
                </p>
              </div>
            </div>
          </div>
        </div>

        <h3
          className="font-serif text-2xl font-bold mb-6 text-center"
          data-testid="text-products-title"
        >
          {t("productsTitle")}
        </h3>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-md" />
            ))}
          </div>
        ) : (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
            data-testid="grid-products"
          >
            {[...(products ?? [])]
              .sort((a, b) => {
                const aFree = a.price === null;
                const bFree = b.price === null;
                const aSoldOut = a.isLimited && a.currentStock === 0;
                const bSoldOut = b.isLimited && b.currentStock === 0;
                if (aFree !== bFree) return aFree ? -1 : 1;
                if (aSoldOut !== bSoldOut) return aSoldOut ? 1 : -1;
                return (a.price ?? 0) - (b.price ?? 0);
              })
              .map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSupport={handleSupport}
                />
              ))}
          </div>
        )}

        <div className="mt-10 max-w-2xl mx-auto" data-testid="section-video">
          <h3 className="font-serif text-2xl font-bold mb-6 text-center">
            {t("causIntroBtn")}
          </h3>
          <div className="aspect-video rounded-xl overflow-hidden shadow-lg border border-border/30">
            <iframe
              src="https://www.youtube.com/embed/UvAum-MQOgo"
              title={t("causIntroBtn")}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              loading="lazy"
              className="w-full h-full"
              data-testid="iframe-caus-video"
            />
          </div>
          <div className="flex justify-center mt-5">
            <a
              href="https://daraschine.github.io/CAus_26_27/"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-caus-website"
            >
              <Button
                variant="outline"
                className="gap-2"
                data-testid="button-caus-website"
              >
                <ExternalLink className="w-4 h-4" />
                {t("causWebsiteLink")}
              </Button>
            </a>
          </div>
        </div>

        <div
          className="mt-12 max-w-2xl mx-auto text-center rounded-lg border border-border/60 bg-muted/30 p-8"
          data-testid="section-sponsor-cta"
        >
          <p
            className="text-sm text-muted-foreground leading-relaxed mb-5"
            data-testid="text-sponsor-cta"
          >
            {t("sponsorCta")}
          </p>
          <a
            href="mailto:silvan.stoeckli2@gmail.com"
            data-testid="link-sponsor-email"
          >
            <Button
              variant="outline"
              className="rounded-full gap-2"
              data-testid="button-sponsor-cta"
            >
              <Mail className="w-4 h-4" />
              {t("sponsorCtaBtn")}
            </Button>
          </a>
        </div>
      </section>

      <footer className="border-t py-8 mt-12">
        <div className="max-w-6xl mx-auto px-4 text-center space-y-2">
          <p className="text-sm text-muted-foreground">{t("footerText")}</p>
          <Link
            href="/admin"
            className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors"
            data-testid="link-admin"
          >
            Admin
          </Link>
        </div>
      </footer>

      {selectedProduct && (
        <CheckoutDialog
          open={dialogOpen}
          onOpenChange={handleDialogClose}
          product={selectedProduct}
        />
      )}
    </div>
  );
}
