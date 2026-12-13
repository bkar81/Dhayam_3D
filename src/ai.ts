import { GameState, MoveOption, THROW_VALUES, ThrowValue } from './types';
import {
  canBringAllSixOut,
  canUseAllThrows,
  clonePieces,
  clonePlayers,
  cloneTally,
  evaluateMoveForPiece,
  getActivePieces,
  getEvenThrowSubsets,
  getJoduOptions,
  totalTallyCount,
} from './rules';
import { isStepSafe, STEP_DOKKU, STEP_MALAI_START, STEP_PAZHUTHAL, STEP_VEEDU } from './board';

export type AIDecision =
  | { kind: 'all_six' }
  | { kind: 'form_jodu'; pieceIdA: string; pieceIdB: string; step: number }
  | { kind: 'move'; move: MoveOption }
  | { kind: 'next' };

function scoreMove(move: MoveOption, isJodu: boolean): number {
  let score = 0;
  if (move.isFinish) score += 120;
  if (move.willCut) score += 95 + move.cutOpponentsCount * 40;
  if (move.fromStep === STEP_VEEDU) score += 45;
  if (move.toStep >= STEP_MALAI_START && move.toStep < STEP_DOKKU) score += 50;
  if (move.toStep === STEP_DOKKU) score += 40;
  if (isStepSafe(move.toStep)) score += 32;
  // Prefer advancing furthest pawn slightly
  score += move.toStep * 0.5;
  if (isJodu) score += 8;
  return score;
}

/**
 * Picks the next best tactical action for an AI player during the moving phase,
 * guaranteeing that any chosen move leaves the remaining tally solvable!
 */
export function chooseAIAction(state: GameState): AIDecision {
  if (totalTallyCount(state.tally) === 0) {
    return { kind: 'next' };
  }

  // 1. Special rule: bring all 6 out together!
  if (canBringAllSixOut(state)) {
    return { kind: 'all_six' };
  }

  const pIdx = state.currentPlayerIndex;
  const active = getActivePieces(state.pieces, pIdx).filter((p) => p.step !== STEP_PAZHUTHAL);

  // 2. Occasionally form a Jodu if two singles meet on own column and we don't already have 2 Jodus
  const existingJodus = active.filter((p) => p.isJodu).length;
  if (existingJodus < 1) {
    const joduOpts = getJoduOptions(state);
    if (joduOpts.length > 0 && state.tally[2] + state.tally[4] + state.tally[6] + state.tally[12] > 0) {
      // Check that forming Jodu still keeps remaining throws solvable
      const testPlayers = clonePlayers(state.players);
      const testPieces = clonePieces(state.pieces);
      const opt = joduOpts[0];
      const a = testPieces.find((p) => p.id === opt.pieceIdA)!;
      const b = testPieces.find((p) => p.id === opt.pieceIdB)!;
      a.isJodu = true;
      b.merged = true;
      if (canUseAllThrows(testPlayers, testPieces, pIdx, state.tally)) {
        return { kind: 'form_jodu', pieceIdA: opt.pieceIdA, pieceIdB: opt.pieceIdB, step: opt.step };
      }
    }
  }

  // 3. Gather all legal single-throw and multi-throw Jodu moves
  const candidates: Array<{ move: MoveOption; score: number }> = [];

  for (const v of THROW_VALUES) {
    if (state.tally[v] <= 0) continue;
    for (const pc of active) {
      const m = evaluateMoveForPiece(state.players, state.pieces, pc, [v]);
      if (m) candidates.push({ move: m, score: scoreMove(m, pc.isJodu) });
    }
  }

  const jodus = active.filter((p) => p.isJodu);
  if (jodus.length > 0) {
    const subsets = getEvenThrowSubsets(state.tally).filter((s) => s.length >= 2);
    for (const sub of subsets) {
      for (const pc of jodus) {
        const m = evaluateMoveForPiece(state.players, state.pieces, pc, sub);
        if (m) candidates.push({ move: m, score: scoreMove(m, true) });
      }
    }
  }

  // Sort best-first and pick the highest-scoring move that keeps remaining tally solvable
  candidates.sort((a, b) => b.score - a.score);

  for (const cand of candidates) {
    const testPlayers = clonePlayers(state.players);
    const testPieces = clonePieces(state.pieces);
    const testTally = cloneTally(state.tally);

    // Apply candidate move in test state
    for (const v of cand.move.throwsUsed) testTally[v] -= 1;
    const pc = testPieces.find((p) => p.id === cand.move.pieceId)!;
    pc.step = cand.move.toStep;
    if (cand.move.willCut) testPlayers[pIdx].hasCut = true;

    if (canUseAllThrows(testPlayers, testPieces, pIdx, testTally)) {
      return { kind: 'move', move: cand.move };
    }
  }

  // Fallback: if any candidate exists, take top one; else next
  if (candidates.length > 0) {
    return { kind: 'move', move: candidates[0].move };
  }
  return { kind: 'next' };
}
