import { Link } from "wouter";
import type { TrackedProduct } from "@workspace/api-client-react";
import { Radar, TrendingDown, TrendingUp, AlertCircle, ExternalLink } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

export function ProductCard({ product }: { product: TrackedProduct }) {
  const isBelowTarget = product.targetPrice && product.currentPrice <= product.targetPrice;
  const isPriceDown = product.priceChangePercent && product.priceChangePercent < 0;
  const isPriceUp = product.priceChangePercent && product.priceChangePercent > 0;

  return (
    <Card className="group overflow-hidden flex flex-col hover:border-primary/50 transition-colors bg-card h-full" data-testid={`card-product-${product.id}`}>
      <Link href={`/dashboard/${product.id}`} className="flex-1 flex flex-col">
        <div className="relative aspect-square bg-muted/30 border-b overflow-hidden flex items-center justify-center p-4">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.title}
              className="object-contain w-full h-full mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground gap-2">
              <Radar className="h-12 w-12 opacity-20" />
              <span className="font-serif text-4xl opacity-10">{product.title.charAt(0).toUpperCase()}</span>
            </div>
          )}
          
          <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
            {product.isDemo && (
              <Badge variant="secondary" className="text-[10px] font-mono tracking-wider opacity-80 backdrop-blur-md bg-secondary/80">
                DEMO
              </Badge>
            )}
            {!product.inStock && (
              <Badge variant="destructive" className="text-[10px] font-mono tracking-wider">
                OUT OF STOCK
              </Badge>
            )}
          </div>
          
          {product.source && (
            <div className="absolute bottom-2 left-2 max-w-[80%]">
              <Badge variant="outline" className="bg-background/80 backdrop-blur-sm text-xs border-border truncate">
                {product.source}
              </Badge>
            </div>
          )}
        </div>
        
        <CardContent className="p-4 flex-1 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-medium text-sm line-clamp-2 leading-tight group-hover:text-primary transition-colors" title={product.title}>
              {product.title}
            </h3>
          </div>
          
          <div className="mt-auto">
            <div className="flex items-end justify-between gap-2">
              <div className="flex flex-col">
                <span className="text-2xl font-bold font-serif tracking-tight flex items-center gap-2">
                  {product.currency}{product.currentPrice.toFixed(2)}
                  {isBelowTarget && (
                    <AlertCircle className="h-4 w-4 text-primary animate-pulse" title={`Below target of ${product.currency}${product.targetPrice}`} />
                  )}
                </span>
                {product.lowestPrice && (
                  <span className="text-xs text-muted-foreground">
                    Lowest: {product.currency}{product.lowestPrice.toFixed(2)}
                  </span>
                )}
              </div>
              
              {product.priceChangePercent != null && (
                <div className={`flex items-center gap-1 text-xs font-bold px-1.5 py-0.5 rounded ${
                  isPriceDown ? "bg-primary/10 text-primary" : isPriceUp ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"
                }`}>
                  {isPriceDown ? <TrendingDown className="h-3 w-3" /> : isPriceUp ? <TrendingUp className="h-3 w-3" /> : null}
                  {Math.abs(product.priceChangePercent).toFixed(1)}%
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}