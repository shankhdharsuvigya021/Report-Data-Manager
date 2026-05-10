import { Layout } from "@/components/layout";
import { TrackProductModal } from "@/components/TrackProductModal";
import { ProductCard } from "@/components/ProductCard";
import { useListProducts, useGetWatchlistSummary } from "@workspace/api-client-react";
import { PackageSearch, TrendingDown, Target, Activity, Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const { data: products, isLoading: isProductsLoading } = useListProducts();
  const { data: summary, isLoading: isSummaryLoading } = useGetWatchlistSummary();

  return (
    <Layout>
      <div className="flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-serif font-bold tracking-tight">Watchlist</h1>
            <p className="text-muted-foreground">Monitor your tracked products and price drops.</p>
          </div>
          <TrackProductModal />
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="bg-card">
            <CardContent className="p-6 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Activity className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-wider">Total Tracked</span>
              </div>
              <div className="text-3xl font-bold font-serif">
                {isSummaryLoading ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : summary?.totalTracked || 0}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-6 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-primary">
                <Target className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-wider">Below Target</span>
              </div>
              <div className="text-3xl font-bold font-serif text-primary">
                {isSummaryLoading ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : summary?.belowTargetCount || 0}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-6 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <TrendingDown className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-wider">Avg Savings</span>
              </div>
              <div className="text-3xl font-bold font-serif text-emerald-600 dark:text-emerald-400">
                {isSummaryLoading ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : `${summary?.avgSavingPercent?.toFixed(1) || 0}%`}
              </div>
            </CardContent>
          </Card>
          <Card className="bg-card">
            <CardContent className="p-6 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-muted-foreground">
                <PackageSearch className="h-4 w-4" />
                <span className="text-sm font-medium uppercase tracking-wider">Out of Stock</span>
              </div>
              <div className="text-3xl font-bold font-serif">
                {isSummaryLoading ? <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /> : summary?.outOfStockCount || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Product Grid */}
        {isProductsLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-xl bg-muted/10">
            <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-6">
              <PackageSearch className="h-10 w-10 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-serif font-bold tracking-tight mb-2">No products tracked yet</h2>
            <p className="text-muted-foreground max-w-md mb-6">
              Start building your watchlist by pasting a product URL. We'll monitor it and alert you when the price drops.
            </p>
            <TrackProductModal />
          </div>
        )}
      </div>
    </Layout>
  );
}