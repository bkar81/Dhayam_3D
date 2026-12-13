import {
  DiceRollResult,
  GameState,
  JoduOption,
  MoveOption,
  Piece,
  PlayerSetup,
  PlayerState,
  Tally,
  THROW_VALUES,
  ThrowValue,
  TurnSnapshot,
} from './types';
import {
  getSquareKey,
  isStepSafe,
  STEP_DOKKU,
  STEP_MALAI_FOOT,
  STEP_OWN_COL_END,
  STEP_PAZHUTHAL,
  STEP_VEEDU,
} from './board';

export function createEmptyTally(): Tally {
  return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 12: 0 };
}

export function cloneTally(t: Tally): Tally {
  return { 1: t[1], 2: t[2], 3: t[3], 4: t[4], 5: t[5], 6: t[6], 12: t[12] };
}

export function totalTallyCount(t: Tally): number {
  let s = 0;
  for (const v of THROW_VALUES) s += t[v];
  return s;
}

export function clonePlayers(players: PlayerState[]): PlayerState[] {
  return players.map((p) => ({ ...p }));
}

export function clonePieces(pieces: Piece[]): Piece[] {
  return pieces.map((c) => ({ ...c }));
}

export function takeSnapshot(state: GameState): TurnSnapshot {
  return {
    players: clonePlayers(state.players),
    pieces: clonePieces(state.pieces),
    tally: cloneTally(state.tally),
    pendingExtraRounds: state.pendingExtraRounds,
    inExtraVettudhalRound: state.inExtraVettudhalRound,
    vettudhalMadeThisRound: state.vettudhalMadeThisRound,
  };
}

export function applySnapshot(state: GameState, snap: TurnSnapshot): void {
  state.players = clonePlayers(snap.players);
  state.pieces = clonePieces(snap.pieces);
  state.tally = cloneTally(snap.tally);
  state.pendingExtraRounds = snap.pendingExtraRounds;
  state.inExtraVettudhalRound = snap.inExtraVettudhalRound;
  state.vettudhalMadeThisRound = snap.vettudhalMadeThisRound;
  state.selectedThrows = [];
}

export function createInitialGameState(setups: PlayerSetup[]): GameState {
  const players: PlayerState[] = setups.map((s, idx) => ({
    index: idx,
    side: s.side,
    name: s.name,
    gem: s.gem,
    isAI: s.isAI,
    hasOpened: false,
    hasCut: false,
    finishedCount: 0,
  }));

  const pieces: Piece[] = [];
  for (let p = 0; p < players.length; p++) {
    for (let c = 0; c < 6; c++) {
      pieces.push({
        id: `p${p}_c${c}`,
        playerIndex: p,
        step: STEP_VEEDU,
        isJodu: false,
        merged: false,
      });
    }
  }

  return {
    screen: 'title',
    players,
    pieces,
    currentPlayerIndex: 0,
    phase: 'rolling',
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
    statusMessage: `${players[0].name}'s turn — tap the tray to roll!`,
    turnNumber: 1,
  };
}

export function rollDhayakattai(rng: () => number = Math.random): DiceRollResult {
  const dieA = Math.floor(rng() * 4) as 0 | 1 | 2 | 3;
  const dieB = Math.floor(rng() * 4) as 0 | 1 | 2 | 3;
  const raw = dieA + dieB;
  const value = (raw === 0 ? 12 : raw) as ThrowValue;
  const extraThrow = value === 1 || value === 5 || value === 6 || value === 12;
  return { dieA, dieB, value, extraThrow };
}

export function getActivePieces(pieces: Piece[], playerIndex: number): Piece[] {
  return pieces.filter((p) => p.playerIndex === playerIndex && !p.merged);
}

export function hasCoinsInVeedu(pieces: Piece[], playerIndex: number): boolean {
  return pieces.some((p) => p.playerIndex === playerIndex && !p.merged && p.step === STEP_VEEDU);
}

export function allSixInVeedu(pieces: Piece[], playerIndex: number): boolean {
  const active = getActivePieces(pieces, playerIndex);
  return active.length === 6 && active.every((p) => p.step === STEP_VEEDU);
}

/**
 * Can the player trigger the special rule:
 * "If all six coins are in the Veedu and you throw both a Dhayam (1) and a 5 in the same turn,
 * you may bring all six out together."
 */
export function canBringAllSixOut(state: GameState): boolean {
  if (state.phase !== 'moving') return false;
  const pIdx = state.currentPlayerIndex;
  const player = state.players[pIdx];
  if (!player.hasOpened) return false;
  return allSixInVeedu(state.pieces, pIdx) && state.tally[1] >= 1 && state.tally[5] >= 1;
}

/**
 * Finds all pairs of single coins belonging to the current player on the same square
 * of their own starting column (steps 0..4) that can join into a Jodu.
 */
export function getJoduOptions(state: GameState): JoduOption[] {
  if (state.phase !== 'moving') return [];
  const pIdx = state.currentPlayerIndex;
  const singlesByStep = new Map<number, Piece[]>();
  for (const pc of state.pieces) {
    if (pc.playerIndex === pIdx && !pc.merged && !pc.isJodu && pc.step >= 0 && pc.step <= STEP_OWN_COL_END) {
      const list = singlesByStep.get(pc.step) ?? [];
      list.push(pc);
      singlesByStep.set(pc.step, list);
    }
  }
  const options: JoduOption[] = [];
  for (const [step, list] of singlesByStep.entries()) {
    if (list.length >= 2) {
      options.push({ pieceIdA: list[0].id, pieceIdB: list[1].id, step });
    }
  }
  return options;
}

/**
 * Evaluates what would happen if `piece` lands on `toStep` (for cutting / shelter rules).
 */
export function evaluateLandingCuts(
  players: PlayerState[],
  pieces: Piece[],
  movingPiece: Piece,
  toStep: number
): { cutPieces: Piece[]; distinctOpponentsCut: number } {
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

  // Dokku: shared spot with NO shelter!
  if (toStep === STEP_DOKKU) {
    const cutPieces = movingPiece.isJodu
      ? enemyOccupants
      : enemyOccupants.filter((pc) => !pc.isJodu);
    const opps = new Set(cutPieces.map((pc) => pc.playerIndex));
    return { cutPieces, distinctOpponentsCut: opps.size };
  }

  // Plain square on main track (0..51, non-X):
  if (movingPiece.isJodu) {
    // Another player's Jodu landing there cuts everyone on the square, Jodu included!
    const opps = new Set(enemyOccupants.map((pc) => pc.playerIndex));
    return { cutPieces: enemyOccupants, distinctOpponentsCut: opps.size };
  }

  // Single coin landing on plain square:
  const hasEnemyJodu = enemyOccupants.some((pc) => pc.isJodu);
  const hasOwnJodu = occupants.some((pc) => pc.playerIndex === movingPiece.playerIndex && pc.isJodu);

  if (hasOwnJodu) {
    // The Jodu owner's own coin landing there cuts every coin sheltering under it!
    const cutPieces = enemyOccupants.filter((pc) => !pc.isJodu);
    const opps = new Set(cutPieces.map((pc) => pc.playerIndex));
    return { cutPieces, distinctOpponentsCut: opps.size };
  }

  if (hasEnemyJodu) {
    // A single coin cannot cut a Jodu; it rests beside it (sheltered from other single coins).
    return { cutPieces: [], distinctOpponentsCut: 0 };
  }

  // Normal plain square: cut all opponent single coins!
  const opps = new Set(enemyOccupants.map((pc) => pc.playerIndex));
  return { cutPieces: enemyOccupants, distinctOpponentsCut: opps.size };
}

/**
 * Checks if `piece` can legally move using the exact multiset `throwsUsed`
 * given the current players & pieces state.
 */
export function evaluateMoveForPiece(
  players: PlayerState[],
  pieces: Piece[],
  piece: Piece,
  throwsUsed: ThrowValue[]
): MoveOption | null {
  if (throwsUsed.length === 0 || piece.merged || piece.step === STEP_PAZHUTHAL) {
    return null;
  }

  const player = players[piece.playerIndex];
  if (!player.hasOpened) return null;

  const anyInVeedu = hasCoinsInVeedu(pieces, piece.playerIndex);
  const containsDhayam = throwsUsed.includes(1);

  // Rule: "While any coin is still in the Veedu, a Dhayam (1) can ONLY be used to bring a coin out."
  if (anyInVeedu && containsDhayam && piece.step !== STEP_VEEDU) {
    return null;
  }

  // Case 1: Bringing a single coin out of Veedu (Thoyardhu)
  if (piece.step === STEP_VEEDU) {
    if (piece.isJodu) return null;
    if (throwsUsed.length !== 1) return null;
    const v = throwsUsed[0];
    if (v !== 1 && v !== 5) return null;
    const toStep = 0;
    const { cutPieces, distinctOpponentsCut } = evaluateLandingCuts(players, pieces, piece, toStep);
    return {
      pieceId: piece.id,
      throwsUsed: [...throwsUsed],
      fromStep: STEP_VEEDU,
      toStep,
      willCut: cutPieces.length > 0,
      cutOpponentsCount: distinctOpponentsCut,
      isFinish: false,
    };
  }

  // Case 2: Moving a Jodu (sum of throws must be even, moves by sum / 2)
  if (piece.isJodu) {
    const sum = throwsUsed.reduce((a, b) => a + b, 0);
    if (sum % 2 !== 0) return null;
    const delta = sum / 2;
    const toStep = piece.step + delta;

    // Cannot climb Malai until at least one cut
    if (!player.hasCut && toStep > STEP_MALAI_FOOT) return null;
    // Exact count required for Pazhuthal
    if (toStep > STEP_PAZHUTHAL) return null;

    // From Dokku, Jodu needs a 2 or two Dhayams (sum === 2, delta === 1) — automatically satisfied by toStep === 57!
    const { cutPieces, distinctOpponentsCut } = evaluateLandingCuts(players, pieces, piece, toStep);
    return {
      pieceId: piece.id,
      throwsUsed: [...throwsUsed],
      fromStep: piece.step,
      toStep,
      willCut: cutPieces.length > 0,
      cutOpponentsCount: distinctOpponentsCut,
      isFinish: toStep === STEP_PAZHUTHAL,
    };
  }

  // Case 3: Moving a single coin on the board (must use exactly 1 throw)
  if (throwsUsed.length !== 1) return null;
  const delta = throwsUsed[0];
  const toStep = piece.step + delta;

  // Cannot climb Malai until at least one cut
  if (!player.hasCut && toStep > STEP_MALAI_FOOT) return null;
  // Exact count required (from Dokku 56, only Dhayam=1 reaches 57)
  if (toStep > STEP_PAZHUTHAL) return null;

  const { cutPieces, distinctOpponentsCut } = evaluateLandingCuts(players, pieces, piece, toStep);
  return {
    pieceId: piece.id,
    throwsUsed: [...throwsUsed],
    fromStep: piece.step,
    toStep,
    willCut: cutPieces.length > 0,
    cutOpponentsCount: distinctOpponentsCut,
    isFinish: toStep === STEP_PAZHUTHAL,
  };
}

/**
 * Returns all valid MoveOptions for the currently selected throws in `state.selectedThrows`.
 */
export function getValidMovesForSelection(state: GameState): MoveOption[] {
  if (state.phase !== 'moving' || state.selectedThrows.length === 0) return [];
  const pIdx = state.currentPlayerIndex;
  const results: MoveOption[] = [];
  for (const pc of state.pieces) {
    if (pc.playerIndex !== pIdx || pc.merged || pc.step === STEP_PAZHUTHAL) continue;
    const opt = evaluateMoveForPiece(state.players, state.pieces, pc, state.selectedThrows);
    if (opt) results.push(opt);
  }
  return results;
}

/**
 * Applies a single MoveOption in-place to (players, pieces, tally) and returns
 * the number of distinct opponents cut.
 */
function applyMoveRaw(
  players: PlayerState[],
  pieces: Piece[],
  tally: Tally,
  move: MoveOption
): { cutPiecesIds: string[]; distinctOpponentsCut: number } {
  const piece = pieces.find((p) => p.id === move.pieceId)!;
  const player = players[piece.playerIndex];

  // Deduct throws
  for (const v of move.throwsUsed) {
    tally[v] -= 1;
  }

  // Move piece
  piece.step = move.toStep;

  // Finish (Pazhuthal)
  if (move.toStep === STEP_PAZHUTHAL) {
    player.finishedCount += piece.isJodu ? 2 : 1;
    return { cutPiecesIds: [], distinctOpponentsCut: 0 };
  }

  // Evaluate and apply Vettudhal cuts
  const { cutPieces, distinctOpponentsCut } = evaluateLandingCuts(players, pieces, piece, move.toStep);
  const cutPiecesIds: string[] = [];
  if (cutPieces.length > 0) {
    player.hasCut = true;
    for (const victim of cutPieces) {
      cutPiecesIds.push(victim.id);
      if (victim.isJodu) {
        // Split cut Jodu back into 2 single coins in its Veedu!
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

/**
 * Generates candidate throw subsets for a Jodu (even-sum combinations of remaining tally,
 * capped to practical sizes up to 4 throws to keep search instant).
 */
export function getEvenThrowSubsets(tally: Tally): ThrowValue[][] {
  const available: ThrowValue[] = [];
  for (const v of THROW_VALUES) {
    for (let i = 0; i < Math.min(tally[v], 3); i++) {
      available.push(v);
    }
  }
  const results: ThrowValue[][] = [];
  const seen = new Set<string>();

  function dfs(start: number, curr: ThrowValue[], sum: number) {
    if (curr.length > 0 && sum % 2 === 0) {
      const key = curr.join(',');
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

/**
 * Exact backtracking check: Can ALL remaining throws in `tally` be used in SOME valid order?
 * (Including optionally bringing all 6 out if 1+5, or forming a Jodu along the way.)
 */
export function canUseAllThrows(
  players: PlayerState[],
  pieces: Piece[],
  playerIndex: number,
  tally: Tally,
  nodeBudget = { remaining: 600 }
): boolean {
  const remainingCount = totalTallyCount(tally);
  if (remainingCount === 0) return true;
  if (nodeBudget.remaining <= 0) return true; // optimistic fallback under extreme tallies
  nodeBudget.remaining -= 1;

  const player = players[playerIndex];
  if (!player.hasOpened) return false;

  // Special rule check: All 6 in Veedu + 1 & 5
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

  // Deduplicate identical-state pieces to keep branching tiny
  const active = getActivePieces(pieces, playerIndex).filter((p) => p.step !== STEP_PAZHUTHAL);
  const seenPieceState = new Set<string>();
  const uniquePieces: Piece[] = [];
  for (const pc of active) {
    const k = `${pc.step}_${pc.isJodu ? 'J' : 'S'}`;
    if (!seenPieceState.has(k)) {
      seenPieceState.add(k);
      uniquePieces.push(pc);
    }
  }

  // Try single-throw moves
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

  // Try multi-throw Jodu moves if player has any Jodu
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

export interface ActionFeedback {
  event: 'roll' | 'move' | 'vettudhal' | 'jodu' | 'pazhuthal' | 'all_six' | 'cancelled' | 'victory' | 'next_turn' | 'undo' | 'redo' | 'none';
  message: string;
  movedPieceId?: string;
  fromStep?: number;
  toStep?: number;
  cutPieceIds?: string[];
}

/**
 * Handles a completed dice roll for the current player.
 */
export function applyDiceRoll(state: GameState, roll: DiceRollResult): ActionFeedback {
  if (state.phase !== 'rolling') {
    return { event: 'none', message: state.statusMessage };
  }

  const player = state.players[state.currentPlayerIndex];
  state.lastRoll = roll;
  state.tally[roll.value] += 1;

  // If throwing an extra Vettudhal round, lock undo before this throw
  if (state.inExtraVettudhalRound && state.undoStack.length > 0) {
    state.undoStack = [];
    state.redoStack = [];
  }

  if (roll.extraThrow) {
    const label = roll.value === 1 ? 'Dhayam (1)' : String(roll.value);
    state.statusMessage = `${player.name} rolled ${label}! Roll again!`;
    return { event: 'roll', message: state.statusMessage };
  }

  // Rolling 2, 3, or 4 ends throwing phase
  state.phase = 'moving';
  state.undoStack = [];
  state.redoStack = [];
  state.selectedThrows = [];

  // Check Thoyardhu opening rule
  if (!player.hasOpened) {
    if (state.tally[1] > 0) {
      player.hasOpened = true;
    } else {
      state.tally = createEmptyTally();
      state.statusMessage = `${player.name} needs a Dhayam (1) to start — tap Next!`;
      return { event: 'cancelled', message: state.statusMessage };
    }
  }

  // Check if all throws can be used
  if (!canUseAllThrows(state.players, state.pieces, state.currentPlayerIndex, state.tally)) {
    // Special rule: "If the extra throws cannot all be used, the Vettudhal is undone automatically."
    if (state.inExtraVettudhalRound && state.preVettudhalSnapshot) {
      applySnapshot(state, state.preVettudhalSnapshot);
      state.preVettudhalSnapshot = null;
      state.inExtraVettudhalRound = false;
      state.pendingExtraRounds = 0;
      state.tally = createEmptyTally();
      state.phase = 'moving';
      state.statusMessage = `Extra throws couldn't all be used — Vettudhal undone automatically!`;
      return { event: 'cancelled', message: state.statusMessage };
    }

    state.tally = createEmptyTally();
    state.statusMessage = `Throws cannot all be used — cancelled! Tap Next.`;
    return { event: 'cancelled', message: state.statusMessage };
  }

  // Auto-select the first available throw for convenience!
  for (const v of THROW_VALUES) {
    if (state.tally[v] > 0) {
      state.selectedThrows = [v];
      break;
    }
  }

  state.statusMessage = `${player.name}: select a throw, then tap a highlighted pawn.`;
  return { event: 'roll', message: state.statusMessage };
}

/**
 * Executes a MoveOption during the moving phase, recording an Undo snapshot first.
 */
export function executeMove(state: GameState, move: MoveOption): ActionFeedback {
  if (state.phase !== 'moving') return { event: 'none', message: state.statusMessage };

  // Save pre-vettudhal snapshot if this move will cut and we haven't saved one yet
  if (move.willCut && !state.preVettudhalSnapshot) {
    state.preVettudhalSnapshot = takeSnapshot(state);
  }

  state.undoStack.push(takeSnapshot(state));
  state.redoStack = [];

  const { cutPiecesIds, distinctOpponentsCut } = applyMoveRaw(
    state.players,
    state.pieces,
    state.tally,
    move
  );

  const player = state.players[state.currentPlayerIndex];

  if (distinctOpponentsCut > 0) {
    state.pendingExtraRounds += distinctOpponentsCut;
    state.vettudhalMadeThisRound = true;
  }

  // Clear selection and auto-select next remaining throw if any
  state.selectedThrows = [];
  for (const v of THROW_VALUES) {
    if (state.tally[v] > 0) {
      state.selectedThrows = [v];
      break;
    }
  }

  // Check victory
  if (player.finishedCount >= 6) {
    state.winnerIndex = player.index;
    state.phase = 'gameover';
    state.screen = 'gameover';
    state.statusMessage = `${player.name} achieves Pazhuthal Victory!`;
    return {
      event: 'victory',
      message: state.statusMessage,
      movedPieceId: move.pieceId,
      fromStep: move.fromStep,
      toStep: move.toStep,
      cutPieceIds: cutPiecesIds,
    };
  }

  const remaining = totalTallyCount(state.tally);

  if (move.isFinish) {
    state.statusMessage = `Pazhuthal! ${player.name} finished a pawn (${player.finishedCount}/6)!`;
    return {
      event: 'pazhuthal',
      message: state.statusMessage,
      movedPieceId: move.pieceId,
      fromStep: move.fromStep,
      toStep: move.toStep,
    };
  }

  if (distinctOpponentsCut > 0) {
    state.statusMessage = `Vettudhal! ${player.name} cut an opponent & earned +${distinctOpponentsCut} extra round!`;
    return {
      event: 'vettudhal',
      message: state.statusMessage,
      movedPieceId: move.pieceId,
      fromStep: move.fromStep,
      toStep: move.toStep,
      cutPieceIds: cutPiecesIds,
    };
  }

  if (remaining === 0) {
    if (state.pendingExtraRounds > 0) {
      state.statusMessage = `All throws used! Tap Next to roll your Vettudhal bonus round.`;
    } else {
      state.statusMessage = `All throws used! Tap Next to end turn.`;
    }
  } else if (!canUseAllThrows(state.players, state.pieces, state.currentPlayerIndex, state.tally)) {
    state.statusMessage = `Remaining throws can't all be used — tap Undo to try another order!`;
  } else {
    state.statusMessage = `${player.name}: ${remaining} throw${remaining > 1 ? 's' : ''} left.`;
  }

  return {
    event: 'move',
    message: state.statusMessage,
    movedPieceId: move.pieceId,
    fromStep: move.fromStep,
    toStep: move.toStep,
  };
}

/**
 * Executes the special Thoyardhu rule: bring all 6 coins out using 1 + 5.
 */
export function executeBringAllSixOut(state: GameState): ActionFeedback {
  if (!canBringAllSixOut(state)) return { event: 'none', message: state.statusMessage };
  state.undoStack.push(takeSnapshot(state));
  state.redoStack = [];

  state.tally[1] -= 1;
  state.tally[5] -= 1;
  const pIdx = state.currentPlayerIndex;
  for (const pc of state.pieces) {
    if (pc.playerIndex === pIdx && !pc.merged) {
      pc.step = 0;
    }
  }

  state.selectedThrows = [];
  for (const v of THROW_VALUES) {
    if (state.tally[v] > 0) {
      state.selectedThrows = [v];
      break;
    }
  }

  const player = state.players[pIdx];
  state.statusMessage = `Thoyardhu! ${player.name} brought all 6 pawns out together!`;
  return { event: 'all_six', message: state.statusMessage };
}

/**
 * Joins two single coins on the same square of the player's own column into a Jodu.
 */
export function executeFormJodu(state: GameState, option: JoduOption): ActionFeedback {
  if (state.phase !== 'moving') return { event: 'none', message: state.statusMessage };
  const a = state.pieces.find((p) => p.id === option.pieceIdA);
  const b = state.pieces.find((p) => p.id === option.pieceIdB);
  if (!a || !b || a.merged || b.merged || a.isJodu || b.isJodu || a.step !== b.step) {
    return { event: 'none', message: state.statusMessage };
  }

  state.undoStack.push(takeSnapshot(state));
  state.redoStack = [];

  a.isJodu = true;
  b.merged = true;

  const player = state.players[state.currentPlayerIndex];
  state.statusMessage = `Jodu formed! ${player.name} paired two pawns together.`;
  return { event: 'jodu', message: state.statusMessage, movedPieceId: a.id, toStep: a.step };
}

export function executeUndo(state: GameState): ActionFeedback {
  if (state.phase !== 'moving' || state.undoStack.length === 0) {
    return { event: 'none', message: state.statusMessage };
  }
  state.redoStack.push(takeSnapshot(state));
  const prev = state.undoStack.pop()!;
  applySnapshot(state, prev);
  if (!state.vettudhalMadeThisRound) {
    state.preVettudhalSnapshot = null;
  }
  for (const v of THROW_VALUES) {
    if (state.tally[v] > 0) {
      state.selectedThrows = [v];
      break;
    }
  }
  state.statusMessage = `Move undone. Select a throw to continue.`;
  return { event: 'undo', message: state.statusMessage };
}

export function executeRedo(state: GameState): ActionFeedback {
  if (state.phase !== 'moving' || state.redoStack.length === 0) {
    return { event: 'none', message: state.statusMessage };
  }
  state.undoStack.push(takeSnapshot(state));
  const next = state.redoStack.pop()!;
  applySnapshot(state, next);
  for (const v of THROW_VALUES) {
    if (state.tally[v] > 0) {
      state.selectedThrows = [v];
      break;
    }
  }
  state.statusMessage = `Move redone.`;
  return { event: 'redo', message: state.statusMessage };
}

/**
 * Advances to either the player's pending Vettudhal extra round or the next player's turn.
 */
export function executeNextTurn(state: GameState): ActionFeedback {
  if (state.phase !== 'moving') return { event: 'none', message: state.statusMessage };
  if (totalTallyCount(state.tally) > 0) {
    state.statusMessage = `Use all remaining throws before tapping Next!`;
    return { event: 'none', message: state.statusMessage };
  }

  state.undoStack = [];
  state.redoStack = [];
  state.selectedThrows = [];

  if (state.pendingExtraRounds > 0) {
    state.pendingExtraRounds -= 1;
    state.inExtraVettudhalRound = true;
    state.vettudhalMadeThisRound = false;
    state.phase = 'rolling';
    const player = state.players[state.currentPlayerIndex];
    state.statusMessage = `${player.name}'s Vettudhal bonus round — roll the dhayakattai!`;
    return { event: 'next_turn', message: state.statusMessage };
  }

  // Pass turn to next player
  state.inExtraVettudhalRound = false;
  state.vettudhalMadeThisRound = false;
  state.preVettudhalSnapshot = null;
  state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length;
  state.phase = 'rolling';
  state.turnNumber += 1;

  const nextPlayer = state.players[state.currentPlayerIndex];
  state.statusMessage = `${nextPlayer.name}'s turn — roll the dhayakattai!`;
  return { event: 'next_turn', message: state.statusMessage };
}
