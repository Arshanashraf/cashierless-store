"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Coffee,
  Croissant,
  Leaf,
  Milk,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import { boxFaces, floorRect, iso, polylinePath, pts } from "@/components/how-it-works/isometric";
import styles from "./ScrollJourney.module.css";

type JourneyProduct = {
  id: string;
  name: string;
  category: string;
  price: number;
};

type ScrollJourneySectionProps = {
  products?: JourneyProduct[];
};

type SceneSpec = {
  id: 1 | 2 | 3 | 4 | 5;
  code: string;
  shortLabel: string;
  title: string;
  caption: string;
  detail: string;
  stateTag: string;
  zoneLabel: string;
  camScale: number;
  camTx: number;
  camTy: number;
};

const SCENES: SceneSpec[] = [
  {
    id: 1,
    code: "01",
    shortLabel: "Enter",
    title: "Enter the Store",
    caption: "Your shopping journey begins.",
    detail:
      "The smart glass entrance welcomes the shopper in and starts an anonymous illustrative visit session—no tickets, no checkout lines.",
    stateTag: "Smart Gate Active",
    zoneLabel: "ENTRANCE GATE",
    camScale: 1.04,
    camTx: 4,
    camTy: -2,
  },
  {
    id: 2,
    code: "02",
    shortLabel: "Explore",
    title: "Explore the Store",
    caption: "Explore products freely. No checkout queues.",
    detail:
      "As the shopper glides between modern aisles, floor paths illuminate their route while overhead camera illustrations maintain wide-area context.",
    stateTag: "Browsing Aisles",
    zoneLabel: "CENTRAL CORRIDOR",
    camScale: 1.07,
    camTx: 0,
    camTy: 1,
  },
  {
    id: 3,
    code: "03",
    shortLabel: "Pick Up",
    title: "Pick Your Products",
    caption: "Simply pick what you need.",
    detail:
      "Reaching for an item on Aisle 02 triggers a visual shelf-to-customer link, illustrating how movement maps directly to the selected product.",
    stateTag: "Selection Linked",
    zoneLabel: "AISLE 02 · DRINKS",
    camScale: 1.15,
    camTx: -5.5,
    camTy: 4.5,
  },
  {
    id: 4,
    code: "04",
    shortLabel: "Auto Cart",
    title: "Automatic Cart",
    caption: "Your cart updates automatically.",
    detail:
      "Selected items flow straight into the floating digital cart preview with thumbnails, quantities, unit prices, and a live running total.",
    stateTag: "Cart Syncing (Demo)",
    zoneLabel: "VIRTUAL BASKET",
    camScale: 1.06,
    camTx: -6.5,
    camTy: 1,
  },
  {
    id: 5,
    code: "05",
    shortLabel: "Walk Out",
    title: "Walk Out",
    caption: "Shopping completed. No traditional checkout required.",
    detail:
      "The shopper walks directly through the smart exit lane. In SmartStore’s concept, the visit wraps up automatically with an itemized digital receipt.",
    stateTag: "Visit Complete (Sim)",
    zoneLabel: "SMART EXIT LANE",
    camScale: 1.04,
    camTx: -4,
    camTy: -3,
  },
];

// Continuous waypoints for scrubbing customer smoothly across progress 0..1
const ROUTE_KEYFRAMES: { t: number; x: number; y: number }[] = [
  { t: 0.0, x: 0.72, y: 6.72 },
  { t: 0.2, x: 2.05, y: 6.02 },
  { t: 0.42, x: 4.45, y: 4.35 },
  { t: 0.56, x: 6.32, y: 3.82 },
  { t: 0.74, x: 6.75, y: 4.88 },
  { t: 1.0, x: 8.85, y: 7.18 },
];

function sampleRoute(progress: number): { x: number; y: number } {
  const p = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < ROUTE_KEYFRAMES.length - 1; i += 1) {
    const a = ROUTE_KEYFRAMES[i];
    const b = ROUTE_KEYFRAMES[i + 1];
    if (p >= a.t && p <= b.t) {
      const local = (p - a.t) / (b.t - a.t || 1);
      // Smoothstep easing per segment
      const ease = local * local * (3 - 2 * local);
      return {
        x: a.x + (b.x - a.x) * ease,
        y: a.y + (b.y - a.y) * ease,
      };
    }
  }
  const last = ROUTE_KEYFRAMES[ROUTE_KEYFRAMES.length - 1];
  return { x: last.x, y: last.y };
}

function money(n: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

const DEFAULT_CART = [
  { id: "j1", name: "Cold brew coffee", category: "Drinks", price: 4.25, qty: 2, tint: "#e0f2fe", accent: "#0284c7" },
  { id: "j2", name: "Oat milk, barista", category: "Dairy", price: 3.75, qty: 1, tint: "#ccfbf1", accent: "#0d9488" },
  { id: "j3", name: "Sourdough loaf", category: "Bakery", price: 6.0, qty: 1, tint: "#fef3c7", accent: "#d97706" },
  { id: "j4", name: "Avocados, ripe & ready", category: "Fresh produce", price: 4.5, qty: 1, tint: "#dcfce7", accent: "#16a34a" },
];

function Thumb({ category, tint, accent }: { category: string; tint: string; accent: string }) {
  const c = category.toLowerCase();
  const Icon = c.includes("drink") || c.includes("coffee")
    ? Coffee
    : c.includes("dairy")
    ? Milk
    : c.includes("bakery")
    ? Croissant
    : Leaf;
  return (
    <span className={styles.cartThumb} style={{ background: tint, color: accent }}>
      <Icon size={13} strokeWidth={1.9} />
    </span>
  );
}

export default function ScrollJourneySection({ products }: ScrollJourneySectionProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const cartItems = useMemo(() => {
    if (!products || products.length < 3) return DEFAULT_CART;
    const desired = ["cold brew", "oat milk", "sourdough", "avocados"];
    const picked: typeof DEFAULT_CART = [];
    const palette = [
      { tint: "#e0f2fe", accent: "#0284c7" },
      { tint: "#ccfbf1", accent: "#0d9488" },
      { tint: "#fef3c7", accent: "#d97706" },
      { tint: "#dcfce7", accent: "#16a34a" },
    ];
    desired.forEach((key, idx) => {
      const m = products.find((p) => p.name.toLowerCase().includes(key));
      if (m) {
        picked.push({
          id: m.id,
          name: m.name,
          category: m.category,
          price: Number(m.price),
          qty: idx === 0 ? 2 : 1,
          ...palette[idx % palette.length],
        });
      }
    });
    return picked.length >= 3 ? picked : DEFAULT_CART;
  }, [products]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = trackRef.current;
      if (!el || window.innerWidth <= 960) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const raw = (-rect.top + 70) / scrollable;
      setProgress(Math.max(0, Math.min(1, raw)));
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const sceneIndex = progress < 0.2 ? 0 : progress < 0.42 ? 1 : progress < 0.62 ? 2 : progress < 0.82 ? 3 : 4;
  const activeScene = SCENES[sceneIndex];

  const shopperWorld = sampleRoute(progress);
  const [sx, sy] = iso(shopperWorld.x, shopperWorld.y, 0);

  // Number of cart items revealed scales smoothly during Scene 04
  const cartVisibleCount =
    sceneIndex < 3
      ? 0
      : sceneIndex > 3
      ? cartItems.length
      : Math.max(1, Math.min(cartItems.length, Math.ceil(((progress - 0.61) / 0.19) * cartItems.length)));

  const shownCart = cartItems.slice(0, cartVisibleCount);
  const cartTotal = shownCart.reduce((acc, i) => acc + i.price * i.qty, 0);
  const fullTotal = cartItems.reduce((acc, i) => acc + i.price * i.qty, 0);

  const jumpToScene = (idx: number) => {
    const targetProgress = [0.06, 0.31, 0.52, 0.72, 0.94][idx] ?? 0;
    setProgress(targetProgress);
    const el = trackRef.current;
    if (el && window.innerWidth > 960) {
      const scrollable = el.offsetHeight - window.innerHeight;
      const top = el.offsetTop - 70 + scrollable * targetProgress;
      window.scrollTo({ top, behavior: reducedMotion ? "auto" : "smooth" });
    }
  };

  // Isometric scene geometry
  const W = 10;
  const D = 8;
  const floorTop = pts([iso(0, 0, 0), iso(W, 0, 0), iso(W, D, 0), iso(0, D, 0)]);
  const floorLeft = pts([iso(0, D, 0), iso(W, D, 0), iso(W, D, -0.32), iso(0, D, -0.32)]);
  const floorRight = pts([iso(W, D, 0), iso(W, 0, 0), iso(W, 0, -0.32), iso(W, D, -0.32)]);
  const wallLeft = pts([iso(0, 0, 0), iso(0, D, 0), iso(0, D, 3.0), iso(0, 0, 3.0)]);
  const wallRight = pts([iso(0, 0, 0), iso(W, 0, 0), iso(W, 0, 3.0), iso(0, 0, 3.0)]);

  const aisle1 = boxFaces(2.0, 2.0, 0, 2.8, 0.85, 1.55);
  const aisle2 = boxFaces(5.6, 2.0, 0, 3.0, 0.85, 1.55);
  const island = boxFaces(3.0, 5.9, 0, 2.1, 0.92, 0.72);
  const heroItemLift = activeScene.id === 3 ? 0.22 : activeScene.id === 4 ? 0.14 : 0;
  const heroItem = boxFaces(6.72, 2.55, 1.05 + heroItemLift, 0.4, 0.3, 0.38);
  const heroItemTop = iso(6.92, 2.7, 1.48 + heroItemLift);

  const entryPillarA = boxFaces(0.5, 5.45, 0, 0.22, 0.25, 1.18);
  const entryPillarB = boxFaces(0.5, 7.05, 0, 0.22, 0.25, 1.18);
  const exitPillarA = boxFaces(7.6, 6.62, 0, 0.24, 0.22, 1.2);
  const exitPillarB = boxFaces(9.02, 7.36, 0, 0.24, 0.22, 1.2);
  const exitArch = boxFaces(7.6, 6.94, 1.2, 1.66, 0.2, 0.16);

  const routePath = polylinePath(ROUTE_KEYFRAMES.map((k) => [k.x, k.y, 0.03]));
  const cam1 = iso(1.75, 5.4, 3.22);
  const cam2 = iso(4.4, 3.8, 3.22);
  const cam3 = iso(6.65, 3.75, 3.22);
  const cam4 = iso(8.2, 6.0, 3.22);

  return (
    <section
      id="shopping-journey"
      ref={trackRef}
      className={styles.track}
      aria-labelledby="journey-heading"
    >
      <div className={styles.stickyFrame}>
        <div className={styles.inner}>
          {/* Left Narrative & Scroll Progress */}
          <div className={styles.storyCol}>
            <div className={styles.eyebrowRow}>
              <span className={styles.eyebrow}>
                <Sparkles size={11} strokeWidth={2.2} />
                YOUR SHOPPING JOURNEY
              </span>
              <span className={styles.scrollHint}>Scroll to explore</span>
            </div>

            <h2 id="journey-heading" className={styles.sectionHeading}>
              One continuous walk, <span>five smart moments.</span>
            </h2>

            <article className={styles.activeSceneCard} aria-live="polite">
              <div className={styles.sceneMetaRow}>
                <span className={styles.sceneNumPill}>SCENE {activeScene.code} / 05</span>
                <span className={styles.sceneStateTag}>
                  <span className={styles.sceneStateDot} />
                  {activeScene.stateTag}
                </span>
              </div>

              <h3 className={styles.sceneHeadline}>{activeScene.title}</h3>
              <p className={styles.sceneCaption}>“{activeScene.caption}”</p>
              <p className={styles.sceneDetail}>{activeScene.detail}</p>
            </article>

            {/* Progress & Scene Selector */}
            <div className={styles.progressWrap}>
              <div className={styles.progressOuter} aria-hidden="true">
                <div
                  className={styles.progressFill}
                  style={{ width: `${Math.max(4, progress * 100)}%` }}
                />
              </div>

              <div className={styles.sceneDots} role="tablist" aria-label="Shopping journey scenes">
                {SCENES.map((s, idx) => {
                  const active = s.id === activeScene.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`${styles.sceneDotBtn} ${active ? styles.sceneDotActive : ""}`}
                      onClick={() => jumpToScene(idx)}
                    >
                      <span className={styles.sceneDotNum}>{s.code}</span>
                      <span className={styles.sceneDotLabel}>{s.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Sticky Isometric Stage */}
          <div className={styles.stageWrap}>
            <div className={styles.stageTopBar}>
              <span className={styles.stageTopLeft}>
                <span className={styles.sceneStateDot} />
                {activeScene.zoneLabel}
              </span>
              <span>SCROLL {Math.round(progress * 100)}%</span>
            </div>

            <div className={styles.stageViewport}>
              <div
                className={styles.cameraLayer}
                style={
                  reducedMotion
                    ? undefined
                    : {
                        transform: `scale(${activeScene.camScale}) translate(${activeScene.camTx}%, ${activeScene.camTy}%)`,
                      }
                }
              >
                <svg
                  viewBox="0 0 920 540"
                  className={styles.sceneSvg}
                  role="img"
                  aria-label="Scroll-driven isometric smart store journey showing entrance, exploration, product selection, automated cart, and exit."
                >
                  <defs>
                    <linearGradient id="jFloor" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#edf3fa" />
                    </linearGradient>
                    <linearGradient id="jCone" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.01" />
                    </linearGradient>
                  </defs>

                  {/* Floor slab & grid */}
                  <polygon points={floorLeft} fill="#d7e2ee" stroke="#cbd5e1" strokeWidth="0.6" />
                  <polygon points={floorRight} fill="#c3d2e3" stroke="#b6c6d9" strokeWidth="0.6" />
                  <polygon points={floorTop} fill="url(#jFloor)" stroke="#cbd5e1" strokeWidth="0.9" />

                  <g stroke="#e3ebf4" strokeWidth="0.8">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((gx) => {
                      const [a, b] = iso(gx, 0, 0);
                      const [c, d] = iso(gx, D, 0);
                      return <line key={`jgx-${gx}`} x1={a} y1={b} x2={c} y2={d} />;
                    })}
                    {[1, 2, 3, 4, 5, 6, 7].map((gy) => {
                      const [a, b] = iso(0, gy, 0);
                      const [c, d] = iso(W, gy, 0);
                      return <line key={`jgy-${gy}`} x1={a} y1={b} x2={c} y2={d} />;
                    })}
                  </g>

                  {/* Walls */}
                  <polygon points={wallLeft} fill="#f8fbff" stroke="#cbd5e1" strokeWidth="0.9" />
                  <polygon points={wallRight} fill="#eef4fa" stroke="#cbd5e1" strokeWidth="0.9" />

                  {/* Floor zone highlights */}
                  <polygon
                    points={floorRect(0.5, 5.2, 2.0, 2.25, 0.015)}
                    fill={activeScene.id === 1 ? "rgba(6,182,212,0.18)" : "rgba(6,182,212,0.04)"}
                    stroke={activeScene.id === 1 ? "#0284c7" : "#bae6fd"}
                    strokeWidth={activeScene.id === 1 ? 1.8 : 0.8}
                  />
                  <polygon
                    points={floorRect(5.5, 3.0, 2.4, 1.55, 0.015)}
                    fill={activeScene.id === 3 ? "rgba(6,182,212,0.18)" : "rgba(6,182,212,0.04)"}
                    stroke={activeScene.id === 3 ? "#0284c7" : "#bae6fd"}
                    strokeWidth={activeScene.id === 3 ? 1.8 : 0.8}
                  />
                  <polygon
                    points={floorRect(7.1, 5.65, 2.45, 2.05, 0.015)}
                    fill={activeScene.id === 5 ? "rgba(13,148,136,0.18)" : "rgba(13,148,136,0.04)"}
                    stroke={activeScene.id === 5 ? "#0d9488" : "#99f6e4"}
                    strokeWidth={activeScene.id === 5 ? 1.9 : 0.8}
                  />

                  {/* Route base + progress-scrubbed glowing route */}
                  <path d={routePath} fill="none" stroke="#cbd5e1" strokeWidth="2.5" strokeDasharray="5 7" strokeLinecap="round" />
                  <path
                    d={routePath}
                    fill="none"
                    stroke={activeScene.id === 5 ? "#0d9488" : "#06b6d4"}
                    strokeWidth="3.4"
                    strokeDasharray="1000"
                    strokeDashoffset={1000 - progress * 1000}
                    strokeLinecap="round"
                  />

                  {/* Aisles */}
                  <g>
                    <polygon points={aisle1.left} fill={activeScene.id === 2 ? "#e0f2fe" : "#dce5f0"} stroke={activeScene.id === 2 ? "#38bdf8" : "#cbd5e1"} strokeWidth="0.8" />
                    <polygon points={aisle1.right} fill="#cbd5e1" />
                    <polygon points={aisle1.top} fill={activeScene.id === 2 ? "#0284c7" : "#1e293b"} />

                    <polygon points={aisle2.left} fill={activeScene.id === 3 ? "#e0f2fe" : "#dce5f0"} stroke={activeScene.id === 3 ? "#0284c7" : "#cbd5e1"} strokeWidth="1" />
                    <polygon points={aisle2.right} fill="#cbd5e1" />
                    <polygon points={aisle2.top} fill={activeScene.id === 3 ? "#0284c7" : "#1e293b"} />
                  </g>

                  {/* Highlighted product box on Aisle 02 */}
                  <g>
                    <polygon points={heroItem.left} fill={activeScene.id >= 3 ? "#06b6d4" : "#38bdf8"} stroke="#0284c7" strokeWidth="1.2" />
                    <polygon points={heroItem.right} fill="#0284c7" />
                    <polygon points={heroItem.top} fill="#a5f3fc" stroke="#0284c7" strokeWidth="1" />
                  </g>

                  {/* Center Produce Island */}
                  <g>
                    <polygon points={island.left} fill="#dbe5f0" stroke="#cbd5e1" strokeWidth="0.6" />
                    <polygon points={island.right} fill="#c8d6e6" />
                    <polygon points={island.top} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
                  </g>

                  {/* Hero Customer (scrubbed continuously along floor route!) */}
                  <g transform={`translate(${sx}, ${sy})`}>
                    <ellipse cx="0" cy="2" rx="22" ry="10.5" fill="rgba(6,182,212,0.16)" stroke={activeScene.id === 5 ? "#0d9488" : "#06b6d4"} strokeWidth="1.8" />
                    <rect x="-4.5" y="-21" width="9" height="19" rx="3" fill="#0f172a" />
                    <path d="M-8 -19 C-8 -32 -6 -39 0 -39.5 C6 -39 8 -32 8 -19 Z" fill="#1e3a8a" stroke="#bae6fd" strokeWidth="0.9" />
                    <circle cx="0" cy="-46.5" r="6.8" fill="#f1c7a7" />
                    <path d="M-6.8 -47.5 C-6.4 -54 6.4 -54 6.8 -47.5 Z" fill="#0f172a" />
                    <rect x="9.5" y="-23" width="12.5" height="13.5" rx="2" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.1" />
                    <rect x="-17" y="-59" width="34" height="63" rx="3" fill="rgba(6,182,212,0.05)" stroke="#06b6d4" strokeWidth="1.2" strokeDasharray="4 3" />
                    <g transform="translate(0, -70)">
                      <rect x="-32" y="-11" width="64" height="16" rx="8" fill="#0f172a" />
                      <circle cx="-22" cy="-3" r="2.6" fill={activeScene.id === 5 ? "#2dd4bf" : "#22d3ee"} />
                      <text x="5" y="0" textAnchor="middle" fill="#ffffff" fontSize="7.2" fontWeight="700" fontFamily="system-ui, sans-serif">
                        {activeScene.id === 5 ? "COMPLETE" : `SCENE ${activeScene.code}`}
                      </text>
                    </g>
                  </g>

                  {/* Smart Entry & Exit Gates */}
                  <g>
                    <polygon points={entryPillarA.right} fill={activeScene.id === 1 ? "#0284c7" : "#475569"} />
                    <polygon points={entryPillarA.left} fill="#e2e8f0" />
                    <polygon points={entryPillarB.right} fill={activeScene.id === 1 ? "#0284c7" : "#475569"} />
                    <polygon points={entryPillarB.left} fill="#e2e8f0" />

                    <polygon points={exitPillarA.right} fill={activeScene.id === 5 ? "#0d9488" : "#334155"} />
                    <polygon points={exitPillarA.left} fill="#e2e8f0" />
                    <polygon points={exitPillarB.right} fill={activeScene.id === 5 ? "#0d9488" : "#334155"} />
                    <polygon points={exitPillarB.left} fill="#e2e8f0" />
                    <polygon points={exitArch.left} fill={activeScene.id === 5 ? "#0f766e" : "#1e293b"} />
                    <polygon points={exitArch.top} fill={activeScene.id === 5 ? "#99f6e4" : "#cbd5e1"} />
                  </g>

                  {/* Overhead AI Cameras + Active Cones */}
                  <g>
                    {[
                      { id: 1, pos: cam1 },
                      { id: 2, pos: cam2 },
                      { id: 3, pos: cam3 },
                      { id: 4, pos: cam4 },
                    ].map((cam) => {
                      const active =
                        (activeScene.id === 1 && cam.id === 1) ||
                        (activeScene.id === 2 && (cam.id === 2 || cam.id === 3)) ||
                        (activeScene.id === 3 && (cam.id === 2 || cam.id === 3)) ||
                        (activeScene.id === 4 && cam.id === 3) ||
                        (activeScene.id === 5 && cam.id === 4);
                      return (
                        <g key={`jcam-${cam.id}`}>
                          {active && (
                            <>
                              <polygon
                                points={`${cam.pos[0]},${cam.pos[1] + 4} ${sx - 26},${sy - 16} ${sx + 26},${sy - 16}`}
                                fill="url(#jCone)"
                              />
                              <line
                                x1={cam.pos[0]}
                                y1={cam.pos[1] + 5}
                                x2={sx}
                                y2={sy - 28}
                                stroke="#0284c7"
                                strokeWidth="1.2"
                                strokeDasharray="4 3"
                                className={styles.dashFlow}
                              />
                            </>
                          )}
                          <rect x={cam.pos[0] - 8} y={cam.pos[1] - 4} width="16" height="8" rx="3" fill={active ? "#0f172a" : "#64748b"} stroke="#fff" strokeWidth="1" />
                          <circle cx={cam.pos[0]} cy={cam.pos[1] + 4} r="2.7" fill={active ? "#22d3ee" : "#cbd5e1"} />
                        </g>
                      );
                    })}
                  </g>

                  {/* Scene 03 Product -> Customer visual tether */}
                  {activeScene.id === 3 && (
                    <g>
                      <line
                        x1={heroItemTop[0]}
                        y1={heroItemTop[1]}
                        x2={sx}
                        y2={sy - 34}
                        stroke="#0284c7"
                        strokeWidth="2"
                        strokeDasharray="4 3"
                        className={styles.dashFlow}
                      />
                      <circle cx={heroItemTop[0]} cy={heroItemTop[1]} r="6" fill="#06b6d4" stroke="#fff" strokeWidth="1.6" />
                    </g>
                  )}

                  {/* Scene 04 Flying arc from shelf into Digital Cart */}
                  {activeScene.id === 4 && (
                    <g>
                      <path
                        d={`M ${heroItemTop[0]} ${heroItemTop[1]} Q 690 155 765 185`}
                        fill="none"
                        stroke="#0284c7"
                        strokeWidth="2"
                        strokeDasharray="5 5"
                        className={styles.dashFlow}
                      />
                      <path
                        d={`M ${sx + 10} ${sy - 26} Q 680 230 765 220`}
                        fill="none"
                        stroke="#0d9488"
                        strokeWidth="1.8"
                        strokeDasharray="5 5"
                        className={styles.dashFlow}
                      />
                    </g>
                  )}
                </svg>
              </div>

              {/* Scene 04 Floating Digital Cart synchronized to scroll progress */}
              <aside className={`${styles.cartOverlay} ${activeScene.id === 4 ? styles.cartOverlayOpen : ""}`} aria-hidden={activeScene.id !== 4}>
                <div className={styles.cartHead}>
                  <span className={styles.cartTitle}>
                    <ShoppingCart size={13} color="#0284c7" />
                    Digital Cart
                  </span>
                  <span className={styles.cartDemo}>SIMULATED</span>
                </div>
                <ul className={styles.cartRows}>
                  {shownCart.map((item) => (
                    <li key={item.id} className={styles.cartRow}>
                      <Thumb category={item.category} tint={item.tint} accent={item.accent} />
                      <div style={{ minWidth: 0 }}>
                        <div className={styles.cartName}>{item.name}</div>
                        <span className={styles.cartQty}>
                          Qty {item.qty} × {money(item.price)}
                        </span>
                      </div>
                      <strong className={styles.cartPrice}>{money(item.price * item.qty)}</strong>
                    </li>
                  ))}
                </ul>
                <div className={styles.cartFoot}>
                  <span>Running total</span>
                  <strong>{money(cartTotal)}</strong>
                </div>
              </aside>

              {/* Scene 05 Digital Receipt Summary */}
              <aside className={`${styles.receiptOverlay} ${activeScene.id === 5 ? styles.receiptOverlayOpen : ""}`} aria-hidden={activeScene.id !== 5}>
                <div className={styles.receiptHead}>
                  <span className={styles.receiptIcon}>
                    <CheckCircle2 size={16} />
                  </span>
                  <div>
                    <b>Shopping Completed</b>
                    <small>No checkout counter required</small>
                  </div>
                </div>
                <div className={styles.receiptBody}>
                  <span>Demo receipt · Simulated</span>
                  <strong>{money(fullTotal)}</strong>
                </div>
              </aside>
            </div>

            <div className={styles.stageDisclaimer}>
              <span>Scroll storytelling preview · Illustrative camera &amp; cart simulation</span>
              <span>Scene {activeScene.code} of 05</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
