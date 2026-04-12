import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { Product, Order } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Lock,
  LogOut,
  Package,
  ClipboardList,
  Plus,
  RotateCcw,
  Pencil,
  Heart,
  Loader2,
  ArrowLeft,
  Trash2,
} from "lucide-react";
import { Link } from "wouter";

function AdminLogin({ onLogin }: { onLogin: (pw: string) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest("POST", "/api/admin/login", { password });
      if (res.ok) {
        onLogin(password);
      }
    } catch {
      setError("Falsches Passwort");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardContent className="p-6">
          <div className="flex flex-col items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Lock className="w-6 h-6 text-primary" />
            </div>
            <h1
              className="font-serif text-xl font-bold"
              data-testid="text-admin-login-title"
            >
              Admin Login
            </h1>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="password">Passwort</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin-Passwort"
                data-testid="input-admin-password"
              />
            </div>
            {error && (
              <p className="text-sm text-destructive" data-testid="text-admin-error">
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              data-testid="button-admin-login"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Anmelden"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

function EditProductDialog({
  product,
  open,
  onClose,
  adminPassword,
}: {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  adminPassword: string;
}) {
  const { toast } = useToast();
  const [title, setTitle] = useState(product?.title ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [maxStock, setMaxStock] = useState(product?.maxStock?.toString() ?? "1");
  const [currentStock, setCurrentStock] = useState(
    product?.currentStock?.toString() ?? "1"
  );
  const [isLimited, setIsLimited] = useState(product?.isLimited ?? true);
  const isNew = !product;

  const mutation = useMutation({
    mutationFn: async () => {
      const body = {
        title,
        price: price === "" ? null : parseInt(price),
        description: description || null,
        maxStock: parseInt(maxStock),
        currentStock: parseInt(currentStock),
        isLimited,
      };
      if (isNew) {
        return apiRequest("POST", "/api/admin/products", {
          ...body,
          password: adminPassword,
        });
      }
      return apiRequest("PATCH", `/api/admin/products/${product!.id}`, {
        ...body,
        password: adminPassword,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      toast({ title: isNew ? "Produkt erstellt" : "Produkt aktualisiert" });
      onClose();
    },
    onError: (err: Error) => {
      toast({ title: "Fehler", description: err.message, variant: "destructive" });
    },
  });

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">
            {isNew ? "Neues Produkt" : "Produkt bearbeiten"}
          </DialogTitle>
          <DialogDescription>
            {isNew
              ? "Erstelle ein neues Unterstützungs-Angebot."
              : "Bearbeite die Produktdetails."}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Titel</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="input-edit-title"
            />
          </div>
          <div>
            <Label>Preis (CHF, leer für variabel)</Label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              data-testid="input-edit-price"
            />
          </div>
          <div>
            <Label>Beschreibung</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="resize-none"
              data-testid="input-edit-desc"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Max. Bestand</Label>
              <Input
                type="number"
                value={maxStock}
                onChange={(e) => setMaxStock(e.target.value)}
                data-testid="input-edit-max-stock"
              />
            </div>
            <div>
              <Label>Aktueller Bestand</Label>
              <Input
                type="number"
                value={currentStock}
                onChange={(e) => setCurrentStock(e.target.value)}
                data-testid="input-edit-current-stock"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              checked={isLimited}
              onCheckedChange={(v) => setIsLimited(!!v)}
              id="limited"
              data-testid="checkbox-limited"
            />
            <Label htmlFor="limited" className="cursor-pointer">
              Begrenzt verfügbar
            </Label>
          </div>
          <Button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending}
            className="w-full"
            data-testid="button-save-product"
          >
            {mutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "Speichern"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ConfirmDeleteDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  isPending,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  isPending: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-serif">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={onClose} data-testid="button-cancel-delete">
            Abbrechen
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
            data-testid="button-confirm-delete"
          >
            {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Löschen"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AdminDashboard({
  adminPassword,
  onLogout,
}: {
  adminPassword: string;
  onLogout: () => void;
}) {
  const { toast } = useToast();
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [newProductOpen, setNewProductOpen] = useState(false);
  const [deleteProductId, setDeleteProductId] = useState<number | null>(null);
  const [deleteOrderId, setDeleteOrderId] = useState<number | null>(null);

  const { data: products, isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/admin/products"],
    queryFn: async () => {
      const res = await fetch("/api/admin/products", {
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) throw new Error("Fehler beim Laden");
      return res.json();
    },
  });

  const { data: orders, isLoading: ordersLoading } = useQuery<
    (Order & { productTitle: string })[]
  >({
    queryKey: ["/api/admin/orders"],
    queryFn: async () => {
      const res = await fetch("/api/admin/orders", {
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) throw new Error("Fehler beim Laden");
      return res.json();
    },
  });

  const resetMutation = useMutation({
    mutationFn: async (productId: number) => {
      return apiRequest("POST", `/api/admin/products/${productId}/reset`, {
        password: adminPassword,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      toast({ title: "Bestand zurückgesetzt" });
    },
    onError: (err: Error) => {
      toast({ title: "Fehler", description: err.message, variant: "destructive" });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) throw new Error("Fehler beim Löschen");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({ title: "Produkt gelöscht" });
      setDeleteProductId(null);
    },
    onError: (err: Error) => {
      toast({ title: "Fehler", description: err.message, variant: "destructive" });
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: async (orderId: number) => {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) throw new Error("Fehler beim Löschen");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Bestellung gelöscht" });
      setDeleteOrderId(null);
    },
    onError: (err: Error) => {
      toast({ title: "Fehler", description: err.message, variant: "destructive" });
    },
  });

  const togglePublicMutation = useMutation({
    mutationFn: async ({
      orderId,
      isPublic,
    }: {
      orderId: number;
      isPublic: boolean;
    }) => {
      return apiRequest("PATCH", `/api/admin/orders/${orderId}`, {
        password: adminPassword,
        isPublic,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey;
          return (
            Array.isArray(key) &&
            key[0] === "/api/products" &&
            key[2] === "supporters"
          );
        },
      });
      toast({ title: "Sichtbarkeit aktualisiert" });
    },
    onError: (err: Error) => {
      toast({ title: "Fehler", description: err.message, variant: "destructive" });
    },
  });

  const totalPledged =
    orders?.reduce((sum, o) => sum + o.amountPledged, 0) ?? 0;
  const totalOrders = orders?.length ?? 0;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-primary" />
            <h1 className="font-serif text-xl font-bold">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" data-testid="button-back-to-main">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Hauptseite
              </Button>
            </Link>
            <Button
              variant="ghost"
              onClick={onLogout}
              data-testid="button-admin-logout"
            >
              <LogOut className="w-4 h-4 mr-1" />
              Abmelden
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground mb-1">
                Gesamtbetrag zugesagt
              </p>
              <p
                className="font-serif text-2xl font-bold text-primary"
                data-testid="text-total-pledged"
              >
                {totalPledged} CHF
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground mb-1">
                Gesamtbestellungen
              </p>
              <p
                className="font-serif text-2xl font-bold"
                data-testid="text-total-orders"
              >
                {totalOrders}
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="orders">
          <TabsList className="mb-6">
            <TabsTrigger value="orders" data-testid="tab-orders">
              <ClipboardList className="w-4 h-4 mr-1" />
              Bestellungen
            </TabsTrigger>
            <TabsTrigger value="products" data-testid="tab-products">
              <Package className="w-4 h-4 mr-1" />
              Produkte
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <Card>
              <CardContent className="p-0">
                {ordersLoading ? (
                  <div className="p-8 text-center text-muted-foreground">
                    Laden...
                  </div>
                ) : orders && orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Datum</TableHead>
                          <TableHead>Name</TableHead>
                          <TableHead>Vulgo</TableHead>
                          <TableHead>E-Mail</TableHead>
                          <TableHead>Telefon</TableHead>
                          <TableHead>Produkt</TableHead>
                          <TableHead>Betrag</TableHead>
                          <TableHead>Kommentar</TableHead>
                          <TableHead>Öffentlich</TableHead>
                          <TableHead></TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {orders.map((order) => (
                          <TableRow
                            key={order.id}
                            data-testid={`row-order-${order.id}`}
                          >
                            <TableCell className="text-sm whitespace-nowrap">
                              {new Date(order.createdAt).toLocaleDateString(
                                "de-CH"
                              )}
                            </TableCell>
                            <TableCell className="font-medium whitespace-nowrap">
                              {order.firstName} {order.lastName}
                            </TableCell>
                            <TableCell className="text-sm">
                              {order.vulgo || "—"}
                            </TableCell>
                            <TableCell className="text-sm">
                              {order.userEmail || "—"}
                            </TableCell>
                            <TableCell className="text-sm whitespace-nowrap">
                              {order.userPhone}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="secondary"
                                className="text-xs"
                              >
                                {order.productTitle}
                              </Badge>
                            </TableCell>
                            <TableCell className="font-medium whitespace-nowrap">
                              {order.amountPledged} CHF
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground max-w-[200px] truncate">
                              {order.comment || "—"}
                            </TableCell>
                            <TableCell>
                              <Checkbox
                                checked={order.isPublic}
                                onCheckedChange={(checked) => {
                                  togglePublicMutation.mutate({
                                    orderId: order.id,
                                    isPublic: !!checked,
                                  });
                                }}
                                data-testid={`checkbox-public-${order.id}`}
                              />
                            </TableCell>
                            <TableCell>
                              <Button
                                size="icon"
                                variant="ghost"
                                className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => setDeleteOrderId(order.id)}
                                data-testid={`button-delete-order-${order.id}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="p-8 text-center text-muted-foreground">
                    Noch keine Bestellungen vorhanden.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="products">
            <div className="mb-4">
              <Button
                onClick={() => setNewProductOpen(true)}
                data-testid="button-add-product"
              >
                <Plus className="w-4 h-4 mr-1" />
                Neues Produkt
              </Button>
            </div>
            <Card>
              <CardContent className="p-0">
                {productsLoading ? (
                  <div className="p-8 text-center text-muted-foreground">
                    Laden...
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Titel</TableHead>
                          <TableHead>Preis</TableHead>
                          <TableHead>Bestand</TableHead>
                          <TableHead>Begrenzt</TableHead>
                          <TableHead>Aktionen</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products?.map((product) => (
                          <TableRow
                            key={product.id}
                            data-testid={`row-product-${product.id}`}
                          >
                            <TableCell className="font-medium">
                              {product.title}
                            </TableCell>
                            <TableCell>
                              {product.price !== null
                                ? `${product.price} CHF`
                                : "Variabel"}
                            </TableCell>
                            <TableCell>
                              {product.currentStock}/{product.maxStock}
                            </TableCell>
                            <TableCell>
                              {product.isLimited ? "Ja" : "Nein"}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => {
                                    setEditProduct(product);
                                    setEditOpen(true);
                                  }}
                                  data-testid={`button-edit-${product.id}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() =>
                                    resetMutation.mutate(product.id)
                                  }
                                  data-testid={`button-reset-${product.id}`}
                                >
                                  <RotateCcw className="w-4 h-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                                  onClick={() =>
                                    setDeleteProductId(product.id)
                                  }
                                  data-testid={`button-delete-${product.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {editOpen && editProduct && (
        <EditProductDialog
          product={editProduct}
          open={editOpen}
          onClose={() => {
            setEditOpen(false);
            setEditProduct(null);
          }}
          adminPassword={adminPassword}
        />
      )}

      {newProductOpen && (
        <EditProductDialog
          product={null}
          open={newProductOpen}
          onClose={() => setNewProductOpen(false)}
          adminPassword={adminPassword}
        />
      )}

      <ConfirmDeleteDialog
        open={deleteProductId !== null}
        onClose={() => setDeleteProductId(null)}
        onConfirm={() =>
          deleteProductId !== null &&
          deleteProductMutation.mutate(deleteProductId)
        }
        title="Produkt löschen"
        description="Dieses Produkt und alle zugehörigen Bestellungen werden unwiderruflich gelöscht. Bist du sicher?"
        isPending={deleteProductMutation.isPending}
      />

      <ConfirmDeleteDialog
        open={deleteOrderId !== null}
        onClose={() => setDeleteOrderId(null)}
        onConfirm={() =>
          deleteOrderId !== null && deleteOrderMutation.mutate(deleteOrderId)
        }
        title="Bestellung löschen"
        description="Diese Bestellung wird unwiderruflich gelöscht. Der Bestand des Produkts wird wiederhergestellt. Bist du sicher?"
        isPending={deleteOrderMutation.isPending}
      />
    </div>
  );
}

export default function Admin() {
  const [adminPassword, setAdminPassword] = useState<string | null>(null);

  if (!adminPassword) {
    return <AdminLogin onLogin={setAdminPassword} />;
  }

  return (
    <AdminDashboard
      adminPassword={adminPassword}
      onLogout={() => setAdminPassword(null)}
    />
  );
}
