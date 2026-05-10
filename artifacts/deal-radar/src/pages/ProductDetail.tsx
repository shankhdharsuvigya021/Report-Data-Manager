import { Layout } from "@/components/layout";
import { useParams, Link } from "wouter";
import { useGetProduct, useGetProductHistory, useRefreshProduct, useUpdateProduct, useDeleteProduct } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, RefreshCw, Pencil, ExternalLink, TrendingDown, Target, Loader2, Trash2 } from "lucide-react";
import { format, parseISO } from "date-fns";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine
} from "recharts";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetProductQueryKey } from "@workspace/api-client-react";

export default function ProductDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0", 10);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: product, isLoading: isProductLoading } = useGetProduct(id);
  const { data: history, isLoading: isHistoryLoading } = useGetProductHistory(id);

  const refreshProduct = useRefreshProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [editOpen, setEditOpen] = useState(false);
  const [targetPriceInput, setTargetPriceInput] = useState("");

  useEffect(() => {
    if (product) {
      setTargetPriceInput(product.targetPrice ? product.targetPrice.toString() : "");
    }
  }, [product, editOpen]);

  if (isProductLoading) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold">Product not found</h2>
          <Link href="/dashboard">
            <Button className="mt-4" variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const handleRefresh = () => {
    refreshProduct.mutate({ id }, {
      onSuccess: () => {
        toast({ title: "Price refreshed", description: "Successfully fetched latest price." });
        queryClient.invalidateQueries({ queryKey: getGetProductQueryKey(id) });
      },
      onError: () => toast({ title: "Error", description: "Failed to refresh price.", variant: "destructive" })
    });
  };

  const handleUpdateTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const newTarget = targetPriceInput ? parseFloat(targetPriceInput) : null;
    updateProduct.mutate({ id, data: { targetPrice: newTarget } }, {
      onSuccess: (data) => {
        setEditOpen(false);
        queryClient.setQueryData(getGetProductQueryKey(id), data);
        toast({ title: "Target updated", description: "Your target price has been saved." });
      },
      onError: () => toast({ title: "Error", description: "Failed to update target price.", variant: "destructive" })
    });
  };

  const handleDelete = () => {
    if (confirm("Are you sure you want to stop tracking this product?")) {
      deleteProduct.mutate({ id }, {
        onSuccess: () => {
          toast({ title: "Product deleted", description: "Item removed from watchlist." });
          window.location.href = "/dashboard";
        }
      });
    }
  };

  const chartData = history?.map(p => ({
    date: format(parseISO(p.observedAt), "MMM d"),
    fullDate: format(parseISO(p.observedAt), "MMM d, yyyy h:mm a"),
    price: p.price
  })) || [];

  const avgPrice = history && history.length > 0 
    ? history.reduce((acc, p) => acc + p.price, 0) / history.length 
    : product.currentPrice;

  return (
    <Layout>
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              {product.source && <Badge variant="outline">{product.source}</Badge>}
              {product.isDemo && <Badge variant="secondary" className="text-[10px]">DEMO</Badge>}
              {!product.inStock && <Badge variant="destructive" className="text-[10px]">OUT OF STOCK</Badge>}
            </div>
            <h1 className="text-2xl font-serif font-bold tracking-tight line-clamp-1" title={product.title}>
              {product.title}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshProduct.isPending} data-testid="button-refresh">
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshProduct.isPending ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a href={product.url} target="_blank" rel="noopener noreferrer" data-testid="link-external">
                <ExternalLink className="h-4 w-4 mr-2" />
                Visit Store
              </a>
            </Button>
            <Button variant="destructive" size="icon" onClick={handleDelete} title="Delete product">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1 flex flex-col gap-4">
            <Card className="overflow-hidden">
              <div className="aspect-square bg-muted/20 flex items-center justify-center p-4">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.title} className="object-contain w-full h-full mix-blend-multiply" />
                ) : (
                  <span className="font-serif text-6xl text-muted-foreground opacity-20">{product.title.charAt(0)}</span>
                )}
              </div>
            </Card>
            
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Current Price</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div className="text-4xl font-serif font-bold text-primary">
                    {product.currency}{product.currentPrice.toFixed(2)}
                  </div>
                  {product.priceChangePercent != null && product.priceChangePercent < 0 && (
                    <Badge className="bg-primary/20 text-primary hover:bg-primary/20 text-sm mb-1">
                      <TrendingDown className="h-3 w-3 mr-1" />
                      {Math.abs(product.priceChangePercent).toFixed(1)}%
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Target Price</CardTitle>
                <Dialog open={editOpen} onOpenChange={setEditOpen}>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-6 w-6 -mr-2 text-muted-foreground hover:text-primary">
                      <Pencil className="h-3 w-3" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[400px]">
                    <DialogHeader>
                      <DialogTitle className="font-serif">Edit Target Price</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleUpdateTarget} className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label>Target Amount ({product.currency})</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          value={targetPriceInput}
                          onChange={(e) => setTargetPriceInput(e.target.value)}
                          placeholder="Leave empty to remove target"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={updateProduct.isPending}>Save Target</Button>
                      </div>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {product.targetPrice ? (
                  <div className="text-2xl font-serif font-bold">
                    {product.currency}{product.targetPrice.toFixed(2)}
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground italic mt-2">No target set</div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-6">
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Lowest</div>
                  <div className="text-2xl font-serif font-bold">{product.currency}{product.lowestPrice?.toFixed(2) || product.currentPrice.toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Average</div>
                  <div className="text-2xl font-serif font-bold">{product.currency}{avgPrice.toFixed(2)}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Highest</div>
                  <div className="text-2xl font-serif font-bold">{product.currency}{product.highestPrice?.toFixed(2) || product.currentPrice.toFixed(2)}</div>
                </CardContent>
              </Card>
            </div>

            <Card className="flex-1 min-h-[400px] flex flex-col">
              <CardHeader>
                <CardTitle className="font-serif">Price History</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 min-h-[300px]">
                {isHistoryLoading ? (
                  <div className="h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="date" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }} 
                        dy={10}
                      />
                      <YAxis 
                        domain={['dataMin - 10', 'dataMax + 10']} 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                        tickFormatter={(val) => `${product.currency}${val}`}
                        dx={-10}
                      />
                      <Tooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 'bold' }}
                        labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
                        formatter={(value: number) => [`${product.currency}${value.toFixed(2)}`, 'Price']}
                        labelFormatter={(_, payload) => payload[0]?.payload.fullDate}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="price" 
                        stroke="hsl(var(--primary))" 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorPrice)" 
                        animationDuration={1000}
                      />
                      {product.targetPrice && (
                        <ReferenceLine 
                          y={product.targetPrice} 
                          stroke="hsl(var(--primary))" 
                          strokeDasharray="5 5" 
                          label={{ position: 'insideTopLeft', value: 'Target', fill: 'hsl(var(--primary))', fontSize: 12 }}
                        />
                      )}
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-muted-foreground">
                    No history available yet.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}