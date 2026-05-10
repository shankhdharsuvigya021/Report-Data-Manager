import { Router, type IRouter } from "express";
import { requireAuth } from "../middlewares/requireAuth";
import { scrapeProduct } from "../lib/scraper";
import { ScrapeProductBody, ScrapeProductResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/scrape", requireAuth, async (req, res): Promise<void> => {
  const parsed = ScrapeProductBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const result = await scrapeProduct(parsed.data.url);
  res.json(ScrapeProductResponse.parse(result));
});

export default router;
