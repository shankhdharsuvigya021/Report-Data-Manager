import { Link } from "wouter";
import { useUser } from "@clerk/react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";
import { DEMO_PRODUCTS } from "@/data/demoProducts";
import type { DemoProduct } from "@/data/demoProducts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Layout } from "@/components/layout";
import { Radar, TrendingDown, ArrowRight, Zap } from "lucide-react";

function Sparkline({ data, id }: { data: { price: number }[]; id: string }) {
  const gradId = `sg-${id}`;
  return (
    <ResponsiveContainer width="100%" height={52}>
      <AreaChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(160 84% 39%)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="hsl(160 84% 39%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="price"
          stroke="hsl(160 84% 39%)"
          strokeWidth={1.5}
          fill={`url(#${gradId})`}
          dot={false}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function DemoCard({ product }: { product: DemoProduct }) {
  const avg = Math.round(
    product.history.reduce((s, h) => s + h.price, 0) / product.history.length,
  );
  const pct = Math.abs(product.priceChangePercent);

  return (
    <Link href={`/demo/${product.id}`}>
      <div className="group bg-card border border-border rounded-2xl overflow-hidden flex flex-col hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-200 cursor-pointer h-full">
        {/* Image */}
        <div className="relative overflow-hidden bg-muted/20" style={{ aspectRatio: "4/3" }}>
          <img
            src={product.imageUrl}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          {/* Price drop badge */}
          <div className="absolute bottom-3 right-3">
            <span className="inline-flex items-center gap-1 bg-emerald-500/90 text-white text-xs font-bold px-2 py-1 rounded-full backdrop-blur-sm">
              <TrendingDown className="h-3 w-3" />
              {pct.toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Info */}
        <div className="p-4 flex flex-col gap-2 flex-1">
          <p className="text-xs text-muted-foreground font-medium">{product.source}</p>
          <p className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {product.title}
          </p>

          <div className="mt-auto pt-2 space-y-1">
            <p className="text-2xl font-bold tracking-tight">
              {product.currency}{product.currentPrice.toLocaleString("en-IN")}
            </p>
            <p className="text-xs text-muted-foreground">
              Lowest {product.currency}{product.lowestPrice.toLocaleString("en-IN")}
              {" · "}
              Avg {product.currency}{avg.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Sparkline */}
        <div className="px-2 pb-2">
          <Sparkline data={product.history} id={product.id} />
        </div>
      </div>
    </Link>
  );
}

function DemoContent() {
  const avgDrop = (
    DEMO_PRODUCTS.reduce((s, p) => s + Math.abs(p.priceChangePercent), 0) /
    DEMO_PRODUCTS.length
  ).toFixed(0);

  return (
    <div className="py-8 space-y-10">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-6">
        <div className="space-y-3 max-w-2xl">
          <div className="flex items-center gap-2 text-primary text-sm font-semibold uppercase tracking-widest">
            <Zap className="h-4 w-4" />
            Demo Showcase
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold tracking-tight">
            {DEMO_PRODUCTS.length} curated INR products
          </h1>
          <p className="text-muted-foreground leading-relaxed">
            A representative sample of what your DealRadar dashboard will look like.
            Each card shows a real product image, retail source and a 60-day price
            history sparkline — all in ₹ INR.
          </p>
        </div>
        <div className="shrink-0">
          <Link href="/sign-up">
            <Button size="lg" className="gap-2 whitespace-nowrap">
              Track your own
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Products tracked", value: String(DEMO_PRODUCTS.length) },
          { label: "Avg. price drop", value: `${avgDrop}%` },
          {
            label: "Below target",
            value: String(
              DEMO_PRODUCTS.filter(
                (p) => p.targetPrice != null && p.currentPrice <= p.targetPrice,
              ).length,
            ),
          },
          { label: "Alerts fired", value: "24" },
        ].map(({ label, value }) => (
          <div
            key={label}
            className="bg-card border border-border rounded-xl p-4 space-y-1"
          >
            <p className="text-2xl font-bold font-serif">{value}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
          </div>
        ))}
      </div>

      {/* Product grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {DEMO_PRODUCTS.map((product) => (
          <DemoCard key={product.id} product={product} />
        ))}
      </div>

      {/* CTA */}
      <div className="rounded-2xl bg-primary/5 border border-primary/20 p-8 sm:p-12 text-center space-y-4">
        <h2 className="text-3xl font-serif font-bold tracking-tight">
          Ready to track your own products?
        </h2>
        <p className="text-muted-foreground max-w-lg mx-auto">
          Sign up free and paste any Amazon, Flipkart, or Myntra URL. We'll watch
          the price and alert you the moment it drops.
        </p>
        <Link href="/sign-up">
          <Button size="lg" className="mt-2 gap-2">
            Start tracking free · No card needed
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

function PublicHeader() {
  return (
    <header className="border-b border-border/50 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/">
          <div className="flex items-center gap-2.5 cursor-pointer">
            <Radar className="h-6 w-6 text-primary" />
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
  );
}

export default function Demo() {
  const { isSignedIn } = useUser();

  if (isSignedIn) {
    return (
      <Layout>
        <DemoContent />
      </Layout>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicHeader />
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <DemoContent />
      </div>
    </div>
  );
}
