// src/main.ts
import * as THREE2 from "three";

// src/types.ts
var THROW_VALUES = [1, 2, 3, 4, 5, 6, 12];
var GEM_PALETTES = {
  blue: { id: "blue", label: "Blue", hex: "#1c56d8", emissive: "#071b52", roughness: 0.12, metalness: 0.08 },
  amber: { id: "amber", label: "Amber", hex: "#d98218", emissive: "#4d2704", roughness: 0.14, metalness: 0.1 },
  red: { id: "red", label: "Red", hex: "#cc1b2c", emissive: "#4a060e", roughness: 0.12, metalness: 0.08 },
  green: { id: "green", label: "Green", hex: "#1c9e44", emissive: "#063814", roughness: 0.12, metalness: 0.08 },
  lavender: { id: "lavender", label: "Lavender", hex: "#8c42d6", emissive: "#2c0d52", roughness: 0.14, metalness: 0.08 },
  diamond: { id: "diamond", label: "Diamond", hex: "#dce7f5", emissive: "#34475c", roughness: 0.06, metalness: 0.18 },
  pearl: { id: "pearl", label: "Pearl", hex: "#f3efe6", emissive: "#3d372b", roughness: 0.22, metalness: 0.12 },
  black: { id: "black", label: "Black", hex: "#2b2d36", emissive: "#0c0d12", roughness: 0.14, metalness: 0.25 },
  violet: { id: "violet", label: "Violet", hex: "#57128a", emissive: "#1e0436", roughness: 0.14, metalness: 0.1 },
  pink: { id: "pink", label: "Pink", hex: "#e85d99", emissive: "#4d132d", roughness: 0.14, metalness: 0.08 }
};
var GEM_COLOR_LIST = [
  "blue",
  "amber",
  "red",
  "green",
  "lavender",
  "diamond",
  "pearl",
  "black",
  "violet",
  "pink"
];

// src/board.ts
var BOARD_SIZE = 12.6;
var BOARD_SURFACE_Y = 0.56;
var STEP_VEEDU = -1;
var STEP_OWN_COL_END = 4;
var STEP_MALAI_FOOT = 51;
var STEP_MALAI_START = 52;
var STEP_MALAI_END = 55;
var STEP_DOKKU = 56;
var STEP_PAZHUTHAL = 57;
var STEP_PAZHA_KAAI = 36;
var SAFE_STEPS = /* @__PURE__ */ new Set([4, 10, 16, 22, 28, 34, 40, 46]);
var X_EDGES = [
  0.0399,
  0.1116,
  0.1818,
  0.252,
  0.3214,
  0.3852,
  0.4615,
  0.5378,
  0.614,
  0.6778,
  0.7472,
  0.8174,
  0.8884,
  0.9593
];
var Y_EDGES = [
  0.0367,
  0.1124,
  0.185,
  0.2568,
  0.327,
  0.3923,
  0.4641,
  0.5359,
  0.6077,
  0.6746,
  0.744,
  0.8158,
  0.8836,
  0.9553
];
function cellCenterNorm(edges, idx) {
  if (idx >= 0 && idx < 13) {
    return (edges[idx] + edges[idx + 1]) * 0.5;
  }
  const avg = 0.0705;
  if (idx < 0) return edges[0] + (idx + 0.5) * avg;
  return edges[13] + (idx - 12.5) * avg;
}
function gridToWorld(col, row) {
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
    z: (v - 0.5) * BOARD_SIZE
  };
}
function rotateGrid(col, row, side) {
  const dx = col - 6;
  const dy = row - 6;
  switch (side) {
    case 0:
      return [6 + dx, 6 + dy];
    case 1:
      return [6 - dy, 6 + dx];
    case 2:
      return [6 - dx, 6 - dy];
    case 3:
      return [6 + dy, 6 - dx];
  }
}
var SOUTH_MAIN_TRACK = [
  // Own center column (steps 0..4)
  [6, 8],
  [6, 9],
  [6, 10],
  [6, 11],
  [6, 12],
  // Bottom arm left col up (5..9)
  [5, 12],
  [5, 11],
  [5, 10],
  [5, 9],
  [5, 8],
  // Bottom-left corner X (10)
  [4, 8],
  // Left arm bottom row left (11..15)
  [4, 7],
  [3, 7],
  [2, 7],
  [1, 7],
  [0, 7],
  // Left arm tip X (16)
  [0, 6],
  // Left arm top row right (17..21)
  [0, 5],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
  // Top-left corner X (22)
  [4, 4],
  // Top arm left col up (23..27)
  [5, 4],
  [5, 3],
  [5, 2],
  [5, 1],
  [5, 0],
  // Top arm tip X (28)
  [6, 0],
  // Top arm right col down (29..33)
  [7, 0],
  [7, 1],
  [7, 2],
  [7, 3],
  [7, 4],
  // Top-right corner X (34)
  [8, 4],
  // Right arm top row right (35..39)
  [8, 5],
  [9, 5],
  [10, 5],
  [11, 5],
  [12, 5],
  // Right arm tip X (40)
  [12, 6],
  // Right arm bottom row left (41..45)
  [12, 7],
  [11, 7],
  [10, 7],
  [9, 7],
  [8, 7],
  // Bottom-right corner X (46)
  [8, 8],
  // Bottom arm right col down to foot of Malai (47..51)
  [7, 8],
  [7, 9],
  [7, 10],
  [7, 11],
  [7, 12]
];
var SOUTH_MALAI_AND_DOKKU = [
  [8.15, 12],
  // 52: Malai 1
  [8.15, 11],
  // 53: Malai 2
  [8.15, 10],
  // 54: Malai 3
  [8.15, 9],
  // 55: Malai 4
  [9.05, 8.25]
  // 56: Dokku (South's visual corner of the shared Dokku spot)
];
function getSquareKey(side, step) {
  if (step === STEP_VEEDU) return `VEEDU_${side}`;
  if (step === STEP_PAZHUTHAL) return `PAZHUTHAL_${side}`;
  if (step === STEP_DOKKU) return "DOKKU";
  if (step >= STEP_MALAI_START && step <= STEP_MALAI_END) {
    return `MALAI_${side}_${step}`;
  }
  const [c, r] = rotateGrid(SOUTH_MAIN_TRACK[step][0], SOUTH_MAIN_TRACK[step][1], side);
  return `${Math.round(c)},${Math.round(r)}`;
}
function isStepSafe(step) {
  if (step === STEP_VEEDU || step === STEP_PAZHUTHAL) return true;
  if (step >= STEP_MALAI_START && step <= STEP_MALAI_END) return true;
  return SAFE_STEPS.has(step);
}
function getStepWorldPos(side, step, slotIndex = 0) {
  if (step === STEP_VEEDU) {
    const veeduOffsets = [
      [6, 6.78],
      [5.54, 7.1],
      [6.46, 7.1],
      [5.28, 7.42],
      [6, 7.42],
      [6.72, 7.42]
    ];
    const [sc2, sr2] = veeduOffsets[slotIndex % veeduOffsets.length];
    const [rc2, rr2] = rotateGrid(sc2, sr2, side);
    return gridToWorld(rc2, rr2);
  }
  if (step === STEP_PAZHUTHAL) {
    const finishOffsets = [
      [9.4, 11.75],
      [10, 11.75],
      [10.6, 11.75],
      [9.4, 12.25],
      [10, 12.25],
      [10.6, 12.25]
    ];
    const [sc2, sr2] = finishOffsets[slotIndex % finishOffsets.length];
    const [rc2, rr2] = rotateGrid(sc2, sr2, side);
    return gridToWorld(rc2, rr2);
  }
  if (step >= STEP_MALAI_START && step <= STEP_DOKKU) {
    const [sc2, sr2] = SOUTH_MALAI_AND_DOKKU[step - STEP_MALAI_START];
    const [rc2, rr2] = rotateGrid(sc2, sr2, side);
    return gridToWorld(rc2, rr2);
  }
  const [sc, sr] = SOUTH_MAIN_TRACK[step];
  const [rc, rr] = rotateGrid(sc, sr, side);
  return gridToWorld(rc, rr);
}
function getSidesForPlayerCount(count) {
  if (count === 2) return [0, 2];
  if (count === 3) return [0, 1, 2];
  return [0, 1, 2, 3];
}

// src/rules.ts
function createEmptyTally() {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 12: 0 };
}
function cloneTally(t) {
  return { 1: t[1], 2: t[2], 3: t[3], 4: t[4], 5: t[5], 6: t[6], 12: t[12] };
}
function totalTallyCount(t) {
  let s = 0;
  for (const v of THROW_VALUES) s += t[v];
  return s;
}
function clonePlayers(players) {
  return players.map((p) => ({ ...p }));
}
function clonePieces(pieces) {
  return pieces.map((c) => ({ ...c }));
}
function takeSnapshot(state2) {
  return {
    players: clonePlayers(state2.players),
    pieces: clonePieces(state2.pieces),
    tally: cloneTally(state2.tally),
    pendingExtraRounds: state2.pendingExtraRounds,
    inExtraVettudhalRound: state2.inExtraVettudhalRound,
    vettudhalMadeThisRound: state2.vettudhalMadeThisRound
  };
}
function applySnapshot(state2, snap) {
  state2.players = clonePlayers(snap.players);
  state2.pieces = clonePieces(snap.pieces);
  state2.tally = cloneTally(snap.tally);
  state2.pendingExtraRounds = snap.pendingExtraRounds;
  state2.inExtraVettudhalRound = snap.inExtraVettudhalRound;
  state2.vettudhalMadeThisRound = snap.vettudhalMadeThisRound;
  state2.selectedThrows = [];
}
function createInitialGameState(setups) {
  const players = setups.map((s, idx) => ({
    index: idx,
    side: s.side,
    name: s.name,
    gem: s.gem,
    isAI: s.isAI,
    hasOpened: false,
    hasCut: false,
    finishedCount: 0
  }));
  const pieces = [];
  for (let p = 0; p < players.length; p++) {
    for (let c = 0; c < 6; c++) {
      pieces.push({
        id: `p${p}_c${c}`,
        playerIndex: p,
        step: STEP_VEEDU,
        isJodu: false,
        merged: false
      });
    }
  }
  return {
    screen: "title",
    players,
    pieces,
    currentPlayerIndex: 0,
    phase: "rolling",
    tally: createEmptyTally(),
    selectedThrows: [],
    lastRoll: null,
    pendingExtraRounds: 0,
    inExtraVettudhalRound: false,
    vettudhalMadeThisRound: false,
    undoStack: [],
    redoStack: [],
    preVettudhalSnapshot: null,
    winnerIndex: null,
    statusMessage: `${players[0].name}'s turn \u2014 tap the tray to roll!`,
    turnNumber: 1
  };
}
function rollDhayakattai(rng = Math.random) {
  const dieA = Math.floor(rng() * 4);
  const dieB = Math.floor(rng() * 4);
  const raw = dieA + dieB;
  const value = raw === 0 ? 12 : raw;
  const extraThrow = value === 1 || value === 5 || value === 6 || value === 12;
  return { dieA, dieB, value, extraThrow };
}
function getActivePieces(pieces, playerIndex) {
  return pieces.filter((p) => p.playerIndex === playerIndex && !p.merged);
}
function hasCoinsInVeedu(pieces, playerIndex) {
  return pieces.some((p) => p.playerIndex === playerIndex && !p.merged && p.step === STEP_VEEDU);
}
function allSixInVeedu(pieces, playerIndex) {
  const active = getActivePieces(pieces, playerIndex);
  return active.length === 6 && active.every((p) => p.step === STEP_VEEDU);
}
function canBringAllSixOut(state2) {
  if (state2.phase !== "moving") return false;
  const pIdx = state2.currentPlayerIndex;
  const player = state2.players[pIdx];
  if (!player.hasOpened) return false;
  return allSixInVeedu(state2.pieces, pIdx) && state2.tally[1] >= 1 && state2.tally[5] >= 1;
}
function getJoduOptions(state2) {
  if (state2.phase !== "moving") return [];
  const pIdx = state2.currentPlayerIndex;
  const singlesByStep = /* @__PURE__ */ new Map();
  for (const pc of state2.pieces) {
    if (pc.playerIndex === pIdx && !pc.merged && !pc.isJodu && pc.step >= 0 && pc.step <= STEP_OWN_COL_END) {
      const list = singlesByStep.get(pc.step) ?? [];
      list.push(pc);
      singlesByStep.set(pc.step, list);
    }
  }
  const options = [];
  for (const [step, list] of singlesByStep.entries()) {
    if (list.length >= 2) {
      options.push({ pieceIdA: list[0].id, pieceIdB: list[1].id, step });
    }
  }
  return options;
}
function evaluateLandingCuts(players, pieces, movingPiece, toStep) {
  if (isStepSafe(toStep)) {
    return { cutPieces: [], distinctOpponentsCut: 0 };
  }
  const mover = players[movingPiece.playerIndex];
  const targetKey = getSquareKey(mover.side, toStep);
  const occupants = pieces.filter((pc) => {
    if (pc.merged || pc.id === movingPiece.id) return false;
    if (pc.step === STEP_VEEDU || pc.step === STEP_PAZHUTHAL) return false;
    const owner = players[pc.playerIndex];
    return getSquareKey(owner.side, pc.step) === targetKey;
  });
  const enemyOccupants = occupants.filter((pc) => pc.playerIndex !== movingPiece.playerIndex);
  if (enemyOccupants.length === 0) {
    return { cutPieces: [], distinctOpponentsCut: 0 };
  }
  if (toStep === STEP_DOKKU) {
    const cutPieces = movingPiece.isJodu ? enemyOccupants : enemyOccupants.filter((pc) => !pc.isJodu);
    const opps2 = new Set(cutPieces.map((pc) => pc.playerIndex));
    return { cutPieces, distinctOpponentsCut: opps2.size };
  }
  if (movingPiece.isJodu) {
    const opps2 = new Set(enemyOccupants.map((pc) => pc.playerIndex));
    return { cutPieces: enemyOccupants, distinctOpponentsCut: opps2.size };
  }
  const hasEnemyJodu = enemyOccupants.some((pc) => pc.isJodu);
  const hasOwnJodu = occupants.some((pc) => pc.playerIndex === movingPiece.playerIndex && pc.isJodu);
  if (hasOwnJodu) {
    const cutPieces = enemyOccupants.filter((pc) => !pc.isJodu);
    const opps2 = new Set(cutPieces.map((pc) => pc.playerIndex));
    return { cutPieces, distinctOpponentsCut: opps2.size };
  }
  if (hasEnemyJodu) {
    return { cutPieces: [], distinctOpponentsCut: 0 };
  }
  const opps = new Set(enemyOccupants.map((pc) => pc.playerIndex));
  return { cutPieces: enemyOccupants, distinctOpponentsCut: opps.size };
}
function evaluateMoveForPiece(players, pieces, piece, throwsUsed) {
  if (throwsUsed.length === 0 || piece.merged || piece.step === STEP_PAZHUTHAL) {
    return null;
  }
  const player = players[piece.playerIndex];
  if (!player.hasOpened) return null;
  const anyInVeedu = hasCoinsInVeedu(pieces, piece.playerIndex);
  const containsDhayam = throwsUsed.includes(1);
  if (anyInVeedu && containsDhayam && piece.step !== STEP_VEEDU) {
    return null;
  }
  if (piece.step === STEP_VEEDU) {
    if (piece.isJodu) return null;
    if (throwsUsed.length !== 1) return null;
    const v = throwsUsed[0];
    if (v !== 1 && v !== 5) return null;
    const toStep2 = 0;
    const { cutPieces: cutPieces2, distinctOpponentsCut: distinctOpponentsCut2 } = evaluateLandingCuts(players, pieces, piece, toStep2);
    return {
      pieceId: piece.id,
      throwsUsed: [...throwsUsed],
      fromStep: STEP_VEEDU,
      toStep: toStep2,
      willCut: cutPieces2.length > 0,
      cutOpponentsCount: distinctOpponentsCut2,
      isFinish: false
    };
  }
  if (piece.isJodu) {
    const sum = throwsUsed.reduce((a, b) => a + b, 0);
    if (sum % 2 !== 0) return null;
    const delta2 = sum / 2;
    const toStep2 = piece.step + delta2;
    if (!player.hasCut && toStep2 > STEP_MALAI_FOOT) return null;
    if (toStep2 > STEP_PAZHUTHAL) return null;
    const { cutPieces: cutPieces2, distinctOpponentsCut: distinctOpponentsCut2 } = evaluateLandingCuts(players, pieces, piece, toStep2);
    return {
      pieceId: piece.id,
      throwsUsed: [...throwsUsed],
      fromStep: piece.step,
      toStep: toStep2,
      willCut: cutPieces2.length > 0,
      cutOpponentsCount: distinctOpponentsCut2,
      isFinish: toStep2 === STEP_PAZHUTHAL
    };
  }
  if (throwsUsed.length !== 1) return null;
  const delta = throwsUsed[0];
  const toStep = piece.step + delta;
  if (!player.hasCut && toStep > STEP_MALAI_FOOT) return null;
  if (toStep > STEP_PAZHUTHAL) return null;
  const { cutPieces, distinctOpponentsCut } = evaluateLandingCuts(players, pieces, piece, toStep);
  return {
    pieceId: piece.id,
    throwsUsed: [...throwsUsed],
    fromStep: piece.step,
    toStep,
    willCut: cutPieces.length > 0,
    cutOpponentsCount: distinctOpponentsCut,
    isFinish: toStep === STEP_PAZHUTHAL
  };
}
function getValidMovesForSelection(state2) {
  if (state2.phase !== "moving" || state2.selectedThrows.length === 0) return [];
  const pIdx = state2.currentPlayerIndex;
  const results = [];
  for (const pc of state2.pieces) {
    if (pc.playerIndex !== pIdx || pc.merged || pc.step === STEP_PAZHUTHAL) continue;
    const opt = evaluateMoveForPiece(state2.players, state2.pieces, pc, state2.selectedThrows);
    if (opt) results.push(opt);
  }
  return results;
}
function applyMoveRaw(players, pieces, tally, move) {
  const piece = pieces.find((p) => p.id === move.pieceId);
  const player = players[piece.playerIndex];
  for (const v of move.throwsUsed) {
    tally[v] -= 1;
  }
  piece.step = move.toStep;
  if (move.toStep === STEP_PAZHUTHAL) {
    player.finishedCount += piece.isJodu ? 2 : 1;
    return { cutPiecesIds: [], distinctOpponentsCut: 0 };
  }
  const { cutPieces, distinctOpponentsCut } = evaluateLandingCuts(players, pieces, piece, move.toStep);
  const cutPiecesIds = [];
  if (cutPieces.length > 0) {
    player.hasCut = true;
    for (const victim of cutPieces) {
      cutPiecesIds.push(victim.id);
      if (victim.isJodu) {
        victim.isJodu = false;
        victim.step = STEP_VEEDU;
        const partner = pieces.find(
          (p) => p.playerIndex === victim.playerIndex && p.merged
        );
        if (partner) {
          partner.merged = false;
          partner.isJodu = false;
          partner.step = STEP_VEEDU;
        }
      } else {
        victim.step = STEP_VEEDU;
      }
    }
  }
  return { cutPiecesIds, distinctOpponentsCut };
}
function getEvenThrowSubsets(tally) {
  const available = [];
  for (const v of THROW_VALUES) {
    for (let i = 0; i < Math.min(tally[v], 3); i++) {
      available.push(v);
    }
  }
  const results = [];
  const seen = /* @__PURE__ */ new Set();
  function dfs(start, curr, sum) {
    if (curr.length > 0 && sum % 2 === 0) {
      const key = curr.join(",");
      if (!seen.has(key)) {
        seen.add(key);
        results.push([...curr]);
      }
    }
    if (curr.length >= 4) return;
    for (let i = start; i < available.length; i++) {
      if (i > start && available[i] === available[i - 1]) continue;
      curr.push(available[i]);
      dfs(i + 1, curr, sum + available[i]);
      curr.pop();
    }
  }
  dfs(0, [], 0);
  return results;
}
function canUseAllThrows(players, pieces, playerIndex, tally, nodeBudget = { remaining: 600 }) {
  const remainingCount = totalTallyCount(tally);
  if (remainingCount === 0) return true;
  if (nodeBudget.remaining <= 0) return true;
  nodeBudget.remaining -= 1;
  const player = players[playerIndex];
  if (!player.hasOpened) return false;
  if (allSixInVeedu(pieces, playerIndex) && tally[1] >= 1 && tally[5] >= 1) {
    const nextPlayers = clonePlayers(players);
    const nextPieces = clonePieces(pieces);
    const nextTally = cloneTally(tally);
    nextTally[1] -= 1;
    nextTally[5] -= 1;
    for (const pc of nextPieces) {
      if (pc.playerIndex === playerIndex && !pc.merged) pc.step = 0;
    }
    if (canUseAllThrows(nextPlayers, nextPieces, playerIndex, nextTally, nodeBudget)) {
      return true;
    }
  }
  const active = getActivePieces(pieces, playerIndex).filter((p) => p.step !== STEP_PAZHUTHAL);
  const seenPieceState = /* @__PURE__ */ new Set();
  const uniquePieces = [];
  for (const pc of active) {
    const k = `${pc.step}_${pc.isJodu ? "J" : "S"}`;
    if (!seenPieceState.has(k)) {
      seenPieceState.add(k);
      uniquePieces.push(pc);
    }
  }
  for (const v of THROW_VALUES) {
    if (tally[v] <= 0) continue;
    for (const pc of uniquePieces) {
      const opt = evaluateMoveForPiece(players, pieces, pc, [v]);
      if (!opt) continue;
      const nextPlayers = clonePlayers(players);
      const nextPieces = clonePieces(pieces);
      const nextTally = cloneTally(tally);
      applyMoveRaw(nextPlayers, nextPieces, nextTally, opt);
      if (canUseAllThrows(nextPlayers, nextPieces, playerIndex, nextTally, nodeBudget)) {
        return true;
      }
    }
  }
  const jodus = uniquePieces.filter((p) => p.isJodu);
  if (jodus.length > 0) {
    const subsets = getEvenThrowSubsets(tally).filter((s) => s.length >= 2);
    for (const sub of subsets) {
      for (const pc of jodus) {
        const opt = evaluateMoveForPiece(players, pieces, pc, sub);
        if (!opt) continue;
        const nextPlayers = clonePlayers(players);
        const nextPieces = clonePieces(pieces);
        const nextTally = cloneTally(tally);
        applyMoveRaw(nextPlayers, nextPieces, nextTally, opt);
        if (canUseAllThrows(nextPlayers, nextPieces, playerIndex, nextTally, nodeBudget)) {
          return true;
        }
      }
    }
  }
  return false;
}
function applyDiceRoll(state2, roll) {
  if (state2.phase !== "rolling") {
    return { event: "none", message: state2.statusMessage };
  }
  const player = state2.players[state2.currentPlayerIndex];
  state2.lastRoll = roll;
  state2.tally[roll.value] += 1;
  if (state2.inExtraVettudhalRound && state2.undoStack.length > 0) {
    state2.undoStack = [];
    state2.redoStack = [];
  }
  if (roll.extraThrow) {
    const label = roll.value === 1 ? "Dhayam (1)" : String(roll.value);
    state2.statusMessage = `${player.name} rolled ${label}! Roll again!`;
    return { event: "roll", message: state2.statusMessage };
  }
  state2.phase = "moving";
  state2.undoStack = [];
  state2.redoStack = [];
  state2.selectedThrows = [];
  if (!player.hasOpened) {
    if (state2.tally[1] > 0) {
      player.hasOpened = true;
    } else {
      state2.tally = createEmptyTally();
      state2.statusMessage = `${player.name} needs a Dhayam (1) to start \u2014 tap Next!`;
      return { event: "cancelled", message: state2.statusMessage };
    }
  }
  if (!canUseAllThrows(state2.players, state2.pieces, state2.currentPlayerIndex, state2.tally)) {
    if (state2.inExtraVettudhalRound && state2.preVettudhalSnapshot) {
      applySnapshot(state2, state2.preVettudhalSnapshot);
      state2.preVettudhalSnapshot = null;
      state2.inExtraVettudhalRound = false;
      state2.pendingExtraRounds = 0;
      state2.tally = createEmptyTally();
      state2.phase = "moving";
      state2.statusMessage = `Extra throws couldn't all be used \u2014 Vettudhal undone automatically!`;
      return { event: "cancelled", message: state2.statusMessage };
    }
    state2.tally = createEmptyTally();
    state2.statusMessage = `Throws cannot all be used \u2014 cancelled! Tap Next.`;
    return { event: "cancelled", message: state2.statusMessage };
  }
  for (const v of THROW_VALUES) {
    if (state2.tally[v] > 0) {
      state2.selectedThrows = [v];
      break;
    }
  }
  state2.statusMessage = `${player.name}: select a throw, then tap a highlighted pawn.`;
  return { event: "roll", message: state2.statusMessage };
}
function executeMove(state2, move) {
  if (state2.phase !== "moving") return { event: "none", message: state2.statusMessage };
  if (move.willCut && !state2.preVettudhalSnapshot) {
    state2.preVettudhalSnapshot = takeSnapshot(state2);
  }
  state2.undoStack.push(takeSnapshot(state2));
  state2.redoStack = [];
  const { cutPiecesIds, distinctOpponentsCut } = applyMoveRaw(
    state2.players,
    state2.pieces,
    state2.tally,
    move
  );
  const player = state2.players[state2.currentPlayerIndex];
  if (distinctOpponentsCut > 0) {
    state2.pendingExtraRounds += distinctOpponentsCut;
    state2.vettudhalMadeThisRound = true;
  }
  state2.selectedThrows = [];
  for (const v of THROW_VALUES) {
    if (state2.tally[v] > 0) {
      state2.selectedThrows = [v];
      break;
    }
  }
  if (player.finishedCount >= 6) {
    state2.winnerIndex = player.index;
    state2.phase = "gameover";
    state2.screen = "gameover";
    state2.statusMessage = `${player.name} achieves Pazhuthal Victory!`;
    return {
      event: "victory",
      message: state2.statusMessage,
      movedPieceId: move.pieceId,
      fromStep: move.fromStep,
      toStep: move.toStep,
      cutPieceIds: cutPiecesIds
    };
  }
  const remaining = totalTallyCount(state2.tally);
  if (move.isFinish) {
    state2.statusMessage = `Pazhuthal! ${player.name} finished a pawn (${player.finishedCount}/6)!`;
    return {
      event: "pazhuthal",
      message: state2.statusMessage,
      movedPieceId: move.pieceId,
      fromStep: move.fromStep,
      toStep: move.toStep
    };
  }
  if (distinctOpponentsCut > 0) {
    state2.statusMessage = `Vettudhal! ${player.name} cut an opponent & earned +${distinctOpponentsCut} extra round!`;
    return {
      event: "vettudhal",
      message: state2.statusMessage,
      movedPieceId: move.pieceId,
      fromStep: move.fromStep,
      toStep: move.toStep,
      cutPieceIds: cutPiecesIds
    };
  }
  if (remaining === 0) {
    if (state2.pendingExtraRounds > 0) {
      state2.statusMessage = `All throws used! Tap Next to roll your Vettudhal bonus round.`;
    } else {
      state2.statusMessage = `All throws used! Tap Next to end turn.`;
    }
  } else if (!canUseAllThrows(state2.players, state2.pieces, state2.currentPlayerIndex, state2.tally)) {
    state2.statusMessage = `Remaining throws can't all be used \u2014 tap Undo to try another order!`;
  } else {
    state2.statusMessage = `${player.name}: ${remaining} throw${remaining > 1 ? "s" : ""} left.`;
  }
  return {
    event: "move",
    message: state2.statusMessage,
    movedPieceId: move.pieceId,
    fromStep: move.fromStep,
    toStep: move.toStep
  };
}
function executeBringAllSixOut(state2) {
  if (!canBringAllSixOut(state2)) return { event: "none", message: state2.statusMessage };
  state2.undoStack.push(takeSnapshot(state2));
  state2.redoStack = [];
  state2.tally[1] -= 1;
  state2.tally[5] -= 1;
  const pIdx = state2.currentPlayerIndex;
  for (const pc of state2.pieces) {
    if (pc.playerIndex === pIdx && !pc.merged) {
      pc.step = 0;
    }
  }
  state2.selectedThrows = [];
  for (const v of THROW_VALUES) {
    if (state2.tally[v] > 0) {
      state2.selectedThrows = [v];
      break;
    }
  }
  const player = state2.players[pIdx];
  state2.statusMessage = `Thoyardhu! ${player.name} brought all 6 pawns out together!`;
  return { event: "all_six", message: state2.statusMessage };
}
function executeFormJodu(state2, option) {
  if (state2.phase !== "moving") return { event: "none", message: state2.statusMessage };
  const a = state2.pieces.find((p) => p.id === option.pieceIdA);
  const b = state2.pieces.find((p) => p.id === option.pieceIdB);
  if (!a || !b || a.merged || b.merged || a.isJodu || b.isJodu || a.step !== b.step) {
    return { event: "none", message: state2.statusMessage };
  }
  state2.undoStack.push(takeSnapshot(state2));
  state2.redoStack = [];
  a.isJodu = true;
  b.merged = true;
  const player = state2.players[state2.currentPlayerIndex];
  state2.statusMessage = `Jodu formed! ${player.name} paired two pawns together.`;
  return { event: "jodu", message: state2.statusMessage, movedPieceId: a.id, toStep: a.step };
}
function executeUndo(state2) {
  if (state2.phase !== "moving" || state2.undoStack.length === 0) {
    return { event: "none", message: state2.statusMessage };
  }
  state2.redoStack.push(takeSnapshot(state2));
  const prev = state2.undoStack.pop();
  applySnapshot(state2, prev);
  if (!state2.vettudhalMadeThisRound) {
    state2.preVettudhalSnapshot = null;
  }
  for (const v of THROW_VALUES) {
    if (state2.tally[v] > 0) {
      state2.selectedThrows = [v];
      break;
    }
  }
  state2.statusMessage = `Move undone. Select a throw to continue.`;
  return { event: "undo", message: state2.statusMessage };
}
function executeRedo(state2) {
  if (state2.phase !== "moving" || state2.redoStack.length === 0) {
    return { event: "none", message: state2.statusMessage };
  }
  state2.undoStack.push(takeSnapshot(state2));
  const next = state2.redoStack.pop();
  applySnapshot(state2, next);
  for (const v of THROW_VALUES) {
    if (state2.tally[v] > 0) {
      state2.selectedThrows = [v];
      break;
    }
  }
  state2.statusMessage = `Move redone.`;
  return { event: "redo", message: state2.statusMessage };
}
function executeNextTurn(state2) {
  if (state2.phase !== "moving") return { event: "none", message: state2.statusMessage };
  if (totalTallyCount(state2.tally) > 0) {
    state2.statusMessage = `Use all remaining throws before tapping Next!`;
    return { event: "none", message: state2.statusMessage };
  }
  state2.undoStack = [];
  state2.redoStack = [];
  state2.selectedThrows = [];
  if (state2.pendingExtraRounds > 0) {
    state2.pendingExtraRounds -= 1;
    state2.inExtraVettudhalRound = true;
    state2.vettudhalMadeThisRound = false;
    state2.phase = "rolling";
    const player = state2.players[state2.currentPlayerIndex];
    state2.statusMessage = `${player.name}'s Vettudhal bonus round \u2014 roll the dhayakattai!`;
    return { event: "next_turn", message: state2.statusMessage };
  }
  state2.inExtraVettudhalRound = false;
  state2.vettudhalMadeThisRound = false;
  state2.preVettudhalSnapshot = null;
  state2.currentPlayerIndex = (state2.currentPlayerIndex + 1) % state2.players.length;
  state2.phase = "rolling";
  state2.turnNumber += 1;
  const nextPlayer = state2.players[state2.currentPlayerIndex];
  state2.statusMessage = `${nextPlayer.name}'s turn \u2014 roll the dhayakattai!`;
  return { event: "next_turn", message: state2.statusMessage };
}

// src/ai.ts
function scoreMove(move, isJodu) {
  let score = 0;
  if (move.isFinish) score += 120;
  if (move.willCut) score += 95 + move.cutOpponentsCount * 40;
  if (move.fromStep === STEP_VEEDU) score += 45;
  if (move.toStep >= STEP_MALAI_START && move.toStep < STEP_DOKKU) score += 50;
  if (move.toStep === STEP_DOKKU) score += 40;
  if (isStepSafe(move.toStep)) score += 32;
  score += move.toStep * 0.5;
  if (isJodu) score += 8;
  return score;
}
function chooseAIAction(state2) {
  if (totalTallyCount(state2.tally) === 0) {
    return { kind: "next" };
  }
  if (canBringAllSixOut(state2)) {
    return { kind: "all_six" };
  }
  const pIdx = state2.currentPlayerIndex;
  const active = getActivePieces(state2.pieces, pIdx).filter((p) => p.step !== STEP_PAZHUTHAL);
  const existingJodus = active.filter((p) => p.isJodu).length;
  if (existingJodus < 1) {
    const joduOpts = getJoduOptions(state2);
    if (joduOpts.length > 0 && state2.tally[2] + state2.tally[4] + state2.tally[6] + state2.tally[12] > 0) {
      const testPlayers = clonePlayers(state2.players);
      const testPieces = clonePieces(state2.pieces);
      const opt = joduOpts[0];
      const a = testPieces.find((p) => p.id === opt.pieceIdA);
      const b = testPieces.find((p) => p.id === opt.pieceIdB);
      a.isJodu = true;
      b.merged = true;
      if (canUseAllThrows(testPlayers, testPieces, pIdx, state2.tally)) {
        return { kind: "form_jodu", pieceIdA: opt.pieceIdA, pieceIdB: opt.pieceIdB, step: opt.step };
      }
    }
  }
  const candidates = [];
  for (const v of THROW_VALUES) {
    if (state2.tally[v] <= 0) continue;
    for (const pc of active) {
      const m = evaluateMoveForPiece(state2.players, state2.pieces, pc, [v]);
      if (m) candidates.push({ move: m, score: scoreMove(m, pc.isJodu) });
    }
  }
  const jodus = active.filter((p) => p.isJodu);
  if (jodus.length > 0) {
    const subsets = getEvenThrowSubsets(state2.tally).filter((s) => s.length >= 2);
    for (const sub of subsets) {
      for (const pc of jodus) {
        const m = evaluateMoveForPiece(state2.players, state2.pieces, pc, sub);
        if (m) candidates.push({ move: m, score: scoreMove(m, true) });
      }
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  for (const cand of candidates) {
    const testPlayers = clonePlayers(state2.players);
    const testPieces = clonePieces(state2.pieces);
    const testTally = cloneTally(state2.tally);
    for (const v of cand.move.throwsUsed) testTally[v] -= 1;
    const pc = testPieces.find((p) => p.id === cand.move.pieceId);
    pc.step = cand.move.toStep;
    if (cand.move.willCut) testPlayers[pIdx].hasCut = true;
    if (canUseAllThrows(testPlayers, testPieces, pIdx, testTally)) {
      return { kind: "move", move: cand.move };
    }
  }
  if (candidates.length > 0) {
    return { kind: "move", move: candidates[0].move };
  }
  return { kind: "next" };
}

// src/scene3d.ts
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
var TRAY_CENTER = new THREE.Vector3(8.45, 0.24, 1.35);
var DhayamScene3D = class {
  constructor(canvas2) {
    this.canvas = canvas2;
    this.renderer = new THREE.WebGLRenderer({ canvas: canvas2, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(2035720);
    this.scene.fog = new THREE.FogExp2(2035720, 0.015);
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();
    this.camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    this.resetCamera(true);
    this.controls = new OrbitControls(this.camera, canvas2);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 8.5;
    this.controls.maxDistance = 26;
    this.controls.minPolarAngle = 0.14;
    this.controls.maxPolarAngle = 1.28;
    this.controls.target.set(1.2, 0.35, 0.25);
    this.setupLighting();
    this.buildTableAndBoard();
    this.buildDiceTray();
    this.scene.add(this.pawnGroup);
    this.scene.add(this.particleGroup);
    const destGeo = new THREE.RingGeometry(0.28, 0.42, 32);
    destGeo.rotateX(-Math.PI / 2);
    this.destMarkerMat = new THREE.MeshBasicMaterial({
      color: 5431418,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
    this.destMarker = new THREE.Mesh(destGeo, this.destMarkerMat);
    this.destMarker.visible = false;
    this.destMarker.position.y = BOARD_SURFACE_Y + 0.03;
    this.scene.add(this.destMarker);
    this.resizeHandler = () => this.handleResize();
    window.addEventListener("resize", this.resizeHandler);
    this.handleResize();
    canvas2.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    canvas2.addEventListener("pointerdown", (e) => {
      this.pointerDownPos.set(e.clientX, e.clientY);
    });
    canvas2.addEventListener("pointermove", (e) => {
      this.updateHover(e.clientX, e.clientY);
    });
    canvas2.addEventListener("pointerup", (e) => {
      const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (dist < 8) {
        this.handleClick(e.clientX, e.clientY);
      }
    });
  }
  canvas;
  renderer;
  scene;
  camera;
  controls;
  pawnTemplate = null;
  dieTemplate = null;
  pawns = /* @__PURE__ */ new Map();
  pawnGroup = new THREE.Group();
  destMarker;
  destMarkerMat;
  particles = [];
  particleGroup = new THREE.Group();
  dieMeshA = null;
  dieMeshB = null;
  diceAnim = {
    active: false,
    elapsed: 0,
    duration: 0.78,
    result: null,
    startPosA: new THREE.Vector3(),
    endPosA: new THREE.Vector3(),
    startPosB: new THREE.Vector3(),
    endPosB: new THREE.Vector3(),
    targetRotXA: 0,
    targetRotXB: 0,
    targetRotYA: 0,
    targetRotYB: 0,
    onComplete: null
  };
  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  pointerDownPos = new THREE.Vector2();
  hoveredPieceId = null;
  validMovesByPiece = /* @__PURE__ */ new Map();
  currentState = null;
  timeAccum = 0;
  isTitleOrbit = true;
  onPieceClicked = null;
  onDiceTrayClicked = null;
  trayHitbox = null;
  resizeHandler;
  async loadModels() {
    const loader = new GLTFLoader();
    const [pawnGltf, dieGltf, frameGltf] = await Promise.all([
      loader.loadAsync("assets/models/pawn.glb"),
      loader.loadAsync("assets/models/dhayakattai.glb"),
      loader.loadAsync("assets/models/board_frame.glb")
    ]);
    this.pawnTemplate = pawnGltf.scene;
    this.dieTemplate = dieGltf.scene;
    const frame = frameGltf.scene;
    frame.traverse((child) => {
      if (child.isMesh) {
        const m = child;
        m.castShadow = true;
        m.receiveShadow = true;
        if (m.name.includes("BoardPlinth")) {
          m.material = new THREE.MeshStandardMaterial({
            color: 3807242,
            roughness: 0.46,
            metalness: 0.06
          });
        }
      }
    });
    this.scene.add(frame);
    this.dieMeshA = this.cloneDie();
    this.dieMeshB = this.cloneDie();
    this.dieMeshA.position.set(TRAY_CENTER.x, TRAY_CENTER.y + 0.28, TRAY_CENTER.z - 0.55);
    this.dieMeshA.rotation.set(Math.PI / 2, 0.14, 0);
    this.dieMeshB.position.set(TRAY_CENTER.x, TRAY_CENTER.y + 0.28, TRAY_CENTER.z + 0.55);
    this.dieMeshB.rotation.set(Math.PI, -0.18, 0);
    this.scene.add(this.dieMeshA);
    this.scene.add(this.dieMeshB);
  }
  cloneDie() {
    const clone = this.dieTemplate.clone(true);
    clone.scale.setScalar(1.02);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });
    return clone;
  }
  setupLighting() {
    const hemi = new THREE.HemisphereLight(16773590, 3874832, 1.35);
    this.scene.add(hemi);
    const key = new THREE.DirectionalLight(16769453, 2.75);
    key.position.set(7.5, 16.5, 9.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 36;
    const d = 13.5;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -5e-4;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(16758886, 0.95);
    rim.position.set(-10, 9, -8);
    this.scene.add(rim);
    const trayLight = new THREE.PointLight(16766858, 14, 10, 2);
    trayLight.position.set(TRAY_CENTER.x, 3.6, TRAY_CENTER.z);
    this.scene.add(trayLight);
  }
  buildTableAndBoard() {
    const texLoader = new THREE.TextureLoader();
    const tableTex = texLoader.load("assets/textures/table_wood.png");
    tableTex.colorSpace = THREE.SRGBColorSpace;
    tableTex.wrapS = THREE.RepeatWrapping;
    tableTex.wrapT = THREE.RepeatWrapping;
    tableTex.repeat.set(3, 3);
    tableTex.anisotropy = 8;
    const tableGeo = new THREE.PlaneGeometry(46, 46);
    tableGeo.rotateX(-Math.PI / 2);
    const tableMat = new THREE.MeshStandardMaterial({
      map: tableTex,
      roughness: 0.52,
      metalness: 0.05
    });
    const tableMesh = new THREE.Mesh(tableGeo, tableMat);
    tableMesh.receiveShadow = true;
    tableMesh.position.y = -0.01;
    this.scene.add(tableMesh);
    const boardTex = texLoader.load("assets/textures/board_top.png");
    boardTex.colorSpace = THREE.SRGBColorSpace;
    boardTex.anisotropy = 8;
    const boardGeo = new THREE.PlaneGeometry(BOARD_SIZE, BOARD_SIZE);
    boardGeo.rotateX(-Math.PI / 2);
    const boardMat = new THREE.MeshStandardMaterial({
      map: boardTex,
      roughness: 0.44,
      metalness: 0.08
    });
    const boardMesh = new THREE.Mesh(boardGeo, boardMat);
    boardMesh.position.y = BOARD_SURFACE_Y;
    boardMesh.receiveShadow = true;
    this.scene.add(boardMesh);
    const studGeo = new THREE.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const studMat = new THREE.MeshStandardMaterial({
      color: 15251784,
      metalness: 0.92,
      roughness: 0.18
    });
    const stud = new THREE.Mesh(studGeo, studMat);
    stud.position.set(0, BOARD_SURFACE_Y - 0.02, 0);
    stud.castShadow = true;
    this.scene.add(stud);
  }
  buildDiceTray() {
    const trayGroup = new THREE.Group();
    trayGroup.position.set(TRAY_CENTER.x, 0, TRAY_CENTER.z);
    const woodMat = new THREE.MeshStandardMaterial({
      color: 3873549,
      roughness: 0.38,
      metalness: 0.08
    });
    const velvetMat = new THREE.MeshStandardMaterial({
      color: 1059174,
      roughness: 0.92,
      metalness: 0.02
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: 14922828,
      metalness: 0.92,
      roughness: 0.22
    });
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.22, 3.3), woodMat);
    base.position.y = 0.11;
    base.castShadow = true;
    base.receiveShadow = true;
    trayGroup.add(base);
    const velvet = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.06, 2.85), velvetMat);
    velvet.position.y = 0.23;
    velvet.receiveShadow = true;
    trayGroup.add(velvet);
    this.trayHitbox = velvet;
    const railH = 0.36;
    const railT = 0.22;
    const rails = [
      [0, -1.54, 2.9, railT],
      [0, 1.54, 2.9, railT],
      [-1.34, 0, railT, 2.86],
      [1.34, 0, railT, 2.86]
    ];
    for (const [rx, rz, rw, rd] of rails) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, railH, rd), woodMat);
      rail.position.set(rx, railH * 0.5, rz);
      rail.castShadow = true;
      rail.receiveShadow = true;
      trayGroup.add(rail);
    }
    for (const sx of [-1.34, 1.34]) {
      for (const sz of [-1.54, 1.54]) {
        const pin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), brassMat);
        pin.position.set(sx, railH + 0.02, sz);
        trayGroup.add(pin);
      }
    }
    this.scene.add(trayGroup);
  }
  setTitleMode(active) {
    this.isTitleOrbit = active;
    if (!active) {
      this.resetCamera(false);
    }
  }
  resetCamera(instant = false) {
    const aspect = window.innerWidth / Math.max(window.innerHeight, 1);
    const isNarrow = aspect < 1.15;
    const targetX = isNarrow ? 0.5 : 1.55;
    const camPos = isNarrow ? new THREE.Vector3(0.5, 19.5, 15.2) : new THREE.Vector3(2.4, 15.8, 13);
    if (instant || !this.controls) {
      this.camera.position.copy(camPos);
      if (this.controls) {
        this.controls.target.set(targetX, 0.35, 0.35);
        this.controls.update();
      }
    } else {
      this.camera.position.copy(camPos);
      this.controls.target.set(targetX, 0.35, 0.35);
      this.controls.update();
    }
  }
  handleResize() {
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }
  /**
   * Rebuilds all 3D gemstone pawns for a new match.
   */
  syncNewMatch(state2) {
    for (const pv of this.pawns.values()) {
      this.pawnGroup.remove(pv.root);
    }
    this.pawns.clear();
    if (!this.pawnTemplate) return;
    for (const piece of state2.pieces) {
      const player = state2.players[piece.playerIndex];
      const pal = GEM_PALETTES[player.gem];
      const gemMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(pal.hex),
        emissive: new THREE.Color(pal.emissive),
        emissiveIntensity: 0.45,
        roughness: pal.roughness,
        metalness: pal.metalness,
        clearcoat: 1,
        clearcoatRoughness: 0.06
      });
      const root = new THREE.Group();
      root.userData.pieceId = piece.id;
      const makeSubPawn = (scale) => {
        const clone = this.pawnTemplate.clone(true);
        clone.scale.setScalar(scale);
        clone.traverse((child) => {
          if (child.isMesh) {
            const m = child;
            m.castShadow = true;
            m.receiveShadow = true;
            m.userData.pieceId = piece.id;
            if (m.name.includes("Gem")) {
              m.material = gemMat;
            }
          }
        });
        return clone;
      };
      const primaryMesh = makeSubPawn(0.76);
      root.add(primaryMesh);
      const joduTwin = makeSubPawn(0.68);
      joduTwin.position.set(0.24, 0, 0.04);
      joduTwin.visible = false;
      root.add(joduTwin);
      const joduRingGeo = new THREE.TorusGeometry(0.32, 0.038, 12, 28);
      joduRingGeo.rotateX(Math.PI / 2);
      const joduRingMat = new THREE.MeshStandardMaterial({
        color: 16765538,
        metalness: 0.92,
        roughness: 0.18
      });
      const joduRing = new THREE.Mesh(joduRingGeo, joduRingMat);
      joduRing.position.set(0.05, 0.04, 0);
      joduRing.visible = false;
      root.add(joduRing);
      const pazhaGeo = new THREE.SphereGeometry(0.085, 14, 12);
      const pazhaMat = new THREE.MeshStandardMaterial({
        color: 16762928,
        emissive: 16750848,
        emissiveIntensity: 0.85,
        roughness: 0.2,
        metalness: 0.4
      });
      const pazhaBadge = new THREE.Mesh(pazhaGeo, pazhaMat);
      pazhaBadge.position.set(0.22, 0.92, 0);
      pazhaBadge.visible = false;
      root.add(pazhaBadge);
      const ringGeo = new THREE.RingGeometry(0.28, 0.39, 28);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 16769140,
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide
      });
      const selectRing = new THREE.Mesh(ringGeo, ringMat);
      selectRing.position.y = 0.025;
      selectRing.visible = false;
      root.add(selectRing);
      this.pawnGroup.add(root);
      const pos = new THREE.Vector3(0, BOARD_SURFACE_Y, 0);
      this.pawns.set(piece.id, {
        pieceId: piece.id,
        playerIndex: piece.playerIndex,
        root,
        primaryMesh,
        joduTwin,
        joduRing,
        pazhaBadge,
        selectRing,
        gemMat,
        currentPos: pos.clone(),
        startPos: pos.clone(),
        targetPos: pos.clone(),
        animTime: 1,
        animDuration: 0.35,
        animArcHeight: 0.7,
        isValidTarget: false
      });
    }
    this.syncBoardState(state2, [], true);
  }
  /**
   * Synchronizes all pawn positions, Jodu visuals, Pazha kaai badges, and valid move rings.
   */
  syncBoardState(state2, validMoves, instant = false) {
    this.currentState = state2;
    this.validMovesByPiece.clear();
    for (const m of validMoves) {
      this.validMovesByPiece.set(m.pieceId, m);
    }
    const cellGroups = /* @__PURE__ */ new Map();
    const veeduCounts = /* @__PURE__ */ new Map();
    const finishCounts = /* @__PURE__ */ new Map();
    for (const pc of state2.pieces) {
      const pv = this.pawns.get(pc.id);
      if (!pv) continue;
      if (pc.merged) {
        pv.root.visible = false;
        pv.isValidTarget = false;
        continue;
      }
      pv.root.visible = true;
      if (pc.isJodu) {
        pv.primaryMesh.scale.setScalar(0.68);
        pv.primaryMesh.position.set(-0.16, 0, -0.03);
        pv.joduTwin.position.set(0.16, 0, 0.03);
        pv.joduTwin.visible = true;
        pv.joduRing.visible = true;
      } else {
        pv.primaryMesh.scale.setScalar(0.76);
        pv.primaryMesh.position.set(0, 0, 0);
        pv.joduTwin.visible = false;
        pv.joduRing.visible = false;
      }
      pv.pazhaBadge.visible = pc.step >= STEP_PAZHA_KAAI && pc.step < STEP_PAZHUTHAL;
      const isValid = this.validMovesByPiece.has(pc.id);
      pv.isValidTarget = isValid;
      pv.selectRing.visible = isValid;
      if (pc.step === STEP_VEEDU) {
        const slot = veeduCounts.get(pc.playerIndex) ?? 0;
        veeduCounts.set(pc.playerIndex, slot + 1);
        const side = state2.players[pc.playerIndex].side;
        const wp = getStepWorldPos(side, STEP_VEEDU, slot);
        this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 1.3);
      } else if (pc.step === STEP_PAZHUTHAL) {
        const slot = finishCounts.get(pc.playerIndex) ?? 0;
        finishCounts.set(pc.playerIndex, slot + (pc.isJodu ? 2 : 1));
        const side = state2.players[pc.playerIndex].side;
        const wp = getStepWorldPos(side, STEP_PAZHUTHAL, slot);
        this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 1.5);
      } else {
        const side = state2.players[pc.playerIndex].side;
        const visKey = pc.step === STEP_DOKKU ? `DOKKU_VIS_${side}` : getSquareKey(side, pc.step);
        const list = cellGroups.get(visKey) ?? [];
        list.push(pc);
        cellGroups.set(visKey, list);
      }
    }
    for (const list of cellGroups.values()) {
      const n = list.length;
      for (let i = 0; i < n; i++) {
        const pc = list[i];
        const pv = this.pawns.get(pc.id);
        const side = state2.players[pc.playerIndex].side;
        const base = getStepWorldPos(side, pc.step, 0);
        let ox = 0;
        let oz = 0;
        if (n === 2) {
          ox = (i === 0 ? -1 : 1) * 0.22;
        } else if (n > 2) {
          const ang = i / n * Math.PI * 2;
          const rad = 0.24;
          ox = Math.cos(ang) * rad;
          oz = Math.sin(ang) * rad;
        }
        this.setPawnTarget(pv, base.x + ox, BOARD_SURFACE_Y, base.z + oz, instant, 0.72);
      }
    }
    this.destMarker.visible = false;
  }
  setPawnTarget(pv, x, y, z, instant, arcHeight) {
    const next = new THREE.Vector3(x, y, z);
    if (instant) {
      pv.currentPos.copy(next);
      pv.startPos.copy(next);
      pv.targetPos.copy(next);
      pv.animTime = 1;
      pv.root.position.copy(next);
      return;
    }
    if (pv.targetPos.distanceToSquared(next) > 2e-3) {
      pv.startPos.copy(pv.currentPos);
      pv.targetPos.copy(next);
      pv.animTime = 0;
      pv.animDuration = 0.34;
      pv.animArcHeight = arcHeight;
    }
  }
  /**
   * Plays a physical 3D brass dhayakattai tumble animation landing on exact pip faces!
   */
  animateDiceRoll(result, onComplete) {
    if (!this.dieMeshA || !this.dieMeshB) {
      onComplete();
      return;
    }
    const faceToRotX = (pips) => {
      switch (pips) {
        case 0:
          return 0;
        case 1:
          return Math.PI / 2;
        case 2:
          return Math.PI;
        case 3:
          return -Math.PI / 2;
      }
    };
    const spins = Math.PI * 6;
    this.diceAnim = {
      active: true,
      elapsed: 0,
      duration: 0.72,
      result,
      startPosA: new THREE.Vector3(TRAY_CENTER.x - 0.3, TRAY_CENTER.y + 2.5, TRAY_CENTER.z - 0.75),
      endPosA: new THREE.Vector3(TRAY_CENTER.x + (Math.random() - 0.5) * 0.22, TRAY_CENTER.y + 0.27, TRAY_CENTER.z - 0.52),
      startPosB: new THREE.Vector3(TRAY_CENTER.x + 0.3, TRAY_CENTER.y + 2.7, TRAY_CENTER.z + 0.75),
      endPosB: new THREE.Vector3(TRAY_CENTER.x + (Math.random() - 0.5) * 0.22, TRAY_CENTER.y + 0.27, TRAY_CENTER.z + 0.52),
      targetRotXA: spins + faceToRotX(result.dieA),
      targetRotXB: spins + faceToRotX(result.dieB),
      targetRotYA: (Math.random() - 0.5) * 0.45,
      targetRotYB: (Math.random() - 0.5) * 0.45,
      onComplete
    };
  }
  isDiceAnimating() {
    return this.diceAnim.active;
  }
  /**
   * Spawns a golden/ruby celebration particle burst at a board square!
   */
  spawnBurstAt(side, step, colorHex, count = 18) {
    const wp = getStepWorldPos(side, step, 0);
    const geo = new THREE.OctahedronGeometry(0.09, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(wp.x, BOARD_SURFACE_Y + 0.45, wp.z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 2.4;
      const vel = new THREE.Vector3(Math.cos(ang) * spd, 2.5 + Math.random() * 2.4, Math.sin(ang) * spd);
      this.particleGroup.add(mesh);
      this.particles.push({ mesh, vel, life: 0, maxLife: 0.75 + Math.random() * 0.35 });
    }
  }
  getPointerNDC(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = (clientX - rect.left) / rect.width * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
  }
  updateHover(clientX, clientY) {
    if (!this.currentState || this.currentState.screen !== "playing") {
      this.hoveredPieceId = null;
      this.destMarker.visible = false;
      this.canvas.style.cursor = "grab";
      return;
    }
    this.getPointerNDC(clientX, clientY);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.pawnGroup.children, true);
    let foundId = null;
    for (const h of hits) {
      const pid = h.object.userData?.pieceId;
      if (pid && this.validMovesByPiece.has(pid)) {
        foundId = pid;
        break;
      }
    }
    this.hoveredPieceId = foundId;
    if (foundId) {
      this.canvas.style.cursor = "pointer";
      const move = this.validMovesByPiece.get(foundId);
      const player = this.currentState.players[this.currentState.currentPlayerIndex];
      const wp = getStepWorldPos(player.side, move.toStep, 0);
      this.destMarker.position.set(wp.x, BOARD_SURFACE_Y + 0.03, wp.z);
      if (move.willCut) {
        this.destMarkerMat.color.setHex(16731212);
      } else if (move.isFinish) {
        this.destMarkerMat.color.setHex(16766556);
      } else {
        this.destMarkerMat.color.setHex(5431418);
      }
      this.destMarker.visible = true;
    } else {
      this.destMarker.visible = false;
      if (this.trayHitbox && this.currentState.phase === "rolling") {
        const trayHits = this.raycaster.intersectObject(this.trayHitbox, false);
        this.canvas.style.cursor = trayHits.length > 0 ? "pointer" : "grab";
      } else {
        this.canvas.style.cursor = "grab";
      }
    }
  }
  handleClick(clientX, clientY) {
    if (!this.currentState || this.currentState.screen !== "playing") return;
    this.getPointerNDC(clientX, clientY);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const pawnHits = this.raycaster.intersectObjects(this.pawnGroup.children, true);
    for (const h of pawnHits) {
      const pid = h.object.userData?.pieceId;
      if (pid && this.validMovesByPiece.has(pid)) {
        this.onPieceClicked?.(pid);
        return;
      }
    }
    if (this.trayHitbox && this.currentState.phase === "rolling") {
      const trayHits = this.raycaster.intersectObject(this.trayHitbox, false);
      if (trayHits.length > 0) {
        this.onDiceTrayClicked?.();
      }
    }
  }
  update(dt) {
    this.timeAccum += dt;
    if (this.isTitleOrbit) {
      const angle = this.timeAccum * 0.14;
      const radius = 18;
      this.camera.position.set(Math.sin(angle) * radius, 13.8, Math.cos(angle) * radius);
      this.controls.target.set(0.4, 0.35, 0);
    }
    this.controls.update();
    const pulse = 1 + Math.sin(this.timeAccum * 6) * 0.1;
    for (const pv of this.pawns.values()) {
      if (pv.animTime < 1) {
        pv.animTime = Math.min(1, pv.animTime + dt / pv.animDuration);
        const t = pv.animTime;
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        pv.currentPos.lerpVectors(pv.startPos, pv.targetPos, ease);
        const arc = Math.sin(t * Math.PI) * pv.animArcHeight;
        pv.root.position.set(pv.currentPos.x, pv.currentPos.y + arc, pv.currentPos.z);
      } else {
        const hoverLift = pv.pieceId === this.hoveredPieceId ? 0.14 : 0;
        pv.root.position.set(pv.currentPos.x, pv.currentPos.y + hoverLift, pv.currentPos.z);
      }
      if (pv.selectRing.visible) {
        pv.selectRing.scale.setScalar(pulse);
      }
      if (pv.pazhaBadge.visible) {
        pv.pazhaBadge.position.y = 0.9 + Math.sin(this.timeAccum * 4) * 0.06;
      }
    }
    if (this.destMarker.visible) {
      this.destMarker.scale.setScalar(1 + Math.sin(this.timeAccum * 7.5) * 0.12);
    }
    if (this.diceAnim.active && this.dieMeshA && this.dieMeshB) {
      this.diceAnim.elapsed += dt;
      const u = Math.min(1, this.diceAnim.elapsed / this.diceAnim.duration);
      const easeOut = 1 - Math.pow(1 - u, 3);
      const bounce = Math.abs(Math.sin(u * Math.PI * 2.5)) * (1 - u) * 1.15;
      this.dieMeshA.position.lerpVectors(this.diceAnim.startPosA, this.diceAnim.endPosA, easeOut);
      this.dieMeshA.position.y += bounce;
      this.dieMeshA.rotation.set(
        this.diceAnim.targetRotXA * easeOut,
        this.diceAnim.targetRotYA * easeOut + (1 - easeOut) * 4.2,
        (1 - easeOut) * 2.4
      );
      this.dieMeshB.position.lerpVectors(this.diceAnim.startPosB, this.diceAnim.endPosB, easeOut);
      this.dieMeshB.position.y += bounce * 1.1;
      this.dieMeshB.rotation.set(
        this.diceAnim.targetRotXB * easeOut,
        this.diceAnim.targetRotYB * easeOut - (1 - easeOut) * 3.8,
        -(1 - easeOut) * 2.1
      );
      if (u >= 1) {
        this.diceAnim.active = false;
        const cb = this.diceAnim.onComplete;
        this.diceAnim.onComplete = null;
        cb?.();
      }
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particleGroup.remove(p.mesh);
        p.mesh.material.dispose();
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y -= 7.8 * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += 5 * dt;
      p.mesh.rotation.y += 4 * dt;
      p.mesh.material.opacity = 1 - p.life / p.maxLife;
    }
  }
  render() {
    this.renderer.render(this.scene, this.camera);
  }
  dispose() {
    window.removeEventListener("resize", this.resizeHandler);
    this.controls.dispose();
    this.renderer.dispose();
  }
};

// src/ui.ts
var DEFAULT_GEMS = ["blue", "amber", "red", "lavender"];
var SIDE_NAMES = ["South", "West", "North", "East"];
var DhayamUI = class {
  constructor(cb) {
    this.cb = cb;
    this.bindEvents();
    this.renderSetupSeats();
    if (window.matchMedia("(pointer: coarse)").matches) {
      this.bottomHintEl.textContent = "Drag to orbit \xB7 Pinch to zoom \xB7 Tap pawns to move";
    }
  }
  cb;
  playerCount = 3;
  seatConfigs = [
    { isAI: false, gem: DEFAULT_GEMS[0] },
    { isAI: true, gem: DEFAULT_GEMS[1] },
    { isAI: true, gem: DEFAULT_GEMS[2] },
    { isAI: true, gem: DEFAULT_GEMS[3] }
  ];
  // DOM refs
  hudRoot = document.getElementById("hud-root");
  titleOverlay = document.getElementById("title-overlay");
  rulesOverlay = document.getElementById("rules-overlay");
  victoryOverlay = document.getElementById("victory-overlay");
  inGameDock = document.getElementById("in-game-dock");
  playerCountRow = document.getElementById("player-count-row");
  seatList = document.getElementById("seat-list");
  playerScoresEl = document.getElementById("player-scores");
  statusBannerEl = document.getElementById("status-banner");
  rollTrayEl = document.getElementById("roll-tray");
  rollTrayTitleEl = document.getElementById("roll-tray-title");
  rollResultRowEl = document.getElementById("roll-result-row");
  tallyGridEl = document.getElementById("tally-grid");
  specialActionsEl = document.getElementById("special-actions");
  btnUndo = document.getElementById("btn-undo");
  btnRedo = document.getElementById("btn-redo");
  btnNext = document.getElementById("btn-next");
  btnAudio = document.getElementById("btn-audio");
  victoryTitleEl = document.getElementById("victory-title");
  victorySubtitleEl = document.getElementById("victory-subtitle");
  bottomHintEl = document.getElementById("bottom-hint");
  bindEvents() {
    this.playerCountRow.querySelectorAll(".count-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.cb.onUiClick();
        const cnt = Number(btn.dataset.count);
        this.playerCount = cnt;
        this.playerCountRow.querySelectorAll(".count-btn").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        this.renderSetupSeats();
      });
    });
    document.getElementById("btn-start-game").addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onStartMatch(this.getCurrentSetups());
    });
    document.getElementById("btn-rules").addEventListener("click", () => {
      this.cb.onUiClick();
      this.rulesOverlay.classList.remove("hidden");
    });
    document.getElementById("btn-close-rules").addEventListener("click", () => {
      this.cb.onUiClick();
      this.rulesOverlay.classList.add("hidden");
    });
    document.getElementById("btn-reset-view").addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onResetView();
    });
    this.btnAudio.addEventListener("click", () => {
      const muted = this.cb.onToggleAudio();
      this.btnAudio.textContent = muted ? "Sound: Off" : "Sound: On";
    });
    this.rollTrayEl.addEventListener("click", () => {
      if (!this.rollTrayEl.classList.contains("disabled")) {
        this.cb.onRollDice();
      }
    });
    this.rollTrayEl.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && !this.rollTrayEl.classList.contains("disabled")) {
        e.preventDefault();
        this.cb.onRollDice();
      }
    });
    this.btnUndo.addEventListener("click", () => this.cb.onUndo());
    this.btnRedo.addEventListener("click", () => this.cb.onRedo());
    this.btnNext.addEventListener("click", () => this.cb.onNext());
    document.getElementById("btn-rematch").addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onRematch();
    });
    document.getElementById("btn-setup").addEventListener("click", () => {
      this.cb.onUiClick();
      this.cb.onOpenSetup();
    });
  }
  getCurrentSetups() {
    const sides = getSidesForPlayerCount(this.playerCount);
    return sides.map((side, idx) => {
      const cfg = this.seatConfigs[idx];
      const pal = GEM_PALETTES[cfg.gem];
      return {
        side,
        name: cfg.isAI ? `${pal.label} AI` : `${pal.label}`,
        gem: cfg.gem,
        isAI: cfg.isAI
      };
    });
  }
  renderSetupSeats() {
    const sides = getSidesForPlayerCount(this.playerCount);
    this.seatList.innerHTML = "";
    sides.forEach((side, idx) => {
      const cfg = this.seatConfigs[idx];
      const pal = GEM_PALETTES[cfg.gem];
      const row = document.createElement("div");
      row.className = "seat-row";
      const info = document.createElement("div");
      info.className = "seat-info";
      const dot = document.createElement("span");
      dot.className = "gem-dot";
      dot.style.background = pal.hex;
      const label = document.createElement("span");
      label.textContent = `Player ${idx + 1} (${SIDE_NAMES[side]})`;
      info.append(dot, label);
      const controls = document.createElement("div");
      controls.className = "seat-controls";
      const gemBtn = document.createElement("button");
      gemBtn.type = "button";
      gemBtn.className = "mini-pill";
      gemBtn.textContent = pal.label;
      gemBtn.addEventListener("click", () => {
        this.cb.onUiClick();
        const used = new Set(
          sides.map((_, i) => i === idx ? null : this.seatConfigs[i].gem).filter(Boolean)
        );
        let nextIdx = (GEM_COLOR_LIST.indexOf(cfg.gem) + 1) % GEM_COLOR_LIST.length;
        for (let tries = 0; tries < GEM_COLOR_LIST.length; tries++) {
          const candidate = GEM_COLOR_LIST[nextIdx];
          if (!used.has(candidate)) {
            cfg.gem = candidate;
            break;
          }
          nextIdx = (nextIdx + 1) % GEM_COLOR_LIST.length;
        }
        this.renderSetupSeats();
      });
      const typeBtn = document.createElement("button");
      typeBtn.type = "button";
      typeBtn.className = `mini-pill ${cfg.isAI ? "is-ai" : ""}`;
      typeBtn.textContent = cfg.isAI ? "AI Bot" : "Human";
      typeBtn.addEventListener("click", () => {
        this.cb.onUiClick();
        cfg.isAI = !cfg.isAI;
        this.renderSetupSeats();
      });
      controls.append(gemBtn, typeBtn);
      row.append(info, controls);
      this.seatList.appendChild(row);
    });
  }
  showTitle() {
    this.hudRoot.style.display = "none";
    this.titleOverlay.classList.remove("hidden");
    this.victoryOverlay.classList.add("hidden");
    this.inGameDock.style.display = "none";
  }
  showPlaying() {
    this.hudRoot.style.display = "flex";
    this.titleOverlay.classList.add("hidden");
    this.victoryOverlay.classList.add("hidden");
    this.inGameDock.style.display = "flex";
  }
  renderState(state2, diceBusy) {
    if (state2.screen === "title") {
      this.showTitle();
      return;
    }
    this.inGameDock.style.display = "flex";
    this.titleOverlay.classList.add("hidden");
    if (state2.screen === "gameover" && state2.winnerIndex !== null) {
      const winner = state2.players[state2.winnerIndex];
      this.victoryTitleEl.textContent = `${winner.name} Wins!`;
      this.victorySubtitleEl.textContent = `All 6 ${GEM_PALETTES[winner.gem].label} pawns reached Pazhuthal in ${state2.turnNumber} turns.`;
      this.victoryOverlay.classList.remove("hidden");
    } else {
      this.victoryOverlay.classList.add("hidden");
    }
    const activePlayer = state2.players[state2.currentPlayerIndex];
    const isHumanTurn = !activePlayer.isAI && state2.screen === "playing";
    this.playerScoresEl.innerHTML = "";
    for (const p of state2.players) {
      const pal = GEM_PALETTES[p.gem];
      const badge = document.createElement("div");
      badge.className = `player-badge ${p.index === state2.currentPlayerIndex ? "active" : ""}`;
      const header = document.createElement("div");
      header.className = "badge-header";
      const dot = document.createElement("span");
      dot.className = "gem-dot";
      dot.style.background = pal.hex;
      const nm = document.createElement("span");
      nm.textContent = p.name;
      header.append(dot, nm);
      const score = document.createElement("div");
      score.className = "badge-score";
      score.innerHTML = `${p.finishedCount}/6${p.hasCut ? ' <span class="cut-flag" title="Vettudhal achieved \u2014 Malai unlocked">\u2694</span>' : ""}`;
      badge.append(header, score);
      this.playerScoresEl.appendChild(badge);
    }
    this.statusBannerEl.textContent = state2.statusMessage;
    const canRoll = isHumanTurn && state2.phase === "rolling" && !diceBusy;
    this.rollTrayEl.classList.toggle("disabled", !canRoll);
    if (diceBusy) {
      this.rollTrayTitleEl.textContent = "Rolling brass dhayakattai...";
    } else if (state2.phase === "rolling") {
      this.rollTrayTitleEl.textContent = activePlayer.isAI ? `${activePlayer.name} is rolling...` : "Tap here to roll the dhayakattai";
    } else {
      this.rollTrayTitleEl.textContent = "Use your throws below";
    }
    this.rollResultRowEl.innerHTML = "";
    if (state2.lastRoll) {
      const makeRod = (pips) => {
        const rod = document.createElement("div");
        rod.className = "brass-rod-chip";
        for (let i = 0; i < pips; i++) {
          const pip = document.createElement("span");
          pip.className = "brass-pip";
          rod.appendChild(pip);
        }
        return rod;
      };
      const sumBadge = document.createElement("span");
      sumBadge.className = "roll-sum-badge";
      sumBadge.textContent = state2.lastRoll.value === 1 ? "Dhayam (1)" : `= ${state2.lastRoll.value}`;
      this.rollResultRowEl.append(makeRod(state2.lastRoll.dieA), makeRod(state2.lastRoll.dieB), sumBadge);
    }
    this.tallyGridEl.innerHTML = "";
    const selectedCounts = /* @__PURE__ */ new Map();
    for (const v of state2.selectedThrows) {
      selectedCounts.set(v, (selectedCounts.get(v) ?? 0) + 1);
    }
    for (const val of THROW_VALUES) {
      const cnt = state2.tally[val];
      const selCnt = selectedCounts.get(val) ?? 0;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = `tally-chip ${cnt > 0 ? "has-count" : ""} ${selCnt > 0 ? "selected" : ""}`;
      chip.disabled = !isHumanTurn || state2.phase !== "moving" || cnt <= 0;
      const vEl = document.createElement("span");
      vEl.className = "tally-val";
      vEl.textContent = String(val);
      const cEl = document.createElement("span");
      cEl.className = "tally-cnt";
      cEl.textContent = selCnt > 0 ? `\xD7${cnt} (${selCnt})` : `\xD7${cnt}`;
      chip.append(vEl, cEl);
      chip.addEventListener("click", () => this.cb.onToggleThrow(val));
      this.tallyGridEl.appendChild(chip);
    }
    this.specialActionsEl.innerHTML = "";
    if (isHumanTurn && state2.phase === "moving") {
      if (canBringAllSixOut(state2)) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "royal-btn special-btn";
        btn.textContent = "\u2605 Bring All 6 Out (1 + 5)";
        btn.addEventListener("click", () => this.cb.onBringAllSix());
        this.specialActionsEl.appendChild(btn);
      }
      const joduOpts = getJoduOptions(state2);
      for (const opt of joduOpts) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "royal-btn special-btn";
        btn.textContent = `\u26AF Join Jodu on Square ${opt.step + 1}`;
        btn.addEventListener("click", () => this.cb.onFormJodu(opt.pieceIdA, opt.pieceIdB, opt.step));
        this.specialActionsEl.appendChild(btn);
      }
    }
    this.btnUndo.disabled = !isHumanTurn || state2.phase !== "moving" || state2.undoStack.length === 0;
    this.btnRedo.disabled = !isHumanTurn || state2.phase !== "moving" || state2.redoStack.length === 0;
    const rem = totalTallyCount(state2.tally);
    this.btnNext.disabled = !isHumanTurn || state2.phase !== "moving" || rem > 0;
    this.btnNext.textContent = state2.pendingExtraRounds > 0 && rem === 0 ? "Bonus Roll \u2192" : "Next \u2192";
  }
};

// src/audio.ts
var SFX_PATHS = {
  dice_roll: "assets/audio/dice_roll.wav",
  pawn_move: "assets/audio/pawn_move.wav",
  vettudhal: "assets/audio/vettudhal.wav",
  jodu_merge: "assets/audio/jodu_merge.wav",
  pazhuthal: "assets/audio/pazhuthal.wav",
  ui_click: "assets/audio/ui_click.wav",
  victory: "assets/audio/victory.wav"
};
var AudioManager = class {
  ctx = null;
  buffers = /* @__PURE__ */ new Map();
  bgmEl = null;
  unlocked = false;
  muted = false;
  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {
          });
        }
        this.preloadSfx();
      }
    } catch {
    }
    try {
      this.bgmEl = new Audio("assets/audio/bgm_royal.mp3");
      this.bgmEl.loop = true;
      this.bgmEl.volume = 0.24;
      if (!this.muted) {
        this.bgmEl.play().catch(() => {
        });
      }
    } catch {
    }
  }
  async preloadSfx() {
    if (!this.ctx) return;
    const entries = Object.entries(SFX_PATHS);
    for (const [name, url] of entries) {
      try {
        const res = await fetch(url);
        if (!res.ok) continue;
        const arr = await res.arrayBuffer();
        const buf = await this.ctx.decodeAudioData(arr);
        this.buffers.set(name, buf);
      } catch {
      }
    }
  }
  setMuted(muted) {
    this.muted = muted;
    if (this.bgmEl) {
      if (muted) {
        this.bgmEl.pause();
      } else if (this.unlocked) {
        this.bgmEl.play().catch(() => {
        });
      }
    }
  }
  play(name, volume = 0.7) {
    if (this.muted || !this.unlocked || !this.ctx) return;
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {
      });
    }
    const buf = this.buffers.get(name);
    if (!buf) return;
    try {
      const src = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      src.buffer = buf;
      gain.gain.value = volume;
      src.connect(gain);
      gain.connect(this.ctx.destination);
      src.start(0);
    } catch {
    }
  }
};

// src/platform.ts
var memoryFallback = /* @__PURE__ */ new Map();
async function loadSetting(key) {
  try {
    if (window.pillowfort?.storage?.getItem) {
      const val = await Promise.race([
        window.pillowfort.storage.getItem(key),
        new Promise((resolve) => setTimeout(() => resolve(null), 600))
      ]);
      if (val !== null) return val;
    }
  } catch {
  }
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryFallback.get(key) ?? null;
  }
}
async function saveSetting(key, value) {
  memoryFallback.set(key, value);
  try {
    if (window.pillowfort?.storage?.setItem) {
      await window.pillowfort.storage.setItem(key, value);
      return;
    }
  } catch {
  }
  try {
    window.localStorage.setItem(key, value);
  } catch {
  }
}

// src/main.ts
var canvas = document.getElementById("game-canvas");
var audio = new AudioManager();
var scene3d = new DhayamScene3D(canvas);
var lastSetups = [];
var state;
var aiCooldown = 0;
var paused = false;
var ui = new DhayamUI({
  onStartMatch: (setups) => startMatch(setups),
  onRollDice: () => triggerDiceRoll(),
  onToggleThrow: (val) => toggleThrowSelection(val),
  onUndo: () => handleUndo(),
  onRedo: () => handleRedo(),
  onNext: () => handleNext(),
  onBringAllSix: () => handleBringAllSix(),
  onFormJodu: (a, b, step) => handleFormJodu(a, b, step),
  onResetView: () => scene3d.resetCamera(false),
  onToggleAudio: () => {
    audio.unlock();
    const nextMuted = !audio.muted;
    audio.setMuted(nextMuted);
    saveSetting("dhayam_muted", nextMuted ? "1" : "0").catch(() => {
    });
    return nextMuted;
  },
  onRematch: () => startMatch(lastSetups),
  onOpenSetup: () => {
    state.screen = "title";
    scene3d.setTitleMode(true);
    ui.showTitle();
    syncWindowGameState();
  },
  onUiClick: () => {
    audio.unlock();
    audio.play("ui_click", 0.45);
  }
});
window.addEventListener(
  "pointerdown",
  () => {
    audio.unlock();
  },
  { once: true }
);
window.addEventListener("keydown", (e) => {
  if (state.screen !== "playing" || paused) return;
  const active = state.players[state.currentPlayerIndex];
  if (active.isAI) return;
  if (e.code === "Space" && state.phase === "rolling" && !scene3d.isDiceAnimating()) {
    e.preventDefault();
    triggerDiceRoll();
  } else if (e.code === "Enter" && state.phase === "moving" && totalTallyCount(state.tally) === 0) {
    e.preventDefault();
    handleNext();
  } else if (e.code === "KeyZ" && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    handleUndo();
  }
});
scene3d.onPieceClicked = (pieceId) => {
  audio.unlock();
  if (state.screen !== "playing" || state.phase !== "moving") return;
  const active = state.players[state.currentPlayerIndex];
  if (active.isAI) return;
  const validMoves = getValidMovesForSelection(state);
  const move = validMoves.find((m) => m.pieceId === pieceId);
  if (!move) return;
  const fb = executeMove(state, move);
  playFeedbackEffects(fb.event, move.toStep);
  refreshVisuals(false);
};
scene3d.onDiceTrayClicked = () => {
  audio.unlock();
  const active = state.players[state.currentPlayerIndex];
  if (!active.isAI && state.phase === "rolling" && !scene3d.isDiceAnimating()) {
    triggerDiceRoll();
  }
};
function playFeedbackEffects(event, step) {
  const player = state.players[state.currentPlayerIndex];
  switch (event) {
    case "move":
      audio.play("pawn_move", 0.72);
      break;
    case "vettudhal":
      audio.play("vettudhal", 0.85);
      if (step !== void 0) scene3d.spawnBurstAt(player.side, step, 16728642, 24);
      navigator.vibrate?.(35);
      break;
    case "jodu":
      audio.play("jodu_merge", 0.78);
      if (step !== void 0) scene3d.spawnBurstAt(player.side, step, 16766822, 18);
      break;
    case "pazhuthal":
      audio.play("pazhuthal", 0.85);
      if (step !== void 0) scene3d.spawnBurstAt(player.side, step, 16769126, 28);
      navigator.vibrate?.(25);
      break;
    case "all_six":
      audio.play("pazhuthal", 0.8);
      scene3d.spawnBurstAt(player.side, 0, 16769126, 28);
      break;
    case "victory":
      audio.play("victory", 0.9);
      scene3d.spawnBurstAt(player.side, 57, 16768102, 40);
      break;
    default:
      break;
  }
}
function startMatch(setups) {
  audio.unlock();
  lastSetups = setups.map((s) => ({ ...s }));
  state = createInitialGameState(lastSetups);
  state.screen = "playing";
  aiCooldown = 0.65;
  scene3d.setTitleMode(false);
  scene3d.syncNewMatch(state);
  ui.showPlaying();
  refreshVisuals(true);
}
function triggerDiceRoll() {
  if (state.screen !== "playing" || state.phase !== "rolling" || scene3d.isDiceAnimating()) return;
  audio.play("dice_roll", 0.78);
  const result = rollDhayakattai();
  ui.renderState(state, true);
  scene3d.animateDiceRoll(result, () => {
    applyDiceRoll(state, result);
    aiCooldown = 0.55;
    refreshVisuals(false);
  });
}
function toggleThrowSelection(val) {
  audio.play("ui_click", 0.4);
  if (state.phase !== "moving" || state.tally[val] <= 0) return;
  const activePlayer = state.players[state.currentPlayerIndex];
  const hasJodu = state.pieces.some(
    (p) => p.playerIndex === activePlayer.index && !p.merged && p.isJodu
  );
  const currentCount = state.selectedThrows.filter((x) => x === val).length;
  if (!hasJodu) {
    state.selectedThrows = currentCount > 0 ? [] : [val];
  } else {
    if (currentCount < state.tally[val] && state.selectedThrows.length < 4) {
      state.selectedThrows = [...state.selectedThrows, val];
    } else {
      state.selectedThrows = state.selectedThrows.filter((x) => x !== val);
    }
  }
  refreshVisuals(false);
}
function handleUndo() {
  audio.play("ui_click", 0.5);
  executeUndo(state);
  refreshVisuals(false);
}
function handleRedo() {
  audio.play("ui_click", 0.5);
  executeRedo(state);
  refreshVisuals(false);
}
function handleNext() {
  audio.play("ui_click", 0.55);
  executeNextTurn(state);
  aiCooldown = 0.55;
  refreshVisuals(false);
}
function handleBringAllSix() {
  const fb = executeBringAllSixOut(state);
  playFeedbackEffects(fb.event, 0);
  refreshVisuals(false);
}
function handleFormJodu(a, b, step) {
  const fb = executeFormJodu(state, { pieceIdA: a, pieceIdB: b, step });
  playFeedbackEffects(fb.event, step);
  refreshVisuals(false);
}
function refreshVisuals(instant) {
  const active = state.players[state.currentPlayerIndex];
  const validMoves = state.screen === "playing" && !active.isAI && state.phase === "moving" ? getValidMovesForSelection(state) : [];
  scene3d.syncBoardState(state, validMoves, instant);
  ui.renderState(state, scene3d.isDiceAnimating());
  syncWindowGameState();
}
function stepAI(dt) {
  if (state.screen !== "playing" || state.phase === "gameover") return;
  const active = state.players[state.currentPlayerIndex];
  if (!active.isAI || scene3d.isDiceAnimating()) return;
  aiCooldown -= dt;
  if (aiCooldown > 0) return;
  if (state.phase === "rolling") {
    triggerDiceRoll();
    aiCooldown = 0.85;
    return;
  }
  if (state.phase === "moving") {
    const decision = chooseAIAction(state);
    if (decision.kind === "all_six") {
      const fb = executeBringAllSixOut(state);
      playFeedbackEffects(fb.event, 0);
    } else if (decision.kind === "form_jodu") {
      const fb = executeFormJodu(state, {
        pieceIdA: decision.pieceIdA,
        pieceIdB: decision.pieceIdB,
        step: decision.step
      });
      playFeedbackEffects(fb.event, decision.step);
    } else if (decision.kind === "move") {
      const fb = executeMove(state, decision.move);
      playFeedbackEffects(fb.event, decision.move.toStep);
    } else {
      executeNextTurn(state);
    }
    aiCooldown = 0.55;
    refreshVisuals(false);
  }
}
function syncWindowGameState() {
  if (!window.game) return;
  const active = state.players[state.currentPlayerIndex];
  window.game.state = {
    screen: state.screen,
    score: state.players[0]?.finishedCount ?? 0,
    lives: 6,
    player: {
      index: active.index,
      name: active.name,
      phase: state.phase,
      finished: active.finishedCount,
      throwsRemaining: totalTallyCount(state.tally)
    },
    turnNumber: state.turnNumber,
    winnerIndex: state.winnerIndex
  };
}
function stepSimulation(dt) {
  if (paused) return;
  stepAI(dt);
  scene3d.update(dt);
  syncWindowGameState();
}
lastSetups = ui.getCurrentSetups();
state = createInitialGameState(lastSetups);
window.game = {
  state: {
    screen: "title",
    score: 0,
    lives: 6,
    player: {
      index: 0,
      name: state.players[0].name,
      phase: "rolling",
      finished: 0,
      throwsRemaining: 0
    },
    turnNumber: 1,
    winnerIndex: null
  },
  sim(seconds) {
    const step = 1 / 60;
    let rem = Math.max(0, seconds);
    while (rem > 1e-6) {
      const dt = Math.min(step, rem);
      stepSimulation(dt);
      rem -= dt;
    }
  },
  pause() {
    paused = true;
  },
  resume() {
    paused = false;
  },
  rollDice() {
    triggerDiceRoll();
  },
  startMatch() {
    startMatch(ui.getCurrentSetups());
  }
};
async function boot() {
  loadSetting("dhayam_muted").then((val) => {
    if (val === "1") {
      audio.setMuted(true);
      const btn = document.getElementById("btn-audio");
      if (btn) btn.textContent = "Sound: Off";
    }
  });
  await scene3d.loadModels();
  scene3d.syncNewMatch(state);
  ui.showTitle();
  syncWindowGameState();
  const timer = new THREE2.Timer();
  function animate(time) {
    requestAnimationFrame(animate);
    timer.update(time);
    const dt = Math.min(timer.getDelta(), 0.05);
    stepSimulation(dt);
    scene3d.render();
  }
  requestAnimationFrame(animate);
}
boot().catch((err) => {
  console.error("Failed to boot Dhayam 3D:", err);
});
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uL3NyYy9ib2FyZC50cyIsICIuLi9zcmMvcnVsZXMudHMiLCAiLi4vc3JjL2FpLnRzIiwgIi4uL3NyYy9zY2VuZTNkLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBHYW1lU3RhdGUsIFBsYXllclNldHVwLCBUaHJvd1ZhbHVlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBhcHBseURpY2VSb2xsLFxuICBjcmVhdGVJbml0aWFsR2FtZVN0YXRlLFxuICBleGVjdXRlQnJpbmdBbGxTaXhPdXQsXG4gIGV4ZWN1dGVGb3JtSm9kdSxcbiAgZXhlY3V0ZU1vdmUsXG4gIGV4ZWN1dGVOZXh0VHVybixcbiAgZXhlY3V0ZVJlZG8sXG4gIGV4ZWN1dGVVbmRvLFxuICBnZXRWYWxpZE1vdmVzRm9yU2VsZWN0aW9uLFxuICByb2xsRGhheWFrYXR0YWksXG4gIHRvdGFsVGFsbHlDb3VudCxcbn0gZnJvbSAnLi9ydWxlcyc7XG5pbXBvcnQgeyBjaG9vc2VBSUFjdGlvbiB9IGZyb20gJy4vYWknO1xuaW1wb3J0IHsgRGhheWFtU2NlbmUzRCB9IGZyb20gJy4vc2NlbmUzZCc7XG5pbXBvcnQgeyBEaGF5YW1VSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU2V0dGluZywgc2F2ZVNldHRpbmcgfSBmcm9tICcuL3BsYXRmb3JtJztcblxuY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoKTtcbmNvbnN0IHNjZW5lM2QgPSBuZXcgRGhheWFtU2NlbmUzRChjYW52YXMpO1xuXG5sZXQgbGFzdFNldHVwczogUGxheWVyU2V0dXBbXSA9IFtdO1xubGV0IHN0YXRlOiBHYW1lU3RhdGU7XG5sZXQgYWlDb29sZG93biA9IDA7XG5sZXQgcGF1c2VkID0gZmFsc2U7XG5cbmNvbnN0IHVpID0gbmV3IERoYXlhbVVJKHtcbiAgb25TdGFydE1hdGNoOiAoc2V0dXBzKSA9PiBzdGFydE1hdGNoKHNldHVwcyksXG4gIG9uUm9sbERpY2U6ICgpID0+IHRyaWdnZXJEaWNlUm9sbCgpLFxuICBvblRvZ2dsZVRocm93OiAodmFsKSA9PiB0b2dnbGVUaHJvd1NlbGVjdGlvbih2YWwpLFxuICBvblVuZG86ICgpID0+IGhhbmRsZVVuZG8oKSxcbiAgb25SZWRvOiAoKSA9PiBoYW5kbGVSZWRvKCksXG4gIG9uTmV4dDogKCkgPT4gaGFuZGxlTmV4dCgpLFxuICBvbkJyaW5nQWxsU2l4OiAoKSA9PiBoYW5kbGVCcmluZ0FsbFNpeCgpLFxuICBvbkZvcm1Kb2R1OiAoYSwgYiwgc3RlcCkgPT4gaGFuZGxlRm9ybUpvZHUoYSwgYiwgc3RlcCksXG4gIG9uUmVzZXRWaWV3OiAoKSA9PiBzY2VuZTNkLnJlc2V0Q2FtZXJhKGZhbHNlKSxcbiAgb25Ub2dnbGVBdWRpbzogKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG5leHRNdXRlZCA9ICFhdWRpby5tdXRlZDtcbiAgICBhdWRpby5zZXRNdXRlZChuZXh0TXV0ZWQpO1xuICAgIHNhdmVTZXR0aW5nKCdkaGF5YW1fbXV0ZWQnLCBuZXh0TXV0ZWQgPyAnMScgOiAnMCcpLmNhdGNoKCgpID0+IHt9KTtcbiAgICByZXR1cm4gbmV4dE11dGVkO1xuICB9LFxuICBvblJlbWF0Y2g6ICgpID0+IHN0YXJ0TWF0Y2gobGFzdFNldHVwcyksXG4gIG9uT3BlblNldHVwOiAoKSA9PiB7XG4gICAgc3RhdGUuc2NyZWVuID0gJ3RpdGxlJztcbiAgICBzY2VuZTNkLnNldFRpdGxlTW9kZSh0cnVlKTtcbiAgICB1aS5zaG93VGl0bGUoKTtcbiAgICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG4gIH0sXG4gIG9uVWlDbGljazogKCkgPT4ge1xuICAgIGF1ZGlvLnVubG9jaygpO1xuICAgIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gIH0sXG59KTtcblxuLy8gVW5sb2NrIGF1ZGlvIG9uIGZpcnN0IHBvaW50ZXIgaW50ZXJhY3Rpb24gYW55d2hlcmVcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKFxuICAncG9pbnRlcmRvd24nLFxuICAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrKCk7XG4gIH0sXG4gIHsgb25jZTogdHJ1ZSB9XG4pO1xuXG4vLyBLZXlib2FyZCBzaG9ydGN1dDogU3BhY2UgdG8gcm9sbCAvIEVudGVyIHRvIE5leHRcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHBhdXNlZCkgcmV0dXJuO1xuICBjb25zdCBhY3RpdmUgPSBzdGF0ZS5wbGF5ZXJzW3N0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleF07XG4gIGlmIChhY3RpdmUuaXNBSSkgcmV0dXJuO1xuICBpZiAoZS5jb2RlID09PSAnU3BhY2UnICYmIHN0YXRlLnBoYXNlID09PSAncm9sbGluZycgJiYgIXNjZW5lM2QuaXNEaWNlQW5pbWF0aW5nKCkpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgdHJpZ2dlckRpY2VSb2xsKCk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInICYmIHN0YXRlLnBoYXNlID09PSAnbW92aW5nJyAmJiB0b3RhbFRhbGx5Q291bnQoc3RhdGUudGFsbHkpID09PSAwKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGhhbmRsZU5leHQoKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlaJyAmJiAoZS5jdHJsS2V5IHx8IGUubWV0YUtleSkpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgaGFuZGxlVW5kbygpO1xuICB9XG59KTtcblxuc2NlbmUzZC5vblBpZWNlQ2xpY2tlZCA9IChwaWVjZUlkKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBpZiAoc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RhdGUucGhhc2UgIT09ICdtb3ZpbmcnKSByZXR1cm47XG4gIGNvbnN0IGFjdGl2ZSA9IHN0YXRlLnBsYXllcnNbc3RhdGUuY3VycmVudFBsYXllckluZGV4XTtcbiAgaWYgKGFjdGl2ZS5pc0FJKSByZXR1cm47XG5cbiAgY29uc3QgdmFsaWRNb3ZlcyA9IGdldFZhbGlkTW92ZXNGb3JTZWxlY3Rpb24oc3RhdGUpO1xuICBjb25zdCBtb3ZlID0gdmFsaWRNb3Zlcy5maW5kKChtKSA9PiBtLnBpZWNlSWQgPT09IHBpZWNlSWQpO1xuICBpZiAoIW1vdmUpIHJldHVybjtcblxuICBjb25zdCBmYiA9IGV4ZWN1dGVNb3ZlKHN0YXRlLCBtb3ZlKTtcbiAgcGxheUZlZWRiYWNrRWZmZWN0cyhmYi5ldmVudCwgbW92ZS50b1N0ZXApO1xuICByZWZyZXNoVmlzdWFscyhmYWxzZSk7XG59O1xuXG5zY2VuZTNkLm9uRGljZVRyYXlDbGlja2VkID0gKCkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgY29uc3QgYWN0aXZlID0gc3RhdGUucGxheWVyc1tzdGF0ZS5jdXJyZW50UGxheWVySW5kZXhdO1xuICBpZiAoIWFjdGl2ZS5pc0FJICYmIHN0YXRlLnBoYXNlID09PSAncm9sbGluZycgJiYgIXNjZW5lM2QuaXNEaWNlQW5pbWF0aW5nKCkpIHtcbiAgICB0cmlnZ2VyRGljZVJvbGwoKTtcbiAgfVxufTtcblxuZnVuY3Rpb24gcGxheUZlZWRiYWNrRWZmZWN0cyhldmVudDogc3RyaW5nLCBzdGVwPzogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IHBsYXllciA9IHN0YXRlLnBsYXllcnNbc3RhdGUuY3VycmVudFBsYXllckluZGV4XTtcbiAgc3dpdGNoIChldmVudCkge1xuICAgIGNhc2UgJ21vdmUnOlxuICAgICAgYXVkaW8ucGxheSgncGF3bl9tb3ZlJywgMC43Mik7XG4gICAgICBicmVhaztcbiAgICBjYXNlICd2ZXR0dWRoYWwnOlxuICAgICAgYXVkaW8ucGxheSgndmV0dHVkaGFsJywgMC44NSk7XG4gICAgICBpZiAoc3RlcCAhPT0gdW5kZWZpbmVkKSBzY2VuZTNkLnNwYXduQnVyc3RBdChwbGF5ZXIuc2lkZSwgc3RlcCwgMHhmZjQyNDIsIDI0KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzUpO1xuICAgICAgYnJlYWs7XG4gICAgY2FzZSAnam9kdSc6XG4gICAgICBhdWRpby5wbGF5KCdqb2R1X21lcmdlJywgMC43OCk7XG4gICAgICBpZiAoc3RlcCAhPT0gdW5kZWZpbmVkKSBzY2VuZTNkLnNwYXduQnVyc3RBdChwbGF5ZXIuc2lkZSwgc3RlcCwgMHhmZmQ3NjYsIDE4KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3Bhemh1dGhhbCc6XG4gICAgICBhdWRpby5wbGF5KCdwYXpodXRoYWwnLCAwLjg1KTtcbiAgICAgIGlmIChzdGVwICE9PSB1bmRlZmluZWQpIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHBsYXllci5zaWRlLCBzdGVwLCAweGZmZTA2NiwgMjgpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigyNSk7XG4gICAgICBicmVhaztcbiAgICBjYXNlICdhbGxfc2l4JzpcbiAgICAgIGF1ZGlvLnBsYXkoJ3Bhemh1dGhhbCcsIDAuOCk7XG4gICAgICBzY2VuZTNkLnNwYXduQnVyc3RBdChwbGF5ZXIuc2lkZSwgMCwgMHhmZmUwNjYsIDI4KTtcbiAgICAgIGJyZWFrO1xuICAgIGNhc2UgJ3ZpY3RvcnknOlxuICAgICAgYXVkaW8ucGxheSgndmljdG9yeScsIDAuOSk7XG4gICAgICBzY2VuZTNkLnNwYXduQnVyc3RBdChwbGF5ZXIuc2lkZSwgNTcsIDB4ZmZkYzY2LCA0MCk7XG4gICAgICBicmVhaztcbiAgICBkZWZhdWx0OlxuICAgICAgYnJlYWs7XG4gIH1cbn1cblxuZnVuY3Rpb24gc3RhcnRNYXRjaChzZXR1cHM6IFBsYXllclNldHVwW10pOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGxhc3RTZXR1cHMgPSBzZXR1cHMubWFwKChzKSA9PiAoeyAuLi5zIH0pKTtcbiAgc3RhdGUgPSBjcmVhdGVJbml0aWFsR2FtZVN0YXRlKGxhc3RTZXR1cHMpO1xuICBzdGF0ZS5zY3JlZW4gPSAncGxheWluZyc7XG4gIGFpQ29vbGRvd24gPSAwLjY1O1xuICBzY2VuZTNkLnNldFRpdGxlTW9kZShmYWxzZSk7XG4gIHNjZW5lM2Quc3luY05ld01hdGNoKHN0YXRlKTtcbiAgdWkuc2hvd1BsYXlpbmcoKTtcbiAgcmVmcmVzaFZpc3VhbHModHJ1ZSk7XG59XG5cbmZ1bmN0aW9uIHRyaWdnZXJEaWNlUm9sbCgpOiB2b2lkIHtcbiAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0YXRlLnBoYXNlICE9PSAncm9sbGluZycgfHwgc2NlbmUzZC5pc0RpY2VBbmltYXRpbmcoKSkgcmV0dXJuO1xuICBhdWRpby5wbGF5KCdkaWNlX3JvbGwnLCAwLjc4KTtcbiAgY29uc3QgcmVzdWx0ID0gcm9sbERoYXlha2F0dGFpKCk7XG4gIHVpLnJlbmRlclN0YXRlKHN0YXRlLCB0cnVlKTtcbiAgc2NlbmUzZC5hbmltYXRlRGljZVJvbGwocmVzdWx0LCAoKSA9PiB7XG4gICAgYXBwbHlEaWNlUm9sbChzdGF0ZSwgcmVzdWx0KTtcbiAgICBhaUNvb2xkb3duID0gMC41NTtcbiAgICByZWZyZXNoVmlzdWFscyhmYWxzZSk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiB0b2dnbGVUaHJvd1NlbGVjdGlvbih2YWw6IFRocm93VmFsdWUpOiB2b2lkIHtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjQpO1xuICBpZiAoc3RhdGUucGhhc2UgIT09ICdtb3ZpbmcnIHx8IHN0YXRlLnRhbGx5W3ZhbF0gPD0gMCkgcmV0dXJuO1xuXG4gIGNvbnN0IGFjdGl2ZVBsYXllciA9IHN0YXRlLnBsYXllcnNbc3RhdGUuY3VycmVudFBsYXllckluZGV4XTtcbiAgY29uc3QgaGFzSm9kdSA9IHN0YXRlLnBpZWNlcy5zb21lKFxuICAgIChwKSA9PiBwLnBsYXllckluZGV4ID09PSBhY3RpdmVQbGF5ZXIuaW5kZXggJiYgIXAubWVyZ2VkICYmIHAuaXNKb2R1XG4gICk7XG5cbiAgY29uc3QgY3VycmVudENvdW50ID0gc3RhdGUuc2VsZWN0ZWRUaHJvd3MuZmlsdGVyKCh4KSA9PiB4ID09PSB2YWwpLmxlbmd0aDtcblxuICBpZiAoIWhhc0pvZHUpIHtcbiAgICAvLyBTaW1wbGUgc2luZ2xlLXRocm93IHNlbGVjdGlvbiB3aGVuIHBsYXllciBoYXMgbm8gSm9kdVxuICAgIHN0YXRlLnNlbGVjdGVkVGhyb3dzID0gY3VycmVudENvdW50ID4gMCA/IFtdIDogW3ZhbF07XG4gIH0gZWxzZSB7XG4gICAgLy8gQWxsb3cgY29tYmluaW5nIG11bHRpcGxlIHRocm93cyBmb3IgSm9kdSBldmVuLXN1bSBtb3ZlbWVudCFcbiAgICBpZiAoY3VycmVudENvdW50IDwgc3RhdGUudGFsbHlbdmFsXSAmJiBzdGF0ZS5zZWxlY3RlZFRocm93cy5sZW5ndGggPCA0KSB7XG4gICAgICBzdGF0ZS5zZWxlY3RlZFRocm93cyA9IFsuLi5zdGF0ZS5zZWxlY3RlZFRocm93cywgdmFsXTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUmVtb3ZlIGFsbCBpbnN0YW5jZXMgb2YgYHZhbGAgZnJvbSBzZWxlY3Rpb25cbiAgICAgIHN0YXRlLnNlbGVjdGVkVGhyb3dzID0gc3RhdGUuc2VsZWN0ZWRUaHJvd3MuZmlsdGVyKCh4KSA9PiB4ICE9PSB2YWwpO1xuICAgIH1cbiAgfVxuXG4gIHJlZnJlc2hWaXN1YWxzKGZhbHNlKTtcbn1cblxuZnVuY3Rpb24gaGFuZGxlVW5kbygpOiB2b2lkIHtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjUpO1xuICBleGVjdXRlVW5kbyhzdGF0ZSk7XG4gIHJlZnJlc2hWaXN1YWxzKGZhbHNlKTtcbn1cblxuZnVuY3Rpb24gaGFuZGxlUmVkbygpOiB2b2lkIHtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjUpO1xuICBleGVjdXRlUmVkbyhzdGF0ZSk7XG4gIHJlZnJlc2hWaXN1YWxzKGZhbHNlKTtcbn1cblxuZnVuY3Rpb24gaGFuZGxlTmV4dCgpOiB2b2lkIHtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjU1KTtcbiAgZXhlY3V0ZU5leHRUdXJuKHN0YXRlKTtcbiAgYWlDb29sZG93biA9IDAuNTU7XG4gIHJlZnJlc2hWaXN1YWxzKGZhbHNlKTtcbn1cblxuZnVuY3Rpb24gaGFuZGxlQnJpbmdBbGxTaXgoKTogdm9pZCB7XG4gIGNvbnN0IGZiID0gZXhlY3V0ZUJyaW5nQWxsU2l4T3V0KHN0YXRlKTtcbiAgcGxheUZlZWRiYWNrRWZmZWN0cyhmYi5ldmVudCwgMCk7XG4gIHJlZnJlc2hWaXN1YWxzKGZhbHNlKTtcbn1cblxuZnVuY3Rpb24gaGFuZGxlRm9ybUpvZHUoYTogc3RyaW5nLCBiOiBzdHJpbmcsIHN0ZXA6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBmYiA9IGV4ZWN1dGVGb3JtSm9kdShzdGF0ZSwgeyBwaWVjZUlkQTogYSwgcGllY2VJZEI6IGIsIHN0ZXAgfSk7XG4gIHBsYXlGZWVkYmFja0VmZmVjdHMoZmIuZXZlbnQsIHN0ZXApO1xuICByZWZyZXNoVmlzdWFscyhmYWxzZSk7XG59XG5cbmZ1bmN0aW9uIHJlZnJlc2hWaXN1YWxzKGluc3RhbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgY29uc3QgYWN0aXZlID0gc3RhdGUucGxheWVyc1tzdGF0ZS5jdXJyZW50UGxheWVySW5kZXhdO1xuICBjb25zdCB2YWxpZE1vdmVzID1cbiAgICBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhYWN0aXZlLmlzQUkgJiYgc3RhdGUucGhhc2UgPT09ICdtb3ZpbmcnXG4gICAgICA/IGdldFZhbGlkTW92ZXNGb3JTZWxlY3Rpb24oc3RhdGUpXG4gICAgICA6IFtdO1xuICBzY2VuZTNkLnN5bmNCb2FyZFN0YXRlKHN0YXRlLCB2YWxpZE1vdmVzLCBpbnN0YW50KTtcbiAgdWkucmVuZGVyU3RhdGUoc3RhdGUsIHNjZW5lM2QuaXNEaWNlQW5pbWF0aW5nKCkpO1xuICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG59XG5cbmZ1bmN0aW9uIHN0ZXBBSShkdDogbnVtYmVyKTogdm9pZCB7XG4gIGlmIChzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBzdGF0ZS5waGFzZSA9PT0gJ2dhbWVvdmVyJykgcmV0dXJuO1xuICBjb25zdCBhY3RpdmUgPSBzdGF0ZS5wbGF5ZXJzW3N0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleF07XG4gIGlmICghYWN0aXZlLmlzQUkgfHwgc2NlbmUzZC5pc0RpY2VBbmltYXRpbmcoKSkgcmV0dXJuO1xuXG4gIGFpQ29vbGRvd24gLT0gZHQ7XG4gIGlmIChhaUNvb2xkb3duID4gMCkgcmV0dXJuO1xuXG4gIGlmIChzdGF0ZS5waGFzZSA9PT0gJ3JvbGxpbmcnKSB7XG4gICAgdHJpZ2dlckRpY2VSb2xsKCk7XG4gICAgYWlDb29sZG93biA9IDAuODU7XG4gICAgcmV0dXJuO1xuICB9XG5cbiAgaWYgKHN0YXRlLnBoYXNlID09PSAnbW92aW5nJykge1xuICAgIGNvbnN0IGRlY2lzaW9uID0gY2hvb3NlQUlBY3Rpb24oc3RhdGUpO1xuICAgIGlmIChkZWNpc2lvbi5raW5kID09PSAnYWxsX3NpeCcpIHtcbiAgICAgIGNvbnN0IGZiID0gZXhlY3V0ZUJyaW5nQWxsU2l4T3V0KHN0YXRlKTtcbiAgICAgIHBsYXlGZWVkYmFja0VmZmVjdHMoZmIuZXZlbnQsIDApO1xuICAgIH0gZWxzZSBpZiAoZGVjaXNpb24ua2luZCA9PT0gJ2Zvcm1fam9kdScpIHtcbiAgICAgIGNvbnN0IGZiID0gZXhlY3V0ZUZvcm1Kb2R1KHN0YXRlLCB7XG4gICAgICAgIHBpZWNlSWRBOiBkZWNpc2lvbi5waWVjZUlkQSxcbiAgICAgICAgcGllY2VJZEI6IGRlY2lzaW9uLnBpZWNlSWRCLFxuICAgICAgICBzdGVwOiBkZWNpc2lvbi5zdGVwLFxuICAgICAgfSk7XG4gICAgICBwbGF5RmVlZGJhY2tFZmZlY3RzKGZiLmV2ZW50LCBkZWNpc2lvbi5zdGVwKTtcbiAgICB9IGVsc2UgaWYgKGRlY2lzaW9uLmtpbmQgPT09ICdtb3ZlJykge1xuICAgICAgY29uc3QgZmIgPSBleGVjdXRlTW92ZShzdGF0ZSwgZGVjaXNpb24ubW92ZSk7XG4gICAgICBwbGF5RmVlZGJhY2tFZmZlY3RzKGZiLmV2ZW50LCBkZWNpc2lvbi5tb3ZlLnRvU3RlcCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGV4ZWN1dGVOZXh0VHVybihzdGF0ZSk7XG4gICAgfVxuICAgIGFpQ29vbGRvd24gPSAwLjU1O1xuICAgIHJlZnJlc2hWaXN1YWxzKGZhbHNlKTtcbiAgfVxufVxuXG5mdW5jdGlvbiBzeW5jV2luZG93R2FtZVN0YXRlKCk6IHZvaWQge1xuICBpZiAoIXdpbmRvdy5nYW1lKSByZXR1cm47XG4gIGNvbnN0IGFjdGl2ZSA9IHN0YXRlLnBsYXllcnNbc3RhdGUuY3VycmVudFBsYXllckluZGV4XTtcbiAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgc2NyZWVuOiBzdGF0ZS5zY3JlZW4sXG4gICAgc2NvcmU6IHN0YXRlLnBsYXllcnNbMF0/LmZpbmlzaGVkQ291bnQgPz8gMCxcbiAgICBsaXZlczogNixcbiAgICBwbGF5ZXI6IHtcbiAgICAgIGluZGV4OiBhY3RpdmUuaW5kZXgsXG4gICAgICBuYW1lOiBhY3RpdmUubmFtZSxcbiAgICAgIHBoYXNlOiBzdGF0ZS5waGFzZSxcbiAgICAgIGZpbmlzaGVkOiBhY3RpdmUuZmluaXNoZWRDb3VudCxcbiAgICAgIHRocm93c1JlbWFpbmluZzogdG90YWxUYWxseUNvdW50KHN0YXRlLnRhbGx5KSxcbiAgICB9LFxuICAgIHR1cm5OdW1iZXI6IHN0YXRlLnR1cm5OdW1iZXIsXG4gICAgd2lubmVySW5kZXg6IHN0YXRlLndpbm5lckluZGV4LFxuICB9O1xufVxuXG5mdW5jdGlvbiBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gIGlmIChwYXVzZWQpIHJldHVybjtcbiAgc3RlcEFJKGR0KTtcbiAgc2NlbmUzZC51cGRhdGUoZHQpO1xuICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG59XG5cbi8vIEluaXRpYWxpemUgZ2FtZSBzdGF0ZSAmIGJvb3QgM0QgbW9kZWxzXG5sYXN0U2V0dXBzID0gdWkuZ2V0Q3VycmVudFNldHVwcygpO1xuc3RhdGUgPSBjcmVhdGVJbml0aWFsR2FtZVN0YXRlKGxhc3RTZXR1cHMpO1xuXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDYsXG4gICAgcGxheWVyOiB7XG4gICAgICBpbmRleDogMCxcbiAgICAgIG5hbWU6IHN0YXRlLnBsYXllcnNbMF0ubmFtZSxcbiAgICAgIHBoYXNlOiAncm9sbGluZycsXG4gICAgICBmaW5pc2hlZDogMCxcbiAgICAgIHRocm93c1JlbWFpbmluZzogMCxcbiAgICB9LFxuICAgIHR1cm5OdW1iZXI6IDEsXG4gICAgd2lubmVySW5kZXg6IG51bGwsXG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW0gPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtID4gMWUtNikge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW0pO1xuICAgICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtIC09IGR0O1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgcGF1c2VkID0gdHJ1ZTtcbiAgfSxcbiAgcmVzdW1lKCkge1xuICAgIHBhdXNlZCA9IGZhbHNlO1xuICB9LFxuICByb2xsRGljZSgpIHtcbiAgICB0cmlnZ2VyRGljZVJvbGwoKTtcbiAgfSxcbiAgc3RhcnRNYXRjaCgpIHtcbiAgICBzdGFydE1hdGNoKHVpLmdldEN1cnJlbnRTZXR1cHMoKSk7XG4gIH0sXG59O1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBIeWRyYXRlIG11dGUgcHJlZmVyZW5jZSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgbG9hZFNldHRpbmcoJ2RoYXlhbV9tdXRlZCcpLnRoZW4oKHZhbCkgPT4ge1xuICAgIGlmICh2YWwgPT09ICcxJykge1xuICAgICAgYXVkaW8uc2V0TXV0ZWQodHJ1ZSk7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWF1ZGlvJyk7XG4gICAgICBpZiAoYnRuKSBidG4udGV4dENvbnRlbnQgPSAnU291bmQ6IE9mZic7XG4gICAgfVxuICB9KTtcblxuICBhd2FpdCBzY2VuZTNkLmxvYWRNb2RlbHMoKTtcbiAgc2NlbmUzZC5zeW5jTmV3TWF0Y2goc3RhdGUpO1xuICB1aS5zaG93VGl0bGUoKTtcbiAgc3luY1dpbmRvd0dhbWVTdGF0ZSgpO1xuXG4gIGNvbnN0IHRpbWVyID0gbmV3IFRIUkVFLlRpbWVyKCk7XG4gIGZ1bmN0aW9uIGFuaW1hdGUodGltZTogbnVtYmVyKSB7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGFuaW1hdGUpO1xuICAgIHRpbWVyLnVwZGF0ZSh0aW1lKTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHRpbWVyLmdldERlbHRhKCksIDAuMDUpO1xuICAgIHN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICBzY2VuZTNkLnJlbmRlcigpO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShhbmltYXRlKTtcbn1cblxuYm9vdCgpLmNhdGNoKChlcnIpID0+IHtcbiAgY29uc29sZS5lcnJvcignRmFpbGVkIHRvIGJvb3QgRGhheWFtIDNEOicsIGVycik7XG59KTtcbiIsICJleHBvcnQgdHlwZSBUaHJvd1ZhbHVlID0gMSB8IDIgfCAzIHwgNCB8IDUgfCA2IHwgMTI7XG5cbmV4cG9ydCBjb25zdCBUSFJPV19WQUxVRVM6IHJlYWRvbmx5IFRocm93VmFsdWVbXSA9IFsxLCAyLCAzLCA0LCA1LCA2LCAxMl07XG5cbmV4cG9ydCB0eXBlIFRhbGx5ID0gUmVjb3JkPFRocm93VmFsdWUsIG51bWJlcj47XG5cbmV4cG9ydCB0eXBlIEdlbUNvbG9ySWQgPVxuICB8ICdhbWJlcidcbiAgfCAnYmx1ZSdcbiAgfCAncmVkJ1xuICB8ICdncmVlbidcbiAgfCAnZGlhbW9uZCdcbiAgfCAncGVhcmwnXG4gIHwgJ2JsYWNrJ1xuICB8ICd2aW9sZXQnXG4gIHwgJ3BpbmsnXG4gIHwgJ2xhdmVuZGVyJztcblxuZXhwb3J0IGludGVyZmFjZSBHZW1QYWxldHRlIHtcbiAgaWQ6IEdlbUNvbG9ySWQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGhleDogc3RyaW5nO1xuICBlbWlzc2l2ZTogc3RyaW5nO1xuICByb3VnaG5lc3M6IG51bWJlcjtcbiAgbWV0YWxuZXNzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBHRU1fUEFMRVRURVM6IFJlY29yZDxHZW1Db2xvcklkLCBHZW1QYWxldHRlPiA9IHtcbiAgYmx1ZTogICAgIHsgaWQ6ICdibHVlJywgICAgIGxhYmVsOiAnQmx1ZScsICAgICBoZXg6ICcjMWM1NmQ4JywgZW1pc3NpdmU6ICcjMDcxYjUyJywgcm91Z2huZXNzOiAwLjEyLCBtZXRhbG5lc3M6IDAuMDggfSxcbiAgYW1iZXI6ICAgIHsgaWQ6ICdhbWJlcicsICAgIGxhYmVsOiAnQW1iZXInLCAgICBoZXg6ICcjZDk4MjE4JywgZW1pc3NpdmU6ICcjNGQyNzA0Jywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMTAgfSxcbiAgcmVkOiAgICAgIHsgaWQ6ICdyZWQnLCAgICAgIGxhYmVsOiAnUmVkJywgICAgICBoZXg6ICcjY2MxYjJjJywgZW1pc3NpdmU6ICcjNGEwNjBlJywgcm91Z2huZXNzOiAwLjEyLCBtZXRhbG5lc3M6IDAuMDggfSxcbiAgZ3JlZW46ICAgIHsgaWQ6ICdncmVlbicsICAgIGxhYmVsOiAnR3JlZW4nLCAgICBoZXg6ICcjMWM5ZTQ0JywgZW1pc3NpdmU6ICcjMDYzODE0Jywgcm91Z2huZXNzOiAwLjEyLCBtZXRhbG5lc3M6IDAuMDggfSxcbiAgbGF2ZW5kZXI6IHsgaWQ6ICdsYXZlbmRlcicsIGxhYmVsOiAnTGF2ZW5kZXInLCBoZXg6ICcjOGM0MmQ2JywgZW1pc3NpdmU6ICcjMmMwZDUyJywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMDggfSxcbiAgZGlhbW9uZDogIHsgaWQ6ICdkaWFtb25kJywgIGxhYmVsOiAnRGlhbW9uZCcsICBoZXg6ICcjZGNlN2Y1JywgZW1pc3NpdmU6ICcjMzQ0NzVjJywgcm91Z2huZXNzOiAwLjA2LCBtZXRhbG5lc3M6IDAuMTggfSxcbiAgcGVhcmw6ICAgIHsgaWQ6ICdwZWFybCcsICAgIGxhYmVsOiAnUGVhcmwnLCAgICBoZXg6ICcjZjNlZmU2JywgZW1pc3NpdmU6ICcjM2QzNzJiJywgcm91Z2huZXNzOiAwLjIyLCBtZXRhbG5lc3M6IDAuMTIgfSxcbiAgYmxhY2s6ICAgIHsgaWQ6ICdibGFjaycsICAgIGxhYmVsOiAnQmxhY2snLCAgICBoZXg6ICcjMmIyZDM2JywgZW1pc3NpdmU6ICcjMGMwZDEyJywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMjUgfSxcbiAgdmlvbGV0OiAgIHsgaWQ6ICd2aW9sZXQnLCAgIGxhYmVsOiAnVmlvbGV0JywgICBoZXg6ICcjNTcxMjhhJywgZW1pc3NpdmU6ICcjMWUwNDM2Jywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMTAgfSxcbiAgcGluazogICAgIHsgaWQ6ICdwaW5rJywgICAgIGxhYmVsOiAnUGluaycsICAgICBoZXg6ICcjZTg1ZDk5JywgZW1pc3NpdmU6ICcjNGQxMzJkJywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMDggfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHRU1fQ09MT1JfTElTVDogR2VtQ29sb3JJZFtdID0gW1xuICAnYmx1ZScsICdhbWJlcicsICdyZWQnLCAnZ3JlZW4nLCAnbGF2ZW5kZXInLCAnZGlhbW9uZCcsICdwZWFybCcsICdibGFjaycsICd2aW9sZXQnLCAncGluaydcbl07XG5cbmV4cG9ydCB0eXBlIFNlYXRTaWRlID0gMCB8IDEgfCAyIHwgMzsgLy8gMD1Tb3V0aCwgMT1XZXN0LCAyPU5vcnRoLCAzPUVhc3RcblxuZXhwb3J0IGludGVyZmFjZSBQbGF5ZXJTZXR1cCB7XG4gIHNpZGU6IFNlYXRTaWRlO1xuICBuYW1lOiBzdHJpbmc7XG4gIGdlbTogR2VtQ29sb3JJZDtcbiAgaXNBSTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQaWVjZSB7XG4gIGlkOiBzdHJpbmc7XG4gIHBsYXllckluZGV4OiBudW1iZXI7XG4gIC8qKlxuICAgKiAtMSA9IGluIFZlZWR1IChob21lKVxuICAgKiAwLi40ID0gb3duIHN0YXJ0aW5nIGNlbnRlciBjb2x1bW5cbiAgICogNS4uNTEgPSBvdXRlciBwZXJpbWV0ZXIgYXJvdW5kIHRoZSBib2FyZCAoNTEgPSBmb290IG9mIE1hbGFpKVxuICAgKiA1Mi4uNTUgPSBwcml2YXRlIHNhZmUgTWFsYWkgY2xpbWJcbiAgICogNTYgPSBzaGFyZWQgRG9ra3UgY29ybmVyXG4gICAqIDU3ID0gUGF6aHV0aGFsIChmaW5pc2hlZClcbiAgICovXG4gIHN0ZXA6IG51bWJlcjtcbiAgaXNKb2R1OiBib29sZWFuOyAvLyByZXByZXNlbnRzIDIgam9pbmVkIGNvaW5zXG4gIC8qKiBXaGVuIG1lcmdlZCBpbnRvIGEgSm9kdSwgdGhlIHBhcnRuZXIgcGllY2UgaXMgbWFya2VkIGluYWN0aXZlL21lcmdlZCAqL1xuICBtZXJnZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGxheWVyU3RhdGUge1xuICBpbmRleDogbnVtYmVyO1xuICBzaWRlOiBTZWF0U2lkZTtcbiAgbmFtZTogc3RyaW5nO1xuICBnZW06IEdlbUNvbG9ySWQ7XG4gIGlzQUk6IGJvb2xlYW47XG4gIGhhc09wZW5lZDogYm9vbGVhbjsgICAvLyByb2xsZWQgZmlyc3QgRGhheWFtICgxKVxuICBoYXNDdXQ6IGJvb2xlYW47ICAgICAgLy8gcGVyZm9ybWVkIGF0IGxlYXN0IG9uZSBWZXR0dWRoYWwgKHVubG9ja3MgTWFsYWkpXG4gIGZpbmlzaGVkQ291bnQ6IG51bWJlcjsgLy8gMC4uNlxufVxuXG5leHBvcnQgdHlwZSBUdXJuUGhhc2UgPSAncm9sbGluZycgfCAnbW92aW5nJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRGljZVJvbGxSZXN1bHQge1xuICBkaWVBOiAwIHwgMSB8IDIgfCAzO1xuICBkaWVCOiAwIHwgMSB8IDIgfCAzO1xuICB2YWx1ZTogVGhyb3dWYWx1ZTtcbiAgZXh0cmFUaHJvdzogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBNb3ZlT3B0aW9uIHtcbiAgcGllY2VJZDogc3RyaW5nO1xuICB0aHJvd3NVc2VkOiBUaHJvd1ZhbHVlW107XG4gIGZyb21TdGVwOiBudW1iZXI7XG4gIHRvU3RlcDogbnVtYmVyO1xuICB3aWxsQ3V0OiBib29sZWFuO1xuICBjdXRPcHBvbmVudHNDb3VudDogbnVtYmVyO1xuICBpc0ZpbmlzaDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBKb2R1T3B0aW9uIHtcbiAgcGllY2VJZEE6IHN0cmluZztcbiAgcGllY2VJZEI6IHN0cmluZztcbiAgc3RlcDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFR1cm5TbmFwc2hvdCB7XG4gIHBsYXllcnM6IFBsYXllclN0YXRlW107XG4gIHBpZWNlczogUGllY2VbXTtcbiAgdGFsbHk6IFRhbGx5O1xuICBwZW5kaW5nRXh0cmFSb3VuZHM6IG51bWJlcjtcbiAgaW5FeHRyYVZldHR1ZGhhbFJvdW5kOiBib29sZWFuO1xuICB2ZXR0dWRoYWxNYWRlVGhpc1JvdW5kOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZSB7XG4gIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG4gIHBsYXllcnM6IFBsYXllclN0YXRlW107XG4gIHBpZWNlczogUGllY2VbXTtcbiAgY3VycmVudFBsYXllckluZGV4OiBudW1iZXI7XG4gIHBoYXNlOiBUdXJuUGhhc2U7XG4gIHRhbGx5OiBUYWxseTtcbiAgc2VsZWN0ZWRUaHJvd3M6IFRocm93VmFsdWVbXTtcbiAgbGFzdFJvbGw6IERpY2VSb2xsUmVzdWx0IHwgbnVsbDtcbiAgcGVuZGluZ0V4dHJhUm91bmRzOiBudW1iZXI7XG4gIGluRXh0cmFWZXR0dWRoYWxSb3VuZDogYm9vbGVhbjtcbiAgdmV0dHVkaGFsTWFkZVRoaXNSb3VuZDogYm9vbGVhbjtcbiAgdW5kb1N0YWNrOiBUdXJuU25hcHNob3RbXTtcbiAgcmVkb1N0YWNrOiBUdXJuU25hcHNob3RbXTtcbiAgcHJlVmV0dHVkaGFsU25hcHNob3Q6IFR1cm5TbmFwc2hvdCB8IG51bGw7XG4gIHdpbm5lckluZGV4OiBudW1iZXIgfCBudWxsO1xuICBzdGF0dXNNZXNzYWdlOiBzdHJpbmc7XG4gIHR1cm5OdW1iZXI6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lSGFuZGxlIHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgbGl2ZXM6IG51bWJlcjtcbiAgICBwbGF5ZXI6IHtcbiAgICAgIGluZGV4OiBudW1iZXI7XG4gICAgICBuYW1lOiBzdHJpbmc7XG4gICAgICBwaGFzZTogVHVyblBoYXNlO1xuICAgICAgZmluaXNoZWQ6IG51bWJlcjtcbiAgICAgIHRocm93c1JlbWFpbmluZzogbnVtYmVyO1xuICAgIH07XG4gICAgdHVybk51bWJlcjogbnVtYmVyO1xuICAgIHdpbm5lckluZGV4OiBudW1iZXIgfCBudWxsO1xuICB9O1xuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZDtcbiAgcGF1c2UoKTogdm9pZDtcbiAgcmVzdW1lKCk6IHZvaWQ7XG4gIHJvbGxEaWNlKCk6IHZvaWQ7XG4gIHN0YXJ0TWF0Y2goKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgICBwaWxsb3dmb3J0Pzoge1xuICAgICAgc3RvcmFnZT86IHtcbiAgICAgICAgZ2V0SXRlbShrZXk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD47XG4gICAgICAgIHNldEl0ZW0oa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICAgICAgfTtcbiAgICAgIGdhbWVwYWQ/OiB7XG4gICAgICAgIHNldENvbnRyb2xzKGNvbmZpZzogdW5rbm93bik6IHZvaWQ7XG4gICAgICAgIGhpZGU/KCk6IHZvaWQ7XG4gICAgICB9O1xuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTZWF0U2lkZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQk9BUkRfU0laRSA9IDEyLjY7IC8vIFdvcmxkIHVuaXRzIGFjcm9zcyB0aGUgaXZvcnkgYm9hcmQgc3VyZmFjZVxuZXhwb3J0IGNvbnN0IEJPQVJEX1NVUkZBQ0VfWSA9IDAuNTY7IC8vIFRvcCBzdXJmYWNlIGhlaWdodCBvZiB0aGUgYm9hcmRcblxuZXhwb3J0IGNvbnN0IFNURVBfVkVFRFUgPSAtMTtcbmV4cG9ydCBjb25zdCBTVEVQX09XTl9DT0xfRU5EID0gNDtcbmV4cG9ydCBjb25zdCBTVEVQX01BTEFJX0ZPT1QgPSA1MTtcbmV4cG9ydCBjb25zdCBTVEVQX01BTEFJX1NUQVJUID0gNTI7XG5leHBvcnQgY29uc3QgU1RFUF9NQUxBSV9FTkQgPSA1NTtcbmV4cG9ydCBjb25zdCBTVEVQX0RPS0tVID0gNTY7XG5leHBvcnQgY29uc3QgU1RFUF9QQVpIVVRIQUwgPSA1NztcbmV4cG9ydCBjb25zdCBTVEVQX1BBWkhBX0tBQUkgPSAzNjtcblxuLyoqXG4gKiBTdGVwcyBvbiB0aGUgMC4uNTEgdHJhY2sgdGhhdCBjb3JyZXNwb25kIHRvIHRoZSA4IGNyb3NzZWQgKFgpIHNhZmUgc3F1YXJlcy5cbiAqIElkZW50aWNhbCBmb3IgZXZlcnkgcGxheWVyIGR1ZSB0byA0LXdheSByb3RhdGlvbmFsIHN5bW1ldHJ5IVxuICovXG5leHBvcnQgY29uc3QgU0FGRV9TVEVQUyA9IG5ldyBTZXQ8bnVtYmVyPihbNCwgMTAsIDE2LCAyMiwgMjgsIDM0LCA0MCwgNDZdKTtcblxuLyoqXG4gKiBDYWxpYnJhdGVkIG5vcm1hbGl6ZWQgWzAuLjFdIGdyaWQgY2VsbCBjZW50ZXJzIG1lYXN1cmVkIGRpcmVjdGx5IGZyb21cbiAqIGFzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nIHNvIGV2ZXJ5IDNEIHBhd24gc2l0cyBkZWFkLWNlbnRlciBpbiBpdHMgcmVkIHNxdWFyZS5cbiAqL1xuY29uc3QgWF9FREdFUyA9IFtcbiAgMC4wMzk5LCAwLjExMTYsIDAuMTgxOCwgMC4yNTIwLCAwLjMyMTQsXG4gIDAuMzg1MiwgMC40NjE1LCAwLjUzNzgsIDAuNjE0MCxcbiAgMC42Nzc4LCAwLjc0NzIsIDAuODE3NCwgMC44ODg0LCAwLjk1OTMsXG5dO1xuXG5jb25zdCBZX0VER0VTID0gW1xuICAwLjAzNjcsIDAuMTEyNCwgMC4xODUwLCAwLjI1NjgsIDAuMzI3MCxcbiAgMC4zOTIzLCAwLjQ2NDEsIDAuNTM1OSwgMC42MDc3LFxuICAwLjY3NDYsIDAuNzQ0MCwgMC44MTU4LCAwLjg4MzYsIDAuOTU1Myxcbl07XG5cbmZ1bmN0aW9uIGNlbGxDZW50ZXJOb3JtKGVkZ2VzOiBudW1iZXJbXSwgaWR4OiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAoaWR4ID49IDAgJiYgaWR4IDwgMTMpIHtcbiAgICByZXR1cm4gKGVkZ2VzW2lkeF0gKyBlZGdlc1tpZHggKyAxXSkgKiAwLjU7XG4gIH1cbiAgLy8gRXh0cmFwb2xhdGUgc21vb3RobHkgZm9yIG91dC1vZi1ncmlkIE1hbGFpL0Rva2t1IHBvc2l0aW9uc1xuICBjb25zdCBhdmcgPSAwLjA3MDU7XG4gIGlmIChpZHggPCAwKSByZXR1cm4gZWRnZXNbMF0gKyAoaWR4ICsgMC41KSAqIGF2ZztcbiAgcmV0dXJuIGVkZ2VzWzEzXSArIChpZHggLSAxMi41KSAqIGF2Zztcbn1cblxuLyoqXG4gKiBDb252ZXJ0IGZyYWN0aW9uYWwgZ3JpZCBjb29yZGluYXRlIChjb2wsIHJvdykgd2hlcmUgY29sLCByb3cgaW4gWzAuLjEyXVxuICogaW50byAzRCB3b3JsZCAoeCwgeikgb24gdGhlIGJvYXJkIHN1cmZhY2UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBncmlkVG9Xb3JsZChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH0ge1xuICBjb25zdCBjRmxvb3IgPSBNYXRoLmZsb29yKGNvbCk7XG4gIGNvbnN0IGNGcmFjID0gY29sIC0gY0Zsb29yO1xuICBjb25zdCByRmxvb3IgPSBNYXRoLmZsb29yKHJvdyk7XG4gIGNvbnN0IHJGcmFjID0gcm93IC0gckZsb29yO1xuXG4gIGNvbnN0IHUwID0gY2VsbENlbnRlck5vcm0oWF9FREdFUywgY0Zsb29yKTtcbiAgY29uc3QgdTEgPSBjZWxsQ2VudGVyTm9ybShYX0VER0VTLCBjRmxvb3IgKyAxKTtcbiAgY29uc3QgdSA9IHUwICsgKHUxIC0gdTApICogY0ZyYWM7XG5cbiAgY29uc3QgdjAgPSBjZWxsQ2VudGVyTm9ybShZX0VER0VTLCByRmxvb3IpO1xuICBjb25zdCB2MSA9IGNlbGxDZW50ZXJOb3JtKFlfRURHRVMsIHJGbG9vciArIDEpO1xuICBjb25zdCB2ID0gdjAgKyAodjEgLSB2MCkgKiByRnJhYztcblxuICByZXR1cm4ge1xuICAgIHg6ICh1IC0gMC41KSAqIEJPQVJEX1NJWkUsXG4gICAgejogKHYgLSAwLjUpICogQk9BUkRfU0laRSxcbiAgfTtcbn1cblxuLyoqXG4gKiBSb3RhdGUgYSAoY29sLCByb3cpIGNvb3JkaW5hdGUgY2xvY2t3aXNlIGJ5IHNpZGUgKiA5MCBkZWdyZWVzIGFyb3VuZCBjZW50ZXIgKDYsIDYpLlxuICogc2lkZSAwID0gU291dGggKEJvdHRvbSksIDEgPSBXZXN0IChMZWZ0KSwgMiA9IE5vcnRoIChUb3ApLCAzID0gRWFzdCAoUmlnaHQpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByb3RhdGVHcmlkKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgc2lkZTogU2VhdFNpZGUpOiBbbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3QgZHggPSBjb2wgLSA2O1xuICBjb25zdCBkeSA9IHJvdyAtIDY7XG4gIHN3aXRjaCAoc2lkZSkge1xuICAgIGNhc2UgMDogcmV0dXJuIFs2ICsgZHgsIDYgKyBkeV07XG4gICAgY2FzZSAxOiByZXR1cm4gWzYgLSBkeSwgNiArIGR4XTtcbiAgICBjYXNlIDI6IHJldHVybiBbNiAtIGR4LCA2IC0gZHldO1xuICAgIGNhc2UgMzogcmV0dXJuIFs2ICsgZHksIDYgLSBkeF07XG4gIH1cbn1cblxuLyoqXG4gKiBFeGFjdCA1Mi1zcXVhcmUgbWFpbiB0cmFjayAoc3RlcHMgMC4uNTEpIGZvciBTb3V0aCBwbGF5ZXIgKHNpZGUgMCksXG4gKiB0cmFjZWQgZGlyZWN0bHkgZnJvbSByZWZlcmVuY2UgaW1hZ2UgMDIucG5nOlxuICogLSBPd24gY2VudGVyIGNvbHVtbiBnb2luZyBkb3duOiAoNiw4KSAtPiAoNiwxMikgW3N0ZXBzIDAuLjRdXG4gKiAtIENsb2Nrd2lzZSBhcm91bmQgb3V0ZXIgcGVyaW1ldGVyIG9mIGFsbCA0IGFybXM6ICg1LDEyKSAtPiAuLi4gLT4gKDcsMTIpIFtzdGVwcyA1Li41MV1cbiAqL1xuY29uc3QgU09VVEhfTUFJTl9UUkFDSzogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gIC8vIE93biBjZW50ZXIgY29sdW1uIChzdGVwcyAwLi40KVxuICBbNiwgOF0sIFs2LCA5XSwgWzYsIDEwXSwgWzYsIDExXSwgWzYsIDEyXSxcbiAgLy8gQm90dG9tIGFybSBsZWZ0IGNvbCB1cCAoNS4uOSlcbiAgWzUsIDEyXSwgWzUsIDExXSwgWzUsIDEwXSwgWzUsIDldLCBbNSwgOF0sXG4gIC8vIEJvdHRvbS1sZWZ0IGNvcm5lciBYICgxMClcbiAgWzQsIDhdLFxuICAvLyBMZWZ0IGFybSBib3R0b20gcm93IGxlZnQgKDExLi4xNSlcbiAgWzQsIDddLCBbMywgN10sIFsyLCA3XSwgWzEsIDddLCBbMCwgN10sXG4gIC8vIExlZnQgYXJtIHRpcCBYICgxNilcbiAgWzAsIDZdLFxuICAvLyBMZWZ0IGFybSB0b3Agcm93IHJpZ2h0ICgxNy4uMjEpXG4gIFswLCA1XSwgWzEsIDVdLCBbMiwgNV0sIFszLCA1XSwgWzQsIDVdLFxuICAvLyBUb3AtbGVmdCBjb3JuZXIgWCAoMjIpXG4gIFs0LCA0XSxcbiAgLy8gVG9wIGFybSBsZWZ0IGNvbCB1cCAoMjMuLjI3KVxuICBbNSwgNF0sIFs1LCAzXSwgWzUsIDJdLCBbNSwgMV0sIFs1LCAwXSxcbiAgLy8gVG9wIGFybSB0aXAgWCAoMjgpXG4gIFs2LCAwXSxcbiAgLy8gVG9wIGFybSByaWdodCBjb2wgZG93biAoMjkuLjMzKVxuICBbNywgMF0sIFs3LCAxXSwgWzcsIDJdLCBbNywgM10sIFs3LCA0XSxcbiAgLy8gVG9wLXJpZ2h0IGNvcm5lciBYICgzNClcbiAgWzgsIDRdLFxuICAvLyBSaWdodCBhcm0gdG9wIHJvdyByaWdodCAoMzUuLjM5KVxuICBbOCwgNV0sIFs5LCA1XSwgWzEwLCA1XSwgWzExLCA1XSwgWzEyLCA1XSxcbiAgLy8gUmlnaHQgYXJtIHRpcCBYICg0MClcbiAgWzEyLCA2XSxcbiAgLy8gUmlnaHQgYXJtIGJvdHRvbSByb3cgbGVmdCAoNDEuLjQ1KVxuICBbMTIsIDddLCBbMTEsIDddLCBbMTAsIDddLCBbOSwgN10sIFs4LCA3XSxcbiAgLy8gQm90dG9tLXJpZ2h0IGNvcm5lciBYICg0NilcbiAgWzgsIDhdLFxuICAvLyBCb3R0b20gYXJtIHJpZ2h0IGNvbCBkb3duIHRvIGZvb3Qgb2YgTWFsYWkgKDQ3Li41MSlcbiAgWzcsIDhdLCBbNywgOV0sIFs3LCAxMF0sIFs3LCAxMV0sIFs3LCAxMl0sXG5dO1xuXG4vKipcbiAqIE1hbGFpICg1Mi4uNTUpICsgRG9ra3UgKDU2KSB2aXN1YWwgcG9zaXRpb25zIGZvciBTb3V0aCBwbGF5ZXIgKHNpZGUgMCksXG4gKiBjbGltYmluZyBhbG9uZyB0aGUgb3V0c2lkZSByaWdodCBlZGdlIG9mIHRoZSBTb3V0aCBhcm0gdG93YXJkIHRoZSBib3R0b20tcmlnaHQgY29ybmVyLFxuICogbWF0Y2hpbmcgMDIucG5nIGV4YWN0bHkuXG4gKi9cbmNvbnN0IFNPVVRIX01BTEFJX0FORF9ET0tLVTogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gIFs4LjE1LCAxMi4wXSwgLy8gNTI6IE1hbGFpIDFcbiAgWzguMTUsIDExLjBdLCAvLyA1MzogTWFsYWkgMlxuICBbOC4xNSwgMTAuMF0sIC8vIDU0OiBNYWxhaSAzXG4gIFs4LjE1LCA5LjBdLCAgLy8gNTU6IE1hbGFpIDRcbiAgWzkuMDUsIDguMjVdLCAvLyA1NjogRG9ra3UgKFNvdXRoJ3MgdmlzdWFsIGNvcm5lciBvZiB0aGUgc2hhcmVkIERva2t1IHNwb3QpXG5dO1xuXG4vKipcbiAqIFJldHVybnMgYSBjYW5vbmljYWwgYm9hcmQtc3F1YXJlIGtleSBmb3IgY29sbGlzaW9uIC8gY3V0dGluZyBjaGVja3MhXG4gKiAtIFN0ZXBzIDAuLjUxOiByZXR1cm5zIFwiYyxyXCIgb2YgdGhlIHBoeXNpY2FsIGdyaWQgc3F1YXJlIChzaGFyZWQgYWNyb3NzIGFsbCBwbGF5ZXJzKVxuICogLSBTdGVwcyA1Mi4uNTUgKE1hbGFpKTogcHJpdmF0ZSB0byBlYWNoIHBsYXllciAoXCJtYWxhaV9zaWRlX3N0ZXBcIilcbiAqIC0gU3RlcCA1NiAoRG9ra3UpOiBPTkUgc2hhcmVkIHNwb3QgZm9yIGFsbCBwbGF5ZXJzIChcIkRPS0tVXCIpXG4gKiAtIFN0ZXAgLTEgLyA1Nzogbm9uLWNvbGxpZGluZ1xuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3F1YXJlS2V5KHNpZGU6IFNlYXRTaWRlLCBzdGVwOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoc3RlcCA9PT0gU1RFUF9WRUVEVSkgcmV0dXJuIGBWRUVEVV8ke3NpZGV9YDtcbiAgaWYgKHN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSByZXR1cm4gYFBBWkhVVEhBTF8ke3NpZGV9YDtcbiAgaWYgKHN0ZXAgPT09IFNURVBfRE9LS1UpIHJldHVybiAnRE9LS1UnO1xuICBpZiAoc3RlcCA+PSBTVEVQX01BTEFJX1NUQVJUICYmIHN0ZXAgPD0gU1RFUF9NQUxBSV9FTkQpIHtcbiAgICByZXR1cm4gYE1BTEFJXyR7c2lkZX1fJHtzdGVwfWA7XG4gIH1cbiAgY29uc3QgW2MsIHJdID0gcm90YXRlR3JpZChTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdWzBdLCBTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdWzFdLCBzaWRlKTtcbiAgcmV0dXJuIGAke01hdGgucm91bmQoYyl9LCR7TWF0aC5yb3VuZChyKX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNTdGVwU2FmZShzdGVwOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKHN0ZXAgPT09IFNURVBfVkVFRFUgfHwgc3RlcCA9PT0gU1RFUF9QQVpIVVRIQUwpIHJldHVybiB0cnVlO1xuICBpZiAoc3RlcCA+PSBTVEVQX01BTEFJX1NUQVJUICYmIHN0ZXAgPD0gU1RFUF9NQUxBSV9FTkQpIHJldHVybiB0cnVlO1xuICByZXR1cm4gU0FGRV9TVEVQUy5oYXMoc3RlcCk7XG59XG5cbi8qKlxuICogUmV0dXJucyB0aGUgM0Qgd29ybGQgcG9zaXRpb24gKHgsIHopIGZvciBhIHBpZWNlIGF0IChzaWRlLCBzdGVwKS5cbiAqIHNsb3RJbmRleCAoMC4uNSkgZmFucyBvdXQgbXVsdGlwbGUgcGF3bnMgbmVhdGx5IGluc2lkZSBWZWVkdSBvciBQYXpodXRoYWwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdGVwV29ybGRQb3Moc2lkZTogU2VhdFNpZGUsIHN0ZXA6IG51bWJlciwgc2xvdEluZGV4ID0gMCk6IHsgeDogbnVtYmVyOyB6OiBudW1iZXIgfSB7XG4gIGlmIChzdGVwID09PSBTVEVQX1ZFRURVKSB7XG4gICAgLy8gTmVhdCAyLXJvdyBweXJhbWlkIGluc2lkZSBTb3V0aCB0cmlhbmdsZSBvZiB0aGUgM3gzIFZlZWR1LCBjbGVhciBvZiB0aGUgY2VudGVyIGdvbGRlbiBzdHVkXG4gICAgY29uc3QgdmVlZHVPZmZzZXRzOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICAgIFs2LjAsIDYuNzhdLFxuICAgICAgWzUuNTQsIDcuMTBdLFxuICAgICAgWzYuNDYsIDcuMTBdLFxuICAgICAgWzUuMjgsIDcuNDJdLFxuICAgICAgWzYuMCwgNy40Ml0sXG4gICAgICBbNi43MiwgNy40Ml0sXG4gICAgXTtcbiAgICBjb25zdCBbc2MsIHNyXSA9IHZlZWR1T2Zmc2V0c1tzbG90SW5kZXggJSB2ZWVkdU9mZnNldHMubGVuZ3RoXTtcbiAgICBjb25zdCBbcmMsIHJyXSA9IHJvdGF0ZUdyaWQoc2MsIHNyLCBzaWRlKTtcbiAgICByZXR1cm4gZ3JpZFRvV29ybGQocmMsIHJyKTtcbiAgfVxuXG4gIGlmIChzdGVwID09PSBTVEVQX1BBWkhVVEhBTCkge1xuICAgIC8vIFJlc3RpbmcgbmVhdGx5IGluIHRoZSBnb2xkZW4gdmljdG9yeSB6b25lIGJlbG93IHRoZSBjb3JuZXIgbWVkYWxsaW9uIChsaWtlIDAyLnBuZyEpXG4gICAgY29uc3QgZmluaXNoT2Zmc2V0czogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICBbOS40LCAxMS43NV0sXG4gICAgICBbMTAuMCwgMTEuNzVdLFxuICAgICAgWzEwLjYsIDExLjc1XSxcbiAgICAgIFs5LjQsIDEyLjI1XSxcbiAgICAgIFsxMC4wLCAxMi4yNV0sXG4gICAgICBbMTAuNiwgMTIuMjVdLFxuICAgIF07XG4gICAgY29uc3QgW3NjLCBzcl0gPSBmaW5pc2hPZmZzZXRzW3Nsb3RJbmRleCAlIGZpbmlzaE9mZnNldHMubGVuZ3RoXTtcbiAgICBjb25zdCBbcmMsIHJyXSA9IHJvdGF0ZUdyaWQoc2MsIHNyLCBzaWRlKTtcbiAgICByZXR1cm4gZ3JpZFRvV29ybGQocmMsIHJyKTtcbiAgfVxuXG4gIGlmIChzdGVwID49IFNURVBfTUFMQUlfU1RBUlQgJiYgc3RlcCA8PSBTVEVQX0RPS0tVKSB7XG4gICAgY29uc3QgW3NjLCBzcl0gPSBTT1VUSF9NQUxBSV9BTkRfRE9LS1Vbc3RlcCAtIFNURVBfTUFMQUlfU1RBUlRdO1xuICAgIGNvbnN0IFtyYywgcnJdID0gcm90YXRlR3JpZChzYywgc3IsIHNpZGUpO1xuICAgIHJldHVybiBncmlkVG9Xb3JsZChyYywgcnIpO1xuICB9XG5cbiAgY29uc3QgW3NjLCBzcl0gPSBTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdO1xuICBjb25zdCBbcmMsIHJyXSA9IHJvdGF0ZUdyaWQoc2MsIHNyLCBzaWRlKTtcbiAgcmV0dXJuIGdyaWRUb1dvcmxkKHJjLCBycik7XG59XG5cbi8qKlxuICogUmV0dXJucyB0aGUgNCBzdGFuZGFyZCBzZWF0IHNpZGVzIGZvciAyLCAzLCBvciA0IHBsYXllcnMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaWRlc0ZvclBsYXllckNvdW50KGNvdW50OiAyIHwgMyB8IDQpOiBTZWF0U2lkZVtdIHtcbiAgaWYgKGNvdW50ID09PSAyKSByZXR1cm4gWzAsIDJdOyAvLyBTb3V0aCB2cyBOb3J0aFxuICBpZiAoY291bnQgPT09IDMpIHJldHVybiBbMCwgMSwgMl07IC8vIFNvdXRoLCBXZXN0LCBOb3J0aFxuICByZXR1cm4gWzAsIDEsIDIsIDNdOyAvLyBTb3V0aCwgV2VzdCwgTm9ydGgsIEVhc3Rcbn1cbiIsICJpbXBvcnQge1xuICBEaWNlUm9sbFJlc3VsdCxcbiAgR2FtZVN0YXRlLFxuICBKb2R1T3B0aW9uLFxuICBNb3ZlT3B0aW9uLFxuICBQaWVjZSxcbiAgUGxheWVyU2V0dXAsXG4gIFBsYXllclN0YXRlLFxuICBUYWxseSxcbiAgVEhST1dfVkFMVUVTLFxuICBUaHJvd1ZhbHVlLFxuICBUdXJuU25hcHNob3QsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgZ2V0U3F1YXJlS2V5LFxuICBpc1N0ZXBTYWZlLFxuICBTVEVQX0RPS0tVLFxuICBTVEVQX01BTEFJX0ZPT1QsXG4gIFNURVBfT1dOX0NPTF9FTkQsXG4gIFNURVBfUEFaSFVUSEFMLFxuICBTVEVQX1ZFRURVLFxufSBmcm9tICcuL2JvYXJkJztcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUVtcHR5VGFsbHkoKTogVGFsbHkge1xuICByZXR1cm4geyAxOiAwLCAyOiAwLCAzOiAwLCA0OiAwLCA1OiAwLCA2OiAwLCAxMjogMCB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xvbmVUYWxseSh0OiBUYWxseSk6IFRhbGx5IHtcbiAgcmV0dXJuIHsgMTogdFsxXSwgMjogdFsyXSwgMzogdFszXSwgNDogdFs0XSwgNTogdFs1XSwgNjogdFs2XSwgMTI6IHRbMTJdIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b3RhbFRhbGx5Q291bnQodDogVGFsbHkpOiBudW1iZXIge1xuICBsZXQgcyA9IDA7XG4gIGZvciAoY29uc3QgdiBvZiBUSFJPV19WQUxVRVMpIHMgKz0gdFt2XTtcbiAgcmV0dXJuIHM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjbG9uZVBsYXllcnMocGxheWVyczogUGxheWVyU3RhdGVbXSk6IFBsYXllclN0YXRlW10ge1xuICByZXR1cm4gcGxheWVycy5tYXAoKHApID0+ICh7IC4uLnAgfSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xvbmVQaWVjZXMocGllY2VzOiBQaWVjZVtdKTogUGllY2VbXSB7XG4gIHJldHVybiBwaWVjZXMubWFwKChjKSA9PiAoeyAuLi5jIH0pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRha2VTbmFwc2hvdChzdGF0ZTogR2FtZVN0YXRlKTogVHVyblNuYXBzaG90IHtcbiAgcmV0dXJuIHtcbiAgICBwbGF5ZXJzOiBjbG9uZVBsYXllcnMoc3RhdGUucGxheWVycyksXG4gICAgcGllY2VzOiBjbG9uZVBpZWNlcyhzdGF0ZS5waWVjZXMpLFxuICAgIHRhbGx5OiBjbG9uZVRhbGx5KHN0YXRlLnRhbGx5KSxcbiAgICBwZW5kaW5nRXh0cmFSb3VuZHM6IHN0YXRlLnBlbmRpbmdFeHRyYVJvdW5kcyxcbiAgICBpbkV4dHJhVmV0dHVkaGFsUm91bmQ6IHN0YXRlLmluRXh0cmFWZXR0dWRoYWxSb3VuZCxcbiAgICB2ZXR0dWRoYWxNYWRlVGhpc1JvdW5kOiBzdGF0ZS52ZXR0dWRoYWxNYWRlVGhpc1JvdW5kLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXBwbHlTbmFwc2hvdChzdGF0ZTogR2FtZVN0YXRlLCBzbmFwOiBUdXJuU25hcHNob3QpOiB2b2lkIHtcbiAgc3RhdGUucGxheWVycyA9IGNsb25lUGxheWVycyhzbmFwLnBsYXllcnMpO1xuICBzdGF0ZS5waWVjZXMgPSBjbG9uZVBpZWNlcyhzbmFwLnBpZWNlcyk7XG4gIHN0YXRlLnRhbGx5ID0gY2xvbmVUYWxseShzbmFwLnRhbGx5KTtcbiAgc3RhdGUucGVuZGluZ0V4dHJhUm91bmRzID0gc25hcC5wZW5kaW5nRXh0cmFSb3VuZHM7XG4gIHN0YXRlLmluRXh0cmFWZXR0dWRoYWxSb3VuZCA9IHNuYXAuaW5FeHRyYVZldHR1ZGhhbFJvdW5kO1xuICBzdGF0ZS52ZXR0dWRoYWxNYWRlVGhpc1JvdW5kID0gc25hcC52ZXR0dWRoYWxNYWRlVGhpc1JvdW5kO1xuICBzdGF0ZS5zZWxlY3RlZFRocm93cyA9IFtdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlSW5pdGlhbEdhbWVTdGF0ZShzZXR1cHM6IFBsYXllclNldHVwW10pOiBHYW1lU3RhdGUge1xuICBjb25zdCBwbGF5ZXJzOiBQbGF5ZXJTdGF0ZVtdID0gc2V0dXBzLm1hcCgocywgaWR4KSA9PiAoe1xuICAgIGluZGV4OiBpZHgsXG4gICAgc2lkZTogcy5zaWRlLFxuICAgIG5hbWU6IHMubmFtZSxcbiAgICBnZW06IHMuZ2VtLFxuICAgIGlzQUk6IHMuaXNBSSxcbiAgICBoYXNPcGVuZWQ6IGZhbHNlLFxuICAgIGhhc0N1dDogZmFsc2UsXG4gICAgZmluaXNoZWRDb3VudDogMCxcbiAgfSkpO1xuXG4gIGNvbnN0IHBpZWNlczogUGllY2VbXSA9IFtdO1xuICBmb3IgKGxldCBwID0gMDsgcCA8IHBsYXllcnMubGVuZ3RoOyBwKyspIHtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IDY7IGMrKykge1xuICAgICAgcGllY2VzLnB1c2goe1xuICAgICAgICBpZDogYHAke3B9X2Mke2N9YCxcbiAgICAgICAgcGxheWVySW5kZXg6IHAsXG4gICAgICAgIHN0ZXA6IFNURVBfVkVFRFUsXG4gICAgICAgIGlzSm9kdTogZmFsc2UsXG4gICAgICAgIG1lcmdlZDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBwbGF5ZXJzLFxuICAgIHBpZWNlcyxcbiAgICBjdXJyZW50UGxheWVySW5kZXg6IDAsXG4gICAgcGhhc2U6ICdyb2xsaW5nJyxcbiAgICB0YWxseTogY3JlYXRlRW1wdHlUYWxseSgpLFxuICAgIHNlbGVjdGVkVGhyb3dzOiBbXSxcbiAgICBsYXN0Um9sbDogbnVsbCxcbiAgICBwZW5kaW5nRXh0cmFSb3VuZHM6IDAsXG4gICAgaW5FeHRyYVZldHR1ZGhhbFJvdW5kOiBmYWxzZSxcbiAgICB2ZXR0dWRoYWxNYWRlVGhpc1JvdW5kOiBmYWxzZSxcbiAgICB1bmRvU3RhY2s6IFtdLFxuICAgIHJlZG9TdGFjazogW10sXG4gICAgcHJlVmV0dHVkaGFsU25hcHNob3Q6IG51bGwsXG4gICAgd2lubmVySW5kZXg6IG51bGwsXG4gICAgc3RhdHVzTWVzc2FnZTogYCR7cGxheWVyc1swXS5uYW1lfSdzIHR1cm4gXHUyMDE0IHRhcCB0aGUgdHJheSB0byByb2xsIWAsXG4gICAgdHVybk51bWJlcjogMSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJvbGxEaGF5YWthdHRhaShybmc6ICgpID0+IG51bWJlciA9IE1hdGgucmFuZG9tKTogRGljZVJvbGxSZXN1bHQge1xuICBjb25zdCBkaWVBID0gTWF0aC5mbG9vcihybmcoKSAqIDQpIGFzIDAgfCAxIHwgMiB8IDM7XG4gIGNvbnN0IGRpZUIgPSBNYXRoLmZsb29yKHJuZygpICogNCkgYXMgMCB8IDEgfCAyIHwgMztcbiAgY29uc3QgcmF3ID0gZGllQSArIGRpZUI7XG4gIGNvbnN0IHZhbHVlID0gKHJhdyA9PT0gMCA/IDEyIDogcmF3KSBhcyBUaHJvd1ZhbHVlO1xuICBjb25zdCBleHRyYVRocm93ID0gdmFsdWUgPT09IDEgfHwgdmFsdWUgPT09IDUgfHwgdmFsdWUgPT09IDYgfHwgdmFsdWUgPT09IDEyO1xuICByZXR1cm4geyBkaWVBLCBkaWVCLCB2YWx1ZSwgZXh0cmFUaHJvdyB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0QWN0aXZlUGllY2VzKHBpZWNlczogUGllY2VbXSwgcGxheWVySW5kZXg6IG51bWJlcik6IFBpZWNlW10ge1xuICByZXR1cm4gcGllY2VzLmZpbHRlcigocCkgPT4gcC5wbGF5ZXJJbmRleCA9PT0gcGxheWVySW5kZXggJiYgIXAubWVyZ2VkKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhc0NvaW5zSW5WZWVkdShwaWVjZXM6IFBpZWNlW10sIHBsYXllckluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIHBpZWNlcy5zb21lKChwKSA9PiBwLnBsYXllckluZGV4ID09PSBwbGF5ZXJJbmRleCAmJiAhcC5tZXJnZWQgJiYgcC5zdGVwID09PSBTVEVQX1ZFRURVKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGFsbFNpeEluVmVlZHUocGllY2VzOiBQaWVjZVtdLCBwbGF5ZXJJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGNvbnN0IGFjdGl2ZSA9IGdldEFjdGl2ZVBpZWNlcyhwaWVjZXMsIHBsYXllckluZGV4KTtcbiAgcmV0dXJuIGFjdGl2ZS5sZW5ndGggPT09IDYgJiYgYWN0aXZlLmV2ZXJ5KChwKSA9PiBwLnN0ZXAgPT09IFNURVBfVkVFRFUpO1xufVxuXG4vKipcbiAqIENhbiB0aGUgcGxheWVyIHRyaWdnZXIgdGhlIHNwZWNpYWwgcnVsZTpcbiAqIFwiSWYgYWxsIHNpeCBjb2lucyBhcmUgaW4gdGhlIFZlZWR1IGFuZCB5b3UgdGhyb3cgYm90aCBhIERoYXlhbSAoMSkgYW5kIGEgNSBpbiB0aGUgc2FtZSB0dXJuLFxuICogeW91IG1heSBicmluZyBhbGwgc2l4IG91dCB0b2dldGhlci5cIlxuICovXG5leHBvcnQgZnVuY3Rpb24gY2FuQnJpbmdBbGxTaXhPdXQoc3RhdGU6IEdhbWVTdGF0ZSk6IGJvb2xlYW4ge1xuICBpZiAoc3RhdGUucGhhc2UgIT09ICdtb3ZpbmcnKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHBJZHggPSBzdGF0ZS5jdXJyZW50UGxheWVySW5kZXg7XG4gIGNvbnN0IHBsYXllciA9IHN0YXRlLnBsYXllcnNbcElkeF07XG4gIGlmICghcGxheWVyLmhhc09wZW5lZCkgcmV0dXJuIGZhbHNlO1xuICByZXR1cm4gYWxsU2l4SW5WZWVkdShzdGF0ZS5waWVjZXMsIHBJZHgpICYmIHN0YXRlLnRhbGx5WzFdID49IDEgJiYgc3RhdGUudGFsbHlbNV0gPj0gMTtcbn1cblxuLyoqXG4gKiBGaW5kcyBhbGwgcGFpcnMgb2Ygc2luZ2xlIGNvaW5zIGJlbG9uZ2luZyB0byB0aGUgY3VycmVudCBwbGF5ZXIgb24gdGhlIHNhbWUgc3F1YXJlXG4gKiBvZiB0aGVpciBvd24gc3RhcnRpbmcgY29sdW1uIChzdGVwcyAwLi40KSB0aGF0IGNhbiBqb2luIGludG8gYSBKb2R1LlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0Sm9kdU9wdGlvbnMoc3RhdGU6IEdhbWVTdGF0ZSk6IEpvZHVPcHRpb25bXSB7XG4gIGlmIChzdGF0ZS5waGFzZSAhPT0gJ21vdmluZycpIHJldHVybiBbXTtcbiAgY29uc3QgcElkeCA9IHN0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleDtcbiAgY29uc3Qgc2luZ2xlc0J5U3RlcCA9IG5ldyBNYXA8bnVtYmVyLCBQaWVjZVtdPigpO1xuICBmb3IgKGNvbnN0IHBjIG9mIHN0YXRlLnBpZWNlcykge1xuICAgIGlmIChwYy5wbGF5ZXJJbmRleCA9PT0gcElkeCAmJiAhcGMubWVyZ2VkICYmICFwYy5pc0pvZHUgJiYgcGMuc3RlcCA+PSAwICYmIHBjLnN0ZXAgPD0gU1RFUF9PV05fQ09MX0VORCkge1xuICAgICAgY29uc3QgbGlzdCA9IHNpbmdsZXNCeVN0ZXAuZ2V0KHBjLnN0ZXApID8/IFtdO1xuICAgICAgbGlzdC5wdXNoKHBjKTtcbiAgICAgIHNpbmdsZXNCeVN0ZXAuc2V0KHBjLnN0ZXAsIGxpc3QpO1xuICAgIH1cbiAgfVxuICBjb25zdCBvcHRpb25zOiBKb2R1T3B0aW9uW10gPSBbXTtcbiAgZm9yIChjb25zdCBbc3RlcCwgbGlzdF0gb2Ygc2luZ2xlc0J5U3RlcC5lbnRyaWVzKCkpIHtcbiAgICBpZiAobGlzdC5sZW5ndGggPj0gMikge1xuICAgICAgb3B0aW9ucy5wdXNoKHsgcGllY2VJZEE6IGxpc3RbMF0uaWQsIHBpZWNlSWRCOiBsaXN0WzFdLmlkLCBzdGVwIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gb3B0aW9ucztcbn1cblxuLyoqXG4gKiBFdmFsdWF0ZXMgd2hhdCB3b3VsZCBoYXBwZW4gaWYgYHBpZWNlYCBsYW5kcyBvbiBgdG9TdGVwYCAoZm9yIGN1dHRpbmcgLyBzaGVsdGVyIHJ1bGVzKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlTGFuZGluZ0N1dHMoXG4gIHBsYXllcnM6IFBsYXllclN0YXRlW10sXG4gIHBpZWNlczogUGllY2VbXSxcbiAgbW92aW5nUGllY2U6IFBpZWNlLFxuICB0b1N0ZXA6IG51bWJlclxuKTogeyBjdXRQaWVjZXM6IFBpZWNlW107IGRpc3RpbmN0T3Bwb25lbnRzQ3V0OiBudW1iZXIgfSB7XG4gIGlmIChpc1N0ZXBTYWZlKHRvU3RlcCkpIHtcbiAgICByZXR1cm4geyBjdXRQaWVjZXM6IFtdLCBkaXN0aW5jdE9wcG9uZW50c0N1dDogMCB9O1xuICB9XG5cbiAgY29uc3QgbW92ZXIgPSBwbGF5ZXJzW21vdmluZ1BpZWNlLnBsYXllckluZGV4XTtcbiAgY29uc3QgdGFyZ2V0S2V5ID0gZ2V0U3F1YXJlS2V5KG1vdmVyLnNpZGUsIHRvU3RlcCk7XG5cbiAgY29uc3Qgb2NjdXBhbnRzID0gcGllY2VzLmZpbHRlcigocGMpID0+IHtcbiAgICBpZiAocGMubWVyZ2VkIHx8IHBjLmlkID09PSBtb3ZpbmdQaWVjZS5pZCkgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChwYy5zdGVwID09PSBTVEVQX1ZFRURVIHx8IHBjLnN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3Qgb3duZXIgPSBwbGF5ZXJzW3BjLnBsYXllckluZGV4XTtcbiAgICByZXR1cm4gZ2V0U3F1YXJlS2V5KG93bmVyLnNpZGUsIHBjLnN0ZXApID09PSB0YXJnZXRLZXk7XG4gIH0pO1xuXG4gIGNvbnN0IGVuZW15T2NjdXBhbnRzID0gb2NjdXBhbnRzLmZpbHRlcigocGMpID0+IHBjLnBsYXllckluZGV4ICE9PSBtb3ZpbmdQaWVjZS5wbGF5ZXJJbmRleCk7XG4gIGlmIChlbmVteU9jY3VwYW50cy5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4geyBjdXRQaWVjZXM6IFtdLCBkaXN0aW5jdE9wcG9uZW50c0N1dDogMCB9O1xuICB9XG5cbiAgLy8gRG9ra3U6IHNoYXJlZCBzcG90IHdpdGggTk8gc2hlbHRlciFcbiAgaWYgKHRvU3RlcCA9PT0gU1RFUF9ET0tLVSkge1xuICAgIGNvbnN0IGN1dFBpZWNlcyA9IG1vdmluZ1BpZWNlLmlzSm9kdVxuICAgICAgPyBlbmVteU9jY3VwYW50c1xuICAgICAgOiBlbmVteU9jY3VwYW50cy5maWx0ZXIoKHBjKSA9PiAhcGMuaXNKb2R1KTtcbiAgICBjb25zdCBvcHBzID0gbmV3IFNldChjdXRQaWVjZXMubWFwKChwYykgPT4gcGMucGxheWVySW5kZXgpKTtcbiAgICByZXR1cm4geyBjdXRQaWVjZXMsIGRpc3RpbmN0T3Bwb25lbnRzQ3V0OiBvcHBzLnNpemUgfTtcbiAgfVxuXG4gIC8vIFBsYWluIHNxdWFyZSBvbiBtYWluIHRyYWNrICgwLi41MSwgbm9uLVgpOlxuICBpZiAobW92aW5nUGllY2UuaXNKb2R1KSB7XG4gICAgLy8gQW5vdGhlciBwbGF5ZXIncyBKb2R1IGxhbmRpbmcgdGhlcmUgY3V0cyBldmVyeW9uZSBvbiB0aGUgc3F1YXJlLCBKb2R1IGluY2x1ZGVkIVxuICAgIGNvbnN0IG9wcHMgPSBuZXcgU2V0KGVuZW15T2NjdXBhbnRzLm1hcCgocGMpID0+IHBjLnBsYXllckluZGV4KSk7XG4gICAgcmV0dXJuIHsgY3V0UGllY2VzOiBlbmVteU9jY3VwYW50cywgZGlzdGluY3RPcHBvbmVudHNDdXQ6IG9wcHMuc2l6ZSB9O1xuICB9XG5cbiAgLy8gU2luZ2xlIGNvaW4gbGFuZGluZyBvbiBwbGFpbiBzcXVhcmU6XG4gIGNvbnN0IGhhc0VuZW15Sm9kdSA9IGVuZW15T2NjdXBhbnRzLnNvbWUoKHBjKSA9PiBwYy5pc0pvZHUpO1xuICBjb25zdCBoYXNPd25Kb2R1ID0gb2NjdXBhbnRzLnNvbWUoKHBjKSA9PiBwYy5wbGF5ZXJJbmRleCA9PT0gbW92aW5nUGllY2UucGxheWVySW5kZXggJiYgcGMuaXNKb2R1KTtcblxuICBpZiAoaGFzT3duSm9kdSkge1xuICAgIC8vIFRoZSBKb2R1IG93bmVyJ3Mgb3duIGNvaW4gbGFuZGluZyB0aGVyZSBjdXRzIGV2ZXJ5IGNvaW4gc2hlbHRlcmluZyB1bmRlciBpdCFcbiAgICBjb25zdCBjdXRQaWVjZXMgPSBlbmVteU9jY3VwYW50cy5maWx0ZXIoKHBjKSA9PiAhcGMuaXNKb2R1KTtcbiAgICBjb25zdCBvcHBzID0gbmV3IFNldChjdXRQaWVjZXMubWFwKChwYykgPT4gcGMucGxheWVySW5kZXgpKTtcbiAgICByZXR1cm4geyBjdXRQaWVjZXMsIGRpc3RpbmN0T3Bwb25lbnRzQ3V0OiBvcHBzLnNpemUgfTtcbiAgfVxuXG4gIGlmIChoYXNFbmVteUpvZHUpIHtcbiAgICAvLyBBIHNpbmdsZSBjb2luIGNhbm5vdCBjdXQgYSBKb2R1OyBpdCByZXN0cyBiZXNpZGUgaXQgKHNoZWx0ZXJlZCBmcm9tIG90aGVyIHNpbmdsZSBjb2lucykuXG4gICAgcmV0dXJuIHsgY3V0UGllY2VzOiBbXSwgZGlzdGluY3RPcHBvbmVudHNDdXQ6IDAgfTtcbiAgfVxuXG4gIC8vIE5vcm1hbCBwbGFpbiBzcXVhcmU6IGN1dCBhbGwgb3Bwb25lbnQgc2luZ2xlIGNvaW5zIVxuICBjb25zdCBvcHBzID0gbmV3IFNldChlbmVteU9jY3VwYW50cy5tYXAoKHBjKSA9PiBwYy5wbGF5ZXJJbmRleCkpO1xuICByZXR1cm4geyBjdXRQaWVjZXM6IGVuZW15T2NjdXBhbnRzLCBkaXN0aW5jdE9wcG9uZW50c0N1dDogb3Bwcy5zaXplIH07XG59XG5cbi8qKlxuICogQ2hlY2tzIGlmIGBwaWVjZWAgY2FuIGxlZ2FsbHkgbW92ZSB1c2luZyB0aGUgZXhhY3QgbXVsdGlzZXQgYHRocm93c1VzZWRgXG4gKiBnaXZlbiB0aGUgY3VycmVudCBwbGF5ZXJzICYgcGllY2VzIHN0YXRlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVNb3ZlRm9yUGllY2UoXG4gIHBsYXllcnM6IFBsYXllclN0YXRlW10sXG4gIHBpZWNlczogUGllY2VbXSxcbiAgcGllY2U6IFBpZWNlLFxuICB0aHJvd3NVc2VkOiBUaHJvd1ZhbHVlW11cbik6IE1vdmVPcHRpb24gfCBudWxsIHtcbiAgaWYgKHRocm93c1VzZWQubGVuZ3RoID09PSAwIHx8IHBpZWNlLm1lcmdlZCB8fCBwaWVjZS5zdGVwID09PSBTVEVQX1BBWkhVVEhBTCkge1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgY29uc3QgcGxheWVyID0gcGxheWVyc1twaWVjZS5wbGF5ZXJJbmRleF07XG4gIGlmICghcGxheWVyLmhhc09wZW5lZCkgcmV0dXJuIG51bGw7XG5cbiAgY29uc3QgYW55SW5WZWVkdSA9IGhhc0NvaW5zSW5WZWVkdShwaWVjZXMsIHBpZWNlLnBsYXllckluZGV4KTtcbiAgY29uc3QgY29udGFpbnNEaGF5YW0gPSB0aHJvd3NVc2VkLmluY2x1ZGVzKDEpO1xuXG4gIC8vIFJ1bGU6IFwiV2hpbGUgYW55IGNvaW4gaXMgc3RpbGwgaW4gdGhlIFZlZWR1LCBhIERoYXlhbSAoMSkgY2FuIE9OTFkgYmUgdXNlZCB0byBicmluZyBhIGNvaW4gb3V0LlwiXG4gIGlmIChhbnlJblZlZWR1ICYmIGNvbnRhaW5zRGhheWFtICYmIHBpZWNlLnN0ZXAgIT09IFNURVBfVkVFRFUpIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIC8vIENhc2UgMTogQnJpbmdpbmcgYSBzaW5nbGUgY29pbiBvdXQgb2YgVmVlZHUgKFRob3lhcmRodSlcbiAgaWYgKHBpZWNlLnN0ZXAgPT09IFNURVBfVkVFRFUpIHtcbiAgICBpZiAocGllY2UuaXNKb2R1KSByZXR1cm4gbnVsbDtcbiAgICBpZiAodGhyb3dzVXNlZC5sZW5ndGggIT09IDEpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHYgPSB0aHJvd3NVc2VkWzBdO1xuICAgIGlmICh2ICE9PSAxICYmIHYgIT09IDUpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHRvU3RlcCA9IDA7XG4gICAgY29uc3QgeyBjdXRQaWVjZXMsIGRpc3RpbmN0T3Bwb25lbnRzQ3V0IH0gPSBldmFsdWF0ZUxhbmRpbmdDdXRzKHBsYXllcnMsIHBpZWNlcywgcGllY2UsIHRvU3RlcCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHBpZWNlSWQ6IHBpZWNlLmlkLFxuICAgICAgdGhyb3dzVXNlZDogWy4uLnRocm93c1VzZWRdLFxuICAgICAgZnJvbVN0ZXA6IFNURVBfVkVFRFUsXG4gICAgICB0b1N0ZXAsXG4gICAgICB3aWxsQ3V0OiBjdXRQaWVjZXMubGVuZ3RoID4gMCxcbiAgICAgIGN1dE9wcG9uZW50c0NvdW50OiBkaXN0aW5jdE9wcG9uZW50c0N1dCxcbiAgICAgIGlzRmluaXNoOiBmYWxzZSxcbiAgICB9O1xuICB9XG5cbiAgLy8gQ2FzZSAyOiBNb3ZpbmcgYSBKb2R1IChzdW0gb2YgdGhyb3dzIG11c3QgYmUgZXZlbiwgbW92ZXMgYnkgc3VtIC8gMilcbiAgaWYgKHBpZWNlLmlzSm9kdSkge1xuICAgIGNvbnN0IHN1bSA9IHRocm93c1VzZWQucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gICAgaWYgKHN1bSAlIDIgIT09IDApIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGRlbHRhID0gc3VtIC8gMjtcbiAgICBjb25zdCB0b1N0ZXAgPSBwaWVjZS5zdGVwICsgZGVsdGE7XG5cbiAgICAvLyBDYW5ub3QgY2xpbWIgTWFsYWkgdW50aWwgYXQgbGVhc3Qgb25lIGN1dFxuICAgIGlmICghcGxheWVyLmhhc0N1dCAmJiB0b1N0ZXAgPiBTVEVQX01BTEFJX0ZPT1QpIHJldHVybiBudWxsO1xuICAgIC8vIEV4YWN0IGNvdW50IHJlcXVpcmVkIGZvciBQYXpodXRoYWxcbiAgICBpZiAodG9TdGVwID4gU1RFUF9QQVpIVVRIQUwpIHJldHVybiBudWxsO1xuXG4gICAgLy8gRnJvbSBEb2trdSwgSm9kdSBuZWVkcyBhIDIgb3IgdHdvIERoYXlhbXMgKHN1bSA9PT0gMiwgZGVsdGEgPT09IDEpIFx1MjAxNCBhdXRvbWF0aWNhbGx5IHNhdGlzZmllZCBieSB0b1N0ZXAgPT09IDU3IVxuICAgIGNvbnN0IHsgY3V0UGllY2VzLCBkaXN0aW5jdE9wcG9uZW50c0N1dCB9ID0gZXZhbHVhdGVMYW5kaW5nQ3V0cyhwbGF5ZXJzLCBwaWVjZXMsIHBpZWNlLCB0b1N0ZXApO1xuICAgIHJldHVybiB7XG4gICAgICBwaWVjZUlkOiBwaWVjZS5pZCxcbiAgICAgIHRocm93c1VzZWQ6IFsuLi50aHJvd3NVc2VkXSxcbiAgICAgIGZyb21TdGVwOiBwaWVjZS5zdGVwLFxuICAgICAgdG9TdGVwLFxuICAgICAgd2lsbEN1dDogY3V0UGllY2VzLmxlbmd0aCA+IDAsXG4gICAgICBjdXRPcHBvbmVudHNDb3VudDogZGlzdGluY3RPcHBvbmVudHNDdXQsXG4gICAgICBpc0ZpbmlzaDogdG9TdGVwID09PSBTVEVQX1BBWkhVVEhBTCxcbiAgICB9O1xuICB9XG5cbiAgLy8gQ2FzZSAzOiBNb3ZpbmcgYSBzaW5nbGUgY29pbiBvbiB0aGUgYm9hcmQgKG11c3QgdXNlIGV4YWN0bHkgMSB0aHJvdylcbiAgaWYgKHRocm93c1VzZWQubGVuZ3RoICE9PSAxKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgZGVsdGEgPSB0aHJvd3NVc2VkWzBdO1xuICBjb25zdCB0b1N0ZXAgPSBwaWVjZS5zdGVwICsgZGVsdGE7XG5cbiAgLy8gQ2Fubm90IGNsaW1iIE1hbGFpIHVudGlsIGF0IGxlYXN0IG9uZSBjdXRcbiAgaWYgKCFwbGF5ZXIuaGFzQ3V0ICYmIHRvU3RlcCA+IFNURVBfTUFMQUlfRk9PVCkgcmV0dXJuIG51bGw7XG4gIC8vIEV4YWN0IGNvdW50IHJlcXVpcmVkIChmcm9tIERva2t1IDU2LCBvbmx5IERoYXlhbT0xIHJlYWNoZXMgNTcpXG4gIGlmICh0b1N0ZXAgPiBTVEVQX1BBWkhVVEhBTCkgcmV0dXJuIG51bGw7XG5cbiAgY29uc3QgeyBjdXRQaWVjZXMsIGRpc3RpbmN0T3Bwb25lbnRzQ3V0IH0gPSBldmFsdWF0ZUxhbmRpbmdDdXRzKHBsYXllcnMsIHBpZWNlcywgcGllY2UsIHRvU3RlcCk7XG4gIHJldHVybiB7XG4gICAgcGllY2VJZDogcGllY2UuaWQsXG4gICAgdGhyb3dzVXNlZDogWy4uLnRocm93c1VzZWRdLFxuICAgIGZyb21TdGVwOiBwaWVjZS5zdGVwLFxuICAgIHRvU3RlcCxcbiAgICB3aWxsQ3V0OiBjdXRQaWVjZXMubGVuZ3RoID4gMCxcbiAgICBjdXRPcHBvbmVudHNDb3VudDogZGlzdGluY3RPcHBvbmVudHNDdXQsXG4gICAgaXNGaW5pc2g6IHRvU3RlcCA9PT0gU1RFUF9QQVpIVVRIQUwsXG4gIH07XG59XG5cbi8qKlxuICogUmV0dXJucyBhbGwgdmFsaWQgTW92ZU9wdGlvbnMgZm9yIHRoZSBjdXJyZW50bHkgc2VsZWN0ZWQgdGhyb3dzIGluIGBzdGF0ZS5zZWxlY3RlZFRocm93c2AuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRWYWxpZE1vdmVzRm9yU2VsZWN0aW9uKHN0YXRlOiBHYW1lU3RhdGUpOiBNb3ZlT3B0aW9uW10ge1xuICBpZiAoc3RhdGUucGhhc2UgIT09ICdtb3ZpbmcnIHx8IHN0YXRlLnNlbGVjdGVkVGhyb3dzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIFtdO1xuICBjb25zdCBwSWR4ID0gc3RhdGUuY3VycmVudFBsYXllckluZGV4O1xuICBjb25zdCByZXN1bHRzOiBNb3ZlT3B0aW9uW10gPSBbXTtcbiAgZm9yIChjb25zdCBwYyBvZiBzdGF0ZS5waWVjZXMpIHtcbiAgICBpZiAocGMucGxheWVySW5kZXggIT09IHBJZHggfHwgcGMubWVyZ2VkIHx8IHBjLnN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSBjb250aW51ZTtcbiAgICBjb25zdCBvcHQgPSBldmFsdWF0ZU1vdmVGb3JQaWVjZShzdGF0ZS5wbGF5ZXJzLCBzdGF0ZS5waWVjZXMsIHBjLCBzdGF0ZS5zZWxlY3RlZFRocm93cyk7XG4gICAgaWYgKG9wdCkgcmVzdWx0cy5wdXNoKG9wdCk7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdHM7XG59XG5cbi8qKlxuICogQXBwbGllcyBhIHNpbmdsZSBNb3ZlT3B0aW9uIGluLXBsYWNlIHRvIChwbGF5ZXJzLCBwaWVjZXMsIHRhbGx5KSBhbmQgcmV0dXJuc1xuICogdGhlIG51bWJlciBvZiBkaXN0aW5jdCBvcHBvbmVudHMgY3V0LlxuICovXG5mdW5jdGlvbiBhcHBseU1vdmVSYXcoXG4gIHBsYXllcnM6IFBsYXllclN0YXRlW10sXG4gIHBpZWNlczogUGllY2VbXSxcbiAgdGFsbHk6IFRhbGx5LFxuICBtb3ZlOiBNb3ZlT3B0aW9uXG4pOiB7IGN1dFBpZWNlc0lkczogc3RyaW5nW107IGRpc3RpbmN0T3Bwb25lbnRzQ3V0OiBudW1iZXIgfSB7XG4gIGNvbnN0IHBpZWNlID0gcGllY2VzLmZpbmQoKHApID0+IHAuaWQgPT09IG1vdmUucGllY2VJZCkhO1xuICBjb25zdCBwbGF5ZXIgPSBwbGF5ZXJzW3BpZWNlLnBsYXllckluZGV4XTtcblxuICAvLyBEZWR1Y3QgdGhyb3dzXG4gIGZvciAoY29uc3QgdiBvZiBtb3ZlLnRocm93c1VzZWQpIHtcbiAgICB0YWxseVt2XSAtPSAxO1xuICB9XG5cbiAgLy8gTW92ZSBwaWVjZVxuICBwaWVjZS5zdGVwID0gbW92ZS50b1N0ZXA7XG5cbiAgLy8gRmluaXNoIChQYXpodXRoYWwpXG4gIGlmIChtb3ZlLnRvU3RlcCA9PT0gU1RFUF9QQVpIVVRIQUwpIHtcbiAgICBwbGF5ZXIuZmluaXNoZWRDb3VudCArPSBwaWVjZS5pc0pvZHUgPyAyIDogMTtcbiAgICByZXR1cm4geyBjdXRQaWVjZXNJZHM6IFtdLCBkaXN0aW5jdE9wcG9uZW50c0N1dDogMCB9O1xuICB9XG5cbiAgLy8gRXZhbHVhdGUgYW5kIGFwcGx5IFZldHR1ZGhhbCBjdXRzXG4gIGNvbnN0IHsgY3V0UGllY2VzLCBkaXN0aW5jdE9wcG9uZW50c0N1dCB9ID0gZXZhbHVhdGVMYW5kaW5nQ3V0cyhwbGF5ZXJzLCBwaWVjZXMsIHBpZWNlLCBtb3ZlLnRvU3RlcCk7XG4gIGNvbnN0IGN1dFBpZWNlc0lkczogc3RyaW5nW10gPSBbXTtcbiAgaWYgKGN1dFBpZWNlcy5sZW5ndGggPiAwKSB7XG4gICAgcGxheWVyLmhhc0N1dCA9IHRydWU7XG4gICAgZm9yIChjb25zdCB2aWN0aW0gb2YgY3V0UGllY2VzKSB7XG4gICAgICBjdXRQaWVjZXNJZHMucHVzaCh2aWN0aW0uaWQpO1xuICAgICAgaWYgKHZpY3RpbS5pc0pvZHUpIHtcbiAgICAgICAgLy8gU3BsaXQgY3V0IEpvZHUgYmFjayBpbnRvIDIgc2luZ2xlIGNvaW5zIGluIGl0cyBWZWVkdSFcbiAgICAgICAgdmljdGltLmlzSm9kdSA9IGZhbHNlO1xuICAgICAgICB2aWN0aW0uc3RlcCA9IFNURVBfVkVFRFU7XG4gICAgICAgIGNvbnN0IHBhcnRuZXIgPSBwaWVjZXMuZmluZChcbiAgICAgICAgICAocCkgPT4gcC5wbGF5ZXJJbmRleCA9PT0gdmljdGltLnBsYXllckluZGV4ICYmIHAubWVyZ2VkXG4gICAgICAgICk7XG4gICAgICAgIGlmIChwYXJ0bmVyKSB7XG4gICAgICAgICAgcGFydG5lci5tZXJnZWQgPSBmYWxzZTtcbiAgICAgICAgICBwYXJ0bmVyLmlzSm9kdSA9IGZhbHNlO1xuICAgICAgICAgIHBhcnRuZXIuc3RlcCA9IFNURVBfVkVFRFU7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHZpY3RpbS5zdGVwID0gU1RFUF9WRUVEVTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4geyBjdXRQaWVjZXNJZHMsIGRpc3RpbmN0T3Bwb25lbnRzQ3V0IH07XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGNhbmRpZGF0ZSB0aHJvdyBzdWJzZXRzIGZvciBhIEpvZHUgKGV2ZW4tc3VtIGNvbWJpbmF0aW9ucyBvZiByZW1haW5pbmcgdGFsbHksXG4gKiBjYXBwZWQgdG8gcHJhY3RpY2FsIHNpemVzIHVwIHRvIDQgdGhyb3dzIHRvIGtlZXAgc2VhcmNoIGluc3RhbnQpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0RXZlblRocm93U3Vic2V0cyh0YWxseTogVGFsbHkpOiBUaHJvd1ZhbHVlW11bXSB7XG4gIGNvbnN0IGF2YWlsYWJsZTogVGhyb3dWYWx1ZVtdID0gW107XG4gIGZvciAoY29uc3QgdiBvZiBUSFJPV19WQUxVRVMpIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IE1hdGgubWluKHRhbGx5W3ZdLCAzKTsgaSsrKSB7XG4gICAgICBhdmFpbGFibGUucHVzaCh2KTtcbiAgICB9XG4gIH1cbiAgY29uc3QgcmVzdWx0czogVGhyb3dWYWx1ZVtdW10gPSBbXTtcbiAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuXG4gIGZ1bmN0aW9uIGRmcyhzdGFydDogbnVtYmVyLCBjdXJyOiBUaHJvd1ZhbHVlW10sIHN1bTogbnVtYmVyKSB7XG4gICAgaWYgKGN1cnIubGVuZ3RoID4gMCAmJiBzdW0gJSAyID09PSAwKSB7XG4gICAgICBjb25zdCBrZXkgPSBjdXJyLmpvaW4oJywnKTtcbiAgICAgIGlmICghc2Vlbi5oYXMoa2V5KSkge1xuICAgICAgICBzZWVuLmFkZChrZXkpO1xuICAgICAgICByZXN1bHRzLnB1c2goWy4uLmN1cnJdKTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGN1cnIubGVuZ3RoID49IDQpIHJldHVybjtcbiAgICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCBhdmFpbGFibGUubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChpID4gc3RhcnQgJiYgYXZhaWxhYmxlW2ldID09PSBhdmFpbGFibGVbaSAtIDFdKSBjb250aW51ZTtcbiAgICAgIGN1cnIucHVzaChhdmFpbGFibGVbaV0pO1xuICAgICAgZGZzKGkgKyAxLCBjdXJyLCBzdW0gKyBhdmFpbGFibGVbaV0pO1xuICAgICAgY3Vyci5wb3AoKTtcbiAgICB9XG4gIH1cbiAgZGZzKDAsIFtdLCAwKTtcbiAgcmV0dXJuIHJlc3VsdHM7XG59XG5cbi8qKlxuICogRXhhY3QgYmFja3RyYWNraW5nIGNoZWNrOiBDYW4gQUxMIHJlbWFpbmluZyB0aHJvd3MgaW4gYHRhbGx5YCBiZSB1c2VkIGluIFNPTUUgdmFsaWQgb3JkZXI/XG4gKiAoSW5jbHVkaW5nIG9wdGlvbmFsbHkgYnJpbmdpbmcgYWxsIDYgb3V0IGlmIDErNSwgb3IgZm9ybWluZyBhIEpvZHUgYWxvbmcgdGhlIHdheS4pXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjYW5Vc2VBbGxUaHJvd3MoXG4gIHBsYXllcnM6IFBsYXllclN0YXRlW10sXG4gIHBpZWNlczogUGllY2VbXSxcbiAgcGxheWVySW5kZXg6IG51bWJlcixcbiAgdGFsbHk6IFRhbGx5LFxuICBub2RlQnVkZ2V0ID0geyByZW1haW5pbmc6IDYwMCB9XG4pOiBib29sZWFuIHtcbiAgY29uc3QgcmVtYWluaW5nQ291bnQgPSB0b3RhbFRhbGx5Q291bnQodGFsbHkpO1xuICBpZiAocmVtYWluaW5nQ291bnQgPT09IDApIHJldHVybiB0cnVlO1xuICBpZiAobm9kZUJ1ZGdldC5yZW1haW5pbmcgPD0gMCkgcmV0dXJuIHRydWU7IC8vIG9wdGltaXN0aWMgZmFsbGJhY2sgdW5kZXIgZXh0cmVtZSB0YWxsaWVzXG4gIG5vZGVCdWRnZXQucmVtYWluaW5nIC09IDE7XG5cbiAgY29uc3QgcGxheWVyID0gcGxheWVyc1twbGF5ZXJJbmRleF07XG4gIGlmICghcGxheWVyLmhhc09wZW5lZCkgcmV0dXJuIGZhbHNlO1xuXG4gIC8vIFNwZWNpYWwgcnVsZSBjaGVjazogQWxsIDYgaW4gVmVlZHUgKyAxICYgNVxuICBpZiAoYWxsU2l4SW5WZWVkdShwaWVjZXMsIHBsYXllckluZGV4KSAmJiB0YWxseVsxXSA+PSAxICYmIHRhbGx5WzVdID49IDEpIHtcbiAgICBjb25zdCBuZXh0UGxheWVycyA9IGNsb25lUGxheWVycyhwbGF5ZXJzKTtcbiAgICBjb25zdCBuZXh0UGllY2VzID0gY2xvbmVQaWVjZXMocGllY2VzKTtcbiAgICBjb25zdCBuZXh0VGFsbHkgPSBjbG9uZVRhbGx5KHRhbGx5KTtcbiAgICBuZXh0VGFsbHlbMV0gLT0gMTtcbiAgICBuZXh0VGFsbHlbNV0gLT0gMTtcbiAgICBmb3IgKGNvbnN0IHBjIG9mIG5leHRQaWVjZXMpIHtcbiAgICAgIGlmIChwYy5wbGF5ZXJJbmRleCA9PT0gcGxheWVySW5kZXggJiYgIXBjLm1lcmdlZCkgcGMuc3RlcCA9IDA7XG4gICAgfVxuICAgIGlmIChjYW5Vc2VBbGxUaHJvd3MobmV4dFBsYXllcnMsIG5leHRQaWVjZXMsIHBsYXllckluZGV4LCBuZXh0VGFsbHksIG5vZGVCdWRnZXQpKSB7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gIH1cblxuICAvLyBEZWR1cGxpY2F0ZSBpZGVudGljYWwtc3RhdGUgcGllY2VzIHRvIGtlZXAgYnJhbmNoaW5nIHRpbnlcbiAgY29uc3QgYWN0aXZlID0gZ2V0QWN0aXZlUGllY2VzKHBpZWNlcywgcGxheWVySW5kZXgpLmZpbHRlcigocCkgPT4gcC5zdGVwICE9PSBTVEVQX1BBWkhVVEhBTCk7XG4gIGNvbnN0IHNlZW5QaWVjZVN0YXRlID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHVuaXF1ZVBpZWNlczogUGllY2VbXSA9IFtdO1xuICBmb3IgKGNvbnN0IHBjIG9mIGFjdGl2ZSkge1xuICAgIGNvbnN0IGsgPSBgJHtwYy5zdGVwfV8ke3BjLmlzSm9kdSA/ICdKJyA6ICdTJ31gO1xuICAgIGlmICghc2VlblBpZWNlU3RhdGUuaGFzKGspKSB7XG4gICAgICBzZWVuUGllY2VTdGF0ZS5hZGQoayk7XG4gICAgICB1bmlxdWVQaWVjZXMucHVzaChwYyk7XG4gICAgfVxuICB9XG5cbiAgLy8gVHJ5IHNpbmdsZS10aHJvdyBtb3Zlc1xuICBmb3IgKGNvbnN0IHYgb2YgVEhST1dfVkFMVUVTKSB7XG4gICAgaWYgKHRhbGx5W3ZdIDw9IDApIGNvbnRpbnVlO1xuICAgIGZvciAoY29uc3QgcGMgb2YgdW5pcXVlUGllY2VzKSB7XG4gICAgICBjb25zdCBvcHQgPSBldmFsdWF0ZU1vdmVGb3JQaWVjZShwbGF5ZXJzLCBwaWVjZXMsIHBjLCBbdl0pO1xuICAgICAgaWYgKCFvcHQpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgbmV4dFBsYXllcnMgPSBjbG9uZVBsYXllcnMocGxheWVycyk7XG4gICAgICBjb25zdCBuZXh0UGllY2VzID0gY2xvbmVQaWVjZXMocGllY2VzKTtcbiAgICAgIGNvbnN0IG5leHRUYWxseSA9IGNsb25lVGFsbHkodGFsbHkpO1xuICAgICAgYXBwbHlNb3ZlUmF3KG5leHRQbGF5ZXJzLCBuZXh0UGllY2VzLCBuZXh0VGFsbHksIG9wdCk7XG4gICAgICBpZiAoY2FuVXNlQWxsVGhyb3dzKG5leHRQbGF5ZXJzLCBuZXh0UGllY2VzLCBwbGF5ZXJJbmRleCwgbmV4dFRhbGx5LCBub2RlQnVkZ2V0KSkge1xuICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBUcnkgbXVsdGktdGhyb3cgSm9kdSBtb3ZlcyBpZiBwbGF5ZXIgaGFzIGFueSBKb2R1XG4gIGNvbnN0IGpvZHVzID0gdW5pcXVlUGllY2VzLmZpbHRlcigocCkgPT4gcC5pc0pvZHUpO1xuICBpZiAoam9kdXMubGVuZ3RoID4gMCkge1xuICAgIGNvbnN0IHN1YnNldHMgPSBnZXRFdmVuVGhyb3dTdWJzZXRzKHRhbGx5KS5maWx0ZXIoKHMpID0+IHMubGVuZ3RoID49IDIpO1xuICAgIGZvciAoY29uc3Qgc3ViIG9mIHN1YnNldHMpIHtcbiAgICAgIGZvciAoY29uc3QgcGMgb2Ygam9kdXMpIHtcbiAgICAgICAgY29uc3Qgb3B0ID0gZXZhbHVhdGVNb3ZlRm9yUGllY2UocGxheWVycywgcGllY2VzLCBwYywgc3ViKTtcbiAgICAgICAgaWYgKCFvcHQpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBuZXh0UGxheWVycyA9IGNsb25lUGxheWVycyhwbGF5ZXJzKTtcbiAgICAgICAgY29uc3QgbmV4dFBpZWNlcyA9IGNsb25lUGllY2VzKHBpZWNlcyk7XG4gICAgICAgIGNvbnN0IG5leHRUYWxseSA9IGNsb25lVGFsbHkodGFsbHkpO1xuICAgICAgICBhcHBseU1vdmVSYXcobmV4dFBsYXllcnMsIG5leHRQaWVjZXMsIG5leHRUYWxseSwgb3B0KTtcbiAgICAgICAgaWYgKGNhblVzZUFsbFRocm93cyhuZXh0UGxheWVycywgbmV4dFBpZWNlcywgcGxheWVySW5kZXgsIG5leHRUYWxseSwgbm9kZUJ1ZGdldCkpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiBmYWxzZTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBBY3Rpb25GZWVkYmFjayB7XG4gIGV2ZW50OiAncm9sbCcgfCAnbW92ZScgfCAndmV0dHVkaGFsJyB8ICdqb2R1JyB8ICdwYXpodXRoYWwnIHwgJ2FsbF9zaXgnIHwgJ2NhbmNlbGxlZCcgfCAndmljdG9yeScgfCAnbmV4dF90dXJuJyB8ICd1bmRvJyB8ICdyZWRvJyB8ICdub25lJztcbiAgbWVzc2FnZTogc3RyaW5nO1xuICBtb3ZlZFBpZWNlSWQ/OiBzdHJpbmc7XG4gIGZyb21TdGVwPzogbnVtYmVyO1xuICB0b1N0ZXA/OiBudW1iZXI7XG4gIGN1dFBpZWNlSWRzPzogc3RyaW5nW107XG59XG5cbi8qKlxuICogSGFuZGxlcyBhIGNvbXBsZXRlZCBkaWNlIHJvbGwgZm9yIHRoZSBjdXJyZW50IHBsYXllci5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFwcGx5RGljZVJvbGwoc3RhdGU6IEdhbWVTdGF0ZSwgcm9sbDogRGljZVJvbGxSZXN1bHQpOiBBY3Rpb25GZWVkYmFjayB7XG4gIGlmIChzdGF0ZS5waGFzZSAhPT0gJ3JvbGxpbmcnKSB7XG4gICAgcmV0dXJuIHsgZXZlbnQ6ICdub25lJywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSB9O1xuICB9XG5cbiAgY29uc3QgcGxheWVyID0gc3RhdGUucGxheWVyc1tzdGF0ZS5jdXJyZW50UGxheWVySW5kZXhdO1xuICBzdGF0ZS5sYXN0Um9sbCA9IHJvbGw7XG4gIHN0YXRlLnRhbGx5W3JvbGwudmFsdWVdICs9IDE7XG5cbiAgLy8gSWYgdGhyb3dpbmcgYW4gZXh0cmEgVmV0dHVkaGFsIHJvdW5kLCBsb2NrIHVuZG8gYmVmb3JlIHRoaXMgdGhyb3dcbiAgaWYgKHN0YXRlLmluRXh0cmFWZXR0dWRoYWxSb3VuZCAmJiBzdGF0ZS51bmRvU3RhY2subGVuZ3RoID4gMCkge1xuICAgIHN0YXRlLnVuZG9TdGFjayA9IFtdO1xuICAgIHN0YXRlLnJlZG9TdGFjayA9IFtdO1xuICB9XG5cbiAgaWYgKHJvbGwuZXh0cmFUaHJvdykge1xuICAgIGNvbnN0IGxhYmVsID0gcm9sbC52YWx1ZSA9PT0gMSA/ICdEaGF5YW0gKDEpJyA6IFN0cmluZyhyb2xsLnZhbHVlKTtcbiAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gYCR7cGxheWVyLm5hbWV9IHJvbGxlZCAke2xhYmVsfSEgUm9sbCBhZ2FpbiFgO1xuICAgIHJldHVybiB7IGV2ZW50OiAncm9sbCcsIG1lc3NhZ2U6IHN0YXRlLnN0YXR1c01lc3NhZ2UgfTtcbiAgfVxuXG4gIC8vIFJvbGxpbmcgMiwgMywgb3IgNCBlbmRzIHRocm93aW5nIHBoYXNlXG4gIHN0YXRlLnBoYXNlID0gJ21vdmluZyc7XG4gIHN0YXRlLnVuZG9TdGFjayA9IFtdO1xuICBzdGF0ZS5yZWRvU3RhY2sgPSBbXTtcbiAgc3RhdGUuc2VsZWN0ZWRUaHJvd3MgPSBbXTtcblxuICAvLyBDaGVjayBUaG95YXJkaHUgb3BlbmluZyBydWxlXG4gIGlmICghcGxheWVyLmhhc09wZW5lZCkge1xuICAgIGlmIChzdGF0ZS50YWxseVsxXSA+IDApIHtcbiAgICAgIHBsYXllci5oYXNPcGVuZWQgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGF0ZS50YWxseSA9IGNyZWF0ZUVtcHR5VGFsbHkoKTtcbiAgICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgJHtwbGF5ZXIubmFtZX0gbmVlZHMgYSBEaGF5YW0gKDEpIHRvIHN0YXJ0IFx1MjAxNCB0YXAgTmV4dCFgO1xuICAgICAgcmV0dXJuIHsgZXZlbnQ6ICdjYW5jZWxsZWQnLCBtZXNzYWdlOiBzdGF0ZS5zdGF0dXNNZXNzYWdlIH07XG4gICAgfVxuICB9XG5cbiAgLy8gQ2hlY2sgaWYgYWxsIHRocm93cyBjYW4gYmUgdXNlZFxuICBpZiAoIWNhblVzZUFsbFRocm93cyhzdGF0ZS5wbGF5ZXJzLCBzdGF0ZS5waWVjZXMsIHN0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleCwgc3RhdGUudGFsbHkpKSB7XG4gICAgLy8gU3BlY2lhbCBydWxlOiBcIklmIHRoZSBleHRyYSB0aHJvd3MgY2Fubm90IGFsbCBiZSB1c2VkLCB0aGUgVmV0dHVkaGFsIGlzIHVuZG9uZSBhdXRvbWF0aWNhbGx5LlwiXG4gICAgaWYgKHN0YXRlLmluRXh0cmFWZXR0dWRoYWxSb3VuZCAmJiBzdGF0ZS5wcmVWZXR0dWRoYWxTbmFwc2hvdCkge1xuICAgICAgYXBwbHlTbmFwc2hvdChzdGF0ZSwgc3RhdGUucHJlVmV0dHVkaGFsU25hcHNob3QpO1xuICAgICAgc3RhdGUucHJlVmV0dHVkaGFsU25hcHNob3QgPSBudWxsO1xuICAgICAgc3RhdGUuaW5FeHRyYVZldHR1ZGhhbFJvdW5kID0gZmFsc2U7XG4gICAgICBzdGF0ZS5wZW5kaW5nRXh0cmFSb3VuZHMgPSAwO1xuICAgICAgc3RhdGUudGFsbHkgPSBjcmVhdGVFbXB0eVRhbGx5KCk7XG4gICAgICBzdGF0ZS5waGFzZSA9ICdtb3ZpbmcnO1xuICAgICAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGBFeHRyYSB0aHJvd3MgY291bGRuJ3QgYWxsIGJlIHVzZWQgXHUyMDE0IFZldHR1ZGhhbCB1bmRvbmUgYXV0b21hdGljYWxseSFgO1xuICAgICAgcmV0dXJuIHsgZXZlbnQ6ICdjYW5jZWxsZWQnLCBtZXNzYWdlOiBzdGF0ZS5zdGF0dXNNZXNzYWdlIH07XG4gICAgfVxuXG4gICAgc3RhdGUudGFsbHkgPSBjcmVhdGVFbXB0eVRhbGx5KCk7XG4gICAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGBUaHJvd3MgY2Fubm90IGFsbCBiZSB1c2VkIFx1MjAxNCBjYW5jZWxsZWQhIFRhcCBOZXh0LmA7XG4gICAgcmV0dXJuIHsgZXZlbnQ6ICdjYW5jZWxsZWQnLCBtZXNzYWdlOiBzdGF0ZS5zdGF0dXNNZXNzYWdlIH07XG4gIH1cblxuICAvLyBBdXRvLXNlbGVjdCB0aGUgZmlyc3QgYXZhaWxhYmxlIHRocm93IGZvciBjb252ZW5pZW5jZSFcbiAgZm9yIChjb25zdCB2IG9mIFRIUk9XX1ZBTFVFUykge1xuICAgIGlmIChzdGF0ZS50YWxseVt2XSA+IDApIHtcbiAgICAgIHN0YXRlLnNlbGVjdGVkVGhyb3dzID0gW3ZdO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGAke3BsYXllci5uYW1lfTogc2VsZWN0IGEgdGhyb3csIHRoZW4gdGFwIGEgaGlnaGxpZ2h0ZWQgcGF3bi5gO1xuICByZXR1cm4geyBldmVudDogJ3JvbGwnLCBtZXNzYWdlOiBzdGF0ZS5zdGF0dXNNZXNzYWdlIH07XG59XG5cbi8qKlxuICogRXhlY3V0ZXMgYSBNb3ZlT3B0aW9uIGR1cmluZyB0aGUgbW92aW5nIHBoYXNlLCByZWNvcmRpbmcgYW4gVW5kbyBzbmFwc2hvdCBmaXJzdC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGVNb3ZlKHN0YXRlOiBHYW1lU3RhdGUsIG1vdmU6IE1vdmVPcHRpb24pOiBBY3Rpb25GZWVkYmFjayB7XG4gIGlmIChzdGF0ZS5waGFzZSAhPT0gJ21vdmluZycpIHJldHVybiB7IGV2ZW50OiAnbm9uZScsIG1lc3NhZ2U6IHN0YXRlLnN0YXR1c01lc3NhZ2UgfTtcblxuICAvLyBTYXZlIHByZS12ZXR0dWRoYWwgc25hcHNob3QgaWYgdGhpcyBtb3ZlIHdpbGwgY3V0IGFuZCB3ZSBoYXZlbid0IHNhdmVkIG9uZSB5ZXRcbiAgaWYgKG1vdmUud2lsbEN1dCAmJiAhc3RhdGUucHJlVmV0dHVkaGFsU25hcHNob3QpIHtcbiAgICBzdGF0ZS5wcmVWZXR0dWRoYWxTbmFwc2hvdCA9IHRha2VTbmFwc2hvdChzdGF0ZSk7XG4gIH1cblxuICBzdGF0ZS51bmRvU3RhY2sucHVzaCh0YWtlU25hcHNob3Qoc3RhdGUpKTtcbiAgc3RhdGUucmVkb1N0YWNrID0gW107XG5cbiAgY29uc3QgeyBjdXRQaWVjZXNJZHMsIGRpc3RpbmN0T3Bwb25lbnRzQ3V0IH0gPSBhcHBseU1vdmVSYXcoXG4gICAgc3RhdGUucGxheWVycyxcbiAgICBzdGF0ZS5waWVjZXMsXG4gICAgc3RhdGUudGFsbHksXG4gICAgbW92ZVxuICApO1xuXG4gIGNvbnN0IHBsYXllciA9IHN0YXRlLnBsYXllcnNbc3RhdGUuY3VycmVudFBsYXllckluZGV4XTtcblxuICBpZiAoZGlzdGluY3RPcHBvbmVudHNDdXQgPiAwKSB7XG4gICAgc3RhdGUucGVuZGluZ0V4dHJhUm91bmRzICs9IGRpc3RpbmN0T3Bwb25lbnRzQ3V0O1xuICAgIHN0YXRlLnZldHR1ZGhhbE1hZGVUaGlzUm91bmQgPSB0cnVlO1xuICB9XG5cbiAgLy8gQ2xlYXIgc2VsZWN0aW9uIGFuZCBhdXRvLXNlbGVjdCBuZXh0IHJlbWFpbmluZyB0aHJvdyBpZiBhbnlcbiAgc3RhdGUuc2VsZWN0ZWRUaHJvd3MgPSBbXTtcbiAgZm9yIChjb25zdCB2IG9mIFRIUk9XX1ZBTFVFUykge1xuICAgIGlmIChzdGF0ZS50YWxseVt2XSA+IDApIHtcbiAgICAgIHN0YXRlLnNlbGVjdGVkVGhyb3dzID0gW3ZdO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgLy8gQ2hlY2sgdmljdG9yeVxuICBpZiAocGxheWVyLmZpbmlzaGVkQ291bnQgPj0gNikge1xuICAgIHN0YXRlLndpbm5lckluZGV4ID0gcGxheWVyLmluZGV4O1xuICAgIHN0YXRlLnBoYXNlID0gJ2dhbWVvdmVyJztcbiAgICBzdGF0ZS5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgJHtwbGF5ZXIubmFtZX0gYWNoaWV2ZXMgUGF6aHV0aGFsIFZpY3RvcnkhYDtcbiAgICByZXR1cm4ge1xuICAgICAgZXZlbnQ6ICd2aWN0b3J5JyxcbiAgICAgIG1lc3NhZ2U6IHN0YXRlLnN0YXR1c01lc3NhZ2UsXG4gICAgICBtb3ZlZFBpZWNlSWQ6IG1vdmUucGllY2VJZCxcbiAgICAgIGZyb21TdGVwOiBtb3ZlLmZyb21TdGVwLFxuICAgICAgdG9TdGVwOiBtb3ZlLnRvU3RlcCxcbiAgICAgIGN1dFBpZWNlSWRzOiBjdXRQaWVjZXNJZHMsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IHJlbWFpbmluZyA9IHRvdGFsVGFsbHlDb3VudChzdGF0ZS50YWxseSk7XG5cbiAgaWYgKG1vdmUuaXNGaW5pc2gpIHtcbiAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gYFBhemh1dGhhbCEgJHtwbGF5ZXIubmFtZX0gZmluaXNoZWQgYSBwYXduICgke3BsYXllci5maW5pc2hlZENvdW50fS82KSFgO1xuICAgIHJldHVybiB7XG4gICAgICBldmVudDogJ3Bhemh1dGhhbCcsXG4gICAgICBtZXNzYWdlOiBzdGF0ZS5zdGF0dXNNZXNzYWdlLFxuICAgICAgbW92ZWRQaWVjZUlkOiBtb3ZlLnBpZWNlSWQsXG4gICAgICBmcm9tU3RlcDogbW92ZS5mcm9tU3RlcCxcbiAgICAgIHRvU3RlcDogbW92ZS50b1N0ZXAsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChkaXN0aW5jdE9wcG9uZW50c0N1dCA+IDApIHtcbiAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gYFZldHR1ZGhhbCEgJHtwbGF5ZXIubmFtZX0gY3V0IGFuIG9wcG9uZW50ICYgZWFybmVkICske2Rpc3RpbmN0T3Bwb25lbnRzQ3V0fSBleHRyYSByb3VuZCFgO1xuICAgIHJldHVybiB7XG4gICAgICBldmVudDogJ3ZldHR1ZGhhbCcsXG4gICAgICBtZXNzYWdlOiBzdGF0ZS5zdGF0dXNNZXNzYWdlLFxuICAgICAgbW92ZWRQaWVjZUlkOiBtb3ZlLnBpZWNlSWQsXG4gICAgICBmcm9tU3RlcDogbW92ZS5mcm9tU3RlcCxcbiAgICAgIHRvU3RlcDogbW92ZS50b1N0ZXAsXG4gICAgICBjdXRQaWVjZUlkczogY3V0UGllY2VzSWRzLFxuICAgIH07XG4gIH1cblxuICBpZiAocmVtYWluaW5nID09PSAwKSB7XG4gICAgaWYgKHN0YXRlLnBlbmRpbmdFeHRyYVJvdW5kcyA+IDApIHtcbiAgICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgQWxsIHRocm93cyB1c2VkISBUYXAgTmV4dCB0byByb2xsIHlvdXIgVmV0dHVkaGFsIGJvbnVzIHJvdW5kLmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgQWxsIHRocm93cyB1c2VkISBUYXAgTmV4dCB0byBlbmQgdHVybi5gO1xuICAgIH1cbiAgfSBlbHNlIGlmICghY2FuVXNlQWxsVGhyb3dzKHN0YXRlLnBsYXllcnMsIHN0YXRlLnBpZWNlcywgc3RhdGUuY3VycmVudFBsYXllckluZGV4LCBzdGF0ZS50YWxseSkpIHtcbiAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gYFJlbWFpbmluZyB0aHJvd3MgY2FuJ3QgYWxsIGJlIHVzZWQgXHUyMDE0IHRhcCBVbmRvIHRvIHRyeSBhbm90aGVyIG9yZGVyIWA7XG4gIH0gZWxzZSB7XG4gICAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGAke3BsYXllci5uYW1lfTogJHtyZW1haW5pbmd9IHRocm93JHtyZW1haW5pbmcgPiAxID8gJ3MnIDogJyd9IGxlZnQuYDtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZXZlbnQ6ICdtb3ZlJyxcbiAgICBtZXNzYWdlOiBzdGF0ZS5zdGF0dXNNZXNzYWdlLFxuICAgIG1vdmVkUGllY2VJZDogbW92ZS5waWVjZUlkLFxuICAgIGZyb21TdGVwOiBtb3ZlLmZyb21TdGVwLFxuICAgIHRvU3RlcDogbW92ZS50b1N0ZXAsXG4gIH07XG59XG5cbi8qKlxuICogRXhlY3V0ZXMgdGhlIHNwZWNpYWwgVGhveWFyZGh1IHJ1bGU6IGJyaW5nIGFsbCA2IGNvaW5zIG91dCB1c2luZyAxICsgNS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGVCcmluZ0FsbFNpeE91dChzdGF0ZTogR2FtZVN0YXRlKTogQWN0aW9uRmVlZGJhY2sge1xuICBpZiAoIWNhbkJyaW5nQWxsU2l4T3V0KHN0YXRlKSkgcmV0dXJuIHsgZXZlbnQ6ICdub25lJywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSB9O1xuICBzdGF0ZS51bmRvU3RhY2sucHVzaCh0YWtlU25hcHNob3Qoc3RhdGUpKTtcbiAgc3RhdGUucmVkb1N0YWNrID0gW107XG5cbiAgc3RhdGUudGFsbHlbMV0gLT0gMTtcbiAgc3RhdGUudGFsbHlbNV0gLT0gMTtcbiAgY29uc3QgcElkeCA9IHN0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleDtcbiAgZm9yIChjb25zdCBwYyBvZiBzdGF0ZS5waWVjZXMpIHtcbiAgICBpZiAocGMucGxheWVySW5kZXggPT09IHBJZHggJiYgIXBjLm1lcmdlZCkge1xuICAgICAgcGMuc3RlcCA9IDA7XG4gICAgfVxuICB9XG5cbiAgc3RhdGUuc2VsZWN0ZWRUaHJvd3MgPSBbXTtcbiAgZm9yIChjb25zdCB2IG9mIFRIUk9XX1ZBTFVFUykge1xuICAgIGlmIChzdGF0ZS50YWxseVt2XSA+IDApIHtcbiAgICAgIHN0YXRlLnNlbGVjdGVkVGhyb3dzID0gW3ZdO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgcGxheWVyID0gc3RhdGUucGxheWVyc1twSWR4XTtcbiAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGBUaG95YXJkaHUhICR7cGxheWVyLm5hbWV9IGJyb3VnaHQgYWxsIDYgcGF3bnMgb3V0IHRvZ2V0aGVyIWA7XG4gIHJldHVybiB7IGV2ZW50OiAnYWxsX3NpeCcsIG1lc3NhZ2U6IHN0YXRlLnN0YXR1c01lc3NhZ2UgfTtcbn1cblxuLyoqXG4gKiBKb2lucyB0d28gc2luZ2xlIGNvaW5zIG9uIHRoZSBzYW1lIHNxdWFyZSBvZiB0aGUgcGxheWVyJ3Mgb3duIGNvbHVtbiBpbnRvIGEgSm9kdS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGVGb3JtSm9kdShzdGF0ZTogR2FtZVN0YXRlLCBvcHRpb246IEpvZHVPcHRpb24pOiBBY3Rpb25GZWVkYmFjayB7XG4gIGlmIChzdGF0ZS5waGFzZSAhPT0gJ21vdmluZycpIHJldHVybiB7IGV2ZW50OiAnbm9uZScsIG1lc3NhZ2U6IHN0YXRlLnN0YXR1c01lc3NhZ2UgfTtcbiAgY29uc3QgYSA9IHN0YXRlLnBpZWNlcy5maW5kKChwKSA9PiBwLmlkID09PSBvcHRpb24ucGllY2VJZEEpO1xuICBjb25zdCBiID0gc3RhdGUucGllY2VzLmZpbmQoKHApID0+IHAuaWQgPT09IG9wdGlvbi5waWVjZUlkQik7XG4gIGlmICghYSB8fCAhYiB8fCBhLm1lcmdlZCB8fCBiLm1lcmdlZCB8fCBhLmlzSm9kdSB8fCBiLmlzSm9kdSB8fCBhLnN0ZXAgIT09IGIuc3RlcCkge1xuICAgIHJldHVybiB7IGV2ZW50OiAnbm9uZScsIG1lc3NhZ2U6IHN0YXRlLnN0YXR1c01lc3NhZ2UgfTtcbiAgfVxuXG4gIHN0YXRlLnVuZG9TdGFjay5wdXNoKHRha2VTbmFwc2hvdChzdGF0ZSkpO1xuICBzdGF0ZS5yZWRvU3RhY2sgPSBbXTtcblxuICBhLmlzSm9kdSA9IHRydWU7XG4gIGIubWVyZ2VkID0gdHJ1ZTtcblxuICBjb25zdCBwbGF5ZXIgPSBzdGF0ZS5wbGF5ZXJzW3N0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleF07XG4gIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgSm9kdSBmb3JtZWQhICR7cGxheWVyLm5hbWV9IHBhaXJlZCB0d28gcGF3bnMgdG9nZXRoZXIuYDtcbiAgcmV0dXJuIHsgZXZlbnQ6ICdqb2R1JywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSwgbW92ZWRQaWVjZUlkOiBhLmlkLCB0b1N0ZXA6IGEuc3RlcCB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhlY3V0ZVVuZG8oc3RhdGU6IEdhbWVTdGF0ZSk6IEFjdGlvbkZlZWRiYWNrIHtcbiAgaWYgKHN0YXRlLnBoYXNlICE9PSAnbW92aW5nJyB8fCBzdGF0ZS51bmRvU3RhY2subGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHsgZXZlbnQ6ICdub25lJywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSB9O1xuICB9XG4gIHN0YXRlLnJlZG9TdGFjay5wdXNoKHRha2VTbmFwc2hvdChzdGF0ZSkpO1xuICBjb25zdCBwcmV2ID0gc3RhdGUudW5kb1N0YWNrLnBvcCgpITtcbiAgYXBwbHlTbmFwc2hvdChzdGF0ZSwgcHJldik7XG4gIGlmICghc3RhdGUudmV0dHVkaGFsTWFkZVRoaXNSb3VuZCkge1xuICAgIHN0YXRlLnByZVZldHR1ZGhhbFNuYXBzaG90ID0gbnVsbDtcbiAgfVxuICBmb3IgKGNvbnN0IHYgb2YgVEhST1dfVkFMVUVTKSB7XG4gICAgaWYgKHN0YXRlLnRhbGx5W3ZdID4gMCkge1xuICAgICAgc3RhdGUuc2VsZWN0ZWRUaHJvd3MgPSBbdl07XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbiAgc3RhdGUuc3RhdHVzTWVzc2FnZSA9IGBNb3ZlIHVuZG9uZS4gU2VsZWN0IGEgdGhyb3cgdG8gY29udGludWUuYDtcbiAgcmV0dXJuIHsgZXZlbnQ6ICd1bmRvJywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhlY3V0ZVJlZG8oc3RhdGU6IEdhbWVTdGF0ZSk6IEFjdGlvbkZlZWRiYWNrIHtcbiAgaWYgKHN0YXRlLnBoYXNlICE9PSAnbW92aW5nJyB8fCBzdGF0ZS5yZWRvU3RhY2subGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHsgZXZlbnQ6ICdub25lJywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSB9O1xuICB9XG4gIHN0YXRlLnVuZG9TdGFjay5wdXNoKHRha2VTbmFwc2hvdChzdGF0ZSkpO1xuICBjb25zdCBuZXh0ID0gc3RhdGUucmVkb1N0YWNrLnBvcCgpITtcbiAgYXBwbHlTbmFwc2hvdChzdGF0ZSwgbmV4dCk7XG4gIGZvciAoY29uc3QgdiBvZiBUSFJPV19WQUxVRVMpIHtcbiAgICBpZiAoc3RhdGUudGFsbHlbdl0gPiAwKSB7XG4gICAgICBzdGF0ZS5zZWxlY3RlZFRocm93cyA9IFt2XTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gYE1vdmUgcmVkb25lLmA7XG4gIHJldHVybiB7IGV2ZW50OiAncmVkbycsIG1lc3NhZ2U6IHN0YXRlLnN0YXR1c01lc3NhZ2UgfTtcbn1cblxuLyoqXG4gKiBBZHZhbmNlcyB0byBlaXRoZXIgdGhlIHBsYXllcidzIHBlbmRpbmcgVmV0dHVkaGFsIGV4dHJhIHJvdW5kIG9yIHRoZSBuZXh0IHBsYXllcidzIHR1cm4uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBleGVjdXRlTmV4dFR1cm4oc3RhdGU6IEdhbWVTdGF0ZSk6IEFjdGlvbkZlZWRiYWNrIHtcbiAgaWYgKHN0YXRlLnBoYXNlICE9PSAnbW92aW5nJykgcmV0dXJuIHsgZXZlbnQ6ICdub25lJywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSB9O1xuICBpZiAodG90YWxUYWxseUNvdW50KHN0YXRlLnRhbGx5KSA+IDApIHtcbiAgICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gYFVzZSBhbGwgcmVtYWluaW5nIHRocm93cyBiZWZvcmUgdGFwcGluZyBOZXh0IWA7XG4gICAgcmV0dXJuIHsgZXZlbnQ6ICdub25lJywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSB9O1xuICB9XG5cbiAgc3RhdGUudW5kb1N0YWNrID0gW107XG4gIHN0YXRlLnJlZG9TdGFjayA9IFtdO1xuICBzdGF0ZS5zZWxlY3RlZFRocm93cyA9IFtdO1xuXG4gIGlmIChzdGF0ZS5wZW5kaW5nRXh0cmFSb3VuZHMgPiAwKSB7XG4gICAgc3RhdGUucGVuZGluZ0V4dHJhUm91bmRzIC09IDE7XG4gICAgc3RhdGUuaW5FeHRyYVZldHR1ZGhhbFJvdW5kID0gdHJ1ZTtcbiAgICBzdGF0ZS52ZXR0dWRoYWxNYWRlVGhpc1JvdW5kID0gZmFsc2U7XG4gICAgc3RhdGUucGhhc2UgPSAncm9sbGluZyc7XG4gICAgY29uc3QgcGxheWVyID0gc3RhdGUucGxheWVyc1tzdGF0ZS5jdXJyZW50UGxheWVySW5kZXhdO1xuICAgIHN0YXRlLnN0YXR1c01lc3NhZ2UgPSBgJHtwbGF5ZXIubmFtZX0ncyBWZXR0dWRoYWwgYm9udXMgcm91bmQgXHUyMDE0IHJvbGwgdGhlIGRoYXlha2F0dGFpIWA7XG4gICAgcmV0dXJuIHsgZXZlbnQ6ICduZXh0X3R1cm4nLCBtZXNzYWdlOiBzdGF0ZS5zdGF0dXNNZXNzYWdlIH07XG4gIH1cblxuICAvLyBQYXNzIHR1cm4gdG8gbmV4dCBwbGF5ZXJcbiAgc3RhdGUuaW5FeHRyYVZldHR1ZGhhbFJvdW5kID0gZmFsc2U7XG4gIHN0YXRlLnZldHR1ZGhhbE1hZGVUaGlzUm91bmQgPSBmYWxzZTtcbiAgc3RhdGUucHJlVmV0dHVkaGFsU25hcHNob3QgPSBudWxsO1xuICBzdGF0ZS5jdXJyZW50UGxheWVySW5kZXggPSAoc3RhdGUuY3VycmVudFBsYXllckluZGV4ICsgMSkgJSBzdGF0ZS5wbGF5ZXJzLmxlbmd0aDtcbiAgc3RhdGUucGhhc2UgPSAncm9sbGluZyc7XG4gIHN0YXRlLnR1cm5OdW1iZXIgKz0gMTtcblxuICBjb25zdCBuZXh0UGxheWVyID0gc3RhdGUucGxheWVyc1tzdGF0ZS5jdXJyZW50UGxheWVySW5kZXhdO1xuICBzdGF0ZS5zdGF0dXNNZXNzYWdlID0gYCR7bmV4dFBsYXllci5uYW1lfSdzIHR1cm4gXHUyMDE0IHJvbGwgdGhlIGRoYXlha2F0dGFpIWA7XG4gIHJldHVybiB7IGV2ZW50OiAnbmV4dF90dXJuJywgbWVzc2FnZTogc3RhdGUuc3RhdHVzTWVzc2FnZSB9O1xufVxuIiwgImltcG9ydCB7IEdhbWVTdGF0ZSwgTW92ZU9wdGlvbiwgVEhST1dfVkFMVUVTLCBUaHJvd1ZhbHVlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBjYW5CcmluZ0FsbFNpeE91dCxcbiAgY2FuVXNlQWxsVGhyb3dzLFxuICBjbG9uZVBpZWNlcyxcbiAgY2xvbmVQbGF5ZXJzLFxuICBjbG9uZVRhbGx5LFxuICBldmFsdWF0ZU1vdmVGb3JQaWVjZSxcbiAgZ2V0QWN0aXZlUGllY2VzLFxuICBnZXRFdmVuVGhyb3dTdWJzZXRzLFxuICBnZXRKb2R1T3B0aW9ucyxcbiAgdG90YWxUYWxseUNvdW50LFxufSBmcm9tICcuL3J1bGVzJztcbmltcG9ydCB7IGlzU3RlcFNhZmUsIFNURVBfRE9LS1UsIFNURVBfTUFMQUlfU1RBUlQsIFNURVBfUEFaSFVUSEFMLCBTVEVQX1ZFRURVIH0gZnJvbSAnLi9ib2FyZCc7XG5cbmV4cG9ydCB0eXBlIEFJRGVjaXNpb24gPVxuICB8IHsga2luZDogJ2FsbF9zaXgnIH1cbiAgfCB7IGtpbmQ6ICdmb3JtX2pvZHUnOyBwaWVjZUlkQTogc3RyaW5nOyBwaWVjZUlkQjogc3RyaW5nOyBzdGVwOiBudW1iZXIgfVxuICB8IHsga2luZDogJ21vdmUnOyBtb3ZlOiBNb3ZlT3B0aW9uIH1cbiAgfCB7IGtpbmQ6ICduZXh0JyB9O1xuXG5mdW5jdGlvbiBzY29yZU1vdmUobW92ZTogTW92ZU9wdGlvbiwgaXNKb2R1OiBib29sZWFuKTogbnVtYmVyIHtcbiAgbGV0IHNjb3JlID0gMDtcbiAgaWYgKG1vdmUuaXNGaW5pc2gpIHNjb3JlICs9IDEyMDtcbiAgaWYgKG1vdmUud2lsbEN1dCkgc2NvcmUgKz0gOTUgKyBtb3ZlLmN1dE9wcG9uZW50c0NvdW50ICogNDA7XG4gIGlmIChtb3ZlLmZyb21TdGVwID09PSBTVEVQX1ZFRURVKSBzY29yZSArPSA0NTtcbiAgaWYgKG1vdmUudG9TdGVwID49IFNURVBfTUFMQUlfU1RBUlQgJiYgbW92ZS50b1N0ZXAgPCBTVEVQX0RPS0tVKSBzY29yZSArPSA1MDtcbiAgaWYgKG1vdmUudG9TdGVwID09PSBTVEVQX0RPS0tVKSBzY29yZSArPSA0MDtcbiAgaWYgKGlzU3RlcFNhZmUobW92ZS50b1N0ZXApKSBzY29yZSArPSAzMjtcbiAgLy8gUHJlZmVyIGFkdmFuY2luZyBmdXJ0aGVzdCBwYXduIHNsaWdodGx5XG4gIHNjb3JlICs9IG1vdmUudG9TdGVwICogMC41O1xuICBpZiAoaXNKb2R1KSBzY29yZSArPSA4O1xuICByZXR1cm4gc2NvcmU7XG59XG5cbi8qKlxuICogUGlja3MgdGhlIG5leHQgYmVzdCB0YWN0aWNhbCBhY3Rpb24gZm9yIGFuIEFJIHBsYXllciBkdXJpbmcgdGhlIG1vdmluZyBwaGFzZSxcbiAqIGd1YXJhbnRlZWluZyB0aGF0IGFueSBjaG9zZW4gbW92ZSBsZWF2ZXMgdGhlIHJlbWFpbmluZyB0YWxseSBzb2x2YWJsZSFcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNob29zZUFJQWN0aW9uKHN0YXRlOiBHYW1lU3RhdGUpOiBBSURlY2lzaW9uIHtcbiAgaWYgKHRvdGFsVGFsbHlDb3VudChzdGF0ZS50YWxseSkgPT09IDApIHtcbiAgICByZXR1cm4geyBraW5kOiAnbmV4dCcgfTtcbiAgfVxuXG4gIC8vIDEuIFNwZWNpYWwgcnVsZTogYnJpbmcgYWxsIDYgb3V0IHRvZ2V0aGVyIVxuICBpZiAoY2FuQnJpbmdBbGxTaXhPdXQoc3RhdGUpKSB7XG4gICAgcmV0dXJuIHsga2luZDogJ2FsbF9zaXgnIH07XG4gIH1cblxuICBjb25zdCBwSWR4ID0gc3RhdGUuY3VycmVudFBsYXllckluZGV4O1xuICBjb25zdCBhY3RpdmUgPSBnZXRBY3RpdmVQaWVjZXMoc3RhdGUucGllY2VzLCBwSWR4KS5maWx0ZXIoKHApID0+IHAuc3RlcCAhPT0gU1RFUF9QQVpIVVRIQUwpO1xuXG4gIC8vIDIuIE9jY2FzaW9uYWxseSBmb3JtIGEgSm9kdSBpZiB0d28gc2luZ2xlcyBtZWV0IG9uIG93biBjb2x1bW4gYW5kIHdlIGRvbid0IGFscmVhZHkgaGF2ZSAyIEpvZHVzXG4gIGNvbnN0IGV4aXN0aW5nSm9kdXMgPSBhY3RpdmUuZmlsdGVyKChwKSA9PiBwLmlzSm9kdSkubGVuZ3RoO1xuICBpZiAoZXhpc3RpbmdKb2R1cyA8IDEpIHtcbiAgICBjb25zdCBqb2R1T3B0cyA9IGdldEpvZHVPcHRpb25zKHN0YXRlKTtcbiAgICBpZiAoam9kdU9wdHMubGVuZ3RoID4gMCAmJiBzdGF0ZS50YWxseVsyXSArIHN0YXRlLnRhbGx5WzRdICsgc3RhdGUudGFsbHlbNl0gKyBzdGF0ZS50YWxseVsxMl0gPiAwKSB7XG4gICAgICAvLyBDaGVjayB0aGF0IGZvcm1pbmcgSm9kdSBzdGlsbCBrZWVwcyByZW1haW5pbmcgdGhyb3dzIHNvbHZhYmxlXG4gICAgICBjb25zdCB0ZXN0UGxheWVycyA9IGNsb25lUGxheWVycyhzdGF0ZS5wbGF5ZXJzKTtcbiAgICAgIGNvbnN0IHRlc3RQaWVjZXMgPSBjbG9uZVBpZWNlcyhzdGF0ZS5waWVjZXMpO1xuICAgICAgY29uc3Qgb3B0ID0gam9kdU9wdHNbMF07XG4gICAgICBjb25zdCBhID0gdGVzdFBpZWNlcy5maW5kKChwKSA9PiBwLmlkID09PSBvcHQucGllY2VJZEEpITtcbiAgICAgIGNvbnN0IGIgPSB0ZXN0UGllY2VzLmZpbmQoKHApID0+IHAuaWQgPT09IG9wdC5waWVjZUlkQikhO1xuICAgICAgYS5pc0pvZHUgPSB0cnVlO1xuICAgICAgYi5tZXJnZWQgPSB0cnVlO1xuICAgICAgaWYgKGNhblVzZUFsbFRocm93cyh0ZXN0UGxheWVycywgdGVzdFBpZWNlcywgcElkeCwgc3RhdGUudGFsbHkpKSB7XG4gICAgICAgIHJldHVybiB7IGtpbmQ6ICdmb3JtX2pvZHUnLCBwaWVjZUlkQTogb3B0LnBpZWNlSWRBLCBwaWVjZUlkQjogb3B0LnBpZWNlSWRCLCBzdGVwOiBvcHQuc3RlcCB9O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIDMuIEdhdGhlciBhbGwgbGVnYWwgc2luZ2xlLXRocm93IGFuZCBtdWx0aS10aHJvdyBKb2R1IG1vdmVzXG4gIGNvbnN0IGNhbmRpZGF0ZXM6IEFycmF5PHsgbW92ZTogTW92ZU9wdGlvbjsgc2NvcmU6IG51bWJlciB9PiA9IFtdO1xuXG4gIGZvciAoY29uc3QgdiBvZiBUSFJPV19WQUxVRVMpIHtcbiAgICBpZiAoc3RhdGUudGFsbHlbdl0gPD0gMCkgY29udGludWU7XG4gICAgZm9yIChjb25zdCBwYyBvZiBhY3RpdmUpIHtcbiAgICAgIGNvbnN0IG0gPSBldmFsdWF0ZU1vdmVGb3JQaWVjZShzdGF0ZS5wbGF5ZXJzLCBzdGF0ZS5waWVjZXMsIHBjLCBbdl0pO1xuICAgICAgaWYgKG0pIGNhbmRpZGF0ZXMucHVzaCh7IG1vdmU6IG0sIHNjb3JlOiBzY29yZU1vdmUobSwgcGMuaXNKb2R1KSB9KTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBqb2R1cyA9IGFjdGl2ZS5maWx0ZXIoKHApID0+IHAuaXNKb2R1KTtcbiAgaWYgKGpvZHVzLmxlbmd0aCA+IDApIHtcbiAgICBjb25zdCBzdWJzZXRzID0gZ2V0RXZlblRocm93U3Vic2V0cyhzdGF0ZS50YWxseSkuZmlsdGVyKChzKSA9PiBzLmxlbmd0aCA+PSAyKTtcbiAgICBmb3IgKGNvbnN0IHN1YiBvZiBzdWJzZXRzKSB7XG4gICAgICBmb3IgKGNvbnN0IHBjIG9mIGpvZHVzKSB7XG4gICAgICAgIGNvbnN0IG0gPSBldmFsdWF0ZU1vdmVGb3JQaWVjZShzdGF0ZS5wbGF5ZXJzLCBzdGF0ZS5waWVjZXMsIHBjLCBzdWIpO1xuICAgICAgICBpZiAobSkgY2FuZGlkYXRlcy5wdXNoKHsgbW92ZTogbSwgc2NvcmU6IHNjb3JlTW92ZShtLCB0cnVlKSB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBTb3J0IGJlc3QtZmlyc3QgYW5kIHBpY2sgdGhlIGhpZ2hlc3Qtc2NvcmluZyBtb3ZlIHRoYXQga2VlcHMgcmVtYWluaW5nIHRhbGx5IHNvbHZhYmxlXG4gIGNhbmRpZGF0ZXMuc29ydCgoYSwgYikgPT4gYi5zY29yZSAtIGEuc2NvcmUpO1xuXG4gIGZvciAoY29uc3QgY2FuZCBvZiBjYW5kaWRhdGVzKSB7XG4gICAgY29uc3QgdGVzdFBsYXllcnMgPSBjbG9uZVBsYXllcnMoc3RhdGUucGxheWVycyk7XG4gICAgY29uc3QgdGVzdFBpZWNlcyA9IGNsb25lUGllY2VzKHN0YXRlLnBpZWNlcyk7XG4gICAgY29uc3QgdGVzdFRhbGx5ID0gY2xvbmVUYWxseShzdGF0ZS50YWxseSk7XG5cbiAgICAvLyBBcHBseSBjYW5kaWRhdGUgbW92ZSBpbiB0ZXN0IHN0YXRlXG4gICAgZm9yIChjb25zdCB2IG9mIGNhbmQubW92ZS50aHJvd3NVc2VkKSB0ZXN0VGFsbHlbdl0gLT0gMTtcbiAgICBjb25zdCBwYyA9IHRlc3RQaWVjZXMuZmluZCgocCkgPT4gcC5pZCA9PT0gY2FuZC5tb3ZlLnBpZWNlSWQpITtcbiAgICBwYy5zdGVwID0gY2FuZC5tb3ZlLnRvU3RlcDtcbiAgICBpZiAoY2FuZC5tb3ZlLndpbGxDdXQpIHRlc3RQbGF5ZXJzW3BJZHhdLmhhc0N1dCA9IHRydWU7XG5cbiAgICBpZiAoY2FuVXNlQWxsVGhyb3dzKHRlc3RQbGF5ZXJzLCB0ZXN0UGllY2VzLCBwSWR4LCB0ZXN0VGFsbHkpKSB7XG4gICAgICByZXR1cm4geyBraW5kOiAnbW92ZScsIG1vdmU6IGNhbmQubW92ZSB9O1xuICAgIH1cbiAgfVxuXG4gIC8vIEZhbGxiYWNrOiBpZiBhbnkgY2FuZGlkYXRlIGV4aXN0cywgdGFrZSB0b3Agb25lOyBlbHNlIG5leHRcbiAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID4gMCkge1xuICAgIHJldHVybiB7IGtpbmQ6ICdtb3ZlJywgbW92ZTogY2FuZGlkYXRlc1swXS5tb3ZlIH07XG4gIH1cbiAgcmV0dXJuIHsga2luZDogJ25leHQnIH07XG59XG4iLCAiaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgT3JiaXRDb250cm9scyB9IGZyb20gJ3RocmVlL2FkZG9ucy9jb250cm9scy9PcmJpdENvbnRyb2xzLmpzJztcbmltcG9ydCB7IEdMVEZMb2FkZXIgfSBmcm9tICd0aHJlZS9hZGRvbnMvbG9hZGVycy9HTFRGTG9hZGVyLmpzJztcbmltcG9ydCB7IFJvb21FbnZpcm9ubWVudCB9IGZyb20gJ3RocmVlL2FkZG9ucy9lbnZpcm9ubWVudHMvUm9vbUVudmlyb25tZW50LmpzJztcbmltcG9ydCB7XG4gIERpY2VSb2xsUmVzdWx0LFxuICBHYW1lU3RhdGUsXG4gIEdFTV9QQUxFVFRFUyxcbiAgTW92ZU9wdGlvbixcbiAgUGllY2UsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHtcbiAgQk9BUkRfU0laRSxcbiAgQk9BUkRfU1VSRkFDRV9ZLFxuICBnZXRTcXVhcmVLZXksXG4gIGdldFN0ZXBXb3JsZFBvcyxcbiAgU1RFUF9ET0tLVSxcbiAgU1RFUF9QQVpIQV9LQUFJLFxuICBTVEVQX1BBWkhVVEhBTCxcbiAgU1RFUF9WRUVEVSxcbn0gZnJvbSAnLi9ib2FyZCc7XG5cbmludGVyZmFjZSBQYXduVmlzdWFsIHtcbiAgcGllY2VJZDogc3RyaW5nO1xuICBwbGF5ZXJJbmRleDogbnVtYmVyO1xuICByb290OiBUSFJFRS5Hcm91cDtcbiAgcHJpbWFyeU1lc2g6IFRIUkVFLkdyb3VwO1xuICBqb2R1VHdpbjogVEhSRUUuR3JvdXA7XG4gIGpvZHVSaW5nOiBUSFJFRS5NZXNoO1xuICBwYXpoYUJhZGdlOiBUSFJFRS5NZXNoO1xuICBzZWxlY3RSaW5nOiBUSFJFRS5NZXNoO1xuICBnZW1NYXQ6IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsO1xuICBjdXJyZW50UG9zOiBUSFJFRS5WZWN0b3IzO1xuICBzdGFydFBvczogVEhSRUUuVmVjdG9yMztcbiAgdGFyZ2V0UG9zOiBUSFJFRS5WZWN0b3IzO1xuICBhbmltVGltZTogbnVtYmVyO1xuICBhbmltRHVyYXRpb246IG51bWJlcjtcbiAgYW5pbUFyY0hlaWdodDogbnVtYmVyO1xuICBpc1ZhbGlkVGFyZ2V0OiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQnVyc3RQYXJ0aWNsZSB7XG4gIG1lc2g6IFRIUkVFLk1lc2g7XG4gIHZlbDogVEhSRUUuVmVjdG9yMztcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEaWNlQW5pbVN0YXRlIHtcbiAgYWN0aXZlOiBib29sZWFuO1xuICBlbGFwc2VkOiBudW1iZXI7XG4gIGR1cmF0aW9uOiBudW1iZXI7XG4gIHJlc3VsdDogRGljZVJvbGxSZXN1bHQgfCBudWxsO1xuICBzdGFydFBvc0E6IFRIUkVFLlZlY3RvcjM7XG4gIGVuZFBvc0E6IFRIUkVFLlZlY3RvcjM7XG4gIHN0YXJ0UG9zQjogVEhSRUUuVmVjdG9yMztcbiAgZW5kUG9zQjogVEhSRUUuVmVjdG9yMztcbiAgdGFyZ2V0Um90WEE6IG51bWJlcjtcbiAgdGFyZ2V0Um90WEI6IG51bWJlcjtcbiAgdGFyZ2V0Um90WUE6IG51bWJlcjtcbiAgdGFyZ2V0Um90WUI6IG51bWJlcjtcbiAgb25Db21wbGV0ZTogKCgpID0+IHZvaWQpIHwgbnVsbDtcbn1cblxuY29uc3QgVFJBWV9DRU5URVIgPSBuZXcgVEhSRUUuVmVjdG9yMyg4LjQ1LCAwLjI0LCAxLjM1KTtcblxuZXhwb3J0IGNsYXNzIERoYXlhbVNjZW5lM0Qge1xuICBwdWJsaWMgcmVuZGVyZXI6IFRIUkVFLldlYkdMUmVuZGVyZXI7XG4gIHB1YmxpYyBzY2VuZTogVEhSRUUuU2NlbmU7XG4gIHB1YmxpYyBjYW1lcmE6IFRIUkVFLlBlcnNwZWN0aXZlQ2FtZXJhO1xuICBwdWJsaWMgY29udHJvbHM6IE9yYml0Q29udHJvbHM7XG5cbiAgcHJpdmF0ZSBwYXduVGVtcGxhdGU6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGllVGVtcGxhdGU6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGF3bnMgPSBuZXcgTWFwPHN0cmluZywgUGF3blZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBwYXduR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBkZXN0TWFya2VyOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGRlc3RNYXJrZXJNYXQ6IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICBwcml2YXRlIHBhcnRpY2xlczogQnVyc3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuXG4gIHByaXZhdGUgZGllTWVzaEE6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGllTWVzaEI6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGljZUFuaW06IERpY2VBbmltU3RhdGUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICBlbGFwc2VkOiAwLFxuICAgIGR1cmF0aW9uOiAwLjc4LFxuICAgIHJlc3VsdDogbnVsbCxcbiAgICBzdGFydFBvc0E6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgZW5kUG9zQTogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICBzdGFydFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgZW5kUG9zQjogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICB0YXJnZXRSb3RYQTogMCxcbiAgICB0YXJnZXRSb3RYQjogMCxcbiAgICB0YXJnZXRSb3RZQTogMCxcbiAgICB0YXJnZXRSb3RZQjogMCxcbiAgICBvbkNvbXBsZXRlOiBudWxsLFxuICB9O1xuXG4gIHByaXZhdGUgcmF5Y2FzdGVyID0gbmV3IFRIUkVFLlJheWNhc3RlcigpO1xuICBwcml2YXRlIHBvaW50ZXIgPSBuZXcgVEhSRUUuVmVjdG9yMigpO1xuICBwcml2YXRlIHBvaW50ZXJEb3duUG9zID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSBob3ZlcmVkUGllY2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdmFsaWRNb3Zlc0J5UGllY2UgPSBuZXcgTWFwPHN0cmluZywgTW92ZU9wdGlvbj4oKTtcbiAgcHJpdmF0ZSBjdXJyZW50U3RhdGU6IEdhbWVTdGF0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRpbWVBY2N1bSA9IDA7XG4gIHByaXZhdGUgaXNUaXRsZU9yYml0ID0gdHJ1ZTtcblxuICBwdWJsaWMgb25QaWVjZUNsaWNrZWQ6ICgocGllY2VJZDogc3RyaW5nKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgb25EaWNlVHJheUNsaWNrZWQ6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgdHJheUhpdGJveDogVEhSRUUuTWVzaCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBUSFJFRS5XZWJHTFJlbmRlcmVyKHsgY2FudmFzLCBhbnRpYWxpYXM6IHRydWUsIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnIH0pO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0UGl4ZWxSYXRpbyhNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKSk7XG4gICAgdGhpcy5yZW5kZXJlci5vdXRwdXRDb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZyA9IFRIUkVFLkFDRVNGaWxtaWNUb25lTWFwcGluZztcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nRXhwb3N1cmUgPSAxLjA4O1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLmVuYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLnR5cGUgPSBUSFJFRS5QQ0ZTaGFkb3dNYXA7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IFRIUkVFLlNjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5iYWNrZ3JvdW5kID0gbmV3IFRIUkVFLkNvbG9yKDB4MWYxMDA4KTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2dFeHAyKDB4MWYxMDA4LCAwLjAxNSk7XG5cbiAgICBjb25zdCBwbXJlbSA9IG5ldyBUSFJFRS5QTVJFTUdlbmVyYXRvcih0aGlzLnJlbmRlcmVyKTtcbiAgICB0aGlzLnNjZW5lLmVudmlyb25tZW50ID0gcG1yZW0uZnJvbVNjZW5lKG5ldyBSb29tRW52aXJvbm1lbnQoKSwgMC4wNCkudGV4dHVyZTtcbiAgICB0aGlzLnNjZW5lLmVudmlyb25tZW50SW50ZW5zaXR5ID0gMC41NTtcbiAgICBwbXJlbS5kaXNwb3NlKCk7XG5cbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSg0Miwgd2luZG93LmlubmVyV2lkdGggLyB3aW5kb3cuaW5uZXJIZWlnaHQsIDAuMSwgMTAwKTtcbiAgICB0aGlzLnJlc2V0Q2FtZXJhKHRydWUpO1xuXG4gICAgdGhpcy5jb250cm9scyA9IG5ldyBPcmJpdENvbnRyb2xzKHRoaXMuY2FtZXJhLCBjYW52YXMpO1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlRGFtcGluZyA9IHRydWU7XG4gICAgdGhpcy5jb250cm9scy5kYW1waW5nRmFjdG9yID0gMC4wNztcbiAgICB0aGlzLmNvbnRyb2xzLm1pbkRpc3RhbmNlID0gOC41O1xuICAgIHRoaXMuY29udHJvbHMubWF4RGlzdGFuY2UgPSAyNi4wO1xuICAgIHRoaXMuY29udHJvbHMubWluUG9sYXJBbmdsZSA9IDAuMTQ7XG4gICAgdGhpcy5jb250cm9scy5tYXhQb2xhckFuZ2xlID0gMS4yODtcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMS4yLCAwLjM1LCAwLjI1KTtcblxuICAgIHRoaXMuc2V0dXBMaWdodGluZygpO1xuICAgIHRoaXMuYnVpbGRUYWJsZUFuZEJvYXJkKCk7XG4gICAgdGhpcy5idWlsZERpY2VUcmF5KCk7XG5cbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnBhd25Hcm91cCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5wYXJ0aWNsZUdyb3VwKTtcblxuICAgIC8vIERlc3RpbmF0aW9uIHNxdWFyZSBnbG93aW5nIHJpbmdcbiAgICBjb25zdCBkZXN0R2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjI4LCAwLjQyLCAzMik7XG4gICAgZGVzdEdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgdGhpcy5kZXN0TWFya2VyTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDUyZTA3YSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC45LFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICB9KTtcbiAgICB0aGlzLmRlc3RNYXJrZXIgPSBuZXcgVEhSRUUuTWVzaChkZXN0R2VvLCB0aGlzLmRlc3RNYXJrZXJNYXQpO1xuICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5kZXN0TWFya2VyLnBvc2l0aW9uLnkgPSBCT0FSRF9TVVJGQUNFX1kgKyAwLjAzO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZGVzdE1hcmtlcik7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcy5zZXQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChlLmNsaWVudFggLSB0aGlzLnBvaW50ZXJEb3duUG9zLngsIGUuY2xpZW50WSAtIHRoaXMucG9pbnRlckRvd25Qb3MueSk7XG4gICAgICBpZiAoZGlzdCA8IDgpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVDbGljayhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgbG9hZE1vZGVscygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZXIgPSBuZXcgR0xURkxvYWRlcigpO1xuICAgIGNvbnN0IFtwYXduR2x0ZiwgZGllR2x0ZiwgZnJhbWVHbHRmXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvcGF3bi5nbGInKSxcbiAgICAgIGxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvZGhheWFrYXR0YWkuZ2xiJyksXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2JvYXJkX2ZyYW1lLmdsYicpLFxuICAgIF0pO1xuXG4gICAgdGhpcy5wYXduVGVtcGxhdGUgPSBwYXduR2x0Zi5zY2VuZTtcbiAgICB0aGlzLmRpZVRlbXBsYXRlID0gZGllR2x0Zi5zY2VuZTtcblxuICAgIC8vIEFkZCBjYXJ2ZWQgd29vZGVuIGJvYXJkIGZyYW1lXG4gICAgY29uc3QgZnJhbWUgPSBmcmFtZUdsdGYuc2NlbmU7XG4gICAgZnJhbWUudHJhdmVyc2UoKGNoaWxkKSA9PiB7XG4gICAgICBpZiAoKGNoaWxkIGFzIFRIUkVFLk1lc2gpLmlzTWVzaCkge1xuICAgICAgICBjb25zdCBtID0gY2hpbGQgYXMgVEhSRUUuTWVzaDtcbiAgICAgICAgbS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgbS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgaWYgKG0ubmFtZS5pbmNsdWRlcygnQm9hcmRQbGludGgnKSkge1xuICAgICAgICAgIG0ubWF0ZXJpYWwgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICAgICAgY29sb3I6IDB4M2ExODBhLFxuICAgICAgICAgICAgcm91Z2huZXNzOiAwLjQ2LFxuICAgICAgICAgICAgbWV0YWxuZXNzOiAwLjA2LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoZnJhbWUpO1xuXG4gICAgLy8gU3Bhd24gdGhlIDIgcGh5c2ljYWwgM0QgYnJhc3MgZGhheWFrYXR0YWkgZGljZSBpbiB0aGUgdmVsdmV0IHRyYXlcbiAgICB0aGlzLmRpZU1lc2hBID0gdGhpcy5jbG9uZURpZSgpO1xuICAgIHRoaXMuZGllTWVzaEIgPSB0aGlzLmNsb25lRGllKCk7XG4gICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgVFJBWV9DRU5URVIueSArIDAuMjgsIFRSQVlfQ0VOVEVSLnogLSAwLjU1KTtcbiAgICB0aGlzLmRpZU1lc2hBLnJvdGF0aW9uLnNldChNYXRoLlBJIC8gMiwgMC4xNCwgMCk7XG4gICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgVFJBWV9DRU5URVIueSArIDAuMjgsIFRSQVlfQ0VOVEVSLnogKyAwLjU1KTtcbiAgICB0aGlzLmRpZU1lc2hCLnJvdGF0aW9uLnNldChNYXRoLlBJLCAtMC4xOCwgMCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kaWVNZXNoQSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kaWVNZXNoQik7XG4gIH1cblxuICBwcml2YXRlIGNsb25lRGllKCk6IFRIUkVFLkdyb3VwIHtcbiAgICBjb25zdCBjbG9uZSA9IHRoaXMuZGllVGVtcGxhdGUhLmNsb25lKHRydWUpO1xuICAgIGNsb25lLnNjYWxlLnNldFNjYWxhcigxLjAyKTtcbiAgICBjbG9uZS50cmF2ZXJzZSgoY2hpbGQpID0+IHtcbiAgICAgIGlmICgoY2hpbGQgYXMgVEhSRUUuTWVzaCkuaXNNZXNoKSB7XG4gICAgICAgIGNoaWxkLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICBjaGlsZC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICByZXR1cm4gY2xvbmU7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgaGVtaSA9IG5ldyBUSFJFRS5IZW1pc3BoZXJlTGlnaHQoMHhmZmYxZDYsIDB4M2IyMDEwLCAxLjM1KTtcbiAgICB0aGlzLnNjZW5lLmFkZChoZW1pKTtcblxuICAgIGNvbnN0IGtleSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KDB4ZmZlMWFkLCAyLjc1KTtcbiAgICBrZXkucG9zaXRpb24uc2V0KDcuNSwgMTYuNSwgOS41KTtcbiAgICBrZXkuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAga2V5LnNoYWRvdy5tYXBTaXplLnNldCgyMDQ4LCAyMDQ4KTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5uZWFyID0gMjtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5mYXIgPSAzNjtcbiAgICBjb25zdCBkID0gMTMuNTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5sZWZ0ID0gLWQ7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEucmlnaHQgPSBkO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLnRvcCA9IGQ7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEuYm90dG9tID0gLWQ7XG4gICAga2V5LnNoYWRvdy5iaWFzID0gLTAuMDAwNTtcbiAgICB0aGlzLnNjZW5lLmFkZChrZXkpO1xuXG4gICAgY29uc3QgcmltID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoMHhmZmI4NjYsIDAuOTUpO1xuICAgIHJpbS5wb3NpdGlvbi5zZXQoLTEwLCA5LCAtOCk7XG4gICAgdGhpcy5zY2VuZS5hZGQocmltKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHBvb2wgbGlnaHQgb3ZlciB0aGUgdmVsdmV0IGRpY2UgdHJheVxuICAgIGNvbnN0IHRyYXlMaWdodCA9IG5ldyBUSFJFRS5Qb2ludExpZ2h0KDB4ZmZkNzhhLCAxNCwgMTAsIDIpO1xuICAgIHRyYXlMaWdodC5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgMy42LCBUUkFZX0NFTlRFUi56KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0cmF5TGlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRhYmxlQW5kQm9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgdGV4TG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcblxuICAgIC8vIFJpY2ggY2FydmVkIHJvc2V3b29kIHRhYmxldG9wXG4gICAgY29uc3QgdGFibGVUZXggPSB0ZXhMb2FkZXIubG9hZCgnYXNzZXRzL3RleHR1cmVzL3RhYmxlX3dvb2QucG5nJyk7XG4gICAgdGFibGVUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRhYmxlVGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGFibGVUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICB0YWJsZVRleC5yZXBlYXQuc2V0KDMsIDMpO1xuICAgIHRhYmxlVGV4LmFuaXNvdHJvcHkgPSA4O1xuXG4gICAgY29uc3QgdGFibGVHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSg0NiwgNDYpO1xuICAgIHRhYmxlR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCB0YWJsZU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHRhYmxlVGV4LFxuICAgICAgcm91Z2huZXNzOiAwLjUyLFxuICAgICAgbWV0YWxuZXNzOiAwLjA1LFxuICAgIH0pO1xuICAgIGNvbnN0IHRhYmxlTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHRhYmxlR2VvLCB0YWJsZU1hdCk7XG4gICAgdGFibGVNZXNoLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRhYmxlTWVzaC5wb3NpdGlvbi55ID0gLTAuMDE7XG4gICAgdGhpcy5zY2VuZS5hZGQodGFibGVNZXNoKTtcblxuICAgIC8vIFJveWFsIEl2b3J5ICYgR29sZCBCb2FyZCB0b3AgdGV4dHVyZVxuICAgIGNvbnN0IGJvYXJkVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nJyk7XG4gICAgYm9hcmRUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIGJvYXJkVGV4LmFuaXNvdHJvcHkgPSA4O1xuXG4gICAgY29uc3QgYm9hcmRHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeShCT0FSRF9TSVpFLCBCT0FSRF9TSVpFKTtcbiAgICBib2FyZEdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgY29uc3QgYm9hcmRNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBib2FyZFRleCxcbiAgICAgIHJvdWdobmVzczogMC40NCxcbiAgICAgIG1ldGFsbmVzczogMC4wOCxcbiAgICB9KTtcbiAgICBjb25zdCBib2FyZE1lc2ggPSBuZXcgVEhSRUUuTWVzaChib2FyZEdlbywgYm9hcmRNYXQpO1xuICAgIGJvYXJkTWVzaC5wb3NpdGlvbi55ID0gQk9BUkRfU1VSRkFDRV9ZO1xuICAgIGJvYXJkTWVzaC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLmFkZChib2FyZE1lc2gpO1xuXG4gICAgLy8gUmFpc2VkIDNEIGdvbGRlbiBjZW50ZXIgZG9tZSBzdHVkIGluIHRoZSBtaWRkbGUgb2YgdGhlIFZlZWR1XG4gICAgY29uc3Qgc3R1ZEdlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgwLjI0LCAyNCwgMTYsIDAsIE1hdGguUEkgKiAyLCAwLCBNYXRoLlBJICogMC41NSk7XG4gICAgY29uc3Qgc3R1ZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhlOGI5NDgsXG4gICAgICBtZXRhbG5lc3M6IDAuOTIsXG4gICAgICByb3VnaG5lc3M6IDAuMTgsXG4gICAgfSk7XG4gICAgY29uc3Qgc3R1ZCA9IG5ldyBUSFJFRS5NZXNoKHN0dWRHZW8sIHN0dWRNYXQpO1xuICAgIHN0dWQucG9zaXRpb24uc2V0KDAsIEJPQVJEX1NVUkZBQ0VfWSAtIDAuMDIsIDApO1xuICAgIHN0dWQuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5hZGQoc3R1ZCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRGljZVRyYXkoKTogdm9pZCB7XG4gICAgY29uc3QgdHJheUdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgdHJheUdyb3VwLnBvc2l0aW9uLnNldChUUkFZX0NFTlRFUi54LCAwLCBUUkFZX0NFTlRFUi56KTtcblxuICAgIGNvbnN0IHdvb2RNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4M2IxYjBkLFxuICAgICAgcm91Z2huZXNzOiAwLjM4LFxuICAgICAgbWV0YWxuZXNzOiAwLjA4LFxuICAgIH0pO1xuICAgIGNvbnN0IHZlbHZldE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHgxMDI5NjYsXG4gICAgICByb3VnaG5lc3M6IDAuOTIsXG4gICAgICBtZXRhbG5lc3M6IDAuMDIsXG4gICAgfSk7XG4gICAgY29uc3QgYnJhc3NNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4ZTNiNDRjLFxuICAgICAgbWV0YWxuZXNzOiAwLjkyLFxuICAgICAgcm91Z2huZXNzOiAwLjIyLFxuICAgIH0pO1xuXG4gICAgLy8gQmFzZSBib3hcbiAgICBjb25zdCBiYXNlID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDIuOSwgMC4yMiwgMy4zKSwgd29vZE1hdCk7XG4gICAgYmFzZS5wb3NpdGlvbi55ID0gMC4xMTtcbiAgICBiYXNlLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIGJhc2UucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdHJheUdyb3VwLmFkZChiYXNlKTtcblxuICAgIC8vIFZlbHZldCBjdXNoaW9uIGZsb29yXG4gICAgY29uc3QgdmVsdmV0ID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KDIuNDUsIDAuMDYsIDIuODUpLCB2ZWx2ZXRNYXQpO1xuICAgIHZlbHZldC5wb3NpdGlvbi55ID0gMC4yMztcbiAgICB2ZWx2ZXQucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdHJheUdyb3VwLmFkZCh2ZWx2ZXQpO1xuICAgIHRoaXMudHJheUhpdGJveCA9IHZlbHZldDtcblxuICAgIC8vIFJhaXNlZCB3b29kIHJpbSByYWlsc1xuICAgIGNvbnN0IHJhaWxIID0gMC4zNjtcbiAgICBjb25zdCByYWlsVCA9IDAuMjI7XG4gICAgY29uc3QgcmFpbHM6IEFycmF5PFtudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICAgIFswLCAtMS41NCwgMi45LCByYWlsVF0sXG4gICAgICBbMCwgMS41NCwgMi45LCByYWlsVF0sXG4gICAgICBbLTEuMzQsIDAsIHJhaWxULCAyLjg2XSxcbiAgICAgIFsxLjM0LCAwLCByYWlsVCwgMi44Nl0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyeCwgcnosIHJ3LCByZF0gb2YgcmFpbHMpIHtcbiAgICAgIGNvbnN0IHJhaWwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkocncsIHJhaWxILCByZCksIHdvb2RNYXQpO1xuICAgICAgcmFpbC5wb3NpdGlvbi5zZXQocngsIHJhaWxIICogMC41LCByeik7XG4gICAgICByYWlsLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgcmFpbC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIHRyYXlHcm91cC5hZGQocmFpbCk7XG4gICAgfVxuXG4gICAgLy8gNCBCcmFzcyBjb3JuZXIgc3R1ZHMgb24gdHJheVxuICAgIGZvciAoY29uc3Qgc3ggb2YgWy0xLjM0LCAxLjM0XSkge1xuICAgICAgZm9yIChjb25zdCBzeiBvZiBbLTEuNTQsIDEuNTRdKSB7XG4gICAgICAgIGNvbnN0IHBpbiA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgwLjA5LCAxMiwgMTApLCBicmFzc01hdCk7XG4gICAgICAgIHBpbi5wb3NpdGlvbi5zZXQoc3gsIHJhaWxIICsgMC4wMiwgc3opO1xuICAgICAgICB0cmF5R3JvdXAuYWRkKHBpbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zY2VuZS5hZGQodHJheUdyb3VwKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXRsZU1vZGUoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1RpdGxlT3JiaXQgPSBhY3RpdmU7XG4gICAgaWYgKCFhY3RpdmUpIHtcbiAgICAgIHRoaXMucmVzZXRDYW1lcmEoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldENhbWVyYShpbnN0YW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBhc3BlY3QgPSB3aW5kb3cuaW5uZXJXaWR0aCAvIE1hdGgubWF4KHdpbmRvdy5pbm5lckhlaWdodCwgMSk7XG4gICAgY29uc3QgaXNOYXJyb3cgPSBhc3BlY3QgPCAxLjE1O1xuICAgIGNvbnN0IHRhcmdldFggPSBpc05hcnJvdyA/IDAuNSA6IDEuNTU7XG4gICAgY29uc3QgY2FtUG9zID0gaXNOYXJyb3dcbiAgICAgID8gbmV3IFRIUkVFLlZlY3RvcjMoMC41LCAxOS41LCAxNS4yKVxuICAgICAgOiBuZXcgVEhSRUUuVmVjdG9yMygyLjQsIDE1LjgsIDEzLjApO1xuXG4gICAgaWYgKGluc3RhbnQgfHwgIXRoaXMuY29udHJvbHMpIHtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmNvcHkoY2FtUG9zKTtcbiAgICAgIGlmICh0aGlzLmNvbnRyb2xzKSB7XG4gICAgICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCh0YXJnZXRYLCAwLjM1LCAwLjM1KTtcbiAgICAgICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uY29weShjYW1Qb3MpO1xuICAgICAgdGhpcy5jb250cm9scy50YXJnZXQuc2V0KHRhcmdldFgsIDAuMzUsIDAuMzUpO1xuICAgICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlUmVzaXplKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgod2luZG93LmlubmVySGVpZ2h0LCAxKTtcbiAgICB0aGlzLmNhbWVyYS5hc3BlY3QgPSB3IC8gaDtcbiAgICB0aGlzLmNhbWVyYS51cGRhdGVQcm9qZWN0aW9uTWF0cml4KCk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRTaXplKHcsIGgsIGZhbHNlKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBSZWJ1aWxkcyBhbGwgM0QgZ2Vtc3RvbmUgcGF3bnMgZm9yIGEgbmV3IG1hdGNoLlxuICAgKi9cbiAgcHVibGljIHN5bmNOZXdNYXRjaChzdGF0ZTogR2FtZVN0YXRlKTogdm9pZCB7XG4gICAgLy8gQ2xlYXIgcHJldmlvdXMgcGF3bnNcbiAgICBmb3IgKGNvbnN0IHB2IG9mIHRoaXMucGF3bnMudmFsdWVzKCkpIHtcbiAgICAgIHRoaXMucGF3bkdyb3VwLnJlbW92ZShwdi5yb290KTtcbiAgICB9XG4gICAgdGhpcy5wYXducy5jbGVhcigpO1xuXG4gICAgaWYgKCF0aGlzLnBhd25UZW1wbGF0ZSkgcmV0dXJuO1xuXG4gICAgZm9yIChjb25zdCBwaWVjZSBvZiBzdGF0ZS5waWVjZXMpIHtcbiAgICAgIGNvbnN0IHBsYXllciA9IHN0YXRlLnBsYXllcnNbcGllY2UucGxheWVySW5kZXhdO1xuICAgICAgY29uc3QgcGFsID0gR0VNX1BBTEVUVEVTW3BsYXllci5nZW1dO1xuXG4gICAgICBjb25zdCBnZW1NYXQgPSBuZXcgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogbmV3IFRIUkVFLkNvbG9yKHBhbC5oZXgpLFxuICAgICAgICBlbWlzc2l2ZTogbmV3IFRIUkVFLkNvbG9yKHBhbC5lbWlzc2l2ZSksXG4gICAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjQ1LFxuICAgICAgICByb3VnaG5lc3M6IHBhbC5yb3VnaG5lc3MsXG4gICAgICAgIG1ldGFsbmVzczogcGFsLm1ldGFsbmVzcyxcbiAgICAgICAgY2xlYXJjb2F0OiAxLjAsXG4gICAgICAgIGNsZWFyY29hdFJvdWdobmVzczogMC4wNixcbiAgICAgIH0pO1xuXG4gICAgICBjb25zdCByb290ID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgICByb290LnVzZXJEYXRhLnBpZWNlSWQgPSBwaWVjZS5pZDtcblxuICAgICAgY29uc3QgbWFrZVN1YlBhd24gPSAoc2NhbGU6IG51bWJlcik6IFRIUkVFLkdyb3VwID0+IHtcbiAgICAgICAgY29uc3QgY2xvbmUgPSB0aGlzLnBhd25UZW1wbGF0ZSEuY2xvbmUodHJ1ZSk7XG4gICAgICAgIGNsb25lLnNjYWxlLnNldFNjYWxhcihzY2FsZSk7XG4gICAgICAgIGNsb25lLnRyYXZlcnNlKChjaGlsZCkgPT4ge1xuICAgICAgICAgIGlmICgoY2hpbGQgYXMgVEhSRUUuTWVzaCkuaXNNZXNoKSB7XG4gICAgICAgICAgICBjb25zdCBtID0gY2hpbGQgYXMgVEhSRUUuTWVzaDtcbiAgICAgICAgICAgIG0uY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICAgICAgICBtLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgICAgICAgbS51c2VyRGF0YS5waWVjZUlkID0gcGllY2UuaWQ7XG4gICAgICAgICAgICBpZiAobS5uYW1lLmluY2x1ZGVzKCdHZW0nKSkge1xuICAgICAgICAgICAgICBtLm1hdGVyaWFsID0gZ2VtTWF0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybiBjbG9uZTtcbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IHByaW1hcnlNZXNoID0gbWFrZVN1YlBhd24oMC43Nik7XG4gICAgICByb290LmFkZChwcmltYXJ5TWVzaCk7XG5cbiAgICAgIC8vIEpvZHUgdHdpbiAoaGlkZGVuIHVubGVzcyBwaWVjZS5pc0pvZHUpXG4gICAgICBjb25zdCBqb2R1VHdpbiA9IG1ha2VTdWJQYXduKDAuNjgpO1xuICAgICAgam9kdVR3aW4ucG9zaXRpb24uc2V0KDAuMjQsIDAsIDAuMDQpO1xuICAgICAgam9kdVR3aW4udmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQoam9kdVR3aW4pO1xuXG4gICAgICAvLyBHb2xkZW4gSm9kdSBsaW5rIHBlZGVzdGFsIHJpbmdcbiAgICAgIGNvbnN0IGpvZHVSaW5nR2VvID0gbmV3IFRIUkVFLlRvcnVzR2VvbWV0cnkoMC4zMiwgMC4wMzgsIDEyLCAyOCk7XG4gICAgICBqb2R1UmluZ0dlby5yb3RhdGVYKE1hdGguUEkgLyAyKTtcbiAgICAgIGNvbnN0IGpvZHVSaW5nTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6IDB4ZmZkMjYyLFxuICAgICAgICBtZXRhbG5lc3M6IDAuOTIsXG4gICAgICAgIHJvdWdobmVzczogMC4xOCxcbiAgICAgIH0pO1xuICAgICAgY29uc3Qgam9kdVJpbmcgPSBuZXcgVEhSRUUuTWVzaChqb2R1UmluZ0dlbywgam9kdVJpbmdNYXQpO1xuICAgICAgam9kdVJpbmcucG9zaXRpb24uc2V0KDAuMDUsIDAuMDQsIDApO1xuICAgICAgam9kdVJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQoam9kdVJpbmcpO1xuXG4gICAgICAvLyBQYXpoYSBrYWFpIHJpcGUgZ29sZGVuIGNoYXJtIG9yYlxuICAgICAgY29uc3QgcGF6aGFHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC4wODUsIDE0LCAxMik7XG4gICAgICBjb25zdCBwYXpoYU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmYzgzMCxcbiAgICAgICAgZW1pc3NpdmU6IDB4ZmY5OTAwLFxuICAgICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC44NSxcbiAgICAgICAgcm91Z2huZXNzOiAwLjIsXG4gICAgICAgIG1ldGFsbmVzczogMC40LFxuICAgICAgfSk7XG4gICAgICBjb25zdCBwYXpoYUJhZGdlID0gbmV3IFRIUkVFLk1lc2gocGF6aGFHZW8sIHBhemhhTWF0KTtcbiAgICAgIHBhemhhQmFkZ2UucG9zaXRpb24uc2V0KDAuMjIsIDAuOTIsIDApO1xuICAgICAgcGF6aGFCYWRnZS52aXNpYmxlID0gZmFsc2U7XG4gICAgICByb290LmFkZChwYXpoYUJhZGdlKTtcblxuICAgICAgLy8gQ2xpY2thYmxlIGhpZ2hsaWdodCByaW5nXG4gICAgICBjb25zdCByaW5nR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjI4LCAwLjM5LCAyOCk7XG4gICAgICByaW5nR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmUwNzQsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjkyLFxuICAgICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBzZWxlY3RSaW5nID0gbmV3IFRIUkVFLk1lc2gocmluZ0dlbywgcmluZ01hdCk7XG4gICAgICBzZWxlY3RSaW5nLnBvc2l0aW9uLnkgPSAwLjAyNTtcbiAgICAgIHNlbGVjdFJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQoc2VsZWN0UmluZyk7XG5cbiAgICAgIHRoaXMucGF3bkdyb3VwLmFkZChyb290KTtcblxuICAgICAgY29uc3QgcG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgQk9BUkRfU1VSRkFDRV9ZLCAwKTtcbiAgICAgIHRoaXMucGF3bnMuc2V0KHBpZWNlLmlkLCB7XG4gICAgICAgIHBpZWNlSWQ6IHBpZWNlLmlkLFxuICAgICAgICBwbGF5ZXJJbmRleDogcGllY2UucGxheWVySW5kZXgsXG4gICAgICAgIHJvb3QsXG4gICAgICAgIHByaW1hcnlNZXNoLFxuICAgICAgICBqb2R1VHdpbixcbiAgICAgICAgam9kdVJpbmcsXG4gICAgICAgIHBhemhhQmFkZ2UsXG4gICAgICAgIHNlbGVjdFJpbmcsXG4gICAgICAgIGdlbU1hdCxcbiAgICAgICAgY3VycmVudFBvczogcG9zLmNsb25lKCksXG4gICAgICAgIHN0YXJ0UG9zOiBwb3MuY2xvbmUoKSxcbiAgICAgICAgdGFyZ2V0UG9zOiBwb3MuY2xvbmUoKSxcbiAgICAgICAgYW5pbVRpbWU6IDEsXG4gICAgICAgIGFuaW1EdXJhdGlvbjogMC4zNSxcbiAgICAgICAgYW5pbUFyY0hlaWdodDogMC43LFxuICAgICAgICBpc1ZhbGlkVGFyZ2V0OiBmYWxzZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0JvYXJkU3RhdGUoc3RhdGUsIFtdLCB0cnVlKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBTeW5jaHJvbml6ZXMgYWxsIHBhd24gcG9zaXRpb25zLCBKb2R1IHZpc3VhbHMsIFBhemhhIGthYWkgYmFkZ2VzLCBhbmQgdmFsaWQgbW92ZSByaW5ncy5cbiAgICovXG4gIHB1YmxpYyBzeW5jQm9hcmRTdGF0ZShzdGF0ZTogR2FtZVN0YXRlLCB2YWxpZE1vdmVzOiBNb3ZlT3B0aW9uW10sIGluc3RhbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFN0YXRlID0gc3RhdGU7XG4gICAgdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgbSBvZiB2YWxpZE1vdmVzKSB7XG4gICAgICB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLnNldChtLnBpZWNlSWQsIG0pO1xuICAgIH1cblxuICAgIC8vIEdyb3VwIHZpc2libGUgcGllY2VzIGJ5IHZpc3VhbCBjZWxsIGtleSBzbyBjby1sb2NhdGVkIHBhd25zIGZhbiBvdXQgbmVhdGx5XG4gICAgY29uc3QgY2VsbEdyb3VwcyA9IG5ldyBNYXA8c3RyaW5nLCBQaWVjZVtdPigpO1xuICAgIGNvbnN0IHZlZWR1Q291bnRzID0gbmV3IE1hcDxudW1iZXIsIG51bWJlcj4oKTtcbiAgICBjb25zdCBmaW5pc2hDb3VudHMgPSBuZXcgTWFwPG51bWJlciwgbnVtYmVyPigpO1xuXG4gICAgZm9yIChjb25zdCBwYyBvZiBzdGF0ZS5waWVjZXMpIHtcbiAgICAgIGNvbnN0IHB2ID0gdGhpcy5wYXducy5nZXQocGMuaWQpO1xuICAgICAgaWYgKCFwdikgY29udGludWU7XG5cbiAgICAgIGlmIChwYy5tZXJnZWQpIHtcbiAgICAgICAgcHYucm9vdC52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIHB2LmlzVmFsaWRUYXJnZXQgPSBmYWxzZTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwdi5yb290LnZpc2libGUgPSB0cnVlO1xuXG4gICAgICAvLyBVcGRhdGUgSm9kdSBhcHBlYXJhbmNlXG4gICAgICBpZiAocGMuaXNKb2R1KSB7XG4gICAgICAgIHB2LnByaW1hcnlNZXNoLnNjYWxlLnNldFNjYWxhcigwLjY4KTtcbiAgICAgICAgcHYucHJpbWFyeU1lc2gucG9zaXRpb24uc2V0KC0wLjE2LCAwLCAtMC4wMyk7XG4gICAgICAgIHB2LmpvZHVUd2luLnBvc2l0aW9uLnNldCgwLjE2LCAwLCAwLjAzKTtcbiAgICAgICAgcHYuam9kdVR3aW4udmlzaWJsZSA9IHRydWU7XG4gICAgICAgIHB2LmpvZHVSaW5nLnZpc2libGUgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcHYucHJpbWFyeU1lc2guc2NhbGUuc2V0U2NhbGFyKDAuNzYpO1xuICAgICAgICBwdi5wcmltYXJ5TWVzaC5wb3NpdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICAgIHB2LmpvZHVUd2luLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgcHYuam9kdVJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBQYXpoYSBrYWFpIGJhZGdlIChuZWFyaW5nIHZpY3RvcnkpXG4gICAgICBwdi5wYXpoYUJhZGdlLnZpc2libGUgPSBwYy5zdGVwID49IFNURVBfUEFaSEFfS0FBSSAmJiBwYy5zdGVwIDwgU1RFUF9QQVpIVVRIQUw7XG5cbiAgICAgIC8vIFZhbGlkIG1vdmUgcmluZ1xuICAgICAgY29uc3QgaXNWYWxpZCA9IHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuaGFzKHBjLmlkKTtcbiAgICAgIHB2LmlzVmFsaWRUYXJnZXQgPSBpc1ZhbGlkO1xuICAgICAgcHYuc2VsZWN0UmluZy52aXNpYmxlID0gaXNWYWxpZDtcblxuICAgICAgaWYgKHBjLnN0ZXAgPT09IFNURVBfVkVFRFUpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHZlZWR1Q291bnRzLmdldChwYy5wbGF5ZXJJbmRleCkgPz8gMDtcbiAgICAgICAgdmVlZHVDb3VudHMuc2V0KHBjLnBsYXllckluZGV4LCBzbG90ICsgMSk7XG4gICAgICAgIGNvbnN0IHNpZGUgPSBzdGF0ZS5wbGF5ZXJzW3BjLnBsYXllckluZGV4XS5zaWRlO1xuICAgICAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhzaWRlLCBTVEVQX1ZFRURVLCBzbG90KTtcbiAgICAgICAgdGhpcy5zZXRQYXduVGFyZ2V0KHB2LCB3cC54LCBCT0FSRF9TVVJGQUNFX1ksIHdwLnosIGluc3RhbnQsIDEuMyk7XG4gICAgICB9IGVsc2UgaWYgKHBjLnN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSBmaW5pc2hDb3VudHMuZ2V0KHBjLnBsYXllckluZGV4KSA/PyAwO1xuICAgICAgICBmaW5pc2hDb3VudHMuc2V0KHBjLnBsYXllckluZGV4LCBzbG90ICsgKHBjLmlzSm9kdSA/IDIgOiAxKSk7XG4gICAgICAgIGNvbnN0IHNpZGUgPSBzdGF0ZS5wbGF5ZXJzW3BjLnBsYXllckluZGV4XS5zaWRlO1xuICAgICAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhzaWRlLCBTVEVQX1BBWkhVVEhBTCwgc2xvdCk7XG4gICAgICAgIHRoaXMuc2V0UGF3blRhcmdldChwdiwgd3AueCwgQk9BUkRfU1VSRkFDRV9ZLCB3cC56LCBpbnN0YW50LCAxLjUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc2lkZSA9IHN0YXRlLnBsYXllcnNbcGMucGxheWVySW5kZXhdLnNpZGU7XG4gICAgICAgIC8vIERva2t1IGlzIHZpc3VhbGx5IHBlci1wbGF5ZXIgY29ybmVyIGV2ZW4gdGhvdWdoIGxvZ2ljYWxseSBzaGFyZWRcbiAgICAgICAgY29uc3QgdmlzS2V5ID0gcGMuc3RlcCA9PT0gU1RFUF9ET0tLVSA/IGBET0tLVV9WSVNfJHtzaWRlfWAgOiBnZXRTcXVhcmVLZXkoc2lkZSwgcGMuc3RlcCk7XG4gICAgICAgIGNvbnN0IGxpc3QgPSBjZWxsR3JvdXBzLmdldCh2aXNLZXkpID8/IFtdO1xuICAgICAgICBsaXN0LnB1c2gocGMpO1xuICAgICAgICBjZWxsR3JvdXBzLnNldCh2aXNLZXksIGxpc3QpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZhbiBvdXQgY28tbG9jYXRlZCBwaWVjZXMgb24gYm9hcmQgc3F1YXJlc1xuICAgIGZvciAoY29uc3QgbGlzdCBvZiBjZWxsR3JvdXBzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBuID0gbGlzdC5sZW5ndGg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgICAgICBjb25zdCBwYyA9IGxpc3RbaV07XG4gICAgICAgIGNvbnN0IHB2ID0gdGhpcy5wYXducy5nZXQocGMuaWQpITtcbiAgICAgICAgY29uc3Qgc2lkZSA9IHN0YXRlLnBsYXllcnNbcGMucGxheWVySW5kZXhdLnNpZGU7XG4gICAgICAgIGNvbnN0IGJhc2UgPSBnZXRTdGVwV29ybGRQb3Moc2lkZSwgcGMuc3RlcCwgMCk7XG4gICAgICAgIGxldCBveCA9IDA7XG4gICAgICAgIGxldCBveiA9IDA7XG4gICAgICAgIGlmIChuID09PSAyKSB7XG4gICAgICAgICAgb3ggPSAoaSA9PT0gMCA/IC0xIDogMSkgKiAwLjIyO1xuICAgICAgICB9IGVsc2UgaWYgKG4gPiAyKSB7XG4gICAgICAgICAgY29uc3QgYW5nID0gKGkgLyBuKSAqIE1hdGguUEkgKiAyO1xuICAgICAgICAgIGNvbnN0IHJhZCA9IDAuMjQ7XG4gICAgICAgICAgb3ggPSBNYXRoLmNvcyhhbmcpICogcmFkO1xuICAgICAgICAgIG96ID0gTWF0aC5zaW4oYW5nKSAqIHJhZDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNldFBhd25UYXJnZXQocHYsIGJhc2UueCArIG94LCBCT0FSRF9TVVJGQUNFX1ksIGJhc2UueiArIG96LCBpbnN0YW50LCAwLjcyKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmRlc3RNYXJrZXIudmlzaWJsZSA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRQYXduVGFyZ2V0KFxuICAgIHB2OiBQYXduVmlzdWFsLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgejogbnVtYmVyLFxuICAgIGluc3RhbnQ6IGJvb2xlYW4sXG4gICAgYXJjSGVpZ2h0OiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IG5ldyBUSFJFRS5WZWN0b3IzKHgsIHksIHopO1xuICAgIGlmIChpbnN0YW50KSB7XG4gICAgICBwdi5jdXJyZW50UG9zLmNvcHkobmV4dCk7XG4gICAgICBwdi5zdGFydFBvcy5jb3B5KG5leHQpO1xuICAgICAgcHYudGFyZ2V0UG9zLmNvcHkobmV4dCk7XG4gICAgICBwdi5hbmltVGltZSA9IDE7XG4gICAgICBwdi5yb290LnBvc2l0aW9uLmNvcHkobmV4dCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChwdi50YXJnZXRQb3MuZGlzdGFuY2VUb1NxdWFyZWQobmV4dCkgPiAwLjAwMikge1xuICAgICAgcHYuc3RhcnRQb3MuY29weShwdi5jdXJyZW50UG9zKTtcbiAgICAgIHB2LnRhcmdldFBvcy5jb3B5KG5leHQpO1xuICAgICAgcHYuYW5pbVRpbWUgPSAwO1xuICAgICAgcHYuYW5pbUR1cmF0aW9uID0gMC4zNDtcbiAgICAgIHB2LmFuaW1BcmNIZWlnaHQgPSBhcmNIZWlnaHQ7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFBsYXlzIGEgcGh5c2ljYWwgM0QgYnJhc3MgZGhheWFrYXR0YWkgdHVtYmxlIGFuaW1hdGlvbiBsYW5kaW5nIG9uIGV4YWN0IHBpcCBmYWNlcyFcbiAgICovXG4gIHB1YmxpYyBhbmltYXRlRGljZVJvbGwocmVzdWx0OiBEaWNlUm9sbFJlc3VsdCwgb25Db21wbGV0ZTogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kaWVNZXNoQSB8fCAhdGhpcy5kaWVNZXNoQikge1xuICAgICAgb25Db21wbGV0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGZhY2VUb1JvdFggPSAocGlwczogMCB8IDEgfCAyIHwgMyk6IG51bWJlciA9PiB7XG4gICAgICBzd2l0Y2ggKHBpcHMpIHtcbiAgICAgICAgY2FzZSAwOiByZXR1cm4gMDtcbiAgICAgICAgY2FzZSAxOiByZXR1cm4gTWF0aC5QSSAvIDI7XG4gICAgICAgIGNhc2UgMjogcmV0dXJuIE1hdGguUEk7XG4gICAgICAgIGNhc2UgMzogcmV0dXJuIC1NYXRoLlBJIC8gMjtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgY29uc3Qgc3BpbnMgPSBNYXRoLlBJICogNjtcbiAgICB0aGlzLmRpY2VBbmltID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjcyLFxuICAgICAgcmVzdWx0LFxuICAgICAgc3RhcnRQb3NBOiBuZXcgVEhSRUUuVmVjdG9yMyhUUkFZX0NFTlRFUi54IC0gMC4zLCBUUkFZX0NFTlRFUi55ICsgMi41LCBUUkFZX0NFTlRFUi56IC0gMC43NSksXG4gICAgICBlbmRQb3NBOiBuZXcgVEhSRUUuVmVjdG9yMyhUUkFZX0NFTlRFUi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yMiwgVFJBWV9DRU5URVIueSArIDAuMjcsIFRSQVlfQ0VOVEVSLnogLSAwLjUyKSxcbiAgICAgIHN0YXJ0UG9zQjogbmV3IFRIUkVFLlZlY3RvcjMoVFJBWV9DRU5URVIueCArIDAuMywgVFJBWV9DRU5URVIueSArIDIuNywgVFJBWV9DRU5URVIueiArIDAuNzUpLFxuICAgICAgZW5kUG9zQjogbmV3IFRIUkVFLlZlY3RvcjMoVFJBWV9DRU5URVIueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjIsIFRSQVlfQ0VOVEVSLnkgKyAwLjI3LCBUUkFZX0NFTlRFUi56ICsgMC41MiksXG4gICAgICB0YXJnZXRSb3RYQTogc3BpbnMgKyBmYWNlVG9Sb3RYKHJlc3VsdC5kaWVBKSxcbiAgICAgIHRhcmdldFJvdFhCOiBzcGlucyArIGZhY2VUb1JvdFgocmVzdWx0LmRpZUIpLFxuICAgICAgdGFyZ2V0Um90WUE6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDUsXG4gICAgICB0YXJnZXRSb3RZQjogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40NSxcbiAgICAgIG9uQ29tcGxldGUsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBpc0RpY2VBbmltYXRpbmcoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuZGljZUFuaW0uYWN0aXZlO1xuICB9XG5cbiAgLyoqXG4gICAqIFNwYXducyBhIGdvbGRlbi9ydWJ5IGNlbGVicmF0aW9uIHBhcnRpY2xlIGJ1cnN0IGF0IGEgYm9hcmQgc3F1YXJlIVxuICAgKi9cbiAgcHVibGljIHNwYXduQnVyc3RBdChzaWRlOiAwIHwgMSB8IDIgfCAzLCBzdGVwOiBudW1iZXIsIGNvbG9ySGV4OiBudW1iZXIsIGNvdW50ID0gMTgpOiB2b2lkIHtcbiAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhzaWRlLCBzdGVwLCAwKTtcbiAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuT2N0YWhlZHJvbkdlb21ldHJ5KDAuMDksIDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6IGNvbG9ySGV4LCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMSB9KTtcbiAgICAgIGNvbnN0IG1lc2ggPSBuZXcgVEhSRUUuTWVzaChnZW8sIG1hdCk7XG4gICAgICBtZXNoLnBvc2l0aW9uLnNldCh3cC54LCBCT0FSRF9TVVJGQUNFX1kgKyAwLjQ1LCB3cC56KTtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDEuNCArIE1hdGgucmFuZG9tKCkgKiAyLjQ7XG4gICAgICBjb25zdCB2ZWwgPSBuZXcgVEhSRUUuVmVjdG9yMyhNYXRoLmNvcyhhbmcpICogc3BkLCAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi40LCBNYXRoLnNpbihhbmcpICogc3BkKTtcbiAgICAgIHRoaXMucGFydGljbGVHcm91cC5hZGQobWVzaCk7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHsgbWVzaCwgdmVsLCBsaWZlOiAwLCBtYXhMaWZlOiAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQb2ludGVyTkRDKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMucG9pbnRlci54ID0gKChjbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogMiAtIDE7XG4gICAgdGhpcy5wb2ludGVyLnkgPSAtKChjbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogMiArIDE7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhvdmVyKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRTdGF0ZSB8fCB0aGlzLmN1cnJlbnRTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5ob3ZlcmVkUGllY2VJZCA9IG51bGw7XG4gICAgICB0aGlzLmRlc3RNYXJrZXIudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2dyYWInO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZ2V0UG9pbnRlck5EQyhjbGllbnRYLCBjbGllbnRZKTtcbiAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKHRoaXMucG9pbnRlciwgdGhpcy5jYW1lcmEpO1xuXG4gICAgY29uc3QgaGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdHModGhpcy5wYXduR3JvdXAuY2hpbGRyZW4sIHRydWUpO1xuICAgIGxldCBmb3VuZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGggb2YgaGl0cykge1xuICAgICAgY29uc3QgcGlkID0gaC5vYmplY3QudXNlckRhdGE/LnBpZWNlSWQgYXMgc3RyaW5nIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKHBpZCAmJiB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLmhhcyhwaWQpKSB7XG4gICAgICAgIGZvdW5kSWQgPSBwaWQ7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaG92ZXJlZFBpZWNlSWQgPSBmb3VuZElkO1xuXG4gICAgaWYgKGZvdW5kSWQpIHtcbiAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdwb2ludGVyJztcbiAgICAgIGNvbnN0IG1vdmUgPSB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLmdldChmb3VuZElkKSE7XG4gICAgICBjb25zdCBwbGF5ZXIgPSB0aGlzLmN1cnJlbnRTdGF0ZS5wbGF5ZXJzW3RoaXMuY3VycmVudFN0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleF07XG4gICAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhwbGF5ZXIuc2lkZSwgbW92ZS50b1N0ZXAsIDApO1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnBvc2l0aW9uLnNldCh3cC54LCBCT0FSRF9TVVJGQUNFX1kgKyAwLjAzLCB3cC56KTtcbiAgICAgIGlmIChtb3ZlLndpbGxDdXQpIHtcbiAgICAgICAgdGhpcy5kZXN0TWFya2VyTWF0LmNvbG9yLnNldEhleCgweGZmNGM0Yyk7XG4gICAgICB9IGVsc2UgaWYgKG1vdmUuaXNGaW5pc2gpIHtcbiAgICAgICAgdGhpcy5kZXN0TWFya2VyTWF0LmNvbG9yLnNldEhleCgweGZmZDY1Yyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRlc3RNYXJrZXJNYXQuY29sb3Iuc2V0SGV4KDB4NTJlMDdhKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIC8vIENoZWNrIGRpY2UgdHJheSBob3ZlclxuICAgICAgaWYgKHRoaXMudHJheUhpdGJveCAmJiB0aGlzLmN1cnJlbnRTdGF0ZS5waGFzZSA9PT0gJ3JvbGxpbmcnKSB7XG4gICAgICAgIGNvbnN0IHRyYXlIaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0KHRoaXMudHJheUhpdGJveCwgZmFsc2UpO1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSB0cmF5SGl0cy5sZW5ndGggPiAwID8gJ3BvaW50ZXInIDogJ2dyYWInO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2dyYWInO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2xpY2soY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFN0YXRlIHx8IHRoaXMuY3VycmVudFN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLmdldFBvaW50ZXJOREMoY2xpZW50WCwgY2xpZW50WSk7XG4gICAgdGhpcy5yYXljYXN0ZXIuc2V0RnJvbUNhbWVyYSh0aGlzLnBvaW50ZXIsIHRoaXMuY2FtZXJhKTtcblxuICAgIC8vIDEuIENoZWNrIHZhbGlkIHBhd25zXG4gICAgY29uc3QgcGF3bkhpdHMgPSB0aGlzLnJheWNhc3Rlci5pbnRlcnNlY3RPYmplY3RzKHRoaXMucGF3bkdyb3VwLmNoaWxkcmVuLCB0cnVlKTtcbiAgICBmb3IgKGNvbnN0IGggb2YgcGF3bkhpdHMpIHtcbiAgICAgIGNvbnN0IHBpZCA9IGgub2JqZWN0LnVzZXJEYXRhPy5waWVjZUlkIGFzIHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChwaWQgJiYgdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5oYXMocGlkKSkge1xuICAgICAgICB0aGlzLm9uUGllY2VDbGlja2VkPy4ocGlkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIDNEIGRpY2UgdHJheSBjbGljayB3aGVuIGluIHJvbGxpbmcgcGhhc2VcbiAgICBpZiAodGhpcy50cmF5SGl0Ym94ICYmIHRoaXMuY3VycmVudFN0YXRlLnBoYXNlID09PSAncm9sbGluZycpIHtcbiAgICAgIGNvbnN0IHRyYXlIaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0KHRoaXMudHJheUhpdGJveCwgZmFsc2UpO1xuICAgICAgaWYgKHRyYXlIaXRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5vbkRpY2VUcmF5Q2xpY2tlZD8uKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lQWNjdW0gKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgc2NlbmljIGNhbWVyYSBkcmlmdCBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5pc1RpdGxlT3JiaXQpIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gdGhpcy50aW1lQWNjdW0gKiAwLjE0O1xuICAgICAgY29uc3QgcmFkaXVzID0gMTguMDtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldChNYXRoLnNpbihhbmdsZSkgKiByYWRpdXMsIDEzLjgsIE1hdGguY29zKGFuZ2xlKSAqIHJhZGl1cyk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMC40LCAwLjM1LCAwKTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuXG4gICAgLy8gVXBkYXRlIHBhd24gaG9wIGFuaW1hdGlvbnMgJiB2YWxpZCBoaWdobGlnaHQgcHVsc2VzXG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy50aW1lQWNjdW0gKiA2LjApICogMC4xO1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYXducy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHB2LmFuaW1UaW1lIDwgMSkge1xuICAgICAgICBwdi5hbmltVGltZSA9IE1hdGgubWluKDEsIHB2LmFuaW1UaW1lICsgZHQgLyBwdi5hbmltRHVyYXRpb24pO1xuICAgICAgICBjb25zdCB0ID0gcHYuYW5pbVRpbWU7XG4gICAgICAgIGNvbnN0IGVhc2UgPSB0IDwgMC41ID8gMiAqIHQgKiB0IDogMSAtIE1hdGgucG93KC0yICogdCArIDIsIDIpIC8gMjtcbiAgICAgICAgcHYuY3VycmVudFBvcy5sZXJwVmVjdG9ycyhwdi5zdGFydFBvcywgcHYudGFyZ2V0UG9zLCBlYXNlKTtcbiAgICAgICAgY29uc3QgYXJjID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogcHYuYW5pbUFyY0hlaWdodDtcbiAgICAgICAgcHYucm9vdC5wb3NpdGlvbi5zZXQocHYuY3VycmVudFBvcy54LCBwdi5jdXJyZW50UG9zLnkgKyBhcmMsIHB2LmN1cnJlbnRQb3Mueik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBob3ZlckxpZnQgPSBwdi5waWVjZUlkID09PSB0aGlzLmhvdmVyZWRQaWVjZUlkID8gMC4xNCA6IDA7XG4gICAgICAgIHB2LnJvb3QucG9zaXRpb24uc2V0KHB2LmN1cnJlbnRQb3MueCwgcHYuY3VycmVudFBvcy55ICsgaG92ZXJMaWZ0LCBwdi5jdXJyZW50UG9zLnopO1xuICAgICAgfVxuXG4gICAgICBpZiAocHYuc2VsZWN0UmluZy52aXNpYmxlKSB7XG4gICAgICAgIHB2LnNlbGVjdFJpbmcuc2NhbGUuc2V0U2NhbGFyKHB1bHNlKTtcbiAgICAgIH1cbiAgICAgIGlmIChwdi5wYXpoYUJhZGdlLnZpc2libGUpIHtcbiAgICAgICAgcHYucGF6aGFCYWRnZS5wb3NpdGlvbi55ID0gMC45MCArIE1hdGguc2luKHRoaXMudGltZUFjY3VtICogNC4wKSAqIDAuMDY7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGVzdE1hcmtlci52aXNpYmxlKSB7XG4gICAgICB0aGlzLmRlc3RNYXJrZXIuc2NhbGUuc2V0U2NhbGFyKDEgKyBNYXRoLnNpbih0aGlzLnRpbWVBY2N1bSAqIDcuNSkgKiAwLjEyKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgM0QgYnJhc3MgZGljZSByb2xsIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLmRpY2VBbmltLmFjdGl2ZSAmJiB0aGlzLmRpZU1lc2hBICYmIHRoaXMuZGllTWVzaEIpIHtcbiAgICAgIHRoaXMuZGljZUFuaW0uZWxhcHNlZCArPSBkdDtcbiAgICAgIGNvbnN0IHUgPSBNYXRoLm1pbigxLCB0aGlzLmRpY2VBbmltLmVsYXBzZWQgLyB0aGlzLmRpY2VBbmltLmR1cmF0aW9uKTtcbiAgICAgIGNvbnN0IGVhc2VPdXQgPSAxIC0gTWF0aC5wb3coMSAtIHUsIDMpO1xuICAgICAgY29uc3QgYm91bmNlID0gTWF0aC5hYnMoTWF0aC5zaW4odSAqIE1hdGguUEkgKiAyLjUpKSAqICgxIC0gdSkgKiAxLjE1O1xuXG4gICAgICB0aGlzLmRpZU1lc2hBLnBvc2l0aW9uLmxlcnBWZWN0b3JzKHRoaXMuZGljZUFuaW0uc3RhcnRQb3NBLCB0aGlzLmRpY2VBbmltLmVuZFBvc0EsIGVhc2VPdXQpO1xuICAgICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi55ICs9IGJvdW5jZTtcbiAgICAgIHRoaXMuZGllTWVzaEEucm90YXRpb24uc2V0KFxuICAgICAgICB0aGlzLmRpY2VBbmltLnRhcmdldFJvdFhBICogZWFzZU91dCxcbiAgICAgICAgdGhpcy5kaWNlQW5pbS50YXJnZXRSb3RZQSAqIGVhc2VPdXQgKyAoMSAtIGVhc2VPdXQpICogNC4yLFxuICAgICAgICAoMSAtIGVhc2VPdXQpICogMi40XG4gICAgICApO1xuXG4gICAgICB0aGlzLmRpZU1lc2hCLnBvc2l0aW9uLmxlcnBWZWN0b3JzKHRoaXMuZGljZUFuaW0uc3RhcnRQb3NCLCB0aGlzLmRpY2VBbmltLmVuZFBvc0IsIGVhc2VPdXQpO1xuICAgICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi55ICs9IGJvdW5jZSAqIDEuMTtcbiAgICAgIHRoaXMuZGllTWVzaEIucm90YXRpb24uc2V0KFxuICAgICAgICB0aGlzLmRpY2VBbmltLnRhcmdldFJvdFhCICogZWFzZU91dCxcbiAgICAgICAgdGhpcy5kaWNlQW5pbS50YXJnZXRSb3RZQiAqIGVhc2VPdXQgLSAoMSAtIGVhc2VPdXQpICogMy44LFxuICAgICAgICAtKDEgLSBlYXNlT3V0KSAqIDIuMVxuICAgICAgKTtcblxuICAgICAgaWYgKHUgPj0gMSkge1xuICAgICAgICB0aGlzLmRpY2VBbmltLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICBjb25zdCBjYiA9IHRoaXMuZGljZUFuaW0ub25Db21wbGV0ZTtcbiAgICAgICAgdGhpcy5kaWNlQW5pbS5vbkNvbXBsZXRlID0gbnVsbDtcbiAgICAgICAgY2I/LigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBidXJzdCBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVHcm91cC5yZW1vdmUocC5tZXNoKTtcbiAgICAgICAgKHAubWVzaC5tYXRlcmlhbCBhcyBUSFJFRS5NYXRlcmlhbCkuZGlzcG9zZSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52ZWwueSAtPSA3LjggKiBkdDtcbiAgICAgIHAubWVzaC5wb3NpdGlvbi5hZGRTY2FsZWRWZWN0b3IocC52ZWwsIGR0KTtcbiAgICAgIHAubWVzaC5yb3RhdGlvbi54ICs9IDUgKiBkdDtcbiAgICAgIHAubWVzaC5yb3RhdGlvbi55ICs9IDQgKiBkdDtcbiAgICAgIChwLm1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLm9wYWNpdHkgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zY2VuZSwgdGhpcy5jYW1lcmEpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5jb250cm9scy5kaXNwb3NlKCk7XG4gICAgdGhpcy5yZW5kZXJlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBHYW1lU3RhdGUsXG4gIEdFTV9DT0xPUl9MSVNULFxuICBHRU1fUEFMRVRURVMsXG4gIEdlbUNvbG9ySWQsXG4gIFBsYXllclNldHVwLFxuICBUSFJPV19WQUxVRVMsXG4gIFRocm93VmFsdWUsXG59IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0U2lkZXNGb3JQbGF5ZXJDb3VudCB9IGZyb20gJy4vYm9hcmQnO1xuaW1wb3J0IHtcbiAgY2FuQnJpbmdBbGxTaXhPdXQsXG4gIGdldEpvZHVPcHRpb25zLFxuICB0b3RhbFRhbGx5Q291bnQsXG59IGZyb20gJy4vcnVsZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydE1hdGNoOiAoc2V0dXBzOiBQbGF5ZXJTZXR1cFtdKSA9PiB2b2lkO1xuICBvblJvbGxEaWNlOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVRocm93OiAodmFsOiBUaHJvd1ZhbHVlKSA9PiB2b2lkO1xuICBvblVuZG86ICgpID0+IHZvaWQ7XG4gIG9uUmVkbzogKCkgPT4gdm9pZDtcbiAgb25OZXh0OiAoKSA9PiB2b2lkO1xuICBvbkJyaW5nQWxsU2l4OiAoKSA9PiB2b2lkO1xuICBvbkZvcm1Kb2R1OiAocGllY2VJZEE6IHN0cmluZywgcGllY2VJZEI6IHN0cmluZywgc3RlcDogbnVtYmVyKSA9PiB2b2lkO1xuICBvblJlc2V0VmlldzogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVBdWRpbzogKCkgPT4gYm9vbGVhbjtcbiAgb25SZW1hdGNoOiAoKSA9PiB2b2lkO1xuICBvbk9wZW5TZXR1cDogKCkgPT4gdm9pZDtcbiAgb25VaUNsaWNrOiAoKSA9PiB2b2lkO1xufVxuXG5jb25zdCBERUZBVUxUX0dFTVM6IEdlbUNvbG9ySWRbXSA9IFsnYmx1ZScsICdhbWJlcicsICdyZWQnLCAnbGF2ZW5kZXInXTtcbmNvbnN0IFNJREVfTkFNRVMgPSBbJ1NvdXRoJywgJ1dlc3QnLCAnTm9ydGgnLCAnRWFzdCddO1xuXG5leHBvcnQgY2xhc3MgRGhheWFtVUkge1xuICBwcml2YXRlIHBsYXllckNvdW50OiAyIHwgMyB8IDQgPSAzO1xuICBwcml2YXRlIHNlYXRDb25maWdzOiBBcnJheTx7IGlzQUk6IGJvb2xlYW47IGdlbTogR2VtQ29sb3JJZCB9PiA9IFtcbiAgICB7IGlzQUk6IGZhbHNlLCBnZW06IERFRkFVTFRfR0VNU1swXSB9LFxuICAgIHsgaXNBSTogdHJ1ZSwgIGdlbTogREVGQVVMVF9HRU1TWzFdIH0sXG4gICAgeyBpc0FJOiB0cnVlLCAgZ2VtOiBERUZBVUxUX0dFTVNbMl0gfSxcbiAgICB7IGlzQUk6IHRydWUsICBnZW06IERFRkFVTFRfR0VNU1szXSB9LFxuICBdO1xuXG4gIC8vIERPTSByZWZzXG4gIHByaXZhdGUgaHVkUm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcm9vdCcpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBydWxlc092ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncnVsZXMtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW92ZXJsYXknKSE7XG4gIHByaXZhdGUgaW5HYW1lRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbi1nYW1lLWRvY2snKSE7XG4gIHByaXZhdGUgcGxheWVyQ291bnRSb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheWVyLWNvdW50LXJvdycpITtcbiAgcHJpdmF0ZSBzZWF0TGlzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzZWF0LWxpc3QnKSE7XG4gIHByaXZhdGUgcGxheWVyU2NvcmVzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheWVyLXNjb3JlcycpITtcbiAgcHJpdmF0ZSBzdGF0dXNCYW5uZXJFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0dXMtYmFubmVyJykhO1xuICBwcml2YXRlIHJvbGxUcmF5RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm9sbC10cmF5JykhO1xuICBwcml2YXRlIHJvbGxUcmF5VGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb2xsLXRyYXktdGl0bGUnKSE7XG4gIHByaXZhdGUgcm9sbFJlc3VsdFJvd0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JvbGwtcmVzdWx0LXJvdycpITtcbiAgcHJpdmF0ZSB0YWxseUdyaWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YWxseS1ncmlkJykhO1xuICBwcml2YXRlIHNwZWNpYWxBY3Rpb25zRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3BlY2lhbC1hY3Rpb25zJykhO1xuICBwcml2YXRlIGJ0blVuZG8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVuZG8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZWRvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZWRvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkF1ZGlvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hdWRpbycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktdGl0bGUnKSE7XG4gIHByaXZhdGUgdmljdG9yeVN1YnRpdGxlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zdWJ0aXRsZScpITtcbiAgcHJpdmF0ZSBib3R0b21IaW50RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm90dG9tLWhpbnQnKSE7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYjogVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLnJlbmRlclNldHVwU2VhdHMoKTtcbiAgICBpZiAod2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgICAgdGhpcy5ib3R0b21IaW50RWwudGV4dENvbnRlbnQgPSAnRHJhZyB0byBvcmJpdCBcdTAwQjcgUGluY2ggdG8gem9vbSBcdTAwQjcgVGFwIHBhd25zIHRvIG1vdmUnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBQbGF5ZXIgY291bnQgc2VsZWN0b3JcbiAgICB0aGlzLnBsYXllckNvdW50Um93LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY291bnQtYnRuJykuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICAgIGNvbnN0IGNudCA9IE51bWJlcihidG4uZGF0YXNldC5jb3VudCkgYXMgMiB8IDMgfCA0O1xuICAgICAgICB0aGlzLnBsYXllckNvdW50ID0gY250O1xuICAgICAgICB0aGlzLnBsYXllckNvdW50Um93LnF1ZXJ5U2VsZWN0b3JBbGwoJy5jb3VudC1idG4nKS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICAgICAgYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiID09PSBidG4pO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5yZW5kZXJTZXR1cFNlYXRzKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQtZ2FtZScpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uU3RhcnRNYXRjaCh0aGlzLmdldEN1cnJlbnRTZXR1cHMoKSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJ1bGVzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMucnVsZXNPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1ydWxlcycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLnJ1bGVzT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQtdmlldycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLmNiLm9uUmVzZXRWaWV3KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkF1ZGlvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmNiLm9uVG9nZ2xlQXVkaW8oKTtcbiAgICAgIHRoaXMuYnRuQXVkaW8udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yb2xsVHJheUVsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnJvbGxUcmF5RWwuY2xhc3NMaXN0LmNvbnRhaW5zKCdkaXNhYmxlZCcpKSB7XG4gICAgICAgIHRoaXMuY2Iub25Sb2xsRGljZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5yb2xsVHJheUVsLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSAmJiAhdGhpcy5yb2xsVHJheUVsLmNsYXNzTGlzdC5jb250YWlucygnZGlzYWJsZWQnKSkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2Iub25Sb2xsRGljZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idG5VbmRvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblVuZG8oKSk7XG4gICAgdGhpcy5idG5SZWRvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblJlZG8oKSk7XG4gICAgdGhpcy5idG5OZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk5leHQoKSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlbWF0Y2gnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vblJlbWF0Y2goKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2V0dXAnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5jYi5vbk9wZW5TZXR1cCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRTZXR1cHMoKTogUGxheWVyU2V0dXBbXSB7XG4gICAgY29uc3Qgc2lkZXMgPSBnZXRTaWRlc0ZvclBsYXllckNvdW50KHRoaXMucGxheWVyQ291bnQpO1xuICAgIHJldHVybiBzaWRlcy5tYXAoKHNpZGUsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gdGhpcy5zZWF0Q29uZmlnc1tpZHhdO1xuICAgICAgY29uc3QgcGFsID0gR0VNX1BBTEVUVEVTW2NmZy5nZW1dO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgc2lkZSxcbiAgICAgICAgbmFtZTogY2ZnLmlzQUkgPyBgJHtwYWwubGFiZWx9IEFJYCA6IGAke3BhbC5sYWJlbH1gLFxuICAgICAgICBnZW06IGNmZy5nZW0sXG4gICAgICAgIGlzQUk6IGNmZy5pc0FJLFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2V0dXBTZWF0cygpOiB2b2lkIHtcbiAgICBjb25zdCBzaWRlcyA9IGdldFNpZGVzRm9yUGxheWVyQ291bnQodGhpcy5wbGF5ZXJDb3VudCk7XG4gICAgdGhpcy5zZWF0TGlzdC5pbm5lckhUTUwgPSAnJztcblxuICAgIHNpZGVzLmZvckVhY2goKHNpZGUsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY2ZnID0gdGhpcy5zZWF0Q29uZmlnc1tpZHhdO1xuICAgICAgY29uc3QgcGFsID0gR0VNX1BBTEVUVEVTW2NmZy5nZW1dO1xuXG4gICAgICBjb25zdCByb3cgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHJvdy5jbGFzc05hbWUgPSAnc2VhdC1yb3cnO1xuXG4gICAgICBjb25zdCBpbmZvID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBpbmZvLmNsYXNzTmFtZSA9ICdzZWF0LWluZm8nO1xuICAgICAgY29uc3QgZG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgZG90LmNsYXNzTmFtZSA9ICdnZW0tZG90JztcbiAgICAgIGRvdC5zdHlsZS5iYWNrZ3JvdW5kID0gcGFsLmhleDtcbiAgICAgIGNvbnN0IGxhYmVsID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgbGFiZWwudGV4dENvbnRlbnQgPSBgUGxheWVyICR7aWR4ICsgMX0gKCR7U0lERV9OQU1FU1tzaWRlXX0pYDtcbiAgICAgIGluZm8uYXBwZW5kKGRvdCwgbGFiZWwpO1xuXG4gICAgICBjb25zdCBjb250cm9scyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY29udHJvbHMuY2xhc3NOYW1lID0gJ3NlYXQtY29udHJvbHMnO1xuXG4gICAgICBjb25zdCBnZW1CdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGdlbUJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBnZW1CdG4uY2xhc3NOYW1lID0gJ21pbmktcGlsbCc7XG4gICAgICBnZW1CdG4udGV4dENvbnRlbnQgPSBwYWwubGFiZWw7XG4gICAgICBnZW1CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICAgIC8vIEN5Y2xlIHRvIG5leHQgdW51c2VkIGdlbSBjb2xvclxuICAgICAgICBjb25zdCB1c2VkID0gbmV3IFNldChcbiAgICAgICAgICBzaWRlcy5tYXAoKF8sIGkpID0+IChpID09PSBpZHggPyBudWxsIDogdGhpcy5zZWF0Q29uZmlnc1tpXS5nZW0pKS5maWx0ZXIoQm9vbGVhbilcbiAgICAgICAgKTtcbiAgICAgICAgbGV0IG5leHRJZHggPSAoR0VNX0NPTE9SX0xJU1QuaW5kZXhPZihjZmcuZ2VtKSArIDEpICUgR0VNX0NPTE9SX0xJU1QubGVuZ3RoO1xuICAgICAgICBmb3IgKGxldCB0cmllcyA9IDA7IHRyaWVzIDwgR0VNX0NPTE9SX0xJU1QubGVuZ3RoOyB0cmllcysrKSB7XG4gICAgICAgICAgY29uc3QgY2FuZGlkYXRlID0gR0VNX0NPTE9SX0xJU1RbbmV4dElkeF07XG4gICAgICAgICAgaWYgKCF1c2VkLmhhcyhjYW5kaWRhdGUpKSB7XG4gICAgICAgICAgICBjZmcuZ2VtID0gY2FuZGlkYXRlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICAgIG5leHRJZHggPSAobmV4dElkeCArIDEpICUgR0VNX0NPTE9SX0xJU1QubGVuZ3RoO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmVuZGVyU2V0dXBTZWF0cygpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IHR5cGVCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHR5cGVCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgdHlwZUJ0bi5jbGFzc05hbWUgPSBgbWluaS1waWxsICR7Y2ZnLmlzQUkgPyAnaXMtYWknIDogJyd9YDtcbiAgICAgIHR5cGVCdG4udGV4dENvbnRlbnQgPSBjZmcuaXNBSSA/ICdBSSBCb3QnIDogJ0h1bWFuJztcbiAgICAgIHR5cGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2Iub25VaUNsaWNrKCk7XG4gICAgICAgIGNmZy5pc0FJID0gIWNmZy5pc0FJO1xuICAgICAgICB0aGlzLnJlbmRlclNldHVwU2VhdHMoKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250cm9scy5hcHBlbmQoZ2VtQnRuLCB0eXBlQnRuKTtcbiAgICAgIHJvdy5hcHBlbmQoaW5mbywgY29udHJvbHMpO1xuICAgICAgdGhpcy5zZWF0TGlzdC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFJvb3Quc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW5HYW1lRG9jay5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICB9XG5cbiAgcHVibGljIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkUm9vdC5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5pbkdhbWVEb2NrLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyU3RhdGUoc3RhdGU6IEdhbWVTdGF0ZSwgZGljZUJ1c3k6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnNob3dUaXRsZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuaW5HYW1lRG9jay5zdHlsZS5kaXNwbGF5ID0gJ2ZsZXgnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiBzdGF0ZS53aW5uZXJJbmRleCAhPT0gbnVsbCkge1xuICAgICAgY29uc3Qgd2lubmVyID0gc3RhdGUucGxheWVyc1tzdGF0ZS53aW5uZXJJbmRleF07XG4gICAgICB0aGlzLnZpY3RvcnlUaXRsZUVsLnRleHRDb250ZW50ID0gYCR7d2lubmVyLm5hbWV9IFdpbnMhYDtcbiAgICAgIHRoaXMudmljdG9yeVN1YnRpdGxlRWwudGV4dENvbnRlbnQgPSBgQWxsIDYgJHtHRU1fUEFMRVRURVNbd2lubmVyLmdlbV0ubGFiZWx9IHBhd25zIHJlYWNoZWQgUGF6aHV0aGFsIGluICR7c3RhdGUudHVybk51bWJlcn0gdHVybnMuYDtcbiAgICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgY29uc3QgYWN0aXZlUGxheWVyID0gc3RhdGUucGxheWVyc1tzdGF0ZS5jdXJyZW50UGxheWVySW5kZXhdO1xuICAgIGNvbnN0IGlzSHVtYW5UdXJuID0gIWFjdGl2ZVBsYXllci5pc0FJICYmIHN0YXRlLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuXG4gICAgLy8gMS4gUGxheWVyIFNjb3JlIEJhZGdlc1xuICAgIHRoaXMucGxheWVyU2NvcmVzRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBwIG9mIHN0YXRlLnBsYXllcnMpIHtcbiAgICAgIGNvbnN0IHBhbCA9IEdFTV9QQUxFVFRFU1twLmdlbV07XG4gICAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYmFkZ2UuY2xhc3NOYW1lID0gYHBsYXllci1iYWRnZSAke3AuaW5kZXggPT09IHN0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleCA/ICdhY3RpdmUnIDogJyd9YDtcblxuICAgICAgY29uc3QgaGVhZGVyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBoZWFkZXIuY2xhc3NOYW1lID0gJ2JhZGdlLWhlYWRlcic7XG4gICAgICBjb25zdCBkb3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBkb3QuY2xhc3NOYW1lID0gJ2dlbS1kb3QnO1xuICAgICAgZG90LnN0eWxlLmJhY2tncm91bmQgPSBwYWwuaGV4O1xuICAgICAgY29uc3Qgbm0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBubS50ZXh0Q29udGVudCA9IHAubmFtZTtcbiAgICAgIGhlYWRlci5hcHBlbmQoZG90LCBubSk7XG5cbiAgICAgIGNvbnN0IHNjb3JlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzY29yZS5jbGFzc05hbWUgPSAnYmFkZ2Utc2NvcmUnO1xuICAgICAgc2NvcmUuaW5uZXJIVE1MID0gYCR7cC5maW5pc2hlZENvdW50fS82JHtwLmhhc0N1dCA/ICcgPHNwYW4gY2xhc3M9XCJjdXQtZmxhZ1wiIHRpdGxlPVwiVmV0dHVkaGFsIGFjaGlldmVkIFx1MjAxNCBNYWxhaSB1bmxvY2tlZFwiPlx1MjY5NDwvc3Bhbj4nIDogJyd9YDtcblxuICAgICAgYmFkZ2UuYXBwZW5kKGhlYWRlciwgc2NvcmUpO1xuICAgICAgdGhpcy5wbGF5ZXJTY29yZXNFbC5hcHBlbmRDaGlsZChiYWRnZSk7XG4gICAgfVxuXG4gICAgLy8gMi4gU3RhdHVzIEJhbm5lclxuICAgIHRoaXMuc3RhdHVzQmFubmVyRWwudGV4dENvbnRlbnQgPSBzdGF0ZS5zdGF0dXNNZXNzYWdlO1xuXG4gICAgLy8gMy4gVmVsdmV0IFJvbGwgVHJheVxuICAgIGNvbnN0IGNhblJvbGwgPSBpc0h1bWFuVHVybiAmJiBzdGF0ZS5waGFzZSA9PT0gJ3JvbGxpbmcnICYmICFkaWNlQnVzeTtcbiAgICB0aGlzLnJvbGxUcmF5RWwuY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCAhY2FuUm9sbCk7XG4gICAgaWYgKGRpY2VCdXN5KSB7XG4gICAgICB0aGlzLnJvbGxUcmF5VGl0bGVFbC50ZXh0Q29udGVudCA9ICdSb2xsaW5nIGJyYXNzIGRoYXlha2F0dGFpLi4uJztcbiAgICB9IGVsc2UgaWYgKHN0YXRlLnBoYXNlID09PSAncm9sbGluZycpIHtcbiAgICAgIHRoaXMucm9sbFRyYXlUaXRsZUVsLnRleHRDb250ZW50ID0gYWN0aXZlUGxheWVyLmlzQUlcbiAgICAgICAgPyBgJHthY3RpdmVQbGF5ZXIubmFtZX0gaXMgcm9sbGluZy4uLmBcbiAgICAgICAgOiAnVGFwIGhlcmUgdG8gcm9sbCB0aGUgZGhheWFrYXR0YWknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJvbGxUcmF5VGl0bGVFbC50ZXh0Q29udGVudCA9ICdVc2UgeW91ciB0aHJvd3MgYmVsb3cnO1xuICAgIH1cblxuICAgIC8vIExhc3Qgcm9sbCBicmFzcyByb2QgdmlzdWFsXG4gICAgdGhpcy5yb2xsUmVzdWx0Um93RWwuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKHN0YXRlLmxhc3RSb2xsKSB7XG4gICAgICBjb25zdCBtYWtlUm9kID0gKHBpcHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCByb2QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgcm9kLmNsYXNzTmFtZSA9ICdicmFzcy1yb2QtY2hpcCc7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGlwczsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgcGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICAgIHBpcC5jbGFzc05hbWUgPSAnYnJhc3MtcGlwJztcbiAgICAgICAgICByb2QuYXBwZW5kQ2hpbGQocGlwKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gcm9kO1xuICAgICAgfTtcbiAgICAgIGNvbnN0IHN1bUJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgc3VtQmFkZ2UuY2xhc3NOYW1lID0gJ3JvbGwtc3VtLWJhZGdlJztcbiAgICAgIHN1bUJhZGdlLnRleHRDb250ZW50ID0gc3RhdGUubGFzdFJvbGwudmFsdWUgPT09IDEgPyAnRGhheWFtICgxKScgOiBgPSAke3N0YXRlLmxhc3RSb2xsLnZhbHVlfWA7XG4gICAgICB0aGlzLnJvbGxSZXN1bHRSb3dFbC5hcHBlbmQobWFrZVJvZChzdGF0ZS5sYXN0Um9sbC5kaWVBKSwgbWFrZVJvZChzdGF0ZS5sYXN0Um9sbC5kaWVCKSwgc3VtQmFkZ2UpO1xuICAgIH1cblxuICAgIC8vIDQuIFRocm93IFRhbGx5IEdyaWQgKDEsIDIsIDMsIDQsIDUsIDYsIDEyKVxuICAgIHRoaXMudGFsbHlHcmlkRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgLy8gQ291bnQgaG93IG1hbnkgdGltZXMgZWFjaCB0aHJvdyB2YWx1ZSBpcyBjdXJyZW50bHkgc2VsZWN0ZWRcbiAgICBjb25zdCBzZWxlY3RlZENvdW50cyA9IG5ldyBNYXA8VGhyb3dWYWx1ZSwgbnVtYmVyPigpO1xuICAgIGZvciAoY29uc3QgdiBvZiBzdGF0ZS5zZWxlY3RlZFRocm93cykge1xuICAgICAgc2VsZWN0ZWRDb3VudHMuc2V0KHYsIChzZWxlY3RlZENvdW50cy5nZXQodikgPz8gMCkgKyAxKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IHZhbCBvZiBUSFJPV19WQUxVRVMpIHtcbiAgICAgIGNvbnN0IGNudCA9IHN0YXRlLnRhbGx5W3ZhbF07XG4gICAgICBjb25zdCBzZWxDbnQgPSBzZWxlY3RlZENvdW50cy5nZXQodmFsKSA/PyAwO1xuICAgICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2hpcC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9IGB0YWxseS1jaGlwICR7Y250ID4gMCA/ICdoYXMtY291bnQnIDogJyd9ICR7c2VsQ250ID4gMCA/ICdzZWxlY3RlZCcgOiAnJ31gO1xuICAgICAgY2hpcC5kaXNhYmxlZCA9ICFpc0h1bWFuVHVybiB8fCBzdGF0ZS5waGFzZSAhPT0gJ21vdmluZycgfHwgY250IDw9IDA7XG5cbiAgICAgIGNvbnN0IHZFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHZFbC5jbGFzc05hbWUgPSAndGFsbHktdmFsJztcbiAgICAgIHZFbC50ZXh0Q29udGVudCA9IFN0cmluZyh2YWwpO1xuXG4gICAgICBjb25zdCBjRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjRWwuY2xhc3NOYW1lID0gJ3RhbGx5LWNudCc7XG4gICAgICBjRWwudGV4dENvbnRlbnQgPSBzZWxDbnQgPiAwID8gYFx1MDBENyR7Y250fSAoJHtzZWxDbnR9KWAgOiBgXHUwMEQ3JHtjbnR9YDtcblxuICAgICAgY2hpcC5hcHBlbmQodkVsLCBjRWwpO1xuICAgICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVUaHJvdyh2YWwpKTtcbiAgICAgIHRoaXMudGFsbHlHcmlkRWwuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfVxuXG4gICAgLy8gNS4gQ29udGV4dHVhbCBTcGVjaWFsIEFjdGlvbnMgKEFsbCA2IE91dCAvIEZvcm0gSm9kdSlcbiAgICB0aGlzLnNwZWNpYWxBY3Rpb25zRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgaWYgKGlzSHVtYW5UdXJuICYmIHN0YXRlLnBoYXNlID09PSAnbW92aW5nJykge1xuICAgICAgaWYgKGNhbkJyaW5nQWxsU2l4T3V0KHN0YXRlKSkge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdyb3lhbC1idG4gc3BlY2lhbC1idG4nO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSAnXHUyNjA1IEJyaW5nIEFsbCA2IE91dCAoMSArIDUpJztcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkJyaW5nQWxsU2l4KCkpO1xuICAgICAgICB0aGlzLnNwZWNpYWxBY3Rpb25zRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgam9kdU9wdHMgPSBnZXRKb2R1T3B0aW9ucyhzdGF0ZSk7XG4gICAgICBmb3IgKGNvbnN0IG9wdCBvZiBqb2R1T3B0cykge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdyb3lhbC1idG4gc3BlY2lhbC1idG4nO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBgXHUyNkFGIEpvaW4gSm9kdSBvbiBTcXVhcmUgJHtvcHQuc3RlcCArIDF9YDtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkZvcm1Kb2R1KG9wdC5waWVjZUlkQSwgb3B0LnBpZWNlSWRCLCBvcHQuc3RlcCkpO1xuICAgICAgICB0aGlzLnNwZWNpYWxBY3Rpb25zRWwuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBVbmRvIC8gUmVkbyAvIE5leHQgQnV0dG9uc1xuICAgIHRoaXMuYnRuVW5kby5kaXNhYmxlZCA9ICFpc0h1bWFuVHVybiB8fCBzdGF0ZS5waGFzZSAhPT0gJ21vdmluZycgfHwgc3RhdGUudW5kb1N0YWNrLmxlbmd0aCA9PT0gMDtcbiAgICB0aGlzLmJ0blJlZG8uZGlzYWJsZWQgPSAhaXNIdW1hblR1cm4gfHwgc3RhdGUucGhhc2UgIT09ICdtb3ZpbmcnIHx8IHN0YXRlLnJlZG9TdGFjay5sZW5ndGggPT09IDA7XG4gICAgY29uc3QgcmVtID0gdG90YWxUYWxseUNvdW50KHN0YXRlLnRhbGx5KTtcbiAgICB0aGlzLmJ0bk5leHQuZGlzYWJsZWQgPSAhaXNIdW1hblR1cm4gfHwgc3RhdGUucGhhc2UgIT09ICdtb3ZpbmcnIHx8IHJlbSA+IDA7XG4gICAgdGhpcy5idG5OZXh0LnRleHRDb250ZW50ID0gc3RhdGUucGVuZGluZ0V4dHJhUm91bmRzID4gMCAmJiByZW0gPT09IDAgPyAnQm9udXMgUm9sbCBcdTIxOTInIDogJ05leHQgXHUyMTkyJztcbiAgfVxufVxuIiwgImV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdkaWNlX3JvbGwnXG4gIHwgJ3Bhd25fbW92ZSdcbiAgfCAndmV0dHVkaGFsJ1xuICB8ICdqb2R1X21lcmdlJ1xuICB8ICdwYXpodXRoYWwnXG4gIHwgJ3VpX2NsaWNrJ1xuICB8ICd2aWN0b3J5JztcblxuY29uc3QgU0ZYX1BBVEhTOiBSZWNvcmQ8U2Z4TmFtZSwgc3RyaW5nPiA9IHtcbiAgZGljZV9yb2xsOiAnYXNzZXRzL2F1ZGlvL2RpY2Vfcm9sbC53YXYnLFxuICBwYXduX21vdmU6ICdhc3NldHMvYXVkaW8vcGF3bl9tb3ZlLndhdicsXG4gIHZldHR1ZGhhbDogJ2Fzc2V0cy9hdWRpby92ZXR0dWRoYWwud2F2JyxcbiAgam9kdV9tZXJnZTogJ2Fzc2V0cy9hdWRpby9qb2R1X21lcmdlLndhdicsXG4gIHBhemh1dGhhbDogJ2Fzc2V0cy9hdWRpby9wYXpodXRoYWwud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby92aWN0b3J5LndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeE5hbWUsIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHVibGljIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wcmVsb2FkU2Z4KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgYXVkaW8gY29udGV4dCBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuXG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYmdtRWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fcm95YWwubXAzJyk7XG4gICAgICB0aGlzLmJnbUVsLmxvb3AgPSB0cnVlO1xuICAgICAgdGhpcy5iZ21FbC52b2x1bWUgPSAwLjI0O1xuICAgICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZFNmeCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKFNGWF9QQVRIUykgYXMgQXJyYXk8W1NmeE5hbWUsIHN0cmluZ10+O1xuICAgIGZvciAoY29uc3QgW25hbWUsIHVybF0gb2YgZW50cmllcykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgaWYgKCFyZXMub2spIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgIHRoaXMuYnVmZmVycy5zZXQobmFtZSwgYnVmKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmUgZGVjb2RlIGZhaWx1cmVzXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICBpZiAobXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCB2b2x1bWUgPSAwLjcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQobmFtZSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxufVxuIiwgImNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTZXR0aW5nKGtleTogc3RyaW5nKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPiB7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXRJdGVtKSB7XG4gICAgICBjb25zdCB2YWwgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldEl0ZW0oa2V5KSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmICh2YWwgIT09IG51bGwpIHJldHVybiB2YWw7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmUgcGxhdGZvcm0gc3RvcmFnZSBlcnJvcnNcbiAgfVxuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeUZhbGxiYWNrLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTZXR0aW5nKGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LnNldEl0ZW0pIHtcbiAgICAgIGF3YWl0IHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZVxuICB9XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsdWUpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBzYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrIGFscmVhZHkgc3RvcmVkIGluIG1lbW9yeUZhbGxiYWNrXG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBQSxZQUFZQSxZQUFXOzs7QUNFaEIsSUFBTSxlQUFzQyxDQUFDLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUF5QmpFLElBQU0sZUFBK0M7QUFBQSxFQUMxRCxNQUFVLEVBQUUsSUFBSSxRQUFZLE9BQU8sUUFBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLEtBQUs7QUFBQSxFQUNySCxPQUFVLEVBQUUsSUFBSSxTQUFZLE9BQU8sU0FBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLElBQUs7QUFBQSxFQUNySCxLQUFVLEVBQUUsSUFBSSxPQUFZLE9BQU8sT0FBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLEtBQUs7QUFBQSxFQUNySCxPQUFVLEVBQUUsSUFBSSxTQUFZLE9BQU8sU0FBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLEtBQUs7QUFBQSxFQUNySCxVQUFVLEVBQUUsSUFBSSxZQUFZLE9BQU8sWUFBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLEtBQUs7QUFBQSxFQUNySCxTQUFVLEVBQUUsSUFBSSxXQUFZLE9BQU8sV0FBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLEtBQUs7QUFBQSxFQUNySCxPQUFVLEVBQUUsSUFBSSxTQUFZLE9BQU8sU0FBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLEtBQUs7QUFBQSxFQUNySCxPQUFVLEVBQUUsSUFBSSxTQUFZLE9BQU8sU0FBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLEtBQUs7QUFBQSxFQUNySCxRQUFVLEVBQUUsSUFBSSxVQUFZLE9BQU8sVUFBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLElBQUs7QUFBQSxFQUNySCxNQUFVLEVBQUUsSUFBSSxRQUFZLE9BQU8sUUFBWSxLQUFLLFdBQVcsVUFBVSxXQUFXLFdBQVcsTUFBTSxXQUFXLEtBQUs7QUFDdkg7QUFFTyxJQUFNLGlCQUErQjtBQUFBLEVBQzFDO0FBQUEsRUFBUTtBQUFBLEVBQVM7QUFBQSxFQUFPO0FBQUEsRUFBUztBQUFBLEVBQVk7QUFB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R0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFeEMsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRUwsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVyQyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFTCxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRXJDLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVMLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFckMsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRUwsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVyQyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFTCxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsSUFBSSxDQUFDO0FBQUEsRUFBRyxDQUFDLElBQUksQ0FBQztBQUFBLEVBQUcsQ0FBQyxJQUFJLENBQUM7QUFBQTtBQUFBLEVBRXhDLENBQUMsSUFBSSxDQUFDO0FBQUE7QUFBQSxFQUVOLENBQUMsSUFBSSxDQUFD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Q0EsUUFBUTtBQUNOLGFBQVM7QUFBQSxFQUNYO0FBQUEsRUFDQSxTQUFTO0FBQ1AsYUFBUztBQUFBLEVBQ1g7QUFBQSxFQUNBLFdBQVc7QUFDVCxvQkFBZ0I7QUFBQSxFQUNsQjtBQUFBLEVBQ0EsYUFBYTtBQUNYLGVBQVcsR0FBRyxpQkFBaUIsQ0FBQztBQUFBLEVBQ2xDO0FBQ0Y7QUFFQSxlQUFlLE9BQXNCO0FBRW5DLGNBQVksY0FBYyxFQUFFLEtBQUssQ0FBQyxRQUFRO0FBQ3hDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxTQUFTLElBQUk7QUFDbkIsWUFBTSxNQUFNLFNBQVMsZUFBZSxXQUFXO0FBQy9DLFVBQUksSUFBSyxLQUFJLGNBQWM7QUFBQSxJQUM3QjtBQUFBLEVBQ0YsQ0FBQztBQUVELFFBQU0sUUFBUSxXQUFXO0FBQ3pCLFVBQVEsYUFBYSxLQUFLO0FBQzFCLEtBQUcsVUFBVTtBQUNiLHNCQUFvQjtBQUVwQixRQUFNLFFBQVEsSUFBVSxhQUFNO0FBQzlCLFdBQVMsUUFBUSxNQUFjO0FBQzdCLDBCQUFzQixPQUFPO0FBQzdCLFVBQU0sT0FBTyxJQUFJO0FBQ2pCLFVBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxTQUFTLEdBQUcsSUFBSTtBQUMxQyxtQkFBZSxFQUFFO0FBQ2pCLFlBQVEsT0FBTztBQUFBLEVBQ2pCO0FBQ0Esd0JBQXNCLE9BQU87QUFDL0I7QUFFQSxLQUFLLEVBQUUsTUFBTSxDQUFDLFFBQVE7QUFDcEIsVUFBUSxNQUFNLDZCQUE2QixHQUFHO0FBQ2hELENBQUM7IiwKICAibmFtZXMiOiBbIlRIUkVFIiwgInNjIiwgInNyIiwgInJjIiwgInJyIiwgInN0YXRlIiwgIm9wcHMiLCAidG9TdGVwIiwgImN1dFBpZWNlcyIsICJkaXN0aW5jdE9wcG9uZW50c0N1dCIsICJkZWx0YSIsICJzdGF0ZSIsICJjYW52YXMiLCAic3RhdGUiLCAic3RhdGUiXQp9Cg==
