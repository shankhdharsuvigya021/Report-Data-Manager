import { useParams, Link } from "wouter";
import { DEMO_PRODUCTS } from "@/data/demoProducts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, ExternalLink, TrendingDown, Target, BarChart2, ArrowRight } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from "recharts";

export default function DemoProduct() {
  const { id } = useParams<{ id: string }>();
  const product = DEMO_PRODUCTS.find((p) => p.id === id);

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold">Demo product not found</h2>
          <Link href="/demo">
            <Button variant="outline">Back to Demo</Button>
          </Link>
        </div>
      </div>
    );
  }

  const avgPrice = Math.round(
    product.history.reduce((a, p) => a + p.price, 0) / product.history.length
  );
  const savings = product.highestPrice - product.currentPrice;

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2.5 cursor-pointer">
              <img src="/logo.svg" alt="DealRadar" className="h-7 w-7" />
              <span className="font-serif font-bold text-lg tracking-tight">DealRadar</span>
            </div>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/sign-in">
              <Button variant="ghost" size="sm">Sign In</Button>
            </Link>
            <Link href="/sign-up">
              <Button size="sm">Get Started Free</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Back + title */}
        <div className="flex items-center gap-4">
          <Link href="/demo">
            <Button variant="ghost" size="icon" className="rounded-full">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
              <Badge variant="outline">{product.source}</Badge>
              <Badge variant="secondary" className="text-[10px]">DEMO</Badge>
            </div>
            <h1 className="text-2xl font-serif font-bold tracking-tight line-clamp-1" title={product.title}>
              {product.title}
            </h1>
          </div>
          <Button variant="outline" size="sm" asChild>
            <a href={product.url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4 mr-2" />
              Visit Store
            </a>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left column */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <Card className="overflow-hidden">
              <div className="aspect-square bg-muted/20 overflow-hidden">
                <img
                  src={product.imageUrl}
                  alt={product.title}
                  className="object-cover w-full h-full"
                />
              </div>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Current Price</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div className="text-4xl font-serif font-bold text-primary">
                    {product.currency}{product.currentPrice.toLocaleString("en-IN")}
                  </div>
                  <Badge className="bg-primary/20 text-primary hover:bg-primary/20 text-sm mb-1">
                    <TrendingDown className="h-3 w-3 mr-1" />
                    {Math.abs(product.priceChangePercent).toFixed(1)}%
                  </Badge>
                </div>
                <p className="text-sm text-primary mt-1 font-medium">
                  You save {product.currency}{savings.toLocaleString("en-IN")}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider flex items-center gap-2">
                  <Target className="h-3.5 w-3.5" />
                  Target Price
                </CardTitle>
              </CardHeader>
              <CardContent>
                {product.targetPrice ? (
                  <>
                    <div className="text-2xl font-serif font-bold">
                      {product.currency}{product.targetPrice.toLocaleString("en-IN")}
                    </div>
                    {product.currentPrice <= product.targetPrice ? (
                      <Badge className="mt-2 bg-primary/20 text-primary hover:bg-primary/20 text-xs">Target reached!</Badge>
                    ) : (
                      <p className="text-xs text-muted-foreground mt-1">
                        {product.currency}{(product.currentPrice - product.targetPrice).toLocaleString("en-IN")} away
                      </p>
                    )}
                  </>
                ) : (
                  <div className="text-sm text-muted-foreground italic mt-2">No target set</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right column */}
          <div className="lg:col-span-3 flex flex-col gap-6">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: "Lowest", value: product.lowestPrice },
                { label: "Average", value: avgPrice },
                { label: "Highest", value: product.highestPrice },
              ].map(({ label, value }) => (
                <Card key={label}>
                  <CardContent className="p-4">
                    <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">{label}</div>
                    <div className="text-2xl font-serif font-bold">
                      {product.currency}{value.toLocaleString("en-IN")}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Chart */}
            <Card className="flex-1 min-h-[400px] flex flex-col">
              <CardHeader className="flex flex-row items-center gap-2">
                <BarChart2 className="h-5 w-5 text-primary" />
                <CardTitle className="font-serif">30-Day Price History</CardTitle>
              </CardHeader>
              <CardContent className="flex-1 min-h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={product.history} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="demoColorPrice" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(160 84% 39%)" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(160 84% 39%)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                    <XAxis
                      dataKey="date"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis
                      domain={["dataMin - 2000", "dataMax + 2000"]}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
                      tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                      dx={-10}
                    />
                    <Tooltip
                      contentStyle={{ backgroundColor: "hsl(var(--card))", borderColor: "hsl(var(--border))", borderRadius: "8px" }}
                      itemStyle={{ color: "hsl(var(--foreground))", fontWeight: "bold" }}
                      labelStyle={{ color: "hsl(var(--muted-foreground))", marginBottom: "4px" }}
                      formatter={(value: number) => [`₹${value.toLocaleString("en-IN")}`, "Price"]}
                      labelFormatter={(_, payload) => payload[0]?.payload.fullDate ?? ""}
                    />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke="hsl(160 84% 39%)"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#demoColorPrice)"
                      animationDuration={1000}
                    />
                    {product.targetPrice && (
                      <ReferenceLine
                        y={product.targetPrice}
                        stroke="hsl(160 84% 39%)"
                        strokeDasharray="5 5"
                        label={{ position: "insideTopLeft", value: "Target", fill: "hsl(160 84% 39%)", fontSize: 12 }}
                      />
                    )}
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* CTA */}
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">Want alerts when this drops further?</p>
                  <p className="text-sm text-muted-foreground">Sign up free to track this product and get notified instantly.</p>
                </div>
                <Link href="/sign-up">
                  <Button className="shrink-0 gap-2">
                    Track this product
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
