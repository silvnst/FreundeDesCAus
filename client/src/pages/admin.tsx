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
import { useLanguage } from "@/lib/language";

function AdminLogin({ onLogin }: { onLogin: (pw: string) => void }) {
  const { t } = useLanguage();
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
      setError(t("adminWrongPassword"));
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
              {t("adminLoginTitle")}
            </h1>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="password">{t("adminPasswordLabel")}</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("adminPasswordPlaceholder")}
                data-testid="input-admin-password"
              />
            </div>
            {error && (
              <p
                className="text-sm text-destructive"
                data-testid="text-admin-error"
              >
                {error}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={loading}
              data-testid="button-admin-login"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                t("adminSignIn")
              )}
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
  const { t } = useLanguage();
  const { toast } = useToast();
  const [title, setTitle] = useState(product?.title ?? "");
  const [titleFr, setTitleFr] = useState(product?.titleFr ?? "");
  const [price, setPrice] = useState(product?.price?.toString() ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [descriptionFr, setDescriptionFr] = useState(product?.descriptionFr ?? "");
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
        titleFr: titleFr || null,
        price: price === "" ? null : parseInt(price),
        description: description || null,
        descriptionFr: descriptionFr || null,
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
      toast({
        title: isNew
          ? t("adminToastProductCreated")
          : t("adminToastProductUpdated"),
      });
      onClose();
    },
    onError: (err: Error) => {
      toast({
        title: t("errorGeneric"),
        description: err.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif">
            {isNew ? t("adminNewProductTitle") : t("adminEditProductTitle")}
          </DialogTitle>
          <DialogDescription>
            {isNew ? t("adminNewProductDesc") : t("adminEditProductDesc")}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t("adminFieldTitle")} (DE)</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                data-testid="input-edit-title"
              />
            </div>
            <div>
              <Label>{t("adminFieldTitleFr")}</Label>
              <Input
                value={titleFr}
                onChange={(e) => setTitleFr(e.target.value)}
                data-testid="input-edit-title-fr"
              />
            </div>
          </div>
          <div>
            <Label>{t("adminFieldPrice")}</Label>
            <Input
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              data-testid="input-edit-price"
            />
          </div>
          <div>
            <Label>{t("adminFieldDescription")}</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="resize-none"
              rows={2}
              data-testid="input-edit-desc"
            />
          </div>
          <div>
            <Label>{t("adminFieldDescriptionFr")}</Label>
            <Textarea
              value={descriptionFr}
              onChange={(e) => setDescriptionFr(e.target.value)}
              className="resize-none"
              rows={2}
              data-testid="input-edit-desc-fr"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>{t("adminFieldMaxStock")}</Label>
              <Input
                type="number"
                value={maxStock}
                onChange={(e) => setMaxStock(e.target.value)}
                data-testid="input-edit-max-stock"
              />
            </div>
            <div>
              <Label>{t("adminFieldCurrentStock")}</Label>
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
              {t("adminFieldLimited")}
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
              t("adminSave")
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
  const { t } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-serif">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={onClose}
            data-testid="button-cancel-delete"
          >
            {t("adminCancel")}
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isPending}
            data-testid="button-confirm-delete"
          >
            {isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              t("adminDelete")
            )}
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
  const { t } = useLanguage();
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
      if (!res.ok) throw new Error(t("adminLoading"));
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
      if (!res.ok) throw new Error(t("adminLoading"));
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
      toast({ title: t("adminToastStockReset") });
    },
    onError: (err: Error) => {
      toast({
        title: t("errorGeneric"),
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (productId: number) => {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) throw new Error(t("errorGeneric"));
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({ title: t("adminToastProductDeleted") });
      setDeleteProductId(null);
    },
    onError: (err: Error) => {
      toast({
        title: t("errorGeneric"),
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const deleteOrderMutation = useMutation({
    mutationFn: async (orderId: number) => {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "DELETE",
        headers: { "x-admin-password": adminPassword },
      });
      if (!res.ok) throw new Error(t("errorGeneric"));
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: t("adminToastOrderDeleted") });
      setDeleteOrderId(null);
    },
    onError: (err: Error) => {
      toast({
        title: t("errorGeneric"),
        description: err.message,
        variant: "destructive",
      });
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
      toast({ title: t("adminToastVisibilityUpdated") });
    },
    onError: (err: Error) => {
      toast({
        title: t("errorGeneric"),
        description: err.message,
        variant: "destructive",
      });
    },
  });

  const toggleProductAmountMutation = useMutation({
    mutationFn: async ({
      productId,
      isAmountPublic,
    }: {
      productId: number;
      isAmountPublic: boolean;
    }) => {
      return apiRequest("PATCH", `/api/admin/products/${productId}`, {
        password: adminPassword,
        isAmountPublic,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      queryClient.invalidateQueries({
        predicate: (query) => {
          const key = query.queryKey;
          return (
            Array.isArray(key) &&
            key[0] === "/api/products" &&
            key[2] === "leaderboard"
          );
        },
      });
      toast({ title: t("adminToastVisibilityUpdated") });
    },
    onError: (err: Error) => {
      toast({
        title: t("errorGeneric"),
        description: err.message,
        variant: "destructive",
      });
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
            <h1 className="font-serif text-xl font-bold">
              {t("adminDashboardTitle")}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/">
              <Button variant="ghost" data-testid="button-back-to-main">
                <ArrowLeft className="w-4 h-4 mr-1" />
                {t("adminBackToMain")}
              </Button>
            </Link>
            <Button
              variant="ghost"
              onClick={onLogout}
              data-testid="button-admin-logout"
            >
              <LogOut className="w-4 h-4 mr-1" />
              {t("adminLogout")}
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground mb-1">
                {t("adminTotalPledged")}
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
                {t("adminTotalOrders")}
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
              {t("adminTabOrders")}
            </TabsTrigger>
            <TabsTrigger value="products" data-testid="tab-products">
              <Package className="w-4 h-4 mr-1" />
              {t("adminTabProducts")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <Card>
              <CardContent className="p-0">
                {ordersLoading ? (
                  <div className="p-8 text-center text-muted-foreground">
                    {t("adminLoading")}
                  </div>
                ) : orders && orders.length > 0 ? (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("adminColDate")}</TableHead>
                          <TableHead>{t("adminColName")}</TableHead>
                          <TableHead>{t("adminColVulgo")}</TableHead>
                          <TableHead>{t("adminColEmail")}</TableHead>
                          <TableHead>{t("adminColPhone")}</TableHead>
                          <TableHead>{t("adminColProduct")}</TableHead>
                          <TableHead>{t("adminColAmount")}</TableHead>
                          <TableHead>{t("adminColComment")}</TableHead>
                          <TableHead>{t("adminColPublic")}</TableHead>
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
                              <Badge variant="secondary" className="text-xs">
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
                    {t("adminNoOrders")}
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
                {t("adminAddProduct")}
              </Button>
            </div>
            <Card>
              <CardContent className="p-0">
                {productsLoading ? (
                  <div className="p-8 text-center text-muted-foreground">
                    {t("adminLoading")}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{t("adminColTitle")}</TableHead>
                          <TableHead>{t("adminColPrice")}</TableHead>
                          <TableHead>{t("adminColStock")}</TableHead>
                          <TableHead>{t("adminColLimited")}</TableHead>
                          <TableHead>{t("adminColAmountPublic")}</TableHead>
                          <TableHead>{t("adminColActions")}</TableHead>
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
                                : t("adminVariablePrice")}
                            </TableCell>
                            <TableCell>
                              {product.currentStock}/{product.maxStock}
                            </TableCell>
                            <TableCell>
                              {product.isLimited ? t("adminYes") : t("adminNo")}
                            </TableCell>
                            <TableCell>
                              <Checkbox
                                checked={product.isAmountPublic}
                                onCheckedChange={(checked) => {
                                  toggleProductAmountMutation.mutate({
                                    productId: product.id,
                                    isAmountPublic: !!checked,
                                  });
                                }}
                                data-testid={`checkbox-amount-public-${product.id}`}
                              />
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
          key={editProduct.id}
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
        title={t("adminDeleteProductTitle")}
        description={t("adminDeleteProductDesc")}
        isPending={deleteProductMutation.isPending}
      />

      <ConfirmDeleteDialog
        open={deleteOrderId !== null}
        onClose={() => setDeleteOrderId(null)}
        onConfirm={() =>
          deleteOrderId !== null && deleteOrderMutation.mutate(deleteOrderId)
        }
        title={t("adminDeleteOrderTitle")}
        description={t("adminDeleteOrderDesc")}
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
