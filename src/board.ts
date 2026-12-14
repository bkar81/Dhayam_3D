import { SeatSide } from './types';

export const BOARD_SIZE = 12.6; // World units across the ivory board surface
export const BOARD_SURFACE_Y = 0.56; // Top surface height of the board

export const STEP_VEEDU = -1;
export const STEP_OWN_COL_END = 4;
export const STEP_MALAI_FOOT = 51;
export const STEP_MALAI_START = 52;
export const STEP_MALAI_END = 56;
export const STEP_DOKKU = 57;
export const STEP_PAZHUTHAL = 58;
/** Same as the 2D game: a coin from step 39 on is a Pazha kaai (🥭). */
export const STEP_PAZHA_KAAI = 39;

/**
 * Steps on the 0..51 track that correspond to the 8 crossed (X) safe squares.
 * Identical for every player due to 4-way rotational symmetry!
 */
export const SAFE_STEPS = new Set<number>([4, 10, 16, 22, 28, 34, 40, 46]);

/**
 * Calibrated normalized [0..1] grid cell centers measured directly from
 * assets/textures/board_top.png so every 3D pawn sits dead-center in its red square.
 */
const X_EDGES = [
  0.0399, 0.1116, 0.1818, 0.2520, 0.3214,
  0.3852, 0.4615, 0.5378, 0.6140,
  0.6778, 0.7472, 0.8174, 0.8884, 0.9593,
];

const Y_EDGES = [
  0.0367, 0.1124, 0.1850, 0.2568, 0.3270,
  0.3923, 0.4641, 0.5359, 0.6077,
  0.6746, 0.7440, 0.8158, 0.8836, 0.9553,
];

function cellCenterNorm(edges: number[], idx: number): number {
  if (idx >= 0 && idx < 13) {
    return (edges[idx] + edges[idx + 1]) * 0.5;
  }
  // Extrapolate smoothly for out-of-grid Malai/Dokku positions
  const avg = 0.0705;
  if (idx < 0) return edges[0] + (idx + 0.5) * avg;
  return edges[13] + (idx - 12.5) * avg;
}

/**
 * Convert fractional grid coordinate (col, row) where col, row in [0..12]
 * into 3D world (x, z) on the board surface.
 */
export function gridToWorld(col: number, row: number): { x: number; z: number } {
  const cFloor = Math.floor(col);
  const cFrac = col - cFloor;
  const rFloor = Math.floor(row);
  const rFrac = row - rFloor;

  const u0 = cellCenterNorm(X_EDGES, cFloor);
  const u1 = cellCenterNorm(X_EDGES, cFloor + 1);
  const u = u0 + (u1 - u0) * cFrac;

  const v0 = cellCenterNorm(Y_EDGES, rFloor);
  const v1 = cellCenterNorm(Y_EDGES, rFloor + 1);
  const v = v0 + (v1 - v0) * rFrac;

  return {
    x: (u - 0.5) * BOARD_SIZE,
    z: (v - 0.5) * BOARD_SIZE,
  };
}

/**
 * Rotate a (col, row) coordinate clockwise by side * 90 degrees around center (6, 6).
 * side 0 = South (Bottom), 1 = West (Left), 2 = North (Top), 3 = East (Right)
 */
export function rotateGrid(col: number, row: number, side: SeatSide): [number, number] {
  const dx = col - 6;
  const dy = row - 6;
  switch (side) {
    case 0: return [6 + dx, 6 + dy];
    case 1: return [6 - dy, 6 + dx];
    case 2: return [6 - dx, 6 - dy];
    case 3: return [6 + dy, 6 - dx];
  }
}

/**
 * Exact 52-square main track (steps 0..51) for South player (side 0),
 * traced directly from reference image 02.png:
 * - Own center column going down: (6,8) -> (6,12) [steps 0..4]
 * - Clockwise around outer perimeter of all 4 arms: (5,12) -> ... -> (7,12) [steps 5..51]
 */
const SOUTH_MAIN_TRACK: Array<[number, number]> = [
  // Own center column (steps 0..4)
  [6, 8], [6, 9], [6, 10], [6, 11], [6, 12],
  // Bottom arm left col up (5..9)
  [5, 12], [5, 11], [5, 10], [5, 9], [5, 8],
  // Bottom-left corner X (10)
  [4, 8],
  // Left arm bottom row left (11..15)
  [4, 7], [3, 7], [2, 7], [1, 7], [0, 7],
  // Left arm tip X (16)
  [0, 6],
  // Left arm top row right (17..21)
  [0, 5], [1, 5], [2, 5], [3, 5], [4, 5],
  // Top-left corner X (22)
  [4, 4],
  // Top arm left col up (23..27)
  [5, 4], [5, 3], [5, 2], [5, 1], [5, 0],
  // Top arm tip X (28)
  [6, 0],
  // Top arm right col down (29..33)
  [7, 0], [7, 1], [7, 2], [7, 3], [7, 4],
  // Top-right corner X (34)
  [8, 4],
  // Right arm top row right (35..39)
  [8, 5], [9, 5], [10, 5], [11, 5], [12, 5],
  // Right arm tip X (40)
  [12, 6],
  // Right arm bottom row left (41..45)
  [12, 7], [11, 7], [10, 7], [9, 7], [8, 7],
  // Bottom-right corner X (46)
  [8, 8],
  // Bottom arm right col down to foot of Malai (47..51)
  [7, 8], [7, 9], [7, 10], [7, 11], [7, 12],
];

/*
 * Malai (52..56), Dokku (57) and finished coins (58): the same places as on the 2D board.
 * The 2D board is 1254 px with grid lines at X2 / Y2 (the 3D board picture uses the same grid).
 * Positions are given for the bottom player (side 0) in 2D grid-line units (u, v in 0..13)
 * and turned for the other sides, exactly like the 2D game's rot().
 */
const X2 = [50, 140, 228, 316, 403, 483, 577, 673, 769, 848, 935, 1023, 1112, 1200];
const Y2 = [50, 144, 234, 324, 413, 494, 583, 673, 764, 847, 935, 1024, 1109, 1198];
const BW2 = 1254;
const S2 = 88; // 2D square size in px
function interp2(arr: number[], u: number): number {
  if (u <= 0) return arr[0] + u * (arr[1] - arr[0]);
  if (u >= 13) return arr[13] + (u - 13) * (arr[13] - arr[12]);
  const i = Math.floor(u);
  const f = u - i;
  return arr[i] + f * (arr[i + 1] - arr[i]);
}
function uninterp2(arr: number[], p: number): number {
  if (p <= arr[0]) return (p - arr[0]) / (arr[1] - arr[0]);
  if (p >= arr[13]) return 13 + (p - arr[13]) / (arr[13] - arr[12]);
  let i = 0;
  while (i < 12 && p > arr[i + 1]) i++;
  return i + (p - arr[i]) / (arr[i + 1] - arr[i]);
}
/** 2D rot(): turn (u, v) a quarter clockwise per side. */
function rot2(u: number, v: number, side: SeatSide): [number, number] {
  for (let i = 0; i < side; i++) {
    const t = u;
    u = 13 - v;
    v = t;
  }
  return [u, v];
}
function rotvec2(dx: number, dy: number, side: SeatSide): [number, number] {
  for (let i = 0; i < side; i++) {
    const t = dx;
    dx = -dy;
    dy = t;
  }
  return [dx, dy];
}
const pxToWorld = (x: number, y: number) => ({ x: (x / BW2 - 0.5) * BOARD_SIZE, z: (y / BW2 - 0.5) * BOARD_SIZE });

/** Bottom player's spots, in 2D board pixels (from the 2D game's homeXY: where each coin stands). */
const SOUTH_MALAI_DOKKU_PX: Array<[number, number]> = [
  [X2[8] + 0.32 * S2, Y2[13]], // 52: Malai 1, outside the right edge of your own arm
  [X2[8] + 0.32 * S2, Y2[12]], // 53: Malai 2
  [X2[8] + 0.32 * S2, Y2[11]], // 54: Malai 3
  [X2[8] + 0.32 * S2, Y2[10]], // 55: Malai 4
  [X2[9] + 12, 878],           // 56: Malai 5, turning into the corner
  [X2[9] + 29, 820],           // 57: Dokku, in the corner beside the crossed square
];
/** Spot in 2D grid-line units for any side. */
function malaiUV(side: SeatSide, step: number): [number, number] {
  const [x, y] = SOUTH_MALAI_DOKKU_PX[step - STEP_MALAI_START];
  return rot2(uninterp2(X2, x), uninterp2(Y2, y), side);
}
/** World position of a Malai / Dokku spot; unit > 0 places extra coins beside it, away from the arm (as in 2D). */
export function malaiWorldPos(side: SeatSide, step: number, unit = 0): { x: number; z: number } {
  const [u, v] = malaiUV(side, step);
  const [dx, dy] = rotvec2(unit * 0.4 * S2, 0, side);
  return pxToWorld(interp2(X2, u) + dx, interp2(Y2, v) + dy);
}
/** Coins still at home in the centre: the 2D game's six places in each player's triangle. */
const BASE0: Array<[number, number]> = [[-0.55, 1.15], [0, 1.15], [0.55, 1.15], [-0.28, 0.8], [0.28, 0.8], [0, 0.47]];
function veeduWorldPos(side: SeatSide, slot: number): { x: number; z: number } {
  const [bu, bv] = BASE0[slot % BASE0.length];
  const [du, dv] = rotvec2(bu, bv, side);
  return pxToWorld(interp2(X2, 6.5 + du), interp2(Y2, 6.5 + dv));
}
/** One 2D square (88 px) in world units. */
export const SQUARE_WORLD = (S2 / BW2) * BOARD_SIZE;
/** Finished coins: a row of six in the corner below your Malai (2D FIN0). */
function finishWorldPos(side: SeatSide, slot: number): { x: number; z: number } {
  const [u, v] = rot2(9.35 + 0.5 * (slot % 6), 12.55, side);
  return pxToWorld(interp2(X2, u), interp2(Y2, v));
}

/**
 * Returns a canonical board-square key for collision / cutting checks!
 * - Steps 0..51: returns "c,r" of the physical grid square (shared across all players)
 * - Steps 52..56 (Malai): private to each player ("malai_side_step")
 * - Step 57 (Dokku): ONE shared spot for all players ("DOKKU")
 * - Step -1 / 58: non-colliding
 */
export function getSquareKey(side: SeatSide, step: number): string {
  if (step === STEP_VEEDU) return `VEEDU_${side}`;
  if (step === STEP_PAZHUTHAL) return `PAZHUTHAL_${side}`;
  if (step === STEP_DOKKU) return 'DOKKU';
  if (step >= STEP_MALAI_START && step <= STEP_MALAI_END) {
    return `MALAI_${side}_${step}`;
  }
  const [c, r] = rotateGrid(SOUTH_MAIN_TRACK[step][0], SOUTH_MAIN_TRACK[step][1], side);
  return `${Math.round(c)},${Math.round(r)}`;
}

export function isStepSafe(step: number): boolean {
  if (step === STEP_VEEDU || step === STEP_PAZHUTHAL) return true;
  if (step >= STEP_MALAI_START && step <= STEP_MALAI_END) return true;
  return SAFE_STEPS.has(step);
}

/**
 * Returns the 3D world position (x, z) for a piece at (side, step).
 * slotIndex (0..5) fans out multiple pawns neatly inside Veedu or Pazhuthal.
 */
export function getStepWorldPos(side: SeatSide, step: number, slotIndex = 0): { x: number; z: number } {
  if (step === STEP_VEEDU) return veeduWorldPos(side, slotIndex);

  if (step === STEP_PAZHUTHAL) return finishWorldPos(side, slotIndex);

  if (step >= STEP_MALAI_START && step <= STEP_DOKKU) return malaiWorldPos(side, step, slotIndex);

  const [sc, sr] = SOUTH_MAIN_TRACK[step];
  const [rc, rr] = rotateGrid(sc, sr, side);
  return gridToWorld(rc, rr);
}

/**
 * Returns the 4 standard seat sides for 2, 3, or 4 players.
 */
export function getSidesForPlayerCount(count: 2 | 3 | 4): SeatSide[] {
  if (count === 2) return [0, 2]; // South vs North
  if (count === 3) return [0, 1, 2]; // South, West, North
  return [0, 1, 2, 3]; // South, West, North, East
}

/**
 * Where coins sit inside one square and how big they are, for 1 to many coins
 * (2D layout: side by side for 2, a triangle for 3, 2 by 2 for 4, two rows for 5 and 6).
 * Points are in squares from the centre; the scale is applied to the whole 3D coin.
 */
export function crowdLayout(n: number): [Array<[number, number]>, number] {
  switch (n) {
    case 1: return [[[0, 0]], 1];
    case 2: return [[[-0.24, 0], [0.24, 0]], 0.66];
    case 3: return [[[0, -0.2], [-0.24, 0.17], [0.24, 0.17]], 0.62];
    case 4: return [[[-0.22, -0.19], [0.22, -0.19], [-0.22, 0.19], [0.22, 0.19]], 0.55];
    case 5: return [[[-0.17, -0.19], [0.17, -0.19], [-0.31, 0.19], [0, 0.19], [0.31, 0.19]], 0.44];
    case 6: return [[[-0.31, -0.19], [0, -0.19], [0.31, -0.19], [-0.31, 0.19], [0, 0.19], [0.31, 0.19]], 0.44];
  }
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  const step = 0.84 / cols;
  const pts: Array<[number, number]> = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    pts.push([(c - (cols - 1) / 2) * step, (r - (rows - 1) / 2) * step]);
  }
  return [pts, Math.max(0.24, (step * SQUARE_WORLD) / 0.61)];
}
