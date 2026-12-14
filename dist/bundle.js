var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/dhayam2d/engine.js
var require_engine = __commonJS({
  "src/dhayam2d/engine.js"(exports, module) {
    var Engine2 = (() => {
      const COLORS = ["amber", "blue", "red", "green"];
      const ALL_COLORS = ["amber", "blue", "red", "green", "diamond", "pearl", "black", "violet", "pink", "lavender"];
      const THROWS = [1, 2, 3, 4, 5, 6, 12];
      const BASE = -1, LAST_LOOP = 51, POINT9 = 57, DONE = 58, HOME_COL_END = 4;
      const EXTRA_ROLL = /* @__PURE__ */ new Set([1, 5, 6, 12]);
      const P0 = [
        [6, 8],
        [6, 9],
        [6, 10],
        [6, 11],
        [6, 12],
        [5, 12],
        [5, 11],
        [5, 10],
        [5, 9],
        [5, 8],
        [4, 8],
        [4, 7],
        [3, 7],
        [2, 7],
        [1, 7],
        [0, 7],
        [0, 6],
        [0, 5],
        [1, 5],
        [2, 5],
        [3, 5],
        [4, 5],
        [4, 4],
        [5, 4],
        [5, 3],
        [5, 2],
        [5, 1],
        [5, 0],
        [6, 0],
        [7, 0],
        [7, 1],
        [7, 2],
        [7, 3],
        [7, 4],
        [8, 4],
        [8, 5],
        [9, 5],
        [10, 5],
        [11, 5],
        [12, 5],
        [12, 6],
        [12, 7],
        [11, 7],
        [10, 7],
        [9, 7],
        [8, 7],
        [8, 8],
        [7, 8],
        [7, 9],
        [7, 10],
        [7, 11],
        [7, 12]
      ];
      const SAFE = /* @__PURE__ */ new Set(["4,4", "8,4", "4,8", "8,8", "6,0", "0,6", "12,6", "6,12"]);
      function rotCell(c, r, k) {
        for (let i = 0; i < k; i++) {
          const t = c;
          c = 12 - r;
          r = t;
        }
        return [c, r];
      }
      const CELL = COLORS.map((_, k) => P0.map(([c, r]) => rotCell(c, r, k)));
      const cellKey = (k, step) => CELL[k][step].join(",");
      const isSafeStep = (k, step) => SAFE.has(cellKey(k, step));
      const onLoop = (s) => s >= 0 && s <= LAST_LOOP;
      const clone = (o) => JSON.parse(JSON.stringify(o));
      const emptyTally = () => ({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 12: 0 });
      const tallyTotal = (t) => THROWS.reduce((a, v) => a + t[v], 0);
      const comboKey = (c) => c.slice().sort((a, b) => a - b).join("+");
      function newGame(seats) {
        const players = seats.map((s) => ({
          seat: s.seat,
          color: s.color || COLORS[s.seat],
          name: s.name,
          auto: !!s.auto,
          coins: [BASE, BASE, BASE, BASE, BASE, BASE],
          pair: [-1, -1, -1, -1, -1, -1],
          opened: false,
          struck: false,
          rank: null
        }));
        players.sort((a, b) => a.seat - b.seat);
        return {
          players,
          turn: 0,
          phase: "roll",
          tally: emptyTally(),
          round: [],
          bonus: 0,
          forbidden: [],
          strikes: [],
          history: [],
          redo: [],
          ranks: [],
          over: false,
          msg: `${players[0].name}: roll the dhayakattai`,
          lastRoll: null
        };
      }
      const cur = (g2) => g2.players[g2.turn];
      const snap = (g2) => clone({ players: g2.players, tally: g2.tally, bonus: g2.bonus, phase: g2.phase, ranks: g2.ranks, over: g2.over, msg: g2.msg, strikes: g2.strikes });
      function restore(g2, s) {
        Object.assign(g2, clone(s));
      }
      const isSingle = (p, i) => !p.pair || p.pair[i] < 0;
      function singlesAt(p, step) {
        const r = [];
        p.coins.forEach((c, i) => {
          if (c === step && isSingle(p, i)) r.push(i);
        });
        return r;
      }
      function jodusAt(p, step) {
        const r = [];
        p.coins.forEach((c, i) => {
          if (c === step && !isSingle(p, i) && p.pair[i] > i) r.push([i, p.pair[i]]);
        });
        return r;
      }
      function jodusOf(p) {
        const r = [];
        p.coins.forEach((c, i) => {
          if (!isSingle(p, i) && p.pair[i] > i) r.push({ step: c, a: i, b: p.pair[i] });
        });
        return r;
      }
      function legalMovesFor(p, t, forbidden) {
        const res = [], seen = /* @__PURE__ */ new Set();
        const inBase = p.coins.some((c) => c === BASE);
        p.coins.forEach((s, i) => {
          if (!isSingle(p, i) || seen.has(s)) return;
          seen.add(s);
          let to = null;
          if (s === BASE) {
            if (t === 1 || t === 5) to = 0;
          } else if (s < DONE) {
            if (t === 1 && inBase) return;
            const n = s + t;
            if (n <= DONE && (p.struck || n <= LAST_LOOP)) to = n;
          }
          if (to === null) return;
          if (forbidden && forbidden.includes(`${s}:${t}`)) return;
          res.push({ kind: "move", from: s, to, t });
        });
        return res;
      }
      function canAll6(p, tally) {
        return p.coins.every((c) => c === BASE) && tally[1] > 0 && tally[5] > 0;
      }
      function joduSources(p) {
        const src = /* @__PURE__ */ new Map();
        jodusOf(p).forEach((j) => {
          if (j.step < DONE) src.set(j.step, "jodu");
        });
        for (let s = 0; s <= HOME_COL_END; s++) if (!src.has(s) && singlesAt(p, s).length >= 2) src.set(s, "form");
        return src;
      }
      function evenCombos(tally, noOnes) {
        const vals = THROWS.filter((v) => tally[v] > 0 && !(noOnes && v === 1)), out = [];
        (function rec(i, acc, sum) {
          if (i === vals.length) {
            if (acc.length && sum % 2 === 0) out.push(acc.slice());
            return;
          }
          const v = vals[i];
          for (let n = 0; n <= tally[v]; n++) {
            for (let k = 0; k < n; k++) acc.push(v);
            rec(i + 1, acc, sum + v * n);
            for (let k = 0; k < n; k++) acc.pop();
          }
        })(0, [], 0);
        return out;
      }
      function joduTarget(p, from, combo) {
        const h = combo.reduce((a, b) => a + b, 0) / 2;
        const to = from + h;
        if (to > DONE) return null;
        if (!p.struck && to > LAST_LOOP) return null;
        return to;
      }
      function legalJoduMoves(p, tally, forbidden, onlyFrom) {
        const res = [];
        const src = joduSources(p);
        if (!src.size) return res;
        const inBase = p.coins.some((c) => c === BASE);
        const combos = evenCombos(tally, inBase);
        src.forEach((kind, from) => {
          if (onlyFrom !== void 0 && onlyFrom !== from) return;
          combos.forEach((combo) => {
            const to = joduTarget(p, from, combo);
            if (to === null) return;
            if (forbidden && forbidden.includes(`J${from}:${comboKey(combo)}`)) return;
            res.push({ kind: "jodu", from, to, combo, form: kind === "form" });
          });
        });
        return res;
      }
      function strikeVictims(g2, p, to, moverIsJodu) {
        if (to === POINT9) {
          const occ2 = [];
          g2.players.forEach((q, pi) => {
            if (q.seat === p.seat) return;
            q.coins.forEach((c, ci) => {
              if (c === POINT9 && (moverIsJodu || isSingle(q, ci))) occ2.push({ pi, ci, jodu: !isSingle(q, ci) });
            });
          });
          return occ2;
        }
        if (!onLoop(to) || isSafeStep(p.seat, to)) return [];
        const key = cellKey(p.seat, to);
        const occ = [];
        g2.players.forEach((q, pi) => {
          if (q.seat === p.seat) return;
          q.coins.forEach((c, ci) => {
            if (onLoop(c) && cellKey(q.seat, c) === key) occ.push({ pi, ci, jodu: !isSingle(q, ci) });
          });
        });
        if (!occ.length) return [];
        const oppJodu = occ.some((o) => o.jodu);
        if (moverIsJodu) return oppJodu ? occ : occ.filter((o) => !o.jodu);
        if (oppJodu) return [];
        return occ;
      }
      function applyStrike(g2, victims) {
        const seats = /* @__PURE__ */ new Set(), out = [];
        victims.forEach((o) => {
          const q = g2.players[o.pi];
          seats.add(q.seat);
          out.push({ seat: q.seat, from: q.coins[o.ci] });
          const partner = q.pair[o.ci];
          q.coins[o.ci] = BASE;
          q.pair[o.ci] = -1;
          if (partner >= 0 && q.pair[partner] === o.ci) q.pair[partner] = -1;
        });
        return { struck: out, players: seats.size };
      }
      function feasible(g2) {
        const p = cur(g2);
        const oppSingles = /* @__PURE__ */ new Set(), oppJodus = /* @__PURE__ */ new Set();
        g2.players.forEach((q) => {
          if (q.seat !== p.seat) q.coins.forEach((c, i) => {
            if (onLoop(c) && !isSafeStep(q.seat, c)) (isSingle(q, i) ? oppSingles : oppJodus).add(cellKey(q.seat, c));
          });
        });
        const strikes = (cell, isJodu) => isJodu ? oppSingles.has(cell) || oppJodus.has(cell) : !oppJodus.has(cell) && oppSingles.has(cell);
        const memo = /* @__PURE__ */ new Map();
        let nodes = 0;
        const LIMIT = 25e4;
        function rec(st) {
          if (st.coins.every((c) => c === DONE)) return true;
          if (tallyTotal(st.tally) === 0) return true;
          if (++nodes > LIMIT) return true;
          const sing = [], jod = [];
          st.coins.forEach((c, i) => {
            if (st.pair[i] < 0) sing.push(c);
            else if (st.pair[i] > i) jod.push(c);
          });
          const key = sing.sort((a, b) => a - b).join(",") + "/" + jod.sort((a, b) => a - b).join(",") + "|" + (st.struck ? 1 : 0) + "|" + THROWS.map((v) => st.tally[v]).join(",");
          if (memo.has(key)) return memo.get(key);
          let ok = false;
          const pp = { coins: st.coins, pair: st.pair, struck: st.struck, seat: p.seat };
          if (canAll6(pp, st.tally)) {
            const t2 = { ...st.tally };
            t2[1]--;
            t2[5]--;
            ok = rec({ coins: [0, 0, 0, 0, 0, 0], pair: st.pair.slice(), struck: st.struck, tally: t2 });
          }
          for (const t of THROWS) {
            if (ok) break;
            if (!st.tally[t]) continue;
            for (const m of legalMovesFor(pp, t, g2.forbidden)) {
              const c2 = st.coins.slice();
              const ci = c2.findIndex((c, i) => c === m.from && st.pair[i] < 0);
              c2[ci] = m.to;
              const s2 = st.struck || onLoop(m.to) && !isSafeStep(p.seat, m.to) && strikes(cellKey(p.seat, m.to), false);
              const t2 = { ...st.tally };
              t2[t]--;
              if (rec({ coins: c2, pair: st.pair, struck: s2, tally: t2 })) {
                ok = true;
                break;
              }
            }
          }
          if (!ok) for (const m of legalJoduMoves(pp, st.tally, g2.forbidden)) {
            const c2 = st.coins.slice(), pr = st.pair.slice();
            let a, b;
            if (m.form) {
              const s = [];
              c2.forEach((c, i) => {
                if (c === m.from && pr[i] < 0 && s.length < 2) s.push(i);
              });
              [a, b] = s;
              pr[a] = b;
              pr[b] = a;
            } else {
              a = c2.findIndex((c, i) => c === m.from && pr[i] > i);
              b = pr[a];
            }
            c2[a] = c2[b] = m.to;
            const s2 = st.struck || onLoop(m.to) && !isSafeStep(p.seat, m.to) && strikes(cellKey(p.seat, m.to), true);
            const t2 = { ...st.tally };
            m.combo.forEach((v) => t2[v]--);
            if (rec({ coins: c2, pair: pr, struck: s2, tally: t2 })) {
              ok = true;
              break;
            }
          }
          memo.set(key, ok);
          return ok;
        }
        return rec({ coins: p.coins.slice(), pair: p.pair.slice(), struck: p.struck, tally: { ...g2.tally } });
      }
      function anyMoveNow(g2) {
        const p = cur(g2);
        if (canAll6(p, g2.tally)) return true;
        if (THROWS.some((t) => g2.tally[t] > 0 && legalMovesFor(p, t, g2.forbidden).length > 0)) return true;
        return legalJoduMoves(p, g2.tally, g2.forbidden).length > 0;
      }
      function rollValue(rand = Math.random) {
        const a = Math.floor(rand() * 4), b = Math.floor(rand() * 4);
        return { a, b, v: a + b === 0 ? 12 : a + b };
      }
      function canRoll(g2) {
        return !g2.over && (g2.phase === "roll" || g2.phase === "move" && g2.bonus > 0 && g2.round.length === 0);
      }
      function applyRoll(g2, r) {
        if (!canRoll(g2) && g2.phase !== "rolling") throw new Error("cannot roll now");
        const p = cur(g2);
        const ev = [];
        if (g2.phase !== "rolling") {
          if (g2.phase === "move") {
            g2.bonus--;
            g2.isBonusRound = true;
          } else g2.isBonusRound = false;
          g2.history = [];
          g2.redo = [];
          g2.phase = "rolling";
          g2.round = [];
        }
        g2.round.push(r.v);
        g2.lastRoll = r;
        if (EXTRA_ROLL.has(r.v)) {
          g2.msg = `${r.v} \u2014 roll again`;
          return ev;
        }
        const round = g2.round;
        g2.round = [];
        if (!p.opened) {
          if (round.includes(1)) {
            p.opened = true;
            ev.push("opened");
          } else {
            g2.msg = `No dhayam this round (${round.join(", ")}) \u2014 throws wasted`;
            ev.push("wasted");
            return finishRoundCheck(g2, ev);
          }
        }
        round.forEach((v) => g2.tally[v]++);
        return finishRoundCheck(g2, ev);
      }
      function finishRoundCheck(g2, ev) {
        g2.phase = "move";
        if (tallyTotal(g2.tally) === 0 && g2.bonus === 0) {
          g2.phase = "done";
          if (!ev.includes("wasted")) g2.msg = "Turn over \u2014 tap Next";
          return ev;
        }
        if (tallyTotal(g2.tally) === 0) {
          g2.msg = `Roll your extra chance (${g2.bonus} left)`;
          return ev;
        }
        if (feasible(g2)) {
          g2.msg = `${cur(g2).name}: pick a number, then a coin`;
          return ev;
        }
        if (g2.isBonusRound && g2.strikes.length) {
          while (g2.strikes.length) {
            const s = g2.strikes.pop();
            restore(g2, s.snap);
            g2.forbidden.push(s.key);
            if (tallyTotal(g2.tally) === 0 || feasible(g2)) break;
          }
          g2.history = [];
          g2.redo = [];
          ev.push("strikeReverted");
          if (tallyTotal(g2.tally) > 0 && feasible(g2)) {
            g2.phase = "move";
            g2.msg = "Vettudhal undone: after the extra throw, not all your throws could be used. Choose another move.";
            return ev;
          }
        }
        g2.tally = emptyTally();
        g2.bonus = 0;
        g2.phase = "done";
        g2.msg = "No legal move \u2014 these throws cannot all be used, so they are cancelled. Tap Next.";
        ev.push("cancelled");
        return ev;
      }
      function landing(g2, p, before, to, isJodu, key, ev) {
        const victims = strikeVictims(g2, p, to, isJodu);
        if (victims.length) {
          const r = applyStrike(g2, victims);
          ev.struck = r.struck;
          ev.strikePlayers = r.players;
          p.struck = true;
          g2.bonus += r.players;
          g2.strikes.push({ snap: before, key });
        }
      }
      function doMove(g2, from, t) {
        const p = cur(g2);
        if (g2.phase !== "move" || !g2.tally[t]) return null;
        const m = legalMovesFor(p, t, g2.forbidden).find((x) => x.from === from);
        if (!m) return null;
        const before = snap(g2);
        g2.history.push(before);
        g2.redo = [];
        const ci = p.coins.findIndex((c, i) => c === from && isSingle(p, i));
        p.coins[ci] = m.to;
        g2.tally[t]--;
        const ev = { type: "move", seat: p.seat, from, to: m.to, t, struck: [], jodu: false };
        landing(g2, p, before, m.to, false, `${from}:${t}`, ev);
        if (m.to === DONE) ev.finished = true;
        afterAction(g2, ev);
        return ev;
      }
      function doJodu(g2, from, combo) {
        const p = cur(g2);
        if (g2.phase !== "move") return null;
        const key = comboKey(combo);
        const m = legalJoduMoves(p, g2.tally, g2.forbidden, from).find((x) => comboKey(x.combo) === key);
        if (!m) return null;
        const before = snap(g2);
        g2.history.push(before);
        g2.redo = [];
        let a, b;
        if (m.form) {
          const s = singlesAt(p, from);
          [a, b] = s;
          p.pair[a] = b;
          p.pair[b] = a;
        } else {
          [a, b] = jodusAt(p, from)[0];
        }
        p.coins[a] = p.coins[b] = m.to;
        combo.forEach((v) => g2.tally[v]--);
        const ev = { type: "move", seat: p.seat, from, to: m.to, combo, struck: [], jodu: true, formed: m.form };
        landing(g2, p, before, m.to, true, `J${from}:${key}`, ev);
        if (m.to === DONE) ev.finished = true;
        afterAction(g2, ev);
        return ev;
      }
      function doAll62(g2) {
        const p = cur(g2);
        if (g2.phase !== "move" || !canAll6(p, g2.tally)) return null;
        g2.history.push(snap(g2));
        g2.redo = [];
        p.coins = [0, 0, 0, 0, 0, 0];
        p.pair = [-1, -1, -1, -1, -1, -1];
        g2.tally[1]--;
        g2.tally[5]--;
        const ev = { type: "all6", seat: p.seat };
        afterAction(g2, ev);
        return ev;
      }
      function afterAction(g2, ev) {
        const p = cur(g2);
        if (p.coins.every((c) => c === DONE)) {
          p.rank = g2.ranks.length + 1;
          g2.ranks.push(p.seat);
          g2.tally = emptyTally();
          g2.bonus = 0;
          g2.phase = "done";
          ev.won = true;
          const left2 = g2.players.filter((q) => q.rank === null);
          if (left2.length <= 1) {
            left2.forEach((q) => {
              q.rank = g2.ranks.length + 1;
              g2.ranks.push(q.seat);
            });
            g2.over = true;
            g2.msg = `${p.name} finishes! Game over.`;
          } else g2.msg = `${p.name} finishes in position ${p.rank}! Tap Next.`;
          return;
        }
        const left = tallyTotal(g2.tally);
        if (left === 0 && g2.bonus === 0) {
          g2.phase = "done";
          g2.msg = "All throws used \u2014 tap Next";
        } else if (left === 0) g2.msg = `\u0BB5\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1! Throw your extra turn (${g2.bonus})`;
        else if (!anyMoveNow(g2)) g2.msg = g2.bonus > 0 ? `Roll your extra chance first (${g2.bonus})` : "This order leaves a throw unusable \u2014 tap Undo and try another order";
        else g2.msg = g2.bonus > 0 ? `\u0BB5\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1! ${g2.bonus} extra throw${g2.bonus > 1 ? "s" : ""} waiting \u2014 use your throws or roll` : "Pick a number, then a coin";
      }
      function undo(g2) {
        if (!g2.history.length) return false;
        g2.redo.push(snap(g2));
        restore(g2, g2.history.pop());
        return true;
      }
      function redo(g2) {
        if (!g2.redo.length) return false;
        g2.history.push(snap(g2));
        restore(g2, g2.redo.pop());
        return true;
      }
      function canNext(g2) {
        return !g2.over && g2.phase === "done" && g2.round.length === 0;
      }
      function next(g2) {
        if (!canNext(g2)) return false;
        const n = g2.players.length;
        let i = g2.turn;
        do {
          i = (i + 1) % n;
        } while (g2.players[i].rank !== null);
        g2.turn = i;
        g2.phase = "roll";
        g2.tally = emptyTally();
        g2.bonus = 0;
        g2.round = [];
        g2.forbidden = [];
        g2.strikes = [];
        g2.history = [];
        g2.redo = [];
        g2.msg = `${cur(g2).name}: roll the dhayakattai`;
        return true;
      }
      function migrate(g2) {
        g2.players.forEach((p) => {
          if (!p.pair) p.pair = [-1, -1, -1, -1, -1, -1];
        });
        return g2;
      }
      return {
        COLORS,
        ALL_COLORS,
        THROWS,
        BASE,
        LAST_LOOP,
        POINT9,
        DONE,
        HOME_COL_END,
        CELL,
        SAFE,
        P0,
        rotCell,
        cellKey,
        isSafeStep,
        newGame,
        cur,
        legalMovesFor,
        legalJoduMoves,
        joduSources,
        evenCombos,
        comboKey,
        canAll6,
        feasible,
        anyMoveNow,
        rollValue,
        canRoll,
        applyRoll,
        doMove,
        doJodu,
        doAll6: doAll62,
        undo,
        redo,
        canNext,
        next,
        tallyTotal,
        isSingle,
        singlesAt,
        jodusAt,
        jodusOf,
        strikeVictims,
        clone,
        migrate
      };
    })();
    if (typeof module !== "undefined") module.exports = Engine2;
  }
});

// src/dhayam2d/ai.js
var require_ai = __commonJS({
  "src/dhayam2d/ai.js"(exports, module) {
    var AI2 = /* @__PURE__ */ ((E2) => {
      const onLoop = (s) => s >= 0 && s <= E2.LAST_LOOP;
      const progress = (s) => s === E2.BASE ? -1 : s;
      function randomGame2(seats, rand = Math.random) {
        const g2 = E2.newGame(seats);
        const taken = /* @__PURE__ */ new Map();
        g2.players.forEach((p) => {
          p.struck = false;
          p.opened = rand() < 0.9;
          if (!p.opened) return;
          const out = 1 + Math.floor(rand() * 6);
          for (let i = 0; i < out; i++) {
            for (let tries = 0; tries < 60; tries++) {
              const s = Math.min(E2.LAST_LOOP, Math.floor(Math.pow(rand(), 0.85) * (E2.LAST_LOOP + 1)));
              const key = E2.cellKey(p.seat, s), safe = E2.isSafeStep(p.seat, s);
              if (!safe && taken.has(key) && taken.get(key) !== p.seat) continue;
              if (!safe) taken.set(key, p.seat);
              p.coins[i] = s;
              break;
            }
          }
        });
        g2.msg = `${g2.players[0].name}: roll the dhayakattai`;
        return g2;
      }
      function danger(g2, seat, step) {
        if (!onLoop(step) || E2.isSafeStep(seat, step)) return 0;
        const key = E2.cellKey(seat, step);
        let n = 0;
        g2.players.forEach((q) => {
          if (q.seat === seat || q.rank !== null) return;
          q.coins.forEach((c) => {
            if (!onLoop(c)) return;
            for (const d of [1, 2, 3, 4, 5, 6, 12]) {
              const t = c + d;
              if (t <= E2.LAST_LOOP && E2.cellKey(q.seat, t) === key) {
                n++;
                break;
              }
            }
          });
        });
        return n;
      }
      function candidates(g2) {
        const p = E2.cur(g2), out = [];
        if (E2.canAll6(p, g2.tally)) out.push({ k: "all6" });
        E2.THROWS.forEach((t) => {
          if (g2.tally[t]) E2.legalMovesFor(p, t, g2.forbidden).forEach((m) => out.push({ k: "move", from: m.from, t, to: m.to }));
        });
        E2.legalJoduMoves(p, g2.tally, g2.forbidden).forEach((m) => out.push({ k: "jodu", from: m.from, combo: m.combo, to: m.to, form: m.form }));
        return out;
      }
      function apply(g2, c) {
        if (c.k === "all6") return E2.doAll6(g2);
        if (c.k === "move") return E2.doMove(g2, c.from, c.t);
        return E2.doJodu(g2, c.from, c.combo);
      }
      function score(g2, c, after, ev) {
        const p = E2.cur(g2);
        let s = Math.random() * 6;
        if (!ev) return -1e9;
        if (ev.struck && ev.struck.length) s += 120 * (ev.strikePlayers || 1) + ev.struck.reduce((a, x) => a + Math.max(0, x.from) * 1.5, 0);
        if (ev.finished) s += 90;
        if (c.k === "all6") return s + 70;
        if (c.from === E2.BASE) s += 35;
        if (c.k === "jodu") s += c.form ? -4 : 6;
        const from = c.from, to = c.to;
        s += (progress(to) - progress(from)) * 0.8;
        const dFrom = from === E2.BASE ? 0 : danger(g2, p.seat, from), dTo = danger(after, p.seat, to);
        const worth = 10 + Math.max(0, to) * 1.2;
        s += dFrom * worth * 0.9 - dTo * worth;
        if (to > E2.LAST_LOOP && to < E2.DONE) s += 20;
        else if (onLoop(to) && E2.isSafeStep(p.seat, to)) s += 12;
        return s;
      }
      function decide(g2) {
        if (g2.over) return null;
        if (g2.phase === "roll" || g2.phase === "rolling") return { k: "roll" };
        if (g2.phase === "done") return { k: "next" };
        if (g2.phase !== "move") return null;
        if (E2.tallyTotal(g2.tally) === 0) return g2.bonus > 0 ? { k: "roll" } : { k: "next" };
        let best = null, bestS = -Infinity, fallback = null;
        for (const c of candidates(g2)) {
          const t = E2.clone(g2);
          const ev = apply(t, c);
          if (!ev) continue;
          const ok = E2.tallyTotal(t.tally) === 0 || t.phase === "done" || E2.feasible(t);
          const sc = score(g2, c, t, ev);
          if (!fallback) fallback = c;
          if (ok && sc > bestS) {
            bestS = sc;
            best = c;
          }
        }
        if (best) return best;
        if (g2.bonus > 0) return { k: "roll" };
        if (g2.history.length) return { k: "undo" };
        return fallback;
      }
      return { randomGame: randomGame2, decide, danger };
    })(typeof Engine !== "undefined" ? Engine : require_engine());
    if (typeof module !== "undefined") module.exports = AI2;
  }
});

// src/main.ts
import * as THREE2 from "three";

// src/rules.ts
var import_engine = __toESM(require_engine());

// src/types.ts
var GEM_PALETTES = {
  blue: { id: "blue", label: "Blue", hex: "#1c56d8", emissive: "#071b52", roughness: 0.12, metalness: 0.08 },
  amber: { id: "amber", label: "Amber", hex: "#d98218", emissive: "#4d2704", roughness: 0.14, metalness: 0.1 },
  red: { id: "red", label: "Red", hex: "#cc1b2c", emissive: "#4a060e", roughness: 0.12, metalness: 0.08 },
  green: { id: "green", label: "Green", hex: "#1c9e44", emissive: "#063814", roughness: 0.12, metalness: 0.08 },
  lavender: { id: "lavender", label: "Lavender", hex: "#8c42d6", emissive: "#2c0d52", roughness: 0.14, metalness: 0.08 },
  diamond: { id: "diamond", label: "Topaz", hex: "#6aa2ee", emissive: "#163d6e", roughness: 0.06, metalness: 0.18 },
  pearl: { id: "pearl", label: "Pearl", hex: "#f3efe6", emissive: "#3d372b", roughness: 0.22, metalness: 0.12 },
  black: { id: "black", label: "Black", hex: "#2b2d36", emissive: "#0c0d12", roughness: 0.14, metalness: 0.25 },
  violet: { id: "violet", label: "Violet", hex: "#57128a", emissive: "#1e0436", roughness: 0.14, metalness: 0.1 },
  pink: { id: "pink", label: "Pink", hex: "#e85d99", emissive: "#4d132d", roughness: 0.14, metalness: 0.08 }
};

// src/rules.ts
var NAMES = {
  amber: "Amber",
  blue: "Blue",
  red: "Red",
  green: "Green",
  diamond: "Topaz",
  // id stays 'diamond' so 2D save files still load
  pearl: "Pearl",
  black: "Black",
  violet: "Violet",
  pink: "Pink",
  lavender: "Lavender"
};
function gemOf(color) {
  return color in GEM_PALETTES ? color : "amber";
}
var pieceId = (pi, ci) => `p${pi}_c${ci}`;
function parsePieceId(id) {
  const m = /^p(\d+)_c(\d+)$/.exec(id);
  return m ? { pi: +m[1], ci: +m[2] } : { pi: -1, ci: -1 };
}
function toView(g2, screen2, canRollNow) {
  const players = g2.players.map((p, i) => ({
    index: i,
    side: p.seat,
    name: p.name,
    gem: gemOf(p.color),
    isAI: !!p.auto
  }));
  const pieces = [];
  g2.players.forEach((p, pi) => {
    p.coins.forEach((c, ci) => {
      const partner = p.pair ? p.pair[ci] : -1;
      const joined = partner >= 0 && c !== import_engine.default.DONE;
      pieces.push({
        id: pieceId(pi, ci),
        playerIndex: pi,
        step: c,
        coin: ci,
        isJodu: joined && partner > ci,
        merged: joined && partner < ci
      });
    });
  });
  return {
    screen: screen2,
    players,
    pieces,
    currentPlayerIndex: g2.turn,
    phase: g2.over ? "gameover" : canRollNow ? "rolling" : "moving"
  };
}
function ownUnitsAt(g2, step) {
  const p = import_engine.default.cur(g2);
  let singles = 0;
  let jodus = 0;
  p.coins.forEach((c, i) => {
    if (c !== step || c === import_engine.default.BASE || c === import_engine.default.DONE) return;
    if (import_engine.default.isSingle(p, i)) singles++;
    else if (p.pair[i] > i) jodus++;
  });
  return { singles, jodus };
}
function movableSteps(g2, selThrow) {
  const set = /* @__PURE__ */ new Set();
  if (g2.phase !== "move" || !selThrow) return set;
  const p = import_engine.default.cur(g2);
  import_engine.default.legalMovesFor(p, selThrow, g2.forbidden).forEach((m) => set.add("" + m.from));
  import_engine.default.legalJoduMoves(p, g2.tally, g2.forbidden).forEach((m) => {
    if (m.combo.includes(selThrow)) {
      set.add("J" + m.from);
      if (m.form) set.add("" + m.from);
    }
  });
  return set;
}
function tapTargets(g2, sel) {
  if (g2.over || g2.phase !== "move") return [];
  const pi = g2.turn;
  const p = import_engine.default.cur(g2);
  const movable = movableSteps(g2, sel.selThrow);
  const out = [];
  p.coins.forEach((c, ci) => {
    if (c === import_engine.default.DONE) return;
    const partner = p.pair[ci];
    if (partner >= 0 && partner < ci) return;
    const isJ = partner >= 0;
    let highlight = false;
    let toStep = null;
    let willCut = false;
    if (sel.selThrow) {
      highlight = movable.has((isJ ? "J" : "") + c);
      if (highlight && !isJ) {
        const m = import_engine.default.legalMovesFor(p, sel.selThrow, g2.forbidden).find((x) => x.from === c);
        if (m) {
          toStep = m.to;
          willCut = import_engine.default.strikeVictims(g2, p, m.to, false).length > 0;
        }
      }
    } else if (sel.selFrom !== null) {
      highlight = c === sel.selFrom && isJ === sel.selJodu;
    }
    out.push({ pieceId: pieceId(pi, ci), highlight, toStep, willCut, isFinish: toStep === import_engine.default.DONE });
  });
  return out;
}
function explain(g2, p, from, t) {
  const inBase = p.coins.includes(import_engine.default.BASE);
  if (g2.forbidden.includes(`${from}:${t}`)) return "That Vettudhal was undone \u2014 choose a different move";
  if (from === import_engine.default.BASE) return "Only a Dhayam or a 5 can bring a coin out of the Veedu";
  if (t === 1 && inBase) return "Dhayam must first bring a coin out of the Veedu (Thoyardhu)";
  if (from === import_engine.default.POINT9 && t !== 1) return "From Dokku, only a Dhayam gives Pazhuthal";
  if (from + t > import_engine.default.DONE) return "Too far \u2014 a coin must finish with an exact count";
  if (!p.struck && from + t > import_engine.default.LAST_LOOP) return "Do at least one Vettudhal before climbing the Malai";
  return "That move is not allowed";
}
function explainNone(g2, t) {
  const p = import_engine.default.cur(g2);
  if (t === 1 && p.coins.includes(import_engine.default.BASE)) return "No coin can use this 1 right now";
  return `No coin can move ${t} right now`;
}
function validGame(x) {
  try {
    if (!x || !Array.isArray(x.players) || x.players.length < 2 || x.players.length > 4) return "players missing";
    for (const p of x.players) {
      if (![0, 1, 2, 3].includes(p.seat)) return "bad seat";
      if (!Array.isArray(p.coins) || p.coins.length !== 6 || p.coins.some((c) => !Number.isInteger(c) || c < -1 || c > 58)) return "bad coin positions for " + p.name;
      if (p.pair && (p.pair.length !== 6 || p.pair.some((q, i) => q !== -1 && (p.pair[q] !== i || p.coins[q] !== p.coins[i])))) return "bad jodu pairs for " + p.name;
      if (p.color === "gold") p.color = "amber";
      if (!import_engine.default.ALL_COLORS.includes(p.color) || x.players.some((q) => q !== p && q.color === p.color)) p.color = import_engine.default.COLORS[p.seat];
      p.name = String(p.name || NAMES[p.color]).slice(0, 14);
    }
    if (!Number.isInteger(x.turn) || x.turn < 0 || x.turn >= x.players.length) return "bad turn";
    if (!["roll", "rolling", "move", "done"].includes(x.phase)) return "bad phase";
    x.tally = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 12: 0 }, x.tally || {});
    if (import_engine.default.THROWS.some((t) => !Number.isInteger(x.tally[t]) || x.tally[t] < 0)) return "bad throws";
    ["round", "forbidden", "ranks", "history", "redo", "strikes"].forEach((k) => {
      if (!Array.isArray(x[k])) x[k] = [];
    });
    x.bonus = Number.isInteger(x.bonus) && x.bonus >= 0 ? x.bonus : 0;
    x.over = !!x.over;
    x.msg = x.msg || "";
    import_engine.default.migrate(x);
    return null;
  } catch {
    return "unreadable";
  }
}
function cleanGame(src) {
  const c = import_engine.default.clone(src);
  c.history = [];
  c.redo = [];
  c.strikes = [];
  delete c.isBonusRound;
  return c;
}

// src/ai.ts
var import_ai = __toESM(require_ai());
var decideAI = import_ai.default.decide;
var randomGame = import_ai.default.randomGame;

// src/scene3d.ts
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// src/board.ts
var BOARD_SIZE = 12.6;
var BOARD_SURFACE_Y = 0.56;
var STEP_VEEDU = -1;
var STEP_MALAI_START = 52;
var STEP_MALAI_END = 56;
var STEP_DOKKU = 57;
var STEP_PAZHUTHAL = 58;
var STEP_PAZHA_KAAI = 39;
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
var X2 = [50, 140, 228, 316, 403, 483, 577, 673, 769, 848, 935, 1023, 1112, 1200];
var Y2 = [50, 144, 234, 324, 413, 494, 583, 673, 764, 847, 935, 1024, 1109, 1198];
var BW2 = 1254;
var S2 = 88;
function interp2(arr, u) {
  if (u <= 0) return arr[0] + u * (arr[1] - arr[0]);
  if (u >= 13) return arr[13] + (u - 13) * (arr[13] - arr[12]);
  const i = Math.floor(u);
  const f = u - i;
  return arr[i] + f * (arr[i + 1] - arr[i]);
}
function uninterp2(arr, p) {
  if (p <= arr[0]) return (p - arr[0]) / (arr[1] - arr[0]);
  if (p >= arr[13]) return 13 + (p - arr[13]) / (arr[13] - arr[12]);
  let i = 0;
  while (i < 12 && p > arr[i + 1]) i++;
  return i + (p - arr[i]) / (arr[i + 1] - arr[i]);
}
function rot2(u, v, side) {
  for (let i = 0; i < side; i++) {
    const t = u;
    u = 13 - v;
    v = t;
  }
  return [u, v];
}
function rotvec2(dx, dy, side) {
  for (let i = 0; i < side; i++) {
    const t = dx;
    dx = -dy;
    dy = t;
  }
  return [dx, dy];
}
var pxToWorld = (x, y) => ({ x: (x / BW2 - 0.5) * BOARD_SIZE, z: (y / BW2 - 0.5) * BOARD_SIZE });
var SOUTH_MALAI_DOKKU_PX = [
  [X2[8] + 0.32 * S2, Y2[13]],
  // 52: Malai 1, outside the right edge of your own arm
  [X2[8] + 0.32 * S2, Y2[12]],
  // 53: Malai 2
  [X2[8] + 0.32 * S2, Y2[11]],
  // 54: Malai 3
  [X2[8] + 0.32 * S2, Y2[10]],
  // 55: Malai 4
  [X2[9] + 12, 878],
  // 56: Malai 5, turning into the corner
  [X2[9] + 29, 820]
  // 57: Dokku, in the corner beside the crossed square
];
function malaiUV(side, step) {
  const [x, y] = SOUTH_MALAI_DOKKU_PX[step - STEP_MALAI_START];
  return rot2(uninterp2(X2, x), uninterp2(Y2, y), side);
}
function malaiWorldPos(side, step, unit = 0) {
  const [u, v] = malaiUV(side, step);
  const [dx, dy] = rotvec2(unit * 0.4 * S2, 0, side);
  return pxToWorld(interp2(X2, u) + dx, interp2(Y2, v) + dy);
}
var BASE0 = [[-0.55, 1.15], [0, 1.15], [0.55, 1.15], [-0.28, 0.8], [0.28, 0.8], [0, 0.47]];
function veeduWorldPos(side, slot) {
  const [bu, bv] = BASE0[slot % BASE0.length];
  const [du, dv] = rotvec2(bu, bv, side);
  return pxToWorld(interp2(X2, 6.5 + du), interp2(Y2, 6.5 + dv));
}
var SQUARE_WORLD = S2 / BW2 * BOARD_SIZE;
function finishWorldPos(side, slot) {
  const [u, v] = rot2(9.35 + 0.5 * (slot % 6), 12.55, side);
  return pxToWorld(interp2(X2, u), interp2(Y2, v));
}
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
function getStepWorldPos(side, step, slotIndex = 0) {
  if (step === STEP_VEEDU) return veeduWorldPos(side, slotIndex);
  if (step === STEP_PAZHUTHAL) return finishWorldPos(side, slotIndex);
  if (step >= STEP_MALAI_START && step <= STEP_DOKKU) return malaiWorldPos(side, step, slotIndex);
  const [sc, sr] = SOUTH_MAIN_TRACK[step];
  const [rc, rr] = rotateGrid(sc, sr, side);
  return gridToWorld(rc, rr);
}
function crowdLayout(n) {
  switch (n) {
    case 1:
      return [[[0, 0]], 1];
    case 2:
      return [[[-0.24, 0], [0.24, 0]], 0.66];
    case 3:
      return [[[0, -0.2], [-0.24, 0.17], [0.24, 0.17]], 0.62];
    case 4:
      return [[[-0.22, -0.19], [0.22, -0.19], [-0.22, 0.19], [0.22, 0.19]], 0.55];
    case 5:
      return [[[-0.17, -0.19], [0.17, -0.19], [-0.31, 0.19], [0, 0.19], [0.31, 0.19]], 0.44];
    case 6:
      return [[[-0.31, -0.19], [0, -0.19], [0.31, -0.19], [-0.31, 0.19], [0, 0.19], [0.31, 0.19]], 0.44];
  }
  const cols = Math.ceil(Math.sqrt(n));
  const rows = Math.ceil(n / cols);
  const step = 0.84 / cols;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    pts.push([(c - (cols - 1) / 2) * step, (r - (rows - 1) / 2) * step]);
  }
  return [pts, Math.max(0.24, step * SQUARE_WORLD / 0.61)];
}

// src/scene3d.ts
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
  onEmptyClicked = null;
  trayHitbox = null;
  /** Another player's pawn (or one that is not a target) was tapped: used for the crowded-square close-up. */
  onOtherPieceClicked = null;
  // Board look: the board picture plus a name ribbon in each player's colour (as in the 2D game)
  boardMat = null;
  boardTex = null;
  boardLookKey = "";
  imgCache = /* @__PURE__ */ new Map();
  // Dice tray velvet: the current player's mat, fading over on turn change
  matLayers = [];
  matNow = "";
  texCache = /* @__PURE__ */ new Map();
  // Gentle dice nudge and tray glow while a human player can roll
  nudgeOn = false;
  nudgeOffset = 0;
  zoomed = false;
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
    this.boardMat = boardMat;
    this.boardTex = boardTex;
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
    for (let i = 0; i < 2; i++) {
      const geo = new THREE.PlaneGeometry(2.45, 2.85);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0.02, transparent: true, opacity: 0, depthWrite: false });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = 0.262 + i * 2e-3;
      mesh.receiveShadow = true;
      mesh.visible = false;
      mesh.raycast = () => {
      };
      trayGroup.add(mesh);
      this.matLayers.push({ mesh, mat, target: 0 });
    }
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
    this.zoomed = false;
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
  syncNewMatch(state) {
    for (const pv of this.pawns.values()) {
      this.pawnGroup.remove(pv.root);
    }
    this.pawns.clear();
    if (!this.pawnTemplate) return;
    for (const piece of state.pieces) {
      const player = state.players[piece.playerIndex];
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
        isValidTarget: false,
        scaleTarget: 1,
        countBadge: null
      });
    }
    this.syncBoardState(state, [], true);
  }
  /**
   * Synchronizes all pawn positions, Jodu visuals, Pazha kaai badges, and valid move rings.
   */
  syncBoardState(state, validMoves, instant = false) {
    this.currentState = state;
    this.validMovesByPiece.clear();
    for (const m of validMoves) {
      this.validMovesByPiece.set(m.pieceId, m);
    }
    const cellGroups = /* @__PURE__ */ new Map();
    const veeduCounts = /* @__PURE__ */ new Map();
    const finishCounts = /* @__PURE__ */ new Map();
    for (const pv of this.pawns.values()) if (pv.countBadge) pv.countBadge.visible = false;
    for (const pc of state.pieces) {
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
      const target = this.validMovesByPiece.get(pc.id);
      pv.isValidTarget = !!target;
      pv.selectRing.visible = !!target && target.highlight;
      if (pc.step === STEP_VEEDU) {
        const slot = veeduCounts.get(pc.playerIndex) ?? 0;
        veeduCounts.set(pc.playerIndex, slot + 1);
        const side = state.players[pc.playerIndex].side;
        const wp = getStepWorldPos(side, STEP_VEEDU, slot);
        this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 1.3, 0.62);
      } else if (pc.step === STEP_PAZHUTHAL) {
        const slot = finishCounts.get(pc.playerIndex) ?? 0;
        finishCounts.set(pc.playerIndex, slot + (pc.isJodu ? 2 : 1));
        const side = state.players[pc.playerIndex].side;
        const wp = getStepWorldPos(side, STEP_PAZHUTHAL, slot);
        this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 1.5, 0.62);
      } else {
        const side = state.players[pc.playerIndex].side;
        const visKey = pc.step === STEP_DOKKU ? `DOKKU_VIS_${side}` : getSquareKey(side, pc.step);
        const list = cellGroups.get(visKey) ?? [];
        list.push(pc);
        cellGroups.set(visKey, list);
      }
    }
    for (const list of cellGroups.values()) {
      const sideOf = (pc) => state.players[pc.playerIndex].side;
      list.sort((a, b) => sideOf(a) - sideOf(b) || Number(b.isJodu) - Number(a.isJodu));
      const first = list[0];
      if (first.step >= STEP_MALAI_START && first.step <= STEP_DOKKU) {
        const f2 = list.length === 1 ? 0.78 : 0.57;
        let units2 = 0;
        for (const pc of list) {
          const pv = this.pawns.get(pc.id);
          const w = pc.isJodu ? 1.45 : 1;
          const wp = malaiWorldPos(sideOf(pc), pc.step, units2 + (w - 1) / 2);
          units2 += w;
          this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 0.72, f2);
        }
        continue;
      }
      const base = getStepWorldPos(sideOf(first), first.step, 0);
      const coins = list.reduce((n, pc) => n + (pc.isJodu ? 2 : 1), 0);
      let units;
      if (coins <= 6) {
        units = list.map((pc) => ({ pcs: [pc], jodu: pc.isJodu, count: 0 }));
      } else {
        units = list.filter((pc) => pc.isJodu).map((pc) => ({ pcs: [pc], jodu: true, count: 0 }));
        for (const side of [0, 1, 2, 3]) {
          const singles = list.filter((pc) => !pc.isJodu && sideOf(pc) === side);
          if (singles.length) units.push({ pcs: singles, jodu: false, count: singles.length });
        }
        units.sort((a, b) => sideOf(a.pcs[0]) - sideOf(b.pcs[0]));
      }
      const [pts, f] = crowdLayout(units.length);
      units.forEach((u, i) => {
        const fu = units.length > 1 && u.jodu ? f * 0.8 : f;
        const x = base.x + pts[i][0] * SQUARE_WORLD;
        const z = base.z + pts[i][1] * SQUARE_WORLD;
        u.pcs.forEach((pc, k) => {
          const pv = this.pawns.get(pc.id);
          this.setPawnTarget(pv, x, BOARD_SURFACE_Y, z, instant, 0.72, fu);
          if (k > 0) {
            pv.root.visible = false;
            pv.selectRing.visible = false;
          }
        });
        if (u.count > 0) {
          const head = this.pawns.get(u.pcs[0].id);
          head.selectRing.visible = u.pcs.some((pc) => {
            const t = this.validMovesByPiece.get(pc.id);
            return !!t && t.highlight;
          });
          this.showCountBadge(head, u.count);
        }
      });
    }
    this.destMarker.visible = false;
  }
  badgeTex = /* @__PURE__ */ new Map();
  /** Small red disc with the number of coins a player has on a crowded square (as in 2D). */
  showCountBadge(pv, n) {
    let tex = this.badgeTex.get(n);
    if (!tex) {
      const cv = document.createElement("canvas");
      cv.width = cv.height = 64;
      const x = cv.getContext("2d");
      if (x) {
        x.beginPath();
        x.arc(32, 32, 28, 0, Math.PI * 2);
        x.fillStyle = "#7a140a";
        x.fill();
        x.lineWidth = 4;
        x.strokeStyle = "#ffd778";
        x.stroke();
        x.fillStyle = "#fff";
        x.font = "bold 36px sans-serif";
        x.textAlign = "center";
        x.textBaseline = "middle";
        x.fillText(String(n), 32, 34);
      }
      tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.badgeTex.set(n, tex);
    }
    if (!pv.countBadge) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
      sp.raycast = () => {
      };
      sp.renderOrder = 5;
      sp.scale.setScalar(0.4);
      sp.position.set(0.3, 0.32, 0.3);
      pv.root.add(sp);
      pv.countBadge = sp;
    }
    pv.countBadge.material.map = tex;
    pv.countBadge.visible = true;
  }
  setPawnTarget(pv, x, y, z, instant, arcHeight, scale = 1) {
    pv.scaleTarget = scale;
    if (instant) pv.root.scale.setScalar(scale);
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
    if (this.nudgeOffset && this.dieMeshA && this.dieMeshB) {
      this.dieMeshA.position.y -= this.nudgeOffset;
      this.dieMeshB.position.y -= this.nudgeOffset;
      this.nudgeOffset = 0;
    }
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
  /** True while any pawn is still sliding to its new square. */
  isPawnAnimating() {
    for (const pv of this.pawns.values()) {
      if (pv.root.visible && pv.animTime < 1) return true;
    }
    return false;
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
    const move = foundId ? this.validMovesByPiece.get(foundId) : null;
    if (foundId) this.canvas.style.cursor = "pointer";
    if (move && move.highlight && move.toStep !== null) {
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
      if (foundId) return;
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
    let otherPid = null;
    for (const h of pawnHits) {
      const pid = h.object.userData?.pieceId;
      if (pid && this.validMovesByPiece.has(pid)) {
        this.onPieceClicked?.(pid);
        return;
      }
      if (pid && !otherPid) otherPid = pid;
    }
    if (otherPid && this.onOtherPieceClicked) {
      this.onOtherPieceClicked(otherPid);
      return;
    }
    if (this.trayHitbox && this.currentState.phase === "rolling") {
      const trayHits = this.raycaster.intersectObject(this.trayHitbox, false);
      if (trayHits.length > 0) {
        this.onDiceTrayClicked?.();
        return;
      }
    }
    this.onEmptyClicked?.();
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
      const sc = pv.root.scale.x;
      if (Math.abs(sc - pv.scaleTarget) > 1e-3) {
        pv.root.scale.setScalar(sc + (pv.scaleTarget - sc) * Math.min(1, dt * 10));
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
    for (const l of this.matLayers) {
      const o = l.mat.opacity;
      if (o !== l.target) {
        const step = dt / 0.45;
        l.mat.opacity = l.target > o ? Math.min(l.target, o + step) : Math.max(l.target, o - step);
        l.mesh.visible = l.mat.opacity > 1e-3;
      }
    }
    if (this.dieMeshA && this.dieMeshB && !this.diceAnim.active) {
      let off = 0;
      if (this.nudgeOn) {
        const ph = this.timeAccum % 3 / 3;
        if (ph > 0.78 && ph < 0.9) off = Math.sin((ph - 0.78) / 0.12 * Math.PI) * 0.16;
        else if (ph >= 0.9 && ph < 0.97) off = Math.sin((ph - 0.9) / 0.07 * Math.PI) * 0.06;
      }
      const d = off - this.nudgeOffset;
      if (d !== 0) {
        this.dieMeshA.position.y += d;
        this.dieMeshB.position.y += d;
        this.nudgeOffset = off;
      }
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
  /** Dice hop gently while a human player can roll (2D tray glow / dice nudge). */
  setRollNudge(on) {
    this.nudgeOn = on;
  }
  loadImage(src) {
    let pr = this.imgCache.get(src);
    if (!pr) {
      pr = new Promise((res, rej) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => rej(new Error("image " + src));
        im.src = src;
      });
      this.imgCache.set(src, pr);
    }
    return pr;
  }
  /**
   * Board look, as in the 2D game: the chosen board picture with a name ribbon in each
   * player's colour at the end of their arm, facing them (seat 0 bottom, then clockwise).
   */
  setBoardLook(boardSrc2, ribbons) {
    const key = boardSrc2 + "|" + ribbons.map((r) => `${r.seat}${r.hex}${r.text}`).join(",");
    if (key === this.boardLookKey) return;
    this.boardLookKey = key;
    Promise.all([this.loadImage(boardSrc2), ...ribbons.map((r) => this.loadImage(r.coinSrc).catch(() => null))]).then(([board, ...coins]) => {
      if (key !== this.boardLookKey || !this.boardMat) return;
      const BW = 1254;
      const S = 2048;
      const cv = document.createElement("canvas");
      cv.width = cv.height = S;
      const x = cv.getContext("2d");
      if (!x) return;
      x.drawImage(board, 0, 0, S, S);
      x.scale(S / BW, S / BW);
      const RIB = {
        0: [627, 1227, 0],
        1: [26, 627, -Math.PI / 2],
        2: [627, 26, Math.PI],
        3: [1228, 627, Math.PI / 2]
      };
      x.textAlign = "left";
      ribbons.forEach((r, i) => {
        const [cx, cy, ang] = RIB[r.seat];
        let fs = 28;
        const font = () => `bold ${fs}px "Segoe UI",Roboto,sans-serif`;
        x.font = font();
        while (x.measureText(r.text).width > 440 && fs > 16) {
          fs--;
          x.font = font();
        }
        const w = x.measureText(r.text).width + 84;
        const h = 46;
        x.save();
        x.translate(cx, cy);
        x.rotate(ang);
        x.beginPath();
        if (x.roundRect) x.roundRect(-w / 2, -h / 2, w, h, 21);
        else x.rect(-w / 2, -h / 2, w, h);
        x.fillStyle = r.hex;
        x.fill();
        x.lineWidth = 3;
        x.strokeStyle = "#ffe196";
        x.stroke();
        const ci = coins[i];
        if (ci && ci.naturalWidth) {
          const ch = 38;
          const cw = ci.naturalWidth * ch / ci.naturalHeight;
          x.drawImage(ci, -w / 2 + 12, -ch / 2, cw, ch);
        }
        x.textBaseline = "middle";
        x.lineJoin = "round";
        x.lineWidth = 4;
        x.strokeStyle = "#2a1000";
        x.strokeText(r.text, -w / 2 + 56, 1);
        x.fillStyle = "#fff";
        x.fillText(r.text, -w / 2 + 56, 1);
        x.restore();
      });
      const levels = [cv];
      for (let size = S / 2; size >= 1; size /= 2) {
        const prev = levels[levels.length - 1];
        const c = document.createElement("canvas");
        c.width = c.height = size;
        const cx2 = c.getContext("2d");
        if (cx2) {
          cx2.imageSmoothingEnabled = true;
          cx2.imageSmoothingQuality = "high";
          cx2.drawImage(prev, 0, 0, size, size);
        }
        levels.push(c);
      }
      const tex = new THREE.CanvasTexture(cv);
      tex.mipmaps = levels;
      tex.generateMipmaps = false;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      const old = this.boardTex;
      this.boardMat.map = tex;
      this.boardMat.needsUpdate = true;
      this.boardTex = tex;
      if (old && old !== tex) old.dispose();
    }).catch(() => {
      if (key === this.boardLookKey) this.boardLookKey = "";
    });
  }
  /** The dice tray shows the current player's velvet mat, fading on turn change (as in 2D). */
  setTrayMat(color, src) {
    if (color === this.matNow || this.matLayers.length < 2) return;
    this.matNow = color;
    let tex = this.texCache.get(src);
    if (!tex) {
      tex = new THREE.TextureLoader().load(src);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.center.set(0.5, 0.5);
      tex.rotation = Math.PI / 2;
      tex.anisotropy = 4;
      this.texCache.set(src, tex);
    }
    const [a, b] = this.matLayers[0].mat.opacity <= this.matLayers[1].mat.opacity ? [this.matLayers[0], this.matLayers[1]] : [this.matLayers[1], this.matLayers[0]];
    a.mat.map = tex;
    a.mat.needsUpdate = true;
    a.mesh.renderOrder = 2;
    b.mesh.renderOrder = 1;
    a.target = 1;
    b.target = 0;
    a.mesh.visible = true;
  }
  /** Zoom button: close view of the current player's corner of the board, or back to the normal view. */
  toggleZoom(side) {
    if (this.zoomed) {
      this.zoomed = false;
      this.resetCamera(false);
      return false;
    }
    this.zoomed = true;
    const home = getStepWorldPos(side, 2, 0);
    const out = new THREE.Vector3(home.x, 0, home.z).normalize();
    const tx = home.x;
    const tz = home.z;
    this.controls.target.set(tx, 0.35, tz);
    this.camera.position.set(tx + out.x * 5.5, 9.2, tz + out.z * 5.5);
    this.controls.update();
    return true;
  }
  isZoomed() {
    return this.zoomed;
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
var $ = (id) => document.getElementById(id);
var esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
var BOT = '<img class="bot" src="assets/images/bot.svg" alt="computer">';
var HEX2D = {
  amber: "#d98a0e",
  blue: "#2a5ad8",
  red: "#cc1f2a",
  green: "#1e9a3e",
  diamond: "#3f88d0",
  pearl: "#b39a6a",
  black: "#2b2d33",
  violet: "#6c2bb0",
  pink: "#e0558a",
  lavender: "#9476d6"
};
var coinSrc = (color) => `assets/images/coins/coin_${gemOf(color)}.webp`;
var matSrc = (color) => `assets/textures/mats/mat_${gemOf(color)}.webp`;
function gemDot(color, extra = "") {
  return `<img class="coin-img" src="${coinSrc(color)}" alt="${NAMES[color] || color}" style="${extra}">`;
}
function show(id) {
  $(id).classList.remove("hidden");
  const m = $(id).querySelector(".royal-modal");
  if (m) m.scrollTop = 0;
}
function hide(id) {
  $(id).classList.add("hidden");
}
function shown(id) {
  return !$(id).classList.contains("hidden");
}
var toastTimer = 0;
function toast(text, ms = 2600, bot = false) {
  const el = $("toast");
  el.innerHTML = (bot ? BOT : "") + esc(text);
  el.style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.style.display = "none", ms);
}
function ask(msg, ok = "Continue") {
  return new Promise((res) => {
    $("ask-msg").textContent = msg;
    $("ask-ok").textContent = ok;
    show("ask-overlay");
    const done = (v) => {
      hide("ask-overlay");
      $("ask-ok").onclick = $("ask-no").onclick = null;
      res(v);
    };
    $("ask-ok").onclick = () => done(true);
    $("ask-no").onclick = () => done(false);
  });
}
function renderHud(g2, sel, info, onThrow2) {
  const p = import_engine.default.cur(g2);
  const tc = $("turn-coin");
  if (tc.getAttribute("src") !== coinSrc(p.color)) tc.src = coinSrc(p.color);
  setMat(p.color);
  $("turn-name").innerHTML = `${p.auto ? BOT : ""}${esc(p.name)}'s turn`;
  $("rec-dot").classList.toggle("on", info.recording && !info.replay);
  $("status-banner").textContent = g2.msg || "";
  const pl = $("player-scores");
  pl.innerHTML = "";
  g2.players.forEach((q, i) => {
    const fin = q.coins.filter((c) => c === import_engine.default.DONE).length;
    const d = document.createElement("div");
    d.className = "player-badge" + (i === g2.turn ? " active" : "");
    const state = q.rank ? `\u{1F3C6} ${q.rank}` : `${q.opened ? "" : "\u23F3 "}${q.struck ? "\u2694\uFE0F " : ""}${fin}/6`;
    d.innerHTML = `<div class="badge-header">${gemDot(q.color)}<span>${q.auto ? BOT : ""}${esc(q.name)}</span></div><div class="badge-score">${state}</div>`;
    d.title = `${NAMES[q.color] || q.color}${q.opened ? "" : " \xB7 waiting for a Dhayam"}${q.struck ? " \xB7 has done a Vettudhal" : ""}`;
    pl.appendChild(d);
  });
  const human = !p.auto && !info.replay && !g2.over;
  const canRollNow = (import_engine.default.canRoll(g2) || g2.phase === "rolling") && !info.busy && human;
  $("roll-tray").classList.toggle("disabled", !canRollNow);
  $("roll-tray").classList.toggle("canroll", canRollNow);
  const title = $("roll-tray-title");
  if (g2.over) title.textContent = "Game over";
  else if (p.auto && !info.replay) title.textContent = `${p.name} is playing\u2026`;
  else if (info.busy) title.textContent = "\u2026";
  else if (canRollNow) {
    title.textContent = g2.phase === "rolling" ? "Roll again \u2014 tap here" : g2.phase === "move" && g2.bonus > 0 ? `Extra roll (${g2.bonus}) \u2014 tap here` : "Tap here to roll the dhayakattai";
  } else if (g2.phase === "move") title.textContent = "Use your throws below";
  else title.textContent = g2.phase === "done" ? "Tap Next \u279C" : "";
  const row = $("roll-result-row");
  row.innerHTML = "";
  if (info.lastRoll) {
    const rod = (pips) => {
      const r = document.createElement("div");
      r.className = "brass-rod-chip";
      for (let i = 0; i < pips; i++) {
        const s = document.createElement("span");
        s.className = "brass-pip";
        r.appendChild(s);
      }
      return r;
    };
    const badge = document.createElement("span");
    badge.className = "roll-sum-badge";
    badge.textContent = info.lastRoll.v === 1 ? "Dhayam (1)" : `= ${info.lastRoll.v}`;
    row.append(rod(info.lastRoll.a), rod(info.lastRoll.b), badge);
  }
  const legalFrom = sel.selFrom !== null ? new Set(import_engine.default.THROWS.filter((t) => g2.tally[t] && import_engine.default.legalMovesFor(p, t, g2.forbidden).some((m) => m.from === sel.selFrom))) : null;
  const grid = $("tally-grid");
  grid.innerHTML = "";
  import_engine.default.THROWS.forEach((t) => {
    const n = g2.tally[t];
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "tally-chip" + (n > 0 ? " has-count" : "") + (sel.selThrow === t ? " selected" : "") + (legalFrom && n > 0 && !legalFrom.has(t) ? " dim" : "");
    chip.disabled = n <= 0 || g2.phase !== "move" || info.busy || !human;
    chip.innerHTML = `<span class="tally-val">${t}</span><span class="tally-cnt">\xD7${n}</span>`;
    chip.addEventListener("click", () => onThrow2(t));
    grid.appendChild(chip);
  });
  $("btn-undo").disabled = info.busy || !human || !g2.history.length;
  $("btn-redo").disabled = info.busy || !human || !g2.redo.length;
  $("btn-next").disabled = info.busy || !human || !import_engine.default.canNext(g2);
  $("btn-all6").classList.toggle("hidden", !(human && g2.phase === "move" && import_engine.default.canAll6(p, g2.tally) && !info.busy));
  $("btn-jodu").classList.toggle(
    "hidden",
    !(human && g2.phase === "move" && !info.busy && sel.selFrom !== null && !sel.selJodu && import_engine.default.joduSources(p).get(sel.selFrom) === "form" && import_engine.default.legalJoduMoves(p, g2.tally, g2.forbidden, sel.selFrom).length > 0)
  );
}
var matNow = "";
function setMat(color) {
  if (matNow === color) return;
  matNow = color;
  const tray = $("roll-tray");
  const d = document.createElement("div");
  d.className = "mat";
  d.style.backgroundImage = `url(${matSrc(color)})`;
  tray.insertBefore(d, tray.firstChild);
  void d.offsetWidth;
  d.classList.add("on");
  Array.from(tray.querySelectorAll(".mat")).slice(1).forEach((o) => {
    o.classList.remove("on");
    setTimeout(() => o.remove(), 500);
  });
}
function renderRanks(g2) {
  const r = $("ranks");
  r.innerHTML = "";
  g2.ranks.forEach((seat, i) => {
    const q = g2.players.find((p) => p.seat === seat);
    if (!q) return;
    r.innerHTML += `<div class="rank-row"><span>${["\u{1F947}", "\u{1F948}", "\u{1F949}", "4\uFE0F\u20E3"][i]}</span>${gemDot(q.color)}<span>${esc(q.name)}</span></div>`;
  });
}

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
var KEY = {
  save: "dhayam3d_save",
  board: "dhayam3d_board",
  setup: "dhayam3d_setup",
  auto: "dhayam3d_auto",
  full: "dhayam3d_full",
  rec: "dhayam3d_rec"
};
function lsGet(k) {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
}
function lsSet(k, v) {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
  }
}
var canvas = document.getElementById("game-canvas");
var audio = new AudioManager();
var scene3d = new DhayamScene3D(canvas);
var g = null;
var ui = {
  auto: lsGet(KEY.auto) !== "0",
  selThrow: null,
  selFrom: null,
  selJodu: false,
  rolling: false,
  fx: false,
  // a move is being shown (pawn sliding, sounds, toasts)
  replay: false,
  aiActing: false,
  lastRoll: null,
  rec: null,
  wasBusy: false
};
try {
  ui.rec = JSON.parse(lsGet(KEY.rec) || "null");
} catch {
  ui.rec = null;
}
var paused = false;
var aiCooldown = 0.65;
var turnNumber = 1;
var matchKey = "";
var fxPending = null;
var busyHard = () => ui.rolling || ui.fx || scene3d.isDiceAnimating();
var busy = () => busyHard() || scene3d.isPawnAnimating();
var autoTurn = () => !!(g && !g.over && import_engine.default.cur(g).auto && !ui.replay);
var OVERLAYS = [
  "pick-overlay",
  "pawn-overlay",
  "title-overlay",
  "menu-overlay",
  "rules-overlay",
  "hist-overlay",
  "jodu-overlay",
  "ask-overlay",
  "exit-overlay",
  "bye-overlay",
  "victory-overlay",
  "board-overlay",
  "zoom-overlay"
];
var overlayOpen = () => OVERLAYS.some(shown);
var screen = () => shown("title-overlay") || !g ? "title" : g.over ? "gameover" : "playing";
function save() {
  if (g) lsSet(KEY.save, JSON.stringify(g));
}
var BOARDS = [
  { id: "royal", name: "Royal Ivory (3D)", src: "assets/textures/board_top.png" },
  { id: "silk", name: "Cloth - Satin Silk", src: "assets/textures/boards/board_silk.webp" },
  { id: "emperors", name: "Wooden - 4 Emperors", src: "assets/textures/boards/board_emperors.webp" }
];
var boardId = lsGet(KEY.board) || "royal";
if (!BOARDS.some((b) => b.id === boardId)) boardId = "royal";
var boardSrc = () => (BOARDS.find((b) => b.id === boardId) || BOARDS[0]).src;
function boardLabel() {
  const b = BOARDS.find((x) => x.id === boardId) || BOARDS[0];
  $("m-board").textContent = "\u{1F3A8} Board: " + b.name;
}
function ribbonText(q) {
  if (!g) return "";
  const order = g.players.indexOf(q) + 1;
  const nm = (q.name || "").trim();
  const isDef = !nm || Object.values(NAMES).includes(nm) || nm === "Diamond" || /^Player \d$/.test(nm);
  return `${isDef ? "Player " + order : nm} \xB7 ${NAMES[q.color] || q.color}`;
}
function refresh(instant = false) {
  if (!g) return;
  const b = busyHard();
  const p = import_engine.default.cur(g);
  const human = !p.auto && !ui.replay && !g.over;
  const canRollNow = (import_engine.default.canRoll(g) || g.phase === "rolling") && !b && human;
  const view = toView(g, screen(), canRollNow);
  const key = g.players.map((q) => `${q.seat}${q.color}`).join(",");
  if (key !== matchKey) {
    matchKey = key;
    scene3d.syncNewMatch(view);
    instant = true;
  }
  const targets = human && !b && g.phase === "move" ? tapTargets(g, ui) : [];
  scene3d.syncBoardState(view, targets, instant);
  scene3d.setBoardLook(boardSrc(), g.players.map((q) => ({ seat: q.seat, hex: HEX2D[q.color] || "#8a5a2a", coinSrc: coinSrc(q.color), text: ribbonText(q) })));
  scene3d.setTrayMat(p.color, matSrc(p.color));
  scene3d.setRollNudge(canRollNow && screen() === "playing");
  $("btn-zoom").classList.toggle("active", scene3d.isZoomed());
  renderHud(g, ui, { busy: b, replay: ui.replay, recording: !!ui.rec, lastRoll: ui.lastRoll }, onThrow);
  syncWindowGameState();
}
function rollDice(r, done) {
  audio.play("dice_roll", 0.78);
  scene3d.animateDiceRoll(
    { dieA: r.a, dieB: r.b, value: r.v, extraThrow: [1, 5, 6, 12].includes(r.v) },
    done
  );
}
function doRoll() {
  if (!g || ui.rolling || busyHard()) return;
  if (!(import_engine.default.canRoll(g) || g.phase === "rolling")) return;
  ui.rolling = true;
  ui.selThrow = null;
  ui.selFrom = null;
  ui.lastRoll = null;
  refresh();
  const r = import_engine.default.rollValue();
  const gAt = g;
  rollDice(r, () => {
    if (g !== gAt) return;
    afterRoll(r);
    recEv({ k: "roll", a: r.a, b: r.b, v: r.v });
  });
}
function afterRoll(r) {
  if (!g) return;
  const p0 = import_engine.default.cur(g).name;
  const ev = import_engine.default.applyRoll(g, r);
  ui.rolling = false;
  ui.lastRoll = r;
  aiCooldown = 0.55;
  if (ev.includes("opened")) toast(`\u0BA4\u0BBE\u0BAF\u0BAE\u0BCD! ${p0} is open \u2014 all throws in this round count`);
  if (ev.includes("strikeReverted")) toast(g.msg, 5e3);
  else if (ev.includes("cancelled")) toast(g.msg, 4200);
  else if (ev.includes("wasted")) toast(g.msg, 3e3);
  save();
  refresh();
}
function humanRoll() {
  audio.unlock();
  if (!g || shown("title-overlay")) return;
  if (autoTurn()) {
    toast("Computer is playing \u2014 wait for your turn", 1500, true);
    return;
  }
  if (ui.replay) return;
  doRoll();
}
function afterMove(ev) {
  if (!g) return;
  const seat = ev.seat;
  ui.fx = true;
  audio.play("pawn_move", 0.72);
  refresh();
  fxPending = { t: 0.38, fn: () => {
    ui.fx = false;
    if (!g) return;
    const to = ev.to ?? 0;
    if (ev.struck && ev.struck.length) {
      const n = ev.struck.length;
      const pl = ev.strikePlayers || 1;
      audio.play("vettudhal", 0.85);
      scene3d.spawnBurstAt(seat, to, 16728642, 24);
      navigator.vibrate?.(35);
      toast(`\u0BB5\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1! ${n} coin${n > 1 ? "s" : ""} sent back to ${n > 1 ? "their" : "its"} Veedu \u2014 ${pl} extra throw${pl > 1 ? "s" : ""}`);
    }
    if (ev.finished) {
      audio.play("pazhuthal", 0.85);
      scene3d.spawnBurstAt(seat, import_engine.default.DONE, 16769126, 28);
      navigator.vibrate?.(25);
      toast(ev.jodu ? "\u0BAA\u0BB4\u0BC1\u0BA4\u0BCD\u0BA4\u0BBE\u0B9A\u0BCD\u0B9A\u0BC1! Pazhuthal \u2014 the Jodu is done" : "\u0BAA\u0BB4\u0BC1\u0BA4\u0BCD\u0BA4\u0BBE\u0B9A\u0BCD\u0B9A\u0BC1! Pazhuthal \u2014 a coin is done");
    } else if (ev.formed) {
      audio.play("jodu_merge", 0.78);
      scene3d.spawnBurstAt(seat, to, 16766822, 18);
      toast("Jodu formed!");
    } else if (ev.jodu) {
      audio.play("jodu_merge", 0.5);
    }
    if (ev.won) {
      audio.play("victory", 0.9);
      scene3d.spawnBurstAt(seat, import_engine.default.DONE, 16768102, 40);
      if (g.over) window.setTimeout(showWin, 900);
    }
    aiCooldown = 0.55;
    refresh();
  } };
}
function clearSel() {
  ui.selThrow = null;
  ui.selFrom = null;
  ui.selJodu = false;
}
function tryMove(from, t) {
  if (!g) return;
  const p = import_engine.default.cur(g);
  if (!import_engine.default.legalMovesFor(p, t, g.forbidden).some((m) => m.from === from)) {
    toast(explain(g, p, from, t));
    return;
  }
  const ev = import_engine.default.doMove(g, from, t);
  clearSel();
  if (!ev) return;
  recEv({ k: "move", from, t });
  save();
  afterMove(ev);
}
function doJoduMove(from, combo) {
  if (!g) return false;
  const ev = import_engine.default.doJodu(g, from, combo);
  clearSel();
  if (!ev) {
    refresh();
    return false;
  }
  recEv({ k: "jodu", from, combo });
  save();
  afterMove(ev);
  return true;
}
function onThrow(t) {
  audio.unlock();
  if (!g || g.phase !== "move" || busyHard() || autoTurn() || ui.replay) return;
  if (!g.tally[t]) return;
  audio.play("ui_click", 0.4);
  if (ui.selFrom !== null) {
    tryMove(ui.selFrom, t);
    return;
  }
  ui.selThrow = ui.selThrow === t ? null : t;
  if (ui.selThrow && movableSteps(g, ui.selThrow).size === 0) toast(explainNone(g, t));
  else if (ui.selThrow && ui.auto && autoMove(t)) return;
  refresh();
}
function autoMove(t) {
  if (!g) return false;
  const p = import_engine.default.cur(g);
  const singles = import_engine.default.legalMovesFor(p, t, g.forbidden);
  const jodus = import_engine.default.legalJoduMoves(p, g.tally, g.forbidden).filter((m) => m.combo.includes(t));
  const all6 = (t === 1 || t === 5) && import_engine.default.canAll6(p, g.tally) ? 1 : 0;
  if (singles.length + jodus.length + all6 !== 1) return false;
  const note = `Moved automatically \u2014 only one ${jodus.length ? "jodu move" : "coin"} could use this ${t}. Tap Undo to change it.`;
  if (singles.length) tryMove(singles[0].from, t);
  else if (jodus.length) {
    if (!doJoduMove(jodus[0].from, jodus[0].combo)) return false;
  } else return false;
  g.msg = note;
  toast(note, 3200);
  refresh();
  return true;
}
function onPieceTapped(pieceId2) {
  audio.unlock();
  if (!g || g.over || busyHard() || ui.replay) return;
  if (autoTurn()) {
    toast("Computer is playing \u2014 wait for your turn", 1500, true);
    return;
  }
  if (crowdZoom(pieceId2)) return;
  const { pi, ci } = parsePieceId(pieceId2);
  if (pi !== g.turn) return;
  const p = import_engine.default.cur(g);
  const step = p.coins[ci];
  if (step === void 0 || step === import_engine.default.DONE) return;
  const jodu = p.pair[ci] >= 0;
  const mine = ownUnitsAt(g, step);
  if (mine.singles + mine.jodus >= 2) {
    openPick(step, mine);
    return;
  }
  onCoin(step, jodu);
}
function cellOfStep(seat, step) {
  if (step < 0 || step > import_engine.default.LAST_LOOP) return null;
  return import_engine.default.cellKey(seat, step);
}
function crowdZoom(pieceId2) {
  if (!g) return false;
  const { pi, ci } = parsePieceId(pieceId2);
  const q = g.players[pi];
  if (!q) return false;
  const cell = cellOfStep(q.seat, q.coins[ci]);
  if (!cell) return false;
  const list = [];
  g.players.forEach(
    (pl) => pl.coins.forEach((c, i) => {
      if (cellOfStep(pl.seat, c) === cell) list.push({ seat: pl.seat, step: c, jodu: pl.pair[i] >= 0 });
    })
  );
  if (list.length < 5) return false;
  openZoom(cell, list);
  return true;
}
function openZoom(cell, list) {
  if (!g) return;
  const cur = import_engine.default.cur(g);
  const safe = import_engine.default.SAFE.has(cell);
  $("zoom-title").textContent = `${safe ? "Safe square" : "Square"} \xB7 ${list.length} coins`;
  const grid = $("zoom-grid");
  grid.innerHTML = "";
  const canAct = !g.over && !autoTurn() && !ui.replay;
  [0, 1, 2, 3].forEach((s) => {
    const pl = g.players.find((q) => q.seat === s);
    if (!pl) return;
    [true, false].forEach((j) => {
      const n = list.filter((o) => o.seat === s && o.jodu === j);
      if (!n.length) return;
      const mine = s === cur.seat && canAct;
      const row = document.createElement("div");
      row.className = "zrow" + (mine ? " mine" : "");
      const img = gemDot(pl.color);
      const pics = j ? n.filter((_, i) => i % 2 === 0).map(() => `<span class="jodu-pair">${img}${img}</span>`).join("") : n.map(() => img).join("");
      row.innerHTML = `<b>${esc(pl.name)}${j ? " \xB7 jodu" : ""}${mine ? "<br><small>tap to select</small>" : ""}</b><span class="zpics">${pics}</span>`;
      if (mine)
        row.onclick = () => {
          hide("zoom-overlay");
          onCoin(n[0].step, j);
        };
      grid.appendChild(row);
    });
  });
  show("zoom-overlay");
}
function openPick(step, mine) {
  if (!g) return;
  const p = import_engine.default.cur(g);
  const one = gemDot(p.color, "width:22px;height:22px");
  const two = `<span class="jodu-pair">${one}${one}</span>`;
  const box = $("pick-list");
  box.innerHTML = "";
  const add = (html, label, fn) => {
    const d = document.createElement("div");
    d.className = "pick-row";
    d.innerHTML = `<span>${html}</span><b>${label}</b>`;
    d.onclick = () => {
      hide("pick-overlay");
      fn();
    };
    box.appendChild(d);
  };
  if (mine.jodus) add(two, mine.jodus > 1 ? `Jodu (\xD7${mine.jodus})` : "Jodu", () => onCoin(step, true));
  if (mine.singles) add(one, mine.singles > 1 ? `Single coin (\xD7${mine.singles})` : "Single coin", () => onCoin(step, false));
  if (mine.singles >= 2 && import_engine.default.joduSources(p).get(step) === "form") add(two, "Join two as a Jodu", () => openJodu(step, ui.selThrow));
  show("pick-overlay");
}
function onCoin(step, jodu) {
  if (!g) return;
  if (g.phase !== "move") {
    if (g.phase === "roll" || g.phase === "rolling") toast("Roll first");
    return;
  }
  if (jodu) {
    openJodu(step, ui.selThrow);
    return;
  }
  if (ui.selThrow) {
    const p = import_engine.default.cur(g);
    if (!import_engine.default.legalMovesFor(p, ui.selThrow, g.forbidden).some((m) => m.from === step) && import_engine.default.joduSources(p).get(step) === "form" && import_engine.default.legalJoduMoves(p, g.tally, g.forbidden, step).some((m) => m.combo.includes(ui.selThrow))) {
      openJodu(step, ui.selThrow);
      return;
    }
    tryMove(step, ui.selThrow);
    return;
  }
  ui.selFrom = ui.selFrom === step ? null : step;
  ui.selJodu = false;
  audio.play("ui_click", 0.35);
  refresh();
}
var J = {
  from: 0,
  picked: [],
  throws: [],
  legal: /* @__PURE__ */ new Map()
};
function openJodu(from, preThrow) {
  if (!g) return;
  const p = import_engine.default.cur(g);
  const moves = import_engine.default.legalJoduMoves(p, g.tally, g.forbidden, from);
  if (!moves.length) {
    toast(
      import_engine.default.joduSources(p).has(from) ? "No even combination of your throws can move this jodu" : "A jodu forms only from two coins on the same square of your home column"
    );
    return;
  }
  J.from = from;
  J.picked = [];
  const throws = [];
  import_engine.default.THROWS.forEach((v) => {
    for (let i = 0; i < g.tally[v]; i++) throws.push(v);
  });
  if (preThrow && throws.includes(preThrow)) J.picked.push(throws.indexOf(preThrow));
  J.throws = throws;
  J.legal = new Map(moves.map((m) => [import_engine.default.comboKey(m.combo), m]));
  $("jodu-info").textContent = import_engine.default.joduSources(p).get(from) === "form" ? "These two coins will join and move together from now on." : "Both coins move together. Use any throws whose total is even \u2014 the jodu moves half.";
  const q = $("jodu-quick");
  q.innerHTML = "";
  moves.filter((m) => m.combo.length <= 2 && (!preThrow || m.combo.includes(preThrow))).sort((a, b) => a.to - b.to || a.combo.length - b.combo.length).slice(0, 10).forEach((m) => {
    const b = document.createElement("button");
    b.type = "button";
    const n = m.to - from;
    b.textContent = `${m.combo.join(" + ")} \u2192 ${n} step${n > 1 ? "s" : ""}`;
    b.onclick = () => goJodu(m.combo);
    q.appendChild(b);
  });
  if (!q.children.length) q.innerHTML = '<span style="font-size:13px">No one- or two-throw moves \u2014 combine below.</span>';
  drawJThrows();
  show("jodu-overlay");
}
function drawJThrows() {
  const box = $("jodu-throws");
  box.innerHTML = "";
  J.throws.forEach((v, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = String(v);
    b.className = J.picked.includes(i) ? "on" : "";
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
  const m = J.legal.get(import_engine.default.comboKey(combo));
  $("jodu-sum").textContent = !combo.length ? "Tap throws to combine" : `${combo.join(" + ")} = ${sum}` + (sum % 2 ? " \u2014 total must be even" : m ? ` \u2192 jodu moves ${sum / 2}` : " \u2192 not allowed from here");
  $("jodu-go").disabled = !m;
}
function goJodu(combo) {
  hide("jodu-overlay");
  doJoduMove(J.from, combo);
}
$("jodu-go").onclick = () => goJodu(J.picked.map((i) => J.throws[i]));
$("jodu-cancel").onclick = () => hide("jodu-overlay");
$("pick-cancel").onclick = () => hide("pick-overlay");
$("btn-jodu").onclick = () => {
  if (ui.selFrom !== null) openJodu(ui.selFrom, null);
};
function doUndo() {
  if (!g || !import_engine.default.undo(g)) return;
  recEv({ k: "undo" });
  clearSel();
  audio.play("ui_click", 0.5);
  save();
  refresh();
}
function doRedo() {
  if (!g || !import_engine.default.redo(g)) return;
  recEv({ k: "redo" });
  clearSel();
  audio.play("ui_click", 0.5);
  save();
  refresh();
}
function doNext() {
  if (!g || !import_engine.default.next(g)) return;
  recEv({ k: "next" });
  clearSel();
  ui.lastRoll = null;
  turnNumber++;
  aiCooldown = 0.55;
  audio.play("ui_click", 0.55);
  save();
  refresh();
}
function doAll6() {
  if (!g) return;
  const seat = import_engine.default.cur(g).seat;
  const ev = import_engine.default.doAll6(g);
  if (!ev) return;
  recEv({ k: "all6" });
  clearSel();
  audio.play("pazhuthal", 0.8);
  scene3d.spawnBurstAt(seat, 0, 16769126, 28);
  toast("All 6 coins are out!");
  save();
  refresh();
}
var humanOnly = (fn) => () => {
  audio.unlock();
  if (!g || ui.replay || busyHard()) return;
  if (autoTurn()) {
    toast("Computer is playing \u2014 wait for your turn", 1500, true);
    return;
  }
  fn();
};
$("btn-undo").onclick = humanOnly(doUndo);
$("btn-redo").onclick = humanOnly(doRedo);
$("btn-next").onclick = humanOnly(doNext);
$("btn-all6").onclick = humanOnly(doAll6);
$("roll-tray").addEventListener("click", () => {
  if (!$("roll-tray").classList.contains("disabled")) humanRoll();
  else if (autoTurn()) toast("Computer is playing \u2014 wait for your turn", 1500, true);
});
$("roll-tray").addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && !$("roll-tray").classList.contains("disabled")) {
    e.preventDefault();
    humanRoll();
  }
});
scene3d.onPieceClicked = (id) => onPieceTapped(id);
scene3d.onOtherPieceClicked = (id) => {
  if (!g || g.over || busyHard() || ui.replay) return;
  if (crowdZoom(id)) return;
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
    toast("Computer is playing \u2014 wait for your turn", 1500, true);
    return;
  }
  if (ui.selFrom !== null || ui.selThrow) {
    clearSel();
    refresh();
  }
};
function stepAI(dt) {
  if (!g || !autoTurn() || busy() || overlayOpen()) return;
  aiCooldown -= dt;
  if (aiCooldown > 0) return;
  aiCooldown = 0.65;
  const a = decideAI(g);
  if (!a) return;
  ui.aiActing = true;
  try {
    if (a.k === "roll") doRoll();
    else if (a.k === "next") doNext();
    else if (a.k === "undo") doUndo();
    else if (a.k === "all6") doAll6();
    else if (a.k === "move") {
      ui.selThrow = a.t;
      tryMove(a.from, a.t);
    } else if (a.k === "jodu") {
      if (doJoduMove(a.from, a.combo)) toast(`Jodu: ${a.combo.join(" + ")}`, 1200, true);
    }
  } finally {
    ui.aiActing = false;
  }
}
function showWin() {
  if (!g) return;
  renderRanks(g);
  show("victory-overlay");
}
$("btn-rematch").onclick = () => {
  hide("victory-overlay");
  seatsSt = loadSeats();
  startGame(false);
};
$("btn-setup").onclick = () => {
  hide("victory-overlay");
  openSetup();
};
$("btn-menu").onclick = () => {
  audio.unlock();
  fullLabel();
  autoLabel();
  recLabel();
  show("menu-overlay");
};
$("m-close").onclick = () => hide("menu-overlay");
function autoLabel() {
  $("m-auto").textContent = "\u{1F916} Auto-move: " + (ui.auto ? "On" : "Off");
}
$("m-auto").onclick = () => {
  ui.auto = !ui.auto;
  lsSet(KEY.auto, ui.auto ? "1" : "0");
  autoLabel();
  toast("Auto-move " + (ui.auto ? "on" : "off"));
};
var infoFrom = null;
function openInfo(id, from) {
  infoFrom = from;
  if (from === "menu") hide("menu-overlay");
  show(id);
}
function closeInfo(id) {
  hide(id);
  if (infoFrom === "menu") show("menu-overlay");
  infoFrom = null;
}
$("m-rules").onclick = () => openInfo("rules-overlay", "menu");
$("m-hist").onclick = () => openInfo("hist-overlay", "menu");
$("btn-rules2").onclick = () => openInfo("rules-overlay", "setup");
$("btn-close-rules").onclick = () => closeInfo("rules-overlay");
$("hist-close").onclick = () => closeInfo("hist-overlay");
$("m-new").onclick = () => {
  hide("menu-overlay");
  openSetup();
};
$("m-board").onclick = () => {
  const box = $("board-list");
  box.innerHTML = "";
  BOARDS.forEach((b) => {
    const d = document.createElement("div");
    d.className = "board-opt" + (b.id === boardId ? " sel" : "");
    d.innerHTML = `<img src="${b.src}" alt=""><b>${b.name}</b>${b.id === boardId ? '<span class="tick">\u2714</span>' : ""}`;
    d.onclick = () => {
      boardId = b.id;
      lsSet(KEY.board, b.id);
      boardLabel();
      hide("board-overlay");
      hide("menu-overlay");
      refresh();
      toast(b.name);
    };
    box.appendChild(d);
  });
  show("board-overlay");
};
$("board-close").onclick = () => hide("board-overlay");
$("zoom-close").onclick = () => hide("zoom-overlay");
$("btn-zoom").onclick = () => {
  if (!g) return;
  const on = scene3d.toggleZoom(import_engine.default.cur(g).seat);
  $("btn-zoom").classList.toggle("active", on);
};
$("m-view").onclick = () => {
  hide("menu-overlay");
  scene3d.resetCamera(false);
  $("btn-zoom").classList.remove("active");
};
$("btn-reset-view").onclick = () => {
  audio.play("ui_click", 0.45);
  scene3d.resetCamera(false);
  $("btn-zoom").classList.remove("active");
};
$("btn-audio").onclick = () => {
  audio.unlock();
  const next = !audio.muted;
  audio.setMuted(next);
  saveSetting("dhayam_muted", next ? "1" : "0").catch(() => {
  });
  $("btn-audio").textContent = next ? "\u{1F507}" : "\u{1F50A}";
};
var docAny = document;
var fsEl = () => document.fullscreenElement || docAny.webkitFullscreenElement || null;
var fsAvail = () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
var appFull = () => matchMedia("(display-mode: fullscreen)").matches;
var fullPref = lsGet(KEY.full) !== "0";
function fullLabel() {
  $("m-full").textContent = "\u26F6 Full screen: " + (fullPref ? "On" : "Off");
}
function enterFull() {
  const d = document.documentElement;
  const f = d.requestFullscreen || d.webkitRequestFullscreen;
  if (!f) return Promise.reject();
  try {
    return Promise.resolve(f.call(d, { navigationUI: "hide" })).then(() => {
      try {
        screen.orientation?.lock?.("any")?.catch?.(() => {
        });
      } catch {
      }
    });
  } catch (e) {
    return Promise.reject(e);
  }
}
function exitFull() {
  const f = document.exitFullscreen || docAny.webkitExitFullscreen;
  if (f && fsEl()) f.call(document);
}
$("m-full").onclick = () => {
  fullPref = !fullPref;
  if (fullPref) {
    if (!fsAvail()) toast("This browser cannot go full screen");
    else enterFull().catch(() => {
    });
  } else {
    exitFull();
    toast(appFull() ? "Full screen off (the installed app may still hide the status bar)" : "Full screen off");
  }
  lsSet(KEY.full, fullPref ? "1" : "0");
  fullLabel();
};
["fullscreenchange", "webkitfullscreenchange"].forEach(
  (ev) => document.addEventListener(ev, () => {
    fullLabel();
    window.setTimeout(() => scene3d.handleResize(), 120);
  })
);
var tallest = {};
var orientKey = () => innerWidth > innerHeight ? "L" : "P";
function noteHeight() {
  const k = orientKey();
  tallest[k] = Math.max(tallest[k] || 0, innerHeight);
}
noteHeight();
addEventListener("resize", noteHeight);
var barsShowing = () => innerHeight < (tallest[orientKey()] || 0) - 12;
document.addEventListener(
  "pointerdown",
  (e) => {
    const t = e.target;
    if (t && t.closest && t.closest("[data-nofs]")) return;
    if (!fullPref || fsEl() || !fsAvail()) return;
    if (appFull() && !barsShowing()) return;
    enterFull().catch(() => {
    });
  },
  true
);
var wake = null;
function keepAwake() {
  try {
    const nav = navigator;
    if ("wakeLock" in nav && document.visibilityState === "visible" && !wake)
      nav.wakeLock.request("screen").then((w) => {
        wake = w;
        w.addEventListener("release", () => wake = null);
      }).catch(() => {
      });
  } catch {
  }
}
document.addEventListener("visibilitychange", keepAwake);
document.addEventListener("pointerdown", keepAwake, { once: true });
var stamp = () => {
  const d = /* @__PURE__ */ new Date();
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}`;
};
function downloadJSON(obj, name) {
  const blob = new Blob([JSON.stringify(obj, null, 1)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 1500);
}
var pickFile = null;
$("file-in").onchange = (e) => {
  const input = e.target;
  const f = input.files && input.files[0];
  input.value = "";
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
function chooseFile(cb) {
  pickFile = cb;
  $("file-in").click();
}
var inProgress = () => !!(g && !g.over && g.players.some((p) => p.opened));
function closeOverlays() {
  ["title-overlay", "menu-overlay"].forEach(hide);
  scene3d.setTitleMode(false);
  $("hud-root").style.display = "flex";
  $("in-game-dock").style.display = "flex";
}
$("m-save").onclick = () => {
  if (!g) return;
  downloadJSON({ app: "dhayam", type: "save", version: 1, savedAt: (/* @__PURE__ */ new Date()).toISOString(), game: cleanGame(g) }, `dhayam-3d-${stamp()}.json`);
  toast("Game saved to your Downloads");
};
function setGame(x) {
  g = x;
  clearSel();
  ui.fx = false;
  ui.rolling = false;
  fxPending = null;
  ui.lastRoll = null;
  turnNumber = 1;
  aiCooldown = 0.65;
}
function loadFlow() {
  chooseFile(async (d) => {
    if (!d || d.app !== "dhayam") {
      toast("That is not a Dhayam file");
      return;
    }
    if (d.type === "recording") {
      toast('That file is a recording \u2014 use "Play a recording"');
      return;
    }
    const x = d.game;
    const err = validGame(x);
    if (err) {
      toast("Cannot load: " + err, 4e3);
      return;
    }
    if (inProgress() && !shown("title-overlay") && !await ask("Replace the current game with the saved one?", "Load saved game")) return;
    stopRecording(true);
    hide("victory-overlay");
    setGame(x);
    closeOverlays();
    save();
    refresh(true);
    toast("Saved game loaded \u2014 carry on!");
    if (d.test && d.test.expect) window.setTimeout(() => ask(`${d.test.title}

Expected: ${d.test.expect}`, "Start test"), 300);
  });
}
$("m-load").onclick = loadFlow;
$("btn-load2").onclick = loadFlow;
function persistRec() {
  lsSet(KEY.rec, ui.rec ? JSON.stringify(ui.rec) : null);
}
function recLabel() {
  $("m-rec").textContent = ui.rec ? `\u23F9 Stop recording & save (${ui.rec.events.length} steps)` : "\u23FA Start recording";
  $("rec-dot").classList.toggle("on", !!ui.rec && !ui.replay);
}
function startRecording() {
  if (!g) return;
  ui.rec = { startedAt: (/* @__PURE__ */ new Date()).toISOString(), start: import_engine.default.clone(g), events: [] };
  persistRec();
  recLabel();
  toast("\u23FA Recording started");
}
function stopRecording(silent = false) {
  if (!ui.rec) return;
  const r = ui.rec;
  ui.rec = null;
  persistRec();
  recLabel();
  if (!r.events.length) {
    if (!silent) toast("Nothing was recorded");
    return;
  }
  downloadJSON(
    { app: "dhayam", type: "recording", version: 1, recordedAt: r.startedAt, steps: r.events.length, start: r.start, events: r.events },
    `dhayam-3d-recording-${stamp()}.json`
  );
  toast(`Recording saved to Downloads (${r.events.length} steps)`);
}
function recEv(e) {
  if (!ui.rec || ui.replay || !g) return;
  ui.rec.events.push(e);
  persistRec();
  recLabel();
  if (g.over) window.setTimeout(() => stopRecording(), 1500);
}
$("m-rec").onclick = () => {
  if (ui.rec) stopRecording();
  else if (g) startRecording();
  hide("menu-overlay");
};
var sleep = (ms) => new Promise((r) => window.setTimeout(r, ms));
var idle = async () => {
  while (busy()) await sleep(40);
};
function playFlow() {
  chooseFile(async (d) => {
    if (!d || d.app !== "dhayam") {
      toast("That is not a Dhayam file");
      return;
    }
    if (d.type !== "recording" || !Array.isArray(d.events)) {
      toast('That file is a saved game \u2014 use "Load saved game"');
      return;
    }
    const err = validGame(d.start);
    if (err) {
      toast("Cannot play: " + err, 4e3);
      return;
    }
    if (inProgress() && !shown("title-overlay") && !await ask("Playing the recording will replace the current game.", "Play recording")) return;
    stopRecording(true);
    hide("victory-overlay");
    closeOverlays();
    playRecording(d);
  });
}
$("m-play").onclick = playFlow;
$("btn-play2").onclick = playFlow;
var R = { paused: false, stop: false };
function setPauseIcon() {
  $("r-pause").textContent = R.paused ? "\u25B6" : "\u275A\u275A";
  $("r-pause").setAttribute("aria-label", R.paused ? "Play" : "Pause");
}
$("r-pause").onclick = () => {
  R.paused = !R.paused;
  setPauseIcon();
};
$("r-stop").onclick = () => {
  R.stop = true;
  R.paused = false;
  toast("Replay stopped \u2014 the game stays at this point");
};
async function playRecording(d) {
  setGame(d.start);
  ui.replay = true;
  R.paused = false;
  R.stop = false;
  $("shield").classList.add("on");
  $("rbar").classList.add("on");
  setPauseIcon();
  recLabel();
  refresh(true);
  await sleep(900);
  const n = d.events.length;
  let ok = true;
  for (let i = 0; i < n; i++) {
    while (R.paused && !R.stop) await sleep(100);
    if (R.stop) break;
    $("r-info").textContent = `\u25B6 Replay ${i + 1} / ${n}`;
    if (!await replayStep(d.events[i])) {
      ok = false;
      toast(`Recording stopped at step ${i + 1}: it does not match the game`, 5e3);
      break;
    }
    await idle();
    await sleep(500);
  }
  ui.replay = false;
  $("shield").classList.remove("on");
  $("rbar").classList.remove("on");
  recLabel();
  save();
  refresh();
  if (ok && !R.stop) {
    toast("Replay finished \u2014 you can carry on playing from here");
    if (g && g.over) window.setTimeout(showWin, 600);
  }
}
function replayStep(e) {
  return new Promise((res) => {
    const gg = g;
    if (!gg) return res(false);
    if (e.k === "roll") {
      if (!(import_engine.default.canRoll(gg) || gg.phase === "rolling")) return res(false);
      const r = { a: e.a ?? 0, b: e.b ?? 0, v: e.v ?? 12 };
      ui.rolling = true;
      clearSel();
      ui.lastRoll = null;
      refresh();
      rollDice(r, () => {
        afterRoll(r);
        res(true);
      });
    } else if (e.k === "move") {
      ui.selThrow = e.t ?? null;
      refresh();
      window.setTimeout(() => {
        const ev = import_engine.default.doMove(gg, e.from ?? 0, e.t);
        ui.selThrow = null;
        if (!ev) return res(false);
        afterMove(ev);
        res(true);
      }, 450);
    } else if (e.k === "jodu") {
      const combo = e.combo || [];
      toast(`Jodu: ${combo.join(" + ")} \u2192 ${combo.reduce((a, b) => a + b, 0) / 2} steps`, 1400);
      window.setTimeout(() => {
        const ev = import_engine.default.doJodu(gg, e.from ?? 0, combo);
        if (!ev) return res(false);
        afterMove(ev);
        res(true);
      }, 450);
    } else if (e.k === "all6") {
      const seat = import_engine.default.cur(gg).seat;
      const ev = import_engine.default.doAll6(gg);
      if (!ev) return res(false);
      audio.play("pazhuthal", 0.8);
      scene3d.spawnBurstAt(seat, 0, 16769126, 28);
      toast("All 6 coins are out!");
      refresh();
      res(true);
    } else if (e.k === "undo") {
      toast("\u21B6 Undo", 900);
      res(import_engine.default.undo(gg));
      refresh();
    } else if (e.k === "redo") {
      toast("Redo \u21B7", 900);
      res(import_engine.default.redo(gg));
      refresh();
    } else if (e.k === "next") {
      const okk = import_engine.default.next(gg);
      ui.lastRoll = null;
      turnNumber++;
      refresh();
      res(okk);
    } else res(false);
  });
}
var backArmed = false;
var leaving = false;
function armBack() {
  if (!backArmed && !leaving && !shown("exit-overlay")) {
    try {
      history.pushState({ dhayam3d: 1 }, "");
      backArmed = true;
    } catch {
    }
  }
}
document.addEventListener("pointerdown", armBack, true);
window.addEventListener("popstate", () => {
  backArmed = false;
  if (leaving) return;
  const top = ["ask-overlay", "pawn-overlay", "pick-overlay", "jodu-overlay", "hist-overlay", "rules-overlay", "menu-overlay"].find(shown);
  if (top === "ask-overlay") {
    $("ask-no").click();
    armBack();
    return;
  }
  if (shown("exit-overlay")) return;
  if (top === "rules-overlay" || top === "hist-overlay") {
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
  show("exit-overlay");
});
$("ex-stay").onclick = () => {
  hide("exit-overlay");
  armBack();
};
$("ex-leave").onclick = () => {
  save();
  leaving = true;
  hide("exit-overlay");
  if (fsEl()) exitFull();
  try {
    window.close();
  } catch {
  }
  show("bye-overlay");
};
$("bye-overlay").onclick = () => {
  leaving = false;
  hide("bye-overlay");
  armBack();
};
var SEATMAP = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] };
var SIDE = ["bottom", "left", "top", "right"];
var seatsSt = loadSeats();
function loadSeats() {
  let s = null;
  try {
    s = JSON.parse(lsGet(KEY.setup) || "null");
  } catch {
    s = null;
  }
  if (!s || !Array.isArray(s.seats) || s.seats.length !== 4)
    s = { count: 4, seats: import_engine.default.COLORS.map((c) => ({ color: c, name: NAMES[c], auto: false })) };
  const seen = /* @__PURE__ */ new Set();
  const st = s;
  st.seats.forEach((x) => {
    if (!import_engine.default.ALL_COLORS.includes(x.color) || seen.has(x.color))
      x.color = import_engine.default.ALL_COLORS.find((c) => !seen.has(c) && !st.seats.some((y) => y !== x && y.color === c)) || "amber";
    seen.add(x.color);
    x.name = String(x.name ?? "");
    x.auto = !!x.auto;
  });
  st.count = Math.min(4, Math.max(2, +st.count || 4));
  return st;
}
function saveSeats() {
  lsSet(KEY.setup, JSON.stringify(seatsSt));
}
var isDefaultName = (n) => !n || Object.values(NAMES).includes(n) || n === "Gold" || n === "Diamond";
function drawSeats() {
  $("player-count-row").querySelectorAll(".count-btn").forEach((b) => b.classList.toggle("active", Number(b.dataset.count) === seatsSt.count));
  const box = $("seat-list");
  box.innerHTML = "";
  seatsSt.seats.slice(0, seatsSt.count).forEach((st, k) => {
    const d = document.createElement("div");
    d.className = "seat-row";
    d.style.gap = "8px";
    d.innerHTML = `<span class="seat-no">Player ${k + 1}<br><small>${SIDE[SEATMAP[seatsSt.count][k]]}</small></span><button type="button" class="gem-btn" title="Change pawn (${NAMES[st.color]})"><img src="${coinSrc(st.color)}" alt="${NAMES[st.color]}"></button><input type="text" maxlength="14" value="${esc(st.name)}" aria-label="Name of player ${k + 1}"><label class="bot-box" title="Computer player">${BOT}<input type="checkbox" ${st.auto ? "checked" : ""}></label>`;
    d.querySelector(".gem-btn").onclick = () => openPawnPicker(k);
    d.querySelector("input[type=text]").oninput = (ev) => {
      st.name = ev.target.value;
      saveSeats();
    };
    d.querySelector("input[type=checkbox]").onchange = (ev) => {
      st.auto = ev.target.checked;
      saveSeats();
    };
    box.appendChild(d);
  });
}
function openPawnPicker(k) {
  const grid = $("pawn-grid");
  grid.innerHTML = "";
  const used = seatsSt.seats.slice(0, seatsSt.count).map((s, i) => i === k ? null : s.color);
  import_engine.default.ALL_COLORS.forEach((c) => {
    const owner = used.indexOf(c);
    const o = document.createElement("div");
    o.className = "pawn-opt" + (seatsSt.seats[k].color === c ? " sel" : "") + (owner >= 0 ? " taken" : "");
    o.innerHTML = `<img class="gem-big" src="${coinSrc(c)}" alt=""><span>${NAMES[c]}</span>` + (owner >= 0 ? `<small>${esc(seatsSt.seats[owner].name || NAMES[c])}</small>` : "");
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
        hide("pawn-overlay");
      };
    grid.appendChild(o);
  });
  show("pawn-overlay");
}
$("pawn-close").onclick = () => hide("pawn-overlay");
$("player-count-row").querySelectorAll(".count-btn").forEach(
  (btn) => btn.addEventListener("click", () => {
    audio.play("ui_click", 0.45);
    seatsSt.count = Number(btn.dataset.count);
    saveSeats();
    drawSeats();
  })
);
function openSetup() {
  seatsSt = loadSeats();
  drawSeats();
  let hasSave = false;
  try {
    const s = JSON.parse(lsGet(KEY.save) || "null");
    hasSave = !!(s && !s.over);
  } catch {
    hasSave = false;
  }
  $("btn-resume").style.display = hasSave ? "block" : "none";
  $("hud-root").style.display = "none";
  scene3d.setTitleMode(true);
  show("title-overlay");
  refresh();
}
function startGame(random) {
  audio.unlock();
  saveSeats();
  if (ui.rec) stopRecording();
  const map = SEATMAP[seatsSt.count];
  const seatsIn = seatsSt.seats.slice(0, seatsSt.count).map((st, k) => ({
    seat: map[k],
    name: (st.name || "").trim() || NAMES[st.color],
    color: st.color,
    auto: !!st.auto
  }));
  const ng = random ? randomGame(seatsIn) : import_engine.default.newGame(seatsIn);
  ng.players.forEach((p) => {
    const st = seatsIn.find((x) => x.seat === p.seat);
    p.auto = st.auto;
    p.color = st.color;
  });
  setGame(ng);
  if (random) toast("\u{1F3B2} Random board \u2014 nobody has done a Vettudhal yet");
  closeOverlays();
  save();
  refresh(true);
  if ($("rec-new").checked) startRecording();
}
$("btn-start-game").onclick = () => startGame(false);
$("btn-random-game").onclick = () => startGame(true);
$("btn-resume").onclick = () => {
  let x = null;
  try {
    x = JSON.parse(lsGet(KEY.save) || "null");
  } catch {
    x = null;
  }
  if (!x || validGame(x)) {
    toast("The saved game could not be read");
    return;
  }
  if (x.phase === "rolling") x.phase = x.round.length ? "rolling" : "roll";
  setGame(x);
  closeOverlays();
  refresh(true);
};
window.addEventListener("keydown", (e) => {
  if (!g || overlayOpen() || ui.replay || autoTurn()) return;
  const t = e.target;
  if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
  if (e.code === "Space") {
    e.preventDefault();
    humanRoll();
  } else if (e.code === "Enter" && import_engine.default.canNext(g) && !busyHard()) {
    e.preventDefault();
    doNext();
  } else if (e.code === "KeyZ" && (e.ctrlKey || e.metaKey) && !busyHard()) {
    e.preventDefault();
    if (e.shiftKey) doRedo();
    else doUndo();
  } else if (e.code === "KeyY" && (e.ctrlKey || e.metaKey) && !busyHard()) {
    e.preventDefault();
    doRedo();
  }
});
window.addEventListener("pointerdown", () => audio.unlock(), { once: true });
function syncWindowGameState() {
  if (!window.game || !g) return;
  const p = import_engine.default.cur(g);
  const winner = g.over && g.ranks.length ? g.players.findIndex((q) => q.seat === g.ranks[0]) : -1;
  window.game.state = {
    screen: screen(),
    score: g.players[0].coins.filter((c) => c === import_engine.default.DONE).length,
    lives: 6,
    player: {
      index: g.turn,
      name: p.name,
      phase: g.over ? "gameover" : import_engine.default.canRoll(g) || g.phase === "rolling" ? "rolling" : "moving",
      finished: p.coins.filter((c) => c === import_engine.default.DONE).length,
      throwsRemaining: import_engine.default.tallyTotal(g.tally)
    },
    turnNumber,
    winnerIndex: winner >= 0 ? winner : null
  };
}
function stepSimulation(dt) {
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
  if (ui.wasBusy && !b) refresh();
  ui.wasBusy = b;
}
window.game = {
  state: {
    screen: "title",
    score: 0,
    lives: 6,
    player: { index: 0, name: "", phase: "rolling", finished: 0, throwsRemaining: 0 },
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
    humanRoll();
  },
  startMatch() {
    seatsSt = loadSeats();
    startGame(false);
  }
};
window.__dhayam3d = {
  get g() {
    return g;
  },
  set g(v) {
    if (!v) return;
    setGame(v);
    refresh(true);
  },
  E: import_engine.default,
  ui,
  refresh
};
async function boot() {
  loadSetting("dhayam_muted").then((val) => {
    if (val === "1") {
      audio.setMuted(true);
      $("btn-audio").textContent = "\u{1F507}";
    }
  });
  recLabel();
  boardLabel();
  await scene3d.loadModels();
  g = g || import_engine.default.newGame([0, 1, 2, 3].map((k) => ({ seat: k, name: NAMES[import_engine.default.COLORS[k]] })));
  openSetup();
  refresh(true);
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RoYXlhbTJkL2VuZ2luZS5qcyIsICIuLi9zcmMvZGhheWFtMmQvYWkuanMiLCAiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL3J1bGVzLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvYWkudHMiLCAiLi4vc3JjL3NjZW5lM2QudHMiLCAiLi4vc3JjL2JvYXJkLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKiBDb3BpZWQgdW5jaGFuZ2VkIGZyb20gdGhlIDJEIERoYXlhbSBnYW1lIChnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0sIHNyYy9lbmdpbmUuanMpIHNvIGJvdGggZ2FtZXMgZm9sbG93IGV4YWN0bHkgdGhlIHNhbWUgcnVsZXMuICovXG4vKiA9PT09PSBEaGF5YW0gcnVsZXMgZW5naW5lIChwdXJlLCBubyBET00pID09PT09ICovXG5jb25zdCBFbmdpbmUgPSAoKCkgPT4ge1xuICBjb25zdCBDT0xPUlMgPSBbJ2FtYmVyJywgJ2JsdWUnLCAncmVkJywgJ2dyZWVuJ107ICAgICAvLyBkZWZhdWx0IGNvaW4gY29sb3VyIHBlciBzZWF0IGs6IDAgYm90dG9tLCAxIGxlZnQsIDIgdG9wLCAzIHJpZ2h0ICh0dXJuIG9yZGVyKVxuICBjb25zdCBBTExfQ09MT1JTID0gWydhbWJlcicsICdibHVlJywgJ3JlZCcsICdncmVlbicsICdkaWFtb25kJywgJ3BlYXJsJywgJ2JsYWNrJywgJ3Zpb2xldCcsICdwaW5rJywgJ2xhdmVuZGVyJ107XG4gIGNvbnN0IFRIUk9XUyA9IFsxLCAyLCAzLCA0LCA1LCA2LCAxMl07XG4gIGNvbnN0IEJBU0UgPSAtMSwgTEFTVF9MT09QID0gNTEsIFBPSU5UOSA9IDU3LCBET05FID0gNTgsIEhPTUVfQ09MX0VORCA9IDQ7XG4gIGNvbnN0IEVYVFJBX1JPTEwgPSBuZXcgU2V0KFsxLCA1LCA2LCAxMl0pO1xuXG4gIC8vIE9yYW5nZS9nb2xkIChib3R0b20pIHBhdGgsIHN0ZXBzIDAuLjUxIGFzIFtjb2wscm93XVxuICBjb25zdCBQMCA9IFtbNiw4XSxbNiw5XSxbNiwxMF0sWzYsMTFdLFs2LDEyXSxbNSwxMl0sWzUsMTFdLFs1LDEwXSxbNSw5XSxbNSw4XSxbNCw4XSxcbiAgICBbNCw3XSxbMyw3XSxbMiw3XSxbMSw3XSxbMCw3XSxbMCw2XSxbMCw1XSxbMSw1XSxbMiw1XSxbMyw1XSxbNCw1XSxbNCw0XSxcbiAgICBbNSw0XSxbNSwzXSxbNSwyXSxbNSwxXSxbNSwwXSxbNiwwXSxbNywwXSxbNywxXSxbNywyXSxbNywzXSxbNyw0XSxbOCw0XSxcbiAgICBbOCw1XSxbOSw1XSxbMTAsNV0sWzExLDVdLFsxMiw1XSxbMTIsNl0sWzEyLDddLFsxMSw3XSxbMTAsN10sWzksN10sWzgsN10sWzgsOF0sXG4gICAgWzcsOF0sWzcsOV0sWzcsMTBdLFs3LDExXSxbNywxMl1dO1xuICBjb25zdCBTQUZFID0gbmV3IFNldChbJzQsNCcsJzgsNCcsJzQsOCcsJzgsOCcsJzYsMCcsJzAsNicsJzEyLDYnLCc2LDEyJ10pO1xuICBmdW5jdGlvbiByb3RDZWxsKGMsIHIsIGspIHsgZm9yIChsZXQgaSA9IDA7IGkgPCBrOyBpKyspIHsgY29uc3QgdCA9IGM7IGMgPSAxMiAtIHI7IHIgPSB0OyB9IHJldHVybiBbYywgcl07IH1cbiAgY29uc3QgQ0VMTCA9IENPTE9SUy5tYXAoKF8sIGspID0+IFAwLm1hcCgoW2MsIHJdKSA9PiByb3RDZWxsKGMsIHIsIGspKSk7XG4gIGNvbnN0IGNlbGxLZXkgPSAoaywgc3RlcCkgPT4gQ0VMTFtrXVtzdGVwXS5qb2luKCcsJyk7XG4gIGNvbnN0IGlzU2FmZVN0ZXAgPSAoaywgc3RlcCkgPT4gU0FGRS5oYXMoY2VsbEtleShrLCBzdGVwKSk7XG4gIGNvbnN0IG9uTG9vcCA9IHMgPT4gcyA+PSAwICYmIHMgPD0gTEFTVF9MT09QO1xuXG4gIGNvbnN0IGNsb25lID0gbyA9PiBKU09OLnBhcnNlKEpTT04uc3RyaW5naWZ5KG8pKTtcbiAgY29uc3QgZW1wdHlUYWxseSA9ICgpID0+ICh7MTowLDI6MCwzOjAsNDowLDU6MCw2OjAsMTI6MH0pO1xuICBjb25zdCB0YWxseVRvdGFsID0gdCA9PiBUSFJPV1MucmVkdWNlKChhLCB2KSA9PiBhICsgdFt2XSwgMCk7XG4gIGNvbnN0IGNvbWJvS2V5ID0gYyA9PiBjLnNsaWNlKCkuc29ydCgoYSwgYikgPT4gYSAtIGIpLmpvaW4oJysnKTtcblxuICBmdW5jdGlvbiBuZXdHYW1lKHNlYXRzKSB7XG4gICAgY29uc3QgcGxheWVycyA9IHNlYXRzLm1hcChzID0+ICh7IHNlYXQ6IHMuc2VhdCwgY29sb3I6IHMuY29sb3IgfHwgQ09MT1JTW3Muc2VhdF0sIG5hbWU6IHMubmFtZSwgYXV0bzogISFzLmF1dG8sXG4gICAgICBjb2luczogW0JBU0UsQkFTRSxCQVNFLEJBU0UsQkFTRSxCQVNFXSwgcGFpcjogWy0xLC0xLC0xLC0xLC0xLC0xXSwgb3BlbmVkOiBmYWxzZSwgc3RydWNrOiBmYWxzZSwgcmFuazogbnVsbCB9KSk7XG4gICAgcGxheWVycy5zb3J0KChhLCBiKSA9PiBhLnNlYXQgLSBiLnNlYXQpO1xuICAgIHJldHVybiB7IHBsYXllcnMsIHR1cm46IDAsIHBoYXNlOiAncm9sbCcsIHRhbGx5OiBlbXB0eVRhbGx5KCksIHJvdW5kOiBbXSwgYm9udXM6IDAsXG4gICAgICBmb3JiaWRkZW46IFtdLCBzdHJpa2VzOiBbXSwgaGlzdG9yeTogW10sIHJlZG86IFtdLCByYW5rczogW10sIG92ZXI6IGZhbHNlLFxuICAgICAgbXNnOiBgJHtwbGF5ZXJzWzBdLm5hbWV9OiByb2xsIHRoZSBkaGF5YWthdHRhaWAsIGxhc3RSb2xsOiBudWxsIH07XG4gIH1cbiAgY29uc3QgY3VyID0gZyA9PiBnLnBsYXllcnNbZy50dXJuXTtcbiAgY29uc3Qgc25hcCA9IGcgPT4gY2xvbmUoeyBwbGF5ZXJzOiBnLnBsYXllcnMsIHRhbGx5OiBnLnRhbGx5LCBib251czogZy5ib251cywgcGhhc2U6IGcucGhhc2UsIHJhbmtzOiBnLnJhbmtzLCBvdmVyOiBnLm92ZXIsIG1zZzogZy5tc2csIHN0cmlrZXM6IGcuc3RyaWtlcyB9KTtcbiAgZnVuY3Rpb24gcmVzdG9yZShnLCBzKSB7IE9iamVjdC5hc3NpZ24oZywgY2xvbmUocykpOyB9XG5cbiAgLy8gLS0tLS0tLS0tLSB1bml0cyAtLS0tLS0tLS0tXG4gIGNvbnN0IGlzU2luZ2xlID0gKHAsIGkpID0+ICFwLnBhaXIgfHwgcC5wYWlyW2ldIDwgMDtcbiAgZnVuY3Rpb24gc2luZ2xlc0F0KHAsIHN0ZXApIHsgY29uc3QgciA9IFtdOyBwLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHsgaWYgKGMgPT09IHN0ZXAgJiYgaXNTaW5nbGUocCwgaSkpIHIucHVzaChpKTsgfSk7IHJldHVybiByOyB9XG4gIGZ1bmN0aW9uIGpvZHVzQXQocCwgc3RlcCkgeyBjb25zdCByID0gW107IHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4geyBpZiAoYyA9PT0gc3RlcCAmJiAhaXNTaW5nbGUocCwgaSkgJiYgcC5wYWlyW2ldID4gaSkgci5wdXNoKFtpLCBwLnBhaXJbaV1dKTsgfSk7IHJldHVybiByOyB9XG4gIGZ1bmN0aW9uIGpvZHVzT2YocCkgeyBjb25zdCByID0gW107IHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4geyBpZiAoIWlzU2luZ2xlKHAsIGkpICYmIHAucGFpcltpXSA+IGkpIHIucHVzaCh7IHN0ZXA6IGMsIGE6IGksIGI6IHAucGFpcltpXSB9KTsgfSk7IHJldHVybiByOyB9XG5cbiAgLy8gLS0tLS0tLS0tLSBzaW5nbGUtY29pbiBtb3ZlcyAtLS0tLS0tLS0tXG4gIGZ1bmN0aW9uIGxlZ2FsTW92ZXNGb3IocCwgdCwgZm9yYmlkZGVuKSB7XG4gICAgY29uc3QgcmVzID0gW10sIHNlZW4gPSBuZXcgU2V0KCk7XG4gICAgY29uc3QgaW5CYXNlID0gcC5jb2lucy5zb21lKGMgPT4gYyA9PT0gQkFTRSk7XG4gICAgcC5jb2lucy5mb3JFYWNoKChzLCBpKSA9PiB7XG4gICAgICBpZiAoIWlzU2luZ2xlKHAsIGkpIHx8IHNlZW4uaGFzKHMpKSByZXR1cm47IHNlZW4uYWRkKHMpO1xuICAgICAgbGV0IHRvID0gbnVsbDtcbiAgICAgIGlmIChzID09PSBCQVNFKSB7IGlmICh0ID09PSAxIHx8IHQgPT09IDUpIHRvID0gMDsgfVxuICAgICAgZWxzZSBpZiAocyA8IERPTkUpIHtcbiAgICAgICAgaWYgKHQgPT09IDEgJiYgaW5CYXNlKSByZXR1cm47ICAgICAgICAgICAgICAgICAgIC8vIGRoYXlhbSBnb2VzIHRvIHRoZSBiYXNlIGNvaW5zIGZpcnN0XG4gICAgICAgIGNvbnN0IG4gPSBzICsgdDtcbiAgICAgICAgaWYgKG4gPD0gRE9ORSAmJiAocC5zdHJ1Y2sgfHwgbiA8PSBMQVNUX0xPT1ApKSB0byA9IG47XG4gICAgICB9XG4gICAgICBpZiAodG8gPT09IG51bGwpIHJldHVybjtcbiAgICAgIGlmIChmb3JiaWRkZW4gJiYgZm9yYmlkZGVuLmluY2x1ZGVzKGAke3N9OiR7dH1gKSkgcmV0dXJuO1xuICAgICAgcmVzLnB1c2goeyBraW5kOiAnbW92ZScsIGZyb206IHMsIHRvLCB0IH0pO1xuICAgIH0pO1xuICAgIHJldHVybiByZXM7XG4gIH1cbiAgZnVuY3Rpb24gY2FuQWxsNihwLCB0YWxseSkgeyByZXR1cm4gcC5jb2lucy5ldmVyeShjID0+IGMgPT09IEJBU0UpICYmIHRhbGx5WzFdID4gMCAmJiB0YWxseVs1XSA+IDA7IH1cblxuICAvLyAtLS0tLS0tLS0tIGpvZHUgLS0tLS0tLS0tLVxuICAvLyBzdGFydGluZyBwb2ludHMgZm9yIGEgam9kdSBtb3ZlOiBleGlzdGluZyBqb2R1cywgb3IgMisgc2luZ2xlIGNvaW5zIG9uIHRoZSBzYW1lIGhvbWUtY29sdW1uIHNxdWFyZVxuICBmdW5jdGlvbiBqb2R1U291cmNlcyhwKSB7XG4gICAgY29uc3Qgc3JjID0gbmV3IE1hcCgpOyAgIC8vIHN0ZXAgLT4gJ2pvZHUnIHwgJ2Zvcm0nXG4gICAgam9kdXNPZihwKS5mb3JFYWNoKGogPT4geyBpZiAoai5zdGVwIDwgRE9ORSkgc3JjLnNldChqLnN0ZXAsICdqb2R1Jyk7IH0pO1xuICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IEhPTUVfQ09MX0VORDsgcysrKSBpZiAoIXNyYy5oYXMocykgJiYgc2luZ2xlc0F0KHAsIHMpLmxlbmd0aCA+PSAyKSBzcmMuc2V0KHMsICdmb3JtJyk7XG4gICAgcmV0dXJuIHNyYztcbiAgfVxuICAvLyBldmVyeSBzdWItbXVsdGlzZXQgb2YgdGhlIHRhbGx5IHdpdGggYW4gZXZlbiB0b3RhbCAobm8gMXMgd2hpbGUgY29pbnMgd2FpdCBpbiB0aGUgY2VudHJlKVxuICBmdW5jdGlvbiBldmVuQ29tYm9zKHRhbGx5LCBub09uZXMpIHtcbiAgICBjb25zdCB2YWxzID0gVEhST1dTLmZpbHRlcih2ID0+IHRhbGx5W3ZdID4gMCAmJiAhKG5vT25lcyAmJiB2ID09PSAxKSksIG91dCA9IFtdO1xuICAgIChmdW5jdGlvbiByZWMoaSwgYWNjLCBzdW0pIHtcbiAgICAgIGlmIChpID09PSB2YWxzLmxlbmd0aCkgeyBpZiAoYWNjLmxlbmd0aCAmJiBzdW0gJSAyID09PSAwKSBvdXQucHVzaChhY2Muc2xpY2UoKSk7IHJldHVybjsgfVxuICAgICAgY29uc3QgdiA9IHZhbHNbaV07XG4gICAgICBmb3IgKGxldCBuID0gMDsgbiA8PSB0YWxseVt2XTsgbisrKSB7IGZvciAobGV0IGsgPSAwOyBrIDwgbjsgaysrKSBhY2MucHVzaCh2KTsgcmVjKGkgKyAxLCBhY2MsIHN1bSArIHYgKiBuKTsgZm9yIChsZXQgayA9IDA7IGsgPCBuOyBrKyspIGFjYy5wb3AoKTsgfVxuICAgIH0pKDAsIFtdLCAwKTtcbiAgICByZXR1cm4gb3V0O1xuICB9XG4gIGZ1bmN0aW9uIGpvZHVUYXJnZXQocCwgZnJvbSwgY29tYm8pIHtcbiAgICBjb25zdCBoID0gY29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyAyOyBjb25zdCB0byA9IGZyb20gKyBoO1xuICAgIGlmICh0byA+IERPTkUpIHJldHVybiBudWxsOyBpZiAoIXAuc3RydWNrICYmIHRvID4gTEFTVF9MT09QKSByZXR1cm4gbnVsbDsgcmV0dXJuIHRvO1xuICB9XG4gIGZ1bmN0aW9uIGxlZ2FsSm9kdU1vdmVzKHAsIHRhbGx5LCBmb3JiaWRkZW4sIG9ubHlGcm9tKSB7XG4gICAgY29uc3QgcmVzID0gW107IGNvbnN0IHNyYyA9IGpvZHVTb3VyY2VzKHApOyBpZiAoIXNyYy5zaXplKSByZXR1cm4gcmVzO1xuICAgIGNvbnN0IGluQmFzZSA9IHAuY29pbnMuc29tZShjID0+IGMgPT09IEJBU0UpO1xuICAgIGNvbnN0IGNvbWJvcyA9IGV2ZW5Db21ib3ModGFsbHksIGluQmFzZSk7XG4gICAgc3JjLmZvckVhY2goKGtpbmQsIGZyb20pID0+IHtcbiAgICAgIGlmIChvbmx5RnJvbSAhPT0gdW5kZWZpbmVkICYmIG9ubHlGcm9tICE9PSBmcm9tKSByZXR1cm47XG4gICAgICBjb21ib3MuZm9yRWFjaChjb21ibyA9PiB7XG4gICAgICAgIGNvbnN0IHRvID0gam9kdVRhcmdldChwLCBmcm9tLCBjb21ibyk7IGlmICh0byA9PT0gbnVsbCkgcmV0dXJuO1xuICAgICAgICBpZiAoZm9yYmlkZGVuICYmIGZvcmJpZGRlbi5pbmNsdWRlcyhgSiR7ZnJvbX06JHtjb21ib0tleShjb21ibyl9YCkpIHJldHVybjtcbiAgICAgICAgcmVzLnB1c2goeyBraW5kOiAnam9kdScsIGZyb20sIHRvLCBjb21ibywgZm9ybToga2luZCA9PT0gJ2Zvcm0nIH0pO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgcmV0dXJuIHJlcztcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gc3RyaWtlIHJlc29sdXRpb24gLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBzdHJpa2VWaWN0aW1zKGcsIHAsIHRvLCBtb3ZlcklzSm9kdSkge1xuICAgIGlmICh0byA9PT0gUE9JTlQ5KSB7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIERva2t1OiBvbmUgc2hhcmVkIHNwb3QgZm9yIGV2ZXJ5b25lLCBubyBzaGVsdGVyXG4gICAgICBjb25zdCBvY2MgPSBbXTtcbiAgICAgIGcucGxheWVycy5mb3JFYWNoKChxLCBwaSkgPT4geyBpZiAocS5zZWF0ID09PSBwLnNlYXQpIHJldHVybjtcbiAgICAgICAgcS5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4geyBpZiAoYyA9PT0gUE9JTlQ5ICYmIChtb3ZlcklzSm9kdSB8fCBpc1NpbmdsZShxLCBjaSkpKSBvY2MucHVzaCh7IHBpLCBjaSwgam9kdTogIWlzU2luZ2xlKHEsIGNpKSB9KTsgfSk7IH0pO1xuICAgICAgcmV0dXJuIG9jYztcbiAgICB9XG4gICAgaWYgKCFvbkxvb3AodG8pIHx8IGlzU2FmZVN0ZXAocC5zZWF0LCB0bykpIHJldHVybiBbXTtcbiAgICBjb25zdCBrZXkgPSBjZWxsS2V5KHAuc2VhdCwgdG8pO1xuICAgIGNvbnN0IG9jYyA9IFtdOyAgIC8vIHtwaSwgY2ksIGpvZHV9XG4gICAgZy5wbGF5ZXJzLmZvckVhY2goKHEsIHBpKSA9PiB7IGlmIChxLnNlYXQgPT09IHAuc2VhdCkgcmV0dXJuO1xuICAgICAgcS5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4geyBpZiAob25Mb29wKGMpICYmIGNlbGxLZXkocS5zZWF0LCBjKSA9PT0ga2V5KSBvY2MucHVzaCh7IHBpLCBjaSwgam9kdTogIWlzU2luZ2xlKHEsIGNpKSB9KTsgfSk7IH0pO1xuICAgIGlmICghb2NjLmxlbmd0aCkgcmV0dXJuIFtdO1xuICAgIGNvbnN0IG9wcEpvZHUgPSBvY2Muc29tZShvID0+IG8uam9kdSk7XG4gICAgaWYgKG1vdmVySXNKb2R1KSByZXR1cm4gb3BwSm9kdSA/IG9jYyA6IG9jYy5maWx0ZXIobyA9PiAhby5qb2R1KTtcbiAgICBpZiAob3BwSm9kdSkgcmV0dXJuIFtdOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLy8gYSBzaW5nbGUgY29pbiBjYW5ub3Qgc3RyaWtlIHVuZGVyIGEgam9kdSdzIHNoZWx0ZXJcbiAgICByZXR1cm4gb2NjOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIG93biBqb2R1IGhlcmUgb3Igbm8gam9kdTogc3RyaWtlIGFsbCBzaW5nbGVzXG4gIH1cbiAgZnVuY3Rpb24gYXBwbHlTdHJpa2UoZywgdmljdGltcykge1xuICAgIGNvbnN0IHNlYXRzID0gbmV3IFNldCgpLCBvdXQgPSBbXTtcbiAgICB2aWN0aW1zLmZvckVhY2gobyA9PiB7IGNvbnN0IHEgPSBnLnBsYXllcnNbby5waV07IHNlYXRzLmFkZChxLnNlYXQpOyBvdXQucHVzaCh7IHNlYXQ6IHEuc2VhdCwgZnJvbTogcS5jb2luc1tvLmNpXSB9KTtcbiAgICAgIGNvbnN0IHBhcnRuZXIgPSBxLnBhaXJbby5jaV07IHEuY29pbnNbby5jaV0gPSBCQVNFOyBxLnBhaXJbby5jaV0gPSAtMTsgaWYgKHBhcnRuZXIgPj0gMCAmJiBxLnBhaXJbcGFydG5lcl0gPT09IG8uY2kpIHEucGFpcltwYXJ0bmVyXSA9IC0xOyB9KTtcbiAgICByZXR1cm4geyBzdHJ1Y2s6IG91dCwgcGxheWVyczogc2VhdHMuc2l6ZSB9O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBmZWFzaWJpbGl0eTogY2FuIEFMTCB0aHJvd3MgaW4gdGhlIHRhbGx5IGJlIHVzZWQgaW4gc29tZSBvcmRlcj8gLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBmZWFzaWJsZShnKSB7XG4gICAgY29uc3QgcCA9IGN1cihnKTtcbiAgICBjb25zdCBvcHBTaW5nbGVzID0gbmV3IFNldCgpLCBvcHBKb2R1cyA9IG5ldyBTZXQoKTtcbiAgICBnLnBsYXllcnMuZm9yRWFjaChxID0+IHsgaWYgKHEuc2VhdCAhPT0gcC5zZWF0KSBxLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGlmIChvbkxvb3AoYykgJiYgIWlzU2FmZVN0ZXAocS5zZWF0LCBjKSkgKGlzU2luZ2xlKHEsIGkpID8gb3BwU2luZ2xlcyA6IG9wcEpvZHVzKS5hZGQoY2VsbEtleShxLnNlYXQsIGMpKTsgfSk7IH0pO1xuICAgIGNvbnN0IHN0cmlrZXMgPSAoY2VsbCwgaXNKb2R1KSA9PiBpc0pvZHUgPyAob3BwU2luZ2xlcy5oYXMoY2VsbCkgfHwgb3BwSm9kdXMuaGFzKGNlbGwpKSA6ICghb3BwSm9kdXMuaGFzKGNlbGwpICYmIG9wcFNpbmdsZXMuaGFzKGNlbGwpKTtcbiAgICBjb25zdCBtZW1vID0gbmV3IE1hcCgpOyBsZXQgbm9kZXMgPSAwOyBjb25zdCBMSU1JVCA9IDI1MDAwMDtcbiAgICBmdW5jdGlvbiByZWMoc3QpIHtcbiAgICAgIGlmIChzdC5jb2lucy5ldmVyeShjID0+IGMgPT09IERPTkUpKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGlmICh0YWxseVRvdGFsKHN0LnRhbGx5KSA9PT0gMCkgcmV0dXJuIHRydWU7XG4gICAgICBpZiAoKytub2RlcyA+IExJTUlUKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGNvbnN0IHNpbmcgPSBbXSwgam9kID0gW107XG4gICAgICBzdC5jb2lucy5mb3JFYWNoKChjLCBpKSA9PiB7IGlmIChzdC5wYWlyW2ldIDwgMCkgc2luZy5wdXNoKGMpOyBlbHNlIGlmIChzdC5wYWlyW2ldID4gaSkgam9kLnB1c2goYyk7IH0pO1xuICAgICAgY29uc3Qga2V5ID0gc2luZy5zb3J0KChhLGIpPT5hLWIpLmpvaW4oJywnKSArICcvJyArIGpvZC5zb3J0KChhLGIpPT5hLWIpLmpvaW4oJywnKSArICd8JyArIChzdC5zdHJ1Y2s/MTowKSArICd8JyArIFRIUk9XUy5tYXAodiA9PiBzdC50YWxseVt2XSkuam9pbignLCcpO1xuICAgICAgaWYgKG1lbW8uaGFzKGtleSkpIHJldHVybiBtZW1vLmdldChrZXkpO1xuICAgICAgbGV0IG9rID0gZmFsc2U7XG4gICAgICBjb25zdCBwcCA9IHsgY29pbnM6IHN0LmNvaW5zLCBwYWlyOiBzdC5wYWlyLCBzdHJ1Y2s6IHN0LnN0cnVjaywgc2VhdDogcC5zZWF0IH07XG4gICAgICBpZiAoY2FuQWxsNihwcCwgc3QudGFsbHkpKSB7IGNvbnN0IHQyID0geyAuLi5zdC50YWxseSB9OyB0MlsxXS0tOyB0Mls1XS0tOyBvayA9IHJlYyh7IGNvaW5zOiBbMCwwLDAsMCwwLDBdLCBwYWlyOiBzdC5wYWlyLnNsaWNlKCksIHN0cnVjazogc3Quc3RydWNrLCB0YWxseTogdDIgfSk7IH1cbiAgICAgIGZvciAoY29uc3QgdCBvZiBUSFJPV1MpIHtcbiAgICAgICAgaWYgKG9rKSBicmVhazsgaWYgKCFzdC50YWxseVt0XSkgY29udGludWU7XG4gICAgICAgIGZvciAoY29uc3QgbSBvZiBsZWdhbE1vdmVzRm9yKHBwLCB0LCBnLmZvcmJpZGRlbikpIHtcbiAgICAgICAgICBjb25zdCBjMiA9IHN0LmNvaW5zLnNsaWNlKCk7IGNvbnN0IGNpID0gYzIuZmluZEluZGV4KChjLCBpKSA9PiBjID09PSBtLmZyb20gJiYgc3QucGFpcltpXSA8IDApOyBjMltjaV0gPSBtLnRvO1xuICAgICAgICAgIGNvbnN0IHMyID0gc3Quc3RydWNrIHx8IChvbkxvb3AobS50bykgJiYgIWlzU2FmZVN0ZXAocC5zZWF0LCBtLnRvKSAmJiBzdHJpa2VzKGNlbGxLZXkocC5zZWF0LCBtLnRvKSwgZmFsc2UpKTtcbiAgICAgICAgICBjb25zdCB0MiA9IHsgLi4uc3QudGFsbHkgfTsgdDJbdF0tLTtcbiAgICAgICAgICBpZiAocmVjKHsgY29pbnM6IGMyLCBwYWlyOiBzdC5wYWlyLCBzdHJ1Y2s6IHMyLCB0YWxseTogdDIgfSkpIHsgb2sgPSB0cnVlOyBicmVhazsgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIW9rKSBmb3IgKGNvbnN0IG0gb2YgbGVnYWxKb2R1TW92ZXMocHAsIHN0LnRhbGx5LCBnLmZvcmJpZGRlbikpIHtcbiAgICAgICAgY29uc3QgYzIgPSBzdC5jb2lucy5zbGljZSgpLCBwciA9IHN0LnBhaXIuc2xpY2UoKTtcbiAgICAgICAgbGV0IGEsIGI7XG4gICAgICAgIGlmIChtLmZvcm0pIHsgY29uc3QgcyA9IFtdOyBjMi5mb3JFYWNoKChjLCBpKSA9PiB7IGlmIChjID09PSBtLmZyb20gJiYgcHJbaV0gPCAwICYmIHMubGVuZ3RoIDwgMikgcy5wdXNoKGkpOyB9KTsgW2EsIGJdID0gczsgcHJbYV0gPSBiOyBwcltiXSA9IGE7IH1cbiAgICAgICAgZWxzZSB7IGEgPSBjMi5maW5kSW5kZXgoKGMsIGkpID0+IGMgPT09IG0uZnJvbSAmJiBwcltpXSA+IGkpOyBiID0gcHJbYV07IH1cbiAgICAgICAgYzJbYV0gPSBjMltiXSA9IG0udG87XG4gICAgICAgIGNvbnN0IHMyID0gc3Quc3RydWNrIHx8IChvbkxvb3AobS50bykgJiYgIWlzU2FmZVN0ZXAocC5zZWF0LCBtLnRvKSAmJiBzdHJpa2VzKGNlbGxLZXkocC5zZWF0LCBtLnRvKSwgdHJ1ZSkpO1xuICAgICAgICBjb25zdCB0MiA9IHsgLi4uc3QudGFsbHkgfTsgbS5jb21iby5mb3JFYWNoKHYgPT4gdDJbdl0tLSk7XG4gICAgICAgIGlmIChyZWMoeyBjb2luczogYzIsIHBhaXI6IHByLCBzdHJ1Y2s6IHMyLCB0YWxseTogdDIgfSkpIHsgb2sgPSB0cnVlOyBicmVhazsgfVxuICAgICAgfVxuICAgICAgbWVtby5zZXQoa2V5LCBvayk7IHJldHVybiBvaztcbiAgICB9XG4gICAgcmV0dXJuIHJlYyh7IGNvaW5zOiBwLmNvaW5zLnNsaWNlKCksIHBhaXI6IHAucGFpci5zbGljZSgpLCBzdHJ1Y2s6IHAuc3RydWNrLCB0YWxseTogeyAuLi5nLnRhbGx5IH0gfSk7XG4gIH1cblxuICBmdW5jdGlvbiBhbnlNb3ZlTm93KGcpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpO1xuICAgIGlmIChjYW5BbGw2KHAsIGcudGFsbHkpKSByZXR1cm4gdHJ1ZTtcbiAgICBpZiAoVEhST1dTLnNvbWUodCA9PiBnLnRhbGx5W3RdID4gMCAmJiBsZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKS5sZW5ndGggPiAwKSkgcmV0dXJuIHRydWU7XG4gICAgcmV0dXJuIGxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuKS5sZW5ndGggPiAwO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSByb2xsaW5nIC0tLS0tLS0tLS1cbiAgZnVuY3Rpb24gcm9sbFZhbHVlKHJhbmQgPSBNYXRoLnJhbmRvbSkgeyBjb25zdCBhID0gTWF0aC5mbG9vcihyYW5kKCkgKiA0KSwgYiA9IE1hdGguZmxvb3IocmFuZCgpICogNCk7IHJldHVybiB7IGEsIGIsIHY6IChhICsgYikgPT09IDAgPyAxMiA6IGEgKyBiIH07IH1cbiAgZnVuY3Rpb24gY2FuUm9sbChnKSB7IHJldHVybiAhZy5vdmVyICYmIChnLnBoYXNlID09PSAncm9sbCcgfHwgKGcucGhhc2UgPT09ICdtb3ZlJyAmJiBnLmJvbnVzID4gMCAmJiBnLnJvdW5kLmxlbmd0aCA9PT0gMCkpOyB9XG4gIGZ1bmN0aW9uIGFwcGx5Um9sbChnLCByKSB7XG4gICAgaWYgKCFjYW5Sb2xsKGcpICYmIGcucGhhc2UgIT09ICdyb2xsaW5nJykgdGhyb3cgbmV3IEVycm9yKCdjYW5ub3Qgcm9sbCBub3cnKTtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBjb25zdCBldiA9IFtdO1xuICAgIGlmIChnLnBoYXNlICE9PSAncm9sbGluZycpIHtcbiAgICAgIGlmIChnLnBoYXNlID09PSAnbW92ZScpIHsgZy5ib251cy0tOyBnLmlzQm9udXNSb3VuZCA9IHRydWU7IH0gZWxzZSBnLmlzQm9udXNSb3VuZCA9IGZhbHNlO1xuICAgICAgZy5oaXN0b3J5ID0gW107IGcucmVkbyA9IFtdOyAgICAgICAgICAgICAgICAgICAgLy8gYSByb2xsIGlzIGEgY29tbWl0IHBvaW50XG4gICAgICBnLnBoYXNlID0gJ3JvbGxpbmcnOyBnLnJvdW5kID0gW107XG4gICAgfVxuICAgIGcucm91bmQucHVzaChyLnYpOyBnLmxhc3RSb2xsID0gcjtcbiAgICBpZiAoRVhUUkFfUk9MTC5oYXMoci52KSkgeyBnLm1zZyA9IGAke3Iudn0gXHUyMDE0IHJvbGwgYWdhaW5gOyByZXR1cm4gZXY7IH1cbiAgICBjb25zdCByb3VuZCA9IGcucm91bmQ7IGcucm91bmQgPSBbXTtcbiAgICBpZiAoIXAub3BlbmVkKSB7XG4gICAgICBpZiAocm91bmQuaW5jbHVkZXMoMSkpIHsgcC5vcGVuZWQgPSB0cnVlOyBldi5wdXNoKCdvcGVuZWQnKTsgfVxuICAgICAgZWxzZSB7IGcubXNnID0gYE5vIGRoYXlhbSB0aGlzIHJvdW5kICgke3JvdW5kLmpvaW4oJywgJyl9KSBcdTIwMTQgdGhyb3dzIHdhc3RlZGA7IGV2LnB1c2goJ3dhc3RlZCcpOyByZXR1cm4gZmluaXNoUm91bmRDaGVjayhnLCBldik7IH1cbiAgICB9XG4gICAgcm91bmQuZm9yRWFjaCh2ID0+IGcudGFsbHlbdl0rKyk7XG4gICAgcmV0dXJuIGZpbmlzaFJvdW5kQ2hlY2soZywgZXYpO1xuICB9XG4gIGZ1bmN0aW9uIGZpbmlzaFJvdW5kQ2hlY2soZywgZXYpIHtcbiAgICBnLnBoYXNlID0gJ21vdmUnO1xuICAgIGlmICh0YWxseVRvdGFsKGcudGFsbHkpID09PSAwICYmIGcuYm9udXMgPT09IDApIHsgZy5waGFzZSA9ICdkb25lJzsgaWYgKCFldi5pbmNsdWRlcygnd2FzdGVkJykpIGcubXNnID0gJ1R1cm4gb3ZlciBcdTIwMTQgdGFwIE5leHQnOyByZXR1cm4gZXY7IH1cbiAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA9PT0gMCkgeyBnLm1zZyA9IGBSb2xsIHlvdXIgZXh0cmEgY2hhbmNlICgke2cuYm9udXN9IGxlZnQpYDsgcmV0dXJuIGV2OyB9XG4gICAgaWYgKGZlYXNpYmxlKGcpKSB7IGcubXNnID0gYCR7Y3VyKGcpLm5hbWV9OiBwaWNrIGEgbnVtYmVyLCB0aGVuIGEgY29pbmA7IHJldHVybiBldjsgfVxuICAgIGlmIChnLmlzQm9udXNSb3VuZCAmJiBnLnN0cmlrZXMubGVuZ3RoKSB7XG4gICAgICB3aGlsZSAoZy5zdHJpa2VzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBzID0gZy5zdHJpa2VzLnBvcCgpOyByZXN0b3JlKGcsIHMuc25hcCk7IGcuZm9yYmlkZGVuLnB1c2gocy5rZXkpO1xuICAgICAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA9PT0gMCB8fCBmZWFzaWJsZShnKSkgYnJlYWs7XG4gICAgICB9XG4gICAgICBnLmhpc3RvcnkgPSBbXTsgZy5yZWRvID0gW107IGV2LnB1c2goJ3N0cmlrZVJldmVydGVkJyk7XG4gICAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA+IDAgJiYgZmVhc2libGUoZykpIHsgZy5waGFzZSA9ICdtb3ZlJzsgZy5tc2cgPSAnVmV0dHVkaGFsIHVuZG9uZTogYWZ0ZXIgdGhlIGV4dHJhIHRocm93LCBub3QgYWxsIHlvdXIgdGhyb3dzIGNvdWxkIGJlIHVzZWQuIENob29zZSBhbm90aGVyIG1vdmUuJzsgcmV0dXJuIGV2OyB9XG4gICAgfVxuICAgIGcudGFsbHkgPSBlbXB0eVRhbGx5KCk7IGcuYm9udXMgPSAwOyBnLnBoYXNlID0gJ2RvbmUnO1xuICAgIGcubXNnID0gJ05vIGxlZ2FsIG1vdmUgXHUyMDE0IHRoZXNlIHRocm93cyBjYW5ub3QgYWxsIGJlIHVzZWQsIHNvIHRoZXkgYXJlIGNhbmNlbGxlZC4gVGFwIE5leHQuJztcbiAgICBldi5wdXNoKCdjYW5jZWxsZWQnKTsgcmV0dXJuIGV2O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBtb3ZpbmcgLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBsYW5kaW5nKGcsIHAsIGJlZm9yZSwgdG8sIGlzSm9kdSwga2V5LCBldikge1xuICAgIGNvbnN0IHZpY3RpbXMgPSBzdHJpa2VWaWN0aW1zKGcsIHAsIHRvLCBpc0pvZHUpO1xuICAgIGlmICh2aWN0aW1zLmxlbmd0aCkge1xuICAgICAgY29uc3QgciA9IGFwcGx5U3RyaWtlKGcsIHZpY3RpbXMpOyBldi5zdHJ1Y2sgPSByLnN0cnVjazsgZXYuc3RyaWtlUGxheWVycyA9IHIucGxheWVycztcbiAgICAgIHAuc3RydWNrID0gdHJ1ZTsgZy5ib251cyArPSByLnBsYXllcnM7ICAgICAgICAgICAgLy8gb25lIGV4dHJhIHJvbGwgcGVyIG9wcG9uZW50IHN0cnVjayBvbiB0aGlzIHNxdWFyZVxuICAgICAgZy5zdHJpa2VzLnB1c2goeyBzbmFwOiBiZWZvcmUsIGtleSB9KTtcbiAgICB9XG4gIH1cbiAgZnVuY3Rpb24gZG9Nb3ZlKGcsIGZyb20sIHQpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFnLnRhbGx5W3RdKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBtID0gbGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuZmluZCh4ID0+IHguZnJvbSA9PT0gZnJvbSk7IGlmICghbSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgYmVmb3JlID0gc25hcChnKTsgZy5oaXN0b3J5LnB1c2goYmVmb3JlKTsgZy5yZWRvID0gW107XG4gICAgY29uc3QgY2kgPSBwLmNvaW5zLmZpbmRJbmRleCgoYywgaSkgPT4gYyA9PT0gZnJvbSAmJiBpc1NpbmdsZShwLCBpKSk7XG4gICAgcC5jb2luc1tjaV0gPSBtLnRvOyBnLnRhbGx5W3RdLS07XG4gICAgY29uc3QgZXYgPSB7IHR5cGU6ICdtb3ZlJywgc2VhdDogcC5zZWF0LCBmcm9tLCB0bzogbS50bywgdCwgc3RydWNrOiBbXSwgam9kdTogZmFsc2UgfTtcbiAgICBsYW5kaW5nKGcsIHAsIGJlZm9yZSwgbS50bywgZmFsc2UsIGAke2Zyb219OiR7dH1gLCBldik7XG4gICAgaWYgKG0udG8gPT09IERPTkUpIGV2LmZpbmlzaGVkID0gdHJ1ZTtcbiAgICBhZnRlckFjdGlvbihnLCBldik7IHJldHVybiBldjtcbiAgfVxuICBmdW5jdGlvbiBkb0pvZHUoZywgZnJvbSwgY29tYm8pIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBrZXkgPSBjb21ib0tleShjb21ibyk7XG4gICAgY29uc3QgbSA9IGxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuLCBmcm9tKS5maW5kKHggPT4gY29tYm9LZXkoeC5jb21ibykgPT09IGtleSk7IGlmICghbSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgYmVmb3JlID0gc25hcChnKTsgZy5oaXN0b3J5LnB1c2goYmVmb3JlKTsgZy5yZWRvID0gW107XG4gICAgbGV0IGEsIGI7XG4gICAgaWYgKG0uZm9ybSkgeyBjb25zdCBzID0gc2luZ2xlc0F0KHAsIGZyb20pOyBbYSwgYl0gPSBzOyBwLnBhaXJbYV0gPSBiOyBwLnBhaXJbYl0gPSBhOyB9XG4gICAgZWxzZSB7IFthLCBiXSA9IGpvZHVzQXQocCwgZnJvbSlbMF07IH1cbiAgICBwLmNvaW5zW2FdID0gcC5jb2luc1tiXSA9IG0udG87IGNvbWJvLmZvckVhY2godiA9PiBnLnRhbGx5W3ZdLS0pO1xuICAgIGNvbnN0IGV2ID0geyB0eXBlOiAnbW92ZScsIHNlYXQ6IHAuc2VhdCwgZnJvbSwgdG86IG0udG8sIGNvbWJvLCBzdHJ1Y2s6IFtdLCBqb2R1OiB0cnVlLCBmb3JtZWQ6IG0uZm9ybSB9O1xuICAgIGxhbmRpbmcoZywgcCwgYmVmb3JlLCBtLnRvLCB0cnVlLCBgSiR7ZnJvbX06JHtrZXl9YCwgZXYpO1xuICAgIGlmIChtLnRvID09PSBET05FKSBldi5maW5pc2hlZCA9IHRydWU7XG4gICAgYWZ0ZXJBY3Rpb24oZywgZXYpOyByZXR1cm4gZXY7XG4gIH1cbiAgZnVuY3Rpb24gZG9BbGw2KGcpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFjYW5BbGw2KHAsIGcudGFsbHkpKSByZXR1cm4gbnVsbDtcbiAgICBnLmhpc3RvcnkucHVzaChzbmFwKGcpKTsgZy5yZWRvID0gW107XG4gICAgcC5jb2lucyA9IFswLDAsMCwwLDAsMF07IHAucGFpciA9IFstMSwtMSwtMSwtMSwtMSwtMV07IGcudGFsbHlbMV0tLTsgZy50YWxseVs1XS0tO1xuICAgIGNvbnN0IGV2ID0geyB0eXBlOiAnYWxsNicsIHNlYXQ6IHAuc2VhdCB9OyBhZnRlckFjdGlvbihnLCBldik7IHJldHVybiBldjtcbiAgfVxuICBmdW5jdGlvbiBhZnRlckFjdGlvbihnLCBldikge1xuICAgIGNvbnN0IHAgPSBjdXIoZyk7XG4gICAgaWYgKHAuY29pbnMuZXZlcnkoYyA9PiBjID09PSBET05FKSkge1xuICAgICAgcC5yYW5rID0gZy5yYW5rcy5sZW5ndGggKyAxOyBnLnJhbmtzLnB1c2gocC5zZWF0KTsgZy50YWxseSA9IGVtcHR5VGFsbHkoKTsgZy5ib251cyA9IDA7IGcucGhhc2UgPSAnZG9uZSc7IGV2LndvbiA9IHRydWU7XG4gICAgICBjb25zdCBsZWZ0ID0gZy5wbGF5ZXJzLmZpbHRlcihxID0+IHEucmFuayA9PT0gbnVsbCk7XG4gICAgICBpZiAobGVmdC5sZW5ndGggPD0gMSkgeyBsZWZ0LmZvckVhY2gocSA9PiB7IHEucmFuayA9IGcucmFua3MubGVuZ3RoICsgMTsgZy5yYW5rcy5wdXNoKHEuc2VhdCk7IH0pOyBnLm92ZXIgPSB0cnVlOyBnLm1zZyA9IGAke3AubmFtZX0gZmluaXNoZXMhIEdhbWUgb3Zlci5gOyB9XG4gICAgICBlbHNlIGcubXNnID0gYCR7cC5uYW1lfSBmaW5pc2hlcyBpbiBwb3NpdGlvbiAke3AucmFua30hIFRhcCBOZXh0LmA7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGxlZnQgPSB0YWxseVRvdGFsKGcudGFsbHkpO1xuICAgIGlmIChsZWZ0ID09PSAwICYmIGcuYm9udXMgPT09IDApIHsgZy5waGFzZSA9ICdkb25lJzsgZy5tc2cgPSAnQWxsIHRocm93cyB1c2VkIFx1MjAxNCB0YXAgTmV4dCc7IH1cbiAgICBlbHNlIGlmIChsZWZ0ID09PSAwKSBnLm1zZyA9IGBcdTBCQjVcdTBCQzZcdTBCOUZcdTBCQ0RcdTBCOUZcdTBCQzEhIFRocm93IHlvdXIgZXh0cmEgdHVybiAoJHtnLmJvbnVzfSlgO1xuICAgIGVsc2UgaWYgKCFhbnlNb3ZlTm93KGcpKSBnLm1zZyA9IGcuYm9udXMgPiAwID8gYFJvbGwgeW91ciBleHRyYSBjaGFuY2UgZmlyc3QgKCR7Zy5ib251c30pYCA6ICdUaGlzIG9yZGVyIGxlYXZlcyBhIHRocm93IHVudXNhYmxlIFx1MjAxNCB0YXAgVW5kbyBhbmQgdHJ5IGFub3RoZXIgb3JkZXInO1xuICAgIGVsc2UgZy5tc2cgPSBnLmJvbnVzID4gMCA/IGBcdTBCQjVcdTBCQzZcdTBCOUZcdTBCQ0RcdTBCOUZcdTBCQzEhICR7Zy5ib251c30gZXh0cmEgdGhyb3cke2cuYm9udXMgPiAxID8gJ3MnIDogJyd9IHdhaXRpbmcgXHUyMDE0IHVzZSB5b3VyIHRocm93cyBvciByb2xsYCA6ICdQaWNrIGEgbnVtYmVyLCB0aGVuIGEgY29pbic7XG4gIH1cbiAgZnVuY3Rpb24gdW5kbyhnKSB7IGlmICghZy5oaXN0b3J5Lmxlbmd0aCkgcmV0dXJuIGZhbHNlOyBnLnJlZG8ucHVzaChzbmFwKGcpKTsgcmVzdG9yZShnLCBnLmhpc3RvcnkucG9wKCkpOyByZXR1cm4gdHJ1ZTsgfVxuICBmdW5jdGlvbiByZWRvKGcpIHsgaWYgKCFnLnJlZG8ubGVuZ3RoKSByZXR1cm4gZmFsc2U7IGcuaGlzdG9yeS5wdXNoKHNuYXAoZykpOyByZXN0b3JlKGcsIGcucmVkby5wb3AoKSk7IHJldHVybiB0cnVlOyB9XG4gIGZ1bmN0aW9uIGNhbk5leHQoZykgeyByZXR1cm4gIWcub3ZlciAmJiBnLnBoYXNlID09PSAnZG9uZScgJiYgZy5yb3VuZC5sZW5ndGggPT09IDA7IH1cbiAgZnVuY3Rpb24gbmV4dChnKSB7XG4gICAgaWYgKCFjYW5OZXh0KGcpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbiA9IGcucGxheWVycy5sZW5ndGg7IGxldCBpID0gZy50dXJuO1xuICAgIGRvIHsgaSA9IChpICsgMSkgJSBuOyB9IHdoaWxlIChnLnBsYXllcnNbaV0ucmFuayAhPT0gbnVsbCk7XG4gICAgZy50dXJuID0gaTsgZy5waGFzZSA9ICdyb2xsJzsgZy50YWxseSA9IGVtcHR5VGFsbHkoKTsgZy5ib251cyA9IDA7IGcucm91bmQgPSBbXTtcbiAgICBnLmZvcmJpZGRlbiA9IFtdOyBnLnN0cmlrZXMgPSBbXTsgZy5oaXN0b3J5ID0gW107IGcucmVkbyA9IFtdO1xuICAgIGcubXNnID0gYCR7Y3VyKGcpLm5hbWV9OiByb2xsIHRoZSBkaGF5YWthdHRhaWA7IHJldHVybiB0cnVlO1xuICB9XG4gIGZ1bmN0aW9uIG1pZ3JhdGUoZykgeyBnLnBsYXllcnMuZm9yRWFjaChwID0+IHsgaWYgKCFwLnBhaXIpIHAucGFpciA9IFstMSwtMSwtMSwtMSwtMSwtMV07IH0pOyByZXR1cm4gZzsgfVxuXG4gIHJldHVybiB7IENPTE9SUywgQUxMX0NPTE9SUywgVEhST1dTLCBCQVNFLCBMQVNUX0xPT1AsIFBPSU5UOSwgRE9ORSwgSE9NRV9DT0xfRU5ELCBDRUxMLCBTQUZFLCBQMCwgcm90Q2VsbCwgY2VsbEtleSwgaXNTYWZlU3RlcCxcbiAgICBuZXdHYW1lLCBjdXIsIGxlZ2FsTW92ZXNGb3IsIGxlZ2FsSm9kdU1vdmVzLCBqb2R1U291cmNlcywgZXZlbkNvbWJvcywgY29tYm9LZXksIGNhbkFsbDYsIGZlYXNpYmxlLCBhbnlNb3ZlTm93LFxuICAgIHJvbGxWYWx1ZSwgY2FuUm9sbCwgYXBwbHlSb2xsLCBkb01vdmUsIGRvSm9kdSwgZG9BbGw2LCB1bmRvLCByZWRvLCBjYW5OZXh0LCBuZXh0LCB0YWxseVRvdGFsLCBpc1NpbmdsZSwgc2luZ2xlc0F0LCBqb2R1c0F0LCBqb2R1c09mLFxuICAgIHN0cmlrZVZpY3RpbXMsIGNsb25lLCBtaWdyYXRlIH07XG59KSgpO1xuaWYgKHR5cGVvZiBtb2R1bGUgIT09ICd1bmRlZmluZWQnKSBtb2R1bGUuZXhwb3J0cyA9IEVuZ2luZTtcbiIsICIvKiBDb3BpZWQgdW5jaGFuZ2VkIGZyb20gdGhlIDJEIERoYXlhbSBnYW1lIChnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0sIHNyYy9haS5qcyk6IGNvbXB1dGVyIHBsYXllciArIHJhbmRvbSBib2FyZC4gKi9cbi8qID09PT09IERoYXlhbSBjb21wdXRlciBwbGF5ZXIgKyByYW5kb20gYm9hcmQgKHB1cmUsIHVzZXMgRW5naW5lKSA9PT09PSAqL1xuY29uc3QgQUkgPSAoKEUpID0+IHtcbiAgY29uc3Qgb25Mb29wID0gcyA9PiBzID49IDAgJiYgcyA8PSBFLkxBU1RfTE9PUDtcbiAgY29uc3QgcHJvZ3Jlc3MgPSBzID0+IChzID09PSBFLkJBU0UgPyAtMSA6IHMpO1xuXG4gIC8vIC0tLS0tLS0tLS0gcmFuZG9tIGJvYXJkOiByZWFsLWxvb2tpbmcgcG9zaXRpb24sIG5vYm9keSBoYXMgZG9uZSBhIFZldHR1ZGhhbCB5ZXQgLS0tLS0tLS0tLVxuICBmdW5jdGlvbiByYW5kb21HYW1lKHNlYXRzLCByYW5kID0gTWF0aC5yYW5kb20pIHtcbiAgICBjb25zdCBnID0gRS5uZXdHYW1lKHNlYXRzKTtcbiAgICBjb25zdCB0YWtlbiA9IG5ldyBNYXAoKTsgICAgICAgICAgICAgICAgICAgICAgICAgLy8gY2VsbEtleSAtPiBzZWF0IChwbGFpbiBzcXVhcmVzIG9ubHkpXG4gICAgZy5wbGF5ZXJzLmZvckVhY2gocCA9PiB7XG4gICAgICBwLnN0cnVjayA9IGZhbHNlO1xuICAgICAgcC5vcGVuZWQgPSByYW5kKCkgPCAwLjk7XG4gICAgICBpZiAoIXAub3BlbmVkKSByZXR1cm47XG4gICAgICBjb25zdCBvdXQgPSAxICsgTWF0aC5mbG9vcihyYW5kKCkgKiA2KTsgICAgICAgLy8gMS4uNiBjb2lucyBvbiB0aGUgYm9hcmRcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3V0OyBpKyspIHtcbiAgICAgICAgZm9yIChsZXQgdHJpZXMgPSAwOyB0cmllcyA8IDYwOyB0cmllcysrKSB7XG4gICAgICAgICAgLy8gc3ByZWFkIGFsb25nIHRoZSByb3V0ZSwgYSBmZXcgZmFyIGFsb25nIGFzIFBhemhhIGthYWlcbiAgICAgICAgICBjb25zdCBzID0gTWF0aC5taW4oRS5MQVNUX0xPT1AsIE1hdGguZmxvb3IoTWF0aC5wb3cocmFuZCgpLCAwLjg1KSAqIChFLkxBU1RfTE9PUCArIDEpKSk7XG4gICAgICAgICAgY29uc3Qga2V5ID0gRS5jZWxsS2V5KHAuc2VhdCwgcyksIHNhZmUgPSBFLmlzU2FmZVN0ZXAocC5zZWF0LCBzKTtcbiAgICAgICAgICBpZiAoIXNhZmUgJiYgdGFrZW4uaGFzKGtleSkgJiYgdGFrZW4uZ2V0KGtleSkgIT09IHAuc2VhdCkgY29udGludWU7ICAgLy8gbmV2ZXIgdHdvIHBsYXllcnMgb24gYSBwbGFpbiBzcXVhcmVcbiAgICAgICAgICBpZiAoIXNhZmUpIHRha2VuLnNldChrZXksIHAuc2VhdCk7XG4gICAgICAgICAgcC5jb2luc1tpXSA9IHM7IGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgZy5tc2cgPSBgJHtnLnBsYXllcnNbMF0ubmFtZX06IHJvbGwgdGhlIGRoYXlha2F0dGFpYDtcbiAgICByZXR1cm4gZztcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gc2NvcmluZyBoZWxwZXJzIC0tLS0tLS0tLS1cbiAgLy8gaG93IG1hbnkgb3Bwb25lbnQgY29pbnMgY291bGQgcmVhY2ggdGhpcyBzcXVhcmUgd2l0aCBvbmUgdGhyb3cgKDFcdTIwMTM2IG9yIDEyKVxuICBmdW5jdGlvbiBkYW5nZXIoZywgc2VhdCwgc3RlcCkge1xuICAgIGlmICghb25Mb29wKHN0ZXApIHx8IEUuaXNTYWZlU3RlcChzZWF0LCBzdGVwKSkgcmV0dXJuIDA7XG4gICAgY29uc3Qga2V5ID0gRS5jZWxsS2V5KHNlYXQsIHN0ZXApOyBsZXQgbiA9IDA7XG4gICAgZy5wbGF5ZXJzLmZvckVhY2gocSA9PiB7IGlmIChxLnNlYXQgPT09IHNlYXQgfHwgcS5yYW5rICE9PSBudWxsKSByZXR1cm47XG4gICAgICBxLmNvaW5zLmZvckVhY2goYyA9PiB7XG4gICAgICAgIGlmICghb25Mb29wKGMpKSByZXR1cm47XG4gICAgICAgIGZvciAoY29uc3QgZCBvZiBbMSwgMiwgMywgNCwgNSwgNiwgMTJdKSB7IGNvbnN0IHQgPSBjICsgZDsgaWYgKHQgPD0gRS5MQVNUX0xPT1AgJiYgRS5jZWxsS2V5KHEuc2VhdCwgdCkgPT09IGtleSkgeyBuKys7IGJyZWFrOyB9IH1cbiAgICAgIH0pOyB9KTtcbiAgICByZXR1cm4gbjtcbiAgfVxuICBmdW5jdGlvbiBjYW5kaWRhdGVzKGcpIHtcbiAgICBjb25zdCBwID0gRS5jdXIoZyksIG91dCA9IFtdO1xuICAgIGlmIChFLmNhbkFsbDYocCwgZy50YWxseSkpIG91dC5wdXNoKHsgazogJ2FsbDYnIH0pO1xuICAgIEUuVEhST1dTLmZvckVhY2godCA9PiB7IGlmIChnLnRhbGx5W3RdKSBFLmxlZ2FsTW92ZXNGb3IocCwgdCwgZy5mb3JiaWRkZW4pLmZvckVhY2gobSA9PiBvdXQucHVzaCh7IGs6ICdtb3ZlJywgZnJvbTogbS5mcm9tLCB0LCB0bzogbS50byB9KSk7IH0pO1xuICAgIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4pLmZvckVhY2gobSA9PiBvdXQucHVzaCh7IGs6ICdqb2R1JywgZnJvbTogbS5mcm9tLCBjb21ibzogbS5jb21ibywgdG86IG0udG8sIGZvcm06IG0uZm9ybSB9KSk7XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuICBmdW5jdGlvbiBhcHBseShnLCBjKSB7XG4gICAgaWYgKGMuayA9PT0gJ2FsbDYnKSByZXR1cm4gRS5kb0FsbDYoZyk7XG4gICAgaWYgKGMuayA9PT0gJ21vdmUnKSByZXR1cm4gRS5kb01vdmUoZywgYy5mcm9tLCBjLnQpO1xuICAgIHJldHVybiBFLmRvSm9kdShnLCBjLmZyb20sIGMuY29tYm8pO1xuICB9XG4gIGZ1bmN0aW9uIHNjb3JlKGcsIGMsIGFmdGVyLCBldikge1xuICAgIGNvbnN0IHAgPSBFLmN1cihnKTsgbGV0IHMgPSBNYXRoLnJhbmRvbSgpICogNjsgICAgICAgICAgICAgICAgICAgIC8vIGEgbGl0dGxlIGh1bWFuIHVucHJlZGljdGFiaWxpdHlcbiAgICBpZiAoIWV2KSByZXR1cm4gLTFlOTtcbiAgICBpZiAoZXYuc3RydWNrICYmIGV2LnN0cnVjay5sZW5ndGgpIHMgKz0gMTIwICogKGV2LnN0cmlrZVBsYXllcnMgfHwgMSkgKyBldi5zdHJ1Y2sucmVkdWNlKChhLCB4KSA9PiBhICsgTWF0aC5tYXgoMCwgeC5mcm9tKSAqIDEuNSwgMCk7XG4gICAgaWYgKGV2LmZpbmlzaGVkKSBzICs9IDkwO1xuICAgIGlmIChjLmsgPT09ICdhbGw2JykgcmV0dXJuIHMgKyA3MDtcbiAgICBpZiAoYy5mcm9tID09PSBFLkJBU0UpIHMgKz0gMzU7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIFRob3lhcmRodVxuICAgIGlmIChjLmsgPT09ICdqb2R1JykgcyArPSBjLmZvcm0gPyAtNCA6IDY7XG4gICAgY29uc3QgZnJvbSA9IGMuZnJvbSwgdG8gPSBjLnRvO1xuICAgIHMgKz0gKHByb2dyZXNzKHRvKSAtIHByb2dyZXNzKGZyb20pKSAqIDAuODtcbiAgICBjb25zdCBkRnJvbSA9IGZyb20gPT09IEUuQkFTRSA/IDAgOiBkYW5nZXIoZywgcC5zZWF0LCBmcm9tKSwgZFRvID0gZGFuZ2VyKGFmdGVyLCBwLnNlYXQsIHRvKTtcbiAgICBjb25zdCB3b3J0aCA9IDEwICsgTWF0aC5tYXgoMCwgdG8pICogMS4yOyAgICAgICAgICAgICAgICAgICAgICAgICAvLyBhIFBhemhhIGthYWkgaXMgd29ydGggbW9yZVxuICAgIHMgKz0gZEZyb20gKiB3b3J0aCAqIDAuOSAtIGRUbyAqIHdvcnRoO1xuICAgIGlmICh0byA+IEUuTEFTVF9MT09QICYmIHRvIDwgRS5ET05FKSBzICs9IDIwOyAgICAgICAgICAgICAgICAgICAgICAvLyBjbGltYmVkIHRoZSBNYWxhaTogc2FmZVxuICAgIGVsc2UgaWYgKG9uTG9vcCh0bykgJiYgRS5pc1NhZmVTdGVwKHAuc2VhdCwgdG8pKSBzICs9IDEyO1xuICAgIHJldHVybiBzO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBjaG9vc2UgdGhlIG5leHQgYWN0aW9uIGZvciB0aGUgY3VycmVudCAoY29tcHV0ZXIpIHBsYXllciAtLS0tLS0tLS0tXG4gIGZ1bmN0aW9uIGRlY2lkZShnKSB7XG4gICAgaWYgKGcub3ZlcikgcmV0dXJuIG51bGw7XG4gICAgaWYgKGcucGhhc2UgPT09ICdyb2xsJyB8fCBnLnBoYXNlID09PSAncm9sbGluZycpIHJldHVybiB7IGs6ICdyb2xsJyB9O1xuICAgIGlmIChnLnBoYXNlID09PSAnZG9uZScpIHJldHVybiB7IGs6ICduZXh0JyB9O1xuICAgIGlmIChnLnBoYXNlICE9PSAnbW92ZScpIHJldHVybiBudWxsO1xuICAgIGlmIChFLnRhbGx5VG90YWwoZy50YWxseSkgPT09IDApIHJldHVybiBnLmJvbnVzID4gMCA/IHsgazogJ3JvbGwnIH0gOiB7IGs6ICduZXh0JyB9O1xuICAgIGxldCBiZXN0ID0gbnVsbCwgYmVzdFMgPSAtSW5maW5pdHksIGZhbGxiYWNrID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2FuZGlkYXRlcyhnKSkge1xuICAgICAgY29uc3QgdCA9IEUuY2xvbmUoZyk7IGNvbnN0IGV2ID0gYXBwbHkodCwgYyk7IGlmICghZXYpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgb2sgPSBFLnRhbGx5VG90YWwodC50YWxseSkgPT09IDAgfHwgdC5waGFzZSA9PT0gJ2RvbmUnIHx8IEUuZmVhc2libGUodCk7XG4gICAgICBjb25zdCBzYyA9IHNjb3JlKGcsIGMsIHQsIGV2KTtcbiAgICAgIGlmICghZmFsbGJhY2spIGZhbGxiYWNrID0gYztcbiAgICAgIGlmIChvayAmJiBzYyA+IGJlc3RTKSB7IGJlc3RTID0gc2M7IGJlc3QgPSBjOyB9XG4gICAgfVxuICAgIGlmIChiZXN0KSByZXR1cm4gYmVzdDtcbiAgICBpZiAoZy5ib251cyA+IDApIHJldHVybiB7IGs6ICdyb2xsJyB9O1xuICAgIGlmIChnLmhpc3RvcnkubGVuZ3RoKSByZXR1cm4geyBrOiAndW5kbycgfTtcbiAgICByZXR1cm4gZmFsbGJhY2s7XG4gIH1cbiAgcmV0dXJuIHsgcmFuZG9tR2FtZSwgZGVjaWRlLCBkYW5nZXIgfTtcbn0pKHR5cGVvZiBFbmdpbmUgIT09ICd1bmRlZmluZWQnID8gRW5naW5lIDogcmVxdWlyZSgnLi9lbmdpbmUuanMnKSk7XG5pZiAodHlwZW9mIG1vZHVsZSAhPT0gJ3VuZGVmaW5lZCcpIG1vZHVsZS5leHBvcnRzID0gQUk7XG4iLCAiLypcbiAqIERoYXlhbSAzRCBjb250cm9sbGVyLlxuICogVGhlIHJ1bGVzIGFyZSB0aGUgMkQgZ2FtZSdzIGVuZ2luZSAoc3JjL2RoYXlhbTJkL2VuZ2luZS5qcyksIHNvIGV2ZXJ5IHJ1bGUgcGxheXMgZXhhY3RseSBhcyBpbiAyRC5cbiAqIFRoZSBnYW1lIGZsb3cgKHRhcCBhIG51bWJlciB0aGVuIGEgcGF3biwgV2hpY2ggY29pbj8sIEpvZHUgbW92ZSwgYXV0by1tb3ZlLCBtZW51LCBzYXZlL2xvYWQsXG4gKiByZWNvcmQvcmVwbGF5LCBiYWNrLWJ1dHRvbiBleGl0LCBmaW5pc2hpbmcgcGxhY2VzKSBmb2xsb3dzIHRoZSAyRCBnYW1lJ3MgaW5kZXguc3JjLmh0bWwuXG4gKiBUaGUgM0Qgc2NlbmUgb25seSBkcmF3cyB0aGUgZW5naW5lJ3MgZ2FtZS5cbiAqL1xuaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgR2FtZVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBFLFxuICBFbmdpbmVHYW1lLFxuICBFbmdpbmVQbGF5ZXIsXG4gIE5BTUVTLFxuICBUaHJvdyxcbiAgY2xlYW5HYW1lLFxuICBleHBsYWluLFxuICBleHBsYWluTm9uZSxcbiAgbW92YWJsZVN0ZXBzLFxuICBvd25Vbml0c0F0LFxuICBwYXJzZVBpZWNlSWQsXG4gIHRhcFRhcmdldHMsXG4gIHRvVmlldyxcbiAgdmFsaWRHYW1lLFxufSBmcm9tICcuL3J1bGVzJztcbmltcG9ydCB7IGRlY2lkZUFJLCByYW5kb21HYW1lIH0gZnJvbSAnLi9haSc7XG5pbXBvcnQgeyBEaGF5YW1TY2VuZTNEIH0gZnJvbSAnLi9zY2VuZTNkJztcbmltcG9ydCB7ICQsIGFzaywgQk9ULCBjb2luU3JjLCBlc2MsIGdlbURvdCwgSEVYMkQsIGhpZGUsIG1hdFNyYywgcmVuZGVySHVkLCByZW5kZXJSYW5rcywgc2hvdywgc2hvd24sIHRvYXN0IH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTZXR0aW5nLCBzYXZlU2V0dGluZyB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBNb3ZlRXZlbnQsIFJvbGwgfSBmcm9tICcuL2RoYXlhbTJkL2VuZ2luZS5qcyc7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gbG9jYWwgc3RvcmFnZSAoa2V5cyBrZXB0IGFwYXJ0IGZyb20gdGhlIDJEIGdhbWUsIHdoaWNoIG1heSBzaGFyZSB0aGUgc2l0ZSkgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgS0VZID0ge1xuICBzYXZlOiAnZGhheWFtM2Rfc2F2ZScsXG4gIGJvYXJkOiAnZGhheWFtM2RfYm9hcmQnLFxuICBzZXR1cDogJ2RoYXlhbTNkX3NldHVwJyxcbiAgYXV0bzogJ2RoYXlhbTNkX2F1dG8nLFxuICBmdWxsOiAnZGhheWFtM2RfZnVsbCcsXG4gIHJlYzogJ2RoYXlhbTNkX3JlYycsXG59O1xuZnVuY3Rpb24gbHNHZXQoazogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIGxvY2FsU3RvcmFnZS5nZXRJdGVtKGspO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuZnVuY3Rpb24gbHNTZXQoazogc3RyaW5nLCB2OiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHYgPT09IG51bGwpIGxvY2FsU3RvcmFnZS5yZW1vdmVJdGVtKGspO1xuICAgIGVsc2UgbG9jYWxTdG9yYWdlLnNldEl0ZW0oaywgdik7XG4gIH0gY2F0Y2gge1xuICAgIC8qIHN0b3JhZ2UgbWF5IGJlIGJsb2NrZWQgKi9cbiAgfVxufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIHN0YXRlIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG5jb25zdCBzY2VuZTNkID0gbmV3IERoYXlhbVNjZW5lM0QoY2FudmFzKTtcblxuaW50ZXJmYWNlIFJlY0V2ZW50IHtcbiAgazogJ3JvbGwnIHwgJ21vdmUnIHwgJ2pvZHUnIHwgJ2FsbDYnIHwgJ3VuZG8nIHwgJ3JlZG8nIHwgJ25leHQnO1xuICBhPzogbnVtYmVyO1xuICBiPzogbnVtYmVyO1xuICB2PzogbnVtYmVyO1xuICBmcm9tPzogbnVtYmVyO1xuICB0PzogVGhyb3c7XG4gIGNvbWJvPzogVGhyb3dbXTtcbn1cbmludGVyZmFjZSBSZWNvcmRpbmcge1xuICBzdGFydGVkQXQ6IHN0cmluZztcbiAgc3RhcnQ6IEVuZ2luZUdhbWU7XG4gIGV2ZW50czogUmVjRXZlbnRbXTtcbn1cblxubGV0IGc6IEVuZ2luZUdhbWUgfCBudWxsID0gbnVsbDtcbmNvbnN0IHVpID0ge1xuICBhdXRvOiBsc0dldChLRVkuYXV0bykgIT09ICcwJyxcbiAgc2VsVGhyb3c6IG51bGwgYXMgVGhyb3cgfCBudWxsLFxuICBzZWxGcm9tOiBudWxsIGFzIG51bWJlciB8IG51bGwsXG4gIHNlbEpvZHU6IGZhbHNlLFxuICByb2xsaW5nOiBmYWxzZSxcbiAgZng6IGZhbHNlLCAvLyBhIG1vdmUgaXMgYmVpbmcgc2hvd24gKHBhd24gc2xpZGluZywgc291bmRzLCB0b2FzdHMpXG4gIHJlcGxheTogZmFsc2UsXG4gIGFpQWN0aW5nOiBmYWxzZSxcbiAgbGFzdFJvbGw6IG51bGwgYXMgeyBhOiBudW1iZXI7IGI6IG51bWJlcjsgdjogbnVtYmVyIH0gfCBudWxsLFxuICByZWM6IG51bGwgYXMgUmVjb3JkaW5nIHwgbnVsbCxcbiAgd2FzQnVzeTogZmFsc2UsXG59O1xudHJ5IHtcbiAgdWkucmVjID0gSlNPTi5wYXJzZShsc0dldChLRVkucmVjKSB8fCAnbnVsbCcpO1xufSBjYXRjaCB7XG4gIHVpLnJlYyA9IG51bGw7XG59XG5sZXQgcGF1c2VkID0gZmFsc2U7XG5sZXQgYWlDb29sZG93biA9IDAuNjU7XG5sZXQgdHVybk51bWJlciA9IDE7XG5sZXQgbWF0Y2hLZXkgPSAnJztcbmxldCBmeFBlbmRpbmc6IHsgdDogbnVtYmVyOyBmbjogKCkgPT4gdm9pZCB9IHwgbnVsbCA9IG51bGw7XG5cbi8qKiBEaWNlIHJvbGxpbmcgb3IgYSBtb3ZlIHN0aWxsIGJlaW5nIHNob3duOiB0aGUgcGxheWVyIGhhcyB0byB3YWl0LiAqL1xuY29uc3QgYnVzeUhhcmQgPSAoKTogYm9vbGVhbiA9PiB1aS5yb2xsaW5nIHx8IHVpLmZ4IHx8IHNjZW5lM2QuaXNEaWNlQW5pbWF0aW5nKCk7XG4vKiogQWxzbyB3YWl0cyBmb3IgcGF3bnMgdG8gZmluaXNoIHNsaWRpbmcgKHVzZWQgdG8gcGFjZSB0aGUgY29tcHV0ZXIgYW5kIHJlcGxheXMpLiAqL1xuY29uc3QgYnVzeSA9ICgpOiBib29sZWFuID0+IGJ1c3lIYXJkKCkgfHwgc2NlbmUzZC5pc1Bhd25BbmltYXRpbmcoKTtcbmNvbnN0IGF1dG9UdXJuID0gKCk6IGJvb2xlYW4gPT4gISEoZyAmJiAhZy5vdmVyICYmIEUuY3VyKGcpLmF1dG8gJiYgIXVpLnJlcGxheSk7XG5jb25zdCBPVkVSTEFZUyA9IFtcbiAgJ3BpY2stb3ZlcmxheScsICdwYXduLW92ZXJsYXknLCAndGl0bGUtb3ZlcmxheScsICdtZW51LW92ZXJsYXknLCAncnVsZXMtb3ZlcmxheScsICdoaXN0LW92ZXJsYXknLFxuICAnam9kdS1vdmVybGF5JywgJ2Fzay1vdmVybGF5JywgJ2V4aXQtb3ZlcmxheScsICdieWUtb3ZlcmxheScsICd2aWN0b3J5LW92ZXJsYXknLCAnYm9hcmQtb3ZlcmxheScsICd6b29tLW92ZXJsYXknLFxuXTtcbmNvbnN0IG92ZXJsYXlPcGVuID0gKCk6IGJvb2xlYW4gPT4gT1ZFUkxBWVMuc29tZShzaG93bik7XG5jb25zdCBzY3JlZW4gPSAoKTogR2FtZVN0YXRlWydzY3JlZW4nXSA9PiAoc2hvd24oJ3RpdGxlLW92ZXJsYXknKSB8fCAhZyA/ICd0aXRsZScgOiBnLm92ZXIgPyAnZ2FtZW92ZXInIDogJ3BsYXlpbmcnKTtcblxuZnVuY3Rpb24gc2F2ZSgpOiB2b2lkIHtcbiAgaWYgKGcpIGxzU2V0KEtFWS5zYXZlLCBKU09OLnN0cmluZ2lmeShnKSk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gZHJhd2luZyAtLS0tLS0tLS0tLS0tLS0tXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGJvYXJkIGxvb2s6IGJvYXJkIGNob2ljZSBhbmQgbmFtZSByaWJib25zIChhcyBpbiB0aGUgMkQgZ2FtZSkgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgQk9BUkRTID0gW1xuICB7IGlkOiAncm95YWwnLCBuYW1lOiAnUm95YWwgSXZvcnkgKDNEKScsIHNyYzogJ2Fzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nJyB9LFxuICB7IGlkOiAnc2lsaycsIG5hbWU6ICdDbG90aCAtIFNhdGluIFNpbGsnLCBzcmM6ICdhc3NldHMvdGV4dHVyZXMvYm9hcmRzL2JvYXJkX3NpbGsud2VicCcgfSxcbiAgeyBpZDogJ2VtcGVyb3JzJywgbmFtZTogJ1dvb2RlbiAtIDQgRW1wZXJvcnMnLCBzcmM6ICdhc3NldHMvdGV4dHVyZXMvYm9hcmRzL2JvYXJkX2VtcGVyb3JzLndlYnAnIH0sXG5dO1xubGV0IGJvYXJkSWQgPSBsc0dldChLRVkuYm9hcmQpIHx8ICdyb3lhbCc7XG5pZiAoIUJPQVJEUy5zb21lKChiKSA9PiBiLmlkID09PSBib2FyZElkKSkgYm9hcmRJZCA9ICdyb3lhbCc7XG5jb25zdCBib2FyZFNyYyA9ICgpOiBzdHJpbmcgPT4gKEJPQVJEUy5maW5kKChiKSA9PiBiLmlkID09PSBib2FyZElkKSB8fCBCT0FSRFNbMF0pLnNyYztcbmZ1bmN0aW9uIGJvYXJkTGFiZWwoKTogdm9pZCB7XG4gIGNvbnN0IGIgPSBCT0FSRFMuZmluZCgoeCkgPT4geC5pZCA9PT0gYm9hcmRJZCkgfHwgQk9BUkRTWzBdO1xuICAkKCdtLWJvYXJkJykudGV4dENvbnRlbnQgPSAnXHVEODNDXHVERkE4IEJvYXJkOiAnICsgYi5uYW1lO1xufVxuZnVuY3Rpb24gcmliYm9uVGV4dChxOiBFbmdpbmVQbGF5ZXIpOiBzdHJpbmcge1xuICBpZiAoIWcpIHJldHVybiAnJztcbiAgY29uc3Qgb3JkZXIgPSBnLnBsYXllcnMuaW5kZXhPZihxKSArIDE7XG4gIGNvbnN0IG5tID0gKHEubmFtZSB8fCAnJykudHJpbSgpO1xuICBjb25zdCBpc0RlZiA9ICFubSB8fCBPYmplY3QudmFsdWVzKE5BTUVTKS5pbmNsdWRlcyhubSkgfHwgbm0gPT09ICdEaWFtb25kJyB8fCAvXlBsYXllciBcXGQkLy50ZXN0KG5tKTtcbiAgcmV0dXJuIGAke2lzRGVmID8gJ1BsYXllciAnICsgb3JkZXIgOiBubX0gXHUwMEI3ICR7TkFNRVNbcS5jb2xvcl0gfHwgcS5jb2xvcn1gO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoKGluc3RhbnQgPSBmYWxzZSk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgYiA9IGJ1c3lIYXJkKCk7XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgY29uc3QgaHVtYW4gPSAhcC5hdXRvICYmICF1aS5yZXBsYXkgJiYgIWcub3ZlcjtcbiAgY29uc3QgY2FuUm9sbE5vdyA9IChFLmNhblJvbGwoZykgfHwgZy5waGFzZSA9PT0gJ3JvbGxpbmcnKSAmJiAhYiAmJiBodW1hbjtcbiAgY29uc3QgdmlldyA9IHRvVmlldyhnLCBzY3JlZW4oKSwgY2FuUm9sbE5vdyk7XG4gIGNvbnN0IGtleSA9IGcucGxheWVycy5tYXAoKHEpID0+IGAke3Euc2VhdH0ke3EuY29sb3J9YCkuam9pbignLCcpO1xuICBpZiAoa2V5ICE9PSBtYXRjaEtleSkge1xuICAgIG1hdGNoS2V5ID0ga2V5O1xuICAgIHNjZW5lM2Quc3luY05ld01hdGNoKHZpZXcpO1xuICAgIGluc3RhbnQgPSB0cnVlO1xuICB9XG4gIGNvbnN0IHRhcmdldHMgPSBodW1hbiAmJiAhYiAmJiBnLnBoYXNlID09PSAnbW92ZScgPyB0YXBUYXJnZXRzKGcsIHVpKSA6IFtdO1xuICBzY2VuZTNkLnN5bmNCb2FyZFN0YXRlKHZpZXcsIHRhcmdldHMsIGluc3RhbnQpO1xuICBzY2VuZTNkLnNldEJvYXJkTG9vayhib2FyZFNyYygpLCBnLnBsYXllcnMubWFwKChxKSA9PiAoeyBzZWF0OiBxLnNlYXQsIGhleDogSEVYMkRbcS5jb2xvcl0gfHwgJyM4YTVhMmEnLCBjb2luU3JjOiBjb2luU3JjKHEuY29sb3IpLCB0ZXh0OiByaWJib25UZXh0KHEpIH0pKSk7XG4gIHNjZW5lM2Quc2V0VHJheU1hdChwLmNvbG9yLCBtYXRTcmMocC5jb2xvcikpO1xuICBzY2VuZTNkLnNldFJvbGxOdWRnZShjYW5Sb2xsTm93ICYmIHNjcmVlbigpID09PSAncGxheWluZycpO1xuICAkKCdidG4tem9vbScpLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNjZW5lM2QuaXNab29tZWQoKSk7XG4gIHJlbmRlckh1ZChnLCB1aSwgeyBidXN5OiBiLCByZXBsYXk6IHVpLnJlcGxheSwgcmVjb3JkaW5nOiAhIXVpLnJlYywgbGFzdFJvbGw6IHVpLmxhc3RSb2xsIH0sIG9uVGhyb3cpO1xuICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gcm9sbGluZyAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiByb2xsRGljZShyOiBSb2xsLCBkb25lOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXkoJ2RpY2Vfcm9sbCcsIDAuNzgpO1xuICBzY2VuZTNkLmFuaW1hdGVEaWNlUm9sbChcbiAgICB7IGRpZUE6IHIuYSBhcyAwIHwgMSB8IDIgfCAzLCBkaWVCOiByLmIgYXMgMCB8IDEgfCAyIHwgMywgdmFsdWU6IHIudiwgZXh0cmFUaHJvdzogWzEsIDUsIDYsIDEyXS5pbmNsdWRlcyhyLnYpIH0sXG4gICAgZG9uZVxuICApO1xufVxuXG5mdW5jdGlvbiBkb1JvbGwoKTogdm9pZCB7XG4gIGlmICghZyB8fCB1aS5yb2xsaW5nIHx8IGJ1c3lIYXJkKCkpIHJldHVybjtcbiAgaWYgKCEoRS5jYW5Sb2xsKGcpIHx8IGcucGhhc2UgPT09ICdyb2xsaW5nJykpIHJldHVybjtcbiAgdWkucm9sbGluZyA9IHRydWU7XG4gIHVpLnNlbFRocm93ID0gbnVsbDtcbiAgdWkuc2VsRnJvbSA9IG51bGw7XG4gIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgcmVmcmVzaCgpO1xuICBjb25zdCByID0gRS5yb2xsVmFsdWUoKTtcbiAgY29uc3QgZ0F0ID0gZztcbiAgcm9sbERpY2UociwgKCkgPT4ge1xuICAgIGlmIChnICE9PSBnQXQpIHJldHVybjsgLy8gYSBkaWZmZXJlbnQgZ2FtZSB3YXMgc3RhcnRlZCBvciBsb2FkZWQgbWVhbndoaWxlXG4gICAgYWZ0ZXJSb2xsKHIpO1xuICAgIHJlY0V2KHsgazogJ3JvbGwnLCBhOiByLmEsIGI6IHIuYiwgdjogci52IH0pO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gYWZ0ZXJSb2xsKHI6IFJvbGwpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IHAwID0gRS5jdXIoZykubmFtZTtcbiAgY29uc3QgZXYgPSBFLmFwcGx5Um9sbChnLCByKTtcbiAgdWkucm9sbGluZyA9IGZhbHNlO1xuICB1aS5sYXN0Um9sbCA9IHI7XG4gIGFpQ29vbGRvd24gPSAwLjU1O1xuICBpZiAoZXYuaW5jbHVkZXMoJ29wZW5lZCcpKSB0b2FzdChgXHUwQkE0XHUwQkJFXHUwQkFGXHUwQkFFXHUwQkNEISAke3AwfSBpcyBvcGVuIFx1MjAxNCBhbGwgdGhyb3dzIGluIHRoaXMgcm91bmQgY291bnRgKTtcbiAgaWYgKGV2LmluY2x1ZGVzKCdzdHJpa2VSZXZlcnRlZCcpKSB0b2FzdChnLm1zZywgNTAwMCk7XG4gIGVsc2UgaWYgKGV2LmluY2x1ZGVzKCdjYW5jZWxsZWQnKSkgdG9hc3QoZy5tc2csIDQyMDApO1xuICBlbHNlIGlmIChldi5pbmNsdWRlcygnd2FzdGVkJykpIHRvYXN0KGcubXNnLCAzMDAwKTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5cbmZ1bmN0aW9uIGh1bWFuUm9sbCgpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghZyB8fCBzaG93bigndGl0bGUtb3ZlcmxheScpKSByZXR1cm47XG4gIGlmIChhdXRvVHVybigpKSB7XG4gICAgdG9hc3QoJ0NvbXB1dGVyIGlzIHBsYXlpbmcgXHUyMDE0IHdhaXQgZm9yIHlvdXIgdHVybicsIDE1MDAsIHRydWUpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodWkucmVwbGF5KSByZXR1cm47XG4gIGRvUm9sbCgpO1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIG1vdmluZyAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBhZnRlck1vdmUoZXY6IE1vdmVFdmVudCk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3Qgc2VhdCA9IGV2LnNlYXQgYXMgMCB8IDEgfCAyIHwgMztcbiAgdWkuZnggPSB0cnVlO1xuICBhdWRpby5wbGF5KCdwYXduX21vdmUnLCAwLjcyKTtcbiAgcmVmcmVzaCgpO1xuICAvLyB0aGUgc291bmRzLCBzcGFya3MgYW5kIG1lc3NhZ2VzIGZvbGxvdyBvbmNlIHRoZSBwYXduIGhhcyBsYW5kZWQgKHRpbWVkIG9uIHRoZSBnYW1lIGNsb2NrKVxuICBmeFBlbmRpbmcgPSB7IHQ6IDAuMzgsIGZuOiAoKSA9PiB7XG4gICAgdWkuZnggPSBmYWxzZTtcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBjb25zdCB0byA9IGV2LnRvID8/IDA7XG4gICAgaWYgKGV2LnN0cnVjayAmJiBldi5zdHJ1Y2subGVuZ3RoKSB7XG4gICAgICBjb25zdCBuID0gZXYuc3RydWNrLmxlbmd0aDtcbiAgICAgIGNvbnN0IHBsID0gZXYuc3RyaWtlUGxheWVycyB8fCAxO1xuICAgICAgYXVkaW8ucGxheSgndmV0dHVkaGFsJywgMC44NSk7XG4gICAgICBzY2VuZTNkLnNwYXduQnVyc3RBdChzZWF0LCB0bywgMHhmZjQyNDIsIDI0KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzUpO1xuICAgICAgdG9hc3QoYFx1MEJCNVx1MEJDNlx1MEI5Rlx1MEJDRFx1MEI5Rlx1MEJDMSEgJHtufSBjb2luJHtuID4gMSA/ICdzJyA6ICcnfSBzZW50IGJhY2sgdG8gJHtuID4gMSA/ICd0aGVpcicgOiAnaXRzJ30gVmVlZHUgXHUyMDE0ICR7cGx9IGV4dHJhIHRocm93JHtwbCA+IDEgPyAncycgOiAnJ31gKTtcbiAgICB9XG4gICAgaWYgKGV2LmZpbmlzaGVkKSB7XG4gICAgICBhdWRpby5wbGF5KCdwYXpodXRoYWwnLCAwLjg1KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIEUuRE9ORSwgMHhmZmUwNjYsIDI4KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgICAgdG9hc3QoZXYuam9kdSA/ICdcdTBCQUFcdTBCQjRcdTBCQzFcdTBCQTRcdTBCQ0RcdTBCQTRcdTBCQkVcdTBCOUFcdTBCQ0RcdTBCOUFcdTBCQzEhIFBhemh1dGhhbCBcdTIwMTQgdGhlIEpvZHUgaXMgZG9uZScgOiAnXHUwQkFBXHUwQkI0XHUwQkMxXHUwQkE0XHUwQkNEXHUwQkE0XHUwQkJFXHUwQjlBXHUwQkNEXHUwQjlBXHUwQkMxISBQYXpodXRoYWwgXHUyMDE0IGEgY29pbiBpcyBkb25lJyk7XG4gICAgfSBlbHNlIGlmIChldi5mb3JtZWQpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2pvZHVfbWVyZ2UnLCAwLjc4KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIHRvLCAweGZmZDc2NiwgMTgpO1xuICAgICAgdG9hc3QoJ0pvZHUgZm9ybWVkIScpO1xuICAgIH0gZWxzZSBpZiAoZXYuam9kdSkge1xuICAgICAgYXVkaW8ucGxheSgnam9kdV9tZXJnZScsIDAuNSk7XG4gICAgfVxuICAgIGlmIChldi53b24pIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3ZpY3RvcnknLCAwLjkpO1xuICAgICAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgRS5ET05FLCAweGZmZGM2NiwgNDApO1xuICAgICAgaWYgKGcub3Zlcikgd2luZG93LnNldFRpbWVvdXQoc2hvd1dpbiwgOTAwKTtcbiAgICB9XG4gICAgYWlDb29sZG93biA9IDAuNTU7XG4gICAgcmVmcmVzaCgpO1xuICB9IH07XG59XG5cbmZ1bmN0aW9uIGNsZWFyU2VsKCk6IHZvaWQge1xuICB1aS5zZWxUaHJvdyA9IG51bGw7XG4gIHVpLnNlbEZyb20gPSBudWxsO1xuICB1aS5zZWxKb2R1ID0gZmFsc2U7XG59XG5cbmZ1bmN0aW9uIHRyeU1vdmUoZnJvbTogbnVtYmVyLCB0OiBUaHJvdyk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBpZiAoIUUubGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuc29tZSgobSkgPT4gbS5mcm9tID09PSBmcm9tKSkge1xuICAgIHRvYXN0KGV4cGxhaW4oZywgcCwgZnJvbSwgdCkpO1xuICAgIHJldHVybjtcbiAgfVxuICBjb25zdCBldiA9IEUuZG9Nb3ZlKGcsIGZyb20sIHQpO1xuICBjbGVhclNlbCgpO1xuICBpZiAoIWV2KSByZXR1cm47XG4gIHJlY0V2KHsgazogJ21vdmUnLCBmcm9tLCB0IH0pO1xuICBzYXZlKCk7XG4gIGFmdGVyTW92ZShldik7XG59XG5cbmZ1bmN0aW9uIGRvSm9kdU1vdmUoZnJvbTogbnVtYmVyLCBjb21ibzogVGhyb3dbXSk6IGJvb2xlYW4ge1xuICBpZiAoIWcpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgZXYgPSBFLmRvSm9kdShnLCBmcm9tLCBjb21ibyk7XG4gIGNsZWFyU2VsKCk7XG4gIGlmICghZXYpIHtcbiAgICByZWZyZXNoKCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIHJlY0V2KHsgazogJ2pvZHUnLCBmcm9tLCBjb21ibyB9KTtcbiAgc2F2ZSgpO1xuICBhZnRlck1vdmUoZXYpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gb25UaHJvdyh0OiBUaHJvdyk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFnIHx8IGcucGhhc2UgIT09ICdtb3ZlJyB8fCBidXN5SGFyZCgpIHx8IGF1dG9UdXJuKCkgfHwgdWkucmVwbGF5KSByZXR1cm47XG4gIGlmICghZy50YWxseVt0XSkgcmV0dXJuO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNCk7XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsKSB7XG4gICAgdHJ5TW92ZSh1aS5zZWxGcm9tLCB0KTtcbiAgICByZXR1cm47XG4gIH1cbiAgdWkuc2VsVGhyb3cgPSB1aS5zZWxUaHJvdyA9PT0gdCA/IG51bGwgOiB0O1xuICBpZiAodWkuc2VsVGhyb3cgJiYgbW92YWJsZVN0ZXBzKGcsIHVpLnNlbFRocm93KS5zaXplID09PSAwKSB0b2FzdChleHBsYWluTm9uZShnLCB0KSk7XG4gIGVsc2UgaWYgKHVpLnNlbFRocm93ICYmIHVpLmF1dG8gJiYgYXV0b01vdmUodCkpIHJldHVybjtcbiAgcmVmcmVzaCgpO1xufVxuXG4vLyBvbmx5IG9uZSBjb2luIChvciBvbmUgam9kdSBtb3ZlKSBjYW4gdXNlIHRoaXMgdGhyb3cgLT4gbW92ZSBpdCBzdHJhaWdodCBhd2F5XG5mdW5jdGlvbiBhdXRvTW92ZSh0OiBUaHJvdyk6IGJvb2xlYW4ge1xuICBpZiAoIWcpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBzaW5nbGVzID0gRS5sZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKTtcbiAgY29uc3Qgam9kdXMgPSBFLmxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuKS5maWx0ZXIoKG0pID0+IG0uY29tYm8uaW5jbHVkZXModCkpO1xuICBjb25zdCBhbGw2ID0gKHQgPT09IDEgfHwgdCA9PT0gNSkgJiYgRS5jYW5BbGw2KHAsIGcudGFsbHkpID8gMSA6IDA7XG4gIGlmIChzaW5nbGVzLmxlbmd0aCArIGpvZHVzLmxlbmd0aCArIGFsbDYgIT09IDEpIHJldHVybiBmYWxzZTtcbiAgY29uc3Qgbm90ZSA9IGBNb3ZlZCBhdXRvbWF0aWNhbGx5IFx1MjAxNCBvbmx5IG9uZSAke2pvZHVzLmxlbmd0aCA/ICdqb2R1IG1vdmUnIDogJ2NvaW4nfSBjb3VsZCB1c2UgdGhpcyAke3R9LiBUYXAgVW5kbyB0byBjaGFuZ2UgaXQuYDtcbiAgaWYgKHNpbmdsZXMubGVuZ3RoKSB0cnlNb3ZlKHNpbmdsZXNbMF0uZnJvbSwgdCk7XG4gIGVsc2UgaWYgKGpvZHVzLmxlbmd0aCkge1xuICAgIGlmICghZG9Kb2R1TW92ZShqb2R1c1swXS5mcm9tLCBqb2R1c1swXS5jb21ibykpIHJldHVybiBmYWxzZTtcbiAgfSBlbHNlIHJldHVybiBmYWxzZTtcbiAgZy5tc2cgPSBub3RlO1xuICB0b2FzdChub3RlLCAzMjAwKTtcbiAgcmVmcmVzaCgpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gb25QaWVjZVRhcHBlZChwaWVjZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghZyB8fCBnLm92ZXIgfHwgYnVzeUhhcmQoKSB8fCB1aS5yZXBsYXkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChjcm93ZFpvb20ocGllY2VJZCkpIHJldHVybjtcbiAgY29uc3QgeyBwaSwgY2kgfSA9IHBhcnNlUGllY2VJZChwaWVjZUlkKTtcbiAgaWYgKHBpICE9PSBnLnR1cm4pIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBzdGVwID0gcC5jb2luc1tjaV07XG4gIGlmIChzdGVwID09PSB1bmRlZmluZWQgfHwgc3RlcCA9PT0gRS5ET05FKSByZXR1cm47XG4gIGNvbnN0IGpvZHUgPSBwLnBhaXJbY2ldID49IDA7XG4gIGNvbnN0IG1pbmUgPSBvd25Vbml0c0F0KGcsIHN0ZXApO1xuICBpZiAobWluZS5zaW5nbGVzICsgbWluZS5qb2R1cyA+PSAyKSB7XG4gICAgb3BlblBpY2soc3RlcCwgbWluZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIG9uQ29pbihzdGVwLCBqb2R1KTtcbn1cblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBjcm93ZGVkIHNxdWFyZSBjbG9zZS11cCAoMkQgXCJ6b29tXCIgY2FyZCkgLS0tLS0tLS0tLS0tLS0tLVxuLyoqIFNhbWUgc3F1YXJlIG9uIHRoZSBib2FyZCBmb3IgZXZlcnkgcGxheWVyIChudWxsIGZvciBWZWVkdSwgTWFsYWksIERva2t1IGFuZCBmaW5pc2hlZCBjb2lucywgYXMgaW4gMkQpLiAqL1xuZnVuY3Rpb24gY2VsbE9mU3RlcChzZWF0OiBudW1iZXIsIHN0ZXA6IG51bWJlcik6IHN0cmluZyB8IG51bGwge1xuICBpZiAoc3RlcCA8IDAgfHwgc3RlcCA+IEUuTEFTVF9MT09QKSByZXR1cm4gbnVsbDtcbiAgcmV0dXJuIEUuY2VsbEtleShzZWF0LCBzdGVwKTtcbn1cbi8qKiBUYXBwaW5nIGEgc3F1YXJlIHdpdGggNSBvciBtb3JlIGNvaW5zIG9wZW5zIHRoZSBjbG9zZS11cCwgYXMgaW4gdGhlIDJEIGdhbWUuICovXG5mdW5jdGlvbiBjcm93ZFpvb20ocGllY2VJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIGlmICghZykgcmV0dXJuIGZhbHNlO1xuICBjb25zdCB7IHBpLCBjaSB9ID0gcGFyc2VQaWVjZUlkKHBpZWNlSWQpO1xuICBjb25zdCBxID0gZy5wbGF5ZXJzW3BpXTtcbiAgaWYgKCFxKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGNlbGwgPSBjZWxsT2ZTdGVwKHEuc2VhdCwgcS5jb2luc1tjaV0pO1xuICBpZiAoIWNlbGwpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgbGlzdDogQXJyYXk8eyBzZWF0OiBudW1iZXI7IHN0ZXA6IG51bWJlcjsgam9kdTogYm9vbGVhbiB9PiA9IFtdO1xuICBnLnBsYXllcnMuZm9yRWFjaCgocGwpID0+XG4gICAgcGwuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4ge1xuICAgICAgaWYgKGNlbGxPZlN0ZXAocGwuc2VhdCwgYykgPT09IGNlbGwpIGxpc3QucHVzaCh7IHNlYXQ6IHBsLnNlYXQsIHN0ZXA6IGMsIGpvZHU6IHBsLnBhaXJbaV0gPj0gMCB9KTtcbiAgICB9KVxuICApO1xuICBpZiAobGlzdC5sZW5ndGggPCA1KSByZXR1cm4gZmFsc2U7XG4gIG9wZW5ab29tKGNlbGwsIGxpc3QpO1xuICByZXR1cm4gdHJ1ZTtcbn1cbmZ1bmN0aW9uIG9wZW5ab29tKGNlbGw6IHN0cmluZywgbGlzdDogQXJyYXk8eyBzZWF0OiBudW1iZXI7IHN0ZXA6IG51bWJlcjsgam9kdTogYm9vbGVhbiB9Pik6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgY3VyID0gRS5jdXIoZyk7XG4gIGNvbnN0IHNhZmUgPSBFLlNBRkUuaGFzKGNlbGwpO1xuICAkKCd6b29tLXRpdGxlJykudGV4dENvbnRlbnQgPSBgJHtzYWZlID8gJ1NhZmUgc3F1YXJlJyA6ICdTcXVhcmUnfSBcdTAwQjcgJHtsaXN0Lmxlbmd0aH0gY29pbnNgO1xuICBjb25zdCBncmlkID0gJCgnem9vbS1ncmlkJyk7XG4gIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IGNhbkFjdCA9ICFnLm92ZXIgJiYgIWF1dG9UdXJuKCkgJiYgIXVpLnJlcGxheTtcbiAgWzAsIDEsIDIsIDNdLmZvckVhY2goKHMpID0+IHtcbiAgICBjb25zdCBwbCA9IGchLnBsYXllcnMuZmluZCgocSkgPT4gcS5zZWF0ID09PSBzKTtcbiAgICBpZiAoIXBsKSByZXR1cm47XG4gICAgW3RydWUsIGZhbHNlXS5mb3JFYWNoKChqKSA9PiB7XG4gICAgICBjb25zdCBuID0gbGlzdC5maWx0ZXIoKG8pID0+IG8uc2VhdCA9PT0gcyAmJiBvLmpvZHUgPT09IGopO1xuICAgICAgaWYgKCFuLmxlbmd0aCkgcmV0dXJuO1xuICAgICAgY29uc3QgbWluZSA9IHMgPT09IGN1ci5zZWF0ICYmIGNhbkFjdDtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICd6cm93JyArIChtaW5lID8gJyBtaW5lJyA6ICcnKTtcbiAgICAgIGNvbnN0IGltZyA9IGdlbURvdChwbC5jb2xvcik7XG4gICAgICBjb25zdCBwaWNzID0gaiA/IG4uZmlsdGVyKChfLCBpKSA9PiBpICUgMiA9PT0gMCkubWFwKCgpID0+IGA8c3BhbiBjbGFzcz1cImpvZHUtcGFpclwiPiR7aW1nfSR7aW1nfTwvc3Bhbj5gKS5qb2luKCcnKSA6IG4ubWFwKCgpID0+IGltZykuam9pbignJyk7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYDxiPiR7ZXNjKHBsLm5hbWUpfSR7aiA/ICcgXHUwMEI3IGpvZHUnIDogJyd9JHttaW5lID8gJzxicj48c21hbGw+dGFwIHRvIHNlbGVjdDwvc21hbGw+JyA6ICcnfTwvYj48c3BhbiBjbGFzcz1cInpwaWNzXCI+JHtwaWNzfTwvc3Bhbj5gO1xuICAgICAgaWYgKG1pbmUpXG4gICAgICAgIHJvdy5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgICAgIGhpZGUoJ3pvb20tb3ZlcmxheScpO1xuICAgICAgICAgIG9uQ29pbihuWzBdLnN0ZXAsIGopO1xuICAgICAgICB9O1xuICAgICAgZ3JpZC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH0pO1xuICB9KTtcbiAgc2hvdygnem9vbS1vdmVybGF5Jyk7XG59XG5cbmZ1bmN0aW9uIG9wZW5QaWNrKHN0ZXA6IG51bWJlciwgbWluZTogeyBzaW5nbGVzOiBudW1iZXI7IGpvZHVzOiBudW1iZXIgfSk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBvbmUgPSBnZW1Eb3QocC5jb2xvciwgJ3dpZHRoOjIycHg7aGVpZ2h0OjIycHgnKTtcbiAgY29uc3QgdHdvID0gYDxzcGFuIGNsYXNzPVwiam9kdS1wYWlyXCI+JHtvbmV9JHtvbmV9PC9zcGFuPmA7XG4gIGNvbnN0IGJveCA9ICQoJ3BpY2stbGlzdCcpO1xuICBib3guaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IGFkZCA9IChodG1sOiBzdHJpbmcsIGxhYmVsOiBzdHJpbmcsIGZuOiAoKSA9PiB2b2lkKSA9PiB7XG4gICAgY29uc3QgZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGQuY2xhc3NOYW1lID0gJ3BpY2stcm93JztcbiAgICBkLmlubmVySFRNTCA9IGA8c3Bhbj4ke2h0bWx9PC9zcGFuPjxiPiR7bGFiZWx9PC9iPmA7XG4gICAgZC5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgaGlkZSgncGljay1vdmVybGF5Jyk7XG4gICAgICBmbigpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGQpO1xuICB9O1xuICBpZiAobWluZS5qb2R1cykgYWRkKHR3bywgbWluZS5qb2R1cyA+IDEgPyBgSm9kdSAoXHUwMEQ3JHttaW5lLmpvZHVzfSlgIDogJ0pvZHUnLCAoKSA9PiBvbkNvaW4oc3RlcCwgdHJ1ZSkpO1xuICBpZiAobWluZS5zaW5nbGVzKSBhZGQob25lLCBtaW5lLnNpbmdsZXMgPiAxID8gYFNpbmdsZSBjb2luIChcdTAwRDcke21pbmUuc2luZ2xlc30pYCA6ICdTaW5nbGUgY29pbicsICgpID0+IG9uQ29pbihzdGVwLCBmYWxzZSkpO1xuICBpZiAobWluZS5zaW5nbGVzID49IDIgJiYgRS5qb2R1U291cmNlcyhwKS5nZXQoc3RlcCkgPT09ICdmb3JtJykgYWRkKHR3bywgJ0pvaW4gdHdvIGFzIGEgSm9kdScsICgpID0+IG9wZW5Kb2R1KHN0ZXAsIHVpLnNlbFRocm93KSk7XG4gIHNob3coJ3BpY2stb3ZlcmxheScpO1xufVxuXG5mdW5jdGlvbiBvbkNvaW4oc3RlcDogbnVtYmVyLCBqb2R1OiBib29sZWFuKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBpZiAoZy5waGFzZSAhPT0gJ21vdmUnKSB7XG4gICAgaWYgKGcucGhhc2UgPT09ICdyb2xsJyB8fCBnLnBoYXNlID09PSAncm9sbGluZycpIHRvYXN0KCdSb2xsIGZpcnN0Jyk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChqb2R1KSB7XG4gICAgb3BlbkpvZHUoc3RlcCwgdWkuc2VsVGhyb3cpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodWkuc2VsVGhyb3cpIHtcbiAgICBjb25zdCBwID0gRS5jdXIoZyk7XG4gICAgaWYgKFxuICAgICAgIUUubGVnYWxNb3Zlc0ZvcihwLCB1aS5zZWxUaHJvdywgZy5mb3JiaWRkZW4pLnNvbWUoKG0pID0+IG0uZnJvbSA9PT0gc3RlcCkgJiZcbiAgICAgIEUuam9kdVNvdXJjZXMocCkuZ2V0KHN0ZXApID09PSAnZm9ybScgJiZcbiAgICAgIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4sIHN0ZXApLnNvbWUoKG0pID0+IG0uY29tYm8uaW5jbHVkZXModWkuc2VsVGhyb3cgYXMgVGhyb3cpKVxuICAgICkge1xuICAgICAgb3BlbkpvZHUoc3RlcCwgdWkuc2VsVGhyb3cpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnlNb3ZlKHN0ZXAsIHVpLnNlbFRocm93KTtcbiAgICByZXR1cm47XG4gIH1cbiAgdWkuc2VsRnJvbSA9IHVpLnNlbEZyb20gPT09IHN0ZXAgPyBudWxsIDogc3RlcDtcbiAgdWkuc2VsSm9kdSA9IGZhbHNlO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuMzUpO1xuICByZWZyZXNoKCk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gam9kdSBjYXJkIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IEogPSB7XG4gIGZyb206IDAsXG4gIHBpY2tlZDogW10gYXMgbnVtYmVyW10sXG4gIHRocm93czogW10gYXMgVGhyb3dbXSxcbiAgbGVnYWw6IG5ldyBNYXA8c3RyaW5nLCB7IGNvbWJvOiBUaHJvd1tdIH0+KCksXG59O1xuZnVuY3Rpb24gb3BlbkpvZHUoZnJvbTogbnVtYmVyLCBwcmVUaHJvdzogVGhyb3cgfCBudWxsKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IG1vdmVzID0gRS5sZWdhbEpvZHVNb3ZlcyhwLCBnLnRhbGx5LCBnLmZvcmJpZGRlbiwgZnJvbSk7XG4gIGlmICghbW92ZXMubGVuZ3RoKSB7XG4gICAgdG9hc3QoXG4gICAgICBFLmpvZHVTb3VyY2VzKHApLmhhcyhmcm9tKVxuICAgICAgICA/ICdObyBldmVuIGNvbWJpbmF0aW9uIG9mIHlvdXIgdGhyb3dzIGNhbiBtb3ZlIHRoaXMgam9kdSdcbiAgICAgICAgOiAnQSBqb2R1IGZvcm1zIG9ubHkgZnJvbSB0d28gY29pbnMgb24gdGhlIHNhbWUgc3F1YXJlIG9mIHlvdXIgaG9tZSBjb2x1bW4nXG4gICAgKTtcbiAgICByZXR1cm47XG4gIH1cbiAgSi5mcm9tID0gZnJvbTtcbiAgSi5waWNrZWQgPSBbXTtcbiAgY29uc3QgdGhyb3dzOiBUaHJvd1tdID0gW107XG4gIEUuVEhST1dTLmZvckVhY2goKHYpID0+IHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGchLnRhbGx5W3ZdOyBpKyspIHRocm93cy5wdXNoKHYpO1xuICB9KTtcbiAgaWYgKHByZVRocm93ICYmIHRocm93cy5pbmNsdWRlcyhwcmVUaHJvdykpIEoucGlja2VkLnB1c2godGhyb3dzLmluZGV4T2YocHJlVGhyb3cpKTtcbiAgSi50aHJvd3MgPSB0aHJvd3M7XG4gIEoubGVnYWwgPSBuZXcgTWFwKG1vdmVzLm1hcCgobSkgPT4gW0UuY29tYm9LZXkobS5jb21ibyksIG1dKSk7XG4gICQoJ2pvZHUtaW5mbycpLnRleHRDb250ZW50ID1cbiAgICBFLmpvZHVTb3VyY2VzKHApLmdldChmcm9tKSA9PT0gJ2Zvcm0nXG4gICAgICA/ICdUaGVzZSB0d28gY29pbnMgd2lsbCBqb2luIGFuZCBtb3ZlIHRvZ2V0aGVyIGZyb20gbm93IG9uLidcbiAgICAgIDogJ0JvdGggY29pbnMgbW92ZSB0b2dldGhlci4gVXNlIGFueSB0aHJvd3Mgd2hvc2UgdG90YWwgaXMgZXZlbiBcdTIwMTQgdGhlIGpvZHUgbW92ZXMgaGFsZi4nO1xuICBjb25zdCBxID0gJCgnam9kdS1xdWljaycpO1xuICBxLmlubmVySFRNTCA9ICcnO1xuICBtb3Zlc1xuICAgIC5maWx0ZXIoKG0pID0+IG0uY29tYm8ubGVuZ3RoIDw9IDIgJiYgKCFwcmVUaHJvdyB8fCBtLmNvbWJvLmluY2x1ZGVzKHByZVRocm93KSkpXG4gICAgLnNvcnQoKGEsIGIpID0+IGEudG8gLSBiLnRvIHx8IGEuY29tYm8ubGVuZ3RoIC0gYi5jb21iby5sZW5ndGgpXG4gICAgLnNsaWNlKDAsIDEwKVxuICAgIC5mb3JFYWNoKChtKSA9PiB7XG4gICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBiLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNvbnN0IG4gPSBtLnRvIC0gZnJvbTtcbiAgICAgIGIudGV4dENvbnRlbnQgPSBgJHttLmNvbWJvLmpvaW4oJyArICcpfSBcdTIxOTIgJHtufSBzdGVwJHtuID4gMSA/ICdzJyA6ICcnfWA7XG4gICAgICBiLm9uY2xpY2sgPSAoKSA9PiBnb0pvZHUobS5jb21ibyk7XG4gICAgICBxLmFwcGVuZENoaWxkKGIpO1xuICAgIH0pO1xuICBpZiAoIXEuY2hpbGRyZW4ubGVuZ3RoKSBxLmlubmVySFRNTCA9ICc8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4XCI+Tm8gb25lLSBvciB0d28tdGhyb3cgbW92ZXMgXHUyMDE0IGNvbWJpbmUgYmVsb3cuPC9zcGFuPic7XG4gIGRyYXdKVGhyb3dzKCk7XG4gIHNob3coJ2pvZHUtb3ZlcmxheScpO1xufVxuZnVuY3Rpb24gZHJhd0pUaHJvd3MoKTogdm9pZCB7XG4gIGNvbnN0IGJveCA9ICQoJ2pvZHUtdGhyb3dzJyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgSi50aHJvd3MuZm9yRWFjaCgodiwgaSkgPT4ge1xuICAgIGNvbnN0IGIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBiLnR5cGUgPSAnYnV0dG9uJztcbiAgICBiLnRleHRDb250ZW50ID0gU3RyaW5nKHYpO1xuICAgIGIuY2xhc3NOYW1lID0gSi5waWNrZWQuaW5jbHVkZXMoaSkgPyAnb24nIDogJyc7XG4gICAgYi5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgY29uc3QgayA9IEoucGlja2VkLmluZGV4T2YoaSk7XG4gICAgICBpZiAoayA+PSAwKSBKLnBpY2tlZC5zcGxpY2UoaywgMSk7XG4gICAgICBlbHNlIEoucGlja2VkLnB1c2goaSk7XG4gICAgICBkcmF3SlRocm93cygpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGIpO1xuICB9KTtcbiAgY29uc3QgY29tYm8gPSBKLnBpY2tlZC5tYXAoKGkpID0+IEoudGhyb3dzW2ldKTtcbiAgY29uc3Qgc3VtID0gY29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gIGNvbnN0IG0gPSBKLmxlZ2FsLmdldChFLmNvbWJvS2V5KGNvbWJvKSk7XG4gICQoJ2pvZHUtc3VtJykudGV4dENvbnRlbnQgPSAhY29tYm8ubGVuZ3RoXG4gICAgPyAnVGFwIHRocm93cyB0byBjb21iaW5lJ1xuICAgIDogYCR7Y29tYm8uam9pbignICsgJyl9ID0gJHtzdW19YCArIChzdW0gJSAyID8gJyBcdTIwMTQgdG90YWwgbXVzdCBiZSBldmVuJyA6IG0gPyBgIFx1MjE5MiBqb2R1IG1vdmVzICR7c3VtIC8gMn1gIDogJyBcdTIxOTIgbm90IGFsbG93ZWQgZnJvbSBoZXJlJyk7XG4gICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdqb2R1LWdvJykuZGlzYWJsZWQgPSAhbTtcbn1cbmZ1bmN0aW9uIGdvSm9kdShjb21ibzogVGhyb3dbXSk6IHZvaWQge1xuICBoaWRlKCdqb2R1LW92ZXJsYXknKTtcbiAgZG9Kb2R1TW92ZShKLmZyb20sIGNvbWJvKTtcbn1cbiQoJ2pvZHUtZ28nKS5vbmNsaWNrID0gKCkgPT4gZ29Kb2R1KEoucGlja2VkLm1hcCgoaSkgPT4gSi50aHJvd3NbaV0pKTtcbiQoJ2pvZHUtY2FuY2VsJykub25jbGljayA9ICgpID0+IGhpZGUoJ2pvZHUtb3ZlcmxheScpO1xuJCgncGljay1jYW5jZWwnKS5vbmNsaWNrID0gKCkgPT4gaGlkZSgncGljay1vdmVybGF5Jyk7XG4kKCdidG4tam9kdScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsKSBvcGVuSm9kdSh1aS5zZWxGcm9tLCBudWxsKTtcbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gdW5kbyAvIHJlZG8gLyBuZXh0IC8gYWxsIHNpeCAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBkb1VuZG8oKTogdm9pZCB7XG4gIGlmICghZyB8fCAhRS51bmRvKGcpKSByZXR1cm47XG4gIHJlY0V2KHsgazogJ3VuZG8nIH0pO1xuICBjbGVhclNlbCgpO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xufVxuZnVuY3Rpb24gZG9SZWRvKCk6IHZvaWQge1xuICBpZiAoIWcgfHwgIUUucmVkbyhnKSkgcmV0dXJuO1xuICByZWNFdih7IGs6ICdyZWRvJyB9KTtcbiAgY2xlYXJTZWwoKTtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjUpO1xuICBzYXZlKCk7XG4gIHJlZnJlc2goKTtcbn1cbmZ1bmN0aW9uIGRvTmV4dCgpOiB2b2lkIHtcbiAgaWYgKCFnIHx8ICFFLm5leHQoZykpIHJldHVybjtcbiAgcmVjRXYoeyBrOiAnbmV4dCcgfSk7XG4gIGNsZWFyU2VsKCk7XG4gIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgdHVybk51bWJlcisrO1xuICBhaUNvb2xkb3duID0gMC41NTtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjU1KTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5mdW5jdGlvbiBkb0FsbDYoKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBzZWF0ID0gRS5jdXIoZykuc2VhdDtcbiAgY29uc3QgZXYgPSBFLmRvQWxsNihnKTtcbiAgaWYgKCFldikgcmV0dXJuO1xuICByZWNFdih7IGs6ICdhbGw2JyB9KTtcbiAgY2xlYXJTZWwoKTtcbiAgYXVkaW8ucGxheSgncGF6aHV0aGFsJywgMC44KTtcbiAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgMCwgMHhmZmUwNjYsIDI4KTtcbiAgdG9hc3QoJ0FsbCA2IGNvaW5zIGFyZSBvdXQhJyk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xufVxuY29uc3QgaHVtYW5Pbmx5ID0gKGZuOiAoKSA9PiB2b2lkKSA9PiAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBpZiAoIWcgfHwgdWkucmVwbGF5IHx8IGJ1c3lIYXJkKCkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGZuKCk7XG59O1xuJCgnYnRuLXVuZG8nKS5vbmNsaWNrID0gaHVtYW5Pbmx5KGRvVW5kbyk7XG4kKCdidG4tcmVkbycpLm9uY2xpY2sgPSBodW1hbk9ubHkoZG9SZWRvKTtcbiQoJ2J0bi1uZXh0Jykub25jbGljayA9IGh1bWFuT25seShkb05leHQpO1xuJCgnYnRuLWFsbDYnKS5vbmNsaWNrID0gaHVtYW5Pbmx5KGRvQWxsNik7XG4kKCdyb2xsLXRyYXknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgaWYgKCEkKCdyb2xsLXRyYXknKS5jbGFzc0xpc3QuY29udGFpbnMoJ2Rpc2FibGVkJykpIGh1bWFuUm9sbCgpO1xuICBlbHNlIGlmIChhdXRvVHVybigpKSB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG59KTtcbiQoJ3JvbGwtdHJheScpLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmICEkKCdyb2xsLXRyYXknKS5jbGFzc0xpc3QuY29udGFpbnMoJ2Rpc2FibGVkJykpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgaHVtYW5Sb2xsKCk7XG4gIH1cbn0pO1xuXG5zY2VuZTNkLm9uUGllY2VDbGlja2VkID0gKGlkKSA9PiBvblBpZWNlVGFwcGVkKGlkKTtcbnNjZW5lM2Qub25PdGhlclBpZWNlQ2xpY2tlZCA9IChpZCkgPT4ge1xuICBpZiAoIWcgfHwgZy5vdmVyIHx8IGJ1c3lIYXJkKCkgfHwgdWkucmVwbGF5KSByZXR1cm47XG4gIGlmIChjcm93ZFpvb20oaWQpKSByZXR1cm47XG4gIC8vIG93biBjb2luIHdoaWxlIGl0IGlzIHRpbWUgdG8gcm9sbDogc2FtZSBhbnN3ZXIgYXMgdGhlIDJEIGdhbWUgKFwiUm9sbCBmaXJzdFwiKVxuICBpZiAocGFyc2VQaWVjZUlkKGlkKS5waSA9PT0gZy50dXJuICYmICFhdXRvVHVybigpKSB7XG4gICAgb25QaWVjZVRhcHBlZChpZCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIHNjZW5lM2Qub25FbXB0eUNsaWNrZWQ/LigpO1xufTtcbnNjZW5lM2Qub25EaWNlVHJheUNsaWNrZWQgPSAoKSA9PiBodW1hblJvbGwoKTtcbnNjZW5lM2Qub25FbXB0eUNsaWNrZWQgPSAoKSA9PiB7XG4gIGlmICghZyB8fCB1aS5yZXBsYXkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsIHx8IHVpLnNlbFRocm93KSB7XG4gICAgY2xlYXJTZWwoKTtcbiAgICByZWZyZXNoKCk7XG4gIH1cbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gY29tcHV0ZXIgcGxheWVycyAodGhlIDJEIGdhbWUncyBBSSkgLS0tLS0tLS0tLS0tLS0tLVxuZnVuY3Rpb24gc3RlcEFJKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgaWYgKCFnIHx8ICFhdXRvVHVybigpIHx8IGJ1c3koKSB8fCBvdmVybGF5T3BlbigpKSByZXR1cm47XG4gIGFpQ29vbGRvd24gLT0gZHQ7XG4gIGlmIChhaUNvb2xkb3duID4gMCkgcmV0dXJuO1xuICBhaUNvb2xkb3duID0gMC42NTtcbiAgY29uc3QgYSA9IGRlY2lkZUFJKGcpO1xuICBpZiAoIWEpIHJldHVybjtcbiAgdWkuYWlBY3RpbmcgPSB0cnVlO1xuICB0cnkge1xuICAgIGlmIChhLmsgPT09ICdyb2xsJykgZG9Sb2xsKCk7XG4gICAgZWxzZSBpZiAoYS5rID09PSAnbmV4dCcpIGRvTmV4dCgpO1xuICAgIGVsc2UgaWYgKGEuayA9PT0gJ3VuZG8nKSBkb1VuZG8oKTtcbiAgICBlbHNlIGlmIChhLmsgPT09ICdhbGw2JykgZG9BbGw2KCk7XG4gICAgZWxzZSBpZiAoYS5rID09PSAnbW92ZScpIHtcbiAgICAgIHVpLnNlbFRocm93ID0gYS50O1xuICAgICAgdHJ5TW92ZShhLmZyb20sIGEudCk7XG4gICAgfSBlbHNlIGlmIChhLmsgPT09ICdqb2R1Jykge1xuICAgICAgaWYgKGRvSm9kdU1vdmUoYS5mcm9tLCBhLmNvbWJvKSkgdG9hc3QoYEpvZHU6ICR7YS5jb21iby5qb2luKCcgKyAnKX1gLCAxMjAwLCB0cnVlKTtcbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgdWkuYWlBY3RpbmcgPSBmYWxzZTtcbiAgfVxufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGZpbmlzaGluZyBwbGFjZXMgLS0tLS0tLS0tLS0tLS0tLVxuZnVuY3Rpb24gc2hvd1dpbigpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIHJlbmRlclJhbmtzKGcpO1xuICBzaG93KCd2aWN0b3J5LW92ZXJsYXknKTtcbn1cbiQoJ2J0bi1yZW1hdGNoJykub25jbGljayA9ICgpID0+IHtcbiAgaGlkZSgndmljdG9yeS1vdmVybGF5Jyk7XG4gIHNlYXRzU3QgPSBsb2FkU2VhdHMoKTtcbiAgc3RhcnRHYW1lKGZhbHNlKTtcbn07XG4kKCdidG4tc2V0dXAnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgb3BlblNldHVwKCk7XG59O1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIG1lbnUgLS0tLS0tLS0tLS0tLS0tLVxuJCgnYnRuLW1lbnUnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgZnVsbExhYmVsKCk7XG4gIGF1dG9MYWJlbCgpO1xuICByZWNMYWJlbCgpO1xuICBzaG93KCdtZW51LW92ZXJsYXknKTtcbn07XG4kKCdtLWNsb3NlJykub25jbGljayA9ICgpID0+IGhpZGUoJ21lbnUtb3ZlcmxheScpO1xuZnVuY3Rpb24gYXV0b0xhYmVsKCk6IHZvaWQge1xuICAkKCdtLWF1dG8nKS50ZXh0Q29udGVudCA9ICdcdUQ4M0VcdUREMTYgQXV0by1tb3ZlOiAnICsgKHVpLmF1dG8gPyAnT24nIDogJ09mZicpO1xufVxuJCgnbS1hdXRvJykub25jbGljayA9ICgpID0+IHtcbiAgdWkuYXV0byA9ICF1aS5hdXRvO1xuICBsc1NldChLRVkuYXV0bywgdWkuYXV0byA/ICcxJyA6ICcwJyk7XG4gIGF1dG9MYWJlbCgpO1xuICB0b2FzdCgnQXV0by1tb3ZlICcgKyAodWkuYXV0byA/ICdvbicgOiAnb2ZmJykpO1xufTtcbmxldCBpbmZvRnJvbTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5mdW5jdGlvbiBvcGVuSW5mbyhpZDogc3RyaW5nLCBmcm9tOiBzdHJpbmcpOiB2b2lkIHtcbiAgaW5mb0Zyb20gPSBmcm9tO1xuICBpZiAoZnJvbSA9PT0gJ21lbnUnKSBoaWRlKCdtZW51LW92ZXJsYXknKTtcbiAgc2hvdyhpZCk7XG59XG5mdW5jdGlvbiBjbG9zZUluZm8oaWQ6IHN0cmluZyk6IHZvaWQge1xuICBoaWRlKGlkKTtcbiAgaWYgKGluZm9Gcm9tID09PSAnbWVudScpIHNob3coJ21lbnUtb3ZlcmxheScpO1xuICBpbmZvRnJvbSA9IG51bGw7XG59XG4kKCdtLXJ1bGVzJykub25jbGljayA9ICgpID0+IG9wZW5JbmZvKCdydWxlcy1vdmVybGF5JywgJ21lbnUnKTtcbiQoJ20taGlzdCcpLm9uY2xpY2sgPSAoKSA9PiBvcGVuSW5mbygnaGlzdC1vdmVybGF5JywgJ21lbnUnKTtcbiQoJ2J0bi1ydWxlczInKS5vbmNsaWNrID0gKCkgPT4gb3BlbkluZm8oJ3J1bGVzLW92ZXJsYXknLCAnc2V0dXAnKTtcbiQoJ2J0bi1jbG9zZS1ydWxlcycpLm9uY2xpY2sgPSAoKSA9PiBjbG9zZUluZm8oJ3J1bGVzLW92ZXJsYXknKTtcbiQoJ2hpc3QtY2xvc2UnKS5vbmNsaWNrID0gKCkgPT4gY2xvc2VJbmZvKCdoaXN0LW92ZXJsYXknKTtcbiQoJ20tbmV3Jykub25jbGljayA9ICgpID0+IHtcbiAgaGlkZSgnbWVudS1vdmVybGF5Jyk7XG4gIG9wZW5TZXR1cCgpO1xufTtcbiQoJ20tYm9hcmQnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBjb25zdCBib3ggPSAkKCdib2FyZC1saXN0Jyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgQk9BUkRTLmZvckVhY2goKGIpID0+IHtcbiAgICBjb25zdCBkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZC5jbGFzc05hbWUgPSAnYm9hcmQtb3B0JyArIChiLmlkID09PSBib2FyZElkID8gJyBzZWwnIDogJycpO1xuICAgIGQuaW5uZXJIVE1MID0gYDxpbWcgc3JjPVwiJHtiLnNyY31cIiBhbHQ9XCJcIj48Yj4ke2IubmFtZX08L2I+JHtiLmlkID09PSBib2FyZElkID8gJzxzcGFuIGNsYXNzPVwidGlja1wiPlx1MjcxNDwvc3Bhbj4nIDogJyd9YDtcbiAgICBkLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICBib2FyZElkID0gYi5pZDtcbiAgICAgIGxzU2V0KEtFWS5ib2FyZCwgYi5pZCk7XG4gICAgICBib2FyZExhYmVsKCk7XG4gICAgICBoaWRlKCdib2FyZC1vdmVybGF5Jyk7XG4gICAgICBoaWRlKCdtZW51LW92ZXJsYXknKTtcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHRvYXN0KGIubmFtZSk7XG4gICAgfTtcbiAgICBib3guYXBwZW5kQ2hpbGQoZCk7XG4gIH0pO1xuICBzaG93KCdib2FyZC1vdmVybGF5Jyk7XG59O1xuJCgnYm9hcmQtY2xvc2UnKS5vbmNsaWNrID0gKCkgPT4gaGlkZSgnYm9hcmQtb3ZlcmxheScpO1xuJCgnem9vbS1jbG9zZScpLm9uY2xpY2sgPSAoKSA9PiBoaWRlKCd6b29tLW92ZXJsYXknKTtcbiQoJ2J0bi16b29tJykub25jbGljayA9ICgpID0+IHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IG9uID0gc2NlbmUzZC50b2dnbGVab29tKEUuY3VyKGcpLnNlYXQgYXMgMCB8IDEgfCAyIHwgMyk7XG4gICQoJ2J0bi16b29tJykuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgb24pO1xufTtcbiQoJ20tdmlldycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGhpZGUoJ21lbnUtb3ZlcmxheScpO1xuICBzY2VuZTNkLnJlc2V0Q2FtZXJhKGZhbHNlKTtcbiAgJCgnYnRuLXpvb20nKS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbn07XG4kKCdidG4tcmVzZXQtdmlldycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gIHNjZW5lM2QucmVzZXRDYW1lcmEoZmFsc2UpO1xuICAkKCdidG4tem9vbScpLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xufTtcbiQoJ2J0bi1hdWRpbycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBjb25zdCBuZXh0ID0gIWF1ZGlvLm11dGVkO1xuICBhdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgc2F2ZVNldHRpbmcoJ2RoYXlhbV9tdXRlZCcsIG5leHQgPyAnMScgOiAnMCcpLmNhdGNoKCgpID0+IHt9KTtcbiAgJCgnYnRuLWF1ZGlvJykudGV4dENvbnRlbnQgPSBuZXh0ID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gZnVsbCBzY3JlZW4gKyBrZWVwIHNjcmVlbiBhd2FrZSAoYXMgaW4gdGhlIDJEIGdhbWUpIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IGRvY0FueSA9IGRvY3VtZW50IGFzIGFueTtcbmNvbnN0IGZzRWwgPSAoKTogRWxlbWVudCB8IG51bGwgPT4gZG9jdW1lbnQuZnVsbHNjcmVlbkVsZW1lbnQgfHwgZG9jQW55LndlYmtpdEZ1bGxzY3JlZW5FbGVtZW50IHx8IG51bGw7XG5jb25zdCBmc0F2YWlsID0gKCk6IGJvb2xlYW4gPT4gISEoZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LnJlcXVlc3RGdWxsc2NyZWVuIHx8IChkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQgYXMgYW55KS53ZWJraXRSZXF1ZXN0RnVsbHNjcmVlbik7XG5jb25zdCBhcHBGdWxsID0gKCk6IGJvb2xlYW4gPT4gbWF0Y2hNZWRpYSgnKGRpc3BsYXktbW9kZTogZnVsbHNjcmVlbiknKS5tYXRjaGVzO1xubGV0IGZ1bGxQcmVmID0gbHNHZXQoS0VZLmZ1bGwpICE9PSAnMCc7IC8vIGZ1bGwgc2NyZWVuIG9uIGJ5IGRlZmF1bHQsIGFzIGluIHRoZSAyRCBnYW1lXG5mdW5jdGlvbiBmdWxsTGFiZWwoKTogdm9pZCB7XG4gICQoJ20tZnVsbCcpLnRleHRDb250ZW50ID0gJ1x1MjZGNiBGdWxsIHNjcmVlbjogJyArIChmdWxsUHJlZiA/ICdPbicgOiAnT2ZmJyk7XG59XG5mdW5jdGlvbiBlbnRlckZ1bGwoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGQgPSBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQgYXMgYW55O1xuICBjb25zdCBmID0gZC5yZXF1ZXN0RnVsbHNjcmVlbiB8fCBkLndlYmtpdFJlcXVlc3RGdWxsc2NyZWVuO1xuICBpZiAoIWYpIHJldHVybiBQcm9taXNlLnJlamVjdCgpO1xuICB0cnkge1xuICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoZi5jYWxsKGQsIHsgbmF2aWdhdGlvblVJOiAnaGlkZScgfSkpLnRoZW4oKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgKHNjcmVlbiBhcyBhbnkpLm9yaWVudGF0aW9uPy5sb2NrPy4oJ2FueScpPy5jYXRjaD8uKCgpID0+IHt9KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvKiBpZ25vcmUgKi9cbiAgICAgIH1cbiAgICB9KTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChlKTtcbiAgfVxufVxuZnVuY3Rpb24gZXhpdEZ1bGwoKTogdm9pZCB7XG4gIGNvbnN0IGYgPSBkb2N1bWVudC5leGl0RnVsbHNjcmVlbiB8fCBkb2NBbnkud2Via2l0RXhpdEZ1bGxzY3JlZW47XG4gIGlmIChmICYmIGZzRWwoKSkgZi5jYWxsKGRvY3VtZW50KTtcbn1cbiQoJ20tZnVsbCcpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGZ1bGxQcmVmID0gIWZ1bGxQcmVmO1xuICBpZiAoZnVsbFByZWYpIHtcbiAgICBpZiAoIWZzQXZhaWwoKSkgdG9hc3QoJ1RoaXMgYnJvd3NlciBjYW5ub3QgZ28gZnVsbCBzY3JlZW4nKTtcbiAgICBlbHNlIGVudGVyRnVsbCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBleGl0RnVsbCgpO1xuICAgIHRvYXN0KGFwcEZ1bGwoKSA/ICdGdWxsIHNjcmVlbiBvZmYgKHRoZSBpbnN0YWxsZWQgYXBwIG1heSBzdGlsbCBoaWRlIHRoZSBzdGF0dXMgYmFyKScgOiAnRnVsbCBzY3JlZW4gb2ZmJyk7XG4gIH1cbiAgbHNTZXQoS0VZLmZ1bGwsIGZ1bGxQcmVmID8gJzEnIDogJzAnKTtcbiAgZnVsbExhYmVsKCk7XG59O1xuWydmdWxsc2NyZWVuY2hhbmdlJywgJ3dlYmtpdGZ1bGxzY3JlZW5jaGFuZ2UnXS5mb3JFYWNoKChldikgPT5cbiAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihldiwgKCkgPT4ge1xuICAgIGZ1bGxMYWJlbCgpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHNjZW5lM2QuaGFuZGxlUmVzaXplKCksIDEyMCk7XG4gIH0pXG4pO1xuY29uc3QgdGFsbGVzdDogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuY29uc3Qgb3JpZW50S2V5ID0gKCkgPT4gKGlubmVyV2lkdGggPiBpbm5lckhlaWdodCA/ICdMJyA6ICdQJyk7XG5mdW5jdGlvbiBub3RlSGVpZ2h0KCk6IHZvaWQge1xuICBjb25zdCBrID0gb3JpZW50S2V5KCk7XG4gIHRhbGxlc3Rba10gPSBNYXRoLm1heCh0YWxsZXN0W2tdIHx8IDAsIGlubmVySGVpZ2h0KTtcbn1cbm5vdGVIZWlnaHQoKTtcbmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG5vdGVIZWlnaHQpO1xuY29uc3QgYmFyc1Nob3dpbmcgPSAoKSA9PiBpbm5lckhlaWdodCA8ICh0YWxsZXN0W29yaWVudEtleSgpXSB8fCAwKSAtIDEyO1xuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihcbiAgJ3BvaW50ZXJkb3duJyxcbiAgKGUpID0+IHtcbiAgICBjb25zdCB0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmICh0ICYmIHQuY2xvc2VzdCAmJiB0LmNsb3Nlc3QoJ1tkYXRhLW5vZnNdJykpIHJldHVybjtcbiAgICBpZiAoIWZ1bGxQcmVmIHx8IGZzRWwoKSB8fCAhZnNBdmFpbCgpKSByZXR1cm47XG4gICAgaWYgKGFwcEZ1bGwoKSAmJiAhYmFyc1Nob3dpbmcoKSkgcmV0dXJuO1xuICAgIGVudGVyRnVsbCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSxcbiAgdHJ1ZVxuKTtcbmxldCB3YWtlOiBhbnkgPSBudWxsO1xuZnVuY3Rpb24ga2VlcEF3YWtlKCk6IHZvaWQge1xuICB0cnkge1xuICAgIGNvbnN0IG5hdiA9IG5hdmlnYXRvciBhcyBhbnk7XG4gICAgaWYgKCd3YWtlTG9jaycgaW4gbmF2ICYmIGRvY3VtZW50LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ3Zpc2libGUnICYmICF3YWtlKVxuICAgICAgbmF2Lndha2VMb2NrXG4gICAgICAgIC5yZXF1ZXN0KCdzY3JlZW4nKVxuICAgICAgICAudGhlbigodzogYW55KSA9PiB7XG4gICAgICAgICAgd2FrZSA9IHc7XG4gICAgICAgICAgdy5hZGRFdmVudExpc3RlbmVyKCdyZWxlYXNlJywgKCkgPT4gKHdha2UgPSBudWxsKSk7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gY2F0Y2gge1xuICAgIC8qIGlnbm9yZSAqL1xuICB9XG59XG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd2aXNpYmlsaXR5Y2hhbmdlJywga2VlcEF3YWtlKTtcbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywga2VlcEF3YWtlLCB7IG9uY2U6IHRydWUgfSk7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gc2F2ZSAvIGxvYWQgLyByZWNvcmQgLyByZXBsYXkgKHNhbWUgZmlsZXMgYXMgdGhlIDJEIGdhbWUpIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IHN0YW1wID0gKCkgPT4ge1xuICBjb25zdCBkID0gbmV3IERhdGUoKTtcbiAgY29uc3QgeiA9IChuOiBudW1iZXIpID0+IFN0cmluZyhuKS5wYWRTdGFydCgyLCAnMCcpO1xuICByZXR1cm4gYCR7ZC5nZXRGdWxsWWVhcigpfS0ke3ooZC5nZXRNb250aCgpICsgMSl9LSR7eihkLmdldERhdGUoKSl9LSR7eihkLmdldEhvdXJzKCkpfSR7eihkLmdldE1pbnV0ZXMoKSl9YDtcbn07XG5mdW5jdGlvbiBkb3dubG9hZEpTT04ob2JqOiB1bmtub3duLCBuYW1lOiBzdHJpbmcpOiB2b2lkIHtcbiAgY29uc3QgYmxvYiA9IG5ldyBCbG9iKFtKU09OLnN0cmluZ2lmeShvYmosIG51bGwsIDEpXSwgeyB0eXBlOiAnYXBwbGljYXRpb24vanNvbicgfSk7XG4gIGNvbnN0IGEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdhJyk7XG4gIGEuaHJlZiA9IFVSTC5jcmVhdGVPYmplY3RVUkwoYmxvYik7XG4gIGEuZG93bmxvYWQgPSBuYW1lO1xuICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGEpO1xuICBhLmNsaWNrKCk7XG4gIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICBVUkwucmV2b2tlT2JqZWN0VVJMKGEuaHJlZik7XG4gICAgYS5yZW1vdmUoKTtcbiAgfSwgMTUwMCk7XG59XG5sZXQgcGlja0ZpbGU6ICgoZDogYW55KSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuJDxIVE1MSW5wdXRFbGVtZW50PignZmlsZS1pbicpLm9uY2hhbmdlID0gKGUpID0+IHtcbiAgY29uc3QgaW5wdXQgPSBlLnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBmID0gaW5wdXQuZmlsZXMgJiYgaW5wdXQuZmlsZXNbMF07XG4gIGlucHV0LnZhbHVlID0gJyc7XG4gIGlmICghZiB8fCAhcGlja0ZpbGUpIHJldHVybjtcbiAgY29uc3QgY2IgPSBwaWNrRmlsZTtcbiAgY29uc3QgciA9IG5ldyBGaWxlUmVhZGVyKCk7XG4gIHIub25sb2FkID0gKCkgPT4ge1xuICAgIGxldCBkID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgZCA9IEpTT04ucGFyc2UoU3RyaW5nKHIucmVzdWx0KSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICBkID0gbnVsbDtcbiAgICB9XG4gICAgY2IoZCk7XG4gIH07XG4gIHIucmVhZEFzVGV4dChmKTtcbn07XG5mdW5jdGlvbiBjaG9vc2VGaWxlKGNiOiAoZDogYW55KSA9PiB2b2lkKTogdm9pZCB7XG4gIHBpY2tGaWxlID0gY2I7XG4gICQoJ2ZpbGUtaW4nKS5jbGljaygpO1xufVxuY29uc3QgaW5Qcm9ncmVzcyA9ICgpID0+ICEhKGcgJiYgIWcub3ZlciAmJiBnLnBsYXllcnMuc29tZSgocCkgPT4gcC5vcGVuZWQpKTtcbmZ1bmN0aW9uIGNsb3NlT3ZlcmxheXMoKTogdm9pZCB7XG4gIFsndGl0bGUtb3ZlcmxheScsICdtZW51LW92ZXJsYXknXS5mb3JFYWNoKGhpZGUpO1xuICBzY2VuZTNkLnNldFRpdGxlTW9kZShmYWxzZSk7XG4gICQoJ2h1ZC1yb290Jykuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgJCgnaW4tZ2FtZS1kb2NrJykuc3R5bGUuZGlzcGxheSA9ICdmbGV4Jztcbn1cblxuJCgnbS1zYXZlJykub25jbGljayA9ICgpID0+IHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGRvd25sb2FkSlNPTih7IGFwcDogJ2RoYXlhbScsIHR5cGU6ICdzYXZlJywgdmVyc2lvbjogMSwgc2F2ZWRBdDogbmV3IERhdGUoKS50b0lTT1N0cmluZygpLCBnYW1lOiBjbGVhbkdhbWUoZykgfSwgYGRoYXlhbS0zZC0ke3N0YW1wKCl9Lmpzb25gKTtcbiAgdG9hc3QoJ0dhbWUgc2F2ZWQgdG8geW91ciBEb3dubG9hZHMnKTtcbn07XG5mdW5jdGlvbiBzZXRHYW1lKHg6IEVuZ2luZUdhbWUpOiB2b2lkIHtcbiAgZyA9IHg7XG4gIGNsZWFyU2VsKCk7XG4gIHVpLmZ4ID0gZmFsc2U7XG4gIHVpLnJvbGxpbmcgPSBmYWxzZTtcbiAgZnhQZW5kaW5nID0gbnVsbDtcbiAgdWkubGFzdFJvbGwgPSBudWxsO1xuICB0dXJuTnVtYmVyID0gMTtcbiAgYWlDb29sZG93biA9IDAuNjU7XG59XG5mdW5jdGlvbiBsb2FkRmxvdygpOiB2b2lkIHtcbiAgY2hvb3NlRmlsZShhc3luYyAoZCkgPT4ge1xuICAgIGlmICghZCB8fCBkLmFwcCAhPT0gJ2RoYXlhbScpIHtcbiAgICAgIHRvYXN0KCdUaGF0IGlzIG5vdCBhIERoYXlhbSBmaWxlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChkLnR5cGUgPT09ICdyZWNvcmRpbmcnKSB7XG4gICAgICB0b2FzdCgnVGhhdCBmaWxlIGlzIGEgcmVjb3JkaW5nIFx1MjAxNCB1c2UgXCJQbGF5IGEgcmVjb3JkaW5nXCInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgeCA9IGQuZ2FtZTtcbiAgICBjb25zdCBlcnIgPSB2YWxpZEdhbWUoeCk7XG4gICAgaWYgKGVycikge1xuICAgICAgdG9hc3QoJ0Nhbm5vdCBsb2FkOiAnICsgZXJyLCA0MDAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGluUHJvZ3Jlc3MoKSAmJiAhc2hvd24oJ3RpdGxlLW92ZXJsYXknKSAmJiAhKGF3YWl0IGFzaygnUmVwbGFjZSB0aGUgY3VycmVudCBnYW1lIHdpdGggdGhlIHNhdmVkIG9uZT8nLCAnTG9hZCBzYXZlZCBnYW1lJykpKSByZXR1cm47XG4gICAgc3RvcFJlY29yZGluZyh0cnVlKTtcbiAgICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgICBzZXRHYW1lKHgpO1xuICAgIGNsb3NlT3ZlcmxheXMoKTtcbiAgICBzYXZlKCk7XG4gICAgcmVmcmVzaCh0cnVlKTtcbiAgICB0b2FzdCgnU2F2ZWQgZ2FtZSBsb2FkZWQgXHUyMDE0IGNhcnJ5IG9uIScpO1xuICAgIGlmIChkLnRlc3QgJiYgZC50ZXN0LmV4cGVjdCkgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gYXNrKGAke2QudGVzdC50aXRsZX1cXG5cXG5FeHBlY3RlZDogJHtkLnRlc3QuZXhwZWN0fWAsICdTdGFydCB0ZXN0JyksIDMwMCk7XG4gIH0pO1xufVxuJCgnbS1sb2FkJykub25jbGljayA9IGxvYWRGbG93O1xuJCgnYnRuLWxvYWQyJykub25jbGljayA9IGxvYWRGbG93O1xuXG5mdW5jdGlvbiBwZXJzaXN0UmVjKCk6IHZvaWQge1xuICBsc1NldChLRVkucmVjLCB1aS5yZWMgPyBKU09OLnN0cmluZ2lmeSh1aS5yZWMpIDogbnVsbCk7XG59XG5mdW5jdGlvbiByZWNMYWJlbCgpOiB2b2lkIHtcbiAgJCgnbS1yZWMnKS50ZXh0Q29udGVudCA9IHVpLnJlYyA/IGBcdTIzRjkgU3RvcCByZWNvcmRpbmcgJiBzYXZlICgke3VpLnJlYy5ldmVudHMubGVuZ3RofSBzdGVwcylgIDogJ1x1MjNGQSBTdGFydCByZWNvcmRpbmcnO1xuICAkKCdyZWMtZG90JykuY2xhc3NMaXN0LnRvZ2dsZSgnb24nLCAhIXVpLnJlYyAmJiAhdWkucmVwbGF5KTtcbn1cbmZ1bmN0aW9uIHN0YXJ0UmVjb3JkaW5nKCk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgdWkucmVjID0geyBzdGFydGVkQXQ6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKSwgc3RhcnQ6IEUuY2xvbmUoZyksIGV2ZW50czogW10gfTtcbiAgcGVyc2lzdFJlYygpO1xuICByZWNMYWJlbCgpO1xuICB0b2FzdCgnXHUyM0ZBIFJlY29yZGluZyBzdGFydGVkJyk7XG59XG5mdW5jdGlvbiBzdG9wUmVjb3JkaW5nKHNpbGVudCA9IGZhbHNlKTogdm9pZCB7XG4gIGlmICghdWkucmVjKSByZXR1cm47XG4gIGNvbnN0IHIgPSB1aS5yZWM7XG4gIHVpLnJlYyA9IG51bGw7XG4gIHBlcnNpc3RSZWMoKTtcbiAgcmVjTGFiZWwoKTtcbiAgaWYgKCFyLmV2ZW50cy5sZW5ndGgpIHtcbiAgICBpZiAoIXNpbGVudCkgdG9hc3QoJ05vdGhpbmcgd2FzIHJlY29yZGVkJyk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGRvd25sb2FkSlNPTihcbiAgICB7IGFwcDogJ2RoYXlhbScsIHR5cGU6ICdyZWNvcmRpbmcnLCB2ZXJzaW9uOiAxLCByZWNvcmRlZEF0OiByLnN0YXJ0ZWRBdCwgc3RlcHM6IHIuZXZlbnRzLmxlbmd0aCwgc3RhcnQ6IHIuc3RhcnQsIGV2ZW50czogci5ldmVudHMgfSxcbiAgICBgZGhheWFtLTNkLXJlY29yZGluZy0ke3N0YW1wKCl9Lmpzb25gXG4gICk7XG4gIHRvYXN0KGBSZWNvcmRpbmcgc2F2ZWQgdG8gRG93bmxvYWRzICgke3IuZXZlbnRzLmxlbmd0aH0gc3RlcHMpYCk7XG59XG5mdW5jdGlvbiByZWNFdihlOiBSZWNFdmVudCk6IHZvaWQge1xuICBpZiAoIXVpLnJlYyB8fCB1aS5yZXBsYXkgfHwgIWcpIHJldHVybjtcbiAgdWkucmVjLmV2ZW50cy5wdXNoKGUpO1xuICBwZXJzaXN0UmVjKCk7XG4gIHJlY0xhYmVsKCk7XG4gIGlmIChnLm92ZXIpIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHN0b3BSZWNvcmRpbmcoKSwgMTUwMCk7XG59XG4kKCdtLXJlYycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGlmICh1aS5yZWMpIHN0b3BSZWNvcmRpbmcoKTtcbiAgZWxzZSBpZiAoZykgc3RhcnRSZWNvcmRpbmcoKTtcbiAgaGlkZSgnbWVudS1vdmVybGF5Jyk7XG59O1xuXG5jb25zdCBzbGVlcCA9IChtczogbnVtYmVyKSA9PiBuZXcgUHJvbWlzZTx2b2lkPigocikgPT4gd2luZG93LnNldFRpbWVvdXQociwgbXMpKTtcbmNvbnN0IGlkbGUgPSBhc3luYyAoKSA9PiB7XG4gIHdoaWxlIChidXN5KCkpIGF3YWl0IHNsZWVwKDQwKTtcbn07XG5mdW5jdGlvbiBwbGF5RmxvdygpOiB2b2lkIHtcbiAgY2hvb3NlRmlsZShhc3luYyAoZCkgPT4ge1xuICAgIGlmICghZCB8fCBkLmFwcCAhPT0gJ2RoYXlhbScpIHtcbiAgICAgIHRvYXN0KCdUaGF0IGlzIG5vdCBhIERoYXlhbSBmaWxlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChkLnR5cGUgIT09ICdyZWNvcmRpbmcnIHx8ICFBcnJheS5pc0FycmF5KGQuZXZlbnRzKSkge1xuICAgICAgdG9hc3QoJ1RoYXQgZmlsZSBpcyBhIHNhdmVkIGdhbWUgXHUyMDE0IHVzZSBcIkxvYWQgc2F2ZWQgZ2FtZVwiJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGVyciA9IHZhbGlkR2FtZShkLnN0YXJ0KTtcbiAgICBpZiAoZXJyKSB7XG4gICAgICB0b2FzdCgnQ2Fubm90IHBsYXk6ICcgKyBlcnIsIDQwMDApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoaW5Qcm9ncmVzcygpICYmICFzaG93bigndGl0bGUtb3ZlcmxheScpICYmICEoYXdhaXQgYXNrKCdQbGF5aW5nIHRoZSByZWNvcmRpbmcgd2lsbCByZXBsYWNlIHRoZSBjdXJyZW50IGdhbWUuJywgJ1BsYXkgcmVjb3JkaW5nJykpKSByZXR1cm47XG4gICAgc3RvcFJlY29yZGluZyh0cnVlKTtcbiAgICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgICBjbG9zZU92ZXJsYXlzKCk7XG4gICAgcGxheVJlY29yZGluZyhkKTtcbiAgfSk7XG59XG4kKCdtLXBsYXknKS5vbmNsaWNrID0gcGxheUZsb3c7XG4kKCdidG4tcGxheTInKS5vbmNsaWNrID0gcGxheUZsb3c7XG5jb25zdCBSID0geyBwYXVzZWQ6IGZhbHNlLCBzdG9wOiBmYWxzZSB9O1xuZnVuY3Rpb24gc2V0UGF1c2VJY29uKCk6IHZvaWQge1xuICAkKCdyLXBhdXNlJykudGV4dENvbnRlbnQgPSBSLnBhdXNlZCA/ICdcdTI1QjYnIDogJ1x1Mjc1QVx1Mjc1QSc7XG4gICQoJ3ItcGF1c2UnKS5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBSLnBhdXNlZCA/ICdQbGF5JyA6ICdQYXVzZScpO1xufVxuJCgnci1wYXVzZScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIFIucGF1c2VkID0gIVIucGF1c2VkO1xuICBzZXRQYXVzZUljb24oKTtcbn07XG4kKCdyLXN0b3AnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBSLnN0b3AgPSB0cnVlO1xuICBSLnBhdXNlZCA9IGZhbHNlO1xuICB0b2FzdCgnUmVwbGF5IHN0b3BwZWQgXHUyMDE0IHRoZSBnYW1lIHN0YXlzIGF0IHRoaXMgcG9pbnQnKTtcbn07XG5hc3luYyBmdW5jdGlvbiBwbGF5UmVjb3JkaW5nKGQ6IHsgc3RhcnQ6IEVuZ2luZUdhbWU7IGV2ZW50czogUmVjRXZlbnRbXSB9KTogUHJvbWlzZTx2b2lkPiB7XG4gIHNldEdhbWUoZC5zdGFydCk7XG4gIHVpLnJlcGxheSA9IHRydWU7XG4gIFIucGF1c2VkID0gZmFsc2U7XG4gIFIuc3RvcCA9IGZhbHNlO1xuICAkKCdzaGllbGQnKS5jbGFzc0xpc3QuYWRkKCdvbicpO1xuICAkKCdyYmFyJykuY2xhc3NMaXN0LmFkZCgnb24nKTtcbiAgc2V0UGF1c2VJY29uKCk7XG4gIHJlY0xhYmVsKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG4gIGF3YWl0IHNsZWVwKDkwMCk7XG4gIGNvbnN0IG4gPSBkLmV2ZW50cy5sZW5ndGg7XG4gIGxldCBvayA9IHRydWU7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgd2hpbGUgKFIucGF1c2VkICYmICFSLnN0b3ApIGF3YWl0IHNsZWVwKDEwMCk7XG4gICAgaWYgKFIuc3RvcCkgYnJlYWs7XG4gICAgJCgnci1pbmZvJykudGV4dENvbnRlbnQgPSBgXHUyNUI2IFJlcGxheSAke2kgKyAxfSAvICR7bn1gO1xuICAgIGlmICghKGF3YWl0IHJlcGxheVN0ZXAoZC5ldmVudHNbaV0pKSkge1xuICAgICAgb2sgPSBmYWxzZTtcbiAgICAgIHRvYXN0KGBSZWNvcmRpbmcgc3RvcHBlZCBhdCBzdGVwICR7aSArIDF9OiBpdCBkb2VzIG5vdCBtYXRjaCB0aGUgZ2FtZWAsIDUwMDApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGF3YWl0IGlkbGUoKTtcbiAgICBhd2FpdCBzbGVlcCg1MDApO1xuICB9XG4gIHVpLnJlcGxheSA9IGZhbHNlO1xuICAkKCdzaGllbGQnKS5jbGFzc0xpc3QucmVtb3ZlKCdvbicpO1xuICAkKCdyYmFyJykuY2xhc3NMaXN0LnJlbW92ZSgnb24nKTtcbiAgcmVjTGFiZWwoKTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG4gIGlmIChvayAmJiAhUi5zdG9wKSB7XG4gICAgdG9hc3QoJ1JlcGxheSBmaW5pc2hlZCBcdTIwMTQgeW91IGNhbiBjYXJyeSBvbiBwbGF5aW5nIGZyb20gaGVyZScpO1xuICAgIGlmIChnICYmIGcub3Zlcikgd2luZG93LnNldFRpbWVvdXQoc2hvd1dpbiwgNjAwKTtcbiAgfVxufVxuZnVuY3Rpb24gcmVwbGF5U3RlcChlOiBSZWNFdmVudCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuICByZXR1cm4gbmV3IFByb21pc2UoKHJlcykgPT4ge1xuICAgIGNvbnN0IGdnID0gZztcbiAgICBpZiAoIWdnKSByZXR1cm4gcmVzKGZhbHNlKTtcbiAgICBpZiAoZS5rID09PSAncm9sbCcpIHtcbiAgICAgIGlmICghKEUuY2FuUm9sbChnZykgfHwgZ2cucGhhc2UgPT09ICdyb2xsaW5nJykpIHJldHVybiByZXMoZmFsc2UpO1xuICAgICAgY29uc3QgciA9IHsgYTogZS5hID8/IDAsIGI6IGUuYiA/PyAwLCB2OiAoZS52ID8/IDEyKSBhcyBUaHJvdyB9O1xuICAgICAgdWkucm9sbGluZyA9IHRydWU7XG4gICAgICBjbGVhclNlbCgpO1xuICAgICAgdWkubGFzdFJvbGwgPSBudWxsO1xuICAgICAgcmVmcmVzaCgpO1xuICAgICAgcm9sbERpY2UociwgKCkgPT4ge1xuICAgICAgICBhZnRlclJvbGwocik7XG4gICAgICAgIHJlcyh0cnVlKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAnbW92ZScpIHtcbiAgICAgIHVpLnNlbFRocm93ID0gZS50ID8/IG51bGw7XG4gICAgICByZWZyZXNoKCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGNvbnN0IGV2ID0gRS5kb01vdmUoZ2csIGUuZnJvbSA/PyAwLCBlLnQgYXMgVGhyb3cpO1xuICAgICAgICB1aS5zZWxUaHJvdyA9IG51bGw7XG4gICAgICAgIGlmICghZXYpIHJldHVybiByZXMoZmFsc2UpO1xuICAgICAgICBhZnRlck1vdmUoZXYpO1xuICAgICAgICByZXModHJ1ZSk7XG4gICAgICB9LCA0NTApO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAnam9kdScpIHtcbiAgICAgIGNvbnN0IGNvbWJvID0gZS5jb21ibyB8fCBbXTtcbiAgICAgIHRvYXN0KGBKb2R1OiAke2NvbWJvLmpvaW4oJyArICcpfSBcdTIxOTIgJHtjb21iby5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKSAvIDJ9IHN0ZXBzYCwgMTQwMCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGNvbnN0IGV2ID0gRS5kb0pvZHUoZ2csIGUuZnJvbSA/PyAwLCBjb21ibyk7XG4gICAgICAgIGlmICghZXYpIHJldHVybiByZXMoZmFsc2UpO1xuICAgICAgICBhZnRlck1vdmUoZXYpO1xuICAgICAgICByZXModHJ1ZSk7XG4gICAgICB9LCA0NTApO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAnYWxsNicpIHtcbiAgICAgIGNvbnN0IHNlYXQgPSBFLmN1cihnZykuc2VhdDtcbiAgICAgIGNvbnN0IGV2ID0gRS5kb0FsbDYoZ2cpO1xuICAgICAgaWYgKCFldikgcmV0dXJuIHJlcyhmYWxzZSk7XG4gICAgICBhdWRpby5wbGF5KCdwYXpodXRoYWwnLCAwLjgpO1xuICAgICAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgMCwgMHhmZmUwNjYsIDI4KTtcbiAgICAgIHRvYXN0KCdBbGwgNiBjb2lucyBhcmUgb3V0IScpO1xuICAgICAgcmVmcmVzaCgpO1xuICAgICAgcmVzKHRydWUpO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAndW5kbycpIHtcbiAgICAgIHRvYXN0KCdcdTIxQjYgVW5kbycsIDkwMCk7XG4gICAgICByZXMoRS51bmRvKGdnKSk7XG4gICAgICByZWZyZXNoKCk7XG4gICAgfSBlbHNlIGlmIChlLmsgPT09ICdyZWRvJykge1xuICAgICAgdG9hc3QoJ1JlZG8gXHUyMUI3JywgOTAwKTtcbiAgICAgIHJlcyhFLnJlZG8oZ2cpKTtcbiAgICAgIHJlZnJlc2goKTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ25leHQnKSB7XG4gICAgICBjb25zdCBva2sgPSBFLm5leHQoZ2cpO1xuICAgICAgdWkubGFzdFJvbGwgPSBudWxsO1xuICAgICAgdHVybk51bWJlcisrO1xuICAgICAgcmVmcmVzaCgpO1xuICAgICAgcmVzKG9rayk7XG4gICAgfSBlbHNlIHJlcyhmYWxzZSk7XG4gIH0pO1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIHBob25lIGJhY2sgYnV0dG9uOiBjb25maXJtIGJlZm9yZSBsZWF2aW5nIC0tLS0tLS0tLS0tLS0tLS1cbmxldCBiYWNrQXJtZWQgPSBmYWxzZTtcbmxldCBsZWF2aW5nID0gZmFsc2U7XG5mdW5jdGlvbiBhcm1CYWNrKCk6IHZvaWQge1xuICBpZiAoIWJhY2tBcm1lZCAmJiAhbGVhdmluZyAmJiAhc2hvd24oJ2V4aXQtb3ZlcmxheScpKSB7XG4gICAgdHJ5IHtcbiAgICAgIGhpc3RvcnkucHVzaFN0YXRlKHsgZGhheWFtM2Q6IDEgfSwgJycpO1xuICAgICAgYmFja0FybWVkID0gdHJ1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8qIGlnbm9yZSAqL1xuICAgIH1cbiAgfVxufVxuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBhcm1CYWNrLCB0cnVlKTtcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb3BzdGF0ZScsICgpID0+IHtcbiAgYmFja0FybWVkID0gZmFsc2U7XG4gIGlmIChsZWF2aW5nKSByZXR1cm47XG4gIGNvbnN0IHRvcCA9IFsnYXNrLW92ZXJsYXknLCAncGF3bi1vdmVybGF5JywgJ3BpY2stb3ZlcmxheScsICdqb2R1LW92ZXJsYXknLCAnaGlzdC1vdmVybGF5JywgJ3J1bGVzLW92ZXJsYXknLCAnbWVudS1vdmVybGF5J10uZmluZChzaG93bik7XG4gIGlmICh0b3AgPT09ICdhc2stb3ZlcmxheScpIHtcbiAgICAkKCdhc2stbm8nKS5jbGljaygpO1xuICAgIGFybUJhY2soKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHNob3duKCdleGl0LW92ZXJsYXknKSkgcmV0dXJuOyAvLyBzZWNvbmQgYmFjayB3aGlsZSBhc2tpbmc6IGxldCB0aGUgYXBwIGNsb3NlXG4gIGlmICh0b3AgPT09ICdydWxlcy1vdmVybGF5JyB8fCB0b3AgPT09ICdoaXN0LW92ZXJsYXknKSB7XG4gICAgY2xvc2VJbmZvKHRvcCk7XG4gICAgYXJtQmFjaygpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodG9wKSB7XG4gICAgaGlkZSh0b3ApO1xuICAgIGFybUJhY2soKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHVpLnJlcGxheSAmJiAhUi5wYXVzZWQpIHtcbiAgICBSLnBhdXNlZCA9IHRydWU7XG4gICAgc2V0UGF1c2VJY29uKCk7XG4gIH1cbiAgc2hvdygnZXhpdC1vdmVybGF5Jyk7IC8vIG5vdCByZS1hcm1lZDogcHJlc3NpbmcgYmFjayBhZ2FpbiBsZWF2ZXNcbn0pO1xuJCgnZXgtc3RheScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGhpZGUoJ2V4aXQtb3ZlcmxheScpO1xuICBhcm1CYWNrKCk7XG59O1xuJCgnZXgtbGVhdmUnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBzYXZlKCk7XG4gIGxlYXZpbmcgPSB0cnVlO1xuICBoaWRlKCdleGl0LW92ZXJsYXknKTtcbiAgaWYgKGZzRWwoKSkgZXhpdEZ1bGwoKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cuY2xvc2UoKTtcbiAgfSBjYXRjaCB7XG4gICAgLyogaWdub3JlICovXG4gIH1cbiAgc2hvdygnYnllLW92ZXJsYXknKTtcbn07XG4kKCdieWUtb3ZlcmxheScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGxlYXZpbmcgPSBmYWxzZTtcbiAgaGlkZSgnYnllLW92ZXJsYXknKTtcbiAgYXJtQmFjaygpO1xufTtcblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBzZXR1cCAtLS0tLS0tLS0tLS0tLS0tXG4vLyAyXHUyMDEzNCBwbGF5ZXJzOyBQbGF5ZXIgMSBib3R0b20sIHRoZW4gY2xvY2t3aXNlOyBlYWNoIHBpY2tzIG9uZSBvZiB0aGUgMTAgcGF3bnMgKG5vIHR3byB0aGUgc2FtZSlcbmNvbnN0IFNFQVRNQVA6IFJlY29yZDxudW1iZXIsIG51bWJlcltdPiA9IHsgMjogWzAsIDJdLCAzOiBbMCwgMSwgMl0sIDQ6IFswLCAxLCAyLCAzXSB9O1xuY29uc3QgU0lERSA9IFsnYm90dG9tJywgJ2xlZnQnLCAndG9wJywgJ3JpZ2h0J107XG5pbnRlcmZhY2UgU2VhdFN0IHtcbiAgY29sb3I6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBhdXRvOiBib29sZWFuO1xufVxubGV0IHNlYXRzU3Q6IHsgY291bnQ6IG51bWJlcjsgc2VhdHM6IFNlYXRTdFtdIH0gPSBsb2FkU2VhdHMoKTtcbmZ1bmN0aW9uIGxvYWRTZWF0cygpOiB7IGNvdW50OiBudW1iZXI7IHNlYXRzOiBTZWF0U3RbXSB9IHtcbiAgbGV0IHM6IHsgY291bnQ6IG51bWJlcjsgc2VhdHM6IFNlYXRTdFtdIH0gfCBudWxsID0gbnVsbDtcbiAgdHJ5IHtcbiAgICBzID0gSlNPTi5wYXJzZShsc0dldChLRVkuc2V0dXApIHx8ICdudWxsJyk7XG4gIH0gY2F0Y2gge1xuICAgIHMgPSBudWxsO1xuICB9XG4gIGlmICghcyB8fCAhQXJyYXkuaXNBcnJheShzLnNlYXRzKSB8fCBzLnNlYXRzLmxlbmd0aCAhPT0gNClcbiAgICBzID0geyBjb3VudDogNCwgc2VhdHM6IEUuQ09MT1JTLm1hcCgoYykgPT4gKHsgY29sb3I6IGMsIG5hbWU6IE5BTUVTW2NdLCBhdXRvOiBmYWxzZSB9KSkgfTtcbiAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBzdCA9IHM7XG4gIHN0LnNlYXRzLmZvckVhY2goKHgpID0+IHtcbiAgICBpZiAoIUUuQUxMX0NPTE9SUy5pbmNsdWRlcyh4LmNvbG9yKSB8fCBzZWVuLmhhcyh4LmNvbG9yKSlcbiAgICAgIHguY29sb3IgPSBFLkFMTF9DT0xPUlMuZmluZCgoYykgPT4gIXNlZW4uaGFzKGMpICYmICFzdC5zZWF0cy5zb21lKCh5KSA9PiB5ICE9PSB4ICYmIHkuY29sb3IgPT09IGMpKSB8fCAnYW1iZXInO1xuICAgIHNlZW4uYWRkKHguY29sb3IpO1xuICAgIHgubmFtZSA9IFN0cmluZyh4Lm5hbWUgPz8gJycpO1xuICAgIHguYXV0byA9ICEheC5hdXRvO1xuICB9KTtcbiAgc3QuY291bnQgPSBNYXRoLm1pbig0LCBNYXRoLm1heCgyLCArc3QuY291bnQgfHwgNCkpO1xuICByZXR1cm4gc3Q7XG59XG5mdW5jdGlvbiBzYXZlU2VhdHMoKTogdm9pZCB7XG4gIGxzU2V0KEtFWS5zZXR1cCwgSlNPTi5zdHJpbmdpZnkoc2VhdHNTdCkpO1xufVxuY29uc3QgaXNEZWZhdWx0TmFtZSA9IChuOiBzdHJpbmcpID0+ICFuIHx8IE9iamVjdC52YWx1ZXMoTkFNRVMpLmluY2x1ZGVzKG4pIHx8IG4gPT09ICdHb2xkJyB8fCBuID09PSAnRGlhbW9uZCc7XG5mdW5jdGlvbiBkcmF3U2VhdHMoKTogdm9pZCB7XG4gICQoJ3BsYXllci1jb3VudC1yb3cnKVxuICAgIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNvdW50LWJ0bicpXG4gICAgLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTnVtYmVyKGIuZGF0YXNldC5jb3VudCkgPT09IHNlYXRzU3QuY291bnQpKTtcbiAgY29uc3QgYm94ID0gJCgnc2VhdC1saXN0Jyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgc2VhdHNTdC5zZWF0cy5zbGljZSgwLCBzZWF0c1N0LmNvdW50KS5mb3JFYWNoKChzdCwgaykgPT4ge1xuICAgIGNvbnN0IGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBkLmNsYXNzTmFtZSA9ICdzZWF0LXJvdyc7XG4gICAgZC5zdHlsZS5nYXAgPSAnOHB4JztcbiAgICBkLmlubmVySFRNTCA9XG4gICAgICBgPHNwYW4gY2xhc3M9XCJzZWF0LW5vXCI+UGxheWVyICR7ayArIDF9PGJyPjxzbWFsbD4ke1NJREVbU0VBVE1BUFtzZWF0c1N0LmNvdW50XVtrXV19PC9zbWFsbD48L3NwYW4+YCArXG4gICAgICBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJnZW0tYnRuXCIgdGl0bGU9XCJDaGFuZ2UgcGF3biAoJHtOQU1FU1tzdC5jb2xvcl19KVwiPjxpbWcgc3JjPVwiJHtjb2luU3JjKHN0LmNvbG9yKX1cIiBhbHQ9XCIke05BTUVTW3N0LmNvbG9yXX1cIj48L2J1dHRvbj5gICtcbiAgICAgIGA8aW5wdXQgdHlwZT1cInRleHRcIiBtYXhsZW5ndGg9XCIxNFwiIHZhbHVlPVwiJHtlc2Moc3QubmFtZSl9XCIgYXJpYS1sYWJlbD1cIk5hbWUgb2YgcGxheWVyICR7ayArIDF9XCI+YCArXG4gICAgICBgPGxhYmVsIGNsYXNzPVwiYm90LWJveFwiIHRpdGxlPVwiQ29tcHV0ZXIgcGxheWVyXCI+JHtCT1R9PGlucHV0IHR5cGU9XCJjaGVja2JveFwiICR7c3QuYXV0byA/ICdjaGVja2VkJyA6ICcnfT48L2xhYmVsPmA7XG4gICAgKGQucXVlcnlTZWxlY3RvcignLmdlbS1idG4nKSBhcyBIVE1MRWxlbWVudCkub25jbGljayA9ICgpID0+IG9wZW5QYXduUGlja2VyKGspO1xuICAgIChkLnF1ZXJ5U2VsZWN0b3IoJ2lucHV0W3R5cGU9dGV4dF0nKSBhcyBIVE1MSW5wdXRFbGVtZW50KS5vbmlucHV0ID0gKGV2KSA9PiB7XG4gICAgICBzdC5uYW1lID0gKGV2LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS52YWx1ZTtcbiAgICAgIHNhdmVTZWF0cygpO1xuICAgIH07XG4gICAgKGQucXVlcnlTZWxlY3RvcignaW5wdXRbdHlwZT1jaGVja2JveF0nKSBhcyBIVE1MSW5wdXRFbGVtZW50KS5vbmNoYW5nZSA9IChldikgPT4ge1xuICAgICAgc3QuYXV0byA9IChldi50YXJnZXQgYXMgSFRNTElucHV0RWxlbWVudCkuY2hlY2tlZDtcbiAgICAgIHNhdmVTZWF0cygpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGQpO1xuICB9KTtcbn1cbmZ1bmN0aW9uIG9wZW5QYXduUGlja2VyKGs6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBncmlkID0gJCgncGF3bi1ncmlkJyk7XG4gIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IHVzZWQgPSBzZWF0c1N0LnNlYXRzLnNsaWNlKDAsIHNlYXRzU3QuY291bnQpLm1hcCgocywgaSkgPT4gKGkgPT09IGsgPyBudWxsIDogcy5jb2xvcikpO1xuICBFLkFMTF9DT0xPUlMuZm9yRWFjaCgoYykgPT4ge1xuICAgIGNvbnN0IG93bmVyID0gdXNlZC5pbmRleE9mKGMpO1xuICAgIGNvbnN0IG8gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBvLmNsYXNzTmFtZSA9ICdwYXduLW9wdCcgKyAoc2VhdHNTdC5zZWF0c1trXS5jb2xvciA9PT0gYyA/ICcgc2VsJyA6ICcnKSArIChvd25lciA+PSAwID8gJyB0YWtlbicgOiAnJyk7XG4gICAgby5pbm5lckhUTUwgPVxuICAgICAgYDxpbWcgY2xhc3M9XCJnZW0tYmlnXCIgc3JjPVwiJHtjb2luU3JjKGMpfVwiIGFsdD1cIlwiPjxzcGFuPiR7TkFNRVNbY119PC9zcGFuPmAgK1xuICAgICAgKG93bmVyID49IDAgPyBgPHNtYWxsPiR7ZXNjKHNlYXRzU3Quc2VhdHNbb3duZXJdLm5hbWUgfHwgTkFNRVNbY10pfTwvc21hbGw+YCA6ICcnKTtcbiAgICBpZiAob3duZXIgPCAwKVxuICAgICAgby5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgICBjb25zdCBzdCA9IHNlYXRzU3Quc2VhdHNba107XG4gICAgICAgIGNvbnN0IGhpZGRlblNlYXQgPSBzZWF0c1N0LnNlYXRzLmZpbmRJbmRleCgocywgaSkgPT4gaSA+PSBzZWF0c1N0LmNvdW50ICYmIHMuY29sb3IgPT09IGMpO1xuICAgICAgICBpZiAoaGlkZGVuU2VhdCA+PSAwKSB7XG4gICAgICAgICAgc2VhdHNTdC5zZWF0c1toaWRkZW5TZWF0XS5jb2xvciA9IHN0LmNvbG9yO1xuICAgICAgICAgIGlmIChpc0RlZmF1bHROYW1lKHNlYXRzU3Quc2VhdHNbaGlkZGVuU2VhdF0ubmFtZSkpIHNlYXRzU3Quc2VhdHNbaGlkZGVuU2VhdF0ubmFtZSA9IE5BTUVTW3N0LmNvbG9yXTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoaXNEZWZhdWx0TmFtZShzdC5uYW1lKSkgc3QubmFtZSA9IE5BTUVTW2NdO1xuICAgICAgICBzdC5jb2xvciA9IGM7XG4gICAgICAgIHNhdmVTZWF0cygpO1xuICAgICAgICBkcmF3U2VhdHMoKTtcbiAgICAgICAgaGlkZSgncGF3bi1vdmVybGF5Jyk7XG4gICAgICB9O1xuICAgIGdyaWQuYXBwZW5kQ2hpbGQobyk7XG4gIH0pO1xuICBzaG93KCdwYXduLW92ZXJsYXknKTtcbn1cbiQoJ3Bhd24tY2xvc2UnKS5vbmNsaWNrID0gKCkgPT4gaGlkZSgncGF3bi1vdmVybGF5Jyk7XG4kKCdwbGF5ZXItY291bnQtcm93JylcbiAgLnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEJ1dHRvbkVsZW1lbnQ+KCcuY291bnQtYnRuJylcbiAgLmZvckVhY2goKGJ0bikgPT5cbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNDUpO1xuICAgICAgc2VhdHNTdC5jb3VudCA9IE51bWJlcihidG4uZGF0YXNldC5jb3VudCk7XG4gICAgICBzYXZlU2VhdHMoKTtcbiAgICAgIGRyYXdTZWF0cygpO1xuICAgIH0pXG4gICk7XG5mdW5jdGlvbiBvcGVuU2V0dXAoKTogdm9pZCB7XG4gIHNlYXRzU3QgPSBsb2FkU2VhdHMoKTtcbiAgZHJhd1NlYXRzKCk7XG4gIGxldCBoYXNTYXZlID0gZmFsc2U7XG4gIHRyeSB7XG4gICAgY29uc3QgcyA9IEpTT04ucGFyc2UobHNHZXQoS0VZLnNhdmUpIHx8ICdudWxsJyk7XG4gICAgaGFzU2F2ZSA9ICEhKHMgJiYgIXMub3Zlcik7XG4gIH0gY2F0Y2gge1xuICAgIGhhc1NhdmUgPSBmYWxzZTtcbiAgfVxuICAkKCdidG4tcmVzdW1lJykuc3R5bGUuZGlzcGxheSA9IGhhc1NhdmUgPyAnYmxvY2snIDogJ25vbmUnO1xuICAkKCdodWQtcm9vdCcpLnN0eWxlLmRpc3BsYXkgPSAnbm9uZSc7XG4gIHNjZW5lM2Quc2V0VGl0bGVNb2RlKHRydWUpO1xuICBzaG93KCd0aXRsZS1vdmVybGF5Jyk7XG4gIHJlZnJlc2goKTtcbn1cbmZ1bmN0aW9uIHN0YXJ0R2FtZShyYW5kb206IGJvb2xlYW4pOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIHNhdmVTZWF0cygpO1xuICBpZiAodWkucmVjKSBzdG9wUmVjb3JkaW5nKCk7XG4gIGNvbnN0IG1hcCA9IFNFQVRNQVBbc2VhdHNTdC5jb3VudF07XG4gIGNvbnN0IHNlYXRzSW4gPSBzZWF0c1N0LnNlYXRzLnNsaWNlKDAsIHNlYXRzU3QuY291bnQpLm1hcCgoc3QsIGspID0+ICh7XG4gICAgc2VhdDogbWFwW2tdLFxuICAgIG5hbWU6IChzdC5uYW1lIHx8ICcnKS50cmltKCkgfHwgTkFNRVNbc3QuY29sb3JdLFxuICAgIGNvbG9yOiBzdC5jb2xvcixcbiAgICBhdXRvOiAhIXN0LmF1dG8sXG4gIH0pKTtcbiAgY29uc3QgbmcgPSByYW5kb20gPyByYW5kb21HYW1lKHNlYXRzSW4pIDogRS5uZXdHYW1lKHNlYXRzSW4pO1xuICBuZy5wbGF5ZXJzLmZvckVhY2goKHApID0+IHtcbiAgICBjb25zdCBzdCA9IHNlYXRzSW4uZmluZCgoeCkgPT4geC5zZWF0ID09PSBwLnNlYXQpITtcbiAgICBwLmF1dG8gPSBzdC5hdXRvO1xuICAgIHAuY29sb3IgPSBzdC5jb2xvcjtcbiAgfSk7XG4gIHNldEdhbWUobmcpO1xuICBpZiAocmFuZG9tKSB0b2FzdCgnXHVEODNDXHVERkIyIFJhbmRvbSBib2FyZCBcdTIwMTQgbm9ib2R5IGhhcyBkb25lIGEgVmV0dHVkaGFsIHlldCcpO1xuICBjbG9zZU92ZXJsYXlzKCk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCh0cnVlKTtcbiAgaWYgKCQ8SFRNTElucHV0RWxlbWVudD4oJ3JlYy1uZXcnKS5jaGVja2VkKSBzdGFydFJlY29yZGluZygpO1xufVxuJCgnYnRuLXN0YXJ0LWdhbWUnKS5vbmNsaWNrID0gKCkgPT4gc3RhcnRHYW1lKGZhbHNlKTtcbiQoJ2J0bi1yYW5kb20tZ2FtZScpLm9uY2xpY2sgPSAoKSA9PiBzdGFydEdhbWUodHJ1ZSk7XG4kKCdidG4tcmVzdW1lJykub25jbGljayA9ICgpID0+IHtcbiAgbGV0IHg6IEVuZ2luZUdhbWUgfCBudWxsID0gbnVsbDtcbiAgdHJ5IHtcbiAgICB4ID0gSlNPTi5wYXJzZShsc0dldChLRVkuc2F2ZSkgfHwgJ251bGwnKTtcbiAgfSBjYXRjaCB7XG4gICAgeCA9IG51bGw7XG4gIH1cbiAgaWYgKCF4IHx8IHZhbGlkR2FtZSh4KSkge1xuICAgIHRvYXN0KCdUaGUgc2F2ZWQgZ2FtZSBjb3VsZCBub3QgYmUgcmVhZCcpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAoeC5waGFzZSA9PT0gJ3JvbGxpbmcnKSB4LnBoYXNlID0geC5yb3VuZC5sZW5ndGggPyAncm9sbGluZycgOiAncm9sbCc7XG4gIHNldEdhbWUoeCk7XG4gIGNsb3NlT3ZlcmxheXMoKTtcbiAgcmVmcmVzaCh0cnVlKTtcbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0ga2V5Ym9hcmQgKGRlc2t0b3ApIC0tLS0tLS0tLS0tLS0tLS1cbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgaWYgKCFnIHx8IG92ZXJsYXlPcGVuKCkgfHwgdWkucmVwbGF5IHx8IGF1dG9UdXJuKCkpIHJldHVybjtcbiAgY29uc3QgdCA9IGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50O1xuICBpZiAodCAmJiAodC50YWdOYW1lID09PSAnSU5QVVQnIHx8IHQudGFnTmFtZSA9PT0gJ1RFWFRBUkVBJykpIHJldHVybjtcbiAgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBodW1hblJvbGwoKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdFbnRlcicgJiYgRS5jYW5OZXh0KGcpICYmICFidXN5SGFyZCgpKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGRvTmV4dCgpO1xuICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVonICYmIChlLmN0cmxLZXkgfHwgZS5tZXRhS2V5KSAmJiAhYnVzeUhhcmQoKSkge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBpZiAoZS5zaGlmdEtleSkgZG9SZWRvKCk7XG4gICAgZWxzZSBkb1VuZG8oKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlZJyAmJiAoZS5jdHJsS2V5IHx8IGUubWV0YUtleSkgJiYgIWJ1c3lIYXJkKCkpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgZG9SZWRvKCk7XG4gIH1cbn0pO1xud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKCkgPT4gYXVkaW8udW5sb2NrKCksIHsgb25jZTogdHJ1ZSB9KTtcblxuLy8gLS0tLS0tLS0tLS0tLS0tLSB0ZXN0IC8gYXV0b21hdGlvbiBoYW5kbGUgLS0tLS0tLS0tLS0tLS0tLVxuZnVuY3Rpb24gc3luY1dpbmRvd0dhbWVTdGF0ZSgpOiB2b2lkIHtcbiAgaWYgKCF3aW5kb3cuZ2FtZSB8fCAhZykgcmV0dXJuO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IHdpbm5lciA9IGcub3ZlciAmJiBnLnJhbmtzLmxlbmd0aCA/IGcucGxheWVycy5maW5kSW5kZXgoKHEpID0+IHEuc2VhdCA9PT0gZyEucmFua3NbMF0pIDogLTE7XG4gIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgIHNjcmVlbjogc2NyZWVuKCksXG4gICAgc2NvcmU6IGcucGxheWVyc1swXS5jb2lucy5maWx0ZXIoKGMpID0+IGMgPT09IEUuRE9ORSkubGVuZ3RoLFxuICAgIGxpdmVzOiA2LFxuICAgIHBsYXllcjoge1xuICAgICAgaW5kZXg6IGcudHVybixcbiAgICAgIG5hbWU6IHAubmFtZSxcbiAgICAgIHBoYXNlOiBnLm92ZXIgPyAnZ2FtZW92ZXInIDogKEUuY2FuUm9sbChnKSB8fCBnLnBoYXNlID09PSAncm9sbGluZycpID8gJ3JvbGxpbmcnIDogJ21vdmluZycsXG4gICAgICBmaW5pc2hlZDogcC5jb2lucy5maWx0ZXIoKGMpID0+IGMgPT09IEUuRE9ORSkubGVuZ3RoLFxuICAgICAgdGhyb3dzUmVtYWluaW5nOiBFLnRhbGx5VG90YWwoZy50YWxseSksXG4gICAgfSxcbiAgICB0dXJuTnVtYmVyLFxuICAgIHdpbm5lckluZGV4OiB3aW5uZXIgPj0gMCA/IHdpbm5lciA6IG51bGwsXG4gIH07XG59XG5cbmZ1bmN0aW9uIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgaWYgKHBhdXNlZCkgcmV0dXJuO1xuICBpZiAoZnhQZW5kaW5nKSB7XG4gICAgZnhQZW5kaW5nLnQgLT0gZHQ7XG4gICAgaWYgKGZ4UGVuZGluZy50IDw9IDApIHtcbiAgICAgIGNvbnN0IGYgPSBmeFBlbmRpbmcuZm47XG4gICAgICBmeFBlbmRpbmcgPSBudWxsO1xuICAgICAgZigpO1xuICAgIH1cbiAgfVxuICBzdGVwQUkoZHQpO1xuICBzY2VuZTNkLnVwZGF0ZShkdCk7XG4gIGNvbnN0IGIgPSBidXN5SGFyZCgpO1xuICBpZiAodWkud2FzQnVzeSAmJiAhYikgcmVmcmVzaCgpOyAvLyBwYXducyBmaW5pc2hlZCBzbGlkaW5nOiBzaG93IHRoZSBuZXh0IGNob2ljZXNcbiAgdWkud2FzQnVzeSA9IGI7XG59XG5cbndpbmRvdy5nYW1lID0ge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICBzY29yZTogMCxcbiAgICBsaXZlczogNixcbiAgICBwbGF5ZXI6IHsgaW5kZXg6IDAsIG5hbWU6ICcnLCBwaGFzZTogJ3JvbGxpbmcnLCBmaW5pc2hlZDogMCwgdGhyb3dzUmVtYWluaW5nOiAwIH0sXG4gICAgdHVybk51bWJlcjogMSxcbiAgICB3aW5uZXJJbmRleDogbnVsbCxcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbSA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW0gPiAxZS02KSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbSk7XG4gICAgICBzdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICByZW0gLT0gZHQ7XG4gICAgfVxuICB9LFxuICBwYXVzZSgpIHtcbiAgICBwYXVzZWQgPSB0cnVlO1xuICB9LFxuICByZXN1bWUoKSB7XG4gICAgcGF1c2VkID0gZmFsc2U7XG4gIH0sXG4gIHJvbGxEaWNlKCkge1xuICAgIGh1bWFuUm9sbCgpO1xuICB9LFxuICBzdGFydE1hdGNoKCkge1xuICAgIHNlYXRzU3QgPSBsb2FkU2VhdHMoKTtcbiAgICBzdGFydEdhbWUoZmFsc2UpO1xuICB9LFxufTtcbih3aW5kb3cgYXMgYW55KS5fX2RoYXlhbTNkID0ge1xuICBnZXQgZygpIHtcbiAgICByZXR1cm4gZztcbiAgfSxcbiAgc2V0IGcodjogRW5naW5lR2FtZSB8IG51bGwpIHtcbiAgICBpZiAoIXYpIHJldHVybjtcbiAgICBzZXRHYW1lKHYpO1xuICAgIHJlZnJlc2godHJ1ZSk7XG4gIH0sXG4gIEUsXG4gIHVpLFxuICByZWZyZXNoLFxufTtcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbG9hZFNldHRpbmcoJ2RoYXlhbV9tdXRlZCcpLnRoZW4oKHZhbCkgPT4ge1xuICAgIGlmICh2YWwgPT09ICcxJykge1xuICAgICAgYXVkaW8uc2V0TXV0ZWQodHJ1ZSk7XG4gICAgICAkKCdidG4tYXVkaW8nKS50ZXh0Q29udGVudCA9ICdcdUQ4M0RcdUREMDcnO1xuICAgIH1cbiAgfSk7XG4gIHJlY0xhYmVsKCk7XG4gIGJvYXJkTGFiZWwoKTtcbiAgYXdhaXQgc2NlbmUzZC5sb2FkTW9kZWxzKCk7XG4gIGcgPSBnIHx8IEUubmV3R2FtZShbMCwgMSwgMiwgM10ubWFwKChrKSA9PiAoeyBzZWF0OiBrLCBuYW1lOiBOQU1FU1tFLkNPTE9SU1trXV0gfSkpKTtcbiAgb3BlblNldHVwKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG5cbiAgY29uc3QgdGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcbiAgZnVuY3Rpb24gYW5pbWF0ZSh0aW1lOiBudW1iZXIpIHtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoYW5pbWF0ZSk7XG4gICAgdGltZXIudXBkYXRlKHRpbWUpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4odGltZXIuZ2V0RGVsdGEoKSwgMC4wNSk7XG4gICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHNjZW5lM2QucmVuZGVyKCk7XG4gIH1cbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGFuaW1hdGUpO1xufVxuXG5ib290KCkuY2F0Y2goKGVycikgPT4ge1xuICBjb25zb2xlLmVycm9yKCdGYWlsZWQgdG8gYm9vdCBEaGF5YW0gM0Q6JywgZXJyKTtcbn0pO1xuIiwgIi8qXG4gKiBEaGF5YW0gM0QgcnVsZXMgPSB0aGUgMkQgZ2FtZSdzIHJ1bGVzIGVuZ2luZSAoc3JjL2RoYXlhbTJkL2VuZ2luZS5qcywgY29waWVkIHVuY2hhbmdlZFxuICogZnJvbSBnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0pLiBUaGlzIGZpbGUgb25seSB0dXJucyB0aGUgZW5naW5lJ3MgZ2FtZSBpbnRvIHRoZSB2aWV3IHRoZVxuICogM0Qgc2NlbmUgZHJhd3MsIGFuZCB3b3JrcyBvdXQgd2hpY2ggcGF3bnMgdGhlIHBsYXllciBtYXkgdGFwLlxuICovXG5pbXBvcnQgRSwgeyBFbmdpbmVHYW1lLCBFbmdpbmVQbGF5ZXIsIFRocm93IH0gZnJvbSAnLi9kaGF5YW0yZC9lbmdpbmUuanMnO1xuaW1wb3J0IHsgR2FtZVN0YXRlLCBHZW1Db2xvcklkLCBHRU1fUEFMRVRURVMsIE1vdmVPcHRpb24sIFBpZWNlLCBQbGF5ZXJTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgeyBFIH07XG5leHBvcnQgdHlwZSB7IEVuZ2luZUdhbWUsIEVuZ2luZVBsYXllciwgVGhyb3cgfTtcblxuZXhwb3J0IGNvbnN0IE5BTUVTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBhbWJlcjogJ0FtYmVyJywgYmx1ZTogJ0JsdWUnLCByZWQ6ICdSZWQnLCBncmVlbjogJ0dyZWVuJywgZGlhbW9uZDogJ1RvcGF6JywgLy8gaWQgc3RheXMgJ2RpYW1vbmQnIHNvIDJEIHNhdmUgZmlsZXMgc3RpbGwgbG9hZFxuICBwZWFybDogJ1BlYXJsJywgYmxhY2s6ICdCbGFjaycsIHZpb2xldDogJ1Zpb2xldCcsIHBpbms6ICdQaW5rJywgbGF2ZW5kZXI6ICdMYXZlbmRlcicsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2VtT2YoY29sb3I6IHN0cmluZyk6IEdlbUNvbG9ySWQge1xuICByZXR1cm4gKGNvbG9yIGluIEdFTV9QQUxFVFRFUyA/IGNvbG9yIDogJ2FtYmVyJykgYXMgR2VtQ29sb3JJZDtcbn1cblxuZXhwb3J0IGNvbnN0IHBpZWNlSWQgPSAocGk6IG51bWJlciwgY2k6IG51bWJlcik6IHN0cmluZyA9PiBgcCR7cGl9X2Mke2NpfWA7XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZVBpZWNlSWQoaWQ6IHN0cmluZyk6IHsgcGk6IG51bWJlcjsgY2k6IG51bWJlciB9IHtcbiAgY29uc3QgbSA9IC9ecChcXGQrKV9jKFxcZCspJC8uZXhlYyhpZCk7XG4gIHJldHVybiBtID8geyBwaTogK21bMV0sIGNpOiArbVsyXSB9IDogeyBwaTogLTEsIGNpOiAtMSB9O1xufVxuXG4vKiogVGhlIHBpZWNlcyBkcmF3biBmb3Igb25lIGVuZ2luZSBnYW1lLiBBIEpvZHUgaXMgZHJhd24gb25jZSwgb24gaXRzIGxvd2VyLW51bWJlcmVkIGNvaW4uICovXG5leHBvcnQgZnVuY3Rpb24gdG9WaWV3KGc6IEVuZ2luZUdhbWUsIHNjcmVlbjogR2FtZVN0YXRlWydzY3JlZW4nXSwgY2FuUm9sbE5vdzogYm9vbGVhbik6IEdhbWVTdGF0ZSB7XG4gIGNvbnN0IHBsYXllcnM6IFBsYXllclN0YXRlW10gPSBnLnBsYXllcnMubWFwKChwLCBpKSA9PiAoe1xuICAgIGluZGV4OiBpLFxuICAgIHNpZGU6IHAuc2VhdCxcbiAgICBuYW1lOiBwLm5hbWUsXG4gICAgZ2VtOiBnZW1PZihwLmNvbG9yKSxcbiAgICBpc0FJOiAhIXAuYXV0byxcbiAgfSkpO1xuICBjb25zdCBwaWVjZXM6IFBpZWNlW10gPSBbXTtcbiAgZy5wbGF5ZXJzLmZvckVhY2goKHAsIHBpKSA9PiB7XG4gICAgcC5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4ge1xuICAgICAgY29uc3QgcGFydG5lciA9IHAucGFpciA/IHAucGFpcltjaV0gOiAtMTtcbiAgICAgIGNvbnN0IGpvaW5lZCA9IHBhcnRuZXIgPj0gMCAmJiBjICE9PSBFLkRPTkU7XG4gICAgICBwaWVjZXMucHVzaCh7XG4gICAgICAgIGlkOiBwaWVjZUlkKHBpLCBjaSksXG4gICAgICAgIHBsYXllckluZGV4OiBwaSxcbiAgICAgICAgc3RlcDogYyxcbiAgICAgICAgY29pbjogY2ksXG4gICAgICAgIGlzSm9kdTogam9pbmVkICYmIHBhcnRuZXIgPiBjaSxcbiAgICAgICAgbWVyZ2VkOiBqb2luZWQgJiYgcGFydG5lciA8IGNpLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH0pO1xuICByZXR1cm4ge1xuICAgIHNjcmVlbixcbiAgICBwbGF5ZXJzLFxuICAgIHBpZWNlcyxcbiAgICBjdXJyZW50UGxheWVySW5kZXg6IGcudHVybixcbiAgICBwaGFzZTogZy5vdmVyID8gJ2dhbWVvdmVyJyA6IGNhblJvbGxOb3cgPyAncm9sbGluZycgOiAnbW92aW5nJyxcbiAgfTtcbn1cblxuLyoqIFRoZSBjdXJyZW50IHBsYXllcidzIHVuaXRzIG9uIGEgc3F1YXJlOiBob3cgbWFueSBzaW5nbGUgY29pbnMgYW5kIEpvZHVzLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG93blVuaXRzQXQoZzogRW5naW5lR2FtZSwgc3RlcDogbnVtYmVyKTogeyBzaW5nbGVzOiBudW1iZXI7IGpvZHVzOiBudW1iZXIgfSB7XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgbGV0IHNpbmdsZXMgPSAwO1xuICBsZXQgam9kdXMgPSAwO1xuICBwLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICBpZiAoYyAhPT0gc3RlcCB8fCBjID09PSBFLkJBU0UgfHwgYyA9PT0gRS5ET05FKSByZXR1cm47XG4gICAgaWYgKEUuaXNTaW5nbGUocCwgaSkpIHNpbmdsZXMrKztcbiAgICBlbHNlIGlmIChwLnBhaXJbaV0gPiBpKSBqb2R1cysrO1xuICB9KTtcbiAgcmV0dXJuIHsgc2luZ2xlcywgam9kdXMgfTtcbn1cblxuLyoqIFN0ZXBzIHdob3NlIHVuaXRzIGNhbiB1c2UgdGhlIHNlbGVjdGVkIHRocm93IChzYW1lIGFzIHRoZSAyRCBnYW1lJ3MgbW92YWJsZVN0ZXBzKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBtb3ZhYmxlU3RlcHMoZzogRW5naW5lR2FtZSwgc2VsVGhyb3c6IFRocm93IHwgbnVsbCk6IFNldDxzdHJpbmc+IHtcbiAgY29uc3Qgc2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGlmIChnLnBoYXNlICE9PSAnbW92ZScgfHwgIXNlbFRocm93KSByZXR1cm4gc2V0O1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIEUubGVnYWxNb3Zlc0ZvcihwLCBzZWxUaHJvdywgZy5mb3JiaWRkZW4pLmZvckVhY2goKG0pID0+IHNldC5hZGQoJycgKyBtLmZyb20pKTtcbiAgRS5sZWdhbEpvZHVNb3ZlcyhwLCBnLnRhbGx5LCBnLmZvcmJpZGRlbikuZm9yRWFjaCgobSkgPT4ge1xuICAgIGlmIChtLmNvbWJvLmluY2x1ZGVzKHNlbFRocm93KSkge1xuICAgICAgc2V0LmFkZCgnSicgKyBtLmZyb20pO1xuICAgICAgaWYgKG0uZm9ybSkgc2V0LmFkZCgnJyArIG0uZnJvbSk7XG4gICAgfVxuICB9KTtcbiAgcmV0dXJuIHNldDtcbn1cblxuLyoqXG4gKiBQYXducyB0aGUgaHVtYW4gcGxheWVyIG1heSB0YXAgbm93LCB3aXRoIGEgZ29sZCByaW5nIG9uIHRob3NlIHRoYXQgY2FuIHVzZSB0aGVcbiAqIHNlbGVjdGVkIHRocm93IChvciBvbiB0aGUgc2VsZWN0ZWQgY29pbikuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB0YXBUYXJnZXRzKFxuICBnOiBFbmdpbmVHYW1lLFxuICBzZWw6IHsgc2VsVGhyb3c6IFRocm93IHwgbnVsbDsgc2VsRnJvbTogbnVtYmVyIHwgbnVsbDsgc2VsSm9kdTogYm9vbGVhbiB9XG4pOiBNb3ZlT3B0aW9uW10ge1xuICBpZiAoZy5vdmVyIHx8IGcucGhhc2UgIT09ICdtb3ZlJykgcmV0dXJuIFtdO1xuICBjb25zdCBwaSA9IGcudHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBtb3ZhYmxlID0gbW92YWJsZVN0ZXBzKGcsIHNlbC5zZWxUaHJvdyk7XG4gIGNvbnN0IG91dDogTW92ZU9wdGlvbltdID0gW107XG4gIHAuY29pbnMuZm9yRWFjaCgoYywgY2kpID0+IHtcbiAgICBpZiAoYyA9PT0gRS5ET05FKSByZXR1cm47XG4gICAgY29uc3QgcGFydG5lciA9IHAucGFpcltjaV07XG4gICAgaWYgKHBhcnRuZXIgPj0gMCAmJiBwYXJ0bmVyIDwgY2kpIHJldHVybjsgLy8gYSBqb2R1IGlzIGRyYXduIG9uIGl0cyBmaXJzdCBjb2luXG4gICAgY29uc3QgaXNKID0gcGFydG5lciA+PSAwO1xuICAgIGxldCBoaWdobGlnaHQgPSBmYWxzZTtcbiAgICBsZXQgdG9TdGVwOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgd2lsbEN1dCA9IGZhbHNlO1xuICAgIGlmIChzZWwuc2VsVGhyb3cpIHtcbiAgICAgIGhpZ2hsaWdodCA9IG1vdmFibGUuaGFzKChpc0ogPyAnSicgOiAnJykgKyBjKTtcbiAgICAgIGlmIChoaWdobGlnaHQgJiYgIWlzSikge1xuICAgICAgICBjb25zdCBtID0gRS5sZWdhbE1vdmVzRm9yKHAsIHNlbC5zZWxUaHJvdywgZy5mb3JiaWRkZW4pLmZpbmQoKHgpID0+IHguZnJvbSA9PT0gYyk7XG4gICAgICAgIGlmIChtKSB7XG4gICAgICAgICAgdG9TdGVwID0gbS50bztcbiAgICAgICAgICB3aWxsQ3V0ID0gRS5zdHJpa2VWaWN0aW1zKGcsIHAsIG0udG8sIGZhbHNlKS5sZW5ndGggPiAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzZWwuc2VsRnJvbSAhPT0gbnVsbCkge1xuICAgICAgaGlnaGxpZ2h0ID0gYyA9PT0gc2VsLnNlbEZyb20gJiYgaXNKID09PSBzZWwuc2VsSm9kdTtcbiAgICB9XG4gICAgb3V0LnB1c2goeyBwaWVjZUlkOiBwaWVjZUlkKHBpLCBjaSksIGhpZ2hsaWdodCwgdG9TdGVwLCB3aWxsQ3V0LCBpc0ZpbmlzaDogdG9TdGVwID09PSBFLkRPTkUgfSk7XG4gIH0pO1xuICByZXR1cm4gb3V0O1xufVxuXG4vKiogV2h5IGEgc2luZ2xlIGNvaW4gY2Fubm90IHVzZSBhIHRocm93IChzYW1lIHdvcmRzIGFzIHRoZSAyRCBnYW1lKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBleHBsYWluKGc6IEVuZ2luZUdhbWUsIHA6IEVuZ2luZVBsYXllciwgZnJvbTogbnVtYmVyLCB0OiBUaHJvdyk6IHN0cmluZyB7XG4gIGNvbnN0IGluQmFzZSA9IHAuY29pbnMuaW5jbHVkZXMoRS5CQVNFKTtcbiAgaWYgKGcuZm9yYmlkZGVuLmluY2x1ZGVzKGAke2Zyb219OiR7dH1gKSkgcmV0dXJuICdUaGF0IFZldHR1ZGhhbCB3YXMgdW5kb25lIFx1MjAxNCBjaG9vc2UgYSBkaWZmZXJlbnQgbW92ZSc7XG4gIGlmIChmcm9tID09PSBFLkJBU0UpIHJldHVybiAnT25seSBhIERoYXlhbSBvciBhIDUgY2FuIGJyaW5nIGEgY29pbiBvdXQgb2YgdGhlIFZlZWR1JztcbiAgaWYgKHQgPT09IDEgJiYgaW5CYXNlKSByZXR1cm4gJ0RoYXlhbSBtdXN0IGZpcnN0IGJyaW5nIGEgY29pbiBvdXQgb2YgdGhlIFZlZWR1IChUaG95YXJkaHUpJztcbiAgaWYgKGZyb20gPT09IEUuUE9JTlQ5ICYmIHQgIT09IDEpIHJldHVybiAnRnJvbSBEb2trdSwgb25seSBhIERoYXlhbSBnaXZlcyBQYXpodXRoYWwnO1xuICBpZiAoZnJvbSArIHQgPiBFLkRPTkUpIHJldHVybiAnVG9vIGZhciBcdTIwMTQgYSBjb2luIG11c3QgZmluaXNoIHdpdGggYW4gZXhhY3QgY291bnQnO1xuICBpZiAoIXAuc3RydWNrICYmIGZyb20gKyB0ID4gRS5MQVNUX0xPT1ApIHJldHVybiAnRG8gYXQgbGVhc3Qgb25lIFZldHR1ZGhhbCBiZWZvcmUgY2xpbWJpbmcgdGhlIE1hbGFpJztcbiAgcmV0dXJuICdUaGF0IG1vdmUgaXMgbm90IGFsbG93ZWQnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhwbGFpbk5vbmUoZzogRW5naW5lR2FtZSwgdDogVGhyb3cpOiBzdHJpbmcge1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGlmICh0ID09PSAxICYmIHAuY29pbnMuaW5jbHVkZXMoRS5CQVNFKSkgcmV0dXJuICdObyBjb2luIGNhbiB1c2UgdGhpcyAxIHJpZ2h0IG5vdyc7XG4gIHJldHVybiBgTm8gY29pbiBjYW4gbW92ZSAke3R9IHJpZ2h0IG5vd2A7XG59XG5cbi8qKiBDaGVja3MgYSBzYXZlZCBnYW1lIGZyb20gYSBmaWxlIChzYW1lIGNoZWNrcyBhcyB0aGUgMkQgZ2FtZSwgc28gMkQgZmlsZXMgbG9hZCBoZXJlIHRvbykuICovXG5leHBvcnQgZnVuY3Rpb24gdmFsaWRHYW1lKHg6IGFueSk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIGlmICgheCB8fCAhQXJyYXkuaXNBcnJheSh4LnBsYXllcnMpIHx8IHgucGxheWVycy5sZW5ndGggPCAyIHx8IHgucGxheWVycy5sZW5ndGggPiA0KSByZXR1cm4gJ3BsYXllcnMgbWlzc2luZyc7XG4gICAgZm9yIChjb25zdCBwIG9mIHgucGxheWVycykge1xuICAgICAgaWYgKCFbMCwgMSwgMiwgM10uaW5jbHVkZXMocC5zZWF0KSkgcmV0dXJuICdiYWQgc2VhdCc7XG4gICAgICBpZiAoIUFycmF5LmlzQXJyYXkocC5jb2lucykgfHwgcC5jb2lucy5sZW5ndGggIT09IDYgfHwgcC5jb2lucy5zb21lKChjOiBudW1iZXIpID0+ICFOdW1iZXIuaXNJbnRlZ2VyKGMpIHx8IGMgPCAtMSB8fCBjID4gNTgpKSByZXR1cm4gJ2JhZCBjb2luIHBvc2l0aW9ucyBmb3IgJyArIHAubmFtZTtcbiAgICAgIGlmIChwLnBhaXIgJiYgKHAucGFpci5sZW5ndGggIT09IDYgfHwgcC5wYWlyLnNvbWUoKHE6IG51bWJlciwgaTogbnVtYmVyKSA9PiBxICE9PSAtMSAmJiAocC5wYWlyW3FdICE9PSBpIHx8IHAuY29pbnNbcV0gIT09IHAuY29pbnNbaV0pKSkpIHJldHVybiAnYmFkIGpvZHUgcGFpcnMgZm9yICcgKyBwLm5hbWU7XG4gICAgICBpZiAocC5jb2xvciA9PT0gJ2dvbGQnKSBwLmNvbG9yID0gJ2FtYmVyJztcbiAgICAgIGlmICghRS5BTExfQ09MT1JTLmluY2x1ZGVzKHAuY29sb3IpIHx8IHgucGxheWVycy5zb21lKChxOiBhbnkpID0+IHEgIT09IHAgJiYgcS5jb2xvciA9PT0gcC5jb2xvcikpIHAuY29sb3IgPSBFLkNPTE9SU1twLnNlYXRdO1xuICAgICAgcC5uYW1lID0gU3RyaW5nKHAubmFtZSB8fCBOQU1FU1twLmNvbG9yXSkuc2xpY2UoMCwgMTQpO1xuICAgIH1cbiAgICBpZiAoIU51bWJlci5pc0ludGVnZXIoeC50dXJuKSB8fCB4LnR1cm4gPCAwIHx8IHgudHVybiA+PSB4LnBsYXllcnMubGVuZ3RoKSByZXR1cm4gJ2JhZCB0dXJuJztcbiAgICBpZiAoIVsncm9sbCcsICdyb2xsaW5nJywgJ21vdmUnLCAnZG9uZSddLmluY2x1ZGVzKHgucGhhc2UpKSByZXR1cm4gJ2JhZCBwaGFzZSc7XG4gICAgeC50YWxseSA9IE9iamVjdC5hc3NpZ24oeyAxOiAwLCAyOiAwLCAzOiAwLCA0OiAwLCA1OiAwLCA2OiAwLCAxMjogMCB9LCB4LnRhbGx5IHx8IHt9KTtcbiAgICBpZiAoRS5USFJPV1Muc29tZSgodCkgPT4gIU51bWJlci5pc0ludGVnZXIoeC50YWxseVt0XSkgfHwgeC50YWxseVt0XSA8IDApKSByZXR1cm4gJ2JhZCB0aHJvd3MnO1xuICAgIFsncm91bmQnLCAnZm9yYmlkZGVuJywgJ3JhbmtzJywgJ2hpc3RvcnknLCAncmVkbycsICdzdHJpa2VzJ10uZm9yRWFjaCgoaykgPT4geyBpZiAoIUFycmF5LmlzQXJyYXkoeFtrXSkpIHhba10gPSBbXTsgfSk7XG4gICAgeC5ib251cyA9IE51bWJlci5pc0ludGVnZXIoeC5ib251cykgJiYgeC5ib251cyA+PSAwID8geC5ib251cyA6IDA7XG4gICAgeC5vdmVyID0gISF4Lm92ZXI7XG4gICAgeC5tc2cgPSB4Lm1zZyB8fCAnJztcbiAgICBFLm1pZ3JhdGUoeCk7XG4gICAgcmV0dXJuIG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiAndW5yZWFkYWJsZSc7XG4gIH1cbn1cblxuLyoqIEEgY29weSBvZiB0aGUgZ2FtZSBmb3Igc2F2aW5nIHRvIGEgZmlsZSAoc2FtZSBhcyB0aGUgMkQgZ2FtZSkuICovXG5leHBvcnQgZnVuY3Rpb24gY2xlYW5HYW1lKHNyYzogRW5naW5lR2FtZSk6IEVuZ2luZUdhbWUge1xuICBjb25zdCBjID0gRS5jbG9uZShzcmMpO1xuICBjLmhpc3RvcnkgPSBbXTtcbiAgYy5yZWRvID0gW107XG4gIGMuc3RyaWtlcyA9IFtdO1xuICBkZWxldGUgYy5pc0JvbnVzUm91bmQ7XG4gIHJldHVybiBjO1xufVxuIiwgImV4cG9ydCB0eXBlIFRocm93VmFsdWUgPSAxIHwgMiB8IDMgfCA0IHwgNSB8IDYgfCAxMjtcblxuZXhwb3J0IGNvbnN0IFRIUk9XX1ZBTFVFUzogcmVhZG9ubHkgVGhyb3dWYWx1ZVtdID0gWzEsIDIsIDMsIDQsIDUsIDYsIDEyXTtcblxuZXhwb3J0IHR5cGUgVGFsbHkgPSBSZWNvcmQ8VGhyb3dWYWx1ZSwgbnVtYmVyPjtcblxuZXhwb3J0IHR5cGUgR2VtQ29sb3JJZCA9XG4gIHwgJ2FtYmVyJ1xuICB8ICdibHVlJ1xuICB8ICdyZWQnXG4gIHwgJ2dyZWVuJ1xuICB8ICdkaWFtb25kJ1xuICB8ICdwZWFybCdcbiAgfCAnYmxhY2snXG4gIHwgJ3Zpb2xldCdcbiAgfCAncGluaydcbiAgfCAnbGF2ZW5kZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdlbVBhbGV0dGUge1xuICBpZDogR2VtQ29sb3JJZDtcbiAgbGFiZWw6IHN0cmluZztcbiAgaGV4OiBzdHJpbmc7XG4gIGVtaXNzaXZlOiBzdHJpbmc7XG4gIHJvdWdobmVzczogbnVtYmVyO1xuICBtZXRhbG5lc3M6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IEdFTV9QQUxFVFRFUzogUmVjb3JkPEdlbUNvbG9ySWQsIEdlbVBhbGV0dGU+ID0ge1xuICBibHVlOiAgICAgeyBpZDogJ2JsdWUnLCAgICAgbGFiZWw6ICdCbHVlJywgICAgIGhleDogJyMxYzU2ZDgnLCBlbWlzc2l2ZTogJyMwNzFiNTInLCByb3VnaG5lc3M6IDAuMTIsIG1ldGFsbmVzczogMC4wOCB9LFxuICBhbWJlcjogICAgeyBpZDogJ2FtYmVyJywgICAgbGFiZWw6ICdBbWJlcicsICAgIGhleDogJyNkOTgyMTgnLCBlbWlzc2l2ZTogJyM0ZDI3MDQnLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4xMCB9LFxuICByZWQ6ICAgICAgeyBpZDogJ3JlZCcsICAgICAgbGFiZWw6ICdSZWQnLCAgICAgIGhleDogJyNjYzFiMmMnLCBlbWlzc2l2ZTogJyM0YTA2MGUnLCByb3VnaG5lc3M6IDAuMTIsIG1ldGFsbmVzczogMC4wOCB9LFxuICBncmVlbjogICAgeyBpZDogJ2dyZWVuJywgICAgbGFiZWw6ICdHcmVlbicsICAgIGhleDogJyMxYzllNDQnLCBlbWlzc2l2ZTogJyMwNjM4MTQnLCByb3VnaG5lc3M6IDAuMTIsIG1ldGFsbmVzczogMC4wOCB9LFxuICBsYXZlbmRlcjogeyBpZDogJ2xhdmVuZGVyJywgbGFiZWw6ICdMYXZlbmRlcicsIGhleDogJyM4YzQyZDYnLCBlbWlzc2l2ZTogJyMyYzBkNTInLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4wOCB9LFxuICBkaWFtb25kOiAgeyBpZDogJ2RpYW1vbmQnLCAgbGFiZWw6ICdUb3BheicsICAgIGhleDogJyM2YWEyZWUnLCBlbWlzc2l2ZTogJyMxNjNkNmUnLCByb3VnaG5lc3M6IDAuMDYsIG1ldGFsbmVzczogMC4xOCB9LFxuICBwZWFybDogICAgeyBpZDogJ3BlYXJsJywgICAgbGFiZWw6ICdQZWFybCcsICAgIGhleDogJyNmM2VmZTYnLCBlbWlzc2l2ZTogJyMzZDM3MmInLCByb3VnaG5lc3M6IDAuMjIsIG1ldGFsbmVzczogMC4xMiB9LFxuICBibGFjazogICAgeyBpZDogJ2JsYWNrJywgICAgbGFiZWw6ICdCbGFjaycsICAgIGhleDogJyMyYjJkMzYnLCBlbWlzc2l2ZTogJyMwYzBkMTInLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4yNSB9LFxuICB2aW9sZXQ6ICAgeyBpZDogJ3Zpb2xldCcsICAgbGFiZWw6ICdWaW9sZXQnLCAgIGhleDogJyM1NzEyOGEnLCBlbWlzc2l2ZTogJyMxZTA0MzYnLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4xMCB9LFxuICBwaW5rOiAgICAgeyBpZDogJ3BpbmsnLCAgICAgbGFiZWw6ICdQaW5rJywgICAgIGhleDogJyNlODVkOTknLCBlbWlzc2l2ZTogJyM0ZDEzMmQnLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4wOCB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdFTV9DT0xPUl9MSVNUOiBHZW1Db2xvcklkW10gPSBbXG4gICdibHVlJywgJ2FtYmVyJywgJ3JlZCcsICdncmVlbicsICdsYXZlbmRlcicsICdkaWFtb25kJywgJ3BlYXJsJywgJ2JsYWNrJywgJ3Zpb2xldCcsICdwaW5rJ1xuXTtcblxuZXhwb3J0IHR5cGUgU2VhdFNpZGUgPSAwIHwgMSB8IDIgfCAzOyAvLyAwPVNvdXRoLCAxPVdlc3QsIDI9Tm9ydGgsIDM9RWFzdFxuXG5leHBvcnQgaW50ZXJmYWNlIFBsYXllclNldHVwIHtcbiAgc2lkZTogU2VhdFNpZGU7XG4gIG5hbWU6IHN0cmluZztcbiAgZ2VtOiBHZW1Db2xvcklkO1xuICBpc0FJOiBib29sZWFuO1xufVxuXG4vKipcbiAqIFRoZSAzRCBzY2VuZSBkcmF3cyBhICp2aWV3KiBvZiB0aGUgMkQgcnVsZXMgZW5naW5lJ3MgZ2FtZSAoc3JjL2VuZ2luZS5qcykuXG4gKiBFYWNoIGVuZ2luZSBjb2luIGJlY29tZXMgb25lIFBpZWNlOyBhIEpvZHUgaXMgZHJhd24gb24gaXRzIGxvd2VyLW51bWJlcmVkIGNvaW5cbiAqIChpc0pvZHUpIHdoaWxlIGl0cyBwYXJ0bmVyIGlzIGhpZGRlbiAobWVyZ2VkKS5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBQbGF5ZXJTdGF0ZSB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHNpZGU6IFNlYXRTaWRlO1xuICBuYW1lOiBzdHJpbmc7XG4gIGdlbTogR2VtQ29sb3JJZDtcbiAgaXNBSTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQaWVjZSB7XG4gIGlkOiBzdHJpbmc7XG4gIHBsYXllckluZGV4OiBudW1iZXI7XG4gIC8qKlxuICAgKiBTYW1lIG51bWJlcmluZyBhcyB0aGUgMkQgZ2FtZTpcbiAgICogLTEgPSBpbiBWZWVkdSAoaG9tZSlcbiAgICogMC4uNCA9IG93biBzdGFydGluZyBjZW50cmUgY29sdW1uXG4gICAqIDUuLjUxID0gcm91bmQgdGhlIGJvYXJkICg1MSA9IGZvb3Qgb2YgdGhlIE1hbGFpKVxuICAgKiA1Mi4uNTYgPSBwcml2YXRlIHNhZmUgTWFsYWkgY2xpbWJcbiAgICogNTcgPSBEb2trdSAoc2hhcmVkIGJ5IGV2ZXJ5b25lKVxuICAgKiA1OCA9IFBhemh1dGhhbCAoZmluaXNoZWQpXG4gICAqL1xuICBzdGVwOiBudW1iZXI7XG4gIGlzSm9kdTogYm9vbGVhbjtcbiAgbWVyZ2VkOiBib29sZWFuO1xuICAvKiogZW5naW5lIGNvaW4gaW5kZXggKDAuLjUpICovXG4gIGNvaW46IG51bWJlcjtcbn1cblxuZXhwb3J0IHR5cGUgVHVyblBoYXNlID0gJ3JvbGxpbmcnIHwgJ21vdmluZycgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIERpY2VSb2xsUmVzdWx0IHtcbiAgZGllQTogMCB8IDEgfCAyIHwgMztcbiAgZGllQjogMCB8IDEgfCAyIHwgMztcbiAgdmFsdWU6IFRocm93VmFsdWU7XG4gIGV4dHJhVGhyb3c6IGJvb2xlYW47XG59XG5cbi8qKiBBIHBhd24gdGhlIHBsYXllciBtYXkgdGFwLiBgaGlnaGxpZ2h0YCBzaG93cyB0aGUgZ29sZCByaW5nOyBgdG9TdGVwYCAoaWYga25vd24pIHNob3dzIHRoZSBsYW5kaW5nIG1hcmtlci4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgTW92ZU9wdGlvbiB7XG4gIHBpZWNlSWQ6IHN0cmluZztcbiAgaGlnaGxpZ2h0OiBib29sZWFuO1xuICB0b1N0ZXA6IG51bWJlciB8IG51bGw7XG4gIHdpbGxDdXQ6IGJvb2xlYW47XG4gIGlzRmluaXNoOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZSB7XG4gIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG4gIHBsYXllcnM6IFBsYXllclN0YXRlW107XG4gIHBpZWNlczogUGllY2VbXTtcbiAgY3VycmVudFBsYXllckluZGV4OiBudW1iZXI7XG4gIHBoYXNlOiBUdXJuUGhhc2U7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJztcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGxpdmVzOiBudW1iZXI7XG4gICAgcGxheWVyOiB7XG4gICAgICBpbmRleDogbnVtYmVyO1xuICAgICAgbmFtZTogc3RyaW5nO1xuICAgICAgcGhhc2U6IFR1cm5QaGFzZTtcbiAgICAgIGZpbmlzaGVkOiBudW1iZXI7XG4gICAgICB0aHJvd3NSZW1haW5pbmc6IG51bWJlcjtcbiAgICB9O1xuICAgIHR1cm5OdW1iZXI6IG51bWJlcjtcbiAgICB3aW5uZXJJbmRleDogbnVtYmVyIHwgbnVsbDtcbiAgfTtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICByb2xsRGljZSgpOiB2b2lkO1xuICBzdGFydE1hdGNoKCk6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gICAgcGlsbG93Zm9ydD86IHtcbiAgICAgIHN0b3JhZ2U/OiB7XG4gICAgICAgIGdldEl0ZW0oa2V5OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+O1xuICAgICAgICBzZXRJdGVtKGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgICAgIH07XG4gICAgICBnYW1lcGFkPzoge1xuICAgICAgICBzZXRDb250cm9scyhjb25maWc6IHVua25vd24pOiB2b2lkO1xuICAgICAgICBoaWRlPygpOiB2b2lkO1xuICAgICAgfTtcbiAgICB9O1xuICB9XG59XG4iLCAiLypcbiAqIENvbXB1dGVyIHBsYXllciBhbmQgcmFuZG9tIGJvYXJkOiB0aGUgMkQgZ2FtZSdzIHNyYy9haS5qcyAoaW4gc3JjL2RoYXlhbTJkLyksXG4gKiBjb3BpZWQgdW5jaGFuZ2VkLCBzbyB0aGUgY29tcHV0ZXIgcGxheXMgZXhhY3RseSBhcyBpdCBkb2VzIGluIDJELlxuICovXG5pbXBvcnQgQUksIHsgQUlBY3Rpb24gfSBmcm9tICcuL2RoYXlhbTJkL2FpLmpzJztcblxuZXhwb3J0IHR5cGUgeyBBSUFjdGlvbiB9O1xuZXhwb3J0IGNvbnN0IGRlY2lkZUFJID0gQUkuZGVjaWRlO1xuZXhwb3J0IGNvbnN0IHJhbmRvbUdhbWUgPSBBSS5yYW5kb21HYW1lO1xuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yYml0Q29udHJvbHMgfSBmcm9tICd0aHJlZS9hZGRvbnMvY29udHJvbHMvT3JiaXRDb250cm9scy5qcyc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBSb29tRW52aXJvbm1lbnQgfSBmcm9tICd0aHJlZS9hZGRvbnMvZW52aXJvbm1lbnRzL1Jvb21FbnZpcm9ubWVudC5qcyc7XG5pbXBvcnQge1xuICBEaWNlUm9sbFJlc3VsdCxcbiAgR2FtZVN0YXRlLFxuICBHRU1fUEFMRVRURVMsXG4gIE1vdmVPcHRpb24sXG4gIFBpZWNlLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7XG4gIEJPQVJEX1NJWkUsXG4gIEJPQVJEX1NVUkZBQ0VfWSxcbiAgZ2V0U3F1YXJlS2V5LFxuICBnZXRTdGVwV29ybGRQb3MsXG4gIFNURVBfRE9LS1UsXG4gIFNURVBfTUFMQUlfU1RBUlQsXG4gIG1hbGFpV29ybGRQb3MsXG4gIGNyb3dkTGF5b3V0LFxuICBTUVVBUkVfV09STEQsXG4gIFNURVBfUEFaSEFfS0FBSSxcbiAgU1RFUF9QQVpIVVRIQUwsXG4gIFNURVBfVkVFRFUsXG59IGZyb20gJy4vYm9hcmQnO1xuXG5pbnRlcmZhY2UgUGF3blZpc3VhbCB7XG4gIHBpZWNlSWQ6IHN0cmluZztcbiAgcGxheWVySW5kZXg6IG51bWJlcjtcbiAgcm9vdDogVEhSRUUuR3JvdXA7XG4gIHByaW1hcnlNZXNoOiBUSFJFRS5Hcm91cDtcbiAgam9kdVR3aW46IFRIUkVFLkdyb3VwO1xuICBqb2R1UmluZzogVEhSRUUuTWVzaDtcbiAgcGF6aGFCYWRnZTogVEhSRUUuTWVzaDtcbiAgc2VsZWN0UmluZzogVEhSRUUuTWVzaDtcbiAgZ2VtTWF0OiBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbDtcbiAgY3VycmVudFBvczogVEhSRUUuVmVjdG9yMztcbiAgc3RhcnRQb3M6IFRIUkVFLlZlY3RvcjM7XG4gIHRhcmdldFBvczogVEhSRUUuVmVjdG9yMztcbiAgYW5pbVRpbWU6IG51bWJlcjtcbiAgYW5pbUR1cmF0aW9uOiBudW1iZXI7XG4gIGFuaW1BcmNIZWlnaHQ6IG51bWJlcjtcbiAgaXNWYWxpZFRhcmdldDogYm9vbGVhbjtcbiAgc2NhbGVUYXJnZXQ6IG51bWJlcjtcbiAgY291bnRCYWRnZTogVEhSRUUuU3ByaXRlIHwgbnVsbDtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UGFydGljbGUge1xuICBtZXNoOiBUSFJFRS5NZXNoO1xuICB2ZWw6IFRIUkVFLlZlY3RvcjM7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRGljZUFuaW1TdGF0ZSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgZWxhcHNlZDogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICByZXN1bHQ6IERpY2VSb2xsUmVzdWx0IHwgbnVsbDtcbiAgc3RhcnRQb3NBOiBUSFJFRS5WZWN0b3IzO1xuICBlbmRQb3NBOiBUSFJFRS5WZWN0b3IzO1xuICBzdGFydFBvc0I6IFRIUkVFLlZlY3RvcjM7XG4gIGVuZFBvc0I6IFRIUkVFLlZlY3RvcjM7XG4gIHRhcmdldFJvdFhBOiBudW1iZXI7XG4gIHRhcmdldFJvdFhCOiBudW1iZXI7XG4gIHRhcmdldFJvdFlBOiBudW1iZXI7XG4gIHRhcmdldFJvdFlCOiBudW1iZXI7XG4gIG9uQ29tcGxldGU6ICgoKSA9PiB2b2lkKSB8IG51bGw7XG59XG5cbmNvbnN0IFRSQVlfQ0VOVEVSID0gbmV3IFRIUkVFLlZlY3RvcjMoOC40NSwgMC4yNCwgMS4zNSk7XG5cbmV4cG9ydCBjbGFzcyBEaGF5YW1TY2VuZTNEIHtcbiAgcHVibGljIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwdWJsaWMgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwdWJsaWMgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcHVibGljIGNvbnRyb2xzOiBPcmJpdENvbnRyb2xzO1xuXG4gIHByaXZhdGUgcGF3blRlbXBsYXRlOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpZVRlbXBsYXRlOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhd25zID0gbmV3IE1hcDxzdHJpbmcsIFBhd25WaXN1YWw+KCk7XG4gIHByaXZhdGUgcGF3bkdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgZGVzdE1hcmtlcjogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBkZXN0TWFya2VyTWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEJ1cnN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcblxuICBwcml2YXRlIGRpZU1lc2hBOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpZU1lc2hCOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpY2VBbmltOiBEaWNlQW5pbVN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgZWxhcHNlZDogMCxcbiAgICBkdXJhdGlvbjogMC43OCxcbiAgICByZXN1bHQ6IG51bGwsXG4gICAgc3RhcnRQb3NBOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgIGVuZFBvc0E6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgc3RhcnRQb3NCOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgIGVuZFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgdGFyZ2V0Um90WEE6IDAsXG4gICAgdGFyZ2V0Um90WEI6IDAsXG4gICAgdGFyZ2V0Um90WUE6IDAsXG4gICAgdGFyZ2V0Um90WUI6IDAsXG4gICAgb25Db21wbGV0ZTogbnVsbCxcbiAgfTtcblxuICBwcml2YXRlIHJheWNhc3RlciA9IG5ldyBUSFJFRS5SYXljYXN0ZXIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blBvcyA9IG5ldyBUSFJFRS5WZWN0b3IyKCk7XG4gIHByaXZhdGUgaG92ZXJlZFBpZWNlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHZhbGlkTW92ZXNCeVBpZWNlID0gbmV3IE1hcDxzdHJpbmcsIE1vdmVPcHRpb24+KCk7XG4gIHByaXZhdGUgY3VycmVudFN0YXRlOiBHYW1lU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0aW1lQWNjdW0gPSAwO1xuICBwcml2YXRlIGlzVGl0bGVPcmJpdCA9IHRydWU7XG5cbiAgcHVibGljIG9uUGllY2VDbGlja2VkOiAoKHBpZWNlSWQ6IHN0cmluZykgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG9uRGljZVRyYXlDbGlja2VkOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG9uRW1wdHlDbGlja2VkOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHRyYXlIaXRib3g6IFRIUkVFLk1lc2ggfCBudWxsID0gbnVsbDtcbiAgLyoqIEFub3RoZXIgcGxheWVyJ3MgcGF3biAob3Igb25lIHRoYXQgaXMgbm90IGEgdGFyZ2V0KSB3YXMgdGFwcGVkOiB1c2VkIGZvciB0aGUgY3Jvd2RlZC1zcXVhcmUgY2xvc2UtdXAuICovXG4gIHB1YmxpYyBvbk90aGVyUGllY2VDbGlja2VkOiAoKHBpZWNlSWQ6IHN0cmluZykgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBCb2FyZCBsb29rOiB0aGUgYm9hcmQgcGljdHVyZSBwbHVzIGEgbmFtZSByaWJib24gaW4gZWFjaCBwbGF5ZXIncyBjb2xvdXIgKGFzIGluIHRoZSAyRCBnYW1lKVxuICBwcml2YXRlIGJvYXJkTWF0OiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJvYXJkVGV4OiBUSFJFRS5UZXh0dXJlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYm9hcmRMb29rS2V5ID0gJyc7XG4gIHByaXZhdGUgaW1nQ2FjaGUgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxIVE1MSW1hZ2VFbGVtZW50Pj4oKTtcbiAgLy8gRGljZSB0cmF5IHZlbHZldDogdGhlIGN1cnJlbnQgcGxheWVyJ3MgbWF0LCBmYWRpbmcgb3ZlciBvbiB0dXJuIGNoYW5nZVxuICBwcml2YXRlIG1hdExheWVyczogQXJyYXk8eyBtZXNoOiBUSFJFRS5NZXNoOyBtYXQ6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsOyB0YXJnZXQ6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIG1hdE5vdyA9ICcnO1xuICBwcml2YXRlIHRleENhY2hlID0gbmV3IE1hcDxzdHJpbmcsIFRIUkVFLlRleHR1cmU+KCk7XG4gIC8vIEdlbnRsZSBkaWNlIG51ZGdlIGFuZCB0cmF5IGdsb3cgd2hpbGUgYSBodW1hbiBwbGF5ZXIgY2FuIHJvbGxcbiAgcHJpdmF0ZSBudWRnZU9uID0gZmFsc2U7XG4gIHByaXZhdGUgbnVkZ2VPZmZzZXQgPSAwO1xuICBwcml2YXRlIHpvb21lZCA9IGZhbHNlO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBUSFJFRS5XZWJHTFJlbmRlcmVyKHsgY2FudmFzLCBhbnRpYWxpYXM6IHRydWUsIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnIH0pO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0UGl4ZWxSYXRpbyhNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKSk7XG4gICAgdGhpcy5yZW5kZXJlci5vdXRwdXRDb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZyA9IFRIUkVFLkFDRVNGaWxtaWNUb25lTWFwcGluZztcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nRXhwb3N1cmUgPSAxLjA4O1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLmVuYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLnR5cGUgPSBUSFJFRS5QQ0ZTaGFkb3dNYXA7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IFRIUkVFLlNjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5iYWNrZ3JvdW5kID0gbmV3IFRIUkVFLkNvbG9yKDB4MWYxMDA4KTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2dFeHAyKDB4MWYxMDA4LCAwLjAxNSk7XG5cbiAgICBjb25zdCBwbXJlbSA9IG5ldyBUSFJFRS5QTVJFTUdlbmVyYXRvcih0aGlzLnJlbmRlcmVyKTtcbiAgICB0aGlzLnNjZW5lLmVudmlyb25tZW50ID0gcG1yZW0uZnJvbVNjZW5lKG5ldyBSb29tRW52aXJvbm1lbnQoKSwgMC4wNCkudGV4dHVyZTtcbiAgICB0aGlzLnNjZW5lLmVudmlyb25tZW50SW50ZW5zaXR5ID0gMC41NTtcbiAgICBwbXJlbS5kaXNwb3NlKCk7XG5cbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSg0Miwgd2luZG93LmlubmVyV2lkdGggLyB3aW5kb3cuaW5uZXJIZWlnaHQsIDAuMSwgMTAwKTtcbiAgICB0aGlzLnJlc2V0Q2FtZXJhKHRydWUpO1xuXG4gICAgdGhpcy5jb250cm9scyA9IG5ldyBPcmJpdENvbnRyb2xzKHRoaXMuY2FtZXJhLCBjYW52YXMpO1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlRGFtcGluZyA9IHRydWU7XG4gICAgdGhpcy5jb250cm9scy5kYW1waW5nRmFjdG9yID0gMC4wNztcbiAgICB0aGlzLmNvbnRyb2xzLm1pbkRpc3RhbmNlID0gOC41O1xuICAgIHRoaXMuY29udHJvbHMubWF4RGlzdGFuY2UgPSAyNi4wO1xuICAgIHRoaXMuY29udHJvbHMubWluUG9sYXJBbmdsZSA9IDAuMTQ7XG4gICAgdGhpcy5jb250cm9scy5tYXhQb2xhckFuZ2xlID0gMS4yODtcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMS4yLCAwLjM1LCAwLjI1KTtcblxuICAgIHRoaXMuc2V0dXBMaWdodGluZygpO1xuICAgIHRoaXMuYnVpbGRUYWJsZUFuZEJvYXJkKCk7XG4gICAgdGhpcy5idWlsZERpY2VUcmF5KCk7XG5cbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnBhd25Hcm91cCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5wYXJ0aWNsZUdyb3VwKTtcblxuICAgIC8vIERlc3RpbmF0aW9uIHNxdWFyZSBnbG93aW5nIHJpbmdcbiAgICBjb25zdCBkZXN0R2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjI4LCAwLjQyLCAzMik7XG4gICAgZGVzdEdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgdGhpcy5kZXN0TWFya2VyTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDUyZTA3YSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC45LFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICB9KTtcbiAgICB0aGlzLmRlc3RNYXJrZXIgPSBuZXcgVEhSRUUuTWVzaChkZXN0R2VvLCB0aGlzLmRlc3RNYXJrZXJNYXQpO1xuICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5kZXN0TWFya2VyLnBvc2l0aW9uLnkgPSBCT0FSRF9TVVJGQUNFX1kgKyAwLjAzO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZGVzdE1hcmtlcik7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcy5zZXQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChlLmNsaWVudFggLSB0aGlzLnBvaW50ZXJEb3duUG9zLngsIGUuY2xpZW50WSAtIHRoaXMucG9pbnRlckRvd25Qb3MueSk7XG4gICAgICBpZiAoZGlzdCA8IDgpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVDbGljayhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgbG9hZE1vZGVscygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZXIgPSBuZXcgR0xURkxvYWRlcigpO1xuICAgIGNvbnN0IFtwYXduR2x0ZiwgZGllR2x0ZiwgZnJhbWVHbHRmXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICAgIGxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvcGF3bi5nbGInKSxcbiAgICAgIGxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvZGhheWFrYXR0YWkuZ2xiJyksXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2JvYXJkX2ZyYW1lLmdsYicpLFxuICAgIF0pO1xuXG4gICAgdGhpcy5wYXduVGVtcGxhdGUgPSBwYXduR2x0Zi5zY2VuZTtcbiAgICB0aGlzLmRpZVRlbXBsYXRlID0gZGllR2x0Zi5zY2VuZTtcblxuICAgIC8vIEFkZCBjYXJ2ZWQgd29vZGVuIGJvYXJkIGZyYW1lXG4gICAgY29uc3QgZnJhbWUgPSBmcmFtZUdsdGYuc2NlbmU7XG4gICAgZnJhbWUudHJhdmVyc2UoKGNoaWxkKSA9PiB7XG4gICAgICBpZiAoKGNoaWxkIGFzIFRIUkVFLk1lc2gpLmlzTWVzaCkge1xuICAgICAgICBjb25zdCBtID0gY2hpbGQgYXMgVEhSRUUuTWVzaDtcbiAgICAgICAgbS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgbS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgaWYgKG0ubmFtZS5pbmNsdWRlcygnQm9hcmRQbGludGgnKSkge1xuICAgICAgICAgIG0ubWF0ZXJpYWwgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICAgICAgY29sb3I6IDB4M2ExODBhLFxuICAgICAgICAgICAgcm91Z2huZXNzOiAwLjQ2LFxuICAgICAgICAgICAgbWV0YWxuZXNzOiAwLjA2LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoZnJhbWUpO1xuXG4gICAgLy8gU3Bhd24gdGhlIDIgcGh5c2ljYWwgM0QgYnJhc3MgZGhheWFrYXR0YWkgZGljZSBpbiB0aGUgdmVsdmV0IHRyYXlcbiAgICB0aGlzLmRpZU1lc2hBID0gdGhpcy5jbG9uZURpZSgpO1xuICAgIHRoaXMuZGllTWVzaEIgPSB0aGlzLmNsb25lRGllKCk7XG4gICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgVFJBWV9DRU5URVIueSArIDAuMjgsIFRSQVlfQ0VOVEVSLnogLSAwLjU1KTtcbiAgICB0aGlzLmRpZU1lc2hBLnJvdGF0aW9uLnNldChNYXRoLlBJIC8gMiwgMC4xNCwgMCk7XG4gICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgVFJBWV9DRU5URVIueSArIDAuMjgsIFRSQVlfQ0VOVEVSLnogKyAwLjU1KTtcbiAgICB0aGlzLmRpZU1lc2hCLnJvdGF0aW9uLnNldChNYXRoLlBJLCAtMC4xOCwgMCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kaWVNZXNoQSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kaWVNZXNoQik7XG4gIH1cblxuICBwcml2YXRlIGNsb25lRGllKCk6IFRIUkVFLkdyb3VwIHtcbiAgICBjb25zdCBjbG9uZSA9IHRoaXMuZGllVGVtcGxhdGUhLmNsb25lKHRydWUpO1xuICAgIGNsb25lLnNjYWxlLnNldFNjYWxhcigxLjAyKTtcbiAgICBjbG9uZS50cmF2ZXJzZSgoY2hpbGQpID0+IHtcbiAgICAgIGlmICgoY2hpbGQgYXMgVEhSRUUuTWVzaCkuaXNNZXNoKSB7XG4gICAgICAgIGNoaWxkLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICBjaGlsZC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICByZXR1cm4gY2xvbmU7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgaGVtaSA9IG5ldyBUSFJFRS5IZW1pc3BoZXJlTGlnaHQoMHhmZmYxZDYsIDB4M2IyMDEwLCAxLjM1KTtcbiAgICB0aGlzLnNjZW5lLmFkZChoZW1pKTtcblxuICAgIGNvbnN0IGtleSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KDB4ZmZlMWFkLCAyLjc1KTtcbiAgICBrZXkucG9zaXRpb24uc2V0KDcuNSwgMTYuNSwgOS41KTtcbiAgICBrZXkuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAga2V5LnNoYWRvdy5tYXBTaXplLnNldCgyMDQ4LCAyMDQ4KTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5uZWFyID0gMjtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5mYXIgPSAzNjtcbiAgICBjb25zdCBkID0gMTMuNTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5sZWZ0ID0gLWQ7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEucmlnaHQgPSBkO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLnRvcCA9IGQ7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEuYm90dG9tID0gLWQ7XG4gICAga2V5LnNoYWRvdy5iaWFzID0gLTAuMDAwNTtcbiAgICB0aGlzLnNjZW5lLmFkZChrZXkpO1xuXG4gICAgY29uc3QgcmltID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoMHhmZmI4NjYsIDAuOTUpO1xuICAgIHJpbS5wb3NpdGlvbi5zZXQoLTEwLCA5LCAtOCk7XG4gICAgdGhpcy5zY2VuZS5hZGQocmltKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHBvb2wgbGlnaHQgb3ZlciB0aGUgdmVsdmV0IGRpY2UgdHJheVxuICAgIGNvbnN0IHRyYXlMaWdodCA9IG5ldyBUSFJFRS5Qb2ludExpZ2h0KDB4ZmZkNzhhLCAxNCwgMTAsIDIpO1xuICAgIHRyYXlMaWdodC5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgMy42LCBUUkFZX0NFTlRFUi56KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0cmF5TGlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRhYmxlQW5kQm9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgdGV4TG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcblxuICAgIC8vIFJpY2ggY2FydmVkIHJvc2V3b29kIHRhYmxldG9wXG4gICAgY29uc3QgdGFibGVUZXggPSB0ZXhMb2FkZXIubG9hZCgnYXNzZXRzL3RleHR1cmVzL3RhYmxlX3dvb2QucG5nJyk7XG4gICAgdGFibGVUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRhYmxlVGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGFibGVUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICB0YWJsZVRleC5yZXBlYXQuc2V0KDMsIDMpO1xuICAgIHRhYmxlVGV4LmFuaXNvdHJvcHkgPSA4O1xuXG4gICAgY29uc3QgdGFibGVHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSg0NiwgNDYpO1xuICAgIHRhYmxlR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCB0YWJsZU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHRhYmxlVGV4LFxuICAgICAgcm91Z2huZXNzOiAwLjUyLFxuICAgICAgbWV0YWxuZXNzOiAwLjA1LFxuICAgIH0pO1xuICAgIGNvbnN0IHRhYmxlTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHRhYmxlR2VvLCB0YWJsZU1hdCk7XG4gICAgdGFibGVNZXNoLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRhYmxlTWVzaC5wb3NpdGlvbi55ID0gLTAuMDE7XG4gICAgdGhpcy5zY2VuZS5hZGQodGFibGVNZXNoKTtcblxuICAgIC8vIFJveWFsIEl2b3J5ICYgR29sZCBCb2FyZCB0b3AgdGV4dHVyZVxuICAgIGNvbnN0IGJvYXJkVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nJyk7XG4gICAgYm9hcmRUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIGJvYXJkVGV4LmFuaXNvdHJvcHkgPSA4O1xuXG4gICAgY29uc3QgYm9hcmRHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeShCT0FSRF9TSVpFLCBCT0FSRF9TSVpFKTtcbiAgICBib2FyZEdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgY29uc3QgYm9hcmRNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBib2FyZFRleCxcbiAgICAgIHJvdWdobmVzczogMC40NCxcbiAgICAgIG1ldGFsbmVzczogMC4wOCxcbiAgICB9KTtcbiAgICB0aGlzLmJvYXJkTWF0ID0gYm9hcmRNYXQ7XG4gICAgdGhpcy5ib2FyZFRleCA9IGJvYXJkVGV4O1xuICAgIGNvbnN0IGJvYXJkTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGJvYXJkR2VvLCBib2FyZE1hdCk7XG4gICAgYm9hcmRNZXNoLnBvc2l0aW9uLnkgPSBCT0FSRF9TVVJGQUNFX1k7XG4gICAgYm9hcmRNZXNoLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKGJvYXJkTWVzaCk7XG5cbiAgICAvLyBSYWlzZWQgM0QgZ29sZGVuIGNlbnRlciBkb21lIHN0dWQgaW4gdGhlIG1pZGRsZSBvZiB0aGUgVmVlZHVcbiAgICBjb25zdCBzdHVkR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDAuMjQsIDI0LCAxNiwgMCwgTWF0aC5QSSAqIDIsIDAsIE1hdGguUEkgKiAwLjU1KTtcbiAgICBjb25zdCBzdHVkTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweGU4Yjk0OCxcbiAgICAgIG1ldGFsbmVzczogMC45MixcbiAgICAgIHJvdWdobmVzczogMC4xOCxcbiAgICB9KTtcbiAgICBjb25zdCBzdHVkID0gbmV3IFRIUkVFLk1lc2goc3R1ZEdlbywgc3R1ZE1hdCk7XG4gICAgc3R1ZC5wb3NpdGlvbi5zZXQoMCwgQk9BUkRfU1VSRkFDRV9ZIC0gMC4wMiwgMCk7XG4gICAgc3R1ZC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLmFkZChzdHVkKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREaWNlVHJheSgpOiB2b2lkIHtcbiAgICBjb25zdCB0cmF5R3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICB0cmF5R3JvdXAucG9zaXRpb24uc2V0KFRSQVlfQ0VOVEVSLngsIDAsIFRSQVlfQ0VOVEVSLnopO1xuXG4gICAgY29uc3Qgd29vZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHgzYjFiMGQsXG4gICAgICByb3VnaG5lc3M6IDAuMzgsXG4gICAgICBtZXRhbG5lc3M6IDAuMDgsXG4gICAgfSk7XG4gICAgY29uc3QgdmVsdmV0TWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDEwMjk2NixcbiAgICAgIHJvdWdobmVzczogMC45MixcbiAgICAgIG1ldGFsbmVzczogMC4wMixcbiAgICB9KTtcbiAgICBjb25zdCBicmFzc01hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhlM2I0NGMsXG4gICAgICBtZXRhbG5lc3M6IDAuOTIsXG4gICAgICByb3VnaG5lc3M6IDAuMjIsXG4gICAgfSk7XG5cbiAgICAvLyBCYXNlIGJveFxuICAgIGNvbnN0IGJhc2UgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMi45LCAwLjIyLCAzLjMpLCB3b29kTWF0KTtcbiAgICBiYXNlLnBvc2l0aW9uLnkgPSAwLjExO1xuICAgIGJhc2UuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgYmFzZS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0cmF5R3JvdXAuYWRkKGJhc2UpO1xuXG4gICAgLy8gVmVsdmV0IGN1c2hpb24gZmxvb3JcbiAgICBjb25zdCB2ZWx2ZXQgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMi40NSwgMC4wNiwgMi44NSksIHZlbHZldE1hdCk7XG4gICAgdmVsdmV0LnBvc2l0aW9uLnkgPSAwLjIzO1xuICAgIHZlbHZldC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0cmF5R3JvdXAuYWRkKHZlbHZldCk7XG4gICAgdGhpcy50cmF5SGl0Ym94ID0gdmVsdmV0O1xuXG4gICAgLy8gVHdvIHZlbHZldCBtYXQgcGljdHVyZXMgb24gdG9wIG9mIHRoZSBjdXNoaW9uLCBzbyB0aGUgY3VycmVudCBwbGF5ZXIncyBtYXQgY2FuIGZhZGUgaW5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMi40NSwgMi44NSk7XG4gICAgICBnZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgcm91Z2huZXNzOiAwLjksIG1ldGFsbmVzczogMC4wMiwgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDAsIGRlcHRoV3JpdGU6IGZhbHNlIH0pO1xuICAgICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKGdlbywgbWF0KTtcbiAgICAgIG1lc2gucG9zaXRpb24ueSA9IDAuMjYyICsgaSAqIDAuMDAyO1xuICAgICAgbWVzaC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIG1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgbWVzaC5yYXljYXN0ID0gKCkgPT4ge307XG4gICAgICB0cmF5R3JvdXAuYWRkKG1lc2gpO1xuICAgICAgdGhpcy5tYXRMYXllcnMucHVzaCh7IG1lc2gsIG1hdCwgdGFyZ2V0OiAwIH0pO1xuICAgIH1cblxuICAgIC8vIFJhaXNlZCB3b29kIHJpbSByYWlsc1xuICAgIGNvbnN0IHJhaWxIID0gMC4zNjtcbiAgICBjb25zdCByYWlsVCA9IDAuMjI7XG4gICAgY29uc3QgcmFpbHM6IEFycmF5PFtudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICAgIFswLCAtMS41NCwgMi45LCByYWlsVF0sXG4gICAgICBbMCwgMS41NCwgMi45LCByYWlsVF0sXG4gICAgICBbLTEuMzQsIDAsIHJhaWxULCAyLjg2XSxcbiAgICAgIFsxLjM0LCAwLCByYWlsVCwgMi44Nl0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyeCwgcnosIHJ3LCByZF0gb2YgcmFpbHMpIHtcbiAgICAgIGNvbnN0IHJhaWwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkocncsIHJhaWxILCByZCksIHdvb2RNYXQpO1xuICAgICAgcmFpbC5wb3NpdGlvbi5zZXQocngsIHJhaWxIICogMC41LCByeik7XG4gICAgICByYWlsLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgcmFpbC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIHRyYXlHcm91cC5hZGQocmFpbCk7XG4gICAgfVxuXG4gICAgLy8gNCBCcmFzcyBjb3JuZXIgc3R1ZHMgb24gdHJheVxuICAgIGZvciAoY29uc3Qgc3ggb2YgWy0xLjM0LCAxLjM0XSkge1xuICAgICAgZm9yIChjb25zdCBzeiBvZiBbLTEuNTQsIDEuNTRdKSB7XG4gICAgICAgIGNvbnN0IHBpbiA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgwLjA5LCAxMiwgMTApLCBicmFzc01hdCk7XG4gICAgICAgIHBpbi5wb3NpdGlvbi5zZXQoc3gsIHJhaWxIICsgMC4wMiwgc3opO1xuICAgICAgICB0cmF5R3JvdXAuYWRkKHBpbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zY2VuZS5hZGQodHJheUdyb3VwKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXRsZU1vZGUoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1RpdGxlT3JiaXQgPSBhY3RpdmU7XG4gICAgaWYgKCFhY3RpdmUpIHtcbiAgICAgIHRoaXMucmVzZXRDYW1lcmEoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldENhbWVyYShpbnN0YW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnpvb21lZCA9IGZhbHNlO1xuICAgIGNvbnN0IGFzcGVjdCA9IHdpbmRvdy5pbm5lcldpZHRoIC8gTWF0aC5tYXgod2luZG93LmlubmVySGVpZ2h0LCAxKTtcbiAgICBjb25zdCBpc05hcnJvdyA9IGFzcGVjdCA8IDEuMTU7XG4gICAgY29uc3QgdGFyZ2V0WCA9IGlzTmFycm93ID8gMC41IDogMS41NTtcbiAgICBjb25zdCBjYW1Qb3MgPSBpc05hcnJvd1xuICAgICAgPyBuZXcgVEhSRUUuVmVjdG9yMygwLjUsIDE5LjUsIDE1LjIpXG4gICAgICA6IG5ldyBUSFJFRS5WZWN0b3IzKDIuNCwgMTUuOCwgMTMuMCk7XG5cbiAgICBpZiAoaW5zdGFudCB8fCAhdGhpcy5jb250cm9scykge1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uY29weShjYW1Qb3MpO1xuICAgICAgaWYgKHRoaXMuY29udHJvbHMpIHtcbiAgICAgICAgdGhpcy5jb250cm9scy50YXJnZXQuc2V0KHRhcmdldFgsIDAuMzUsIDAuMzUpO1xuICAgICAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KGNhbVBvcyk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQodGFyZ2V0WCwgMC4zNSwgMC4zNSk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCh3aW5kb3cuaW5uZXJIZWlnaHQsIDEpO1xuICAgIHRoaXMuY2FtZXJhLmFzcGVjdCA9IHcgLyBoO1xuICAgIHRoaXMuY2FtZXJhLnVwZGF0ZVByb2plY3Rpb25NYXRyaXgoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFNpemUodywgaCwgZmFsc2UpO1xuICB9XG5cbiAgLyoqXG4gICAqIFJlYnVpbGRzIGFsbCAzRCBnZW1zdG9uZSBwYXducyBmb3IgYSBuZXcgbWF0Y2guXG4gICAqL1xuICBwdWJsaWMgc3luY05ld01hdGNoKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICAvLyBDbGVhciBwcmV2aW91cyBwYXduc1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYXducy52YWx1ZXMoKSkge1xuICAgICAgdGhpcy5wYXduR3JvdXAucmVtb3ZlKHB2LnJvb3QpO1xuICAgIH1cbiAgICB0aGlzLnBhd25zLmNsZWFyKCk7XG5cbiAgICBpZiAoIXRoaXMucGF3blRlbXBsYXRlKSByZXR1cm47XG5cbiAgICBmb3IgKGNvbnN0IHBpZWNlIG9mIHN0YXRlLnBpZWNlcykge1xuICAgICAgY29uc3QgcGxheWVyID0gc3RhdGUucGxheWVyc1twaWVjZS5wbGF5ZXJJbmRleF07XG4gICAgICBjb25zdCBwYWwgPSBHRU1fUEFMRVRURVNbcGxheWVyLmdlbV07XG5cbiAgICAgIGNvbnN0IGdlbU1hdCA9IG5ldyBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiBuZXcgVEhSRUUuQ29sb3IocGFsLmhleCksXG4gICAgICAgIGVtaXNzaXZlOiBuZXcgVEhSRUUuQ29sb3IocGFsLmVtaXNzaXZlKSxcbiAgICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuNDUsXG4gICAgICAgIHJvdWdobmVzczogcGFsLnJvdWdobmVzcyxcbiAgICAgICAgbWV0YWxuZXNzOiBwYWwubWV0YWxuZXNzLFxuICAgICAgICBjbGVhcmNvYXQ6IDEuMCxcbiAgICAgICAgY2xlYXJjb2F0Um91Z2huZXNzOiAwLjA2LFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IHJvb3QgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICAgIHJvb3QudXNlckRhdGEucGllY2VJZCA9IHBpZWNlLmlkO1xuXG4gICAgICBjb25zdCBtYWtlU3ViUGF3biA9IChzY2FsZTogbnVtYmVyKTogVEhSRUUuR3JvdXAgPT4ge1xuICAgICAgICBjb25zdCBjbG9uZSA9IHRoaXMucGF3blRlbXBsYXRlIS5jbG9uZSh0cnVlKTtcbiAgICAgICAgY2xvbmUuc2NhbGUuc2V0U2NhbGFyKHNjYWxlKTtcbiAgICAgICAgY2xvbmUudHJhdmVyc2UoKGNoaWxkKSA9PiB7XG4gICAgICAgICAgaWYgKChjaGlsZCBhcyBUSFJFRS5NZXNoKS5pc01lc2gpIHtcbiAgICAgICAgICAgIGNvbnN0IG0gPSBjaGlsZCBhcyBUSFJFRS5NZXNoO1xuICAgICAgICAgICAgbS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgICAgIG0ucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICAgICAgICBtLnVzZXJEYXRhLnBpZWNlSWQgPSBwaWVjZS5pZDtcbiAgICAgICAgICAgIGlmIChtLm5hbWUuaW5jbHVkZXMoJ0dlbScpKSB7XG4gICAgICAgICAgICAgIG0ubWF0ZXJpYWwgPSBnZW1NYXQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgICAgcmV0dXJuIGNsb25lO1xuICAgICAgfTtcblxuICAgICAgY29uc3QgcHJpbWFyeU1lc2ggPSBtYWtlU3ViUGF3bigwLjc2KTtcbiAgICAgIHJvb3QuYWRkKHByaW1hcnlNZXNoKTtcblxuICAgICAgLy8gSm9kdSB0d2luIChoaWRkZW4gdW5sZXNzIHBpZWNlLmlzSm9kdSlcbiAgICAgIGNvbnN0IGpvZHVUd2luID0gbWFrZVN1YlBhd24oMC42OCk7XG4gICAgICBqb2R1VHdpbi5wb3NpdGlvbi5zZXQoMC4yNCwgMCwgMC4wNCk7XG4gICAgICBqb2R1VHdpbi52aXNpYmxlID0gZmFsc2U7XG4gICAgICByb290LmFkZChqb2R1VHdpbik7XG5cbiAgICAgIC8vIEdvbGRlbiBKb2R1IGxpbmsgcGVkZXN0YWwgcmluZ1xuICAgICAgY29uc3Qgam9kdVJpbmdHZW8gPSBuZXcgVEhSRUUuVG9ydXNHZW9tZXRyeSgwLjMyLCAwLjAzOCwgMTIsIDI4KTtcbiAgICAgIGpvZHVSaW5nR2VvLnJvdGF0ZVgoTWF0aC5QSSAvIDIpO1xuICAgICAgY29uc3Qgam9kdVJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmQyNjIsXG4gICAgICAgIG1ldGFsbmVzczogMC45MixcbiAgICAgICAgcm91Z2huZXNzOiAwLjE4LFxuICAgICAgfSk7XG4gICAgICBjb25zdCBqb2R1UmluZyA9IG5ldyBUSFJFRS5NZXNoKGpvZHVSaW5nR2VvLCBqb2R1UmluZ01hdCk7XG4gICAgICBqb2R1UmluZy5wb3NpdGlvbi5zZXQoMC4wNSwgMC4wNCwgMCk7XG4gICAgICBqb2R1UmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICByb290LmFkZChqb2R1UmluZyk7XG5cbiAgICAgIC8vIFBhemhhIGthYWkgcmlwZSBnb2xkZW4gY2hhcm0gb3JiXG4gICAgICBjb25zdCBwYXpoYUdlbyA9IG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgwLjA4NSwgMTQsIDEyKTtcbiAgICAgIGNvbnN0IHBhemhhTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6IDB4ZmZjODMwLFxuICAgICAgICBlbWlzc2l2ZTogMHhmZjk5MDAsXG4gICAgICAgIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjg1LFxuICAgICAgICByb3VnaG5lc3M6IDAuMixcbiAgICAgICAgbWV0YWxuZXNzOiAwLjQsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHBhemhhQmFkZ2UgPSBuZXcgVEhSRUUuTWVzaChwYXpoYUdlbywgcGF6aGFNYXQpO1xuICAgICAgcGF6aGFCYWRnZS5wb3NpdGlvbi5zZXQoMC4yMiwgMC45MiwgMCk7XG4gICAgICBwYXpoYUJhZGdlLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHJvb3QuYWRkKHBhemhhQmFkZ2UpO1xuXG4gICAgICAvLyBDbGlja2FibGUgaGlnaGxpZ2h0IHJpbmdcbiAgICAgIGNvbnN0IHJpbmdHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KDAuMjgsIDAuMzksIDI4KTtcbiAgICAgIHJpbmdHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgICAgY29uc3QgcmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmZTA3NCxcbiAgICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICAgIG9wYWNpdHk6IDAuOTIsXG4gICAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IHNlbGVjdFJpbmcgPSBuZXcgVEhSRUUuTWVzaChyaW5nR2VvLCByaW5nTWF0KTtcbiAgICAgIHNlbGVjdFJpbmcucG9zaXRpb24ueSA9IDAuMDI1O1xuICAgICAgc2VsZWN0UmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICByb290LmFkZChzZWxlY3RSaW5nKTtcblxuICAgICAgdGhpcy5wYXduR3JvdXAuYWRkKHJvb3QpO1xuXG4gICAgICBjb25zdCBwb3MgPSBuZXcgVEhSRUUuVmVjdG9yMygwLCBCT0FSRF9TVVJGQUNFX1ksIDApO1xuICAgICAgdGhpcy5wYXducy5zZXQocGllY2UuaWQsIHtcbiAgICAgICAgcGllY2VJZDogcGllY2UuaWQsXG4gICAgICAgIHBsYXllckluZGV4OiBwaWVjZS5wbGF5ZXJJbmRleCxcbiAgICAgICAgcm9vdCxcbiAgICAgICAgcHJpbWFyeU1lc2gsXG4gICAgICAgIGpvZHVUd2luLFxuICAgICAgICBqb2R1UmluZyxcbiAgICAgICAgcGF6aGFCYWRnZSxcbiAgICAgICAgc2VsZWN0UmluZyxcbiAgICAgICAgZ2VtTWF0LFxuICAgICAgICBjdXJyZW50UG9zOiBwb3MuY2xvbmUoKSxcbiAgICAgICAgc3RhcnRQb3M6IHBvcy5jbG9uZSgpLFxuICAgICAgICB0YXJnZXRQb3M6IHBvcy5jbG9uZSgpLFxuICAgICAgICBhbmltVGltZTogMSxcbiAgICAgICAgYW5pbUR1cmF0aW9uOiAwLjM1LFxuICAgICAgICBhbmltQXJjSGVpZ2h0OiAwLjcsXG4gICAgICAgIGlzVmFsaWRUYXJnZXQ6IGZhbHNlLFxuICAgICAgICBzY2FsZVRhcmdldDogMSxcbiAgICAgICAgY291bnRCYWRnZTogbnVsbCxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0JvYXJkU3RhdGUoc3RhdGUsIFtdLCB0cnVlKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBTeW5jaHJvbml6ZXMgYWxsIHBhd24gcG9zaXRpb25zLCBKb2R1IHZpc3VhbHMsIFBhemhhIGthYWkgYmFkZ2VzLCBhbmQgdmFsaWQgbW92ZSByaW5ncy5cbiAgICovXG4gIHB1YmxpYyBzeW5jQm9hcmRTdGF0ZShzdGF0ZTogR2FtZVN0YXRlLCB2YWxpZE1vdmVzOiBNb3ZlT3B0aW9uW10sIGluc3RhbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFN0YXRlID0gc3RhdGU7XG4gICAgdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgbSBvZiB2YWxpZE1vdmVzKSB7XG4gICAgICB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLnNldChtLnBpZWNlSWQsIG0pO1xuICAgIH1cblxuICAgIC8vIEdyb3VwIHZpc2libGUgcGllY2VzIGJ5IHZpc3VhbCBjZWxsIGtleSBzbyBjby1sb2NhdGVkIHBhd25zIGZhbiBvdXQgbmVhdGx5XG4gICAgY29uc3QgY2VsbEdyb3VwcyA9IG5ldyBNYXA8c3RyaW5nLCBQaWVjZVtdPigpO1xuICAgIGNvbnN0IHZlZWR1Q291bnRzID0gbmV3IE1hcDxudW1iZXIsIG51bWJlcj4oKTtcbiAgICBjb25zdCBmaW5pc2hDb3VudHMgPSBuZXcgTWFwPG51bWJlciwgbnVtYmVyPigpO1xuXG4gICAgZm9yIChjb25zdCBwdiBvZiB0aGlzLnBhd25zLnZhbHVlcygpKSBpZiAocHYuY291bnRCYWRnZSkgcHYuY291bnRCYWRnZS52aXNpYmxlID0gZmFsc2U7XG5cbiAgICBmb3IgKGNvbnN0IHBjIG9mIHN0YXRlLnBpZWNlcykge1xuICAgICAgY29uc3QgcHYgPSB0aGlzLnBhd25zLmdldChwYy5pZCk7XG4gICAgICBpZiAoIXB2KSBjb250aW51ZTtcblxuICAgICAgaWYgKHBjLm1lcmdlZCkge1xuICAgICAgICBwdi5yb290LnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgcHYuaXNWYWxpZFRhcmdldCA9IGZhbHNlO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHB2LnJvb3QudmlzaWJsZSA9IHRydWU7XG5cbiAgICAgIC8vIFVwZGF0ZSBKb2R1IGFwcGVhcmFuY2VcbiAgICAgIGlmIChwYy5pc0pvZHUpIHtcbiAgICAgICAgcHYucHJpbWFyeU1lc2guc2NhbGUuc2V0U2NhbGFyKDAuNjgpO1xuICAgICAgICBwdi5wcmltYXJ5TWVzaC5wb3NpdGlvbi5zZXQoLTAuMTYsIDAsIC0wLjAzKTtcbiAgICAgICAgcHYuam9kdVR3aW4ucG9zaXRpb24uc2V0KDAuMTYsIDAsIDAuMDMpO1xuICAgICAgICBwdi5qb2R1VHdpbi52aXNpYmxlID0gdHJ1ZTtcbiAgICAgICAgcHYuam9kdVJpbmcudmlzaWJsZSA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwdi5wcmltYXJ5TWVzaC5zY2FsZS5zZXRTY2FsYXIoMC43Nik7XG4gICAgICAgIHB2LnByaW1hcnlNZXNoLnBvc2l0aW9uLnNldCgwLCAwLCAwKTtcbiAgICAgICAgcHYuam9kdVR3aW4udmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICBwdi5qb2R1UmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIFBhemhhIGthYWkgYmFkZ2UgKG5lYXJpbmcgdmljdG9yeSlcbiAgICAgIHB2LnBhemhhQmFkZ2UudmlzaWJsZSA9IHBjLnN0ZXAgPj0gU1RFUF9QQVpIQV9LQUFJICYmIHBjLnN0ZXAgPCBTVEVQX1BBWkhVVEhBTDtcblxuICAgICAgLy8gVmFsaWQgbW92ZSByaW5nXG4gICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLmdldChwYy5pZCk7XG4gICAgICBwdi5pc1ZhbGlkVGFyZ2V0ID0gISF0YXJnZXQ7XG4gICAgICBwdi5zZWxlY3RSaW5nLnZpc2libGUgPSAhIXRhcmdldCAmJiB0YXJnZXQuaGlnaGxpZ2h0O1xuXG4gICAgICBpZiAocGMuc3RlcCA9PT0gU1RFUF9WRUVEVSkge1xuICAgICAgICBjb25zdCBzbG90ID0gdmVlZHVDb3VudHMuZ2V0KHBjLnBsYXllckluZGV4KSA/PyAwO1xuICAgICAgICB2ZWVkdUNvdW50cy5zZXQocGMucGxheWVySW5kZXgsIHNsb3QgKyAxKTtcbiAgICAgICAgY29uc3Qgc2lkZSA9IHN0YXRlLnBsYXllcnNbcGMucGxheWVySW5kZXhdLnNpZGU7XG4gICAgICAgIGNvbnN0IHdwID0gZ2V0U3RlcFdvcmxkUG9zKHNpZGUsIFNURVBfVkVFRFUsIHNsb3QpO1xuICAgICAgICB0aGlzLnNldFBhd25UYXJnZXQocHYsIHdwLngsIEJPQVJEX1NVUkZBQ0VfWSwgd3AueiwgaW5zdGFudCwgMS4zLCAwLjYyKTtcbiAgICAgIH0gZWxzZSBpZiAocGMuc3RlcCA9PT0gU1RFUF9QQVpIVVRIQUwpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IGZpbmlzaENvdW50cy5nZXQocGMucGxheWVySW5kZXgpID8/IDA7XG4gICAgICAgIGZpbmlzaENvdW50cy5zZXQocGMucGxheWVySW5kZXgsIHNsb3QgKyAocGMuaXNKb2R1ID8gMiA6IDEpKTtcbiAgICAgICAgY29uc3Qgc2lkZSA9IHN0YXRlLnBsYXllcnNbcGMucGxheWVySW5kZXhdLnNpZGU7XG4gICAgICAgIGNvbnN0IHdwID0gZ2V0U3RlcFdvcmxkUG9zKHNpZGUsIFNURVBfUEFaSFVUSEFMLCBzbG90KTtcbiAgICAgICAgdGhpcy5zZXRQYXduVGFyZ2V0KHB2LCB3cC54LCBCT0FSRF9TVVJGQUNFX1ksIHdwLnosIGluc3RhbnQsIDEuNSwgMC42Mik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBzaWRlID0gc3RhdGUucGxheWVyc1twYy5wbGF5ZXJJbmRleF0uc2lkZTtcbiAgICAgICAgLy8gRG9ra3UgaXMgdmlzdWFsbHkgcGVyLXBsYXllciBjb3JuZXIgZXZlbiB0aG91Z2ggbG9naWNhbGx5IHNoYXJlZFxuICAgICAgICBjb25zdCB2aXNLZXkgPSBwYy5zdGVwID09PSBTVEVQX0RPS0tVID8gYERPS0tVX1ZJU18ke3NpZGV9YCA6IGdldFNxdWFyZUtleShzaWRlLCBwYy5zdGVwKTtcbiAgICAgICAgY29uc3QgbGlzdCA9IGNlbGxHcm91cHMuZ2V0KHZpc0tleSkgPz8gW107XG4gICAgICAgIGxpc3QucHVzaChwYyk7XG4gICAgICAgIGNlbGxHcm91cHMuc2V0KHZpc0tleSwgbGlzdCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ29pbnMgc2hhcmluZyBhIHNwb3Qgc2hyaW5rIGFuZCBzcHJlYWQgb3V0IGluc2lkZSBpdCwgdGhlIHdheSB0aGUgMkQgZ2FtZSBsYXlzIHRoZW0gb3V0XG4gICAgZm9yIChjb25zdCBsaXN0IG9mIGNlbGxHcm91cHMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IHNpZGVPZiA9IChwYzogUGllY2UpID0+IHN0YXRlLnBsYXllcnNbcGMucGxheWVySW5kZXhdLnNpZGU7XG4gICAgICBsaXN0LnNvcnQoKGEsIGIpID0+IHNpZGVPZihhKSAtIHNpZGVPZihiKSB8fCBOdW1iZXIoYi5pc0pvZHUpIC0gTnVtYmVyKGEuaXNKb2R1KSk7XG4gICAgICBjb25zdCBmaXJzdCA9IGxpc3RbMF07XG4gICAgICBpZiAoZmlyc3Quc3RlcCA+PSBTVEVQX01BTEFJX1NUQVJUICYmIGZpcnN0LnN0ZXAgPD0gU1RFUF9ET0tLVSkge1xuICAgICAgICAvLyBNYWxhaSBhbmQgRG9ra3U6IGV4dHJhIGNvaW5zIGxpbmUgdXAgYmVzaWRlIHRoZSBzcG90LCBhd2F5IGZyb20gdGhlIGFybSAoMkQgaG9tZVhZKVxuICAgICAgICBjb25zdCBmID0gbGlzdC5sZW5ndGggPT09IDEgPyAwLjc4IDogMC41NztcbiAgICAgICAgbGV0IHVuaXRzID0gMDtcbiAgICAgICAgZm9yIChjb25zdCBwYyBvZiBsaXN0KSB7XG4gICAgICAgICAgY29uc3QgcHYgPSB0aGlzLnBhd25zLmdldChwYy5pZCkhO1xuICAgICAgICAgIGNvbnN0IHcgPSBwYy5pc0pvZHUgPyAxLjQ1IDogMTtcbiAgICAgICAgICBjb25zdCB3cCA9IG1hbGFpV29ybGRQb3Moc2lkZU9mKHBjKSwgcGMuc3RlcCwgdW5pdHMgKyAodyAtIDEpIC8gMik7XG4gICAgICAgICAgdW5pdHMgKz0gdztcbiAgICAgICAgICB0aGlzLnNldFBhd25UYXJnZXQocHYsIHdwLngsIEJPQVJEX1NVUkZBQ0VfWSwgd3AueiwgaW5zdGFudCwgMC43MiwgZik7XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjb25zdCBiYXNlID0gZ2V0U3RlcFdvcmxkUG9zKHNpZGVPZihmaXJzdCksIGZpcnN0LnN0ZXAsIDApO1xuICAgICAgY29uc3QgY29pbnMgPSBsaXN0LnJlZHVjZSgobiwgcGMpID0+IG4gKyAocGMuaXNKb2R1ID8gMiA6IDEpLCAwKTtcbiAgICAgIC8vIFVuaXRzIGRyYXduIG9uIHRoZSBzcXVhcmU6IGV2ZXJ5IGNvaW4gb3IgSm9kdSwgb3IgKG92ZXIgNiBjb2lucykgb25lIGNvaW4gcGVyIHBsYXllciB3aXRoIGEgY291bnQsIGFzIGluIDJEXG4gICAgICB0eXBlIFVuaXQgPSB7IHBjczogUGllY2VbXTsgam9kdTogYm9vbGVhbjsgY291bnQ6IG51bWJlciB9O1xuICAgICAgbGV0IHVuaXRzOiBVbml0W107XG4gICAgICBpZiAoY29pbnMgPD0gNikge1xuICAgICAgICB1bml0cyA9IGxpc3QubWFwKChwYykgPT4gKHsgcGNzOiBbcGNdLCBqb2R1OiBwYy5pc0pvZHUsIGNvdW50OiAwIH0pKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHVuaXRzID0gbGlzdC5maWx0ZXIoKHBjKSA9PiBwYy5pc0pvZHUpLm1hcCgocGMpID0+ICh7IHBjczogW3BjXSwgam9kdTogdHJ1ZSwgY291bnQ6IDAgfSkpO1xuICAgICAgICBmb3IgKGNvbnN0IHNpZGUgb2YgWzAsIDEsIDIsIDNdKSB7XG4gICAgICAgICAgY29uc3Qgc2luZ2xlcyA9IGxpc3QuZmlsdGVyKChwYykgPT4gIXBjLmlzSm9kdSAmJiBzaWRlT2YocGMpID09PSBzaWRlKTtcbiAgICAgICAgICBpZiAoc2luZ2xlcy5sZW5ndGgpIHVuaXRzLnB1c2goeyBwY3M6IHNpbmdsZXMsIGpvZHU6IGZhbHNlLCBjb3VudDogc2luZ2xlcy5sZW5ndGggfSk7XG4gICAgICAgIH1cbiAgICAgICAgdW5pdHMuc29ydCgoYSwgYikgPT4gc2lkZU9mKGEucGNzWzBdKSAtIHNpZGVPZihiLnBjc1swXSkpO1xuICAgICAgfVxuICAgICAgY29uc3QgW3B0cywgZl0gPSBjcm93ZExheW91dCh1bml0cy5sZW5ndGgpO1xuICAgICAgdW5pdHMuZm9yRWFjaCgodSwgaSkgPT4ge1xuICAgICAgICBjb25zdCBmdSA9IHVuaXRzLmxlbmd0aCA+IDEgJiYgdS5qb2R1ID8gZiAqIDAuOCA6IGY7XG4gICAgICAgIGNvbnN0IHggPSBiYXNlLnggKyBwdHNbaV1bMF0gKiBTUVVBUkVfV09STEQ7XG4gICAgICAgIGNvbnN0IHogPSBiYXNlLnogKyBwdHNbaV1bMV0gKiBTUVVBUkVfV09STEQ7XG4gICAgICAgIHUucGNzLmZvckVhY2goKHBjLCBrKSA9PiB7XG4gICAgICAgICAgY29uc3QgcHYgPSB0aGlzLnBhd25zLmdldChwYy5pZCkhO1xuICAgICAgICAgIHRoaXMuc2V0UGF3blRhcmdldChwdiwgeCwgQk9BUkRfU1VSRkFDRV9ZLCB6LCBpbnN0YW50LCAwLjcyLCBmdSk7XG4gICAgICAgICAgaWYgKGsgPiAwKSB7XG4gICAgICAgICAgICAvLyB0aGUgcmVzdCBvZiBhIHBsYXllcidzIGNvaW5zIGFyZSBzaG93biBieSB0aGUgbnVtYmVyIG9uIHRoZSBmaXJzdCBvbmVcbiAgICAgICAgICAgIHB2LnJvb3QudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICAgICAgcHYuc2VsZWN0UmluZy52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgICAgaWYgKHUuY291bnQgPiAwKSB7XG4gICAgICAgICAgY29uc3QgaGVhZCA9IHRoaXMucGF3bnMuZ2V0KHUucGNzWzBdLmlkKSE7XG4gICAgICAgICAgaGVhZC5zZWxlY3RSaW5nLnZpc2libGUgPSB1LnBjcy5zb21lKChwYykgPT4ge1xuICAgICAgICAgICAgY29uc3QgdCA9IHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuZ2V0KHBjLmlkKTtcbiAgICAgICAgICAgIHJldHVybiAhIXQgJiYgdC5oaWdobGlnaHQ7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgdGhpcy5zaG93Q291bnRCYWRnZShoZWFkLCB1LmNvdW50KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgYmFkZ2VUZXggPSBuZXcgTWFwPG51bWJlciwgVEhSRUUuQ2FudmFzVGV4dHVyZT4oKTtcbiAgLyoqIFNtYWxsIHJlZCBkaXNjIHdpdGggdGhlIG51bWJlciBvZiBjb2lucyBhIHBsYXllciBoYXMgb24gYSBjcm93ZGVkIHNxdWFyZSAoYXMgaW4gMkQpLiAqL1xuICBwcml2YXRlIHNob3dDb3VudEJhZGdlKHB2OiBQYXduVmlzdWFsLCBuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgdGV4ID0gdGhpcy5iYWRnZVRleC5nZXQobik7XG4gICAgaWYgKCF0ZXgpIHtcbiAgICAgIGNvbnN0IGN2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgICBjdi53aWR0aCA9IGN2LmhlaWdodCA9IDY0O1xuICAgICAgY29uc3QgeCA9IGN2LmdldENvbnRleHQoJzJkJyk7XG4gICAgICBpZiAoeCkge1xuICAgICAgICB4LmJlZ2luUGF0aCgpO1xuICAgICAgICB4LmFyYygzMiwgMzIsIDI4LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgIHguZmlsbFN0eWxlID0gJyM3YTE0MGEnO1xuICAgICAgICB4LmZpbGwoKTtcbiAgICAgICAgeC5saW5lV2lkdGggPSA0O1xuICAgICAgICB4LnN0cm9rZVN0eWxlID0gJyNmZmQ3NzgnO1xuICAgICAgICB4LnN0cm9rZSgpO1xuICAgICAgICB4LmZpbGxTdHlsZSA9ICcjZmZmJztcbiAgICAgICAgeC5mb250ID0gJ2JvbGQgMzZweCBzYW5zLXNlcmlmJztcbiAgICAgICAgeC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgeC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgeC5maWxsVGV4dChTdHJpbmcobiksIDMyLCAzNCk7XG4gICAgICB9XG4gICAgICB0ZXggPSBuZXcgVEhSRUUuQ2FudmFzVGV4dHVyZShjdik7XG4gICAgICB0ZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgICAgdGhpcy5iYWRnZVRleC5zZXQobiwgdGV4KTtcbiAgICB9XG4gICAgaWYgKCFwdi5jb3VudEJhZGdlKSB7XG4gICAgICBjb25zdCBzcCA9IG5ldyBUSFJFRS5TcHJpdGUobmV3IFRIUkVFLlNwcml0ZU1hdGVyaWFsKHsgbWFwOiB0ZXgsIGRlcHRoVGVzdDogZmFsc2UsIHRyYW5zcGFyZW50OiB0cnVlIH0pKTtcbiAgICAgIHNwLnJheWNhc3QgPSAoKSA9PiB7fTtcbiAgICAgIHNwLnJlbmRlck9yZGVyID0gNTtcbiAgICAgIHNwLnNjYWxlLnNldFNjYWxhcigwLjQpO1xuICAgICAgc3AucG9zaXRpb24uc2V0KDAuMywgMC4zMiwgMC4zKTtcbiAgICAgIHB2LnJvb3QuYWRkKHNwKTtcbiAgICAgIHB2LmNvdW50QmFkZ2UgPSBzcDtcbiAgICB9XG4gICAgKHB2LmNvdW50QmFkZ2UubWF0ZXJpYWwgYXMgVEhSRUUuU3ByaXRlTWF0ZXJpYWwpLm1hcCA9IHRleDtcbiAgICBwdi5jb3VudEJhZGdlLnZpc2libGUgPSB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRQYXduVGFyZ2V0KFxuICAgIHB2OiBQYXduVmlzdWFsLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgejogbnVtYmVyLFxuICAgIGluc3RhbnQ6IGJvb2xlYW4sXG4gICAgYXJjSGVpZ2h0OiBudW1iZXIsXG4gICAgc2NhbGUgPSAxXG4gICk6IHZvaWQge1xuICAgIHB2LnNjYWxlVGFyZ2V0ID0gc2NhbGU7XG4gICAgaWYgKGluc3RhbnQpIHB2LnJvb3Quc2NhbGUuc2V0U2NhbGFyKHNjYWxlKTtcbiAgICBjb25zdCBuZXh0ID0gbmV3IFRIUkVFLlZlY3RvcjMoeCwgeSwgeik7XG4gICAgaWYgKGluc3RhbnQpIHtcbiAgICAgIHB2LmN1cnJlbnRQb3MuY29weShuZXh0KTtcbiAgICAgIHB2LnN0YXJ0UG9zLmNvcHkobmV4dCk7XG4gICAgICBwdi50YXJnZXRQb3MuY29weShuZXh0KTtcbiAgICAgIHB2LmFuaW1UaW1lID0gMTtcbiAgICAgIHB2LnJvb3QucG9zaXRpb24uY29weShuZXh0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHB2LnRhcmdldFBvcy5kaXN0YW5jZVRvU3F1YXJlZChuZXh0KSA+IDAuMDAyKSB7XG4gICAgICBwdi5zdGFydFBvcy5jb3B5KHB2LmN1cnJlbnRQb3MpO1xuICAgICAgcHYudGFyZ2V0UG9zLmNvcHkobmV4dCk7XG4gICAgICBwdi5hbmltVGltZSA9IDA7XG4gICAgICBwdi5hbmltRHVyYXRpb24gPSAwLjM0O1xuICAgICAgcHYuYW5pbUFyY0hlaWdodCA9IGFyY0hlaWdodDtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogUGxheXMgYSBwaHlzaWNhbCAzRCBicmFzcyBkaGF5YWthdHRhaSB0dW1ibGUgYW5pbWF0aW9uIGxhbmRpbmcgb24gZXhhY3QgcGlwIGZhY2VzIVxuICAgKi9cbiAgcHVibGljIGFuaW1hdGVEaWNlUm9sbChyZXN1bHQ6IERpY2VSb2xsUmVzdWx0LCBvbkNvbXBsZXRlOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubnVkZ2VPZmZzZXQgJiYgdGhpcy5kaWVNZXNoQSAmJiB0aGlzLmRpZU1lc2hCKSB7XG4gICAgICB0aGlzLmRpZU1lc2hBLnBvc2l0aW9uLnkgLT0gdGhpcy5udWRnZU9mZnNldDtcbiAgICAgIHRoaXMuZGllTWVzaEIucG9zaXRpb24ueSAtPSB0aGlzLm51ZGdlT2Zmc2V0O1xuICAgICAgdGhpcy5udWRnZU9mZnNldCA9IDA7XG4gICAgfVxuICAgIGlmICghdGhpcy5kaWVNZXNoQSB8fCAhdGhpcy5kaWVNZXNoQikge1xuICAgICAgb25Db21wbGV0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGZhY2VUb1JvdFggPSAocGlwczogMCB8IDEgfCAyIHwgMyk6IG51bWJlciA9PiB7XG4gICAgICBzd2l0Y2ggKHBpcHMpIHtcbiAgICAgICAgY2FzZSAwOiByZXR1cm4gMDtcbiAgICAgICAgY2FzZSAxOiByZXR1cm4gTWF0aC5QSSAvIDI7XG4gICAgICAgIGNhc2UgMjogcmV0dXJuIE1hdGguUEk7XG4gICAgICAgIGNhc2UgMzogcmV0dXJuIC1NYXRoLlBJIC8gMjtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgY29uc3Qgc3BpbnMgPSBNYXRoLlBJICogNjtcbiAgICB0aGlzLmRpY2VBbmltID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjcyLFxuICAgICAgcmVzdWx0LFxuICAgICAgc3RhcnRQb3NBOiBuZXcgVEhSRUUuVmVjdG9yMyhUUkFZX0NFTlRFUi54IC0gMC4zLCBUUkFZX0NFTlRFUi55ICsgMi41LCBUUkFZX0NFTlRFUi56IC0gMC43NSksXG4gICAgICBlbmRQb3NBOiBuZXcgVEhSRUUuVmVjdG9yMyhUUkFZX0NFTlRFUi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yMiwgVFJBWV9DRU5URVIueSArIDAuMjcsIFRSQVlfQ0VOVEVSLnogLSAwLjUyKSxcbiAgICAgIHN0YXJ0UG9zQjogbmV3IFRIUkVFLlZlY3RvcjMoVFJBWV9DRU5URVIueCArIDAuMywgVFJBWV9DRU5URVIueSArIDIuNywgVFJBWV9DRU5URVIueiArIDAuNzUpLFxuICAgICAgZW5kUG9zQjogbmV3IFRIUkVFLlZlY3RvcjMoVFJBWV9DRU5URVIueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjIsIFRSQVlfQ0VOVEVSLnkgKyAwLjI3LCBUUkFZX0NFTlRFUi56ICsgMC41MiksXG4gICAgICB0YXJnZXRSb3RYQTogc3BpbnMgKyBmYWNlVG9Sb3RYKHJlc3VsdC5kaWVBKSxcbiAgICAgIHRhcmdldFJvdFhCOiBzcGlucyArIGZhY2VUb1JvdFgocmVzdWx0LmRpZUIpLFxuICAgICAgdGFyZ2V0Um90WUE6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDUsXG4gICAgICB0YXJnZXRSb3RZQjogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40NSxcbiAgICAgIG9uQ29tcGxldGUsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBpc0RpY2VBbmltYXRpbmcoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuZGljZUFuaW0uYWN0aXZlO1xuICB9XG5cbiAgLyoqIFRydWUgd2hpbGUgYW55IHBhd24gaXMgc3RpbGwgc2xpZGluZyB0byBpdHMgbmV3IHNxdWFyZS4gKi9cbiAgcHVibGljIGlzUGF3bkFuaW1hdGluZygpOiBib29sZWFuIHtcbiAgICBmb3IgKGNvbnN0IHB2IG9mIHRoaXMucGF3bnMudmFsdWVzKCkpIHtcbiAgICAgIGlmIChwdi5yb290LnZpc2libGUgJiYgcHYuYW5pbVRpbWUgPCAxKSByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgLyoqXG4gICAqIFNwYXducyBhIGdvbGRlbi9ydWJ5IGNlbGVicmF0aW9uIHBhcnRpY2xlIGJ1cnN0IGF0IGEgYm9hcmQgc3F1YXJlIVxuICAgKi9cbiAgcHVibGljIHNwYXduQnVyc3RBdChzaWRlOiAwIHwgMSB8IDIgfCAzLCBzdGVwOiBudW1iZXIsIGNvbG9ySGV4OiBudW1iZXIsIGNvdW50ID0gMTgpOiB2b2lkIHtcbiAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhzaWRlLCBzdGVwLCAwKTtcbiAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuT2N0YWhlZHJvbkdlb21ldHJ5KDAuMDksIDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHsgY29sb3I6IGNvbG9ySGV4LCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMSB9KTtcbiAgICAgIGNvbnN0IG1lc2ggPSBuZXcgVEhSRUUuTWVzaChnZW8sIG1hdCk7XG4gICAgICBtZXNoLnBvc2l0aW9uLnNldCh3cC54LCBCT0FSRF9TVVJGQUNFX1kgKyAwLjQ1LCB3cC56KTtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDEuNCArIE1hdGgucmFuZG9tKCkgKiAyLjQ7XG4gICAgICBjb25zdCB2ZWwgPSBuZXcgVEhSRUUuVmVjdG9yMyhNYXRoLmNvcyhhbmcpICogc3BkLCAyLjUgKyBNYXRoLnJhbmRvbSgpICogMi40LCBNYXRoLnNpbihhbmcpICogc3BkKTtcbiAgICAgIHRoaXMucGFydGljbGVHcm91cC5hZGQobWVzaCk7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHsgbWVzaCwgdmVsLCBsaWZlOiAwLCBtYXhMaWZlOiAwLjc1ICsgTWF0aC5yYW5kb20oKSAqIDAuMzUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRQb2ludGVyTkRDKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FudmFzLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIHRoaXMucG9pbnRlci54ID0gKChjbGllbnRYIC0gcmVjdC5sZWZ0KSAvIHJlY3Qud2lkdGgpICogMiAtIDE7XG4gICAgdGhpcy5wb2ludGVyLnkgPSAtKChjbGllbnRZIC0gcmVjdC50b3ApIC8gcmVjdC5oZWlnaHQpICogMiArIDE7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhvdmVyKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRTdGF0ZSB8fCB0aGlzLmN1cnJlbnRTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5ob3ZlcmVkUGllY2VJZCA9IG51bGw7XG4gICAgICB0aGlzLmRlc3RNYXJrZXIudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2dyYWInO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZ2V0UG9pbnRlck5EQyhjbGllbnRYLCBjbGllbnRZKTtcbiAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKHRoaXMucG9pbnRlciwgdGhpcy5jYW1lcmEpO1xuXG4gICAgY29uc3QgaGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdHModGhpcy5wYXduR3JvdXAuY2hpbGRyZW4sIHRydWUpO1xuICAgIGxldCBmb3VuZElkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGggb2YgaGl0cykge1xuICAgICAgY29uc3QgcGlkID0gaC5vYmplY3QudXNlckRhdGE/LnBpZWNlSWQgYXMgc3RyaW5nIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKHBpZCAmJiB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLmhhcyhwaWQpKSB7XG4gICAgICAgIGZvdW5kSWQgPSBwaWQ7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaG92ZXJlZFBpZWNlSWQgPSBmb3VuZElkO1xuXG4gICAgY29uc3QgbW92ZSA9IGZvdW5kSWQgPyB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLmdldChmb3VuZElkKSEgOiBudWxsO1xuICAgIGlmIChmb3VuZElkKSB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAncG9pbnRlcic7XG4gICAgaWYgKG1vdmUgJiYgbW92ZS5oaWdobGlnaHQgJiYgbW92ZS50b1N0ZXAgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IHBsYXllciA9IHRoaXMuY3VycmVudFN0YXRlLnBsYXllcnNbdGhpcy5jdXJyZW50U3RhdGUuY3VycmVudFBsYXllckluZGV4XTtcbiAgICAgIGNvbnN0IHdwID0gZ2V0U3RlcFdvcmxkUG9zKHBsYXllci5zaWRlLCBtb3ZlLnRvU3RlcCwgMCk7XG4gICAgICB0aGlzLmRlc3RNYXJrZXIucG9zaXRpb24uc2V0KHdwLngsIEJPQVJEX1NVUkZBQ0VfWSArIDAuMDMsIHdwLnopO1xuICAgICAgaWYgKG1vdmUud2lsbEN1dCkge1xuICAgICAgICB0aGlzLmRlc3RNYXJrZXJNYXQuY29sb3Iuc2V0SGV4KDB4ZmY0YzRjKTtcbiAgICAgIH0gZWxzZSBpZiAobW92ZS5pc0ZpbmlzaCkge1xuICAgICAgICB0aGlzLmRlc3RNYXJrZXJNYXQuY29sb3Iuc2V0SGV4KDB4ZmZkNjVjKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZGVzdE1hcmtlck1hdC5jb2xvci5zZXRIZXgoMHg1MmUwN2EpO1xuICAgICAgfVxuICAgICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRlc3RNYXJrZXIudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgaWYgKGZvdW5kSWQpIHJldHVybjtcbiAgICAgIC8vIENoZWNrIGRpY2UgdHJheSBob3ZlclxuICAgICAgaWYgKHRoaXMudHJheUhpdGJveCAmJiB0aGlzLmN1cnJlbnRTdGF0ZS5waGFzZSA9PT0gJ3JvbGxpbmcnKSB7XG4gICAgICAgIGNvbnN0IHRyYXlIaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0KHRoaXMudHJheUhpdGJveCwgZmFsc2UpO1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSB0cmF5SGl0cy5sZW5ndGggPiAwID8gJ3BvaW50ZXInIDogJ2dyYWInO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ2dyYWInO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2xpY2soY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFN0YXRlIHx8IHRoaXMuY3VycmVudFN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLmdldFBvaW50ZXJOREMoY2xpZW50WCwgY2xpZW50WSk7XG4gICAgdGhpcy5yYXljYXN0ZXIuc2V0RnJvbUNhbWVyYSh0aGlzLnBvaW50ZXIsIHRoaXMuY2FtZXJhKTtcblxuICAgIC8vIDEuIENoZWNrIHZhbGlkIHBhd25zXG4gICAgY29uc3QgcGF3bkhpdHMgPSB0aGlzLnJheWNhc3Rlci5pbnRlcnNlY3RPYmplY3RzKHRoaXMucGF3bkdyb3VwLmNoaWxkcmVuLCB0cnVlKTtcbiAgICBsZXQgb3RoZXJQaWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGZvciAoY29uc3QgaCBvZiBwYXduSGl0cykge1xuICAgICAgY29uc3QgcGlkID0gaC5vYmplY3QudXNlckRhdGE/LnBpZWNlSWQgYXMgc3RyaW5nIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKHBpZCAmJiB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLmhhcyhwaWQpKSB7XG4gICAgICAgIHRoaXMub25QaWVjZUNsaWNrZWQ/LihwaWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAocGlkICYmICFvdGhlclBpZCkgb3RoZXJQaWQgPSBwaWQ7XG4gICAgfVxuICAgIGlmIChvdGhlclBpZCAmJiB0aGlzLm9uT3RoZXJQaWVjZUNsaWNrZWQpIHtcbiAgICAgIHRoaXMub25PdGhlclBpZWNlQ2xpY2tlZChvdGhlclBpZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMi4gQ2hlY2sgM0QgZGljZSB0cmF5IGNsaWNrIHdoZW4gaW4gcm9sbGluZyBwaGFzZVxuICAgIGlmICh0aGlzLnRyYXlIaXRib3ggJiYgdGhpcy5jdXJyZW50U3RhdGUucGhhc2UgPT09ICdyb2xsaW5nJykge1xuICAgICAgY29uc3QgdHJheUhpdHMgPSB0aGlzLnJheWNhc3Rlci5pbnRlcnNlY3RPYmplY3QodGhpcy50cmF5SGl0Ym94LCBmYWxzZSk7XG4gICAgICBpZiAodHJheUhpdHMubGVuZ3RoID4gMCkge1xuICAgICAgICB0aGlzLm9uRGljZVRyYXlDbGlja2VkPy4oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFRhcCBvbiBhbiBlbXB0eSBzcG90OiBsZXRzIHRoZSBnYW1lIGNsZWFyIGEgc2VsZWN0aW9uIChhcyBpbiB0aGUgMkQgZ2FtZSlcbiAgICB0aGlzLm9uRW1wdHlDbGlja2VkPy4oKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZUFjY3VtICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHNjZW5pYyBjYW1lcmEgZHJpZnQgb24gdGl0bGUgc2NyZWVuXG4gICAgaWYgKHRoaXMuaXNUaXRsZU9yYml0KSB7XG4gICAgICBjb25zdCBhbmdsZSA9IHRoaXMudGltZUFjY3VtICogMC4xNDtcbiAgICAgIGNvbnN0IHJhZGl1cyA9IDE4LjA7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQoTWF0aC5zaW4oYW5nbGUpICogcmFkaXVzLCAxMy44LCBNYXRoLmNvcyhhbmdsZSkgKiByYWRpdXMpO1xuICAgICAgdGhpcy5jb250cm9scy50YXJnZXQuc2V0KDAuNCwgMC4zNSwgMCk7XG4gICAgfVxuXG4gICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcblxuICAgIC8vIFVwZGF0ZSBwYXduIGhvcCBhbmltYXRpb25zICYgdmFsaWQgaGlnaGxpZ2h0IHB1bHNlc1xuICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMudGltZUFjY3VtICogNi4wKSAqIDAuMTtcbiAgICBmb3IgKGNvbnN0IHB2IG9mIHRoaXMucGF3bnMudmFsdWVzKCkpIHtcbiAgICAgIGlmIChwdi5hbmltVGltZSA8IDEpIHtcbiAgICAgICAgcHYuYW5pbVRpbWUgPSBNYXRoLm1pbigxLCBwdi5hbmltVGltZSArIGR0IC8gcHYuYW5pbUR1cmF0aW9uKTtcbiAgICAgICAgY29uc3QgdCA9IHB2LmFuaW1UaW1lO1xuICAgICAgICBjb25zdCBlYXNlID0gdCA8IDAuNSA/IDIgKiB0ICogdCA6IDEgLSBNYXRoLnBvdygtMiAqIHQgKyAyLCAyKSAvIDI7XG4gICAgICAgIHB2LmN1cnJlbnRQb3MubGVycFZlY3RvcnMocHYuc3RhcnRQb3MsIHB2LnRhcmdldFBvcywgZWFzZSk7XG4gICAgICAgIGNvbnN0IGFyYyA9IE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIHB2LmFuaW1BcmNIZWlnaHQ7XG4gICAgICAgIHB2LnJvb3QucG9zaXRpb24uc2V0KHB2LmN1cnJlbnRQb3MueCwgcHYuY3VycmVudFBvcy55ICsgYXJjLCBwdi5jdXJyZW50UG9zLnopO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgaG92ZXJMaWZ0ID0gcHYucGllY2VJZCA9PT0gdGhpcy5ob3ZlcmVkUGllY2VJZCA/IDAuMTQgOiAwO1xuICAgICAgICBwdi5yb290LnBvc2l0aW9uLnNldChwdi5jdXJyZW50UG9zLngsIHB2LmN1cnJlbnRQb3MueSArIGhvdmVyTGlmdCwgcHYuY3VycmVudFBvcy56KTtcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc2MgPSBwdi5yb290LnNjYWxlLng7XG4gICAgICBpZiAoTWF0aC5hYnMoc2MgLSBwdi5zY2FsZVRhcmdldCkgPiAwLjAwMSkge1xuICAgICAgICBwdi5yb290LnNjYWxlLnNldFNjYWxhcihzYyArIChwdi5zY2FsZVRhcmdldCAtIHNjKSAqIE1hdGgubWluKDEsIGR0ICogMTApKTtcbiAgICAgIH1cbiAgICAgIGlmIChwdi5zZWxlY3RSaW5nLnZpc2libGUpIHtcbiAgICAgICAgcHYuc2VsZWN0UmluZy5zY2FsZS5zZXRTY2FsYXIocHVsc2UpO1xuICAgICAgfVxuICAgICAgaWYgKHB2LnBhemhhQmFkZ2UudmlzaWJsZSkge1xuICAgICAgICBwdi5wYXpoYUJhZGdlLnBvc2l0aW9uLnkgPSAwLjkwICsgTWF0aC5zaW4odGhpcy50aW1lQWNjdW0gKiA0LjApICogMC4wNjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5kZXN0TWFya2VyLnZpc2libGUpIHtcbiAgICAgIHRoaXMuZGVzdE1hcmtlci5zY2FsZS5zZXRTY2FsYXIoMSArIE1hdGguc2luKHRoaXMudGltZUFjY3VtICogNy41KSAqIDAuMTIpO1xuICAgIH1cblxuICAgIC8vIEZhZGUgdGhlIGRpY2UgdHJheSBtYXRzXG4gICAgZm9yIChjb25zdCBsIG9mIHRoaXMubWF0TGF5ZXJzKSB7XG4gICAgICBjb25zdCBvID0gbC5tYXQub3BhY2l0eTtcbiAgICAgIGlmIChvICE9PSBsLnRhcmdldCkge1xuICAgICAgICBjb25zdCBzdGVwID0gZHQgLyAwLjQ1O1xuICAgICAgICBsLm1hdC5vcGFjaXR5ID0gbC50YXJnZXQgPiBvID8gTWF0aC5taW4obC50YXJnZXQsIG8gKyBzdGVwKSA6IE1hdGgubWF4KGwudGFyZ2V0LCBvIC0gc3RlcCk7XG4gICAgICAgIGwubWVzaC52aXNpYmxlID0gbC5tYXQub3BhY2l0eSA+IDAuMDAxO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEdlbnRsZSBob3Agb2YgdGhlIGRpY2UgZXZlcnkgZmV3IHNlY29uZHMgd2hpbGUgYSBodW1hbiBwbGF5ZXIgY2FuIHJvbGwgKDJEIFwiZGljZSBudWRnZVwiKVxuICAgIGlmICh0aGlzLmRpZU1lc2hBICYmIHRoaXMuZGllTWVzaEIgJiYgIXRoaXMuZGljZUFuaW0uYWN0aXZlKSB7XG4gICAgICBsZXQgb2ZmID0gMDtcbiAgICAgIGlmICh0aGlzLm51ZGdlT24pIHtcbiAgICAgICAgY29uc3QgcGggPSAodGhpcy50aW1lQWNjdW0gJSAzKSAvIDM7XG4gICAgICAgIGlmIChwaCA+IDAuNzggJiYgcGggPCAwLjkpIG9mZiA9IE1hdGguc2luKCgocGggLSAwLjc4KSAvIDAuMTIpICogTWF0aC5QSSkgKiAwLjE2O1xuICAgICAgICBlbHNlIGlmIChwaCA+PSAwLjkgJiYgcGggPCAwLjk3KSBvZmYgPSBNYXRoLnNpbigoKHBoIC0gMC45KSAvIDAuMDcpICogTWF0aC5QSSkgKiAwLjA2O1xuICAgICAgfVxuICAgICAgY29uc3QgZCA9IG9mZiAtIHRoaXMubnVkZ2VPZmZzZXQ7XG4gICAgICBpZiAoZCAhPT0gMCkge1xuICAgICAgICB0aGlzLmRpZU1lc2hBLnBvc2l0aW9uLnkgKz0gZDtcbiAgICAgICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi55ICs9IGQ7XG4gICAgICAgIHRoaXMubnVkZ2VPZmZzZXQgPSBvZmY7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIDNEIGJyYXNzIGRpY2Ugcm9sbCBhbmltYXRpb25cbiAgICBpZiAodGhpcy5kaWNlQW5pbS5hY3RpdmUgJiYgdGhpcy5kaWVNZXNoQSAmJiB0aGlzLmRpZU1lc2hCKSB7XG4gICAgICB0aGlzLmRpY2VBbmltLmVsYXBzZWQgKz0gZHQ7XG4gICAgICBjb25zdCB1ID0gTWF0aC5taW4oMSwgdGhpcy5kaWNlQW5pbS5lbGFwc2VkIC8gdGhpcy5kaWNlQW5pbS5kdXJhdGlvbik7XG4gICAgICBjb25zdCBlYXNlT3V0ID0gMSAtIE1hdGgucG93KDEgLSB1LCAzKTtcbiAgICAgIGNvbnN0IGJvdW5jZSA9IE1hdGguYWJzKE1hdGguc2luKHUgKiBNYXRoLlBJICogMi41KSkgKiAoMSAtIHUpICogMS4xNTtcblxuICAgICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi5sZXJwVmVjdG9ycyh0aGlzLmRpY2VBbmltLnN0YXJ0UG9zQSwgdGhpcy5kaWNlQW5pbS5lbmRQb3NBLCBlYXNlT3V0KTtcbiAgICAgIHRoaXMuZGllTWVzaEEucG9zaXRpb24ueSArPSBib3VuY2U7XG4gICAgICB0aGlzLmRpZU1lc2hBLnJvdGF0aW9uLnNldChcbiAgICAgICAgdGhpcy5kaWNlQW5pbS50YXJnZXRSb3RYQSAqIGVhc2VPdXQsXG4gICAgICAgIHRoaXMuZGljZUFuaW0udGFyZ2V0Um90WUEgKiBlYXNlT3V0ICsgKDEgLSBlYXNlT3V0KSAqIDQuMixcbiAgICAgICAgKDEgLSBlYXNlT3V0KSAqIDIuNFxuICAgICAgKTtcblxuICAgICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi5sZXJwVmVjdG9ycyh0aGlzLmRpY2VBbmltLnN0YXJ0UG9zQiwgdGhpcy5kaWNlQW5pbS5lbmRQb3NCLCBlYXNlT3V0KTtcbiAgICAgIHRoaXMuZGllTWVzaEIucG9zaXRpb24ueSArPSBib3VuY2UgKiAxLjE7XG4gICAgICB0aGlzLmRpZU1lc2hCLnJvdGF0aW9uLnNldChcbiAgICAgICAgdGhpcy5kaWNlQW5pbS50YXJnZXRSb3RYQiAqIGVhc2VPdXQsXG4gICAgICAgIHRoaXMuZGljZUFuaW0udGFyZ2V0Um90WUIgKiBlYXNlT3V0IC0gKDEgLSBlYXNlT3V0KSAqIDMuOCxcbiAgICAgICAgLSgxIC0gZWFzZU91dCkgKiAyLjFcbiAgICAgICk7XG5cbiAgICAgIGlmICh1ID49IDEpIHtcbiAgICAgICAgdGhpcy5kaWNlQW5pbS5hY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgY29uc3QgY2IgPSB0aGlzLmRpY2VBbmltLm9uQ29tcGxldGU7XG4gICAgICAgIHRoaXMuZGljZUFuaW0ub25Db21wbGV0ZSA9IG51bGw7XG4gICAgICAgIGNiPy4oKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYnVyc3QgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlR3JvdXAucmVtb3ZlKHAubWVzaCk7XG4gICAgICAgIChwLm1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWF0ZXJpYWwpLmRpc3Bvc2UoKTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudmVsLnkgLT0gNy44ICogZHQ7XG4gICAgICBwLm1lc2gucG9zaXRpb24uYWRkU2NhbGVkVmVjdG9yKHAudmVsLCBkdCk7XG4gICAgICBwLm1lc2gucm90YXRpb24ueCArPSA1ICogZHQ7XG4gICAgICBwLm1lc2gucm90YXRpb24ueSArPSA0ICogZHQ7XG4gICAgICAocC5tZXNoLm1hdGVyaWFsIGFzIFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKS5vcGFjaXR5ID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICB9XG4gIH1cblxuICAvKiogRGljZSBob3AgZ2VudGx5IHdoaWxlIGEgaHVtYW4gcGxheWVyIGNhbiByb2xsICgyRCB0cmF5IGdsb3cgLyBkaWNlIG51ZGdlKS4gKi9cbiAgcHVibGljIHNldFJvbGxOdWRnZShvbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubnVkZ2VPbiA9IG9uO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkSW1hZ2Uoc3JjOiBzdHJpbmcpOiBQcm9taXNlPEhUTUxJbWFnZUVsZW1lbnQ+IHtcbiAgICBsZXQgcHIgPSB0aGlzLmltZ0NhY2hlLmdldChzcmMpO1xuICAgIGlmICghcHIpIHtcbiAgICAgIHByID0gbmV3IFByb21pc2UoKHJlcywgcmVqKSA9PiB7XG4gICAgICAgIGNvbnN0IGltID0gbmV3IEltYWdlKCk7XG4gICAgICAgIGltLm9ubG9hZCA9ICgpID0+IHJlcyhpbSk7XG4gICAgICAgIGltLm9uZXJyb3IgPSAoKSA9PiByZWoobmV3IEVycm9yKCdpbWFnZSAnICsgc3JjKSk7XG4gICAgICAgIGltLnNyYyA9IHNyYztcbiAgICAgIH0pO1xuICAgICAgdGhpcy5pbWdDYWNoZS5zZXQoc3JjLCBwcik7XG4gICAgfVxuICAgIHJldHVybiBwcjtcbiAgfVxuXG4gIC8qKlxuICAgKiBCb2FyZCBsb29rLCBhcyBpbiB0aGUgMkQgZ2FtZTogdGhlIGNob3NlbiBib2FyZCBwaWN0dXJlIHdpdGggYSBuYW1lIHJpYmJvbiBpbiBlYWNoXG4gICAqIHBsYXllcidzIGNvbG91ciBhdCB0aGUgZW5kIG9mIHRoZWlyIGFybSwgZmFjaW5nIHRoZW0gKHNlYXQgMCBib3R0b20sIHRoZW4gY2xvY2t3aXNlKS5cbiAgICovXG4gIHB1YmxpYyBzZXRCb2FyZExvb2soYm9hcmRTcmM6IHN0cmluZywgcmliYm9uczogQXJyYXk8eyBzZWF0OiBudW1iZXI7IGhleDogc3RyaW5nOyBjb2luU3JjOiBzdHJpbmc7IHRleHQ6IHN0cmluZyB9Pik6IHZvaWQge1xuICAgIGNvbnN0IGtleSA9IGJvYXJkU3JjICsgJ3wnICsgcmliYm9ucy5tYXAoKHIpID0+IGAke3Iuc2VhdH0ke3IuaGV4fSR7ci50ZXh0fWApLmpvaW4oJywnKTtcbiAgICBpZiAoa2V5ID09PSB0aGlzLmJvYXJkTG9va0tleSkgcmV0dXJuO1xuICAgIHRoaXMuYm9hcmRMb29rS2V5ID0ga2V5O1xuICAgIFByb21pc2UuYWxsKFt0aGlzLmxvYWRJbWFnZShib2FyZFNyYyksIC4uLnJpYmJvbnMubWFwKChyKSA9PiB0aGlzLmxvYWRJbWFnZShyLmNvaW5TcmMpLmNhdGNoKCgpID0+IG51bGwpKV0pXG4gICAgICAudGhlbigoW2JvYXJkLCAuLi5jb2luc10pID0+IHtcbiAgICAgICAgaWYgKGtleSAhPT0gdGhpcy5ib2FyZExvb2tLZXkgfHwgIXRoaXMuYm9hcmRNYXQpIHJldHVybjtcbiAgICAgICAgY29uc3QgQlcgPSAxMjU0O1xuICAgICAgICBjb25zdCBTID0gMjA0ODtcbiAgICAgICAgY29uc3QgY3YgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICAgICAgY3Yud2lkdGggPSBjdi5oZWlnaHQgPSBTO1xuICAgICAgICBjb25zdCB4ID0gY3YuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICAgICAgaWYgKCF4KSByZXR1cm47XG4gICAgICAgIHguZHJhd0ltYWdlKGJvYXJkIGFzIEhUTUxJbWFnZUVsZW1lbnQsIDAsIDAsIFMsIFMpO1xuICAgICAgICB4LnNjYWxlKFMgLyBCVywgUyAvIEJXKTtcbiAgICAgICAgY29uc3QgUklCOiBSZWNvcmQ8bnVtYmVyLCBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0+ID0ge1xuICAgICAgICAgIDA6IFs2MjcsIDEyMjcsIDBdLFxuICAgICAgICAgIDE6IFsyNiwgNjI3LCAtTWF0aC5QSSAvIDJdLFxuICAgICAgICAgIDI6IFs2MjcsIDI2LCBNYXRoLlBJXSxcbiAgICAgICAgICAzOiBbMTIyOCwgNjI3LCBNYXRoLlBJIC8gMl0sXG4gICAgICAgIH07XG4gICAgICAgIHgudGV4dEFsaWduID0gJ2xlZnQnO1xuICAgICAgICByaWJib25zLmZvckVhY2goKHIsIGkpID0+IHtcbiAgICAgICAgICBjb25zdCBbY3gsIGN5LCBhbmddID0gUklCW3Iuc2VhdF07XG4gICAgICAgICAgbGV0IGZzID0gMjg7XG4gICAgICAgICAgY29uc3QgZm9udCA9ICgpID0+IGBib2xkICR7ZnN9cHggXCJTZWdvZSBVSVwiLFJvYm90byxzYW5zLXNlcmlmYDtcbiAgICAgICAgICB4LmZvbnQgPSBmb250KCk7XG4gICAgICAgICAgd2hpbGUgKHgubWVhc3VyZVRleHQoci50ZXh0KS53aWR0aCA+IDQ0MCAmJiBmcyA+IDE2KSB7XG4gICAgICAgICAgICBmcy0tO1xuICAgICAgICAgICAgeC5mb250ID0gZm9udCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBjb25zdCB3ID0geC5tZWFzdXJlVGV4dChyLnRleHQpLndpZHRoICsgODQ7XG4gICAgICAgICAgY29uc3QgaCA9IDQ2O1xuICAgICAgICAgIHguc2F2ZSgpO1xuICAgICAgICAgIHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gICAgICAgICAgeC5yb3RhdGUoYW5nKTtcbiAgICAgICAgICB4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGlmICh4LnJvdW5kUmVjdCkgeC5yb3VuZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDIxKTtcbiAgICAgICAgICBlbHNlIHgucmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCk7XG4gICAgICAgICAgeC5maWxsU3R5bGUgPSByLmhleDtcbiAgICAgICAgICB4LmZpbGwoKTtcbiAgICAgICAgICB4LmxpbmVXaWR0aCA9IDM7XG4gICAgICAgICAgeC5zdHJva2VTdHlsZSA9ICcjZmZlMTk2JztcbiAgICAgICAgICB4LnN0cm9rZSgpO1xuICAgICAgICAgIGNvbnN0IGNpID0gY29pbnNbaV0gYXMgSFRNTEltYWdlRWxlbWVudCB8IG51bGw7XG4gICAgICAgICAgaWYgKGNpICYmIGNpLm5hdHVyYWxXaWR0aCkge1xuICAgICAgICAgICAgY29uc3QgY2ggPSAzODtcbiAgICAgICAgICAgIGNvbnN0IGN3ID0gKGNpLm5hdHVyYWxXaWR0aCAqIGNoKSAvIGNpLm5hdHVyYWxIZWlnaHQ7XG4gICAgICAgICAgICB4LmRyYXdJbWFnZShjaSwgLXcgLyAyICsgMTIsIC1jaCAvIDIsIGN3LCBjaCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgICAgeC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgICAgICAgeC5saW5lV2lkdGggPSA0O1xuICAgICAgICAgIHguc3Ryb2tlU3R5bGUgPSAnIzJhMTAwMCc7XG4gICAgICAgICAgeC5zdHJva2VUZXh0KHIudGV4dCwgLXcgLyAyICsgNTYsIDEpO1xuICAgICAgICAgIHguZmlsbFN0eWxlID0gJyNmZmYnO1xuICAgICAgICAgIHguZmlsbFRleHQoci50ZXh0LCAtdyAvIDIgKyA1NiwgMSk7XG4gICAgICAgICAgeC5yZXN0b3JlKCk7XG4gICAgICAgIH0pO1xuICAgICAgICAvLyBCdWlsZCB0aGUgc21hbGxlciBjb3BpZXMgKG1pcG1hcHMpIG91cnNlbHZlcy4gU29tZSBncmFwaGljcyBkcml2ZXJzIGZpbGwgR1BVLW1hZGVcbiAgICAgICAgLy8gbWlwbWFwcyBvZiBhIGNhbnZhcyB0ZXh0dXJlIHdpdGggYmxhY2ssIHdoaWNoIGJsYWNrZWQgb3V0IHRoZSBmYXIgcGFydCBvZiB0aGUgYm9hcmQuXG4gICAgICAgIGNvbnN0IGxldmVsczogSFRNTENhbnZhc0VsZW1lbnRbXSA9IFtjdl07XG4gICAgICAgIGZvciAobGV0IHNpemUgPSBTIC8gMjsgc2l6ZSA+PSAxOyBzaXplIC89IDIpIHtcbiAgICAgICAgICBjb25zdCBwcmV2ID0gbGV2ZWxzW2xldmVscy5sZW5ndGggLSAxXTtcbiAgICAgICAgICBjb25zdCBjID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgICAgICAgYy53aWR0aCA9IGMuaGVpZ2h0ID0gc2l6ZTtcbiAgICAgICAgICBjb25zdCBjeDIgPSBjLmdldENvbnRleHQoJzJkJyk7XG4gICAgICAgICAgaWYgKGN4Mikge1xuICAgICAgICAgICAgY3gyLmltYWdlU21vb3RoaW5nRW5hYmxlZCA9IHRydWU7XG4gICAgICAgICAgICBjeDIuaW1hZ2VTbW9vdGhpbmdRdWFsaXR5ID0gJ2hpZ2gnO1xuICAgICAgICAgICAgY3gyLmRyYXdJbWFnZShwcmV2LCAwLCAwLCBzaXplLCBzaXplKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgbGV2ZWxzLnB1c2goYyk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgdGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUoY3YpO1xuICAgICAgICB0ZXgubWlwbWFwcyA9IGxldmVscyBhcyB1bmtub3duIGFzIFRIUkVFLlRleHR1cmVbJ21pcG1hcHMnXTtcbiAgICAgICAgdGV4LmdlbmVyYXRlTWlwbWFwcyA9IGZhbHNlO1xuICAgICAgICB0ZXgubWluRmlsdGVyID0gVEhSRUUuTGluZWFyTWlwbWFwTGluZWFyRmlsdGVyO1xuICAgICAgICB0ZXgubWFnRmlsdGVyID0gVEhSRUUuTGluZWFyRmlsdGVyO1xuICAgICAgICB0ZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgICAgICB0ZXguYW5pc290cm9weSA9IDg7XG4gICAgICAgIGNvbnN0IG9sZCA9IHRoaXMuYm9hcmRUZXg7XG4gICAgICAgIHRoaXMuYm9hcmRNYXQubWFwID0gdGV4O1xuICAgICAgICB0aGlzLmJvYXJkTWF0Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5ib2FyZFRleCA9IHRleDtcbiAgICAgICAgaWYgKG9sZCAmJiBvbGQgIT09IHRleCkgb2xkLmRpc3Bvc2UoKTtcbiAgICAgIH0pXG4gICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAvLyBrZWVwIHRoZSBib2FyZCBhcyBpdCBpcyBpZiBhIHBpY3R1cmUgY291bGQgbm90IGJlIGxvYWRlZFxuICAgICAgICBpZiAoa2V5ID09PSB0aGlzLmJvYXJkTG9va0tleSkgdGhpcy5ib2FyZExvb2tLZXkgPSAnJztcbiAgICAgIH0pO1xuICB9XG5cbiAgLyoqIFRoZSBkaWNlIHRyYXkgc2hvd3MgdGhlIGN1cnJlbnQgcGxheWVyJ3MgdmVsdmV0IG1hdCwgZmFkaW5nIG9uIHR1cm4gY2hhbmdlIChhcyBpbiAyRCkuICovXG4gIHB1YmxpYyBzZXRUcmF5TWF0KGNvbG9yOiBzdHJpbmcsIHNyYzogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKGNvbG9yID09PSB0aGlzLm1hdE5vdyB8fCB0aGlzLm1hdExheWVycy5sZW5ndGggPCAyKSByZXR1cm47XG4gICAgdGhpcy5tYXROb3cgPSBjb2xvcjtcbiAgICBsZXQgdGV4ID0gdGhpcy50ZXhDYWNoZS5nZXQoc3JjKTtcbiAgICBpZiAoIXRleCkge1xuICAgICAgdGV4ID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKS5sb2FkKHNyYyk7XG4gICAgICB0ZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgICAgdGV4LmNlbnRlci5zZXQoMC41LCAwLjUpO1xuICAgICAgdGV4LnJvdGF0aW9uID0gTWF0aC5QSSAvIDI7IC8vIHRoZSBtYXQgcGljdHVyZSBpcyBsYW5kc2NhcGU7IHRoZSB0cmF5IGlzIGRlZXBlciB0aGFuIHdpZGVcbiAgICAgIHRleC5hbmlzb3Ryb3B5ID0gNDtcbiAgICAgIHRoaXMudGV4Q2FjaGUuc2V0KHNyYywgdGV4KTtcbiAgICB9XG4gICAgLy8gdGhlIGxheWVyIHRoYXQgaXMgbGVzcyB2aXNpYmxlIGJlY29tZXMgdGhlIG5ldyBvbmUsIG9uIHRvcFxuICAgIGNvbnN0IFthLCBiXSA9IHRoaXMubWF0TGF5ZXJzWzBdLm1hdC5vcGFjaXR5IDw9IHRoaXMubWF0TGF5ZXJzWzFdLm1hdC5vcGFjaXR5ID8gW3RoaXMubWF0TGF5ZXJzWzBdLCB0aGlzLm1hdExheWVyc1sxXV0gOiBbdGhpcy5tYXRMYXllcnNbMV0sIHRoaXMubWF0TGF5ZXJzWzBdXTtcbiAgICBhLm1hdC5tYXAgPSB0ZXg7XG4gICAgYS5tYXQubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgIGEubWVzaC5yZW5kZXJPcmRlciA9IDI7XG4gICAgYi5tZXNoLnJlbmRlck9yZGVyID0gMTtcbiAgICBhLnRhcmdldCA9IDE7XG4gICAgYi50YXJnZXQgPSAwO1xuICAgIGEubWVzaC52aXNpYmxlID0gdHJ1ZTtcbiAgfVxuXG4gIC8qKiBab29tIGJ1dHRvbjogY2xvc2UgdmlldyBvZiB0aGUgY3VycmVudCBwbGF5ZXIncyBjb3JuZXIgb2YgdGhlIGJvYXJkLCBvciBiYWNrIHRvIHRoZSBub3JtYWwgdmlldy4gKi9cbiAgcHVibGljIHRvZ2dsZVpvb20oc2lkZTogMCB8IDEgfCAyIHwgMyk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnpvb21lZCkge1xuICAgICAgdGhpcy56b29tZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucmVzZXRDYW1lcmEoZmFsc2UpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLnpvb21lZCA9IHRydWU7XG4gICAgY29uc3QgaG9tZSA9IGdldFN0ZXBXb3JsZFBvcyhzaWRlLCAyLCAwKTtcbiAgICBjb25zdCBvdXQgPSBuZXcgVEhSRUUuVmVjdG9yMyhob21lLngsIDAsIGhvbWUueikubm9ybWFsaXplKCk7XG4gICAgY29uc3QgdHggPSBob21lLng7XG4gICAgY29uc3QgdHogPSBob21lLno7XG4gICAgdGhpcy5jb250cm9scy50YXJnZXQuc2V0KHR4LCAwLjM1LCB0eik7XG4gICAgLy8gc2VlbiBmcm9tIHRoYXQgcGxheWVyJ3Mgb3duIHNpZGUgb2YgdGhlIHRhYmxlXG4gICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KHR4ICsgb3V0LnggKiA1LjUsIDkuMiwgdHogKyBvdXQueiAqIDUuNSk7XG4gICAgdGhpcy5jb250cm9scy51cGRhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBpc1pvb21lZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy56b29tZWQ7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKCk6IHZvaWQge1xuICAgIHRoaXMucmVuZGVyZXIucmVuZGVyKHRoaXMuc2NlbmUsIHRoaXMuY2FtZXJhKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuY29udHJvbHMuZGlzcG9zZSgpO1xuICAgIHRoaXMucmVuZGVyZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2VhdFNpZGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEJPQVJEX1NJWkUgPSAxMi42OyAvLyBXb3JsZCB1bml0cyBhY3Jvc3MgdGhlIGl2b3J5IGJvYXJkIHN1cmZhY2VcbmV4cG9ydCBjb25zdCBCT0FSRF9TVVJGQUNFX1kgPSAwLjU2OyAvLyBUb3Agc3VyZmFjZSBoZWlnaHQgb2YgdGhlIGJvYXJkXG5cbmV4cG9ydCBjb25zdCBTVEVQX1ZFRURVID0gLTE7XG5leHBvcnQgY29uc3QgU1RFUF9PV05fQ09MX0VORCA9IDQ7XG5leHBvcnQgY29uc3QgU1RFUF9NQUxBSV9GT09UID0gNTE7XG5leHBvcnQgY29uc3QgU1RFUF9NQUxBSV9TVEFSVCA9IDUyO1xuZXhwb3J0IGNvbnN0IFNURVBfTUFMQUlfRU5EID0gNTY7XG5leHBvcnQgY29uc3QgU1RFUF9ET0tLVSA9IDU3O1xuZXhwb3J0IGNvbnN0IFNURVBfUEFaSFVUSEFMID0gNTg7XG4vKiogU2FtZSBhcyB0aGUgMkQgZ2FtZTogYSBjb2luIGZyb20gc3RlcCAzOSBvbiBpcyBhIFBhemhhIGthYWkgKFx1RDgzRVx1REQ2RCkuICovXG5leHBvcnQgY29uc3QgU1RFUF9QQVpIQV9LQUFJID0gMzk7XG5cbi8qKlxuICogU3RlcHMgb24gdGhlIDAuLjUxIHRyYWNrIHRoYXQgY29ycmVzcG9uZCB0byB0aGUgOCBjcm9zc2VkIChYKSBzYWZlIHNxdWFyZXMuXG4gKiBJZGVudGljYWwgZm9yIGV2ZXJ5IHBsYXllciBkdWUgdG8gNC13YXkgcm90YXRpb25hbCBzeW1tZXRyeSFcbiAqL1xuZXhwb3J0IGNvbnN0IFNBRkVfU1RFUFMgPSBuZXcgU2V0PG51bWJlcj4oWzQsIDEwLCAxNiwgMjIsIDI4LCAzNCwgNDAsIDQ2XSk7XG5cbi8qKlxuICogQ2FsaWJyYXRlZCBub3JtYWxpemVkIFswLi4xXSBncmlkIGNlbGwgY2VudGVycyBtZWFzdXJlZCBkaXJlY3RseSBmcm9tXG4gKiBhc3NldHMvdGV4dHVyZXMvYm9hcmRfdG9wLnBuZyBzbyBldmVyeSAzRCBwYXduIHNpdHMgZGVhZC1jZW50ZXIgaW4gaXRzIHJlZCBzcXVhcmUuXG4gKi9cbmNvbnN0IFhfRURHRVMgPSBbXG4gIDAuMDM5OSwgMC4xMTE2LCAwLjE4MTgsIDAuMjUyMCwgMC4zMjE0LFxuICAwLjM4NTIsIDAuNDYxNSwgMC41Mzc4LCAwLjYxNDAsXG4gIDAuNjc3OCwgMC43NDcyLCAwLjgxNzQsIDAuODg4NCwgMC45NTkzLFxuXTtcblxuY29uc3QgWV9FREdFUyA9IFtcbiAgMC4wMzY3LCAwLjExMjQsIDAuMTg1MCwgMC4yNTY4LCAwLjMyNzAsXG4gIDAuMzkyMywgMC40NjQxLCAwLjUzNTksIDAuNjA3NyxcbiAgMC42NzQ2LCAwLjc0NDAsIDAuODE1OCwgMC44ODM2LCAwLjk1NTMsXG5dO1xuXG5mdW5jdGlvbiBjZWxsQ2VudGVyTm9ybShlZGdlczogbnVtYmVyW10sIGlkeDogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKGlkeCA+PSAwICYmIGlkeCA8IDEzKSB7XG4gICAgcmV0dXJuIChlZGdlc1tpZHhdICsgZWRnZXNbaWR4ICsgMV0pICogMC41O1xuICB9XG4gIC8vIEV4dHJhcG9sYXRlIHNtb290aGx5IGZvciBvdXQtb2YtZ3JpZCBNYWxhaS9Eb2trdSBwb3NpdGlvbnNcbiAgY29uc3QgYXZnID0gMC4wNzA1O1xuICBpZiAoaWR4IDwgMCkgcmV0dXJuIGVkZ2VzWzBdICsgKGlkeCArIDAuNSkgKiBhdmc7XG4gIHJldHVybiBlZGdlc1sxM10gKyAoaWR4IC0gMTIuNSkgKiBhdmc7XG59XG5cbi8qKlxuICogQ29udmVydCBmcmFjdGlvbmFsIGdyaWQgY29vcmRpbmF0ZSAoY29sLCByb3cpIHdoZXJlIGNvbCwgcm93IGluIFswLi4xMl1cbiAqIGludG8gM0Qgd29ybGQgKHgsIHopIG9uIHRoZSBib2FyZCBzdXJmYWNlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ3JpZFRvV29ybGQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyKTogeyB4OiBudW1iZXI7IHo6IG51bWJlciB9IHtcbiAgY29uc3QgY0Zsb29yID0gTWF0aC5mbG9vcihjb2wpO1xuICBjb25zdCBjRnJhYyA9IGNvbCAtIGNGbG9vcjtcbiAgY29uc3QgckZsb29yID0gTWF0aC5mbG9vcihyb3cpO1xuICBjb25zdCByRnJhYyA9IHJvdyAtIHJGbG9vcjtcblxuICBjb25zdCB1MCA9IGNlbGxDZW50ZXJOb3JtKFhfRURHRVMsIGNGbG9vcik7XG4gIGNvbnN0IHUxID0gY2VsbENlbnRlck5vcm0oWF9FREdFUywgY0Zsb29yICsgMSk7XG4gIGNvbnN0IHUgPSB1MCArICh1MSAtIHUwKSAqIGNGcmFjO1xuXG4gIGNvbnN0IHYwID0gY2VsbENlbnRlck5vcm0oWV9FREdFUywgckZsb29yKTtcbiAgY29uc3QgdjEgPSBjZWxsQ2VudGVyTm9ybShZX0VER0VTLCByRmxvb3IgKyAxKTtcbiAgY29uc3QgdiA9IHYwICsgKHYxIC0gdjApICogckZyYWM7XG5cbiAgcmV0dXJuIHtcbiAgICB4OiAodSAtIDAuNSkgKiBCT0FSRF9TSVpFLFxuICAgIHo6ICh2IC0gMC41KSAqIEJPQVJEX1NJWkUsXG4gIH07XG59XG5cbi8qKlxuICogUm90YXRlIGEgKGNvbCwgcm93KSBjb29yZGluYXRlIGNsb2Nrd2lzZSBieSBzaWRlICogOTAgZGVncmVlcyBhcm91bmQgY2VudGVyICg2LCA2KS5cbiAqIHNpZGUgMCA9IFNvdXRoIChCb3R0b20pLCAxID0gV2VzdCAoTGVmdCksIDIgPSBOb3J0aCAoVG9wKSwgMyA9IEVhc3QgKFJpZ2h0KVxuICovXG5leHBvcnQgZnVuY3Rpb24gcm90YXRlR3JpZChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHNpZGU6IFNlYXRTaWRlKTogW251bWJlciwgbnVtYmVyXSB7XG4gIGNvbnN0IGR4ID0gY29sIC0gNjtcbiAgY29uc3QgZHkgPSByb3cgLSA2O1xuICBzd2l0Y2ggKHNpZGUpIHtcbiAgICBjYXNlIDA6IHJldHVybiBbNiArIGR4LCA2ICsgZHldO1xuICAgIGNhc2UgMTogcmV0dXJuIFs2IC0gZHksIDYgKyBkeF07XG4gICAgY2FzZSAyOiByZXR1cm4gWzYgLSBkeCwgNiAtIGR5XTtcbiAgICBjYXNlIDM6IHJldHVybiBbNiArIGR5LCA2IC0gZHhdO1xuICB9XG59XG5cbi8qKlxuICogRXhhY3QgNTItc3F1YXJlIG1haW4gdHJhY2sgKHN0ZXBzIDAuLjUxKSBmb3IgU291dGggcGxheWVyIChzaWRlIDApLFxuICogdHJhY2VkIGRpcmVjdGx5IGZyb20gcmVmZXJlbmNlIGltYWdlIDAyLnBuZzpcbiAqIC0gT3duIGNlbnRlciBjb2x1bW4gZ29pbmcgZG93bjogKDYsOCkgLT4gKDYsMTIpIFtzdGVwcyAwLi40XVxuICogLSBDbG9ja3dpc2UgYXJvdW5kIG91dGVyIHBlcmltZXRlciBvZiBhbGwgNCBhcm1zOiAoNSwxMikgLT4gLi4uIC0+ICg3LDEyKSBbc3RlcHMgNS4uNTFdXG4gKi9cbmNvbnN0IFNPVVRIX01BSU5fVFJBQ0s6IEFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW1xuICAvLyBPd24gY2VudGVyIGNvbHVtbiAoc3RlcHMgMC4uNClcbiAgWzYsIDhdLCBbNiwgOV0sIFs2LCAxMF0sIFs2LCAxMV0sIFs2LCAxMl0sXG4gIC8vIEJvdHRvbSBhcm0gbGVmdCBjb2wgdXAgKDUuLjkpXG4gIFs1LCAxMl0sIFs1LCAxMV0sIFs1LCAxMF0sIFs1LCA5XSwgWzUsIDhdLFxuICAvLyBCb3R0b20tbGVmdCBjb3JuZXIgWCAoMTApXG4gIFs0LCA4XSxcbiAgLy8gTGVmdCBhcm0gYm90dG9tIHJvdyBsZWZ0ICgxMS4uMTUpXG4gIFs0LCA3XSwgWzMsIDddLCBbMiwgN10sIFsxLCA3XSwgWzAsIDddLFxuICAvLyBMZWZ0IGFybSB0aXAgWCAoMTYpXG4gIFswLCA2XSxcbiAgLy8gTGVmdCBhcm0gdG9wIHJvdyByaWdodCAoMTcuLjIxKVxuICBbMCwgNV0sIFsxLCA1XSwgWzIsIDVdLCBbMywgNV0sIFs0LCA1XSxcbiAgLy8gVG9wLWxlZnQgY29ybmVyIFggKDIyKVxuICBbNCwgNF0sXG4gIC8vIFRvcCBhcm0gbGVmdCBjb2wgdXAgKDIzLi4yNylcbiAgWzUsIDRdLCBbNSwgM10sIFs1LCAyXSwgWzUsIDFdLCBbNSwgMF0sXG4gIC8vIFRvcCBhcm0gdGlwIFggKDI4KVxuICBbNiwgMF0sXG4gIC8vIFRvcCBhcm0gcmlnaHQgY29sIGRvd24gKDI5Li4zMylcbiAgWzcsIDBdLCBbNywgMV0sIFs3LCAyXSwgWzcsIDNdLCBbNywgNF0sXG4gIC8vIFRvcC1yaWdodCBjb3JuZXIgWCAoMzQpXG4gIFs4LCA0XSxcbiAgLy8gUmlnaHQgYXJtIHRvcCByb3cgcmlnaHQgKDM1Li4zOSlcbiAgWzgsIDVdLCBbOSwgNV0sIFsxMCwgNV0sIFsxMSwgNV0sIFsxMiwgNV0sXG4gIC8vIFJpZ2h0IGFybSB0aXAgWCAoNDApXG4gIFsxMiwgNl0sXG4gIC8vIFJpZ2h0IGFybSBib3R0b20gcm93IGxlZnQgKDQxLi40NSlcbiAgWzEyLCA3XSwgWzExLCA3XSwgWzEwLCA3XSwgWzksIDddLCBbOCwgN10sXG4gIC8vIEJvdHRvbS1yaWdodCBjb3JuZXIgWCAoNDYpXG4gIFs4LCA4XSxcbiAgLy8gQm90dG9tIGFybSByaWdodCBjb2wgZG93biB0byBmb290IG9mIE1hbGFpICg0Ny4uNTEpXG4gIFs3LCA4XSwgWzcsIDldLCBbNywgMTBdLCBbNywgMTFdLCBbNywgMTJdLFxuXTtcblxuLypcbiAqIE1hbGFpICg1Mi4uNTYpLCBEb2trdSAoNTcpIGFuZCBmaW5pc2hlZCBjb2lucyAoNTgpOiB0aGUgc2FtZSBwbGFjZXMgYXMgb24gdGhlIDJEIGJvYXJkLlxuICogVGhlIDJEIGJvYXJkIGlzIDEyNTQgcHggd2l0aCBncmlkIGxpbmVzIGF0IFgyIC8gWTIgKHRoZSAzRCBib2FyZCBwaWN0dXJlIHVzZXMgdGhlIHNhbWUgZ3JpZCkuXG4gKiBQb3NpdGlvbnMgYXJlIGdpdmVuIGZvciB0aGUgYm90dG9tIHBsYXllciAoc2lkZSAwKSBpbiAyRCBncmlkLWxpbmUgdW5pdHMgKHUsIHYgaW4gMC4uMTMpXG4gKiBhbmQgdHVybmVkIGZvciB0aGUgb3RoZXIgc2lkZXMsIGV4YWN0bHkgbGlrZSB0aGUgMkQgZ2FtZSdzIHJvdCgpLlxuICovXG5jb25zdCBYMiA9IFs1MCwgMTQwLCAyMjgsIDMxNiwgNDAzLCA0ODMsIDU3NywgNjczLCA3NjksIDg0OCwgOTM1LCAxMDIzLCAxMTEyLCAxMjAwXTtcbmNvbnN0IFkyID0gWzUwLCAxNDQsIDIzNCwgMzI0LCA0MTMsIDQ5NCwgNTgzLCA2NzMsIDc2NCwgODQ3LCA5MzUsIDEwMjQsIDExMDksIDExOThdO1xuY29uc3QgQlcyID0gMTI1NDtcbmNvbnN0IFMyID0gODg7IC8vIDJEIHNxdWFyZSBzaXplIGluIHB4XG5mdW5jdGlvbiBpbnRlcnAyKGFycjogbnVtYmVyW10sIHU6IG51bWJlcik6IG51bWJlciB7XG4gIGlmICh1IDw9IDApIHJldHVybiBhcnJbMF0gKyB1ICogKGFyclsxXSAtIGFyclswXSk7XG4gIGlmICh1ID49IDEzKSByZXR1cm4gYXJyWzEzXSArICh1IC0gMTMpICogKGFyclsxM10gLSBhcnJbMTJdKTtcbiAgY29uc3QgaSA9IE1hdGguZmxvb3IodSk7XG4gIGNvbnN0IGYgPSB1IC0gaTtcbiAgcmV0dXJuIGFycltpXSArIGYgKiAoYXJyW2kgKyAxXSAtIGFycltpXSk7XG59XG5mdW5jdGlvbiB1bmludGVycDIoYXJyOiBudW1iZXJbXSwgcDogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKHAgPD0gYXJyWzBdKSByZXR1cm4gKHAgLSBhcnJbMF0pIC8gKGFyclsxXSAtIGFyclswXSk7XG4gIGlmIChwID49IGFyclsxM10pIHJldHVybiAxMyArIChwIC0gYXJyWzEzXSkgLyAoYXJyWzEzXSAtIGFyclsxMl0pO1xuICBsZXQgaSA9IDA7XG4gIHdoaWxlIChpIDwgMTIgJiYgcCA+IGFycltpICsgMV0pIGkrKztcbiAgcmV0dXJuIGkgKyAocCAtIGFycltpXSkgLyAoYXJyW2kgKyAxXSAtIGFycltpXSk7XG59XG4vKiogMkQgcm90KCk6IHR1cm4gKHUsIHYpIGEgcXVhcnRlciBjbG9ja3dpc2UgcGVyIHNpZGUuICovXG5mdW5jdGlvbiByb3QyKHU6IG51bWJlciwgdjogbnVtYmVyLCBzaWRlOiBTZWF0U2lkZSk6IFtudW1iZXIsIG51bWJlcl0ge1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHNpZGU7IGkrKykge1xuICAgIGNvbnN0IHQgPSB1O1xuICAgIHUgPSAxMyAtIHY7XG4gICAgdiA9IHQ7XG4gIH1cbiAgcmV0dXJuIFt1LCB2XTtcbn1cbmZ1bmN0aW9uIHJvdHZlYzIoZHg6IG51bWJlciwgZHk6IG51bWJlciwgc2lkZTogU2VhdFNpZGUpOiBbbnVtYmVyLCBudW1iZXJdIHtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzaWRlOyBpKyspIHtcbiAgICBjb25zdCB0ID0gZHg7XG4gICAgZHggPSAtZHk7XG4gICAgZHkgPSB0O1xuICB9XG4gIHJldHVybiBbZHgsIGR5XTtcbn1cbmNvbnN0IHB4VG9Xb3JsZCA9ICh4OiBudW1iZXIsIHk6IG51bWJlcikgPT4gKHsgeDogKHggLyBCVzIgLSAwLjUpICogQk9BUkRfU0laRSwgejogKHkgLyBCVzIgLSAwLjUpICogQk9BUkRfU0laRSB9KTtcblxuLyoqIEJvdHRvbSBwbGF5ZXIncyBzcG90cywgaW4gMkQgYm9hcmQgcGl4ZWxzIChmcm9tIHRoZSAyRCBnYW1lJ3MgaG9tZVhZOiB3aGVyZSBlYWNoIGNvaW4gc3RhbmRzKS4gKi9cbmNvbnN0IFNPVVRIX01BTEFJX0RPS0tVX1BYOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgW1gyWzhdICsgMC4zMiAqIFMyLCBZMlsxM11dLCAvLyA1MjogTWFsYWkgMSwgb3V0c2lkZSB0aGUgcmlnaHQgZWRnZSBvZiB5b3VyIG93biBhcm1cbiAgW1gyWzhdICsgMC4zMiAqIFMyLCBZMlsxMl1dLCAvLyA1MzogTWFsYWkgMlxuICBbWDJbOF0gKyAwLjMyICogUzIsIFkyWzExXV0sIC8vIDU0OiBNYWxhaSAzXG4gIFtYMls4XSArIDAuMzIgKiBTMiwgWTJbMTBdXSwgLy8gNTU6IE1hbGFpIDRcbiAgW1gyWzldICsgMTIsIDg3OF0sICAgICAgICAgICAvLyA1NjogTWFsYWkgNSwgdHVybmluZyBpbnRvIHRoZSBjb3JuZXJcbiAgW1gyWzldICsgMjksIDgyMF0sICAgICAgICAgICAvLyA1NzogRG9ra3UsIGluIHRoZSBjb3JuZXIgYmVzaWRlIHRoZSBjcm9zc2VkIHNxdWFyZVxuXTtcbi8qKiBTcG90IGluIDJEIGdyaWQtbGluZSB1bml0cyBmb3IgYW55IHNpZGUuICovXG5mdW5jdGlvbiBtYWxhaVVWKHNpZGU6IFNlYXRTaWRlLCBzdGVwOiBudW1iZXIpOiBbbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3QgW3gsIHldID0gU09VVEhfTUFMQUlfRE9LS1VfUFhbc3RlcCAtIFNURVBfTUFMQUlfU1RBUlRdO1xuICByZXR1cm4gcm90Mih1bmludGVycDIoWDIsIHgpLCB1bmludGVycDIoWTIsIHkpLCBzaWRlKTtcbn1cbi8qKiBXb3JsZCBwb3NpdGlvbiBvZiBhIE1hbGFpIC8gRG9ra3Ugc3BvdDsgdW5pdCA+IDAgcGxhY2VzIGV4dHJhIGNvaW5zIGJlc2lkZSBpdCwgYXdheSBmcm9tIHRoZSBhcm0gKGFzIGluIDJEKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBtYWxhaVdvcmxkUG9zKHNpZGU6IFNlYXRTaWRlLCBzdGVwOiBudW1iZXIsIHVuaXQgPSAwKTogeyB4OiBudW1iZXI7IHo6IG51bWJlciB9IHtcbiAgY29uc3QgW3UsIHZdID0gbWFsYWlVVihzaWRlLCBzdGVwKTtcbiAgY29uc3QgW2R4LCBkeV0gPSByb3R2ZWMyKHVuaXQgKiAwLjQgKiBTMiwgMCwgc2lkZSk7XG4gIHJldHVybiBweFRvV29ybGQoaW50ZXJwMihYMiwgdSkgKyBkeCwgaW50ZXJwMihZMiwgdikgKyBkeSk7XG59XG4vKiogQ29pbnMgc3RpbGwgYXQgaG9tZSBpbiB0aGUgY2VudHJlOiB0aGUgMkQgZ2FtZSdzIHNpeCBwbGFjZXMgaW4gZWFjaCBwbGF5ZXIncyB0cmlhbmdsZS4gKi9cbmNvbnN0IEJBU0UwOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtbLTAuNTUsIDEuMTVdLCBbMCwgMS4xNV0sIFswLjU1LCAxLjE1XSwgWy0wLjI4LCAwLjhdLCBbMC4yOCwgMC44XSwgWzAsIDAuNDddXTtcbmZ1bmN0aW9uIHZlZWR1V29ybGRQb3Moc2lkZTogU2VhdFNpZGUsIHNsb3Q6IG51bWJlcik6IHsgeDogbnVtYmVyOyB6OiBudW1iZXIgfSB7XG4gIGNvbnN0IFtidSwgYnZdID0gQkFTRTBbc2xvdCAlIEJBU0UwLmxlbmd0aF07XG4gIGNvbnN0IFtkdSwgZHZdID0gcm90dmVjMihidSwgYnYsIHNpZGUpO1xuICByZXR1cm4gcHhUb1dvcmxkKGludGVycDIoWDIsIDYuNSArIGR1KSwgaW50ZXJwMihZMiwgNi41ICsgZHYpKTtcbn1cbi8qKiBPbmUgMkQgc3F1YXJlICg4OCBweCkgaW4gd29ybGQgdW5pdHMuICovXG5leHBvcnQgY29uc3QgU1FVQVJFX1dPUkxEID0gKFMyIC8gQlcyKSAqIEJPQVJEX1NJWkU7XG4vKiogRmluaXNoZWQgY29pbnM6IGEgcm93IG9mIHNpeCBpbiB0aGUgY29ybmVyIGJlbG93IHlvdXIgTWFsYWkgKDJEIEZJTjApLiAqL1xuZnVuY3Rpb24gZmluaXNoV29ybGRQb3Moc2lkZTogU2VhdFNpZGUsIHNsb3Q6IG51bWJlcik6IHsgeDogbnVtYmVyOyB6OiBudW1iZXIgfSB7XG4gIGNvbnN0IFt1LCB2XSA9IHJvdDIoOS4zNSArIDAuNSAqIChzbG90ICUgNiksIDEyLjU1LCBzaWRlKTtcbiAgcmV0dXJuIHB4VG9Xb3JsZChpbnRlcnAyKFgyLCB1KSwgaW50ZXJwMihZMiwgdikpO1xufVxuXG4vKipcbiAqIFJldHVybnMgYSBjYW5vbmljYWwgYm9hcmQtc3F1YXJlIGtleSBmb3IgY29sbGlzaW9uIC8gY3V0dGluZyBjaGVja3MhXG4gKiAtIFN0ZXBzIDAuLjUxOiByZXR1cm5zIFwiYyxyXCIgb2YgdGhlIHBoeXNpY2FsIGdyaWQgc3F1YXJlIChzaGFyZWQgYWNyb3NzIGFsbCBwbGF5ZXJzKVxuICogLSBTdGVwcyA1Mi4uNTYgKE1hbGFpKTogcHJpdmF0ZSB0byBlYWNoIHBsYXllciAoXCJtYWxhaV9zaWRlX3N0ZXBcIilcbiAqIC0gU3RlcCA1NyAoRG9ra3UpOiBPTkUgc2hhcmVkIHNwb3QgZm9yIGFsbCBwbGF5ZXJzIChcIkRPS0tVXCIpXG4gKiAtIFN0ZXAgLTEgLyA1ODogbm9uLWNvbGxpZGluZ1xuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3F1YXJlS2V5KHNpZGU6IFNlYXRTaWRlLCBzdGVwOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoc3RlcCA9PT0gU1RFUF9WRUVEVSkgcmV0dXJuIGBWRUVEVV8ke3NpZGV9YDtcbiAgaWYgKHN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSByZXR1cm4gYFBBWkhVVEhBTF8ke3NpZGV9YDtcbiAgaWYgKHN0ZXAgPT09IFNURVBfRE9LS1UpIHJldHVybiAnRE9LS1UnO1xuICBpZiAoc3RlcCA+PSBTVEVQX01BTEFJX1NUQVJUICYmIHN0ZXAgPD0gU1RFUF9NQUxBSV9FTkQpIHtcbiAgICByZXR1cm4gYE1BTEFJXyR7c2lkZX1fJHtzdGVwfWA7XG4gIH1cbiAgY29uc3QgW2MsIHJdID0gcm90YXRlR3JpZChTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdWzBdLCBTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdWzFdLCBzaWRlKTtcbiAgcmV0dXJuIGAke01hdGgucm91bmQoYyl9LCR7TWF0aC5yb3VuZChyKX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNTdGVwU2FmZShzdGVwOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKHN0ZXAgPT09IFNURVBfVkVFRFUgfHwgc3RlcCA9PT0gU1RFUF9QQVpIVVRIQUwpIHJldHVybiB0cnVlO1xuICBpZiAoc3RlcCA+PSBTVEVQX01BTEFJX1NUQVJUICYmIHN0ZXAgPD0gU1RFUF9NQUxBSV9FTkQpIHJldHVybiB0cnVlO1xuICByZXR1cm4gU0FGRV9TVEVQUy5oYXMoc3RlcCk7XG59XG5cbi8qKlxuICogUmV0dXJucyB0aGUgM0Qgd29ybGQgcG9zaXRpb24gKHgsIHopIGZvciBhIHBpZWNlIGF0IChzaWRlLCBzdGVwKS5cbiAqIHNsb3RJbmRleCAoMC4uNSkgZmFucyBvdXQgbXVsdGlwbGUgcGF3bnMgbmVhdGx5IGluc2lkZSBWZWVkdSBvciBQYXpodXRoYWwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdGVwV29ybGRQb3Moc2lkZTogU2VhdFNpZGUsIHN0ZXA6IG51bWJlciwgc2xvdEluZGV4ID0gMCk6IHsgeDogbnVtYmVyOyB6OiBudW1iZXIgfSB7XG4gIGlmIChzdGVwID09PSBTVEVQX1ZFRURVKSByZXR1cm4gdmVlZHVXb3JsZFBvcyhzaWRlLCBzbG90SW5kZXgpO1xuXG4gIGlmIChzdGVwID09PSBTVEVQX1BBWkhVVEhBTCkgcmV0dXJuIGZpbmlzaFdvcmxkUG9zKHNpZGUsIHNsb3RJbmRleCk7XG5cbiAgaWYgKHN0ZXAgPj0gU1RFUF9NQUxBSV9TVEFSVCAmJiBzdGVwIDw9IFNURVBfRE9LS1UpIHJldHVybiBtYWxhaVdvcmxkUG9zKHNpZGUsIHN0ZXAsIHNsb3RJbmRleCk7XG5cbiAgY29uc3QgW3NjLCBzcl0gPSBTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdO1xuICBjb25zdCBbcmMsIHJyXSA9IHJvdGF0ZUdyaWQoc2MsIHNyLCBzaWRlKTtcbiAgcmV0dXJuIGdyaWRUb1dvcmxkKHJjLCBycik7XG59XG5cbi8qKlxuICogUmV0dXJucyB0aGUgNCBzdGFuZGFyZCBzZWF0IHNpZGVzIGZvciAyLCAzLCBvciA0IHBsYXllcnMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaWRlc0ZvclBsYXllckNvdW50KGNvdW50OiAyIHwgMyB8IDQpOiBTZWF0U2lkZVtdIHtcbiAgaWYgKGNvdW50ID09PSAyKSByZXR1cm4gWzAsIDJdOyAvLyBTb3V0aCB2cyBOb3J0aFxuICBpZiAoY291bnQgPT09IDMpIHJldHVybiBbMCwgMSwgMl07IC8vIFNvdXRoLCBXZXN0LCBOb3J0aFxuICByZXR1cm4gWzAsIDEsIDIsIDNdOyAvLyBTb3V0aCwgV2VzdCwgTm9ydGgsIEVhc3Rcbn1cblxuLyoqXG4gKiBXaGVyZSBjb2lucyBzaXQgaW5zaWRlIG9uZSBzcXVhcmUgYW5kIGhvdyBiaWcgdGhleSBhcmUsIGZvciAxIHRvIG1hbnkgY29pbnNcbiAqICgyRCBsYXlvdXQ6IHNpZGUgYnkgc2lkZSBmb3IgMiwgYSB0cmlhbmdsZSBmb3IgMywgMiBieSAyIGZvciA0LCB0d28gcm93cyBmb3IgNSBhbmQgNikuXG4gKiBQb2ludHMgYXJlIGluIHNxdWFyZXMgZnJvbSB0aGUgY2VudHJlOyB0aGUgc2NhbGUgaXMgYXBwbGllZCB0byB0aGUgd2hvbGUgM0QgY29pbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyb3dkTGF5b3V0KG46IG51bWJlcik6IFtBcnJheTxbbnVtYmVyLCBudW1iZXJdPiwgbnVtYmVyXSB7XG4gIHN3aXRjaCAobikge1xuICAgIGNhc2UgMTogcmV0dXJuIFtbWzAsIDBdXSwgMV07XG4gICAgY2FzZSAyOiByZXR1cm4gW1tbLTAuMjQsIDBdLCBbMC4yNCwgMF1dLCAwLjY2XTtcbiAgICBjYXNlIDM6IHJldHVybiBbW1swLCAtMC4yXSwgWy0wLjI0LCAwLjE3XSwgWzAuMjQsIDAuMTddXSwgMC42Ml07XG4gICAgY2FzZSA0OiByZXR1cm4gW1tbLTAuMjIsIC0wLjE5XSwgWzAuMjIsIC0wLjE5XSwgWy0wLjIyLCAwLjE5XSwgWzAuMjIsIDAuMTldXSwgMC41NV07XG4gICAgY2FzZSA1OiByZXR1cm4gW1tbLTAuMTcsIC0wLjE5XSwgWzAuMTcsIC0wLjE5XSwgWy0wLjMxLCAwLjE5XSwgWzAsIDAuMTldLCBbMC4zMSwgMC4xOV1dLCAwLjQ0XTtcbiAgICBjYXNlIDY6IHJldHVybiBbW1stMC4zMSwgLTAuMTldLCBbMCwgLTAuMTldLCBbMC4zMSwgLTAuMTldLCBbLTAuMzEsIDAuMTldLCBbMCwgMC4xOV0sIFswLjMxLCAwLjE5XV0sIDAuNDRdO1xuICB9XG4gIGNvbnN0IGNvbHMgPSBNYXRoLmNlaWwoTWF0aC5zcXJ0KG4pKTtcbiAgY29uc3Qgcm93cyA9IE1hdGguY2VpbChuIC8gY29scyk7XG4gIGNvbnN0IHN0ZXAgPSAwLjg0IC8gY29scztcbiAgY29uc3QgcHRzOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIGNvbnN0IGMgPSBpICUgY29scztcbiAgICBjb25zdCByID0gTWF0aC5mbG9vcihpIC8gY29scyk7XG4gICAgcHRzLnB1c2goWyhjIC0gKGNvbHMgLSAxKSAvIDIpICogc3RlcCwgKHIgLSAocm93cyAtIDEpIC8gMikgKiBzdGVwXSk7XG4gIH1cbiAgcmV0dXJuIFtwdHMsIE1hdGgubWF4KDAuMjQsIChzdGVwICogU1FVQVJFX1dPUkxEKSAvIDAuNjEpXTtcbn1cbiIsICIvKlxuICogRE9NIGhlbHBlcnMgZm9yIHRoZSBIVUQgYW5kIHRoZSBkaWFsb2dzIHRoYXQgY2FtZSBvdmVyIGZyb20gdGhlIDJEIGdhbWVcbiAqIChtZW51LCBzZXR1cCwgXCJXaGljaCBjb2luP1wiLCBKb2R1IG1vdmUsIHBhd24gcGlja2VyLCBmaW5pc2hpbmcgcGxhY2VzLCB0b2FzdHMsIHF1ZXN0aW9ucykuXG4gKi9cbmltcG9ydCB7IEdFTV9QQUxFVFRFUyB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgRSwgRW5naW5lR2FtZSwgTkFNRVMsIGdlbU9mLCBUaHJvdyB9IGZyb20gJy4vcnVsZXMnO1xuXG5leHBvcnQgY29uc3QgJCA9IDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQgPSBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQgPT4gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpIGFzIFQ7XG5cbmV4cG9ydCBjb25zdCBlc2MgPSAoczogdW5rbm93bik6IHN0cmluZyA9PlxuICBTdHJpbmcocykucmVwbGFjZSgvWyY8PlwiXS9nLCAoYykgPT4gKHsgJyYnOiAnJmFtcDsnLCAnPCc6ICcmbHQ7JywgJz4nOiAnJmd0OycsICdcIic6ICcmcXVvdDsnIH1bY10gYXMgc3RyaW5nKSk7XG5cbi8qKiBMaXR0bGUgY29tcHV0ZXItcGxheWVyIGljb24gKHRoZSAyRCBnYW1lJ3MgYm90IHBpY3R1cmUpLiAqL1xuZXhwb3J0IGNvbnN0IEJPVCA9ICc8aW1nIGNsYXNzPVwiYm90XCIgc3JjPVwiYXNzZXRzL2ltYWdlcy9ib3Quc3ZnXCIgYWx0PVwiY29tcHV0ZXJcIj4nO1xuXG4vKiogVGhlIDJEIGdhbWUncyBjb2xvdXJzIGZvciBlYWNoIHBhd24gKHVzZWQgZm9yIHRoZSBib2FyZCdzIG5hbWUgcmliYm9ucykuICovXG5leHBvcnQgY29uc3QgSEVYMkQ6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGFtYmVyOiAnI2Q5OGEwZScsIGJsdWU6ICcjMmE1YWQ4JywgcmVkOiAnI2NjMWYyYScsIGdyZWVuOiAnIzFlOWEzZScsIGRpYW1vbmQ6ICcjM2Y4OGQwJyxcbiAgcGVhcmw6ICcjYjM5YTZhJywgYmxhY2s6ICcjMmIyZDMzJywgdmlvbGV0OiAnIzZjMmJiMCcsIHBpbms6ICcjZTA1NThhJywgbGF2ZW5kZXI6ICcjOTQ3NmQ2Jyxcbn07XG5leHBvcnQgY29uc3QgY29pblNyYyA9IChjb2xvcjogc3RyaW5nKTogc3RyaW5nID0+IGBhc3NldHMvaW1hZ2VzL2NvaW5zL2NvaW5fJHtnZW1PZihjb2xvcil9LndlYnBgO1xuZXhwb3J0IGNvbnN0IG1hdFNyYyA9IChjb2xvcjogc3RyaW5nKTogc3RyaW5nID0+IGBhc3NldHMvdGV4dHVyZXMvbWF0cy9tYXRfJHtnZW1PZihjb2xvcil9LndlYnBgO1xuXG5leHBvcnQgZnVuY3Rpb24gaGV4T2YoY29sb3I6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiBHRU1fUEFMRVRURVNbZ2VtT2YoY29sb3IpXS5oZXg7XG59XG5cbi8qKiBUaGUgcGxheWVyJ3MgY29pbiBwaWN0dXJlIChzYW1lIHBpY3R1cmVzIGFzIHRoZSAyRCBnYW1lKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW1Eb3QoY29sb3I6IHN0cmluZywgZXh0cmEgPSAnJyk6IHN0cmluZyB7XG4gIHJldHVybiBgPGltZyBjbGFzcz1cImNvaW4taW1nXCIgc3JjPVwiJHtjb2luU3JjKGNvbG9yKX1cIiBhbHQ9XCIke05BTUVTW2NvbG9yXSB8fCBjb2xvcn1cIiBzdHlsZT1cIiR7ZXh0cmF9XCI+YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNob3coaWQ6IHN0cmluZyk6IHZvaWQge1xuICAkKGlkKS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgY29uc3QgbSA9ICQoaWQpLnF1ZXJ5U2VsZWN0b3IoJy5yb3lhbC1tb2RhbCcpO1xuICBpZiAobSkgKG0gYXMgSFRNTEVsZW1lbnQpLnNjcm9sbFRvcCA9IDA7XG59XG5leHBvcnQgZnVuY3Rpb24gaGlkZShpZDogc3RyaW5nKTogdm9pZCB7XG4gICQoaWQpLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xufVxuZXhwb3J0IGZ1bmN0aW9uIHNob3duKGlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuICEkKGlkKS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xufVxuXG5sZXQgdG9hc3RUaW1lciA9IDA7XG5leHBvcnQgZnVuY3Rpb24gdG9hc3QodGV4dDogc3RyaW5nLCBtcyA9IDI2MDAsIGJvdCA9IGZhbHNlKTogdm9pZCB7XG4gIGNvbnN0IGVsID0gJCgndG9hc3QnKTtcbiAgZWwuaW5uZXJIVE1MID0gKGJvdCA/IEJPVCA6ICcnKSArIGVzYyh0ZXh0KTtcbiAgZWwuc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gIGNsZWFyVGltZW91dCh0b2FzdFRpbWVyKTtcbiAgdG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IChlbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnKSwgbXMpO1xufVxuXG4vKiogQSB5ZXMvbm8gcXVlc3Rpb24gKHNhbWUgYXMgdGhlIDJEIGdhbWUncyBhc2soKSkuICovXG5leHBvcnQgZnVuY3Rpb24gYXNrKG1zZzogc3RyaW5nLCBvayA9ICdDb250aW51ZScpOiBQcm9taXNlPGJvb2xlYW4+IHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXMpID0+IHtcbiAgICAkKCdhc2stbXNnJykudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgJCgnYXNrLW9rJykudGV4dENvbnRlbnQgPSBvaztcbiAgICBzaG93KCdhc2stb3ZlcmxheScpO1xuICAgIGNvbnN0IGRvbmUgPSAodjogYm9vbGVhbikgPT4ge1xuICAgICAgaGlkZSgnYXNrLW92ZXJsYXknKTtcbiAgICAgICQoJ2Fzay1vaycpLm9uY2xpY2sgPSAkKCdhc2stbm8nKS5vbmNsaWNrID0gbnVsbDtcbiAgICAgIHJlcyh2KTtcbiAgICB9O1xuICAgICQoJ2Fzay1vaycpLm9uY2xpY2sgPSAoKSA9PiBkb25lKHRydWUpO1xuICAgICQoJ2Fzay1ubycpLm9uY2xpY2sgPSAoKSA9PiBkb25lKGZhbHNlKTtcbiAgfSk7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkU2VsIHtcbiAgc2VsVGhyb3c6IFRocm93IHwgbnVsbDtcbiAgc2VsRnJvbTogbnVtYmVyIHwgbnVsbDtcbiAgc2VsSm9kdTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBIdWRJbmZvIHtcbiAgYnVzeTogYm9vbGVhbjsgLy8gZGljZSByb2xsaW5nIG9yIHBhd25zIG1vdmluZ1xuICByZXBsYXk6IGJvb2xlYW47XG4gIHJlY29yZGluZzogYm9vbGVhbjtcbiAgbGFzdFJvbGw6IHsgYTogbnVtYmVyOyBiOiBudW1iZXI7IHY6IG51bWJlciB9IHwgbnVsbDtcbn1cblxuLyoqIERyYXdzIHRoZSByaWdodC1oYW5kIHBhbmVsIGZyb20gdGhlIGVuZ2luZSBnYW1lIChzYW1lIGNvbnRlbnRzIGFzIHRoZSAyRCBzaWRlIHBhbmVsKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJIdWQoZzogRW5naW5lR2FtZSwgc2VsOiBIdWRTZWwsIGluZm86IEh1ZEluZm8sIG9uVGhyb3c6ICh0OiBUaHJvdykgPT4gdm9pZCk6IHZvaWQge1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IHRjID0gJDxIVE1MSW1hZ2VFbGVtZW50PigndHVybi1jb2luJyk7XG4gIGlmICh0Yy5nZXRBdHRyaWJ1dGUoJ3NyYycpICE9PSBjb2luU3JjKHAuY29sb3IpKSB0Yy5zcmMgPSBjb2luU3JjKHAuY29sb3IpO1xuICBzZXRNYXQocC5jb2xvcik7XG4gICQoJ3R1cm4tbmFtZScpLmlubmVySFRNTCA9IGAke3AuYXV0byA/IEJPVCA6ICcnfSR7ZXNjKHAubmFtZSl9J3MgdHVybmA7XG4gICQoJ3JlYy1kb3QnKS5jbGFzc0xpc3QudG9nZ2xlKCdvbicsIGluZm8ucmVjb3JkaW5nICYmICFpbmZvLnJlcGxheSk7XG4gICQoJ3N0YXR1cy1iYW5uZXInKS50ZXh0Q29udGVudCA9IGcubXNnIHx8ICcnO1xuXG4gIC8vIHBsYXllcnNcbiAgY29uc3QgcGwgPSAkKCdwbGF5ZXItc2NvcmVzJyk7XG4gIHBsLmlubmVySFRNTCA9ICcnO1xuICBnLnBsYXllcnMuZm9yRWFjaCgocSwgaSkgPT4ge1xuICAgIGNvbnN0IGZpbiA9IHEuY29pbnMuZmlsdGVyKChjKSA9PiBjID09PSBFLkRPTkUpLmxlbmd0aDtcbiAgICBjb25zdCBkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZC5jbGFzc05hbWUgPSAncGxheWVyLWJhZGdlJyArIChpID09PSBnLnR1cm4gPyAnIGFjdGl2ZScgOiAnJyk7XG4gICAgY29uc3Qgc3RhdGUgPSBxLnJhbmsgPyBgXHVEODNDXHVERkM2ICR7cS5yYW5rfWAgOiBgJHtxLm9wZW5lZCA/ICcnIDogJ1x1MjNGMyAnfSR7cS5zdHJ1Y2sgPyAnXHUyNjk0XHVGRTBGICcgOiAnJ30ke2Zpbn0vNmA7XG4gICAgZC5pbm5lckhUTUwgPSBgPGRpdiBjbGFzcz1cImJhZGdlLWhlYWRlclwiPiR7Z2VtRG90KHEuY29sb3IpfTxzcGFuPiR7cS5hdXRvID8gQk9UIDogJyd9JHtlc2MocS5uYW1lKX08L3NwYW4+PC9kaXY+PGRpdiBjbGFzcz1cImJhZGdlLXNjb3JlXCI+JHtzdGF0ZX08L2Rpdj5gO1xuICAgIGQudGl0bGUgPSBgJHtOQU1FU1txLmNvbG9yXSB8fCBxLmNvbG9yfSR7cS5vcGVuZWQgPyAnJyA6ICcgXHUwMEI3IHdhaXRpbmcgZm9yIGEgRGhheWFtJ30ke3Euc3RydWNrID8gJyBcdTAwQjcgaGFzIGRvbmUgYSBWZXR0dWRoYWwnIDogJyd9YDtcbiAgICBwbC5hcHBlbmRDaGlsZChkKTtcbiAgfSk7XG5cbiAgLy8gcm9sbCB0cmF5XG4gIGNvbnN0IGh1bWFuID0gIXAuYXV0byAmJiAhaW5mby5yZXBsYXkgJiYgIWcub3ZlcjtcbiAgY29uc3QgY2FuUm9sbE5vdyA9IChFLmNhblJvbGwoZykgfHwgZy5waGFzZSA9PT0gJ3JvbGxpbmcnKSAmJiAhaW5mby5idXN5ICYmIGh1bWFuO1xuICAkKCdyb2xsLXRyYXknKS5jbGFzc0xpc3QudG9nZ2xlKCdkaXNhYmxlZCcsICFjYW5Sb2xsTm93KTtcbiAgJCgncm9sbC10cmF5JykuY2xhc3NMaXN0LnRvZ2dsZSgnY2Fucm9sbCcsIGNhblJvbGxOb3cpO1xuICBjb25zdCB0aXRsZSA9ICQoJ3JvbGwtdHJheS10aXRsZScpO1xuICBpZiAoZy5vdmVyKSB0aXRsZS50ZXh0Q29udGVudCA9ICdHYW1lIG92ZXInO1xuICBlbHNlIGlmIChwLmF1dG8gJiYgIWluZm8ucmVwbGF5KSB0aXRsZS50ZXh0Q29udGVudCA9IGAke3AubmFtZX0gaXMgcGxheWluZ1x1MjAyNmA7XG4gIGVsc2UgaWYgKGluZm8uYnVzeSkgdGl0bGUudGV4dENvbnRlbnQgPSAnXHUyMDI2JztcbiAgZWxzZSBpZiAoY2FuUm9sbE5vdykge1xuICAgIHRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgIGcucGhhc2UgPT09ICdyb2xsaW5nJ1xuICAgICAgICA/ICdSb2xsIGFnYWluIFx1MjAxNCB0YXAgaGVyZSdcbiAgICAgICAgOiBnLnBoYXNlID09PSAnbW92ZScgJiYgZy5ib251cyA+IDBcbiAgICAgICAgICA/IGBFeHRyYSByb2xsICgke2cuYm9udXN9KSBcdTIwMTQgdGFwIGhlcmVgXG4gICAgICAgICAgOiAnVGFwIGhlcmUgdG8gcm9sbCB0aGUgZGhheWFrYXR0YWknO1xuICB9IGVsc2UgaWYgKGcucGhhc2UgPT09ICdtb3ZlJykgdGl0bGUudGV4dENvbnRlbnQgPSAnVXNlIHlvdXIgdGhyb3dzIGJlbG93JztcbiAgZWxzZSB0aXRsZS50ZXh0Q29udGVudCA9IGcucGhhc2UgPT09ICdkb25lJyA/ICdUYXAgTmV4dCBcdTI3OUMnIDogJyc7XG5cbiAgY29uc3Qgcm93ID0gJCgncm9sbC1yZXN1bHQtcm93Jyk7XG4gIHJvdy5pbm5lckhUTUwgPSAnJztcbiAgaWYgKGluZm8ubGFzdFJvbGwpIHtcbiAgICBjb25zdCByb2QgPSAocGlwczogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCByID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByLmNsYXNzTmFtZSA9ICdicmFzcy1yb2QtY2hpcCc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBpcHM7IGkrKykge1xuICAgICAgICBjb25zdCBzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBzLmNsYXNzTmFtZSA9ICdicmFzcy1waXAnO1xuICAgICAgICByLmFwcGVuZENoaWxkKHMpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHI7XG4gICAgfTtcbiAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBiYWRnZS5jbGFzc05hbWUgPSAncm9sbC1zdW0tYmFkZ2UnO1xuICAgIGJhZGdlLnRleHRDb250ZW50ID0gaW5mby5sYXN0Um9sbC52ID09PSAxID8gJ0RoYXlhbSAoMSknIDogYD0gJHtpbmZvLmxhc3RSb2xsLnZ9YDtcbiAgICByb3cuYXBwZW5kKHJvZChpbmZvLmxhc3RSb2xsLmEpLCByb2QoaW5mby5sYXN0Um9sbC5iKSwgYmFkZ2UpO1xuICB9XG5cbiAgLy8gdGFsbHkgKDEsIDIsIDMsIDQsIDUsIDYsIDEyKVxuICBjb25zdCBsZWdhbEZyb20gPVxuICAgIHNlbC5zZWxGcm9tICE9PSBudWxsXG4gICAgICA/IG5ldyBTZXQoRS5USFJPV1MuZmlsdGVyKCh0KSA9PiBnLnRhbGx5W3RdICYmIEUubGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuc29tZSgobSkgPT4gbS5mcm9tID09PSBzZWwuc2VsRnJvbSkpKVxuICAgICAgOiBudWxsO1xuICBjb25zdCBncmlkID0gJCgndGFsbHktZ3JpZCcpO1xuICBncmlkLmlubmVySFRNTCA9ICcnO1xuICBFLlRIUk9XUy5mb3JFYWNoKCh0KSA9PiB7XG4gICAgY29uc3QgbiA9IGcudGFsbHlbdF07XG4gICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGNoaXAudHlwZSA9ICdidXR0b24nO1xuICAgIGNoaXAuY2xhc3NOYW1lID1cbiAgICAgICd0YWxseS1jaGlwJyArXG4gICAgICAobiA+IDAgPyAnIGhhcy1jb3VudCcgOiAnJykgK1xuICAgICAgKHNlbC5zZWxUaHJvdyA9PT0gdCA/ICcgc2VsZWN0ZWQnIDogJycpICtcbiAgICAgIChsZWdhbEZyb20gJiYgbiA+IDAgJiYgIWxlZ2FsRnJvbS5oYXModCkgPyAnIGRpbScgOiAnJyk7XG4gICAgY2hpcC5kaXNhYmxlZCA9IG4gPD0gMCB8fCBnLnBoYXNlICE9PSAnbW92ZScgfHwgaW5mby5idXN5IHx8ICFodW1hbjtcbiAgICBjaGlwLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInRhbGx5LXZhbFwiPiR7dH08L3NwYW4+PHNwYW4gY2xhc3M9XCJ0YWxseS1jbnRcIj5cdTAwRDcke259PC9zcGFuPmA7XG4gICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IG9uVGhyb3codCkpO1xuICAgIGdyaWQuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gIH0pO1xuXG4gICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdW5kbycpLmRpc2FibGVkID0gaW5mby5idXN5IHx8ICFodW1hbiB8fCAhZy5oaXN0b3J5Lmxlbmd0aDtcbiAgJDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZWRvJykuZGlzYWJsZWQgPSBpbmZvLmJ1c3kgfHwgIWh1bWFuIHx8ICFnLnJlZG8ubGVuZ3RoO1xuICAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW5leHQnKS5kaXNhYmxlZCA9IGluZm8uYnVzeSB8fCAhaHVtYW4gfHwgIUUuY2FuTmV4dChnKTtcbiAgJCgnYnRuLWFsbDYnKS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhKGh1bWFuICYmIGcucGhhc2UgPT09ICdtb3ZlJyAmJiBFLmNhbkFsbDYocCwgZy50YWxseSkgJiYgIWluZm8uYnVzeSkpO1xuICAkKCdidG4tam9kdScpLmNsYXNzTGlzdC50b2dnbGUoXG4gICAgJ2hpZGRlbicsXG4gICAgIShcbiAgICAgIGh1bWFuICYmXG4gICAgICBnLnBoYXNlID09PSAnbW92ZScgJiZcbiAgICAgICFpbmZvLmJ1c3kgJiZcbiAgICAgIHNlbC5zZWxGcm9tICE9PSBudWxsICYmXG4gICAgICAhc2VsLnNlbEpvZHUgJiZcbiAgICAgIEUuam9kdVNvdXJjZXMocCkuZ2V0KHNlbC5zZWxGcm9tKSA9PT0gJ2Zvcm0nICYmXG4gICAgICBFLmxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuLCBzZWwuc2VsRnJvbSkubGVuZ3RoID4gMFxuICAgIClcbiAgKTtcbn1cblxuLyoqIFRoZSByb2xsIHRyYXkgc2hvd3MgdGhlIGN1cnJlbnQgcGxheWVyJ3MgdmVsdmV0IG1hdCwgZmFkaW5nIG9uIHR1cm4gY2hhbmdlIChhcyBpbiAyRCkuICovXG5sZXQgbWF0Tm93ID0gJyc7XG5mdW5jdGlvbiBzZXRNYXQoY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICBpZiAobWF0Tm93ID09PSBjb2xvcikgcmV0dXJuO1xuICBtYXROb3cgPSBjb2xvcjtcbiAgY29uc3QgdHJheSA9ICQoJ3JvbGwtdHJheScpO1xuICBjb25zdCBkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gIGQuY2xhc3NOYW1lID0gJ21hdCc7XG4gIGQuc3R5bGUuYmFja2dyb3VuZEltYWdlID0gYHVybCgke21hdFNyYyhjb2xvcil9KWA7XG4gIHRyYXkuaW5zZXJ0QmVmb3JlKGQsIHRyYXkuZmlyc3RDaGlsZCk7XG4gIHZvaWQgZC5vZmZzZXRXaWR0aDtcbiAgZC5jbGFzc0xpc3QuYWRkKCdvbicpO1xuICBBcnJheS5mcm9tKHRyYXkucXVlcnlTZWxlY3RvckFsbCgnLm1hdCcpKS5zbGljZSgxKS5mb3JFYWNoKChvKSA9PiB7XG4gICAgby5jbGFzc0xpc3QucmVtb3ZlKCdvbicpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4gby5yZW1vdmUoKSwgNTAwKTtcbiAgfSk7XG59XG5cbi8qKiBUaGUgZmluaXNoaW5nIHBsYWNlczogXHVEODNFXHVERDQ3XHVEODNFXHVERDQ4XHVEODNFXHVERDQ5NFx1RkUwRlx1MjBFMyAoc2FtZSBhcyB0aGUgMkQgZ2FtZSkuICovXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVyUmFua3MoZzogRW5naW5lR2FtZSk6IHZvaWQge1xuICBjb25zdCByID0gJCgncmFua3MnKTtcbiAgci5pbm5lckhUTUwgPSAnJztcbiAgZy5yYW5rcy5mb3JFYWNoKChzZWF0LCBpKSA9PiB7XG4gICAgY29uc3QgcSA9IGcucGxheWVycy5maW5kKChwKSA9PiBwLnNlYXQgPT09IHNlYXQpO1xuICAgIGlmICghcSkgcmV0dXJuO1xuICAgIHIuaW5uZXJIVE1MICs9IGA8ZGl2IGNsYXNzPVwicmFuay1yb3dcIj48c3Bhbj4ke1snXHVEODNFXHVERDQ3JywgJ1x1RDgzRVx1REQ0OCcsICdcdUQ4M0VcdURENDknLCAnNFx1RkUwRlx1MjBFMyddW2ldfTwvc3Bhbj4ke2dlbURvdChxLmNvbG9yKX08c3Bhbj4ke2VzYyhxLm5hbWUpfTwvc3Bhbj48L2Rpdj5gO1xuICB9KTtcbn1cbiIsICJleHBvcnQgdHlwZSBTZnhOYW1lID1cbiAgfCAnZGljZV9yb2xsJ1xuICB8ICdwYXduX21vdmUnXG4gIHwgJ3ZldHR1ZGhhbCdcbiAgfCAnam9kdV9tZXJnZSdcbiAgfCAncGF6aHV0aGFsJ1xuICB8ICd1aV9jbGljaydcbiAgfCAndmljdG9yeSc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeE5hbWUsIHN0cmluZz4gPSB7XG4gIGRpY2Vfcm9sbDogJ2Fzc2V0cy9hdWRpby9kaWNlX3JvbGwud2F2JyxcbiAgcGF3bl9tb3ZlOiAnYXNzZXRzL2F1ZGlvL3Bhd25fbW92ZS53YXYnLFxuICB2ZXR0dWRoYWw6ICdhc3NldHMvYXVkaW8vdmV0dHVkaGFsLndhdicsXG4gIGpvZHVfbWVyZ2U6ICdhc3NldHMvYXVkaW8vam9kdV9tZXJnZS53YXYnLFxuICBwYXpodXRoYWw6ICdhc3NldHMvYXVkaW8vcGF6aHV0aGFsLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vdmljdG9yeS53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBidWZmZXJzID0gbmV3IE1hcDxTZnhOYW1lLCBBdWRpb0J1ZmZlcj4oKTtcbiAgcHJpdmF0ZSBiZ21FbDogSFRNTEF1ZGlvRWxlbWVudCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHB1YmxpYyBtdXRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyB1bmxvY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0OiB0eXBlb2YgQXVkaW9Db250ZXh0IH0pLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgIGlmIChBdWRpb0N0eCkge1xuICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucHJlbG9hZFNmeCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIGF1ZGlvIGNvbnRleHQgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICB0aGlzLmJnbUVsID0gbmV3IEF1ZGlvKCdhc3NldHMvYXVkaW8vYmdtX3JveWFsLm1wMycpO1xuICAgICAgdGhpcy5iZ21FbC5sb29wID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtRWwudm9sdW1lID0gMC4yNDtcbiAgICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHByZWxvYWRTZngoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKCF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGNvbnN0IGVudHJpZXMgPSBPYmplY3QuZW50cmllcyhTRlhfUEFUSFMpIGFzIEFycmF5PFtTZnhOYW1lLCBzdHJpbmddPjtcbiAgICBmb3IgKGNvbnN0IFtuYW1lLCB1cmxdIG9mIGVudHJpZXMpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKHVybCk7XG4gICAgICAgIGlmICghcmVzLm9rKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgYXJyID0gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IHRoaXMuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgICB0aGlzLmJ1ZmZlcnMuc2V0KG5hbWUsIGJ1Zik7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlIGRlY29kZSBmYWlsdXJlc1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAodGhpcy5iZ21FbCkge1xuICAgICAgaWYgKG11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSwgdm9sdW1lID0gMC43KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KG5hbWUpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQoMCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG4gIH1cbn1cbiIsICJjb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2V0dGluZyhrZXk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uZ2V0SXRlbSkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXRJdGVtKGtleSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAodmFsICE9PSBudWxsKSByZXR1cm4gdmFsO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlIHBsYXRmb3JtIHN0b3JhZ2UgZXJyb3JzXG4gIH1cbiAgdHJ5IHtcbiAgICByZXR1cm4gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU2V0dGluZyhrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXRJdGVtKSB7XG4gICAgICBhd2FpdCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmVcbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayBhbHJlYWR5IHN0b3JlZCBpbiBtZW1vcnlGYWxsYmFja1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUVBLFFBQU1BLFdBQVUsTUFBTTtBQUNwQixZQUFNLFNBQVMsQ0FBQyxTQUFTLFFBQVEsT0FBTyxPQUFPO0FBQy9DLFlBQU0sYUFBYSxDQUFDLFNBQVMsUUFBUSxPQUFPLFNBQVMsV0FBVyxTQUFTLFNBQVMsVUFBVSxRQUFRLFVBQVU7QUFDOUcsWUFBTSxTQUFTLENBQUMsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUNwQyxZQUFNLE9BQU8sSUFBSSxZQUFZLElBQUksU0FBUyxJQUFJLE9BQU8sSUFBSSxlQUFlO0FBQ3hFLFlBQU0sYUFBYSxvQkFBSSxJQUFJLENBQUMsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDO0FBR3hDLFlBQU0sS0FBSztBQUFBLFFBQUMsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFDaEYsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQ3RFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUN0RSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FBQUEsUUFBRSxDQUFDLElBQUcsQ0FBQztBQUFBLFFBQUUsQ0FBQyxJQUFHLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FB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QUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsRUFBRTtBQUFBLEVBQUcsQ0FBQyxHQUFHLEVBQUU7QUFBQSxFQUFHLENBQUMsR0FBRyxFQUFFO0FBQUE7QUFBQSxFQUV4QyxDQUFDLEdBQUcsRUFBRTtBQUFBLEVBQUcsQ0FBQyxHQUFHLEVBQUU7QUFBQSxFQUFHLENBQUMsR0FBRyxFQUFFO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRXhDLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVMLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFckMsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRUwsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVyQyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFTCxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRXJDLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVMLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFckMsQ0FBQyxHQUFHLENBQUM7QUFBQTtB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RztBQUNSLFlBQVEsQ0FBQztBQUNULFlBQVEsSUFBSTtBQUFBLEVBQ2Q7QUFBQSxFQUNBLGlCQUFBQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQ0Y7QUFFQSxlQUFlLE9BQXNCO0FBQ25DLGNBQVksY0FBYyxFQUFFLEtBQUssQ0FBQyxRQUFRO0FBQ3hDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxTQUFTLElBQUk7QUFDbkIsUUFBRSxXQUFXLEVBQUUsY0FBYztBQUFBLElBQy9CO0FBQUEsRUFDRixDQUFDO0FBQ0QsV0FBUztBQUNULGFBQVc7QUFDWCxRQUFNLFFBQVEsV0FBVztBQUN6QixNQUFJLEtBQUssY0FBQUEsUUFBRSxRQUFRLENBQUMsR0FBRyxHQUFHLEdBQUcsQ0FBQyxFQUFFLElBQUksQ0FBQyxPQUFPLEVBQUUsTUFBTSxHQUFHLE1BQU0sTUFBTSxjQUFBQSxRQUFFLE9BQU8sQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDO0FBQ25GLFlBQVU7QUFDVixVQUFRLElBQUk7QUFFWixRQUFNLFFBQVEsSUFBVSxhQUFNO0FBQzlCLFdBQVMsUUFBUSxNQUFjO0FBQzdCLDBCQUFzQixPQUFPO0FBQzdCLFVBQU0sT0FBTyxJQUFJO0FBQ2pCLFVBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxTQUFTLEdBQUcsSUFBSTtBQUMxQyxtQkFBZSxFQUFFO0FBQ2pCLFlBQVEsT0FBTztBQUFBLEVBQ2pCO0FBQ0Esd0JBQXNCLE9BQU87QUFDL0I7QUFFQSxLQUFLLEVBQUUsTUFBTSxDQUFDLFFBQVE7QUFDcEIsVUFBUSxNQUFNLDZCQUE2QixHQUFHO0FBQ2hELENBQUM7IiwKICAibmFtZXMiOiBbIkVuZ2luZSIsICJnIiwgIm9jYyIsICJkb0FsbDYiLCAibGVmdCIsICJBSSIsICJFIiwgInJhbmRvbUdhbWUiLCAiZyIsICJUSFJFRSIsICJnIiwgInNjcmVlbiIsICJFIiwgIkFJIiwgImNhbnZhcyIsICJmIiwgInVuaXRzIiwgImJvYXJkU3JjIiwgImciLCAib25UaHJvdyIsICJFIiwgIkUiLCAicGllY2VJZCJdCn0K
