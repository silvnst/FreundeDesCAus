import { useState } from "react";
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
import { CheckCircle, Loader2, Heart, ArrowLeft } from "lucide-react";

const checkoutSchema = z.object({
  firstName: z.string().min(1, "Vorname ist erforderlich"),
  lastName: z.string().min(1, "Nachname ist erforderlich"),
  userEmail: z.string().email("Ungültige E-Mail-Adresse"),
  userPhone: z.string().min(1, "Telefonnummer ist erforderlich"),
  vulgo: z.string().optional(),
  comment: z.string().optional(),
  isPublic: z.boolean().default(false),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

interface CheckoutDialogProps {
  open: boolean;
  onOpenChange: () => void;
  product: Product;
  customAmount?: number;
}

export function CheckoutDialog({ open, onOpenChange, product, customAmount }: CheckoutDialogProps) {
  const { toast } = useToast();
  const [showSuccess, setShowSuccess] = useState(false);
  const isFreeContribution = product.price === null;
  // For variable-price products the card always passes customAmount; fixed-price uses product.price
  const amount = isFreeContribution ? (customAmount ?? 0) : (product.price ?? 0);
  const displayAmount = isFreeContribution
    ? (customAmount !== undefined ? `${customAmount} CHF` : "ab 100 CHF")
    : (product.price === 0 ? "Gratis" : `${product.price} CHF`);

  const form = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      userEmail: "",
      userPhone: "",
      vulgo: "",
      comment: "",
      isPublic: false,
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: CheckoutForm) => {
      const res = await apiRequest("POST", "/api/orders", {
        productId: product.id,
        firstName: data.firstName,
        lastName: data.lastName,
        userEmail: data.userEmail,
        userPhone: data.userPhone,
        vulgo: data.vulgo || null,
        comment: data.comment || null,
        amountPledged: amount,
        isPublic: data.isPublic,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products", product.id, "supporters"] });
      form.reset();
      setShowSuccess(true);
    },
    onError: (error: Error) => {
      toast({
        title: "Fehler",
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
              <h2 className="font-serif text-2xl font-bold" data-testid="text-thankyou-title">
                Herzlichen Dank, Farbenbruder!
              </h2>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto" data-testid="text-thankyou-body">
                Deine Unterstützung wurde registriert. Wir freuen uns, dich als Freund des CAus begrüssen zu dürfen. Du erhältst in Kürze weitere Informationen.
              </p>
            </div>
            <Button onClick={handleClose} className="mt-2" data-testid="button-back-to-overview">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Zurück zur Übersicht
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-serif text-xl" data-testid="text-checkout-title">
                Unterstützung bestätigen
              </DialogTitle>
              <DialogDescription data-testid="text-checkout-desc">
                Fülle das Formular aus, um deine Unterstützung verbindlich zuzusagen.
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-md bg-muted p-4 mb-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="font-medium text-sm" data-testid="text-checkout-product">{product.title}</span>
                <span className="font-serif font-bold text-primary" data-testid="text-checkout-amount">{displayAmount}</span>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vorname</FormLabel>
                        <FormControl>
                          <Input placeholder="Max" {...field} data-testid="input-first-name" />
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
                        <FormLabel>Nachname</FormLabel>
                        <FormControl>
                          <Input placeholder="Muster" {...field} data-testid="input-last-name" />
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
                      <FormLabel>Vulgo (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Dein Vulgo" {...field} data-testid="input-vulgo" />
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
                      <FormLabel>E-Mail</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="max@beispiel.ch" {...field} data-testid="input-email" />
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
                      <FormLabel>Telefon</FormLabel>
                      <FormControl>
                        <Input type="tel" placeholder="+41 79 123 45 67" {...field} data-testid="input-phone" />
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
                      <FormLabel>Kommentar (optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Deine Nachricht..."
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
                  name="isPublic"
                  render={({ field }) => (
                    <FormItem className="flex items-start gap-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-is-public"
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-normal leading-snug cursor-pointer">
                        Öffentlich als Unterstützer anzeigen (dein Vulgo wird auf der Produktkarte sichtbar)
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
                      Wird gesendet...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Verbindlich zusagen
                    </span>
                  )}
                </Button>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
