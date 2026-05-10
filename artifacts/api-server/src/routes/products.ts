import { Router, type IRouter, type Request } from "express";
import { eq, and, desc, avg } from "drizzle-orm";
import { db, trackedProductsTable, priceHistoryTable, notificationsTable } from "@workspace/db";
import { requireAuth } from "../middlewares/requireAuth";
import { scrapeProduct } from "../lib/scraper";
import { logger } from "../lib/logger";
import {
  ListProductsResponse,
  CreateProductBody,
  GetProductParams,
  GetProductResponse,
  UpdateProductParams,
  UpdateProductBody,
  UpdateProductResponse,
  DeleteProductParams,
  RefreshProductParams,
  RefreshProductResponse,
  GetProductHistoryParams,
  GetProductHistoryResponse,
  GetWatchlistSummaryResponse,
} from "@workspace/api-zod";

type AuthedRequest = Request & { userId: string };

function toProductResponse(p: typeof trackedProductsTable.$inferSelect) {
  const current = parseFloat(p.currentPrice as string);
  const lowest = parseFloat(p.lowestPrice as string);
  const highest = parseFloat(p.highestPrice as string);
  const prev = highest > 0 ? highest : current;
  const changePercent = prev > 0 ? Math.round(((current - prev) / prev) * 100 * 100) / 100 : 0;

  return {
    id: p.id,
    userId: p.userId,
    url: p.url,
    title: p.title,
    imageUrl: p.imageUrl ?? null,
    currentPrice: current,
    lowestPrice: lowest,
    highestPrice: highest,
    targetPrice: p.targetPrice != null ? parseFloat(p.targetPrice as string) : null,
    currency: p.currency,
    inStock: p.inStock,
    source: p.source ?? null,
    priceChangePercent: changePercent,
    isDemo: p.isDemo,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

const router: IRouter = Router();

router.get("/products", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const rows = await db
    .select()
    .from(trackedProductsTable)
    .where(eq(trackedProductsTable.userId, userId))
    .orderBy(desc(trackedProductsTable.createdAt));
  res.json(ListProductsResponse.parse(rows.map(toProductResponse)));
});

router.post("/products", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const parsed = CreateProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const scrapeResult = await scrapeProduct(parsed.data.url);

  const [product] = await db
    .insert(trackedProductsTable)
    .values({
      userId,
      url: parsed.data.url,
      title: scrapeResult.title,
      imageUrl: scrapeResult.imageUrl ?? null,
      currentPrice: String(scrapeResult.currentPrice),
      lowestPrice: String(scrapeResult.currentPrice),
      highestPrice: String(scrapeResult.currentPrice),
      targetPrice: parsed.data.targetPrice != null ? String(parsed.data.targetPrice) : null,
      currency: scrapeResult.currency,
      inStock: scrapeResult.inStock,
      source: scrapeResult.source ?? null,
      isDemo: scrapeResult.isDemo,
    })
    .returning();

  await db.insert(priceHistoryTable).values({
    productId: product.id,
    price: String(scrapeResult.currentPrice),
  });

  res.status(201).json(GetProductResponse.parse(toProductResponse(product)));
});

router.get("/products/stats/summary", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const products = await db
    .select()
    .from(trackedProductsTable)
    .where(eq(trackedProductsTable.userId, userId));

  const totalTracked = products.length;
  const belowTargetCount = products.filter((p) => {
    if (p.targetPrice == null) return false;
    return parseFloat(p.currentPrice as string) <= parseFloat(p.targetPrice as string);
  }).length;
  const outOfStockCount = products.filter((p) => !p.inStock).length;

  let avgSavingPercent = 0;
  if (products.length > 0) {
    const savings = products
      .map((p) => {
        const current = parseFloat(p.currentPrice as string);
        const highest = parseFloat(p.highestPrice as string);
        return highest > 0 ? ((highest - current) / highest) * 100 : 0;
      });
    avgSavingPercent = Math.round((savings.reduce((a, b) => a + b, 0) / savings.length) * 100) / 100;
  }

  res.json(
    GetWatchlistSummaryResponse.parse({
      totalTracked,
      belowTargetCount,
      outOfStockCount,
      avgSavingPercent,
    }),
  );
});

router.get("/products/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const params = GetProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(trackedProductsTable)
    .where(
      and(
        eq(trackedProductsTable.id, params.data.id),
        eq(trackedProductsTable.userId, userId),
      ),
    );

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(GetProductResponse.parse(toProductResponse(product)));
});

router.patch("/products/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const params = UpdateProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const body = UpdateProductBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  if (body.data.targetPrice !== undefined) {
    updateData.targetPrice = body.data.targetPrice != null ? String(body.data.targetPrice) : null;
  }

  const [product] = await db
    .update(trackedProductsTable)
    .set(updateData)
    .where(
      and(
        eq(trackedProductsTable.id, params.data.id),
        eq(trackedProductsTable.userId, userId),
      ),
    )
    .returning();

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.json(UpdateProductResponse.parse(toProductResponse(product)));
});

router.delete("/products/:id", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const params = DeleteProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [deleted] = await db
    .delete(trackedProductsTable)
    .where(
      and(
        eq(trackedProductsTable.id, params.data.id),
        eq(trackedProductsTable.userId, userId),
      ),
    )
    .returning();

  if (!deleted) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  res.sendStatus(204);
});

router.post("/products/:id/refresh", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const params = RefreshProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(trackedProductsTable)
    .where(
      and(
        eq(trackedProductsTable.id, params.data.id),
        eq(trackedProductsTable.userId, userId),
      ),
    );

  if (!existing) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const scrapeResult = await scrapeProduct(existing.url);
  const prevPrice = parseFloat(existing.currentPrice as string);
  const newPrice = scrapeResult.currentPrice;
  const lowest = Math.min(parseFloat(existing.lowestPrice as string), newPrice);
  const highest = Math.max(parseFloat(existing.highestPrice as string), newPrice);

  const [updated] = await db
    .update(trackedProductsTable)
    .set({
      currentPrice: String(newPrice),
      lowestPrice: String(lowest),
      highestPrice: String(highest),
      inStock: scrapeResult.inStock,
      isDemo: scrapeResult.isDemo,
      imageUrl: scrapeResult.imageUrl ?? existing.imageUrl,
      title: scrapeResult.title ?? existing.title,
    })
    .where(eq(trackedProductsTable.id, params.data.id))
    .returning();

  await db.insert(priceHistoryTable).values({
    productId: params.data.id,
    price: String(newPrice),
  });

  const targetPrice = existing.targetPrice != null ? parseFloat(existing.targetPrice as string) : null;

  if (targetPrice != null && newPrice <= targetPrice && prevPrice > targetPrice) {
    await db.insert(notificationsTable).values({
      userId,
      productId: params.data.id,
      productTitle: existing.title,
      type: "target_reached",
      message: `${existing.title} has dropped to ${scrapeResult.currency} ${newPrice.toFixed(2)}, reaching your target of ${scrapeResult.currency} ${targetPrice.toFixed(2)}!`,
      isRead: false,
    });
  } else if (newPrice < prevPrice) {
    await db.insert(notificationsTable).values({
      userId,
      productId: params.data.id,
      productTitle: existing.title,
      type: "price_drop",
      message: `${existing.title} dropped from ${scrapeResult.currency} ${prevPrice.toFixed(2)} to ${scrapeResult.currency} ${newPrice.toFixed(2)}`,
      isRead: false,
    });
  } else if (!existing.inStock && scrapeResult.inStock) {
    await db.insert(notificationsTable).values({
      userId,
      productId: params.data.id,
      productTitle: existing.title,
      type: "back_in_stock",
      message: `${existing.title} is back in stock!`,
      isRead: false,
    });
  }

  logger.info({ productId: params.data.id, prevPrice, newPrice }, "Product refreshed");
  res.json(RefreshProductResponse.parse(toProductResponse(updated)));
});

router.get("/products/:id/history", requireAuth, async (req, res): Promise<void> => {
  const userId = (req as AuthedRequest).userId;
  const params = GetProductHistoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(trackedProductsTable)
    .where(
      and(
        eq(trackedProductsTable.id, params.data.id),
        eq(trackedProductsTable.userId, userId),
      ),
    );

  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const history = await db
    .select()
    .from(priceHistoryTable)
    .where(eq(priceHistoryTable.productId, params.data.id))
    .orderBy(priceHistoryTable.observedAt);

  res.json(
    GetProductHistoryResponse.parse(
      history.map((h) => ({
        id: h.id,
        productId: h.productId,
        price: parseFloat(h.price as string),
        observedAt: h.observedAt.toISOString(),
      })),
    ),
  );
});

export default router;
