export interface DemoProduct {
  id: string;
  title: string;
  url: string;
  source: string;
  imageUrl: string;
  currentPrice: number;
  lowestPrice: number;
  highestPrice: number;
  currency: string;
  inStock: boolean;
  isDemo: true;
  targetPrice: number | null;
  priceChangePercent: number;
  history: { date: string; fullDate: string; price: number }[];
}

function makeDays(
  baseDate: Date,
  points: { day: number; price: number }[],
): { date: string; fullDate: string; price: number }[] {
  return points.map(({ day, price }) => {
    const d = new Date(baseDate);
    d.setDate(d.getDate() - (30 - day));
    const short = d.toLocaleDateString("en-IN", { month: "short", day: "numeric" });
    const full = d.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" });
    return { date: short, fullDate: full, price };
  });
}

const base = new Date();

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "demo-1",
    title: "Apple iPhone 15 (128 GB) – Black",
    url: "https://www.amazon.in/Apple-iPhone-15-128-GB/dp/B0CHX1W1XY",
    source: "amazon.in",
    imageUrl: "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?w=600&q=80",
    currentPrice: 74999,
    lowestPrice: 70999,
    highestPrice: 79999,
    currency: "₹",
    inStock: true,
    isDemo: true,
    targetPrice: 72000,
    priceChangePercent: -6.3,
    history: makeDays(base, [
      { day: 0, price: 79999 }, { day: 2, price: 79999 }, { day: 4, price: 79499 },
      { day: 6, price: 78999 }, { day: 8, price: 78999 }, { day: 10, price: 77999 },
      { day: 12, price: 77499 }, { day: 14, price: 76999 }, { day: 16, price: 76999 },
      { day: 18, price: 75999 }, { day: 20, price: 75499 }, { day: 22, price: 74999 },
      { day: 24, price: 74499 }, { day: 26, price: 72999 }, { day: 27, price: 70999 },
      { day: 28, price: 71999 }, { day: 29, price: 73999 }, { day: 30, price: 74999 },
    ]),
  },
  {
    id: "demo-2",
    title: "Samsung 55\" Crystal 4K Smart TV (UA55CUE60BKLXL)",
    url: "https://www.flipkart.com/samsung-138-cm-55-inch-ultra-hd-4k-led-smart-tv/p/itm2c0b4c0",
    source: "flipkart.com",
    imageUrl: "https://images.unsplash.com/photo-1593359677879-a4bb92f4834b?w=600&q=80",
    currentPrice: 44999,
    lowestPrice: 41999,
    highestPrice: 56999,
    currency: "₹",
    inStock: true,
    isDemo: true,
    targetPrice: 42000,
    priceChangePercent: -21.1,
    history: makeDays(base, [
      { day: 0, price: 56999 }, { day: 3, price: 56999 }, { day: 5, price: 55499 },
      { day: 7, price: 53999 }, { day: 9, price: 52999 }, { day: 11, price: 51999 },
      { day: 13, price: 49999 }, { day: 15, price: 46999 }, { day: 17, price: 44999 },
      { day: 19, price: 41999 }, { day: 21, price: 43999 }, { day: 23, price: 44999 },
      { day: 25, price: 44999 }, { day: 27, price: 44999 }, { day: 30, price: 44999 },
    ]),
  },
  {
    id: "demo-3",
    title: "Sony WH-1000XM5 Wireless Noise Cancelling Headphones",
    url: "https://www.amazon.in/Sony-WH-1000XM5-Cancelling-Headphones-Hands-Free/dp/B09XS7JWHH",
    source: "amazon.in",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
    currentPrice: 24990,
    lowestPrice: 22990,
    highestPrice: 29990,
    currency: "₹",
    inStock: true,
    isDemo: true,
    targetPrice: 22000,
    priceChangePercent: -16.7,
    history: makeDays(base, [
      { day: 0, price: 29990 }, { day: 3, price: 29490 }, { day: 5, price: 28990 },
      { day: 7, price: 27990 }, { day: 9, price: 27490 }, { day: 11, price: 26990 },
      { day: 13, price: 25990 }, { day: 15, price: 25490 }, { day: 17, price: 24990 },
      { day: 19, price: 22990 }, { day: 21, price: 23990 }, { day: 24, price: 24490 },
      { day: 27, price: 24990 }, { day: 30, price: 24990 },
    ]),
  },
  {
    id: "demo-4",
    title: "HP Pavilion 15 Laptop (Intel Core i5-12th Gen, 16GB, 512GB SSD)",
    url: "https://www.flipkart.com/hp-core-i5-12th-gen-16-gb-512-gb-ssd-windows-11-home-hp-pavilion-15-eh3029au/p/itmXXX",
    source: "flipkart.com",
    imageUrl: "https://images.unsplash.com/photo-1611186871525-17f5aa25cbe8?w=600&q=80",
    currentPrice: 57990,
    lowestPrice: 54990,
    highestPrice: 64990,
    currency: "₹",
    inStock: true,
    isDemo: true,
    targetPrice: 55000,
    priceChangePercent: -10.8,
    history: makeDays(base, [
      { day: 0, price: 64990 }, { day: 4, price: 63990 }, { day: 7, price: 62490 },
      { day: 10, price: 61990 }, { day: 13, price: 60490 }, { day: 16, price: 59990 },
      { day: 19, price: 58990 }, { day: 22, price: 57990 }, { day: 24, price: 54990 },
      { day: 26, price: 56490 }, { day: 28, price: 57490 }, { day: 30, price: 57990 },
    ]),
  },
  {
    id: "demo-5",
    title: "Apple Watch Series 9 (GPS, 45mm) – Midnight Aluminium",
    url: "https://www.amazon.in/Apple-Watch-Series-9-GPS/dp/B0CSV944QH",
    source: "amazon.in",
    imageUrl: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80",
    currentPrice: 41999,
    lowestPrice: 39999,
    highestPrice: 44900,
    currency: "₹",
    inStock: true,
    isDemo: true,
    targetPrice: 40000,
    priceChangePercent: -6.5,
    history: makeDays(base, [
      { day: 0, price: 44900 }, { day: 4, price: 44900 }, { day: 7, price: 43999 },
      { day: 10, price: 43499 }, { day: 13, price: 42999 }, { day: 16, price: 41999 },
      { day: 19, price: 39999 }, { day: 22, price: 40999 }, { day: 25, price: 41499 },
      { day: 28, price: 41999 }, { day: 30, price: 41999 },
    ]),
  },
  {
    id: "demo-6",
    title: "boAt Airdopes 141 Bluetooth TWS Earbuds with 42H Playback",
    url: "https://www.flipkart.com/boat-airdopes-141-bluetooth-headset/p/itm6174d3c108690",
    source: "flipkart.com",
    imageUrl: "https://images.unsplash.com/photo-1590658165737-15a047b7c085?w=600&q=80",
    currentPrice: 1299,
    lowestPrice: 899,
    highestPrice: 1999,
    currency: "₹",
    inStock: true,
    isDemo: true,
    targetPrice: 1000,
    priceChangePercent: -35.0,
    history: makeDays(base, [
      { day: 0, price: 1999 }, { day: 3, price: 1799 }, { day: 6, price: 1599 },
      { day: 9, price: 1499 }, { day: 12, price: 1299 }, { day: 15, price: 1099 },
      { day: 17, price: 899 }, { day: 19, price: 999 }, { day: 22, price: 1099 },
      { day: 25, price: 1199 }, { day: 28, price: 1299 }, { day: 30, price: 1299 },
    ]),
  },
];
