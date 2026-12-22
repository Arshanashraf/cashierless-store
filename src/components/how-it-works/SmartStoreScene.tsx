"use client";

import { useMemo } from "react";
import { formatCurrency } from "./data";
import type { DemoCartItem, StepId } from "./data";
import {
  CAMERA_NODES,
  HERO_ITEM_POS,
  HERO_STEP_POS,
  JOURNEY_PATH_POINTS,
  SLAB_H,
  STEP_PATH_SEGMENTS,
  STORE_D,
  STORE_W,
  TRUSS_Z,
  WALL_H,
  boxFaces,
  floorRect,
  iso,
  polylinePath,
  pts,
} from "./isometric";
import styles from "./HowItWorksSection.module.css";

type SmartStoreSceneProps = {
  activeStep: StepId;
  cartItems: DemoCartItem[];
  isPlaying: boolean;
  prefersReducedMotion: boolean;
  onSelectStep: (step: StepId) => void;
};

type ShelfProductBox = {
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
};

function renderBox(box: ShelfProductBox, key: string) {
  const faces = boxFaces(box.x, box.y, box.z, box.w, box.d, box.h);
  return (
    <g key={key} className={box.highlight ? styles.heroProductGlow : undefined}>
      <polygon points={faces.left} fill={box.left} stroke={box.highlight ? "#0284c7" : "#cbd5e1"} strokeWidth={box.highlight ? 1.1 : 0.45} />
      <polygon points={faces.right} fill={box.right} stroke={box.highlight ? "#0284c7" : "#cbd5e1"} strokeWidth={box.highlight ? 1.1 : 0.45} />
      <polygon points={faces.top} fill={box.top} stroke={box.highlight ? "#0284c7" : "#e2e8f0"} strokeWidth={box.highlight ? 1.1 : 0.45} />
    </g>
  );
}

function ShopperFigure({
  x,
  y,
  shirt,
  pants,
  accent,
  bag = false,
  bagCount = 0,
  isHero = false,
  reach = false,
  activeStep,
}: {
  x: number;
  y: number;
  shirt: string;
  pants: string;
  accent: string;
  bag?: boolean;
  bagCount?: number;
  isHero?: boolean;
  reach?: boolean;
  activeStep?: StepId;
}) {
  const [sx, sy] = iso(x, y, 0);

  return (
    <g
      className={isHero ? styles.heroShopper : styles.ambientShopper}
      style={{
        transform: `translate(${sx}px, ${sy}px)`,
      }}
    >
      {/* Ground shadow */}
      <ellipse cx="0" cy="2" rx={isHero ? 16 : 12} ry={isHero ? 7.5 : 5.5} fill={isHero ? "rgba(2, 132, 199, 0.18)" : "rgba(15, 23, 42, 0.12)"} />

      {/* Subtle cyan tracking outline under hero customer */}
      {isHero && (
        <g className={styles.trackingRingGroup}>
          <ellipse
            cx="0"
            cy="2"
            rx="22"
            ry="10.5"
            fill="rgba(6, 182, 212, 0.10)"
            stroke="#06b6d4"
            strokeWidth="1.8"
          />
          <ellipse
            cx="0"
            cy="2"
            rx="29"
            ry="13.8"
            fill="none"
            stroke="#38bdf8"
            strokeWidth="1"
            strokeDasharray="4 4"
            className={styles.trackingRingSpin}
          />
        </g>
      )}

      {/* Legs */}
      <path d="M-4 -2 L-4 -20 L-0.5 -20 L-0.5 -2 Z" fill={pants} />
      <path d="M1 -2 L1 -20 L4.5 -20 L4.5 -2 Z" fill={pants} opacity="0.88" />
      {/* Shoes */}
      <ellipse cx="-2.2" cy="-1.5" rx="3.2" ry="1.8" fill="#0f172a" />
      <ellipse cx="2.8" cy="-1.2" rx="3.2" ry="1.8" fill="#1e293b" />

      {/* Torso */}
      <path
        d="M-7.5 -20 C-8.2 -31 -6.8 -39 0 -39.5 C6.8 -39 8.2 -31 7.5 -20 Z"
        fill={shirt}
        stroke={isHero ? "#bae6fd" : "rgba(255,255,255,0.4)"}
        strokeWidth={isHero ? 0.9 : 0.4}
      />

      {/* Arms */}
      {reach ? (
        <>
          <path d="M-6.5 -35 L-13 -27 L-9 -21" stroke={shirt} strokeWidth="4" strokeLinecap="round" fill="none" />
          <path d="M6 -35 L16 -41 L21 -44" stroke={shirt} strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="21.5" cy="-44.5" r="2.6" fill="#f1c7a7" />
        </>
      ) : (
        <>
          <path d="M-6.8 -35 L-10.5 -23" stroke={shirt} strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <path d="M6.8 -35 L10.5 -23" stroke={shirt} strokeWidth="3.8" strokeLinecap="round" fill="none" />
          <circle cx="-10.8" cy="-22.2" r="2.2" fill="#f1c7a7" />
          <circle cx="10.8" cy="-22.2" r="2.2" fill="#f1c7a7" />
        </>
      )}

      {/* Collar accent */}
      <path d="M-3.5 -39 Q0 -36 3.5 -39" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" />

      {/* Head */}
      <circle cx="0" cy="-47.5" r="6.8" fill="#f3cfb4" stroke={isHero ? "#e0f2fe" : "none"} strokeWidth="0.6" />
      <path
        d="M-6.8 -48.5 C-6.5 -55.5 6.5 -56 6.8 -48.5 C4.5 -50.8 1.5 -50.8 -1 -51.5 C-3.2 -50.5 -5 -49.8 -6.8 -48.5 Z"
        fill={isHero ? "#0f172a" : "#475569"}
      />

      {/* Smart Tote Bag */}
      {bag && (
        <g transform={reach ? "translate(-14, -22)" : "translate(10, -22)"}>
          <path d="M-3 -3 Q1 -10 5 -3" fill="none" stroke={isHero ? "#0284c7" : "#64748b"} strokeWidth="1.3" />
          <rect
            x="-5.5"
            y="-3"
            width="13"
            height="14"
            rx="2"
            fill={isHero ? "#e0f2fe" : "#e2e8f0"}
            stroke={isHero ? "#0284c7" : "#94a3b8"}
            strokeWidth="1.1"
          />
          <rect x="-2.5" y="1.5" width="7" height="3" rx="0.8" fill={isHero ? "#0284c7" : "#94a3b8"} opacity="0.8" />
          {isHero && bagCount > 0 && (
            <g transform="translate(8, -4)">
              <circle r="6.5" fill="#0284c7" stroke="#ffffff" strokeWidth="1.5" />
              <text x="0" y="2.8" textAnchor="middle" fill="#ffffff" fontSize="7.5" fontWeight="700" fontFamily="system-ui, sans-serif">
                {bagCount}
              </text>
            </g>
          )}
        </g>
      )}

      {/* Subtle 3D bounding wireframe & ID tag in active detection states */}
      {isHero && (activeStep === 1 || activeStep === 3 || activeStep === 4) && (
        <g className={styles.boundingBox}>
          <rect
            x="-17"
            y="-60"
            width="34"
            height="64"
            rx="3"
            fill={activeStep === 3 ? "rgba(6, 182, 212, 0.06)" : "none"}
            stroke="#06b6d4"
            strokeWidth={activeStep === 3 ? 1.4 : 0.9}
            strokeDasharray={activeStep === 3 ? "5 3" : "3 3"}
            opacity={activeStep === 3 ? 0.95 : 0.65}
          />
          {/* Corner ticks */}
          <path d="M-17 -51 V-60 H-8 M8 -60 H17 V-51 M17 -5 V4 H8 M-8 4 H-17 V-5" fill="none" stroke="#0284c7" strokeWidth="1.9" />
        </g>
      )}

      {isHero && (
        <g transform="translate(0, -69)" className={styles.idTag}>
          <rect x="-31" y="-12" width="62" height="16" rx="8" fill="#0f172a" />
          <circle cx="-21" cy="-4" r="2.8" fill="#22d3ee" />
          <text x="4" y="-1" textAnchor="middle" fill="#f8fafc" fontSize="7.6" fontWeight="600" letterSpacing="0.4" fontFamily="system-ui, sans-serif">
            {activeStep === 5 ? "EXITED" : activeStep === 3 ? "TRACK #A04" : "SHOPPER #04"}
          </text>
        </g>
      )}
    </g>
  );
}

function GondolaUnit({
  x,
  y,
  length,
  depth = 0.88,
  height = 1.62,
  products,
  label,
  highlighted = false,
}: {
  x: number;
  y: number;
  length: number;
  depth?: number;
  height?: number;
  products: ShelfProductBox[];
  label: string;
  highlighted?: boolean;
}) {
  const base = boxFaces(x, y, 0, length, depth, 0.22);
  const backPanel = boxFaces(x + 0.05, y + depth / 2 - 0.06, 0.22, length - 0.1, 0.12, height - 0.22);
  const tier1 = boxFaces(x + 0.04, y + 0.04, 0.56, length - 0.08, depth - 0.08, 0.06);
  const tier2 = boxFaces(x + 0.04, y + 0.04, 1.04, length - 0.08, depth - 0.08, 0.06);
  const canopy = boxFaces(x - 0.02, y + 0.02, height, length + 0.04, depth - 0.04, 0.1);
  const [labelX, labelY] = iso(x + length / 2, y + depth, height + 0.06);

  return (
    <g>
      {/* Subtle floor shadow */}
      <polygon
        points={floorRect(x - 0.08, y - 0.05, length + 0.22, depth + 0.22, 0.005)}
        fill="rgba(15, 23, 42, 0.07)"
      />
      {/* Base plinth */}
      <polygon points={base.left} fill={highlighted ? "#e0f2fe" : "#dce5f0"} stroke="#cbd5e1" strokeWidth="0.6" />
      <polygon points={base.right} fill={highlighted ? "#bae6fd" : "#cfdbe8"} stroke="#cbd5e1" strokeWidth="0.6" />
      <polygon points={base.top} fill={highlighted ? "#f0f9ff" : "#edf2f7"} stroke="#cbd5e1" strokeWidth="0.6" />

      {/* Center spine */}
      <polygon points={backPanel.left} fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.5" />
      <polygon points={backPanel.right} fill="#d5dfeb" stroke="#cbd5e1" strokeWidth="0.5" />
      <polygon points={backPanel.top} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.5" />

      {/* Tier 1 */}
      <polygon points={tier1.left} fill="#d7e1ec" stroke="#cbd5e1" strokeWidth="0.5" />
      <polygon points={tier1.right} fill="#cbd6e3" stroke="#cbd5e1" strokeWidth="0.5" />
      <polygon points={tier1.top} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.5" />

      {/* Tier 2 */}
      <polygon points={tier2.left} fill="#d7e1ec" stroke="#cbd5e1" strokeWidth="0.5" />
      <polygon points={tier2.right} fill="#cbd6e3" stroke="#cbd5e1" strokeWidth="0.5" />
      <polygon points={tier2.top} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.5" />

      {/* Products */}
      {products.map((p, idx) => renderBox(p, `${label}-p-${idx}`))}

      {/* Top shelf / header */}
      <polygon
        points={canopy.left}
        fill={highlighted ? "#0284c7" : "#1e293b"}
        stroke={highlighted ? "#0369a1" : "#0f172a"}
        strokeWidth="0.5"
      />
      <polygon
        points={canopy.right}
        fill={highlighted ? "#0369a1" : "#0f172a"}
        stroke={highlighted ? "#075985" : "#0f172a"}
        strokeWidth="0.5"
      />
      <polygon
        points={canopy.top}
        fill={highlighted ? "#e0f2fe" : "#f8fafc"}
        stroke={highlighted ? "#38bdf8" : "#cbd5e1"}
        strokeWidth="0.7"
      />

      {/* Clean category sign on canopy */}
      <text
        x={labelX}
        y={labelY - 2}
        textAnchor="middle"
        fill={highlighted ? "#0369a1" : "#475569"}
        fontSize="7.4"
        fontWeight="700"
        letterSpacing="0.7"
        fontFamily="system-ui, sans-serif"
        style={{ pointerEvents: "none" }}
      >
        {label}
      </text>
    </g>
  );
}

export default function SmartStoreScene({
  activeStep,
  cartItems,
  isPlaying,
  prefersReducedMotion,
  onSelectStep,
}: SmartStoreSceneProps) {
  const heroPos = HERO_STEP_POS[activeStep];
  const primaryCartItem = cartItems[0];

  // Grid lines on the floor slab
  const gridLines = useMemo(() => {
    const lines: { d: string; key: string }[] = [];
    for (let gx = 1; gx < STORE_W; gx += 1) {
      const [x1, y1] = iso(gx, 0, 0);
      const [x2, y2] = iso(gx, STORE_D, 0);
      lines.push({ key: `gx-${gx}`, d: `M ${x1} ${y1} L ${x2} ${y2}` });
    }
    for (let gy = 1; gy < STORE_D; gy += 1) {
      const [x1, y1] = iso(0, gy, 0);
      const [x2, y2] = iso(STORE_W, gy, 0);
      lines.push({ key: `gy-${gy}`, d: `M ${x1} ${y1} L ${x2} ${y2}` });
    }
    return lines;
  }, []);

  // Products on Aisle 1 (Bakery / Pantry)
  const aisle1Products: ShelfProductBox[] = useMemo(
    () => [
      { x: 2.25, y: 2.58, z: 0.62, w: 0.36, d: 0.28, h: 0.26, top: "#fde68a", left: "#f59e0b", right: "#d97706" },
      { x: 2.72, y: 2.58, z: 0.62, w: 0.34, d: 0.28, h: 0.31, top: "#fed7aa", left: "#fb923c", right: "#ea580c" },
      { x: 3.18, y: 2.58, z: 0.62, w: 0.38, d: 0.28, h: 0.28, top: "#e2e8f0", left: "#94a3b8", right: "#64748b" },
      { x: 3.72, y: 2.58, z: 0.62, w: 0.35, d: 0.28, h: 0.32, top: "#bae6fd", left: "#38bdf8", right: "#0284c7" },
      { x: 4.18, y: 2.58, z: 0.62, w: 0.38, d: 0.28, h: 0.25, top: "#bbf7d0", left: "#4ade80", right: "#16a34a" },
      // Top tier
      { x: 2.35, y: 2.58, z: 1.1, w: 0.36, d: 0.26, h: 0.28, top: "#e0e7ff", left: "#818cf8", right: "#4f46e5" },
      { x: 2.86, y: 2.58, z: 1.1, w: 0.38, d: 0.26, h: 0.24, top: "#fde68a", left: "#fbbf24", right: "#d97706" },
      { x: 3.38, y: 2.58, z: 1.1, w: 0.36, d: 0.26, h: 0.32, top: "#ccfbf1", left: "#2dd4bf", right: "#0d9488" },
      { x: 3.92, y: 2.58, z: 1.1, w: 0.36, d: 0.26, h: 0.26, top: "#f1f5f9", left: "#cbd5e1", right: "#94a3b8" },
    ],
    []
  );

  // Products on Aisle 2 (Drinks & Snacks — includes hero highlighted product)
  const aisle2Products: ShelfProductBox[] = useMemo(() => {
    const heroPicked = activeStep === 2 || activeStep === 3;
    const liftZ = heroPicked ? 0.14 : 0;
    return [
      { x: 5.82, y: 2.58, z: 0.62, w: 0.34, d: 0.28, h: 0.31, top: "#bae6fd", left: "#38bdf8", right: "#0284c7" },
      { x: 6.26, y: 2.58, z: 0.62, w: 0.34, d: 0.28, h: 0.28, top: "#ccfbf1", left: "#2dd4bf", right: "#0d9488" },
      { x: 6.72, y: 2.58, z: 0.62, w: 0.34, d: 0.28, h: 0.3, top: "#dbeafe", left: "#60a5fa", right: "#2563eb" },
      { x: 7.22, y: 2.58, z: 0.62, w: 0.34, d: 0.28, h: 0.26, top: "#fde68a", left: "#fbbf24", right: "#d97706" },
      { x: 7.72, y: 2.58, z: 0.62, w: 0.36, d: 0.28, h: 0.31, top: "#e0e7ff", left: "#818cf8", right: "#4f46e5" },
      { x: 8.18, y: 2.58, z: 0.62, w: 0.34, d: 0.28, h: 0.26, top: "#cffafe", left: "#22d3ee", right: "#0891b2" },
      // Top tier with hero item
      { x: 5.9, y: 2.58, z: 1.1, w: 0.32, d: 0.26, h: 0.32, top: "#e0f2fe", left: "#7dd3fc", right: "#0284c7" },
      {
        x: 6.74,
        y: 2.56,
        z: 1.1 + liftZ,
        w: 0.38,
        d: 0.3,
        h: 0.36,
        top: heroPicked ? "#67e8f9" : "#7dd3fc",
        left: heroPicked ? "#06b6d4" : "#0ea5e9",
        right: heroPicked ? "#0284c7" : "#0369a1",
        highlight: heroPicked,
      },
      { x: 7.28, y: 2.58, z: 1.1, w: 0.32, d: 0.26, h: 0.28, top: "#ccfbf1", left: "#5eead4", right: "#0d9488" },
      { x: 7.78, y: 2.58, z: 1.1, w: 0.35, d: 0.26, h: 0.31, top: "#e2e8f0", left: "#94a3b8", right: "#64748b" },
    ];
  }, [activeStep]);

  // Wall slab & floor slab geometry
  const floorTop = pts([iso(0, 0, 0), iso(STORE_W, 0, 0), iso(STORE_W, STORE_D, 0), iso(0, STORE_D, 0)]);
  const floorLeftEdge = pts([iso(0, STORE_D, 0), iso(STORE_W, STORE_D, 0), iso(STORE_W, STORE_D, -SLAB_H), iso(0, STORE_D, -SLAB_H)]);
  const floorRightEdge = pts([iso(STORE_W, STORE_D, 0), iso(STORE_W, 0, 0), iso(STORE_W, 0, -SLAB_H), iso(STORE_W, STORE_D, -SLAB_H)]);
  const floorShadow = pts([iso(0.15, STORE_D + 0.15, -SLAB_H - 0.1), iso(STORE_W + 0.25, STORE_D + 0.15, -SLAB_H - 0.1), iso(STORE_W + 0.25, 0.2, -SLAB_H - 0.1), iso(0.15, 0.2, -SLAB_H - 0.1)]);

  const backLeftWall = pts([iso(0, 0, 0), iso(0, STORE_D, 0), iso(0, STORE_D, WALL_H), iso(0, 0, WALL_H)]);
  const backLeftWallEdge = pts([iso(0, STORE_D, 0), iso(-0.14, STORE_D, 0), iso(-0.14, STORE_D, WALL_H), iso(0, STORE_D, WALL_H)]);
  const backRightWall = pts([iso(0, 0, 0), iso(STORE_W, 0, 0), iso(STORE_W, 0, WALL_H), iso(0, 0, WALL_H)]);
  const backRightWallEdge = pts([iso(STORE_W, 0, 0), iso(STORE_W, -0.14, 0), iso(STORE_W, -0.14, WALL_H), iso(STORE_W, 0, WALL_H)]);

  // Top edge of walls
  const backLeftCap = pts([iso(-0.14, 0, WALL_H), iso(0, 0, WALL_H), iso(0, STORE_D, WALL_H), iso(-0.14, STORE_D, WALL_H)]);
  const backRightCap = pts([iso(0, -0.14, WALL_H), iso(STORE_W, -0.14, WALL_H), iso(STORE_W, 0, WALL_H), iso(0, 0, WALL_H)]);

  // Wall signage coordinates
  const [signX, signY] = iso(5.0, 0.02, 2.35);
  const [winBrandX, winBrandY] = iso(0.05, 5.7, 2.1);

  // Chiller cabinet along back-left wall
  const chillerOuter = boxFaces(0.14, 0.85, 0, 0.88, 3.05, 1.95);
  // Bakery wall shelf along back-right wall
  const bakeryWallBase = boxFaces(1.45, 0.14, 0, 3.9, 0.86, 0.92);
  const bakeryWallTop = boxFaces(1.45, 0.14, 1.25, 3.9, 0.62, 0.1);

  // Center front low produce island (completely clear of walking route)
  const islandBase = boxFaces(3.05, 5.95, 0, 2.1, 0.95, 0.68);
  const islandTop = boxFaces(2.98, 5.88, 0.68, 2.24, 1.09, 0.1);

  // Smart Entrance & Exit Gate coordinates
  const entryPillarA = boxFaces(0.5, 5.45, 0, 0.24, 0.28, 1.22);
  const entryPillarB = boxFaces(0.5, 7.08, 0, 0.24, 0.28, 1.22);
  const entryGlassA = pts([iso(0.62, 5.73, 0.18), iso(0.62, 6.22, 0.18), iso(0.62, 6.22, 1.02), iso(0.62, 5.73, 1.02)]);
  const entryGlassB = pts([iso(0.62, 6.62, 0.18), iso(0.62, 7.08, 0.18), iso(0.62, 7.08, 1.02), iso(0.62, 6.62, 1.02)]);

  const exitPillarA = boxFaces(7.6, 6.62, 0, 0.26, 0.24, 1.24);
  const exitPillarB = boxFaces(9.02, 7.36, 0, 0.26, 0.24, 1.24);
  const exitArchTop = boxFaces(7.6, 6.95, 1.24, 1.68, 0.22, 0.18);

  // Floating product & callout anchor points
  const [heroItemX, heroItemY] = iso(HERO_ITEM_POS[0], HERO_ITEM_POS[1], HERO_ITEM_POS[2] + 0.52);
  const [heroCustX, heroCustY] = iso(heroPos.x, heroPos.y, 0);
  const [entryLabelX, entryLabelY] = iso(0.85, 6.42, 1.62);
  const [exitLabelX, exitLabelY] = iso(8.42, 7.12, 1.78);

  // Overhead camera rails
  const activeStepCameras =
    activeStep === 1 ? [0, 1] : activeStep === 2 ? [1, 2] : activeStep === 3 ? [0, 1, 2, 3, 4] : activeStep === 4 ? [2, 3] : [3, 4];

  const [hubX, hubY] = iso(4.95, 3.85, TRUSS_Z + 0.14);

  // Floor highlight labels
  const [entFloorX, entFloorY] = iso(1.38, 6.55, 0.02);
  const [exitFloorX, exitFloorY] = iso(8.25, 6.3, 0.02);

  return (
    <div className={styles.sceneViewport}>
      <svg
        viewBox="0 0 920 560"
        className={styles.sceneSvg}
        role="img"
        aria-label="Interactive isometric illustration of an AI-powered cashierless smart store showing smart entrance, shelves, overhead cameras, tracking paths, digital cart, and smart exit."
      >
        <defs>
          <linearGradient id="hiwFloorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#f6f9fd" />
            <stop offset="100%" stopColor="#edf3fa" />
          </linearGradient>
          <linearGradient id="hiwWallLeft" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#eef4fa" />
          </linearGradient>
          <linearGradient id="hiwWallRight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f8fbff" />
            <stop offset="100%" stopColor="#e6eef7" />
          </linearGradient>
          <linearGradient id="hiwFovCone" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="hiwFovConeStrong" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.04" />
          </linearGradient>
          <linearGradient id="hiwExitGlow" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        {/* Ambient base ground shadow */}
        <polygon points={floorShadow} fill="rgba(15, 23, 42, 0.08)" />

        {/* Architectural Floor Slab */}
        <polygon points={floorLeftEdge} fill="#d7e2ee" stroke="#cbd5e1" strokeWidth="0.7" />
        <polygon points={floorRightEdge} fill="#c3d2e3" stroke="#b6c6d9" strokeWidth="0.7" />
        <polygon points={floorTop} fill="url(#hiwFloorGrad)" stroke="#cbd5e1" strokeWidth="1" />

        {/* Subtle floor grid */}
        <g stroke="#e2eaf3" strokeWidth="0.8">
          {gridLines.map((line) => (
            <path key={line.key} d={line.d} />
          ))}
        </g>

        {/* Step-specific highlighted floor zones (clickable to jump to step) */}
        <g>
          {/* Zone 01: Smart Entrance */}
          <polygon
            points={floorRect(0.5, 5.25, 2.05, 2.25, 0.015)}
            fill={activeStep === 1 ? "rgba(6, 182, 212, 0.16)" : "rgba(14, 165, 233, 0.045)"}
            stroke={activeStep === 1 ? "#0284c7" : "#bae6fd"}
            strokeWidth={activeStep === 1 ? 1.8 : 0.8}
            strokeDasharray={activeStep === 1 ? "none" : "4 4"}
            className={styles.clickableZone}
            onClick={() => onSelectStep(1)}
          />

          {/* Zone 02: Product Shelf Interaction */}
          <polygon
            points={floorRect(5.55, 3.05, 2.3, 1.5, 0.015)}
            fill={activeStep === 2 ? "rgba(6, 182, 212, 0.18)" : "rgba(14, 165, 233, 0.04)"}
            stroke={activeStep === 2 ? "#0284c7" : "#bae6fd"}
            strokeWidth={activeStep === 2 ? 1.8 : 0.8}
            strokeDasharray={activeStep === 2 ? "none" : "4 4"}
            className={styles.clickableZone}
            onClick={() => onSelectStep(2)}
          />

          {/* Zone 03: AI Vision Grid */}
          {activeStep === 3 && (
            <polygon
              points={floorRect(2.1, 3.0, 6.2, 2.6, 0.016)}
              fill="rgba(6, 182, 212, 0.07)"
              stroke="#06b6d4"
              strokeWidth="1.2"
              strokeDasharray="6 4"
              className={styles.pulseZone}
            />
          )}

          {/* Zone 04: Cart Sync Corridor */}
          <polygon
            points={floorRect(5.8, 4.3, 2.0, 1.45, 0.015)}
            fill={activeStep === 4 ? "rgba(6, 182, 212, 0.16)" : "transparent"}
            stroke={activeStep === 4 ? "#0284c7" : "transparent"}
            strokeWidth="1.5"
            className={styles.clickableZone}
            onClick={() => onSelectStep(4)}
          />

          {/* Zone 05: Smart Exit Lane */}
          <polygon
            points={floorRect(7.15, 5.65, 2.45, 2.05, 0.015)}
            fill={activeStep === 5 ? "url(#hiwExitGlow)" : "rgba(20, 184, 166, 0.045)"}
            stroke={activeStep === 5 ? "#0d9488" : "#99f6e4"}
            strokeWidth={activeStep === 5 ? 1.9 : 0.8}
            strokeDasharray={activeStep === 5 ? "none" : "4 4"}
            className={styles.clickableZone}
            onClick={() => onSelectStep(5)}
          />
        </g>

        {/* Subtle floor zone captions */}
        <text x={entFloorX} y={entFloorY} textAnchor="middle" fill={activeStep === 1 ? "#0369a1" : "#64748b"} fontSize="8" fontWeight="700" letterSpacing="1" fontFamily="system-ui, sans-serif">
          ENTRANCE
        </text>
        <text x={exitFloorX} y={exitFloorY} textAnchor="middle" fill={activeStep === 5 ? "#0f766e" : "#64748b"} fontSize="7.8" fontWeight="700" letterSpacing="0.9" fontFamily="system-ui, sans-serif">
          EXIT · NO QUEUE
        </text>

        {/* Cutaway Walls */}
        <polygon points={backLeftWallEdge} fill="#d7e2ee" />
        <polygon points={backLeftWall} fill="url(#hiwWallLeft)" stroke="#cbd5e1" strokeWidth="0.9" />
        <polygon points={backLeftCap} fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="0.6" />

        <polygon points={backRightWallEdge} fill="#c3d2e3" />
        <polygon points={backRightWall} fill="url(#hiwWallRight)" stroke="#cbd5e1" strokeWidth="0.9" />
        <polygon points={backRightCap} fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.6" />

        {/* Architectural wall windows / glass mullions */}
        {[4.5, 5.75, 7.0].map((wy) => (
          <polygon
            key={`win-${wy}`}
            points={pts([iso(0.02, wy, 0.55), iso(0.02, wy + 0.82, 0.55), iso(0.02, wy + 0.82, 2.55), iso(0.02, wy, 2.55)])}
            fill="rgba(186, 230, 253, 0.25)"
            stroke="#cbd5e1"
            strokeWidth="0.8"
          />
        ))}

        {/* Wall Signage */}
        <g transform={`translate(${signX}, ${signY}) skewY(27.8)`}>
          <rect x="-56" y="-14" width="112" height="24" rx="4" fill="#0f172a" />
          <circle cx="-42" cy="-2" r="3" fill="#22d3ee" />
          <text x="6" y="1.5" textAnchor="middle" fill="#f8fafc" fontSize="9.5" fontWeight="700" letterSpacing="1.6" fontFamily="system-ui, sans-serif">
            SMARTSTORE
          </text>
        </g>

        <g transform={`translate(${winBrandX}, ${winBrandY}) skewY(-27.8)`}>
          <rect x="-36" y="-10" width="72" height="17" rx="3" fill="rgba(255,255,255,0.85)" stroke="#bae6fd" strokeWidth="0.9" />
          <text x="0" y="1.5" textAnchor="middle" fill="#0284c7" fontSize="6.5" fontWeight="700" letterSpacing="1" fontFamily="system-ui, sans-serif">
            AUTO-STORE
          </text>
        </g>

        {/* Wall status monitor (clearly labeled concept demo) */}
        <polygon
          points={pts([iso(6.8, 0.04, 1.55), iso(8.95, 0.04, 1.55), iso(8.95, 0.04, 2.6), iso(6.8, 0.04, 2.6)])}
          fill="#0f172a"
          stroke="#38bdf8"
          strokeWidth="1.2"
        />
        <g transform={`translate(${iso(7.88, 0.05, 2.08)[0]}, ${iso(7.88, 0.05, 2.08)[1]}) skewY(27.8)`}>
          <text x="0" y="-4" textAnchor="middle" fill="#38bdf8" fontSize="6.4" fontWeight="700" letterSpacing="0.8" fontFamily="system-ui, sans-serif">
            CONCEPT VIEW
          </text>
          <text x="0" y="7" textAnchor="middle" fill="#e2e8f0" fontSize="7.4" fontWeight="600" fontFamily="system-ui, sans-serif">
            {activeStep === 1 && "STEP 01 · ENTRY"}
            {activeStep === 2 && "STEP 02 · PICKUP"}
            {activeStep === 3 && "STEP 03 · VISION"}
            {activeStep === 4 && "STEP 04 · CART"}
            {activeStep === 5 && "STEP 05 · EXIT"}
          </text>
        </g>

        {/* Chiller Cabinet (Back-left wall: Dairy & Cold Drinks) */}
        <g>
          <polygon points={chillerOuter.left} fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.6" />
          <polygon points={chillerOuter.right} fill="rgba(186, 230, 253, 0.42)" stroke="#7dd3fc" strokeWidth="0.9" />
          <polygon points={chillerOuter.top} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.7" />
          {/* Chiller shelf dividers */}
          {[0.65, 1.1, 1.52].map((cz) => {
            const [a, b] = iso(1.02, 0.92, cz);
            const [c, d] = iso(1.02, 3.82, cz);
            return <line key={`cs-${cz}`} x1={a} y1={b} x2={c} y2={d} stroke="#7dd3fc" strokeWidth="1" opacity="0.8" />;
          })}
          {/* Chiller dairy & drink silhouettes */}
          {[1.15, 1.65, 2.15, 2.75, 3.25].map((cy, i) =>
            renderBox(
              {
                x: 0.45,
                y: cy,
                z: 0.68,
                w: 0.34,
                d: 0.32,
                h: i % 2 === 0 ? 0.32 : 0.28,
                top: i % 2 === 0 ? "#e0f2fe" : "#ccfbf1",
                left: i % 2 === 0 ? "#7dd3fc" : "#5eead4",
                right: i % 2 === 0 ? "#0ea5e9" : "#14b8a6",
              },
              `chill-${i}`
            )
          )}
        </g>

        {/* Bakery & Fresh Wall Display */}
        <g>
          <polygon points={bakeryWallBase.left} fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.6" />
          <polygon points={bakeryWallBase.right} fill="#cbd5e1" stroke="#b8c4d4" strokeWidth="0.6" />
          <polygon points={bakeryWallBase.top} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.6" />
          {[1.75, 2.4, 3.1, 3.85, 4.55].map((bx, i) =>
            renderBox(
              {
                x: bx,
                y: 0.38,
                z: 0.92,
                w: 0.44,
                d: 0.34,
                h: 0.24,
                top: i % 2 === 0 ? "#fef3c7" : "#fde68a",
                left: i % 2 === 0 ? "#fbbf24" : "#f59e0b",
                right: i % 2 === 0 ? "#d97706" : "#b45309",
              },
              `bakery-${i}`
            )
          )}
          <polygon points={bakeryWallTop.left} fill="#dce5f0" stroke="#cbd5e1" strokeWidth="0.5" />
          <polygon points={bakeryWallTop.right} fill="#cbd5e1" stroke="#b8c4d4" strokeWidth="0.5" />
          <polygon points={bakeryWallTop.top} fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.5" />
        </g>

        {/* Full Journey Floor Tracking Path (base subtle dotted route) */}
        <path
          d={polylinePath(JOURNEY_PATH_POINTS)}
          fill="none"
          stroke="#cbd5e1"
          strokeWidth="2.5"
          strokeDasharray="5 7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Active Animated Cyan Tracking Path up to current step */}
        <path
          d={polylinePath(STEP_PATH_SEGMENTS[activeStep])}
          fill="none"
          stroke={activeStep === 5 ? "#0d9488" : "#06b6d4"}
          strokeWidth="3.2"
          strokeDasharray="8 7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isPlaying ? styles.trackingPathFlow : styles.trackingPathSlow}
        />

        {/* Step waypoints on floor */}
        {([
          { step: 1, coord: [1.75, 6.25, 0.03] },
          { step: 2, coord: [6.35, 3.82, 0.03] },
          { step: 4, coord: [6.75, 4.88, 0.03] },
          { step: 5, coord: [8.65, 6.95, 0.03] },
        ] as const).map((wp) => {
          const [wx, wy] = iso(wp.coord[0], wp.coord[1], wp.coord[2]);
          const done = activeStep >= wp.step;
          return (
            <g key={`wp-${wp.step}`} transform={`translate(${wx}, ${wy})`} className={styles.clickableZone} onClick={() => onSelectStep(wp.step)}>
              <ellipse rx="8" ry="4" fill={done ? "rgba(6, 182, 212, 0.22)" : "rgba(148, 163, 184, 0.16)"} />
              <circle r="3.4" fill={done ? "#0284c7" : "#94a3b8"} stroke="#ffffff" strokeWidth="1.2" />
            </g>
          );
        })}

        {/* Ambient Shopper #1 (near Aisle 1 back / chiller) */}
        <ShopperFigure x={2.05} y={3.85} shirt="#94a3b8" pants="#475569" accent="#e2e8f0" bag />

        {/* Aisle 1 Gondola */}
        <GondolaUnit
          x={2.0}
          y={2.0}
          length={2.9}
          label="AISLE 01 · BAKERY"
          products={aisle1Products}
        />

        {/* Aisle 2 Gondola (Hero Drinks & Snacks Shelf) */}
        <GondolaUnit
          x={5.6}
          y={2.0}
          length={3.1}
          label="AISLE 02 · DRINKS"
          products={aisle2Products}
          highlighted={activeStep === 2 || activeStep === 3}
        />

        {/* Ambient Shopper #2 (browsing right perimeter) */}
        <ShopperFigure x={8.95} y={4.05} shirt="#64748b" pants="#334155" accent="#cbd5e1" bag />

        {/* Hero Customer (smooth animated position across all 5 steps) */}
        <ShopperFigure
          x={heroPos.x}
          y={heroPos.y}
          shirt="#1e3a8a"
          pants="#0f172a"
          accent="#38bdf8"
          bag
          bagCount={heroPos.bagItems}
          isHero
          reach={heroPos.reach}
          activeStep={activeStep}
        />

        {/* Center Front Low Produce Island */}
        <g>
          <polygon
            points={floorRect(2.96, 5.88, 2.28, 1.12, 0.006)}
            fill="rgba(15, 23, 42, 0.07)"
          />
          <polygon points={islandBase.left} fill="#dbe5f0" stroke="#cbd5e1" strokeWidth="0.6" />
          <polygon points={islandBase.right} fill="#c8d6e6" stroke="#cbd5e1" strokeWidth="0.6" />
          <polygon points={islandTop.left} fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.6" />
          <polygon points={islandTop.right} fill="#cbd5e1" stroke="#cbd5e1" strokeWidth="0.6" />
          <polygon points={islandTop.top} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.7" />
          {/* Produce crates */}
          {[
            { x: 3.18, y: 6.1, c1: "#86efac", c2: "#4ade80", c3: "#16a34a" },
            { x: 3.78, y: 6.1, c1: "#fca5a5", c2: "#f87171", c3: "#dc2626" },
            { x: 4.38, y: 6.1, c1: "#fde68a", c2: "#fbbf24", c3: "#d97706" },
          ].map((cr, idx) =>
            renderBox(
              { x: cr.x, y: cr.y, z: 0.78, w: 0.48, d: 0.62, h: 0.22, top: cr.c1, left: cr.c2, right: cr.c3 },
              `island-${idx}`
            )
          )}
        </g>

        {/* Smart Entrance Gate (Front-Left) */}
        <g className={styles.clickableZone} onClick={() => onSelectStep(1)}>
          <polygon points={entryPillarA.left} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.6" />
          <polygon points={entryPillarA.right} fill={activeStep === 1 ? "#0284c7" : "#475569"} stroke="#334155" strokeWidth="0.5" />
          <polygon points={entryPillarA.top} fill={activeStep === 1 ? "#38bdf8" : "#cbd5e1"} />

          <polygon points={entryGlassA} fill="rgba(56, 189, 248, 0.26)" stroke="#0ea5e9" strokeWidth="1" />
          <polygon points={entryGlassB} fill="rgba(56, 189, 248, 0.26)" stroke="#0ea5e9" strokeWidth="1" />

          <polygon points={entryPillarB.left} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.6" />
          <polygon points={entryPillarB.right} fill={activeStep === 1 ? "#0284c7" : "#475569"} stroke="#334155" strokeWidth="0.5" />
          <polygon points={entryPillarB.top} fill={activeStep === 1 ? "#38bdf8" : "#cbd5e1"} />
        </g>

        {/* Smart Exit Gate (Front-Right, no checkout counter) */}
        <g className={styles.clickableZone} onClick={() => onSelectStep(5)}>
          <polygon points={exitPillarA.left} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.6" />
          <polygon points={exitPillarA.right} fill={activeStep === 5 ? "#0d9488" : "#334155"} />
          <polygon points={exitPillarA.top} fill={activeStep === 5 ? "#2dd4bf" : "#94a3b8"} />

          <polygon points={exitPillarB.left} fill="#e2e8f0" stroke="#94a3b8" strokeWidth="0.6" />
          <polygon points={exitPillarB.right} fill={activeStep === 5 ? "#0d9488" : "#334155"} />
          <polygon points={exitPillarB.top} fill={activeStep === 5 ? "#2dd4bf" : "#94a3b8"} />

          {/* Slim exit indicator arch */}
          <polygon points={exitArchTop.left} fill={activeStep === 5 ? "#0f766e" : "#1e293b"} />
          <polygon points={exitArchTop.right} fill="#0f172a" />
          <polygon points={exitArchTop.top} fill={activeStep === 5 ? "#99f6e4" : "#cbd5e1"} />
        </g>

        {/* Overhead Ceiling AI Camera Truss Frame (clean architectural rails) */}
        <g opacity={activeStep === 3 ? 1 : 0.78} className={styles.trussLayer}>
          {/* Subtle vertical hanger lines */}
          {[[1.5, 5.5], [1.5, 2.2], [8.15, 2.2], [8.15, 5.9]].map(([tx, ty], i) => {
            const [bx, by] = iso(tx, ty, TRUSS_Z - 0.52);
            const [tx2, ty2] = iso(tx, ty, TRUSS_Z);
            return (
              <line key={`hang-${i}`} x1={bx} y1={by} x2={tx2} y2={ty2} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />
            );
          })}

          {/* Primary rails */}
          {[
            [iso(1.2, 2.2, TRUSS_Z), iso(8.4, 2.2, TRUSS_Z)],
            [iso(1.2, 5.5, TRUSS_Z), iso(8.4, 5.5, TRUSS_Z)],
            [iso(1.5, 1.9, TRUSS_Z), iso(1.5, 5.8, TRUSS_Z)],
            [iso(4.95, 1.9, TRUSS_Z), iso(4.95, 5.8, TRUSS_Z)],
            [iso(8.15, 1.9, TRUSS_Z), iso(8.15, 6.2, TRUSS_Z)],
          ].map(([[x1, y1], [x2, y2]], i) => (
            <line key={`rail-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#94a3b8" strokeWidth="2.1" strokeLinecap="round" opacity="0.58" />
          ))}

          {/* Camera data link arcs to central hub */}
          {CAMERA_NODES.map((cam) => {
            const isActive = activeStepCameras.includes(cam.id);
            const [cx, cy] = iso(cam.x, cam.y, cam.z);
            const midX = (cx + hubX) / 2;
            const midY = Math.min(cy, hubY) - 18;
            return (
              <path
                key={`link-${cam.id}`}
                d={`M ${cx} ${cy} Q ${midX} ${midY} ${hubX} ${hubY}`}
                fill="none"
                stroke={isActive ? "#06b6d4" : "#cbd5e1"}
                strokeWidth={isActive ? 1.4 : 0.9}
                strokeDasharray="4 4"
                opacity={isActive ? 0.95 : 0.4}
                className={isActive && isPlaying ? styles.trackingPathFlow : undefined}
              />
            );
          })}

          {/* Translucent FOV scan cones + camera nodes */}
          {CAMERA_NODES.map((cam) => {
            const isActive = activeStepCameras.includes(cam.id);
            const [cx, cy] = iso(cam.x, cam.y, cam.z);
            const targetPoint =
              activeStep === 3 && (cam.id === 1 || cam.id === 2 || cam.id === 3)
                ? [heroCustX, heroCustY - 22]
                : iso(cam.target[0], cam.target[1], 0.1);
            const spread = activeStep === 3 ? 28 : 22;

            return (
              <g key={`cam-${cam.id}`}>
                {/* Scanning cone */}
                {isActive && (
                  <polygon
                    points={`${cx},${cy + 5} ${targetPoint[0] - spread},${targetPoint[1]} ${targetPoint[0] + spread},${targetPoint[1]}`}
                    fill={activeStep === 3 ? "url(#hiwFovConeStrong)" : "url(#hiwFovCone)"}
                    className={styles.fovPulse}
                  />
                )}

                {/* Laser-fine tracking lock line in Step 3 */}
                {activeStep === 3 && (cam.id === 1 || cam.id === 2 || cam.id === 3) && (
                  <line
                    x1={cx}
                    y1={cy + 6}
                    x2={heroCustX}
                    y2={heroCustY - 30}
                    stroke="#0284c7"
                    strokeWidth="1.2"
                    strokeDasharray="4 3"
                    className={styles.trackingPathFlow}
                  />
                )}

                {/* Camera body housing */}
                <g transform={`translate(${cx}, ${cy})`}>
                  <rect x="-8" y="-5" width="16" height="9" rx="3" fill={isActive ? "#0f172a" : "#64748b"} stroke="#ffffff" strokeWidth="1" />
                  <circle cx="0" cy="4.5" r="3" fill={isActive ? "#22d3ee" : "#cbd5e1"} />
                  {isActive && (
                    <circle cx="0" cy="4.5" r="6" fill="none" stroke="#06b6d4" strokeWidth="1" className={styles.camPing} />
                  )}
                </g>
              </g>
            );
          })}

          {/* Central Concept Hub Node */}
          <g transform={`translate(${hubX}, ${hubY})`}>
            <rect x="-36" y="-11" width="72" height="19" rx="9.5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.1" />
            <circle cx="-25" cy="-1.5" r="2.8" fill={activeStep === 3 ? "#22d3ee" : "#38bdf8"} />
            <text x="5" y="1.5" textAnchor="middle" fill="#f8fafc" fontSize="6.9" fontWeight="700" letterSpacing="0.8" fontFamily="system-ui, sans-serif">
              VISION HUB
            </text>
          </g>
        </g>

        {/* STEP 01 floating entry callout */}
        {activeStep === 1 && (
          <g transform={`translate(${entryLabelX}, ${entryLabelY})`} className={styles.floatingCallout}>
            <rect x="-56" y="-18" width="112" height="28" rx="8" fill="#ffffff" stroke="#0284c7" strokeWidth="1.3" />
            <circle cx="-41" cy="-4" r="4" fill="#06b6d4" />
            <text x="6" y="-6" textAnchor="middle" fill="#0f172a" fontSize="8.2" fontWeight="700" fontFamily="system-ui, sans-serif">
              Smart Gate Ready
            </text>
            <text x="6" y="4" textAnchor="middle" fill="#64748b" fontSize="6.8" fontFamily="system-ui, sans-serif">
              Digital pass verified (sim)
            </text>
          </g>
        )}

        {/* STEP 02 & 03 selected product highlight callout */}
        {(activeStep === 2 || activeStep === 3) && (
          <g transform={`translate(${heroItemX}, ${heroItemY - 12})`} className={styles.floatingCallout}>
            <line x1="0" y1="10" x2="0" y2="28" stroke="#0284c7" strokeWidth="1.3" strokeDasharray="2 2" />
            <circle cx="0" cy="29" r="3.5" fill="#06b6d4" stroke="#ffffff" strokeWidth="1.2" />
            <rect x="-64" y="-20" width="128" height="31" rx="8" fill="#ffffff" stroke="#0284c7" strokeWidth="1.4" />
            <circle cx="-49" cy="-4.5" r="7" fill="#e0f2fe" />
            <circle cx="-49" cy="-4.5" r="3.2" fill="#0284c7" />
            <text x="-35" y="-6.5" fill="#0f172a" fontSize="8" fontWeight="700" fontFamily="system-ui, sans-serif">
              {primaryCartItem?.name ?? "Cold brew coffee"}
            </text>
            <text x="-35" y="4.5" fill="#0284c7" fontSize="7" fontWeight="600" fontFamily="system-ui, sans-serif">
              {activeStep === 2
                ? `Selected · ${formatCurrency(primaryCartItem?.price ?? 4.25)} (demo)`
                : "Mapped to Shopper #04"}
            </text>
          </g>
        )}

        {/* STEP 03 subtle activity pill */}
        {activeStep === 3 && (
          <g transform={`translate(${heroCustX - 78}, ${heroCustY - 26})`} className={styles.floatingCallout}>
            <rect x="-56" y="-14" width="112" height="27" rx="7" fill="#0f172a" stroke="#06b6d4" strokeWidth="1.2" />
            <text x="0" y="-2" textAnchor="middle" fill="#67e8f9" fontSize="6.7" fontWeight="700" letterSpacing="0.6" fontFamily="system-ui, sans-serif">
              PICK-UP ACTIVITY (SIM)
            </text>
            <text x="0" y="8" textAnchor="middle" fill="#f8fafc" fontSize="7.4" fontWeight="600" fontFamily="system-ui, sans-serif">
              3 cameras triangulated
            </text>
          </g>
        )}

        {/* STEP 04 animated flying product arcs moving toward the floating Digital Cart */}
        {activeStep === 4 && (
          <g className={styles.flyingItemsGroup}>
            {[
              { path: `M ${heroItemX} ${heroItemY + 12} Q 680 185 752 178`, delay: "0s", color: "#0284c7" },
              { path: `M ${heroCustX + 10} ${heroCustY - 28} Q 665 245 752 215`, delay: "0.45s", color: "#0d9488" },
              { path: `M 492 225 Q 640 165 752 250`, delay: "0.9s", color: "#d97706" },
            ].map((arc, idx) => (
              <g key={`fly-${idx}`}>
                <path
                  d={arc.path}
                  fill="none"
                  stroke={arc.color}
                  strokeWidth="1.6"
                  strokeDasharray="5 5"
                  opacity="0.65"
                  className={styles.trackingPathFlow}
                />
                {!prefersReducedMotion && isPlaying && (
                  <g>
                    <circle r="7.5" fill="#ffffff" stroke={arc.color} strokeWidth="2">
                      <animateMotion dur="1.75s" repeatCount="indefinite" begin={arc.delay} path={arc.path} />
                    </circle>
                    <circle r="3.2" fill={arc.color}>
                      <animateMotion dur="1.75s" repeatCount="indefinite" begin={arc.delay} path={arc.path} />
                    </circle>
                  </g>
                )}
              </g>
            ))}
          </g>
        )}

        {/* STEP 05 walk-out confirmation pill */}
        {activeStep === 5 && (
          <g transform={`translate(${exitLabelX - 18}, ${exitLabelY - 6})`} className={styles.floatingCallout}>
            <rect x="-66" y="-20" width="132" height="32" rx="9" fill="#ffffff" stroke="#0d9488" strokeWidth="1.6" />
            <circle cx="-48" cy="-4" r="7.5" fill="#ccfbf1" />
            <path d="M-51.5 -4 L-49 -1.5 L-44.5 -6.5" fill="none" stroke="#0f766e" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
            <text x="-34" y="-6.5" fill="#0f172a" fontSize="8.2" fontWeight="700" fontFamily="system-ui, sans-serif">
              No Checkout Counter
            </text>
            <text x="-34" y="4.5" fill="#0f766e" fontSize="6.9" fontWeight="600" fontFamily="system-ui, sans-serif">
              Digital receipt ready (sim)
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
