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

function deterministicPrice(url: string): number {
  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    const char = url.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  const base = Math.abs(hash) % 90000;
  return Math.round((base / 100 + 9.99) * 100) / 100;
}

function deterministicTitle(url: string, domain: string): string {
  const productTitles: Record<string, string[]> = {
    "amazon.com": [
      "Sony WH-1000XM5 Wireless Noise Canceling Headphones",
      "Apple AirPods Pro (2nd Generation)",
      "Samsung 65\" QLED 4K Smart TV",
      "Kindle Paperwhite (16 GB)",
      "Instant Pot Duo 7-in-1 Electric Pressure Cooker",
    ],
    "flipkart.com": [
      "Samsung Galaxy S24 Ultra 5G (Titanium Black, 256 GB)",
      "Apple iPhone 15 (128 GB) - Black",
      "boAt Airdopes 141 Bluetooth Earbuds",
      "HP 14 Laptop Intel Core i5 (8GB / 512GB SSD)",
      "OnePlus Nord CE 4 (Celadon Marble, 128 GB)",
    ],
    "ebay.com": [
      "Nike Air Max 270 Running Shoes - Size 10",
      "Vintage Levi's 501 Jeans - 32x30",
      "Canon EOS Rebel T7 DSLR Camera Bundle",
      "Lego Star Wars Millennium Falcon Set",
      "Apple Watch Series 8 (GPS, 45mm)",
    ],
  };

  const titleList = productTitles[domain] ?? [
    "Premium Wireless Bluetooth Headphones",
    "4K Ultra HD Smart LED Television",
    "Portable Laptop Stand - Ergonomic Design",
    "Mechanical Gaming Keyboard RGB Backlit",
    "Noise Canceling Over-Ear Headphones",
  ];

  let hash = 0;
  for (let i = 0; i < url.length; i++) {
    hash = (hash << 3) ^ url.charCodeAt(i);
    hash = hash & hash;
  }
  return titleList[Math.abs(hash) % titleList.length];
}

const PRODUCT_IMAGES: Record<string, string> = {
  "headphones": "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80",
  "tv": "https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=400&q=80",
  "phone": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&q=80",
  "laptop": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&q=80",
  "watch": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80",
  "shoes": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80",
  "camera": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80",
  "keyboard": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&q=80",
  "default": "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=400&q=80",
};

function pickImage(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("headphone") || lower.includes("airpod") || lower.includes("earbud")) return PRODUCT_IMAGES.headphones;
  if (lower.includes("tv") || lower.includes("television")) return PRODUCT_IMAGES.tv;
  if (lower.includes("phone") || lower.includes("iphone") || lower.includes("galaxy")) return PRODUCT_IMAGES.phone;
  if (lower.includes("laptop") || lower.includes("macbook")) return PRODUCT_IMAGES.laptop;
  if (lower.includes("watch")) return PRODUCT_IMAGES.watch;
  if (lower.includes("shoe") || lower.includes("nike") || lower.includes("adidas")) return PRODUCT_IMAGES.shoes;
  if (lower.includes("camera") || lower.includes("canon") || lower.includes("nikon")) return PRODUCT_IMAGES.camera;
  if (lower.includes("keyboard")) return PRODUCT_IMAGES.keyboard;
  return PRODUCT_IMAGES.default;
}

export async function scrapeProduct(url: string): Promise<ScrapeResult> {
  logger.info({ url }, "Scraping product URL");
  const domain = extractDomain(url);
  const title = deterministicTitle(url, domain);
  const price = deterministicPrice(url);
  const imageUrl = pickImage(title);

  logger.info({ url, title, price }, "Using demo scrape data");
  return {
    title,
    imageUrl,
    currentPrice: price,
    currency: "USD",
    inStock: true,
    source: domain,
    isDemo: true,
  };
}
