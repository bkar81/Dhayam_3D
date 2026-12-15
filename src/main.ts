/*
 * Dhayam 3D controller.
 * The rules are the 2D game's engine (src/dhayam2d/engine.js), so every rule plays exactly as in 2D.
 * The game flow (tap a number then a pawn, Which coin?, Jodu move, auto-move, menu, save/load,
 * record/replay, back-button exit, finishing places) follows the 2D game's index.src.html.
 * The 3D scene only draws the engine's game.
 */
import * as THREE from 'three';
import { GameState } from './types';
import {
  E,
  EngineGame,
  EnginePlayer,
  NAMES,
  Throw,
  cleanGame,
  explain,
  explainNone,
  movableSteps,
  ownUnitsAt,
  parsePieceId,
  tapTargets,
  toView,
  validGame,
  isOldDefaultName,
  PICK_ORDER,
} from './rules';
import { decideAI, randomGame } from './ai';
import { DhayamScene3D } from './scene3d';
import { $, ask, BOT, coinSrc, esc, gemDot, HEX2D, hide, matSrc, renderHud, renderRanks, show, shown, toast } from './ui';
import { AudioManager } from './audio';
import { loadSetting, saveSetting } from './platform';
import type { MoveEvent, Roll } from './dhayam2d/engine.js';

// ---------------- local storage (keys kept apart from the 2D game, which may share the site) ----------------
const KEY = {
  save: 'dhayam3d_save',
  board: 'dhayam3d_board',
  setup: 'dhayam3d_setup',
  auto: 'dhayam3d_auto',
  full: 'dhayam3d_full',
  rec: 'dhayam3d_rec',
};
function lsGet(k: string): string | null {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function lsSet(k: string, v: string | null): void {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* storage may be blocked */
  }
}

// ---------------- state ----------------
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement;
const audio = new AudioManager();
const scene3d = new DhayamScene3D(canvas);

interface RecEvent {
  k: 'roll' | 'move' | 'jodu' | 'all6' | 'undo' | 'redo' | 'next';
  a?: number;
  b?: number;
  v?: number;
  from?: number;
  t?: Throw;
  combo?: Throw[];
}
interface Recording {
  startedAt: string;
  start: EngineGame;
  events: RecEvent[];
}

let g: EngineGame | null = null;
const ui = {
  auto: lsGet(KEY.auto) !== '0',
  selThrow: null as Throw | null,
  selFrom: null as number | null,
  selJodu: false,
  rolling: false,
  fx: false, // a move is being shown (pawn sliding, sounds, toasts)
  replay: false,
  aiActing: false,
  lastRoll: null as { a: number; b: number; v: number } | null,
  rec: null as Recording | null,
  wasBusy: false,
};
try {
  ui.rec = JSON.parse(lsGet(KEY.rec) || 'null');
} catch {
  ui.rec = null;
}
let paused = false;
let aiCooldown = 0.65;
let turnNumber = 1;
let matchKey = '';
let fxPending: { t: number; fn: () => void } | null = null;

/** Dice rolling or a move still being shown: the player has to wait. */
const busyHard = (): boolean => ui.rolling || ui.fx || scene3d.isDiceAnimating();
/** Also waits for pawns to finish sliding (used to pace the computer and replays). */
const busy = (): boolean => busyHard() || scene3d.isPawnAnimating();
const autoTurn = (): boolean => !!(g && !g.over && E.cur(g).auto && !ui.replay);
const OVERLAYS = [
  'pick-overlay', 'pawn-overlay', 'title-overlay', 'menu-overlay', 'rules-overlay', 'hist-overlay',
  'jodu-overlay', 'ask-overlay', 'exit-overlay', 'bye-overlay', 'victory-overlay', 'board-overlay', 'zoom-overlay', 'win-overlay',
];
const overlayOpen = (): boolean => OVERLAYS.some(shown);
const screen = (): GameState['screen'] => (shown('title-overlay') || !g ? 'title' : g.over ? 'gameover' : 'playing');

function save(): void {
  if (g) lsSet(KEY.save, JSON.stringify(g));
}

// ---------------- drawing ----------------
// ---------------- board look: board choice and name ribbons (as in the 2D game) ----------------
const BOARDS = [
  { id: 'royal', name: 'Royal Ivory (3D)', src: 'assets/textures/board_top.png' },
  { id: 'silk', name: 'Cloth - Satin Silk', src: 'assets/textures/boards/board_silk.webp' },
  { id: 'emperors', name: 'Wooden - 4 Emperors', src: 'assets/textures/boards/board_emperors.webp' },
];
let boardId = lsGet(KEY.board) || 'royal';
if (!BOARDS.some((b) => b.id === boardId)) boardId = 'royal';
const boardSrc = (): string => (BOARDS.find((b) => b.id === boardId) || BOARDS[0]).src;
function boardLabel(): void {
  const b = BOARDS.find((x) => x.id === boardId) || BOARDS[0];
  $('m-board').textContent = '🎨 Board: ' + b.name;
}
function ribbonText(q: EnginePlayer): string {
  if (!g) return '';
  const order = g.players.indexOf(q) + 1;
  const nm = (q.name || '').trim();
  const isDef = !nm || isOldDefaultName(nm) || /^Player \d$/.test(nm);
  return `${isDef ? 'Player ' + order : nm} · ${NAMES[q.color] || q.color}`;
}

function refresh(instant = false): void {
  if (!g) return;
  const b = busyHard();
  const p = E.cur(g);
  const human = !p.auto && !ui.replay && !g.over;
  const canRollNow = (E.canRoll(g) || g.phase === 'rolling') && !b && human;
  const view = toView(g, screen(), canRollNow);
  const key = g.players.map((q) => `${q.seat}${q.color}`).join(',');
  if (key !== matchKey) {
    matchKey = key;
    scene3d.syncNewMatch(view);
    instant = true;
  }
  const targets = human && !b && g.phase === 'move' ? tapTargets(g, ui) : [];
  scene3d.syncBoardState(view, targets, instant);
  scene3d.setBoardLook(boardSrc(), g.players.map((q) => ({ seat: q.seat, hex: HEX2D[q.color] || '#8a5a2a', coinSrc: coinSrc(q.color), text: ribbonText(q) })));
  scene3d.setTrayMat(p.color, matSrc(p.color));
  scene3d.setRollNudge(canRollNow && screen() === 'playing');
  $('btn-zoom').classList.toggle('active', scene3d.isZoomed());
  renderHud(g, ui, { busy: b, replay: ui.replay, recording: !!ui.rec, lastRoll: ui.lastRoll }, onThrow);
  syncWindowGameState();
}

// ---------------- rolling ----------------
function rollDice(r: Roll, done: () => void): void {
  audio.play('dice_roll', 0.78);
  scene3d.animateDiceRoll(
    { dieA: r.a as 0 | 1 | 2 | 3, dieB: r.b as 0 | 1 | 2 | 3, value: r.v, extraThrow: [1, 5, 6, 12].includes(r.v) },
    done
  );
}

function doRoll(): void {
  if (!g || ui.rolling || busyHard()) return;
  if (!(E.canRoll(g) || g.phase === 'rolling')) return;
  ui.rolling = true;
  ui.selThrow = null;
  ui.selFrom = null;
  ui.lastRoll = null;
  refresh();
  const r = E.rollValue();
  const gAt = g;
  rollDice(r, () => {
    if (g !== gAt) return; // a different game was started or loaded meanwhile
    afterRoll(r);
    recEv({ k: 'roll', a: r.a, b: r.b, v: r.v });
  });
}

function afterRoll(r: Roll): void {
  if (!g) return;
  const p0 = E.cur(g).name;
  const ev = E.applyRoll(g, r);
  ui.rolling = false;
  ui.lastRoll = r;
  aiCooldown = 0.55;
  if (ev.includes('opened')) toast(`தாயம்! ${p0} is open — all throws in this round count`);
  if (ev.includes('strikeReverted')) toast(g.msg, 5000);
  else if (ev.includes('cancelled')) toast(g.msg, 4200);
  else if (ev.includes('wasted')) toast(g.msg, 3000);
  save();
  refresh();
}

function humanRoll(): void {
  audio.unlock();
  if (!g || shown('title-overlay')) return;
  if (autoTurn()) {
    toast('Computer is playing — wait for your turn', 1500, true);
    return;
  }
  if (ui.replay) return;
  doRoll();
}

// ---------------- moving ----------------
function afterMove(ev: MoveEvent): void {
  if (!g) return;
  const seat = ev.seat as 0 | 1 | 2 | 3;
  ui.fx = true;
  audio.play('pawn_move', 0.72);
  refresh();
  // the sounds, sparks and messages follow once the pawn has landed (timed on the game clock)
  fxPending = { t: 0.38, fn: () => {
    ui.fx = false;
    if (!g) return;
    const to = ev.to ?? 0;
    if (ev.struck && ev.struck.length) {
      const n = ev.struck.length;
      const pl = ev.strikePlayers || 1;
      audio.play('vettudhal', 0.85);
      scene3d.spawnBurstAt(seat, to, 0xff4242, 24);
      navigator.vibrate?.(35);
      toast(`வெட்டு! ${n} coin${n > 1 ? 's' : ''} sent back to ${n > 1 ? 'their' : 'its'} Veedu — ${pl} extra throw${pl > 1 ? 's' : ''}`);
    }
    if (ev.finished) {
      audio.play('pazhuthal', 0.85);
      scene3d.spawnBurstAt(seat, E.DONE, 0xffe066, 28);
      navigator.vibrate?.(25);
      toast(ev.jodu ? 'பழுத்தாச்சு! Pazhuthal — the Jodu is done' : 'பழுத்தாச்சு! Pazhuthal — a coin is done');
    } else if (ev.formed) {
      audio.play('jodu_merge', 0.78);
      scene3d.spawnBurstAt(seat, to, 0xffd766, 18);
      toast('Jodu formed!');
    } else if (ev.jodu) {
      audio.play('jodu_merge', 0.5);
    }
    if (ev.won) {
      const winner = g.players.find((q) => q.seat === seat);
      scene3d.spawnBurstAt(seat, E.DONE, 0xffdc66, 40);
      const gAt = g;
      if (winner) window.setTimeout(() => { if (g === gAt && winner.rank !== null) celebrate(winner); }, 350);
      else if (g.over) window.setTimeout(showWin, 900);
    }
    aiCooldown = ev.won ? 3 : 0.55; // a computer waits for the celebration card instead of tapping Next
    refresh();
  } };
}

function clearSel(): void {
  ui.selThrow = null;
  ui.selFrom = null;
  ui.selJodu = false;
}

function tryMove(from: number, t: Throw): void {
  if (!g) return;
  const p = E.cur(g);
  if (!E.legalMovesFor(p, t, g.forbidden).some((m) => m.from === from)) {
    toast(explain(g, p, from, t));
    return;
  }
  const ev = E.doMove(g, from, t);
  clearSel();
  if (!ev) return;
  recEv({ k: 'move', from, t });
  save();
  afterMove(ev);
}

function doJoduMove(from: number, combo: Throw[]): boolean {
  if (!g) return false;
  const ev = E.doJodu(g, from, combo);
  clearSel();
  if (!ev) {
    refresh();
    return false;
  }
  recEv({ k: 'jodu', from, combo });
  save();
  afterMove(ev);
  return true;
}

function onThrow(t: Throw): void {
  audio.unlock();
  if (!g || g.phase !== 'move' || busyHard() || autoTurn() || ui.replay) return;
  if (!g.tally[t]) return;
  audio.play('ui_click', 0.4);
  if (ui.selFrom !== null) {
    tryMove(ui.selFrom, t);
    return;
  }
  ui.selThrow = ui.selThrow === t ? null : t;
  if (ui.selThrow && movableSteps(g, ui.selThrow).size === 0) toast(explainNone(g, t));
  else if (ui.selThrow && ui.auto && autoMove(t)) return;
  refresh();
}

// only one coin (or one jodu move) can use this throw -> move it straight away
function autoMove(t: Throw): boolean {
  if (!g) return false;
  const p = E.cur(g);
  const singles = E.legalMovesFor(p, t, g.forbidden);
  const jodus = E.legalJoduMoves(p, g.tally, g.forbidden).filter((m) => m.combo.includes(t));
  const all6 = (t === 1 || t === 5) && E.canAll6(p, g.tally) ? 1 : 0;
  if (singles.length + jodus.length + all6 !== 1) return false;
  const note = `Moved automatically — only one ${jodus.length ? 'jodu move' : 'coin'} could use this ${t}. Tap Undo to change it.`;
  if (singles.length) tryMove(singles[0].from, t);
  else if (jodus.length) {
    if (!doJoduMove(jodus[0].from, jodus[0].combo)) return false;
  } else return false;
  g.msg = note;
  toast(note, 3200);
  refresh();
  return true;
}

function onPieceTapped(pieceId: string): void {
  audio.unlock();
  if (!g || g.over || busyHard() || ui.replay) return;
  if (autoTurn()) {
    toast('Computer is playing — wait for your turn', 1500, true);
    return;
  }
  if (crowdZoom(pieceId)) return;
  const { pi, ci } = parsePieceId(pieceId);
  if (pi !== g.turn) return;
  const p = E.cur(g);
  const step = p.coins[ci];
  if (step === undefined || step === E.DONE) return;
  const jodu = p.pair[ci] >= 0;
  const mine = ownUnitsAt(g, step);
  if (mine.singles + mine.jodus >= 2) {
    openPick(step, mine);
    return;
  }
  onCoin(step, jodu);
}

// ---------------- crowded square close-up (2D "zoom" card) ----------------
/** Same square on the board for every player (null for Veedu, Malai, Dokku and finished coins, as in 2D). */
function cellOfStep(seat: number, step: number): string | null {
  if (step < 0 || step > E.LAST_LOOP) return null;
  return E.cellKey(seat, step);
}
/** Tapping a square with 5 or more coins opens the close-up, as in the 2D game. */
function crowdZoom(pieceId: string): boolean {
  if (!g) return false;
  const { pi, ci } = parsePieceId(pieceId);
  const q = g.players[pi];
  if (!q) return false;
  const cell = cellOfStep(q.seat, q.coins[ci]);
  if (!cell) return false;
  const list: Array<{ seat: number; step: number; jodu: boolean }> = [];
  g.players.forEach((pl) =>
    pl.coins.forEach((c, i) => {
      if (cellOfStep(pl.seat, c) === cell) list.push({ seat: pl.seat, step: c, jodu: pl.pair[i] >= 0 });
    })
  );
  if (list.length < 5) return false;
  openZoom(cell, list);
  return true;
}
function openZoom(cell: string, list: Array<{ seat: number; step: number; jodu: boolean }>): void {
  if (!g) return;
  const cur = E.cur(g);
  const safe = E.SAFE.has(cell);
  $('zoom-title').textContent = `${safe ? 'Safe square' : 'Square'} · ${list.length} coins`;
  const grid = $('zoom-grid');
  grid.innerHTML = '';
  const canAct = !g.over && !autoTurn() && !ui.replay;
  [0, 1, 2, 3].forEach((s) => {
    const pl = g!.players.find((q) => q.seat === s);
    if (!pl) return;
    [true, false].forEach((j) => {
      const n = list.filter((o) => o.seat === s && o.jodu === j);
      if (!n.length) return;
      const mine = s === cur.seat && canAct;
      const row = document.createElement('div');
      row.className = 'zrow' + (mine ? ' mine' : '');
      const img = gemDot(pl.color);
      const pics = j ? n.filter((_, i) => i % 2 === 0).map(() => `<span class="jodu-pair">${img}${img}</span>`).join('') : n.map(() => img).join('');
      row.innerHTML = `<b>${esc(pl.name)}${j ? ' · jodu' : ''}${mine ? '<br><small>tap to select</small>' : ''}</b><span class="zpics">${pics}</span>`;
      if (mine)
        row.onclick = () => {
          hide('zoom-overlay');
          onCoin(n[0].step, j);
        };
      grid.appendChild(row);
    });
  });
  show('zoom-overlay');
}

function openPick(step: number, mine: { singles: number; jodus: number }): void {
  if (!g) return;
  const p = E.cur(g);
  const one = gemDot(p.color, 'width:22px;height:22px');
  const two = `<span class="jodu-pair">${one}${one}</span>`;
  const box = $('pick-list');
  box.innerHTML = '';
  const add = (html: string, label: string, fn: () => void) => {
    const d = document.createElement('div');
    d.className = 'pick-row';
    d.innerHTML = `<span>${html}</span><b>${label}</b>`;
    d.onclick = () => {
      hide('pick-overlay');
      fn();
    };
    box.appendChild(d);
  };
  if (mine.jodus) add(two, mine.jodus > 1 ? `Jodu (×${mine.jodus})` : 'Jodu', () => onCoin(step, true));
  if (mine.singles) add(one, mine.singles > 1 ? `Single coin (×${mine.singles})` : 'Single coin', () => onCoin(step, false));
  if (mine.singles >= 2 && E.joduSources(p).get(step) === 'form') add(two, 'Join two as a Jodu', () => openJodu(step, ui.selThrow));
  show('pick-overlay');
}

function onCoin(step: number, jodu: boolean): void {
  if (!g) return;
  if (g.phase !== 'move') {
    if (g.phase === 'roll' || g.phase === 'rolling') toast('Roll first');
    return;
  }
  if (jodu) {
    openJodu(step, ui.selThrow);
    return;
  }
  if (ui.selThrow) {
    const p = E.cur(g);
    if (
      !E.legalMovesFor(p, ui.selThrow, g.forbidden).some((m) => m.from === step) &&
      E.joduSources(p).get(step) === 'form' &&
      E.legalJoduMoves(p, g.tally, g.forbidden, step).some((m) => m.combo.includes(ui.selThrow as Throw))
    ) {
      openJodu(step, ui.selThrow);
      return;
    }
    tryMove(step, ui.selThrow);
    return;
  }
  ui.selFrom = ui.selFrom === step ? null : step;
  ui.selJodu = false;
  audio.play('ui_click', 0.35);
  refresh();
}

// ---------------- jodu card ----------------
const J = {
  from: 0,
  picked: [] as number[],
  throws: [] as Throw[],
  legal: new Map<string, { combo: Throw[] }>(),
};
function openJodu(from: number, preThrow: Throw | null): void {
  if (!g) return;
  const p = E.cur(g);
  const moves = E.legalJoduMoves(p, g.tally, g.forbidden, from);
  if (!moves.length) {
    toast(
      E.joduSources(p).has(from)
        ? 'No even combination of your throws can move this jodu'
        : 'A jodu forms only from two coins on the same square of your home column'
    );
    return;
  }
  J.from = from;
  J.picked = [];
  const throws: Throw[] = [];
  E.THROWS.forEach((v) => {
    for (let i = 0; i < g!.tally[v]; i++) throws.push(v);
  });
  if (preThrow && throws.includes(preThrow)) J.picked.push(throws.indexOf(preThrow));
  J.throws = throws;
  J.legal = new Map(moves.map((m) => [E.comboKey(m.combo), m]));
  $('jodu-info').textContent =
    E.joduSources(p).get(from) === 'form'
      ? 'These two coins will join and move together from now on.'
      : 'Both coins move together. Use any throws whose total is even — the jodu moves half.';
  const q = $('jodu-quick');
  q.innerHTML = '';
  moves
    .filter((m) => m.combo.length <= 2 && (!preThrow || m.combo.includes(preThrow)))
    .sort((a, b) => a.to - b.to || a.combo.length - b.combo.length)
    .slice(0, 10)
    .forEach((m) => {
      const b = document.createElement('button');
      b.type = 'button';
      const n = m.to - from;
      b.textContent = `${m.combo.join(' + ')} → ${n} step${n > 1 ? 's' : ''}`;
      b.onclick = () => goJodu(m.combo);
      q.appendChild(b);
    });
  if (!q.children.length) q.innerHTML = '<span style="font-size:13px">No one- or two-throw moves — combine below.</span>';
  drawJThrows();
  show('jodu-overlay');
}
function drawJThrows(): void {
  const box = $('jodu-throws');
  box.innerHTML = '';
  J.throws.forEach((v, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = String(v);
    b.className = J.picked.includes(i) ? 'on' : '';
    b.onclick = () => {
      const k = J.picked.indexOf(i);
      if (k >= 0) J.picked.splice(k, 1);
      else J.picked.push(i);
      drawJThrows();
    };
    box.appendChild(b);
  });
  const combo = J.picked.map((i) => J.throws[i]);
  const sum = combo.reduce((a, b) => a + b, 0);
  const m = J.legal.get(E.comboKey(combo));
  $('jodu-sum').textContent = !combo.length
    ? 'Tap throws to combine'
    : `${combo.join(' + ')} = ${sum}` + (sum % 2 ? ' — total must be even' : m ? ` → jodu moves ${sum / 2}` : ' → not allowed from here');
  $<HTMLButtonElement>('jodu-go').disabled = !m;
}
function goJodu(combo: Throw[]): void {
  hide('jodu-overlay');
  doJoduMove(J.from, combo);
}
$('jodu-go').onclick = () => goJodu(J.picked.map((i) => J.throws[i]));
$('jodu-cancel').onclick = () => hide('jodu-overlay');
$('pick-cancel').onclick = () => hide('pick-overlay');
$('btn-jodu').onclick = () => {
  if (ui.selFrom !== null) openJodu(ui.selFrom, null);
};

// ---------------- undo / redo / next / all six ----------------
function doUndo(): void {
  if (!g || !E.undo(g)) return;
  recEv({ k: 'undo' });
  clearSel();
  audio.play('ui_click', 0.5);
  save();
  refresh();
}
function doRedo(): void {
  if (!g || !E.redo(g)) return;
  recEv({ k: 'redo' });
  clearSel();
  audio.play('ui_click', 0.5);
  save();
  refresh();
}
function doNext(): void {
  if (!g || !E.next(g)) return;
  recEv({ k: 'next' });
  clearSel();
  ui.lastRoll = null;
  turnNumber++;
  aiCooldown = 0.55;
  audio.play('ui_click', 0.55);
  save();
  refresh();
}
function doAll6(): void {
  if (!g) return;
  const seat = E.cur(g).seat;
  const ev = E.doAll6(g);
  if (!ev) return;
  recEv({ k: 'all6' });
  clearSel();
  audio.play('pazhuthal', 0.8);
  scene3d.spawnBurstAt(seat, 0, 0xffe066, 28);
  toast('All 6 coins are out!');
  save();
  refresh();
}
const humanOnly = (fn: () => void) => () => {
  audio.unlock();
  if (!g || ui.replay || busyHard()) return;
  if (autoTurn()) {
    toast('Computer is playing — wait for your turn', 1500, true);
    return;
  }
  fn();
};
$('btn-undo').onclick = humanOnly(doUndo);
$('btn-redo').onclick = humanOnly(doRedo);
$('btn-next').onclick = humanOnly(doNext);
$('btn-all6').onclick = humanOnly(doAll6);
$('roll-tray').addEventListener('click', () => {
  if (!$('roll-tray').classList.contains('disabled')) humanRoll();
  else if (autoTurn()) toast('Computer is playing — wait for your turn', 1500, true);
});
$('roll-tray').addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && !$('roll-tray').classList.contains('disabled')) {
    e.preventDefault();
    humanRoll();
  }
});

scene3d.onPieceClicked = (id) => onPieceTapped(id);
scene3d.onOtherPieceClicked = (id) => {
  if (!g || g.over || busyHard() || ui.replay) return;
  if (crowdZoom(id)) return;
  // own coin while it is time to roll: same answer as the 2D game ("Roll first")
  if (parsePieceId(id).pi === g.turn && !autoTurn()) {
    onPieceTapped(id);
    return;
  }
  scene3d.onEmptyClicked?.();
};
scene3d.onDiceTrayClicked = () => humanRoll();
scene3d.onEmptyClicked = () => {
  if (!g || ui.replay) return;
  if (autoTurn()) {
    toast('Computer is playing — wait for your turn', 1500, true);
    return;
  }
  if (ui.selFrom !== null || ui.selThrow) {
    clearSel();
    refresh();
  }
};

// ---------------- computer players (the 2D game's AI) ----------------
function stepAI(dt: number): void {
  if (!g || !autoTurn() || busy() || overlayOpen()) return;
  aiCooldown -= dt;
  if (aiCooldown > 0) return;
  aiCooldown = 0.65;
  const a = decideAI(g);
  if (!a) return;
  ui.aiActing = true;
  try {
    if (a.k === 'roll') doRoll();
    else if (a.k === 'next') doNext();
    else if (a.k === 'undo') doUndo();
    else if (a.k === 'all6') doAll6();
    else if (a.k === 'move') {
      ui.selThrow = a.t;
      tryMove(a.from, a.t);
    } else if (a.k === 'jodu') {
      if (doJoduMove(a.from, a.combo)) toast(`Jodu: ${a.combo.join(' + ')}`, 1200, true);
    }
  } finally {
    ui.aiActing = false;
  }
}

// ---------------- finishing places ----------------
const ORD = ['1st', '2nd', '3rd', '4th'];
const MEDAL = ['🥇', '🥈', '🥉', '🏅'];
const CONFETTI = ['#ffd24a', '#ff5a7a', '#4ac8ff', '#7dff8a', '#c78cff', '#ff9a3c', '#ffffff'];
let winTimer = 0;
/** Celebration card for a player who has just finished: their coin, name, place, confetti and music.
 *  Play waits (computer players too) until Continue is tapped; Continue also passes the turn on. */
function celebrate(q: EnginePlayer): void {
  if (!g) return;
  const place = (q.rank || 1) - 1;
  $('win-title').textContent = place === 0 ? 'Winner!' : 'Finished!';
  ($('win-coin') as HTMLImageElement).src = coinSrc(q.color);
  $('win-badge').textContent = MEDAL[place] || '🏅';
  $('win-name').textContent = ribbonText(q);
  $('win-sub').textContent = `finishes in ${ORD[place] || place + 1 + 'th'} place` + (g.over ? ' · game over' : '');
  const box = $('confetti');
  box.innerHTML = '';
  for (let i = 0; i < 90; i++) {
    const c = document.createElement('i');
    const w = 6 + Math.random() * 8;
    c.style.cssText =
      `left:${Math.random() * 100}%;width:${w}px;height:${w * 0.5}px;background:${CONFETTI[i % CONFETTI.length]};` +
      `animation-duration:${2.6 + Math.random() * 2.4}s;animation-delay:${-Math.random() * 4}s;` +
      `--dx:${Math.round(Math.random() * 120 - 60)}px;--rot:${Math.round(Math.random() * 720 - 360)}deg`;
    box.appendChild(c);
  }
  const tune = place === 0 ? 'celebrate_first' : 'celebrate';
  audio.duckMusic(place === 0 ? 6000 : 4200);
  audio.play(tune, 0.95);
  navigator.vibrate?.([60, 60, 120]);
  for (let k = 1; k <= 2; k++) window.setTimeout(() => scene3d.spawnBurstAt(q.seat as 0 | 1 | 2 | 3, E.DONE, 0xffdc66, 34), k * 600);
  show('win-overlay');
  window.clearTimeout(winTimer);
  // during a replay the card shows for a moment and the replay carries on by itself
  if (ui.replay) winTimer = window.setTimeout(() => closeWin(false), 2800);
}
function closeWin(passTurn: boolean): void {
  if (!shown('win-overlay')) return;
  window.clearTimeout(winTimer);
  hide('win-overlay');
  $('confetti').innerHTML = '';
  if (!g) return;
  if (g.over) window.setTimeout(showWin, 300);
  else if (passTurn && !ui.replay && E.canNext(g)) doNext();
}
$('win-go').onclick = () => {
  audio.unlock();
  closeWin(true);
};
function showWin(): void {
  if (!g) return;
  renderRanks(g);
  show('victory-overlay');
}
$('btn-rematch').onclick = () => {
  hide('victory-overlay');
  seatsSt = loadSeats();
  startGame(false);
};
$('btn-setup').onclick = () => {
  hide('victory-overlay');
  openSetup();
};

// ---------------- menu ----------------
$('btn-menu').onclick = () => {
  audio.unlock();
  fullLabel();
  autoLabel();
  recLabel();
  show('menu-overlay');
};
$('m-close').onclick = () => hide('menu-overlay');
function autoLabel(): void {
  $('m-auto').textContent = '🤖 Auto-move: ' + (ui.auto ? 'On' : 'Off');
}
$('m-auto').onclick = () => {
  ui.auto = !ui.auto;
  lsSet(KEY.auto, ui.auto ? '1' : '0');
  autoLabel();
  toast('Auto-move ' + (ui.auto ? 'on' : 'off'));
};
let infoFrom: string | null = null;
function openInfo(id: string, from: string): void {
  infoFrom = from;
  if (from === 'menu') hide('menu-overlay');
  show(id);
}
function closeInfo(id: string): void {
  hide(id);
  if (infoFrom === 'menu') show('menu-overlay');
  infoFrom = null;
}
$('m-rules').onclick = () => openInfo('rules-overlay', 'menu');
$('m-hist').onclick = () => openInfo('hist-overlay', 'menu');
$('btn-rules2').onclick = () => openInfo('rules-overlay', 'setup');
$('btn-close-rules').onclick = () => closeInfo('rules-overlay');
$('hist-close').onclick = () => closeInfo('hist-overlay');
$('m-new').onclick = () => {
  hide('menu-overlay');
  openSetup();
};
$('m-board').onclick = () => {
  const box = $('board-list');
  box.innerHTML = '';
  BOARDS.forEach((b) => {
    const d = document.createElement('div');
    d.className = 'board-opt' + (b.id === boardId ? ' sel' : '');
    d.innerHTML = `<img src="${b.src}" alt=""><b>${b.name}</b>${b.id === boardId ? '<span class="tick">✔</span>' : ''}`;
    d.onclick = () => {
      boardId = b.id;
      lsSet(KEY.board, b.id);
      boardLabel();
      hide('board-overlay');
      hide('menu-overlay');
      refresh();
      toast(b.name);
    };
    box.appendChild(d);
  });
  show('board-overlay');
};
$('board-close').onclick = () => hide('board-overlay');
$('zoom-close').onclick = () => hide('zoom-overlay');
$('btn-zoom').onclick = () => {
  if (!g) return;
  const on = scene3d.toggleZoom(E.cur(g).seat as 0 | 1 | 2 | 3);
  $('btn-zoom').classList.toggle('active', on);
};
$('m-view').onclick = () => {
  hide('menu-overlay');
  scene3d.resetCamera(false);
  $('btn-zoom').classList.remove('active');
};
$('btn-reset-view').onclick = () => {
  audio.play('ui_click', 0.45);
  scene3d.resetCamera(false);
  $('btn-zoom').classList.remove('active');
};
$('btn-audio').onclick = () => {
  audio.unlock();
  const next = !audio.muted;
  audio.setMuted(next);
  saveSetting('dhayam_muted', next ? '1' : '0').catch(() => {});
  $('btn-audio').textContent = next ? '🔇' : '🔊';
};

// ---------------- full screen + keep screen awake (as in the 2D game) ----------------
const docAny = document as any;
const fsEl = (): Element | null => document.fullscreenElement || docAny.webkitFullscreenElement || null;
const fsAvail = (): boolean => !!(document.documentElement.requestFullscreen || (document.documentElement as any).webkitRequestFullscreen);
const appFull = (): boolean => matchMedia('(display-mode: fullscreen)').matches;
let fullPref = lsGet(KEY.full) !== '0'; // full screen on by default, as in the 2D game
function fullLabel(): void {
  $('m-full').textContent = '⛶ Full screen: ' + (fullPref ? 'On' : 'Off');
}
function enterFull(): Promise<void> {
  const d = document.documentElement as any;
  const f = d.requestFullscreen || d.webkitRequestFullscreen;
  if (!f) return Promise.reject();
  try {
    return Promise.resolve(f.call(d, { navigationUI: 'hide' })).then(() => {
      try {
        (screen as any).orientation?.lock?.('any')?.catch?.(() => {});
      } catch {
        /* ignore */
      }
    });
  } catch (e) {
    return Promise.reject(e);
  }
}
function exitFull(): void {
  const f = document.exitFullscreen || docAny.webkitExitFullscreen;
  if (f && fsEl()) f.call(document);
}
$('m-full').onclick = () => {
  fullPref = !fullPref;
  if (fullPref) {
    if (!fsAvail()) toast('This browser cannot go full screen');
    else enterFull().catch(() => {});
  } else {
    exitFull();
    toast(appFull() ? 'Full screen off (the installed app may still hide the status bar)' : 'Full screen off');
  }
  lsSet(KEY.full, fullPref ? '1' : '0');
  fullLabel();
};
['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) =>
  document.addEventListener(ev, () => {
    fullLabel();
    window.setTimeout(() => scene3d.handleResize(), 120);
  })
);
const tallest: Record<string, number> = {};
const orientKey = () => (innerWidth > innerHeight ? 'L' : 'P');
function noteHeight(): void {
  const k = orientKey();
  tallest[k] = Math.max(tallest[k] || 0, innerHeight);
}
noteHeight();
addEventListener('resize', noteHeight);
const barsShowing = () => innerHeight < (tallest[orientKey()] || 0) - 12;
document.addEventListener(
  'pointerdown',
  (e) => {
    const t = e.target as HTMLElement | null;
    if (t && t.closest && t.closest('[data-nofs]')) return;
    if (!fullPref || fsEl() || !fsAvail()) return;
    if (appFull() && !barsShowing()) return;
    enterFull().catch(() => {});
  },
  true
);
let wake: any = null;
function keepAwake(): void {
  try {
    const nav = navigator as any;
    if ('wakeLock' in nav && document.visibilityState === 'visible' && !wake)
      nav.wakeLock
        .request('screen')
        .then((w: any) => {
          wake = w;
          w.addEventListener('release', () => (wake = null));
        })
        .catch(() => {});
  } catch {
    /* ignore */
  }
}
document.addEventListener('visibilitychange', keepAwake);
document.addEventListener('pointerdown', keepAwake, { once: true });

// ---------------- save / load / record / replay (same files as the 2D game) ----------------
const stamp = () => {
  const d = new Date();
  const z = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}`;
};
function downloadJSON(obj: unknown, name: string): void {
  const blob = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1500);
}
let pickFile: ((d: any) => void) | null = null;
$<HTMLInputElement>('file-in').onchange = (e) => {
  const input = e.target as HTMLInputElement;
  const f = input.files && input.files[0];
  input.value = '';
  if (!f || !pickFile) return;
  const cb = pickFile;
  const r = new FileReader();
  r.onload = () => {
    let d = null;
    try {
      d = JSON.parse(String(r.result));
    } catch {
      d = null;
    }
    cb(d);
  };
  r.readAsText(f);
};
function chooseFile(cb: (d: any) => void): void {
  pickFile = cb;
  $('file-in').click();
}
const inProgress = () => !!(g && !g.over && g.players.some((p) => p.opened));
function closeOverlays(): void {
  ['title-overlay', 'menu-overlay'].forEach(hide);
  scene3d.setTitleMode(false);
  $('hud-root').style.display = 'flex';
  $('in-game-dock').style.display = 'flex';
}

$('m-save').onclick = () => {
  if (!g) return;
  downloadJSON({ app: 'dhayam', type: 'save', version: 1, savedAt: new Date().toISOString(), game: cleanGame(g) }, `dhayam-3d-${stamp()}.json`);
  toast('Game saved to your Downloads');
};
function setGame(x: EngineGame): void {
  g = x;
  clearSel();
  ui.fx = false;
  ui.rolling = false;
  fxPending = null;
  ui.lastRoll = null;
  turnNumber = 1;
  aiCooldown = 0.65;
}
function loadFlow(): void {
  chooseFile(async (d) => {
    if (!d || d.app !== 'dhayam') {
      toast('That is not a Dhayam file');
      return;
    }
    if (d.type === 'recording') {
      toast('That file is a recording — use "Play a recording"');
      return;
    }
    const x = d.game;
    const err = validGame(x);
    if (err) {
      toast('Cannot load: ' + err, 4000);
      return;
    }
    if (inProgress() && !shown('title-overlay') && !(await ask('Replace the current game with the saved one?', 'Load saved game'))) return;
    stopRecording(true);
    hide('victory-overlay');
    hide('win-overlay');
    setGame(x);
    closeOverlays();
    save();
    refresh(true);
    toast('Saved game loaded — carry on!');
    if (d.test && d.test.expect) window.setTimeout(() => ask(`${d.test.title}\n\nExpected: ${d.test.expect}`, 'Start test'), 300);
  });
}
$('m-load').onclick = loadFlow;
$('btn-load2').onclick = loadFlow;

function persistRec(): void {
  lsSet(KEY.rec, ui.rec ? JSON.stringify(ui.rec) : null);
}
function recLabel(): void {
  $('m-rec').textContent = ui.rec ? `⏹ Stop recording & save (${ui.rec.events.length} steps)` : '⏺ Start recording';
  $('rec-dot').classList.toggle('on', !!ui.rec && !ui.replay);
}
function startRecording(): void {
  if (!g) return;
  ui.rec = { startedAt: new Date().toISOString(), start: E.clone(g), events: [] };
  persistRec();
  recLabel();
  toast('⏺ Recording started');
}
function stopRecording(silent = false): void {
  if (!ui.rec) return;
  const r = ui.rec;
  ui.rec = null;
  persistRec();
  recLabel();
  if (!r.events.length) {
    if (!silent) toast('Nothing was recorded');
    return;
  }
  downloadJSON(
    { app: 'dhayam', type: 'recording', version: 1, recordedAt: r.startedAt, steps: r.events.length, start: r.start, events: r.events },
    `dhayam-3d-recording-${stamp()}.json`
  );
  toast(`Recording saved to Downloads (${r.events.length} steps)`);
}
function recEv(e: RecEvent): void {
  if (!ui.rec || ui.replay || !g) return;
  ui.rec.events.push(e);
  persistRec();
  recLabel();
  if (g.over) window.setTimeout(() => stopRecording(), 1500);
}
$('m-rec').onclick = () => {
  if (ui.rec) stopRecording();
  else if (g) startRecording();
  hide('menu-overlay');
};

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const idle = async () => {
  while (busy()) await sleep(40);
};
function playFlow(): void {
  chooseFile(async (d) => {
    if (!d || d.app !== 'dhayam') {
      toast('That is not a Dhayam file');
      return;
    }
    if (d.type !== 'recording' || !Array.isArray(d.events)) {
      toast('That file is a saved game — use "Load saved game"');
      return;
    }
    const err = validGame(d.start);
    if (err) {
      toast('Cannot play: ' + err, 4000);
      return;
    }
    if (inProgress() && !shown('title-overlay') && !(await ask('Playing the recording will replace the current game.', 'Play recording'))) return;
    stopRecording(true);
    hide('victory-overlay');
    hide('win-overlay');
    closeOverlays();
    playRecording(d);
  });
}
$('m-play').onclick = playFlow;
$('btn-play2').onclick = playFlow;
const R = { paused: false, stop: false };
function setPauseIcon(): void {
  $('r-pause').textContent = R.paused ? '▶' : '❚❚';
  $('r-pause').setAttribute('aria-label', R.paused ? 'Play' : 'Pause');
}
$('r-pause').onclick = () => {
  R.paused = !R.paused;
  setPauseIcon();
};
$('r-stop').onclick = () => {
  R.stop = true;
  R.paused = false;
  toast('Replay stopped — the game stays at this point');
};
async function playRecording(d: { start: EngineGame; events: RecEvent[] }): Promise<void> {
  setGame(d.start);
  ui.replay = true;
  R.paused = false;
  R.stop = false;
  $('shield').classList.add('on');
  $('rbar').classList.add('on');
  setPauseIcon();
  recLabel();
  refresh(true);
  await sleep(900);
  const n = d.events.length;
  let ok = true;
  for (let i = 0; i < n; i++) {
    while (R.paused && !R.stop) await sleep(100);
    if (R.stop) break;
    $('r-info').textContent = `▶ Replay ${i + 1} / ${n}`;
    if (!(await replayStep(d.events[i]))) {
      ok = false;
      toast(`Recording stopped at step ${i + 1}: it does not match the game`, 5000);
      break;
    }
    await idle();
    await sleep(500);
    while (shown('win-overlay') && !R.stop) await sleep(100);
  }
  ui.replay = false;
  $('shield').classList.remove('on');
  $('rbar').classList.remove('on');
  recLabel();
  save();
  refresh();
  if (ok && !R.stop) {
    toast('Replay finished — you can carry on playing from here');
    if (g && g.over) window.setTimeout(showWin, 600);
  }
}
function replayStep(e: RecEvent): Promise<boolean> {
  return new Promise((res) => {
    const gg = g;
    if (!gg) return res(false);
    if (e.k === 'roll') {
      if (!(E.canRoll(gg) || gg.phase === 'rolling')) return res(false);
      const r = { a: e.a ?? 0, b: e.b ?? 0, v: (e.v ?? 12) as Throw };
      ui.rolling = true;
      clearSel();
      ui.lastRoll = null;
      refresh();
      rollDice(r, () => {
        afterRoll(r);
        res(true);
      });
    } else if (e.k === 'move') {
      ui.selThrow = e.t ?? null;
      refresh();
      window.setTimeout(() => {
        const ev = E.doMove(gg, e.from ?? 0, e.t as Throw);
        ui.selThrow = null;
        if (!ev) return res(false);
        afterMove(ev);
        res(true);
      }, 450);
    } else if (e.k === 'jodu') {
      const combo = e.combo || [];
      toast(`Jodu: ${combo.join(' + ')} → ${combo.reduce((a, b) => a + b, 0) / 2} steps`, 1400);
      window.setTimeout(() => {
        const ev = E.doJodu(gg, e.from ?? 0, combo);
        if (!ev) return res(false);
        afterMove(ev);
        res(true);
      }, 450);
    } else if (e.k === 'all6') {
      const seat = E.cur(gg).seat;
      const ev = E.doAll6(gg);
      if (!ev) return res(false);
      audio.play('pazhuthal', 0.8);
      scene3d.spawnBurstAt(seat, 0, 0xffe066, 28);
      toast('All 6 coins are out!');
      refresh();
      res(true);
    } else if (e.k === 'undo') {
      toast('↶ Undo', 900);
      res(E.undo(gg));
      refresh();
    } else if (e.k === 'redo') {
      toast('Redo ↷', 900);
      res(E.redo(gg));
      refresh();
    } else if (e.k === 'next') {
      const okk = E.next(gg);
      ui.lastRoll = null;
      turnNumber++;
      refresh();
      res(okk);
    } else res(false);
  });
}

// ---------------- phone back button: confirm before leaving ----------------
let backArmed = false;
let leaving = false;
function armBack(): void {
  if (!backArmed && !leaving && !shown('exit-overlay')) {
    try {
      history.pushState({ dhayam3d: 1 }, '');
      backArmed = true;
    } catch {
      /* ignore */
    }
  }
}
document.addEventListener('pointerdown', armBack, true);
window.addEventListener('popstate', () => {
  backArmed = false;
  if (leaving) return;
  const top = ['ask-overlay', 'pawn-overlay', 'pick-overlay', 'jodu-overlay', 'hist-overlay', 'rules-overlay', 'menu-overlay'].find(shown);
  if (top === 'ask-overlay') {
    $('ask-no').click();
    armBack();
    return;
  }
  if (shown('exit-overlay')) return; // second back while asking: let the app close
  if (shown('win-overlay')) {
    closeWin(true);
    armBack();
    return;
  }
  if (top === 'rules-overlay' || top === 'hist-overlay') {
    closeInfo(top);
    armBack();
    return;
  }
  if (top) {
    hide(top);
    armBack();
    return;
  }
  if (ui.replay && !R.paused) {
    R.paused = true;
    setPauseIcon();
  }
  show('exit-overlay'); // not re-armed: pressing back again leaves
});
$('ex-stay').onclick = () => {
  hide('exit-overlay');
  armBack();
};
$('ex-leave').onclick = () => {
  save();
  leaving = true;
  hide('exit-overlay');
  if (fsEl()) exitFull();
  try {
    window.close();
  } catch {
    /* ignore */
  }
  show('bye-overlay');
};
$('bye-overlay').onclick = () => {
  leaving = false;
  hide('bye-overlay');
  armBack();
};

// ---------------- setup ----------------
// 2–4 players; Player 1 bottom, then clockwise; each picks one of the 10 pawns (no two the same)
const SEATMAP: Record<number, number[]> = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
const SIDE = ['bottom', 'left', 'top', 'right'];
interface SeatSt {
  color: string;
  name: string;
  auto: boolean;
}
let seatsSt: { count: number; seats: SeatSt[] } = loadSeats();
function loadSeats(): { count: number; seats: SeatSt[] } {
  let s: { count: number; seats: SeatSt[] } | null = null;
  try {
    s = JSON.parse(lsGet(KEY.setup) || 'null');
  } catch {
    s = null;
  }
  if (!s || !Array.isArray(s.seats) || s.seats.length !== 4)
    s = { count: 4, seats: E.COLORS.map((c) => ({ color: c, name: NAMES[c], auto: false })) };
  const seen = new Set<string>();
  const st = s;
  st.seats.forEach((x) => {
    if (!E.ALL_COLORS.includes(x.color) || seen.has(x.color))
      x.color = E.ALL_COLORS.find((c) => !seen.has(c) && !st.seats.some((y) => y !== x && y.color === c)) || 'amber';
    seen.add(x.color);
    x.name = String(x.name ?? '');
    x.auto = !!x.auto;
  });
  st.count = Math.min(4, Math.max(2, +st.count || 4));
  return st;
}
function saveSeats(): void {
  lsSet(KEY.setup, JSON.stringify(seatsSt));
}
const isDefaultName = (n: string) => !n || isOldDefaultName(n);
function drawSeats(): void {
  $('player-count-row')
    .querySelectorAll<HTMLButtonElement>('.count-btn')
    .forEach((b) => b.classList.toggle('active', Number(b.dataset.count) === seatsSt.count));
  const box = $('seat-list');
  box.innerHTML = '';
  seatsSt.seats.slice(0, seatsSt.count).forEach((st, k) => {
    const d = document.createElement('div');
    d.className = 'seat-row';
    d.style.gap = '8px';
    d.innerHTML =
      `<span class="seat-no">Player ${k + 1}<br><small>${SIDE[SEATMAP[seatsSt.count][k]]}</small></span>` +
      `<button type="button" class="gem-btn" title="Change pawn (${NAMES[st.color]})"><img src="${coinSrc(st.color)}" alt="${NAMES[st.color]}"></button>` +
      `<input type="text" maxlength="14" value="${esc(st.name)}" aria-label="Name of player ${k + 1}">` +
      `<label class="bot-box" title="Computer player">${BOT}<input type="checkbox" ${st.auto ? 'checked' : ''}></label>`;
    (d.querySelector('.gem-btn') as HTMLElement).onclick = () => openPawnPicker(k);
    (d.querySelector('input[type=text]') as HTMLInputElement).oninput = (ev) => {
      st.name = (ev.target as HTMLInputElement).value;
      saveSeats();
    };
    (d.querySelector('input[type=checkbox]') as HTMLInputElement).onchange = (ev) => {
      st.auto = (ev.target as HTMLInputElement).checked;
      saveSeats();
    };
    box.appendChild(d);
  });
}
function openPawnPicker(k: number): void {
  const grid = $('pawn-grid');
  grid.innerHTML = '';
  const used = seatsSt.seats.slice(0, seatsSt.count).map((s, i) => (i === k ? null : s.color));
  PICK_ORDER.forEach((c) => {
    const owner = used.indexOf(c);
    const o = document.createElement('div');
    o.className = 'pawn-opt' + (seatsSt.seats[k].color === c ? ' sel' : '') + (owner >= 0 ? ' taken' : '');
    o.innerHTML =
      `<img class="gem-big" src="${coinSrc(c)}" alt=""><span>${NAMES[c]}</span>` +
      (owner >= 0 ? `<small>${esc(seatsSt.seats[owner].name || NAMES[c])}</small>` : '');
    if (owner < 0)
      o.onclick = () => {
        const st = seatsSt.seats[k];
        const hiddenSeat = seatsSt.seats.findIndex((s, i) => i >= seatsSt.count && s.color === c);
        if (hiddenSeat >= 0) {
          seatsSt.seats[hiddenSeat].color = st.color;
          if (isDefaultName(seatsSt.seats[hiddenSeat].name)) seatsSt.seats[hiddenSeat].name = NAMES[st.color];
        }
        if (isDefaultName(st.name)) st.name = NAMES[c];
        st.color = c;
        saveSeats();
        drawSeats();
        hide('pawn-overlay');
      };
    grid.appendChild(o);
  });
  show('pawn-overlay');
}
$('pawn-close').onclick = () => hide('pawn-overlay');
$('player-count-row')
  .querySelectorAll<HTMLButtonElement>('.count-btn')
  .forEach((btn) =>
    btn.addEventListener('click', () => {
      audio.play('ui_click', 0.45);
      seatsSt.count = Number(btn.dataset.count);
      saveSeats();
      drawSeats();
    })
  );
function openSetup(): void {
  seatsSt = loadSeats();
  drawSeats();
  let hasSave = false;
  try {
    const s = JSON.parse(lsGet(KEY.save) || 'null');
    hasSave = !!(s && !s.over);
  } catch {
    hasSave = false;
  }
  $('btn-resume').style.display = hasSave ? 'block' : 'none';
  $('hud-root').style.display = 'none';
  scene3d.setTitleMode(true);
  show('title-overlay');
  refresh();
}
function startGame(random: boolean): void {
  audio.unlock();
  saveSeats();
  if (ui.rec) stopRecording();
  const map = SEATMAP[seatsSt.count];
  const seatsIn = seatsSt.seats.slice(0, seatsSt.count).map((st, k) => ({
    seat: map[k],
    name: (st.name || '').trim() || NAMES[st.color],
    color: st.color,
    auto: !!st.auto,
  }));
  const ng = random ? randomGame(seatsIn) : E.newGame(seatsIn);
  ng.players.forEach((p) => {
    const st = seatsIn.find((x) => x.seat === p.seat)!;
    p.auto = st.auto;
    p.color = st.color;
  });
  setGame(ng);
  if (random) toast('🎲 Random board — nobody has done a Vettudhal yet');
  closeOverlays();
  save();
  refresh(true);
  if ($<HTMLInputElement>('rec-new').checked) startRecording();
}
$('btn-start-game').onclick = () => startGame(false);
$('btn-random-game').onclick = () => startGame(true);
$('btn-resume').onclick = () => {
  let x: EngineGame | null = null;
  try {
    x = JSON.parse(lsGet(KEY.save) || 'null');
  } catch {
    x = null;
  }
  if (!x || validGame(x)) {
    toast('The saved game could not be read');
    return;
  }
  if (x.phase === 'rolling') x.phase = x.round.length ? 'rolling' : 'roll';
  setGame(x);
  closeOverlays();
  refresh(true);
};

// ---------------- keyboard (desktop) ----------------
window.addEventListener('keydown', (e) => {
  if (shown('win-overlay') && !ui.replay && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) {
    e.preventDefault();
    closeWin(true);
    return;
  }
  if (!g || overlayOpen() || ui.replay || autoTurn()) return;
  const t = e.target as HTMLElement;
  if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
  if (e.code === 'Space') {
    e.preventDefault();
    humanRoll();
  } else if (e.code === 'Enter' && E.canNext(g) && !busyHard()) {
    e.preventDefault();
    doNext();
  } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey) && !busyHard()) {
    e.preventDefault();
    if (e.shiftKey) doRedo();
    else doUndo();
  } else if (e.code === 'KeyY' && (e.ctrlKey || e.metaKey) && !busyHard()) {
    e.preventDefault();
    doRedo();
  }
});
window.addEventListener('pointerdown', () => audio.unlock(), { once: true });

// ---------------- test / automation handle ----------------
function syncWindowGameState(): void {
  if (!window.game || !g) return;
  const p = E.cur(g);
  const winner = g.over && g.ranks.length ? g.players.findIndex((q) => q.seat === g!.ranks[0]) : -1;
  window.game.state = {
    screen: screen(),
    score: g.players[0].coins.filter((c) => c === E.DONE).length,
    lives: 6,
    player: {
      index: g.turn,
      name: p.name,
      phase: g.over ? 'gameover' : (E.canRoll(g) || g.phase === 'rolling') ? 'rolling' : 'moving',
      finished: p.coins.filter((c) => c === E.DONE).length,
      throwsRemaining: E.tallyTotal(g.tally),
    },
    turnNumber,
    winnerIndex: winner >= 0 ? winner : null,
  };
}

function stepSimulation(dt: number): void {
  if (paused) return;
  if (fxPending) {
    fxPending.t -= dt;
    if (fxPending.t <= 0) {
      const f = fxPending.fn;
      fxPending = null;
      f();
    }
  }
  stepAI(dt);
  scene3d.update(dt);
  const b = busyHard();
  if (ui.wasBusy && !b) refresh(); // pawns finished sliding: show the next choices
  ui.wasBusy = b;
}

window.game = {
  state: {
    screen: 'title',
    score: 0,
    lives: 6,
    player: { index: 0, name: '', phase: 'rolling', finished: 0, throwsRemaining: 0 },
    turnNumber: 1,
    winnerIndex: null,
  },
  sim(seconds: number) {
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
    humanRoll();
  },
  startMatch() {
    seatsSt = loadSeats();
    startGame(false);
  },
};
(window as any).__dhayam3d = {
  get g() {
    return g;
  },
  set g(v: EngineGame | null) {
    if (!v) return;
    setGame(v);
    refresh(true);
  },
  E,
  ui,
  refresh,
};

async function boot(): Promise<void> {
  loadSetting('dhayam_muted').then((val) => {
    if (val === '1') {
      audio.setMuted(true);
      $('btn-audio').textContent = '🔇';
    }
  });
  recLabel();
  boardLabel();
  await scene3d.loadModels();
  g = g || E.newGame([0, 1, 2, 3].map((k) => ({ seat: k, name: NAMES[E.COLORS[k]] })));
  openSetup();
  refresh(true);

  const timer = new THREE.Timer();
  function animate(time: number) {
    requestAnimationFrame(animate);
    timer.update(time);
    const dt = Math.min(timer.getDelta(), 0.05);
    stepSimulation(dt);
    scene3d.render();
  }
  requestAnimationFrame(animate);
}

boot().catch((err) => {
  console.error('Failed to boot Dhayam 3D:', err);
});
