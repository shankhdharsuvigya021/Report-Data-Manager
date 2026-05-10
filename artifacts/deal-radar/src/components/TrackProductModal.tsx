import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCreateProduct, useScrapeProduct } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Radar, Plus, Loader2 } from "lucide-react";

export function TrackProductModal({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [targetPrice, setTargetPrice] = useState("");
  const [debouncedUrl, setDebouncedUrl] = useState("");
  const { toast } = useToast();

  const createProduct = useCreateProduct();
  const scrapeProduct = useScrapeProduct();

  useEffect(() => {
    const timer = setTimeout(() => {
      if (url && url.startsWith("http")) {
        setDebouncedUrl(url);
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [url]);

  useEffect(() => {
    if (debouncedUrl) {
      scrapeProduct.mutate({ data: { url: debouncedUrl } });
    }
  }, [debouncedUrl]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    createProduct.mutate(
      {
        data: {
          url,
          targetPrice: targetPrice ? parseFloat(targetPrice) : null,
        },
      },
      {
        onSuccess: (data) => {
          setOpen(false);
          setUrl("");
          setTargetPrice("");
          scrapeProduct.reset();
          toast({
            title: "Product tracked!",
            description: data.isDemo ? "Live data unavailable — using simulated price" : "Successfully added product to your watchlist.",
          });
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to track product. Please check the URL and try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button data-testid="button-track-product">
            <Plus className="h-4 w-4 mr-2" />
            Track Product
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="font-serif">Track a New Product</DialogTitle>
          <DialogDescription>
            Paste an e-commerce URL to start tracking its price.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="url">Product URL</Label>
            <Input
              id="url"
              placeholder="https://example.com/product"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              data-testid="input-product-url"
            />
          </div>

          {scrapeProduct.isPending && (
            <div className="flex items-center text-sm text-muted-foreground p-3 bg-muted/50 rounded-md">
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Scanning product details...
            </div>
          )}

          {scrapeProduct.data && !scrapeProduct.isPending && (
            <div className="flex gap-4 p-3 bg-secondary/20 rounded-md border border-secondary/30">
              {scrapeProduct.data.imageUrl ? (
                <img
                  src={scrapeProduct.data.imageUrl}
                  alt="Preview"
                  className="w-16 h-16 object-cover rounded-md bg-background"
                />
              ) : (
                <div className="w-16 h-16 flex items-center justify-center bg-background rounded-md border border-border">
                  <Radar className="h-6 w-6 text-muted-foreground" />
                </div>
              )}
              <div className="flex-1 overflow-hidden">
                <p className="text-sm font-medium truncate">{scrapeProduct.data.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-lg font-bold text-primary">
                    {scrapeProduct.data.currency}{scrapeProduct.data.currentPrice.toFixed(2)}
                  </span>
                  {scrapeProduct.data.isDemo && (
                    <span className="text-[10px] uppercase font-bold tracking-wider bg-muted text-muted-foreground px-1.5 py-0.5 rounded">
                      Demo
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="targetPrice">Target Price (Optional)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                $
              </span>
              <Input
                id="targetPrice"
                placeholder="e.g. 49.99"
                type="number"
                step="0.01"
                min="0"
                className="pl-7"
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                data-testid="input-target-price"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              We'll notify you when the price drops below this amount.
            </p>
          </div>
          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              data-testid="button-cancel-track"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!url || createProduct.isPending}
              data-testid="button-submit-track"
            >
              {createProduct.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Track It
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}