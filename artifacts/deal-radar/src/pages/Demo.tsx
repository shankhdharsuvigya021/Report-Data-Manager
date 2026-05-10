import { Link } from "wouter";
import { DEMO_PRODUCTS } from "@/data/demoProducts";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, Radar, Bell, ArrowRight, BarChart2, Target } from "lucide-react";

function DemoProductCard({ product }: { product: typeof DEMO_PRODUCTS[0] }) {
  const savings = product.highestPrice - product.currentPrice;
  const savingsPct = Math.abs(product.priceChangePercent);

  return (
    <Link href={`/demo/${product.id}`}>
      <Card className="group overflow-hidden flex flex-col hover:border-primary/50 transition-all hover:shadow-lg hover:shadow-primary/5 bg-card h-full cursor-pointer">
        <div className="relative aspect-[4/3] bg-muted/20 border-b overflow-hidden">
          <img
            src={product.imageUrl}
            alt={product.title}
            className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute top-2 right-2">
            <Badge className="bg-primary/90 text-primary-foreground text-[10px] font-bold tracking-wider">
              <TrendingDown className="h-2.5 w-2.5 mr-1" />
              -{savingsPct.toFixed(0)}%
            </Badge>
          </div>
          <div className="absolute bottom-2 left-2">
            <Badge variant="outline" className="bg-black/60 backdrop-blur-sm text-xs border-white/20 text-white">
              {product.source}
            </Badge>
          </div>
        </div>

        <CardContent className="p-4 flex-1 flex flex-col gap-3">
          <h3 className="font-medium text-sm line-clamp-2 leading-tight group-hover:text-primary transition-colors">
            {product.title}
          </h3>

          <div className="mt-auto space-y-1">
            <div className="flex items-end justify-between">
              <span className="text-xl font-bold font-serif">
                {product.currency}{product.currentPrice.toLocaleString("en-IN")}
              </span>
              <span className="text-xs text-primary font-semibold">
                Saved {product.currency}{savings.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Was {product.currency}{product.highestPrice.toLocaleString("en-IN")}</span>
              <span>Lowest: {product.currency}{product.lowestPrice.toLocaleString("en-IN")}</span>
            </div>
            {product.targetPrice && (
              <div className="flex items-center gap-1 text-xs text-amber-400/80">
                <Target className="h-3 w-3" />
                Target: {product.currency}{product.targetPrice.toLocaleString("en-IN")}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Demo() {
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-16">
        {/* Hero */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <Badge variant="outline" className="text-primary border-primary/30 bg-primary/5 px-4 py-1 text-sm">
            Live Demo · No sign-up needed
          </Badge>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-tight">
            See DealRadar in action
          </h1>
          <p className="text-lg text-muted-foreground">
            These 6 real products are being tracked right now. Click any product to explore its full price history chart.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link href="/sign-up">
              <Button size="lg" className="gap-2">
                Start tracking your own products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { icon: Radar, label: "Products tracked", value: `${DEMO_PRODUCTS.length}` },
            { icon: TrendingDown, label: "Avg. price drop", value: `${(DEMO_PRODUCTS.reduce((a,p) => a + Math.abs(p.priceChangePercent), 0) / DEMO_PRODUCTS.length).toFixed(0)}%` },
            { icon: Target, label: "Below target", value: `${DEMO_PRODUCTS.filter(p => p.targetPrice && p.currentPrice <= p.targetPrice).length}` },
            { icon: Bell, label: "Alerts fired", value: "12" },
          ].map(({ icon: Icon, label, value }) => (
            <Card key={label} className="bg-card">
              <CardContent className="p-5 flex items-center gap-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <div className="text-xl font-bold font-serif">{value}</div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">{label}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Product grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-serif font-bold tracking-tight">Tracked Products</h2>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <BarChart2 className="h-4 w-4" />
              Click any card for full price history
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {DEMO_PRODUCTS.map((product) => (
              <DemoProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="rounded-2xl bg-primary/5 border border-primary/20 p-8 sm:p-12 text-center space-y-4">
          <h2 className="text-3xl font-serif font-bold tracking-tight">Ready to track your own products?</h2>
          <p className="text-muted-foreground max-w-lg mx-auto">
            Sign up free and paste any Amazon, Flipkart, or Myntra URL. We'll watch the price and alert you the moment it drops.
          </p>
          <Link href="/sign-up">
            <Button size="lg" className="mt-2 gap-2">
              Start tracking free · No card needed
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
