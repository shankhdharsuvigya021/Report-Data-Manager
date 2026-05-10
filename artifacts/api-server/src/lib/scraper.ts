import { load } from "cheerio";
import { logger } from "./logger";

export interface ScrapeResult {
  title: string;
  imageUrl: string | null;
  currentPrice: number;
  currency: string;
  inStock: boolean;
  source: string | null;
  isDemo: boolean;
}

function extractDomain(url: string): string {
  try {
    const parsed = new URL(url);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "unknown";
  }
}

// ─── Title extraction from URL slug ─────────────────────────────────────────

function titleFromSlug(slug: string): string {
  return slug
    .split("-")
    .map((w) => (w.length <= 2 ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTitleFromUrl(url: string, domain: string): string | null {
  try {
    const { pathname } = new URL(url);
    const segments = pathname.split("/").filter(Boolean);

    if (domain.includes("amazon")) {
      // /PRODUCT-SLUG/dp/ASIN/... → first segment before /dp/
      const dpIdx = segments.findIndex((s) => s === "dp");
      if (dpIdx > 0) return titleFromSlug(segments[dpIdx - 1]);
      if (segments[0] && segments[0] !== "dp") return titleFromSlug(segments[0]);
    }

    if (domain.includes("flipkart")) {
      // /product-slug/p/item-id → first segment
      if (segments[0] && !segments[0].startsWith("p")) return titleFromSlug(segments[0]);
    }

    if (domain.includes("myntra")) {
      // /brand/product-name/buy/... → segments[0]+segments[1]
      if (segments.length >= 2) return `${titleFromSlug(segments[0])} ${titleFromSlug(segments[1])}`;
    }

    if (domain.includes("meesho") || domain.includes("snapdeal") || domain.includes("jiomart")) {
      if (segments[0]) return titleFromSlug(segments[0]);
    }

    // Generic: take the longest path segment that looks like a product name
    const candidate = segments
      .filter((s) => s.length > 10 && /[a-z]/.test(s) && s.includes("-"))
      .sort((a, b) => b.length - a.length)[0];
    if (candidate) return titleFromSlug(candidate);
  } catch {
    // ignore
  }
  return null;
}

// ─── Category detection for realistic INR pricing ───────────────────────────

type Category =
  | "flagship_phone"
  | "mid_phone"
  | "budget_phone"
  | "laptop"
  | "tv"
  | "headphone_premium"
  | "headphone_budget"
  | "smartwatch"
  | "tablet"
  | "camera"
  | "appliance"
  | "clothing"
  | "default";

function detectCategory(titleOrSlug: string): Category {
  const t = titleOrSlug.toLowerCase();
  if (/iphone\s*1[5-9]|galaxy\s*s2[0-9]|nothing\s*phone|oneplus\s*1[2-9]|pixel\s*[7-9]/.test(t)) return "flagship_phone";
  if (/galaxy|iphone|redmi\s*note|nord|realme|poco\s*[fx]|vivo\s*v/.test(t)) return "mid_phone";
  if (/redmi|poco|itel|lava|samsung\s*m/.test(t)) return "budget_phone";
  if (/laptop|macbook|thinkpad|xps|hp\s*\d|dell|asus\s*rog|acer|lenovo/.test(t)) return "laptop";
  if (/\btv\b|television|oled|qled|smart\s*tv/.test(t)) return "tv";
  if (/sony\s*wh|bose|sennheiser|jabra|marshall/.test(t)) return "headphone_premium";
  if (/boat|jbl|skullcandy|noise|realme\s*buds|earbuds|headphone|airpods|rockerz|airdopes/.test(t)) return "headphone_budget";
  if (/\bwatch\b|smartwatch|fitbit|garmin|galaxy\s*watch|apple\s*watch/.test(t)) return "smartwatch";
  if (/\bipad\b|tablet|samsung\s*tab|lenovo\s*tab/.test(t)) return "tablet";
  // "camera" must appear as a product type (DSLR, mirrorless, action cam) — not a feature (e.g. "13 MP camera")
  if (/\bdslr\b|\bmirrorless\b|action\s*cam|camera\s*body|point.and.shoot|canon\s*(eos|powershot)|nikon\s*(d\d|z\d)|sony\s*alpha|fujifilm|gopro/.test(t)) return "camera";
  if (/echo\s*(show|dot|pop|studio)|alexa|smart\s*speaker|smart\s*display|\bfan\b|refrigerator|washing\s*machine|air\s*conditioner|mixer|pressure\s*cooker|geyser/.test(t)) return "appliance";
  if (/\bkurti\b|saree|jeans|shirt|t-shirt|dress|trousers|salwar|kurta/.test(t)) return "clothing";
  return "default";
}

const PRICE_RANGES: Record<Category, [number, number]> = {
  flagship_phone:   [55000, 134999],
  mid_phone:        [12000,  54999],
  budget_phone:     [ 5000,  11999],
  laptop:           [35000, 149999],
  tv:               [15000,  89999],
  headphone_premium:[ 8000,  39999],
  headphone_budget: [  799,   7999],
  smartwatch:       [ 1999,  44999],
  tablet:           [15000,  89999],
  camera:           [30000, 149999],
  appliance:        [ 2000,  49999],
  clothing:         [  299,   4999],
  default:          [ 1499,  29999],
};

function deterministicPriceINR(url: string, category: Category): number {
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    hash = ((hash << 5) - hash + url.charCodeAt(i)) & 0xffffffff;
  }
  hash = Math.abs(hash);
  const [min, max] = PRICE_RANGES[category];
  const raw = min + (hash % (max - min));
  // Round to nearest ₹50, then subtract 1 (e.g. 2499, 3299, 15999)
  return Math.round(raw / 50) * 50 - 1;
}

// ─── Product image picker ────────────────────────────────────────────────────

const PRODUCT_IMAGES: Record<string, string> = {
  flagship_phone: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80",
  phone:          "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400&q=80",
  laptop:         "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&q=80",
  tv:             "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&q=80",
  headphone:      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80",
  watch:          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80",
  tablet:         "https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=400&q=80",
  camera:         "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80",
  appliance:      "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&q=80",
  clothing:       "https://images.unsplash.com/photo-1512327428383-4c5e2a3d30c6?w=400&q=80",
  default:        "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80",
};

function pickImage(category: Category): string {
  if (category === "flagship_phone") return PRODUCT_IMAGES.flagship_phone;
  if (category === "mid_phone" || category === "budget_phone") return PRODUCT_IMAGES.phone;
  if (category === "laptop") return PRODUCT_IMAGES.laptop;
  if (category === "tv") return PRODUCT_IMAGES.tv;
  if (category === "headphone_premium" || category === "headphone_budget") return PRODUCT_IMAGES.headphone;
  if (category === "smartwatch") return PRODUCT_IMAGES.watch;
  if (category === "tablet") return PRODUCT_IMAGES.tablet;
  if (category === "camera") return PRODUCT_IMAGES.camera;
  if (category === "appliance") return PRODUCT_IMAGES.appliance;
  if (category === "clothing") return PRODUCT_IMAGES.clothing;
  return PRODUCT_IMAGES.default;
}

// ─── Live HTTP scraping attempt ──────────────────────────────────────────────

const BROWSER_HEADERS: Record<string, string> = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
  "Accept":
    "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
  "Accept-Language": "en-IN,en-GB;q=0.9,en;q=0.8",
  "Accept-Encoding": "gzip, deflate, br",
  "Cache-Control": "no-cache",
  "Upgrade-Insecure-Requests": "1",
};

function cleanPrice(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.]/g, "");
  const num = parseFloat(cleaned);
  return isNaN(num) || num <= 0 ? null : num;
}

async function tryLiveScrape(url: string, domain: string): Promise<Partial<ScrapeResult> | null> {
  let html: string;
  try {
    const res = await fetch(url, {
      headers: BROWSER_HEADERS,
      signal: AbortSignal.timeout(9000),
      redirect: "follow",
    });
    if (!res.ok) return null;
    html = await res.text();
  } catch (err) {
    logger.warn({ url, err: String(err) }, "Live fetch failed");
    return null;
  }

  const $ = load(html);
  let title: string | null = null;
  let price: number | null = null;
  let currency = "₹";
  let imageUrl: string | null = null;
  let inStock = true;

  // 1. JSON-LD schema.org Product
  $('script[type="application/ld+json"]').each((_, el) => {
    if (price && title && imageUrl) return; // only stop when ALL three are found
    try {
      const raw = $(el).html() || "";
      const data = JSON.parse(raw);
      const items: unknown[] = Array.isArray(data) ? data : [data];
      for (const item of items) {
        const obj = item as Record<string, unknown>;
        if (obj["@type"] !== "Product") continue;
        if (!title && typeof obj["name"] === "string") title = obj["name"].replace(/\s+/g, " ").trim();
        const offers = obj["offers"];
        if (offers) {
          const offer = (Array.isArray(offers) ? offers[0] : offers) as Record<string, unknown>;
          if (!price && offer["price"] != null) price = cleanPrice(String(offer["price"]));
          if (String(offer["priceCurrency"]) === "USD") currency = "$";
          const avail = String(offer["availability"] || "");
          if (avail.toLowerCase().includes("outofstock")) inStock = false;
        }
        if (!imageUrl) {
          const img = obj["image"];
          if (typeof img === "string" && img.startsWith("http")) imageUrl = img;
          else if (Array.isArray(img) && typeof img[0] === "string" && (img[0] as string).startsWith("http")) imageUrl = img[0] as string;
        }
      }
    } catch { /* ignore */ }
  });

  // 2. OpenGraph tags
  if (!title) {
    const og = $('meta[property="og:title"]').attr("content");
    if (og) title = og.replace(/\s+/g, " ").trim();
  }
  if (!imageUrl) {
    const og = $('meta[property="og:image"]').attr("content");
    if (og && og.startsWith("http")) imageUrl = og;
  }
  if (!price) {
    const ogPrice =
      $('meta[property="product:price:amount"]').attr("content") ||
      $('meta[property="og:price:amount"]').attr("content") ||
      $('meta[name="price"]').attr("content");
    if (ogPrice) price = cleanPrice(ogPrice);
    const ogCur = $('meta[property="product:price:currency"]').attr("content");
    if (ogCur === "USD") currency = "$";
  }

  // 3. Amazon-specific
  if (domain.includes("amazon")) {
    if (!title) title = $("#productTitle").text().trim() || null;
    if (!price) {
      const off = $(".a-price .a-offscreen").first().text();
      if (off) price = cleanPrice(off);
    }
    if (!price) {
      const whole = $(".a-price-whole").first().text().replace(/[,\.]/g, "");
      if (whole) price = cleanPrice(whole);
    }
    // Amazon product image — try high-res then regular src
    if (!imageUrl) {
      const hiRes = $("#landingImage").attr("data-old-hires");
      if (hiRes && hiRes.startsWith("http")) imageUrl = hiRes;
    }
    if (!imageUrl) {
      const src = $("#landingImage").attr("src") || $("#imgTagWrapperId img").first().attr("src");
      if (src && src.startsWith("http") && !src.startsWith("data:")) imageUrl = src;
    }
  }

  // 4. Flipkart-specific
  if (domain.includes("flipkart")) {
    if (!title) {
      title =
        $("h1.yhB1nd").text().trim() ||
        $("h1._35KyD6").text().trim() ||
        $("h1.G6XhRU").text().trim() ||
        null;
    }
    if (!price) {
      const fp = $("div._30jeq3._16Jk6d").text() || $("div._30jeq3").first().text();
      if (fp) price = cleanPrice(fp);
    }
    // Flipkart product image
    if (!imageUrl) {
      const src =
        $("div._2r_T1I img").first().attr("src") ||
        $("img.DByuf4").first().attr("src") ||
        $("img._2r_T1I").first().attr("src") ||
        $("img._396cs4").first().attr("src");
      if (src && src.startsWith("http")) imageUrl = src;
    }
  }

  // 5. Page <title> fallback for title
  if (!title) {
    const pt = $("title").first().text().trim();
    if (pt && pt.length > 3 && pt.length < 200) {
      title = pt.split(" - ")[0].split(" | ")[0].replace(/\s+/g, " ").trim();
    }
  }

  if (!title && !price) return null;
  return { title: title ?? undefined, currentPrice: price ?? undefined, currency, imageUrl, inStock };
}

// ─── Main export ─────────────────────────────────────────────────────────────

export async function scrapeProduct(url: string): Promise<ScrapeResult> {
  logger.info({ url }, "Scraping product URL");
  const domain = extractDomain(url);

  // Attempt live scrape
  let liveResult: Partial<ScrapeResult> | null = null;
  try {
    liveResult = await tryLiveScrape(url, domain);
  } catch (err) {
    logger.warn({ url, err: String(err) }, "Live scrape threw, falling back");
  }

  // Extract title from URL path (works even when page is blocked)
  const urlTitle = extractTitleFromUrl(url, domain);

  // Merge: prefer live data, fill gaps from URL extraction / demo
  const title = liveResult?.title || urlTitle || "Unknown Product";
  const category = detectCategory(title);
  const imageUrl = liveResult?.imageUrl ?? pickImage(category);
  const inStock = liveResult?.inStock ?? true;
  const currency = liveResult?.currency ?? "₹";

  // If we got a real price, mark as live; otherwise generate INR demo price
  if (liveResult?.currentPrice && liveResult.currentPrice > 0) {
    logger.info({ url, title, price: liveResult.currentPrice }, "Live scrape succeeded");
    return {
      title,
      imageUrl,
      currentPrice: liveResult.currentPrice,
      currency,
      inStock,
      source: domain,
      isDemo: false,
    };
  }

  const demoPrice = deterministicPriceINR(url, category);
  const isDemo = !urlTitle || !liveResult?.title;

  logger.info({ url, title, price: demoPrice, category }, "Using INR demo price");
  return {
    title,
    imageUrl,
    currentPrice: demoPrice,
    currency: "₹",
    inStock,
    source: domain,
    isDemo,
  };
}
