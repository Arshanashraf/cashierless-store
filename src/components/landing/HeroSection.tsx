"use client";

import { ArrowDownRight, ArrowRight, CheckCircle2, ShoppingCart, Sparkles } from "lucide-react";
import { boxFaces, floorRect, iso, polylinePath, pts } from "@/components/how-it-works/isometric";
import styles from "./Landing.module.css";

type HeroSectionProps = {
  productCount: number;
  onExploreStore: () => void;
  onSeeHowItWorks: () => void;
};

function MiniBox({
  x,
  y,
  z,
  w,
  d,
  h,
  top,
  left,
  right,
  highlight = false,
}: {
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  top: string;
  left: string;
  right: string;
  highlight?: boolean;
}) {
  const f = boxFaces(x, y, z, w, d, h);
  return (
    <g>
      <polygon points={f.left} fill={left} stroke={highlight ? "#0284c7" : "#cbd5e1"} strokeWidth={highlight ? 1.1 : 0.4} />
      <polygon points={f.right} fill={right} stroke={highlight ? "#0284c7" : "#cbd5e1"} strokeWidth={highlight ? 1.1 : 0.4} />
      <polygon points={f.top} fill={top} stroke={highlight ? "#0284c7" : "#e2e8f0"} strokeWidth={highlight ? 1.1 : 0.4} />
    </g>
  );
}

export default function HeroSection({
  productCount,
  onExploreStore,
  onSeeHowItWorks,
}: HeroSectionProps) {
  // Compact isometric smart supermarket preview (x: 0..8, y: 0..6.5)
  const W = 8;
  const D = 6.5;
  const floorTop = pts([iso(0, 0, 0), iso(W, 0, 0), iso(W, D, 0), iso(0, D, 0)]);
  const floorLeft = pts([iso(0, D, 0), iso(W, D, 0), iso(W, D, -0.32), iso(0, D, -0.32)]);
  const floorRight = pts([iso(W, D, 0), iso(W, 0, 0), iso(W, 0, -0.32), iso(W, D, -0.32)]);
  const wallLeft = pts([iso(0, 0, 0), iso(0, D, 0), iso(0, D, 2.75), iso(0, 0, 2.75)]);
  const wallRight = pts([iso(0, 0, 0), iso(W, 0, 0), iso(W, 0, 2.75), iso(0, 0, 2.75)]);

  // Shelves
  const shelfA = boxFaces(1.4, 1.4, 0, 2.5, 0.78, 1.38);
  const shelfB = boxFaces(4.5, 1.4, 0, 2.5, 0.78, 1.38);
  const island = boxFaces(2.1, 4.1, 0, 2.1, 0.9, 0.68);

  // Entry & Exit smart gates
  const entryA = boxFaces(0.35, 4.2, 0, 0.22, 0.24, 1.05);
  const entryB = boxFaces(0.35, 5.65, 0, 0.22, 0.24, 1.05);
  const exitA = boxFaces(6.1, 5.35, 0, 0.22, 0.22, 1.08);
  const exitB = boxFaces(7.3, 5.95, 0, 0.22, 0.22, 1.08);

  // Tracking route
  const heroPath = polylinePath([
    [0.5, 5.1, 0.03],
    [1.8, 4.4, 0.03],
    [3.5, 3.25, 0.03],
    [5.2, 3.1, 0.03],
    [6.1, 4.4, 0.03],
    [6.95, 5.75, 0.03],
  ]);

  // Overhead cameras
  const cam1 = iso(1.9, 3.9, 2.95);
  const cam2 = iso(4.8, 2.8, 2.95);
  const cam3 = iso(6.4, 4.5, 2.95);

  const shopper = iso(4.95, 3.12, 0);
  const shopper2 = iso(1.95, 4.75, 0);
  const signPos = iso(4.0, 0.03, 2.02);

  return (
    <section className={styles.hero} aria-labelledby="hero-heading">
      <div className={styles.heroGrid}>
        {/* Left Copy Column */}
        <div className={styles.heroCopy}>
          <div className={styles.badgeRow}>
            <span className={styles.eyebrow}>
              <Sparkles size={12} strokeWidth={2} />
              AI-POWERED CASHIERLESS STORE
            </span>
            <span className={styles.metaPill}>
              <span className={styles.cyanDot} />
              Live Web MVP + Concept Demo
            </span>
          </div>

          <h1 id="hero-heading" className={styles.heroTitle}>
            Walk In. Pick Up.
            <br />
            <span className={styles.heroTitleAccent}>Walk Out.</span>
          </h1>

          <p className={styles.heroLead}>
            Experience a smarter way to shop with intelligent product detection,
            automated shopping carts, and seamless checkout-free shopping.
          </p>

          <div className={styles.heroActions}>
            <button type="button" className={styles.btnPrimary} onClick={onExploreStore}>
              Explore the store
              <ArrowRight size={16} />
            </button>
            <button type="button" className={styles.btnSecondary} onClick={onSeeHowItWorks}>
              See how it works
              <ArrowDownRight size={15} />
            </button>
          </div>

          <div className={styles.heroStats}>
            <div className={styles.heroStat}>
              <strong>0 sec</strong>
              <span>Checkout queue concept</span>
            </div>
            <div className={styles.heroStat}>
              <strong>{productCount > 0 ? `${productCount} items` : "12 items"}</strong>
              <span>Live store catalog</span>
            </div>
            <div className={styles.heroStat}>
              <strong>Simulated</strong>
              <span>Vision &amp; payment preview</span>
            </div>
          </div>
        </div>

        {/* Right Layered Isometric Smart Supermarket Stage */}
        <div className={styles.heroStage}>
          <div className={styles.heroStageBar}>
            <span className={styles.heroStageBarLeft}>
              <span className={styles.cyanDot} />
              SMARTSTORE ARCHITECTURE PREVIEW
            </span>
            <span>CONCEPT · DEMO</span>
          </div>

          <div className={styles.heroChipTop}>
            <CheckCircle2 size={13} color="#22d3ee" />
            <span>Anonymous tracking concept</span>
          </div>

          <svg
            viewBox="108 42 630 430"
            className={styles.heroSvg}
            role="img"
            aria-label="Isometric smart supermarket visualization showing shelves, overhead cameras, tracking path, shoppers, and floating digital cart."
          >
            <defs>
              <linearGradient id="heroFloor" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#eef4fa" />
              </linearGradient>
              <linearGradient id="heroFov" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Floor slab */}
            <polygon points={floorLeft} fill="#d7e2ee" stroke="#cbd5e1" strokeWidth="0.6" />
            <polygon points={floorRight} fill="#c3d2e3" stroke="#b6c6d9" strokeWidth="0.6" />
            <polygon points={floorTop} fill="url(#heroFloor)" stroke="#cbd5e1" strokeWidth="0.9" />

            {/* Clean floor grid */}
            <g stroke="#e4ecf5" strokeWidth="0.8">
              {[1, 2, 3, 4, 5, 6, 7].map((gx) => {
                const [a, b] = iso(gx, 0, 0);
                const [c, d] = iso(gx, D, 0);
                return <line key={`hgx-${gx}`} x1={a} y1={b} x2={c} y2={d} />;
              })}
              {[1, 2, 3, 4, 5, 6].map((gy) => {
                const [a, b] = iso(0, gy, 0);
                const [c, d] = iso(W, gy, 0);
                return <line key={`hgy-${gy}`} x1={a} y1={b} x2={c} y2={d} />;
              })}
            </g>

            {/* Entry & Exit Zone pads */}
            <polygon points={floorRect(0.35, 4.1, 1.5, 1.85, 0.015)} fill="rgba(6, 182, 212, 0.10)" stroke="#7dd3fc" strokeWidth="1" strokeDasharray="4 3" />
            <polygon points={floorRect(5.8, 4.9, 1.85, 1.45, 0.015)} fill="rgba(13, 148, 136, 0.10)" stroke="#5eead4" strokeWidth="1" strokeDasharray="4 3" />

            {/* Cutaway walls */}
            <polygon points={wallLeft} fill="#f8fbff" stroke="#cbd5e1" strokeWidth="0.9" />
            <polygon points={wallRight} fill="#eef4fa" stroke="#cbd5e1" strokeWidth="0.9" />

            {/* Wall Brand Sign */}
            <g transform={`translate(${signPos[0]}, ${signPos[1]}) skewY(27.8)`}>
              <rect x="-46" y="-12" width="92" height="21" rx="4" fill="#0f172a" />
              <circle cx="-34" cy="-1.5" r="2.6" fill="#22d3ee" />
              <text x="5" y="1.8" textAnchor="middle" fill="#ffffff" fontSize="8.2" fontWeight="700" letterSpacing="1.3" fontFamily="system-ui, sans-serif">
                SMARTSTORE
              </text>
            </g>

            {/* Animated Tracking Path */}
            <path
              d={heroPath}
              fill="none"
              stroke="#06b6d4"
              strokeWidth="3"
              strokeDasharray="8 6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={styles.heroDashFlow}
            />

            {/* Shelf A (Bakery/Produce) */}
            <g>
              <polygon points={shelfA.left} fill="#dbe5f0" stroke="#cbd5e1" strokeWidth="0.5" />
              <polygon points={shelfA.right} fill="#cbd5e1" stroke="#cbd5e1" strokeWidth="0.5" />
              <polygon points={shelfA.top} fill="#0f172a" stroke="#0f172a" strokeWidth="0.5" />
              <MiniBox x={1.65} y={1.85} z={0.45} w={0.42} d={0.32} h={0.34} top="#fde68a" left="#f59e0b" right="#d97706" />
              <MiniBox x={2.25} y={1.85} z={0.45} w={0.42} d={0.32} h={0.38} top="#bae6fd" left="#38bdf8" right="#0284c7" />
              <MiniBox x={2.85} y={1.85} z={0.45} w={0.42} d={0.32} h={0.31} top="#bbf7d0" left="#4ade80" right="#16a34a" />
            </g>

            {/* Shelf B (Drinks/Highlighted) */}
            <g>
              <polygon points={shelfB.left} fill="#e0f2fe" stroke="#38bdf8" strokeWidth="0.8" />
              <polygon points={shelfB.right} fill="#bae6fd" stroke="#38bdf8" strokeWidth="0.8" />
              <polygon points={shelfB.top} fill="#0284c7" stroke="#0369a1" strokeWidth="0.6" />
              <MiniBox x={4.75} y={1.85} z={0.45} w={0.4} d={0.32} h={0.36} top="#e0f2fe" left="#38bdf8" right="#0284c7" highlight />
              <MiniBox x={5.3} y={1.85} z={0.45} w={0.4} d={0.32} h={0.32} top="#ccfbf1" left="#2dd4bf" right="#0d9488" />
              <MiniBox x={5.85} y={1.85} z={0.45} w={0.4} d={0.32} h={0.38} top="#e0e7ff" left="#818cf8" right="#4f46e5" />
            </g>

            {/* Secondary ambient shopper */}
            <g transform={`translate(${shopper2[0]}, ${shopper2[1]})`} opacity="0.82">
              <ellipse cx="0" cy="2" rx="12" ry="5.5" fill="rgba(15,23,42,0.12)" />
              <rect x="-4" y="-20" width="8" height="18" rx="3" fill="#64748b" />
              <path d="M-7 -18 C-7 -30 -5 -36 0 -36.5 C5 -36 7 -30 7 -18 Z" fill="#94a3b8" />
              <circle cx="0" cy="-43" r="6" fill="#ecc4a7" />
              <path d="M-6 -44 C-5 -50 5 -50 6 -44 Z" fill="#475569" />
            </g>

            {/* Hero Tracked Shopper */}
            <g transform={`translate(${shopper[0]}, ${shopper[1]})`}>
              <ellipse cx="0" cy="2" rx="22" ry="10.5" fill="rgba(6, 182, 212, 0.14)" stroke="#06b6d4" strokeWidth="1.6" />
              <rect x="-4.5" y="-21" width="9" height="19" rx="3" fill="#0f172a" />
              <path d="M-8 -19 C-8 -32 -6 -39 0 -39.5 C6 -39 8 -32 8 -19 Z" fill="#1e3a8a" stroke="#bae6fd" strokeWidth="0.9" />
              <circle cx="0" cy="-46.5" r="6.5" fill="#f1c7a7" />
              <path d="M-6.5 -47.5 C-6 -54 6 -54 6.5 -47.5 Z" fill="#0f172a" />
              {/* Tote bag */}
              <rect x="9" y="-24" width="12" height="13" rx="2" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1.1" />
              {/* Bounding wireframe */}
              <rect x="-17" y="-58" width="34" height="62" rx="3" fill="rgba(6,182,212,0.06)" stroke="#06b6d4" strokeWidth="1.1" strokeDasharray="4 3" />
              <g transform="translate(0, -68)">
                <rect x="-30" y="-10" width="60" height="15" rx="7.5" fill="#0f172a" />
                <circle cx="-20" cy="-2.5" r="2.5" fill="#22d3ee" />
                <text x="5" y="0.5" textAnchor="middle" fill="#ffffff" fontSize="7" fontWeight="700" fontFamily="system-ui, sans-serif">
                  ID #A04
                </text>
              </g>
            </g>

            {/* Front Low Produce Island */}
            <g>
              <polygon points={island.left} fill="#dbe5f0" stroke="#cbd5e1" strokeWidth="0.5" />
              <polygon points={island.right} fill="#cbd5e1" stroke="#cbd5e1" strokeWidth="0.5" />
              <polygon points={island.top} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
              <MiniBox x={2.35} y={4.28} z={0.68} w={0.48} d={0.54} h={0.22} top="#86efac" left="#4ade80" right="#16a34a" />
              <MiniBox x={2.95} y={4.28} z={0.68} w={0.48} d={0.54} h={0.22} top="#fde68a" left="#fbbf24" right="#d97706" />
              <MiniBox x={3.55} y={4.28} z={0.68} w={0.48} d={0.54} h={0.22} top="#fca5a5" left="#f87171" right="#dc2626" />
            </g>

            {/* Smart Entrance & Exit Pillars */}
            <g>
              <polygon points={entryA.right} fill="#0284c7" />
              <polygon points={entryA.left} fill="#e0f2fe" />
              <polygon points={entryB.right} fill="#0284c7" />
              <polygon points={entryB.left} fill="#e0f2fe" />
              <polygon points={exitA.right} fill="#0d9488" />
              <polygon points={exitA.left} fill="#ccfbf1" />
              <polygon points={exitB.right} fill="#0d9488" />
              <polygon points={exitB.left} fill="#ccfbf1" />
            </g>

            {/* Overhead Ceiling Truss + AI Cameras */}
            <g opacity="0.88">
              <line x1={cam1[0]} y1={cam1[1]} x2={cam2[0]} y2={cam2[1]} stroke="#94a3b8" strokeWidth="1.8" opacity="0.6" />
              <line x1={cam2[0]} y1={cam2[1]} x2={cam3[0]} y2={cam3[1]} stroke="#94a3b8" strokeWidth="1.8" opacity="0.6" />

              {[
                { pos: cam1, tgt: shopper2 },
                { pos: cam2, tgt: shopper },
                { pos: cam3, tgt: iso(6.45, 5.2, 0.2) },
              ].map((c, idx) => (
                <g key={`hcam-${idx}`}>
                  <polygon
                    points={`${c.pos[0]},${c.pos[1] + 4} ${c.tgt[0] - 26},${c.tgt[1] - 10} ${c.tgt[0] + 26},${c.tgt[1] - 10}`}
                    fill="url(#heroFov)"
                    className={styles.heroFovPulse}
                  />
                  <rect x={c.pos[0] - 8} y={c.pos[1] - 4} width="16" height="8" rx="3" fill="#0f172a" stroke="#ffffff" strokeWidth="1" />
                  <circle cx={c.pos[0]} cy={c.pos[1] + 4} r="2.7" fill="#22d3ee" />
                </g>
              ))}
            </g>
          </svg>

          {/* Floating Digital Shopping Cart Preview */}
          <div className={styles.heroFloatCard} aria-label="Illustrative digital cart preview">
            <div className={styles.heroFloatHeader}>
              <span className={styles.heroFloatTitle}>
                <ShoppingCart size={13} color="#0284c7" />
                Auto Cart
              </span>
              <span className={styles.heroFloatBadge}>DEMO</span>
            </div>
            <div className={styles.heroFloatRow}>
              <span>Cold brew coffee ×1</span>
              <strong>$4.25</strong>
            </div>
            <div className={styles.heroFloatRow}>
              <span>Oat milk, barista ×1</span>
              <strong>$3.75</strong>
            </div>
            <div className={styles.heroFloatTotal}>
              <span>Running total</span>
              <strong>$8.00</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
