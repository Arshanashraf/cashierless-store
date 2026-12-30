"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Cpu,
  Pause,
  Play,
  PlusCircle,
  ScanLine,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Users,
} from "lucide-react";
import styles from "./MeetIntelligence.module.css";

type StoreProduct = {
  id: string;
  name: string;
  description?: string;
  price: number;
  stock: number;
  category: string;
};

type MeetIntelligenceSectionProps = {
  products?: StoreProduct[];
};

type GrocerySku = {
  id: string;
  matchKey: string;
  shortName: string;
  name: string;
  category: string;
  price: number;
  image: string;
  zone: string;
  weightDelta: string;
  confidence: number;
  /** Exact bounding box coordinates (%) on /products/shelf-scene.jpg */
  bbox: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
};

type CartEntry = {
  sku: GrocerySku;
  qty: number;
  fresh?: boolean;
};

type FeedEntry = {
  id: number;
  code: string;
  time: string;
  text: string;
  teal?: boolean;
};

const BASE_GROCERY_SKUS: GrocerySku[] = [
  {
    id: "sku-milk",
    matchKey: "milk",
    shortName: "Milk",
    name: "Fresh Milk Carton (1L)",
    category: "Dairy",
    price: 3.75,
    image: "/products/milk-carton.jpg",
    zone: "Top Shelf · Left",
    weightDelta: "-1,020 g delta",
    confidence: 97,
    bbox: { left: 10.6, top: 22.8, width: 19.6, height: 26.2 },
  },
  {
    id: "sku-juice",
    matchKey: "juice",
    shortName: "Juice",
    name: "Orange Juice Bottle",
    category: "Drinks",
    price: 4.25,
    image: "/products/orange-juice.jpg",
    zone: "Top Shelf · Center",
    weightDelta: "-750 g delta",
    confidence: 96,
    bbox: { left: 41.5, top: 23.0, width: 17.6, height: 26.0 },
  },
  {
    id: "sku-cola",
    matchKey: "cola",
    shortName: "Cola",
    name: "Classic Cola Bottle",
    category: "Drinks",
    price: 2.25,
    image: "/products/cola-bottle.jpg",
    zone: "Top Shelf · Right",
    weightDelta: "-520 g delta",
    confidence: 95,
    bbox: { left: 72.1, top: 21.8, width: 17.0, height: 27.2 },
  },
  {
    id: "sku-cereal",
    matchKey: "cereal",
    shortName: "Cereal",
    name: "Honey Oats Cereal Box",
    category: "Pantry",
    price: 5.4,
    image: "/products/cereal-box.jpg",
    zone: "Bottom Shelf · Left",
    weightDelta: "-450 g delta",
    confidence: 94,
    bbox: { left: 9.2, top: 60.4, width: 19.3, height: 26.2 },
  },
  {
    id: "sku-chips",
    matchKey: "crisps",
    shortName: "Chips",
    name: "Sea Salt Chips Packet",
    category: "Snacks",
    price: 2.75,
    image: "/products/chips-packet.jpg",
    zone: "Bottom Shelf · Center-L",
    weightDelta: "-150 g delta",
    confidence: 96,
    bbox: { left: 33.8, top: 61.5, width: 19.4, height: 25.0 },
  },
  {
    id: "sku-biscuits",
    matchKey: "biscuit",
    shortName: "Biscuits",
    name: "Butter Biscuits Pack",
    category: "Bakery",
    price: 3.2,
    image: "/products/biscuits-pack.jpg",
    zone: "Bottom Shelf · Center-R",
    weightDelta: "-220 g delta",
    confidence: 93,
    bbox: { left: 58.6, top: 62.6, width: 12.9, height: 23.8 },
  },
  {
    id: "sku-chocolate",
    matchKey: "chocolate",
    shortName: "Choco",
    name: "Dark Chocolate Bar 72%",
    category: "Snacks",
    price: 3.5,
    image: "/products/chocolate-bar.jpg",
    zone: "Bottom Shelf · Right",
    weightDelta: "-100 g delta",
    confidence: 95,
    bbox: { left: 77.7, top: 66.2, width: 12.2, height: 20.2 },
  },
];

function money(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

function nowStamp(): string {
  return new Date().toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function MeetIntelligenceSection({ products }: MeetIntelligenceSectionProps) {
  const catalogConnected = Boolean(products && products.length > 0);

  // Safely overlay live DB price/name where catalog items match, while preserving real local grocery photos
  const skus = useMemo<GrocerySku[]>(() => {
    if (!products || products.length === 0) return BASE_GROCERY_SKUS;
    const used = new Set<string>();
    return BASE_GROCERY_SKUS.map((base) => {
      const pattern = new RegExp(`\\b${base.matchKey}\\b`, "i");
      const match = products.find(
        (p) => !used.has(p.id) && pattern.test(p.name)
      );
      if (!match) return base;
      used.add(match.id);
      return {
        ...base,
        id: match.id,
        name: match.name,
        price: Number(match.price),
        category: match.category,
      };
    });
  }, [products]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [phase, setPhase] = useState<"scanning" | "identified" | "added">("added");
  const [autoCycle, setAutoCycle] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [bumpTick, setBumpTick] = useState(0);

  const feedCounter = useRef(10);
  const visionRef = useRef<HTMLDivElement>(null);
  const cartPanelRef = useRef<HTMLElement>(null);
  const phaseTimerRef = useRef<number[]>([]);

  const [cart, setCart] = useState<CartEntry[]>(() => [
    { sku: BASE_GROCERY_SKUS[0], qty: 1 },
    { sku: BASE_GROCERY_SKUS[2], qty: 1 },
  ]);

  const [feed, setFeed] = useState<FeedEntry[]>([
    { id: 4, code: "CART_SYNC", time: "09:42:18", text: "Classic Cola Bottle added to #A04 cart.", teal: true },
    { id: 3, code: "SKU_MATCH", time: "09:42:17", text: "Top Shelf · Right · 95% match (sim)." },
    { id: 2, code: "CART_SYNC", time: "09:42:05", text: "Fresh Milk Carton (1L) added to #A04 cart.", teal: true },
    { id: 1, code: "SESSION_OPEN", time: "09:41:52", text: "Anonymous session #A04 initialized." },
  ]);

  // Sync initial cart prices if live catalog connects
  useEffect(() => {
    setCart([
      { sku: skus[0], qty: 1 },
      { sku: skus[2], qty: 1 },
    ]);
  }, [skus]);

  // Respect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setAutoCycle(false);
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Clean pending phase timers on unmount
  useEffect(() => {
    return () => {
      phaseTimerRef.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const launchFlyingThumbnail = useCallback(
    (sku: GrocerySku) => {
      if (reducedMotion || typeof document === "undefined") return;
      const visionEl = visionRef.current;
      const cartEl = cartPanelRef.current;
      if (!visionEl || !cartEl) return;

      const vRect = visionEl.getBoundingClientRect();
      const cRect = cartEl.getBoundingClientRect();

      // Start exactly at the center of the detected bounding box on the shelf image
      const startX = vRect.left + vRect.width * ((sku.bbox.left + sku.bbox.width / 2) / 100) - 29;
      const startY = vRect.top + vRect.height * ((sku.bbox.top + sku.bbox.height / 2) / 100) - 29;
      const endX = cRect.left + 26;
      const endY = cRect.top + Math.min(115, cRect.height * 0.42);
      const midX = (startX + endX) / 2;
      const midY = Math.min(startY, endY) - 68;

      const clone = document.createElement("img");
      clone.src = sku.image;
      clone.alt = "";
      clone.className = styles.flyingClone;
      clone.style.left = `${startX}px`;
      clone.style.top = `${startY}px`;
      document.body.appendChild(clone);

      const anim = clone.animate(
        [
          { transform: "translate(0px, 0px) scale(0.9)", opacity: 0.96 },
          {
            transform: `translate(${midX - startX}px, ${midY - startY}px) scale(1.06)`,
            opacity: 1,
            offset: 0.48,
          },
          {
            transform: `translate(${endX - startX}px, ${endY - startY}px) scale(0.58)`,
            opacity: 0.12,
          },
        ],
        {
          duration: 680,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
        }
      );

      anim.onfinish = () => clone.remove();
      window.setTimeout(() => {
        if (clone.parentNode) clone.remove();
      }, 900);
    },
    [reducedMotion]
  );

  const commitToCart = useCallback((sku: GrocerySku) => {
    setCart((prev) => {
      const existing = prev.find((e) => e.sku.id === sku.id);
      if (existing) {
        if (prev.reduce((n, x) => n + x.qty, 0) >= 8) {
          return [{ sku, qty: 1, fresh: true }];
        }
        return prev.map((e) =>
          e.sku.id === sku.id ? { ...e, qty: e.qty + 1, fresh: true } : { ...e, fresh: false }
        );
      }
      const trimmed = prev.length >= 4 ? prev.slice(1) : prev;
      return [...trimmed.map((e) => ({ ...e, fresh: false })), { sku, qty: 1, fresh: true }];
    });
    setBumpTick((t) => t + 1);

    const idA = ++feedCounter.current;
    const idB = ++feedCounter.current;
    const stamp = nowStamp();
    setFeed((prev) =>
      [
        {
          id: idB,
          code: "CART_SYNC",
          time: stamp,
          text: `${sku.name} added to #A04 cart (${money(sku.price)}).`,
          teal: true,
        },
        {
          id: idA,
          code: "DETECTED",
          time: stamp,
          text: `${sku.zone} · ${sku.confidence}% match (${sku.weightDelta}).`,
        },
        ...prev,
      ].slice(0, 5)
    );
  }, []);

  const triggerDetection = useCallback(
    (targetIdx?: number) => {
      phaseTimerRef.current.forEach((t) => window.clearTimeout(t));
      phaseTimerRef.current = [];

      const nextIdx = targetIdx ?? (activeIdx + 1) % skus.length;
      const sku = skus[nextIdx];
      setActiveIdx(nextIdx);
      setPhase("scanning");

      if (reducedMotion) {
        setPhase("added");
        commitToCart(sku);
        return;
      }

      const t1 = window.setTimeout(() => {
        setPhase("identified");
        launchFlyingThumbnail(sku);
      }, 280);

      const t2 = window.setTimeout(() => {
        setPhase("added");
        commitToCart(sku);
      }, 860);

      phaseTimerRef.current = [t1, t2];
    },
    [activeIdx, skus, reducedMotion, launchFlyingThumbnail, commitToCart]
  );

  // Subtle periodic demo cycle when enabled
  useEffect(() => {
    if (!autoCycle || reducedMotion) return;
    const timer = window.setInterval(() => {
      triggerDetection();
    }, 4400);
    return () => window.clearInterval(timer);
  }, [autoCycle, reducedMotion, triggerDetection]);

  const activeSku = skus[activeIdx] ?? skus[0];
  const totalQty = cart.reduce((sum, e) => sum + e.qty, 0);
  const totalAmount = cart.reduce((sum, e) => sum + e.qty * e.sku.price, 0);

  return (
    <section
      id="meet-the-intelligence"
      className={styles.section}
      aria-labelledby="intelligence-heading"
    >
      <div className={styles.inner}>
        {/* Section Header */}
        <header className={styles.headerRow}>
          <div className={styles.headerCopy}>
            <div className={styles.badgeRow}>
              <span className={styles.eyebrow}>
                <Cpu size={11} strokeWidth={2.2} />
                MEET THE INTELLIGENCE
              </span>
              <span className={styles.simPill}>
                <span className={styles.cyanDot} />
                Visual Recognition Demo · Simulated Telemetry
              </span>
            </div>

            <h2 id="intelligence-heading" className={styles.title}>
              Behind Every Seamless <span>Shopping Experience.</span>
            </h2>
            <p className={styles.lead}>
              Click any grocery item on the shelf below to watch SmartStore detect the
              product, verify its match, animate its thumbnail straight into the cart,
              and update the running total.
            </p>
          </div>

          <div className={styles.headerControls}>
            <button
              type="button"
              className={styles.triggerBtn}
              onClick={() => triggerDetection()}
            >
              <PlusCircle size={15} />
              Detect next product
            </button>
            <button
              type="button"
              className={styles.cycleBtn}
              onClick={() => setAutoCycle((p) => !p)}
              aria-pressed={autoCycle}
            >
              {autoCycle ? <Pause size={14} /> : <Play size={14} />}
              {autoCycle ? "Pause cycle" : "Auto cycle"}
            </button>
          </div>
        </header>

        {/* Dashboard Console Window */}
        <div className={styles.consoleShell}>
          <div className={styles.consoleTopBar}>
            <div className={styles.consoleBrand}>
              <span className={styles.consoleDots} aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>SMARTSTORE INTELLIGENCE CONSOLE</span>
            </div>
            <div className={styles.consoleMeta}>
              <span className={styles.metaTagLive}>
                {catalogConnected ? `CATALOG API · ${products?.length} ITEMS` : "CATALOG · DEMO FALLBACK"}
              </span>
              <span className={styles.metaTagSim}>DETECTION · SIMULATED</span>
            </div>
          </div>

          {/* 3-Column Bento Dashboard */}
          <div className={styles.dashboardGrid}>
            {/* Left: Realistic Shelf Detection Interface + Product Recognition Card */}
            <div className={styles.col}>
              <article className={styles.panel}>
                <div className={styles.panelHead}>
                  <h3 className={styles.panelTitle}>
                    <ScanLine size={15} strokeWidth={2} />
                    AI Product Detection
                  </h3>
                  <span className={`${styles.panelBadge} ${styles.panelBadgeActive}`}>
                    {phase === "scanning"
                      ? "SCANNING…"
                      : phase === "identified"
                      ? "MATCHED · SIM"
                      : "TRACKING · SIM"}
                  </span>
                </div>

                {/* Real Supermarket Shelf Photograph with Clickable AI Bounding Boxes */}
                <div ref={visionRef} className={styles.visionFrame}>
                  <img
                    src="/products/shelf-scene.jpg"
                    alt="Modern supermarket shelf displaying milk cartons, orange juice, cola bottles, cereal boxes, chips packets, butter biscuits, and dark chocolate bars with illustrative detection bounding boxes."
                    className={styles.shelfImage}
                  />
                  <div className={styles.shelfScrim} aria-hidden="true" />
                  <div className={styles.scanSweepLine} aria-hidden="true" />

                  <div className={styles.visionHudTop}>
                    <span className={styles.hudChip}>
                      <span className={styles.cyanDot} />
                      AISLE RACK · DEMO VIEW
                    </span>
                    <span className={styles.hudChipDark}>7 SKUs INDEXED</span>
                  </div>

                  {skus.map((sku, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={sku.id}
                        type="button"
                        aria-label={`Simulate detecting ${sku.name}`}
                        className={`${styles.shelfHitbox} ${isActive ? styles.shelfHitboxActive : ""}`}
                        style={{
                          left: `${sku.bbox.left}%`,
                          top: `${sku.bbox.top}%`,
                          width: `${sku.bbox.width}%`,
                          height: `${sku.bbox.height}%`,
                        }}
                        onClick={() => triggerDetection(idx)}
                      >
                        {isActive && (
                          <>
                            <span className={styles.bracketTL} aria-hidden="true" />
                            <span className={styles.bracketTR} aria-hidden="true" />
                            <span className={styles.bracketBL} aria-hidden="true" />
                            <span className={styles.bracketBR} aria-hidden="true" />
                            <span className={styles.bboxTag}>
                              {sku.shortName.toUpperCase()} <b>{sku.confidence}%</b>
                            </span>
                          </>
                        )}
                      </button>
                    );
                  })}

                  <div className={styles.visionHudBottom}>
                    <span className={styles.hudChipDark}>{activeSku.zone.toUpperCase()}</span>
                    <span className={styles.hudChipDark}>STATIC DEMO IMAGE · NOT A LIVE CAMERA</span>
                  </div>
                </div>

                <div className={styles.stageTip}>
                  <span>Click any product on the shelf or thumbnail below to test detection.</span>
                  <span>{activeSku.weightDelta} (sim)</span>
                </div>

                {/* Product Recognition Visualization Card */}
                <div className={styles.recogCard}>
                  <div className={styles.recogMain}>
                    <div className={styles.recogImgWrap}>
                      <img
                        src={activeSku.image}
                        alt={activeSku.name}
                        className={styles.recogImg}
                      />
                    </div>
                    <div className={styles.recogMeta}>
                      <div className={styles.recogStatusRow}>
                        <span
                          className={`${styles.recogStatusPill} ${
                            phase === "added" ? styles.recogStatusDone : ""
                          }`}
                        >
                          {phase === "scanning"
                            ? "ANALYZING"
                            : phase === "identified"
                            ? "IDENTIFIED · SIM"
                            : "ADDED TO CART"}
                        </span>
                      </div>
                      <div className={styles.recogName}>{activeSku.name}</div>
                      <div className={styles.recogSub}>
                        {activeSku.category} · {activeSku.zone}
                      </div>
                    </div>
                    <strong className={styles.recogPrice}>{money(activeSku.price)}</strong>
                  </div>

                  <div className={styles.confidenceRow}>
                    <span>Illustrative match confidence</span>
                    <span style={{ color: "#0284c7" }}>{activeSku.confidence}%</span>
                  </div>
                  <div className={styles.confidenceBar}>
                    <div
                      className={styles.confidenceFill}
                      style={{ width: `${activeSku.confidence}%` }}
                    />
                  </div>

                  {/* Thumbnail SKU Selector */}
                  <div className={styles.skuSwitchRow} role="group" aria-label="Select grocery product">
                    {skus.map((sku, idx) => (
                      <button
                        key={sku.id}
                        type="button"
                        className={idx === activeIdx ? styles.skuBtnActive : styles.skuBtn}
                        onClick={() => triggerDetection(idx)}
                        title={sku.name}
                      >
                        <img src={sku.image} alt="" className={styles.skuThumbImg} />
                        <span className={styles.skuMiniLabel}>{sku.shortName}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            </div>

            {/* Center: Automatic Cart + Customer Activity Monitor */}
            <div className={styles.col}>
              <article ref={cartPanelRef} className={styles.panel}>
                <div className={styles.panelHead}>
                  <h3 className={styles.panelTitle}>
                    <ShoppingCart size={15} strokeWidth={2} />
                    Auto-Sync Cart (#A04)
                  </h3>
                  <span
                    key={bumpTick}
                    className={`${styles.panelBadge} ${styles.panelBadgeActive} ${bumpTick > 0 ? styles.badgeBump : ""}`}
                  >
                    {totalQty} {totalQty === 1 ? "ITEM" : "ITEMS"}
                  </span>
                </div>

                <ul className={styles.cartList}>
                  {cart.map((entry) => (
                    <li
                      key={entry.sku.id}
                      className={`${styles.cartItem} ${entry.fresh ? styles.cartItemFresh : ""}`}
                    >
                      <div className={styles.cartImgWrap}>
                        <img
                          src={entry.sku.image}
                          alt={entry.sku.name}
                          className={styles.cartImg}
                        />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div className={styles.cartItemName}>{entry.sku.name}</div>
                        <span className={styles.cartItemSub}>
                          Qty {entry.qty} × {money(entry.sku.price)}
                        </span>
                      </div>
                      <strong className={styles.cartItemPrice}>
                        {money(entry.qty * entry.sku.price)}
                      </strong>
                    </li>
                  ))}
                </ul>

                <div className={styles.cartSummary}>
                  <span>Estimated total</span>
                  <strong key={`tot-${bumpTick}`} className={bumpTick > 0 ? styles.badgeBump : undefined}>
                    {money(totalAmount)}
                  </strong>
                </div>
                <div className={styles.cartFootMeta}>
                  <span>Simulated cart · No card charged</span>
                  <button
                    type="button"
                    className={styles.cartResetBtn}
                    onClick={() => {
                      setCart([{ sku: skus[0], qty: 1 }]);
                      setBumpTick((t) => t + 1);
                    }}
                  >
                    Reset
                  </button>
                </div>
              </article>

              <article className={styles.panel}>
                <div className={styles.panelHead}>
                  <h3 className={styles.panelTitle}>
                    <Users size={15} strokeWidth={2} />
                    Customer Activity Monitor
                  </h3>
                  <span className={styles.panelBadge}>ANONYMOUS</span>
                </div>

                <div className={styles.sessionRows}>
                  <div className={styles.sessionRow}>
                    <span className={styles.sessionId}>#A04</span>
                    <div className={styles.sessionInfo}>
                      <b>{activeSku.zone}</b>
                      <span>{totalQty} items in virtual cart</span>
                    </div>
                    <span className={styles.statusTagCyan}>Picking</span>
                  </div>
                  <div className={styles.sessionRow}>
                    <span className={styles.sessionId}>#B12</span>
                    <div className={styles.sessionInfo}>
                      <b>Bottom Shelf · Left</b>
                      <span>1 item in virtual cart</span>
                    </div>
                    <span className={styles.statusTagSlate}>Browsing</span>
                  </div>
                  <div className={styles.sessionRow}>
                    <span className={styles.sessionId}>#C07</span>
                    <div className={styles.sessionInfo}>
                      <b>Smart Exit Lane</b>
                      <span>Simulated receipt issued</span>
                    </div>
                    <span className={styles.statusTagTeal}>Exited</span>
                  </div>
                </div>
              </article>
            </div>

            {/* Right: System Status + Animated Activity Feed */}
            <div className={`${styles.col} ${styles.colRight}`}>
              <article className={styles.panel}>
                <div className={styles.panelHead}>
                  <h3 className={styles.panelTitle}>
                    <Sparkles size={15} strokeWidth={2} />
                    System Status
                  </h3>
                  <span className={styles.panelBadge}>HYBRID</span>
                </div>

                <div className={styles.statusGrid}>
                  <div className={styles.statusTile}>
                    <span className={styles.statusTileLabel}>Catalog API</span>
                    <span className={styles.statusTileVal}>
                      <span className={catalogConnected ? styles.tealDot : styles.cyanDot} />
                      {catalogConnected ? "Connected" : "Fallback"}
                    </span>
                  </div>
                  <div className={styles.statusTile}>
                    <span className={styles.statusTileLabel}>Database</span>
                    <span className={styles.statusTileVal}>
                      <span className={styles.tealDot} />
                      Prisma / PG
                    </span>
                  </div>
                  <div className={styles.statusTile}>
                    <span className={styles.statusTileLabel}>Vision Model</span>
                    <span className={styles.statusTileVal}>
                      <span className={styles.cyanDot} />
                      Simulated
                    </span>
                  </div>
                  <div className={styles.statusTile}>
                    <span className={styles.statusTileLabel}>Shelf Load</span>
                    <span className={styles.statusTileVal}>
                      <span className={styles.cyanDot} />
                      Conceptual
                    </span>
                  </div>
                </div>
              </article>

              <article className={styles.panel} style={{ flex: 1 }}>
                <div className={styles.panelHead}>
                  <h3 className={styles.panelTitle}>
                    <Activity size={15} strokeWidth={2} />
                    Detection Activity Feed
                  </h3>
                  <span className={styles.panelBadge}>DEMO LOG</span>
                </div>

                <ul className={styles.feedList} aria-live="polite">
                  {feed.map((entry) => (
                    <li
                      key={entry.id}
                      className={`${styles.feedItem} ${entry.teal ? styles.feedItemTeal : ""}`}
                    >
                      <div className={styles.feedTop}>
                        <span className={styles.feedCode}>{entry.code}</span>
                        <span className={styles.feedTime}>{entry.time}</span>
                      </div>
                      <span className={styles.feedText}>{entry.text}</span>
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>

          <div className={styles.consoleFooter}>
            <span className={styles.consoleFooterLeft}>
              <ShieldCheck size={14} />
              <span>
                <strong>Transparency Note:</strong> The shelf photo, bounding boxes, match
                scores, and event log are illustrative demonstrations — not a live AI camera
                feed. Matching product names and prices reuse live <code>/api/products</code> data
                when available.
              </span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
