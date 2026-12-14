/*
 * DOM helpers for the HUD and the dialogs that came over from the 2D game
 * (menu, setup, "Which coin?", Jodu move, pawn picker, finishing places, toasts, questions).
 */
import { GEM_PALETTES } from './types';
import { E, EngineGame, NAMES, gemOf, Throw } from './rules';

export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;

export const esc = (s: unknown): string =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export const BOT = '🤖 ';

export function hexOf(color: string): string {
  return GEM_PALETTES[gemOf(color)].hex;
}

export function gemDot(color: string, extra = ''): string {
  return `<span class="gem-dot" style="background:${hexOf(color)};${extra}"></span>`;
}

export function show(id: string): void {
  $(id).classList.remove('hidden');
  const m = $(id).querySelector('.royal-modal');
  if (m) (m as HTMLElement).scrollTop = 0;
}
export function hide(id: string): void {
  $(id).classList.add('hidden');
}
export function shown(id: string): boolean {
  return !$(id).classList.contains('hidden');
}

let toastTimer = 0;
export function toast(text: string, ms = 2600, bot = false): void {
  const el = $('toast');
  el.textContent = (bot ? BOT : '') + text;
  el.style.display = 'block';
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => (el.style.display = 'none'), ms);
}

/** A yes/no question (same as the 2D game's ask()). */
export function ask(msg: string, ok = 'Continue'): Promise<boolean> {
  return new Promise((res) => {
    $('ask-msg').textContent = msg;
    $('ask-ok').textContent = ok;
    show('ask-overlay');
    const done = (v: boolean) => {
      hide('ask-overlay');
      $('ask-ok').onclick = $('ask-no').onclick = null;
      res(v);
    };
    $('ask-ok').onclick = () => done(true);
    $('ask-no').onclick = () => done(false);
  });
}

export interface HudSel {
  selThrow: Throw | null;
  selFrom: number | null;
  selJodu: boolean;
}

export interface HudInfo {
  busy: boolean; // dice rolling or pawns moving
  replay: boolean;
  recording: boolean;
  lastRoll: { a: number; b: number; v: number } | null;
}

/** Draws the right-hand panel from the engine game (same contents as the 2D side panel). */
export function renderHud(g: EngineGame, sel: HudSel, info: HudInfo, onThrow: (t: Throw) => void): void {
  const p = E.cur(g);
  $('turn-dot').style.background = hexOf(p.color);
  $('turn-name').textContent = `${p.auto ? BOT : ''}${p.name}'s turn`;
  $('rec-dot').classList.toggle('on', info.recording && !info.replay);
  $('status-banner').textContent = g.msg || '';

  // players
  const pl = $('player-scores');
  pl.innerHTML = '';
  g.players.forEach((q, i) => {
    const fin = q.coins.filter((c) => c === E.DONE).length;
    const d = document.createElement('div');
    d.className = 'player-badge' + (i === g.turn ? ' active' : '');
    const state = q.rank ? `🏆 ${q.rank}` : `${q.opened ? '' : '⏳ '}${q.struck ? '⚔️ ' : ''}${fin}/6`;
    d.innerHTML = `<div class="badge-header">${gemDot(q.color)}<span>${q.auto ? BOT : ''}${esc(q.name)}</span></div><div class="badge-score">${state}</div>`;
    d.title = `${NAMES[q.color] || q.color}${q.opened ? '' : ' · waiting for a Dhayam'}${q.struck ? ' · has done a Vettudhal' : ''}`;
    pl.appendChild(d);
  });

  // roll tray
  const human = !p.auto && !info.replay && !g.over;
  const canRollNow = (E.canRoll(g) || g.phase === 'rolling') && !info.busy && human;
  $('roll-tray').classList.toggle('disabled', !canRollNow);
  const title = $('roll-tray-title');
  if (g.over) title.textContent = 'Game over';
  else if (p.auto && !info.replay) title.textContent = `${p.name} is playing…`;
  else if (info.busy) title.textContent = '…';
  else if (canRollNow) {
    title.textContent =
      g.phase === 'rolling'
        ? 'Roll again — tap here'
        : g.phase === 'move' && g.bonus > 0
          ? `Extra roll (${g.bonus}) — tap here`
          : 'Tap here to roll the dhayakattai';
  } else if (g.phase === 'move') title.textContent = 'Use your throws below';
  else title.textContent = g.phase === 'done' ? 'Tap Next ➜' : '';

  const row = $('roll-result-row');
  row.innerHTML = '';
  if (info.lastRoll) {
    const rod = (pips: number) => {
      const r = document.createElement('div');
      r.className = 'brass-rod-chip';
      for (let i = 0; i < pips; i++) {
        const s = document.createElement('span');
        s.className = 'brass-pip';
        r.appendChild(s);
      }
      return r;
    };
    const badge = document.createElement('span');
    badge.className = 'roll-sum-badge';
    badge.textContent = info.lastRoll.v === 1 ? 'Dhayam (1)' : `= ${info.lastRoll.v}`;
    row.append(rod(info.lastRoll.a), rod(info.lastRoll.b), badge);
  }

  // tally (1, 2, 3, 4, 5, 6, 12)
  const legalFrom =
    sel.selFrom !== null
      ? new Set(E.THROWS.filter((t) => g.tally[t] && E.legalMovesFor(p, t, g.forbidden).some((m) => m.from === sel.selFrom)))
      : null;
  const grid = $('tally-grid');
  grid.innerHTML = '';
  E.THROWS.forEach((t) => {
    const n = g.tally[t];
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className =
      'tally-chip' +
      (n > 0 ? ' has-count' : '') +
      (sel.selThrow === t ? ' selected' : '') +
      (legalFrom && n > 0 && !legalFrom.has(t) ? ' dim' : '');
    chip.disabled = n <= 0 || g.phase !== 'move' || info.busy || !human;
    chip.innerHTML = `<span class="tally-val">${t}</span><span class="tally-cnt">×${n}</span>`;
    chip.addEventListener('click', () => onThrow(t));
    grid.appendChild(chip);
  });

  $<HTMLButtonElement>('btn-undo').disabled = info.busy || !human || !g.history.length;
  $<HTMLButtonElement>('btn-redo').disabled = info.busy || !human || !g.redo.length;
  $<HTMLButtonElement>('btn-next').disabled = info.busy || !human || !E.canNext(g);
  $('btn-all6').classList.toggle('hidden', !(human && g.phase === 'move' && E.canAll6(p, g.tally) && !info.busy));
  $('btn-jodu').classList.toggle(
    'hidden',
    !(
      human &&
      g.phase === 'move' &&
      !info.busy &&
      sel.selFrom !== null &&
      !sel.selJodu &&
      E.joduSources(p).get(sel.selFrom) === 'form' &&
      E.legalJoduMoves(p, g.tally, g.forbidden, sel.selFrom).length > 0
    )
  );
}

/** The finishing places: 🥇🥈🥉4️⃣ (same as the 2D game). */
export function renderRanks(g: EngineGame): void {
  const r = $('ranks');
  r.innerHTML = '';
  g.ranks.forEach((seat, i) => {
    const q = g.players.find((p) => p.seat === seat);
    if (!q) return;
    r.innerHTML += `<div class="rank-row"><span>${['🥇', '🥈', '🥉', '4️⃣'][i]}</span>${gemDot(q.color)}<span>${esc(q.name)}</span></div>`;
  });
}
