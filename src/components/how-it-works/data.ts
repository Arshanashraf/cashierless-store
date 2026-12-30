export type StoreProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  image?: string;
};

export type DemoCartItem = {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  accent: string;
  tint: string;
  shelfLabel: string;
};

export type StepId = 1 | 2 | 3 | 4 | 5;

export type JourneyStep = {
  id: StepId;
  code: string;
  shortLabel: string;
  title: string;
  eyebrow: string;
  description: string;
  highlight: string;
  statusLabel: string;
  zoneLabel: string;
  actionSummary: string;
  waitTime: string;
  technologies: string[];
  activeCameras: number[];
  durationMs: number;
};

export const JOURNEY_STEPS: JourneyStep[] = [
  {
    id: 1,
    code: "01",
    shortLabel: "Enter Store",
    title: "Enter the Store",
    eyebrow: "SMART ENTRANCE",
    description:
      "The shopper walks right in through an open smart gate using a digital store pass. An illustrative anonymous tracking profile begins for this visit—no paper tickets or turnstile queues.",
    highlight: "Entrance sensors greet the shopper and open an active visit session.",
    statusLabel: "Entry Gate Open · Demo",
    zoneLabel: "Smart Entrance",
    actionSummary: "Check-in complete",
    waitTime: "0 sec",
    technologies: ["Smart Entry Gate", "Digital Pass Concept", "Anonymous Session ID"],
    activeCameras: [0, 1],
    durationMs: 5200,
  },
  {
    id: 2,
    code: "02",
    shortLabel: "Pick Products",
    title: "Pick Your Products",
    eyebrow: "SHELF INTERACTION",
    description:
      "Browse naturally and take items straight from the shelves. Put them in your tote or bag—there is no need to scan barcodes at every aisle or stop at a kiosk.",
    highlight: "Cold Brew Coffee is highlighted as the shopper reaches the drinks shelf.",
    statusLabel: "Item Selected · Demo",
    zoneLabel: "Aisle 02 · Drinks & Snacks",
    actionSummary: "Pickup detected",
    waitTime: "0 sec",
    technologies: ["Smart Shelf Layout", "Proximity Zone", "Item Position Map"],
    activeCameras: [1, 2],
    durationMs: 5400,
  },
  {
    id: 3,
    code: "03",
    shortLabel: "AI Detection",
    title: "AI Detection",
    eyebrow: "COMPUTER VISION CONCEPT",
    description:
      "Overhead camera illustrations and shelf-sensor concepts show how a cashierless system maps movement to the exact product picked up—using anonymous visual silhouettes, not facial recognition.",
    highlight: "Multiple camera angles triangulate the shopper and shelf interaction.",
    statusLabel: "Activity Mapped · Demo",
    zoneLabel: "Overhead Sensor Grid",
    actionSummary: "Multi-angle match",
    waitTime: "0 sec",
    technologies: ["Overhead Cameras (Concept)", "Sensor Fusion", "Weight-Delta Shelves"],
    activeCameras: [0, 1, 2, 3],
    durationMs: 5800,
  },
  {
    id: 4,
    code: "04",
    shortLabel: "Automatic Cart",
    title: "Automatic Shopping Cart",
    eyebrow: "VIRTUAL BASKET SYNC",
    description:
      "Every selected product flows straight into a live digital shopping cart on the shopper’s account. Returning an item to the shelf removes it automatically in a real deployment.",
    highlight: "Watch demonstration products animate into the floating cart preview.",
    statusLabel: "Cart Updating · Demo",
    zoneLabel: "Digital Cart Sync",
    actionSummary: "4 items itemized",
    waitTime: "0 sec",
    technologies: ["Virtual Cart Engine", "Live Event Sync", "Instant Price Lookup"],
    activeCameras: [2, 3],
    durationMs: 6600,
  },
  {
    id: 5,
    code: "05",
    shortLabel: "Walk Out",
    title: "Walk Out",
    eyebrow: "CHECKOUT-FREE EXIT",
    description:
      "When finished, the shopper simply walks through the smart exit lane. In the full concept, the visit closes automatically and an itemized digital receipt is delivered—no checkout counter required.",
    highlight: "Exit lane confirms visit completion and displays a simulated receipt summary.",
    statusLabel: "Visit Complete · Demo",
    zoneLabel: "Smart Exit Lane",
    actionSummary: "Receipt generated (sim)",
    waitTime: "0 sec",
    technologies: ["Smart Exit Lane", "Automated Billing (Sim)", "Digital Receipt"],
    activeCameras: [3, 4],
    durationMs: 5600,
  },
];

export const FALLBACK_DEMO_CART: DemoCartItem[] = [
  {
    id: "demo-cold-brew",
    name: "Cold brew coffee",
    category: "Drinks",
    price: 4.25,
    quantity: 2,
    accent: "#0284c7",
    tint: "#e0f2fe",
    shelfLabel: "Aisle 02",
  },
  {
    id: "demo-oat-milk",
    name: "Oat milk, barista",
    category: "Dairy",
    price: 3.75,
    quantity: 1,
    accent: "#0d9488",
    tint: "#ccfbf1",
    shelfLabel: "Chiller",
  },
  {
    id: "demo-sourdough",
    name: "Sourdough loaf",
    category: "Bakery",
    price: 6.0,
    quantity: 1,
    accent: "#d97706",
    tint: "#fef3c7",
    shelfLabel: "Aisle 01",
  },
  {
    id: "demo-avocados",
    name: "Avocados, ripe & ready",
    category: "Fresh produce",
    price: 4.5,
    quantity: 1,
    accent: "#16a34a",
    tint: "#dcfce7",
    shelfLabel: "Island",
  },
];

const CATEGORY_STYLE_MAP: Record<string, { accent: string; tint: string; shelfLabel: string }> = {
  drinks: { accent: "#0284c7", tint: "#e0f2fe", shelfLabel: "Aisle 02" },
  dairy: { accent: "#0d9488", tint: "#ccfbf1", shelfLabel: "Chiller" },
  bakery: { accent: "#d97706", tint: "#fef3c7", shelfLabel: "Aisle 01" },
  "fresh produce": { accent: "#16a34a", tint: "#dcfce7", shelfLabel: "Island" },
  pantry: { accent: "#4f46e5", tint: "#e0e7ff", shelfLabel: "Aisle 01" },
  snacks: { accent: "#0891b2", tint: "#cffafe", shelfLabel: "Aisle 02" },
};

/**
 * Safely selects up to 4 realistic products from the live store catalog API
 * (if loaded), falling back cleanly to static demonstration data.
 */
export function buildDemoCartItems(products?: StoreProduct[]): {
  items: DemoCartItem[];
  source: "catalog" | "demo";
} {
  if (!products || products.length === 0) {
    return { items: FALLBACK_DEMO_CART, source: "demo" };
  }

  const preferred = [
    "cold brew coffee",
    "oat milk",
    "sourdough",
    "avocados",
    "dark chocolate",
    "pink lady apples",
  ];

  const picked: StoreProduct[] = [];
  for (const term of preferred) {
    const match = products.find(
      (p) => p.name.toLowerCase().includes(term) && !picked.some((x) => x.id === p.id)
    );
    if (match) picked.push(match);
    if (picked.length === 4) break;
  }

  for (const p of products) {
    if (picked.length === 4) break;
    if (!picked.some((x) => x.id === p.id)) picked.push(p);
  }

  if (picked.length < 3) {
    return { items: FALLBACK_DEMO_CART, source: "demo" };
  }

  return {
    source: "catalog",
    items: picked.map((p, idx) => {
      const style = CATEGORY_STYLE_MAP[p.category.toLowerCase()] ?? {
        accent: "#0284c7",
        tint: "#e0f2fe",
        shelfLabel: "Main Aisle",
      };
      return {
        id: p.id,
        name: p.name,
        category: p.category,
        price: Number(p.price),
        quantity: idx === 0 ? 2 : 1,
        accent: style.accent,
        tint: style.tint,
        shelfLabel: style.shelfLabel,
      };
    }),
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);
}
