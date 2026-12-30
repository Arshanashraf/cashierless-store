export type Point2D = [number, number];
export type Vec3 = [number, number, number];

/**
 * Shared isometric projection constants for the 10 × 8 store footprint.
 * Corner bounds in viewBox 0 0 920 560:
 *   (0, 0, 0)  -> (422, 148)  back corner
 *   (10, 0, 0) -> (802, 348)  right corner
 *   (0, 8, 0)  -> (118, 308)  left corner
 *   (10, 8, 0) -> (498, 508)  front corner
 * Horizontal midpoint = (118 + 802) / 2 = 460 (centered in 920).
 */
export const STORE_W = 10;
export const STORE_D = 8;
export const WALL_H = 3.15;
export const SLAB_H = 0.34;
export const TRUSS_Z = 3.42;

const ORIGIN_X = 422;
const ORIGIN_Y = 148;
const TILE_W = 38;
const TILE_H = 20;
const Z_SCALE = 31;

export function iso(x: number, y: number, z = 0): Point2D {
  return [
    round2(ORIGIN_X + (x - y) * TILE_W),
    round2(ORIGIN_Y + (x + y) * TILE_H - z * Z_SCALE),
  ];
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function pts(points: Point2D[]): string {
  return points.map(([x, y]) => `${x},${y}`).join(" ");
}

export function boxFaces(
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number
): {
  top: string;
  left: string;
  right: string;
} {
  // Back-to-front corners of top and bottom planes
  const t0 = iso(x, y, z + h);
  const t1 = iso(x + w, y, z + h);
  const t2 = iso(x + w, y + d, z + h);
  const t3 = iso(x, y + d, z + h);

  const b1 = iso(x + w, y, z);
  const b2 = iso(x + w, y + d, z);
  const b3 = iso(x, y + d, z);

  return {
    top: pts([t0, t1, t2, t3]),
    // Face along y + d (facing bottom-left viewer)
    left: pts([t3, t2, b2, b3]),
    // Face along x + w (facing bottom-right viewer)
    right: pts([t2, t1, b1, b2]),
  };
}

export function floorRect(x: number, y: number, w: number, d: number, z = 0.01): string {
  return pts([
    iso(x, y, z),
    iso(x + w, y, z),
    iso(x + w, y + d, z),
    iso(x, y + d, z),
  ]);
}

export function polylinePath(coords: Vec3[]): string {
  return coords
    .map((c, idx) => {
      const [px, py] = iso(c[0], c[1], c[2]);
      return `${idx === 0 ? "M" : "L"} ${px} ${py}`;
    })
    .join(" ");
}

export type CameraNode = {
  id: number;
  label: string;
  x: number;
  y: number;
  z: number;
  target: Vec3;
};

export const CAMERA_NODES: CameraNode[] = [
  { id: 0, label: "CAM-01", x: 1.5, y: 5.5, z: TRUSS_Z - 0.14, target: [1.65, 6.2, 0] },
  { id: 1, label: "CAM-02", x: 3.7, y: 4.1, z: TRUSS_Z - 0.14, target: [3.95, 3.8, 0] },
  { id: 2, label: "CAM-03", x: 6.5, y: 3.8, z: TRUSS_Z - 0.14, target: [6.45, 3.55, 0] },
  { id: 3, label: "CAM-04", x: 6.0, y: 5.4, z: TRUSS_Z - 0.14, target: [5.95, 4.9, 0] },
  { id: 4, label: "CAM-05", x: 8.15, y: 5.9, z: TRUSS_Z - 0.14, target: [8.45, 6.8, 0] },
];

export const HERO_STEP_POS: Record<1 | 2 | 3 | 4 | 5, { x: number; y: number; facing: "right" | "left" | "front"; reach?: boolean; bagItems: number }> = {
  1: { x: 1.75, y: 6.25, facing: "right", bagItems: 0 },
  2: { x: 6.35, y: 3.82, facing: "left", reach: true, bagItems: 1 },
  3: { x: 6.35, y: 3.82, facing: "left", reach: true, bagItems: 2 },
  4: { x: 6.75, y: 4.88, facing: "front", bagItems: 4 },
  5: { x: 8.65, y: 6.95, facing: "right", bagItems: 4 },
};

export const JOURNEY_PATH_POINTS: Vec3[] = [
  [0.55, 6.95, 0.025],
  [1.75, 6.25, 0.025],
  [3.05, 5.15, 0.025],
  [4.35, 4.05, 0.025],
  [6.35, 3.82, 0.025],
  [6.75, 4.88, 0.025],
  [7.85, 6.02, 0.025],
  [8.65, 6.95, 0.025],
  [9.25, 7.62, 0.025],
];

// Segment sub-paths corresponding to each step so we can illuminate the active trail cleanly
export const STEP_PATH_SEGMENTS: Record<1 | 2 | 3 | 4 | 5, Vec3[]> = {
  1: [
    [0.55, 6.95, 0.03],
    [1.75, 6.25, 0.03],
  ],
  2: [
    [0.55, 6.95, 0.03],
    [1.75, 6.25, 0.03],
    [3.05, 5.15, 0.03],
    [4.35, 4.05, 0.03],
    [6.35, 3.82, 0.03],
  ],
  3: [
    [0.55, 6.95, 0.03],
    [1.75, 6.25, 0.03],
    [3.05, 5.15, 0.03],
    [4.35, 4.05, 0.03],
    [6.35, 3.82, 0.03],
  ],
  4: [
    [0.55, 6.95, 0.03],
    [1.75, 6.25, 0.03],
    [3.05, 5.15, 0.03],
    [4.35, 4.05, 0.03],
    [6.35, 3.82, 0.03],
    [6.75, 4.88, 0.03],
  ],
  5: [
    [0.55, 6.95, 0.03],
    [1.75, 6.25, 0.03],
    [3.05, 5.15, 0.03],
    [4.35, 4.05, 0.03],
    [6.35, 3.82, 0.03],
    [6.75, 4.88, 0.03],
    [7.85, 6.02, 0.03],
    [8.65, 6.95, 0.03],
    [9.25, 7.62, 0.03],
  ],
};

// Where the hero highlighted shelf item sits (on Aisle 2 front-facing tier)
export const HERO_ITEM_POS: Vec3 = [6.9, 2.92, 1.18];
export const HERO_SECOND_ITEM_POS: Vec3 = [7.55, 2.92, 0.85];
export const HERO_PRODUCE_ITEM_POS: Vec3 = [4.9, 5.45, 0.92];
