/*
 * Dhayam 3D rules = the 2D game's rules engine (src/dhayam2d/engine.js, copied unchanged
 * from github.com/bkar81/Dhayam). This file only turns the engine's game into the view the
 * 3D scene draws, and works out which pawns the player may tap.
 */
import E, { EngineGame, EnginePlayer, Throw } from './dhayam2d/engine.js';
import { GameState, GemColorId, GEM_PALETTES, MoveOption, Piece, PlayerState } from './types';

export { E };
export type { EngineGame, EnginePlayer, Throw };

export const NAMES: Record<string, string> = {
  // ids stay the same as the 2D game so old save files still load; only the names changed
  diamond: 'Topaz', amber: 'Amber', blue: 'Sapphire', violet: 'Tanzanite', lavender: 'Amethyst',
  pink: 'Pink', red: 'Ruby', green: 'Emerald', black: 'Black', pearl: 'Diamond',
};

/** Colour names used before the gem coins. A player still called by one of these gets the new name. */
export const OLD_NAMES = ['Blue', 'Red', 'Green', 'Lavender', 'Pearl', 'Violet', 'Diamond', 'Gold', 'Topaz', 'Amber', 'Pink', 'Black',
  'Sapphire', 'Ruby', 'Emerald', 'Amethyst', 'Tanzanite'];
/** The order the coins are shown in the colour picker. */
export const PICK_ORDER = ['diamond', 'amber', 'blue', 'violet', 'lavender', 'pink', 'red', 'green', 'black', 'pearl'];
export const isOldDefaultName = (n: string): boolean => OLD_NAMES.includes(n) || Object.values(NAMES).includes(n);

export function gemOf(color: string): GemColorId {
  return (color in GEM_PALETTES ? color : 'amber') as GemColorId;
}

export const pieceId = (pi: number, ci: number): string => `p${pi}_c${ci}`;

export function parsePieceId(id: string): { pi: number; ci: number } {
  const m = /^p(\d+)_c(\d+)$/.exec(id);
  return m ? { pi: +m[1], ci: +m[2] } : { pi: -1, ci: -1 };
}

/** The pieces drawn for one engine game. A Jodu is drawn once, on its lower-numbered coin. */
export function toView(g: EngineGame, screen: GameState['screen'], canRollNow: boolean): GameState {
  const players: PlayerState[] = g.players.map((p, i) => ({
    index: i,
    side: p.seat,
    name: p.name,
    gem: gemOf(p.color),
    isAI: !!p.auto,
  }));
  const pieces: Piece[] = [];
  g.players.forEach((p, pi) => {
    p.coins.forEach((c, ci) => {
      const partner = p.pair ? p.pair[ci] : -1;
      const joined = partner >= 0 && c !== E.DONE;
      pieces.push({
        id: pieceId(pi, ci),
        playerIndex: pi,
        step: c,
        coin: ci,
        isJodu: joined && partner > ci,
        merged: joined && partner < ci,
      });
    });
  });
  return {
    screen,
    players,
    pieces,
    currentPlayerIndex: g.turn,
    phase: g.over ? 'gameover' : canRollNow ? 'rolling' : 'moving',
  };
}

/** The current player's units on a square: how many single coins and Jodus. */
export function ownUnitsAt(g: EngineGame, step: number): { singles: number; jodus: number } {
  const p = E.cur(g);
  let singles = 0;
  let jodus = 0;
  p.coins.forEach((c, i) => {
    if (c !== step || c === E.BASE || c === E.DONE) return;
    if (E.isSingle(p, i)) singles++;
    else if (p.pair[i] > i) jodus++;
  });
  return { singles, jodus };
}

/** Steps whose units can use the selected throw (same as the 2D game's movableSteps). */
export function movableSteps(g: EngineGame, selThrow: Throw | null): Set<string> {
  const set = new Set<string>();
  if (g.phase !== 'move' || !selThrow) return set;
  const p = E.cur(g);
  E.legalMovesFor(p, selThrow, g.forbidden).forEach((m) => set.add('' + m.from));
  E.legalJoduMoves(p, g.tally, g.forbidden).forEach((m) => {
    if (m.combo.includes(selThrow)) {
      set.add('J' + m.from);
      if (m.form) set.add('' + m.from);
    }
  });
  return set;
}

/**
 * Pawns the human player may tap now, with a gold ring on those that can use the
 * selected throw (or on the selected coin).
 */
export function tapTargets(
  g: EngineGame,
  sel: { selThrow: Throw | null; selFrom: number | null; selJodu: boolean }
): MoveOption[] {
  if (g.over || g.phase !== 'move') return [];
  const pi = g.turn;
  const p = E.cur(g);
  const movable = movableSteps(g, sel.selThrow);
  const out: MoveOption[] = [];
  p.coins.forEach((c, ci) => {
    if (c === E.DONE) return;
    const partner = p.pair[ci];
    if (partner >= 0 && partner < ci) return; // a jodu is drawn on its first coin
    const isJ = partner >= 0;
    let highlight = false;
    let toStep: number | null = null;
    let willCut = false;
    if (sel.selThrow) {
      highlight = movable.has((isJ ? 'J' : '') + c);
      if (highlight && !isJ) {
        const m = E.legalMovesFor(p, sel.selThrow, g.forbidden).find((x) => x.from === c);
        if (m) {
          toStep = m.to;
          willCut = E.strikeVictims(g, p, m.to, false).length > 0;
        }
      }
    } else if (sel.selFrom !== null) {
      highlight = c === sel.selFrom && isJ === sel.selJodu;
    }
    out.push({ pieceId: pieceId(pi, ci), highlight, toStep, willCut, isFinish: toStep === E.DONE });
  });
  return out;
}

/** Why a single coin cannot use a throw (same words as the 2D game). */
export function explain(g: EngineGame, p: EnginePlayer, from: number, t: Throw): string {
  const inBase = p.coins.includes(E.BASE);
  if (g.forbidden.includes(`${from}:${t}`)) return 'That Vettudhal was undone — choose a different move';
  if (from === E.BASE) return 'Only a Dhayam or a 5 can bring a coin out of the Veedu';
  if (t === 1 && inBase) return 'Dhayam must first bring a coin out of the Veedu (Thoyardhu)';
  if (from === E.POINT9 && t !== 1) return 'From Dokku, only a Dhayam gives Pazhuthal';
  if (from + t > E.DONE) return 'Too far — a coin must finish with an exact count';
  if (!p.struck && from + t > E.LAST_LOOP) return 'Do at least one Vettudhal before climbing the Malai';
  return 'That move is not allowed';
}

export function explainNone(g: EngineGame, t: Throw): string {
  const p = E.cur(g);
  if (t === 1 && p.coins.includes(E.BASE)) return 'No coin can use this 1 right now';
  return `No coin can move ${t} right now`;
}

/** Checks a saved game from a file (same checks as the 2D game, so 2D files load here too). */
export function validGame(x: any): string | null {
  try {
    if (!x || !Array.isArray(x.players) || x.players.length < 2 || x.players.length > 4) return 'players missing';
    for (const p of x.players) {
      if (![0, 1, 2, 3].includes(p.seat)) return 'bad seat';
      if (!Array.isArray(p.coins) || p.coins.length !== 6 || p.coins.some((c: number) => !Number.isInteger(c) || c < -1 || c > 58)) return 'bad coin positions for ' + p.name;
      if (p.pair && (p.pair.length !== 6 || p.pair.some((q: number, i: number) => q !== -1 && (p.pair[q] !== i || p.coins[q] !== p.coins[i])))) return 'bad jodu pairs for ' + p.name;
      if (p.color === 'gold') p.color = 'amber';
      if (!E.ALL_COLORS.includes(p.color) || x.players.some((q: any) => q !== p && q.color === p.color)) p.color = E.COLORS[p.seat];
      p.name = String(p.name || NAMES[p.color]).slice(0, 14);
      if (isOldDefaultName(p.name)) p.name = NAMES[p.color];
    }
    if (!Number.isInteger(x.turn) || x.turn < 0 || x.turn >= x.players.length) return 'bad turn';
    if (!['roll', 'rolling', 'move', 'done'].includes(x.phase)) return 'bad phase';
    x.tally = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 12: 0 }, x.tally || {});
    if (E.THROWS.some((t) => !Number.isInteger(x.tally[t]) || x.tally[t] < 0)) return 'bad throws';
    ['round', 'forbidden', 'ranks', 'history', 'redo', 'strikes'].forEach((k) => { if (!Array.isArray(x[k])) x[k] = []; });
    x.bonus = Number.isInteger(x.bonus) && x.bonus >= 0 ? x.bonus : 0;
    x.over = !!x.over;
    x.msg = x.msg || '';
    E.migrate(x);
    return null;
  } catch {
    return 'unreadable';
  }
}

/** A copy of the game for saving to a file (same as the 2D game). */
export function cleanGame(src: EngineGame): EngineGame {
  const c = E.clone(src);
  c.history = [];
  c.redo = [];
  c.strikes = [];
  delete c.isBonusRound;
  return c;
}
