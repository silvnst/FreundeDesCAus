import { useMemo, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Product } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { CheckCircle, Loader2, Heart, ArrowLeft, Lock } from "lucide-react";
import { useLanguage, type TranslationKey } from "@/lib/language";

type CheckoutForm = {
  firstName: string;
  lastName: string;
  userPhone: string;
  userEmail: string;
  vulgo: string;
  comment: string;
  isAnonymous: boolean;
  amount?: number;
};

interface CheckoutDialogProps {
  open: boolean;
  onOpenChange: () => void;
  product: Product;
}

export function CheckoutDialog({
  open,
  onOpenChange,
  product,
}: CheckoutDialogProps) {
  const { t, lang } = useLanguage();
  const { toast } = useToast();
  const [showSuccess, setShowSuccess] = useState(false);

  const isFreeContribution = product.price === null;
  const isFree = product.price === 0;
  const displayTitle = lang === "fr" && product.titleFr ? product.titleFr : product.title;

  const checkoutSchema = useMemo(
    () =>
      z.object({
        firstName: z.string().min(1, t("validFirstName")),
        lastName: z.string().min(1, t("validLastName")),
        userPhone: z.string().min(1, t("validPhone")),
        userEmail: z
          .string()
          .email(t("validEmail"))
          .optional()
          .or(z.literal("")),
        vulgo: z.string().optional(),
        comment: z.string().optional(),
        isAnonymous: z.boolean().default(false),
        amount: isFreeContribution
          ? z.coerce.number({ invalid_type_error: t("minAmount") }).min(50, t("minAmount"))
          : z.coerce.number().optional(),
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, isFreeContribution]
  );

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      userPhone: "",
      userEmail: "",
      vulgo: "",
      comment: "",
      isAnonymous: false,
      amount: undefined,
    },
  });

  const watchAmount = isFreeContribution ? form.watch("amount") : undefined;

  const displayAmount = isFreeContribution
    ? watchAmount ? `${watchAmount} CHF` : "—"
    : isFree
    ? t("free")
    : `${product.price} CHF`;

  const mutation = useMutation({
    mutationFn: async (data: CheckoutForm) => {
      const amountPledged = isFreeContribution
        ? (data.amount ?? 0)
        : (product.price ?? 0);
      const res = await apiRequest("POST", "/api/orders", {
        productId: product.id,
        firstName: data.firstName,
        lastName: data.lastName,
        userEmail: data.userEmail || "",
        userPhone: data.userPhone,
        vulgo: data.vulgo || null,
        comment: data.comment || null,
        amountPledged,
        isPublic: !data.isAnonymous,
        lang,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({
        queryKey: ["/api/products", product.id, "supporters"],
      });
      queryClient.invalidateQueries({
        queryKey: ["/api/products", product.id, "leaderboard"],
      });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      form.reset();
      setShowSuccess(true);
    },
    onError: (error: Error) => {
      toast({
        title: t("errorGeneric"),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleClose = () => {
    setShowSuccess(false);
    onOpenChange();
  };

  const onSubmit = (data: CheckoutForm) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={() => handleClose()}>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        {showSuccess ? (
          <div className="flex flex-col items-center text-center py-6 gap-5">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
              <Heart className="w-8 h-8 text-primary" />
            </div>
            <div className="space-y-2">
              <h2
                className="font-serif text-2xl font-bold"
                data-testid="text-thankyou-title"
              >
                {t("thankYouTitle")}
              </h2>
              <p
                className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto"
                data-testid="text-thankyou-body"
              >
                {t("thankYouBody")}
              </p>
            </div>
            <Button
              onClick={handleClose}
              className="mt-2"
              data-testid="button-back-to-overview"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              {t("backToOverview")}
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle
                className="font-serif text-xl"
                data-testid="text-checkout-title"
              >
                {t("checkoutTitle")}
              </DialogTitle>
              <DialogDescription data-testid="text-checkout-desc">
                {t("checkoutDesc")}
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-md border border-primary/15 bg-primary/5 p-4 mb-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span
                  className="font-medium text-sm"
                  data-testid="text-checkout-product"
                >
                  {displayTitle}
                </span>
                <span
                  className="font-serif font-bold text-primary text-base"
                  data-testid="text-checkout-amount"
                >
                  {displayAmount}
                </span>
              </div>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                {isFreeContribution && (
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("amountLabel")}</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Input
                              type="number"
                              min={50}
                              placeholder="50"
                              {...field}
                              value={field.value ?? ""}
                              onChange={(e) =>
                                field.onChange(
                                  e.target.value === ""
                                    ? undefined
                                    : Number(e.target.value)
                                )
                              }
                              className="pr-14"
                              data-testid="input-amount"
                            />
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none select-none">
                              CHF
                            </span>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("firstName")}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t("placeholderFirstName")}
                            {...field}
                            data-testid="input-first-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("lastName")}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t("placeholderLastName")}
                            {...field}
                            data-testid="input-last-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="vulgo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("vulgo")}</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={t("placeholderVulgo")}
                          {...field}
                          data-testid="input-vulgo"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="userPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("phone")}</FormLabel>
                      <FormControl>
                        <Input
                          type="tel"
                          placeholder={t("placeholderPhone")}
                          {...field}
                          data-testid="input-phone"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="userEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("email")}</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder={t("placeholderEmail")}
                          {...field}
                          data-testid="input-email"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="comment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("comment")}</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t("placeholderComment")}
                          className="resize-none"
                          {...field}
                          data-testid="input-comment"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="isAnonymous"
                  render={({ field }) => (
                    <FormItem className="flex items-start gap-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-anonymous"
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal leading-snug cursor-pointer">
                        {t("stayAnonymous")}
                      </FormLabel>
                    </FormItem>
                  )}
                />

                <Button
                  type="submit"
                  className="w-full"
                  disabled={mutation.isPending}
                  data-testid="button-submit-order"
                >
                  {mutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t("sending")}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      {t("submit")}
                    </span>
                  )}
                </Button>

                <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground text-center">
                  <Lock className="w-3 h-3 shrink-0" />
                  {t("privacyNote")}
                </p>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
