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

/**
 * Malai (52..56) + Dokku (57) visual positions for South player (side 0).
 * Same as the 2D game: four squares up the outside of your own arm, one more at the corner,
 * then Dokku in the corner beside the arm.
 */
const SOUTH_MALAI_AND_DOKKU: Array<[number, number]> = [
  [8.15, 12.0], // 52: Malai 1
  [8.15, 11.0], // 53: Malai 2
  [8.15, 10.0], // 54: Malai 3
  [8.15, 9.0],  // 55: Malai 4
  [9.05, 9.1],  // 56: Malai 5 (turns along the corner, as in the 2D board)
  [9.0, 8.2],   // 57: Dokku, beside the corner X square (South's corner of the shared Dokku spot)
];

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
  if (step === STEP_VEEDU) {
    // Neat 2-row pyramid inside South triangle of the 3x3 Veedu, clear of the center golden stud
    const veeduOffsets: Array<[number, number]> = [
      [6.0, 6.78],
      [5.54, 7.10],
      [6.46, 7.10],
      [5.28, 7.42],
      [6.0, 7.42],
      [6.72, 7.42],
    ];
    const [sc, sr] = veeduOffsets[slotIndex % veeduOffsets.length];
    const [rc, rr] = rotateGrid(sc, sr, side);
    return gridToWorld(rc, rr);
  }

  if (step === STEP_PAZHUTHAL) {
    // Resting neatly in the golden victory zone below the corner medallion (like 02.png!)
    const finishOffsets: Array<[number, number]> = [
      [9.4, 11.75],
      [10.0, 11.75],
      [10.6, 11.75],
      [9.4, 12.25],
      [10.0, 12.25],
      [10.6, 12.25],
    ];
    const [sc, sr] = finishOffsets[slotIndex % finishOffsets.length];
    const [rc, rr] = rotateGrid(sc, sr, side);
    return gridToWorld(rc, rr);
  }

  if (step >= STEP_MALAI_START && step <= STEP_DOKKU) {
    const [sc, sr] = SOUTH_MALAI_AND_DOKKU[step - STEP_MALAI_START];
    const [rc, rr] = rotateGrid(sc, sr, side);
    return gridToWorld(rc, rr);
  }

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
