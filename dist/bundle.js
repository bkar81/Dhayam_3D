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
  diamond: { id: "diamond", label: "Diamond", hex: "#dce7f5", emissive: "#34475c", roughness: 0.06, metalness: 0.18 },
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
  diamond: "Diamond",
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
var SOUTH_MALAI_AND_DOKKU = [
  [8.15, 12],
  // 52: Malai 1
  [8.15, 11],
  // 53: Malai 2
  [8.15, 10],
  // 54: Malai 3
  [8.15, 9],
  // 55: Malai 4
  [9.05, 9.1],
  // 56: Malai 5 (turns along the corner, as in the 2D board)
  [9, 8.2]
  // 57: Dokku, beside the corner X square (South's corner of the shared Dokku spot)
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
        isValidTarget: false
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
        this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 1.3);
      } else if (pc.step === STEP_PAZHUTHAL) {
        const slot = finishCounts.get(pc.playerIndex) ?? 0;
        finishCounts.set(pc.playerIndex, slot + (pc.isJodu ? 2 : 1));
        const side = state.players[pc.playerIndex].side;
        const wp = getStepWorldPos(side, STEP_PAZHUTHAL, slot);
        this.setPawnTarget(pv, wp.x, BOARD_SURFACE_Y, wp.z, instant, 1.5);
      } else {
        const side = state.players[pc.playerIndex].side;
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
        const side = state.players[pc.playerIndex].side;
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
var $ = (id) => document.getElementById(id);
var esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
var BOT = "\u{1F916} ";
function hexOf(color) {
  return GEM_PALETTES[gemOf(color)].hex;
}
function gemDot(color, extra = "") {
  return `<span class="gem-dot" style="background:${hexOf(color)};${extra}"></span>`;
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
  el.textContent = (bot ? BOT : "") + text;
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
  $("turn-dot").style.background = hexOf(p.color);
  $("turn-name").textContent = `${p.auto ? BOT : ""}${p.name}'s turn`;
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
  "victory-overlay"
];
var overlayOpen = () => OVERLAYS.some(shown);
var screen = () => shown("title-overlay") || !g ? "title" : g.over ? "gameover" : "playing";
function save() {
  if (g) lsSet(KEY.save, JSON.stringify(g));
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
$("m-view").onclick = () => {
  hide("menu-overlay");
  scene3d.resetCamera(false);
};
$("btn-reset-view").onclick = () => {
  audio.play("ui_click", 0.45);
  scene3d.resetCamera(false);
};
$("btn-audio").onclick = () => {
  audio.unlock();
  const next = !audio.muted;
  audio.setMuted(next);
  saveSetting("dhayam_muted", next ? "1" : "0").catch(() => {
  });
  $("btn-audio").textContent = next ? "Sound: Off" : "Sound: On";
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
var isDefaultName = (n) => !n || Object.values(NAMES).includes(n) || n === "Gold";
function drawSeats() {
  $("player-count-row").querySelectorAll(".count-btn").forEach((b) => b.classList.toggle("active", Number(b.dataset.count) === seatsSt.count));
  const box = $("seat-list");
  box.innerHTML = "";
  seatsSt.seats.slice(0, seatsSt.count).forEach((st, k) => {
    const d = document.createElement("div");
    d.className = "seat-row";
    d.style.gap = "8px";
    d.innerHTML = `<span class="seat-no">Player ${k + 1}<br><small>${SIDE[SEATMAP[seatsSt.count][k]]}</small></span><button type="button" class="gem-btn" title="Change pawn (${NAMES[st.color]})" style="background:${hexOf(st.color)}"></button><input type="text" maxlength="14" value="${esc(st.name)}" aria-label="Name of player ${k + 1}"><label class="bot-box" title="Computer player">\u{1F916}<input type="checkbox" ${st.auto ? "checked" : ""}></label>`;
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
    o.innerHTML = `<span class="gem-big" style="background:${hexOf(c)}"></span><span>${NAMES[c]}</span>` + (owner >= 0 ? `<small>${esc(seatsSt.seats[owner].name || NAMES[c])}</small>` : "");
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
      $("btn-audio").textContent = "Sound: Off";
    }
  });
  recLabel();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RoYXlhbTJkL2VuZ2luZS5qcyIsICIuLi9zcmMvZGhheWFtMmQvYWkuanMiLCAiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL3J1bGVzLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvYWkudHMiLCAiLi4vc3JjL3NjZW5lM2QudHMiLCAiLi4vc3JjL2JvYXJkLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKiBDb3BpZWQgdW5jaGFuZ2VkIGZyb20gdGhlIDJEIERoYXlhbSBnYW1lIChnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0sIHNyYy9lbmdpbmUuanMpIHNvIGJvdGggZ2FtZXMgZm9sbG93IGV4YWN0bHkgdGhlIHNhbWUgcnVsZXMuICovXG4vKiA9PT09PSBEaGF5YW0gcnVsZXMgZW5naW5lIChwdXJlLCBubyBET00pID09PT09ICovXG5jb25zdCBFbmdpbmUgPSAoKCkgPT4ge1xuICBjb25zdCBDT0xPUlMgPSBbJ2FtYmVyJywgJ2JsdWUnLCAncmVkJywgJ2dyZWVuJ107ICAgICAvLyBkZWZhdWx0IGNvaW4gY29sb3VyIHBlciBzZWF0IGs6IDAgYm90dG9tLCAxIGxlZnQsIDIgdG9wLCAzIHJpZ2h0ICh0dXJuIG9yZGVyKVxuICBjb25zdCBBTExfQ09MT1JTID0gWydhbWJlcicsICdibHVlJywgJ3JlZCcsICdncmVlbicsICdkaWFtb25kJywgJ3BlYXJsJywgJ2JsYWNrJywgJ3Zpb2xldCcsICdwaW5rJywgJ2xhdmVuZGVyJ107XG4gIGNvbnN0IFRIUk9XUyA9IFsxLCAyLCAzLCA0LCA1LCA2LCAxMl07XG4gIGNvbnN0IEJBU0UgPSAtMSwgTEFTVF9MT09QID0gNTEsIFBPSU5UOSA9IDU3LCBET05FID0gNTgsIEhPTUVfQ09MX0VORCA9IDQ7XG4gIGNvbnN0IEVYVFJBX1JPTEwgPSBuZXcgU2V0KFsxLCA1LCA2LCAxMl0pO1xuXG4gIC8vIE9yYW5nZS9nb2xkIChib3R0b20pIHBhdGgsIHN0ZXBzIDAuLjUxIGFzIFtjb2wscm93XVxuICBjb25zdCBQMCA9IFtbNiw4XSxbNiw5XSxbNiwxMF0sWzYsMTFdLFs2LDEyXSxbNSwxMl0sWzUsMTFdLFs1LDEwXSxbNSw5XSxbNSw4XSxbNCw4XSxcbiAgICBbNCw3XSxbMyw3XSxbMiw3XSxbMSw3XSxbMCw3XSxbMCw2XSxbMCw1XSxbMSw1XSxbMiw1XSxbMyw1XSxbNCw1XSxbNCw0XSxcbiAgICBbNSw0XSxbNSwzXSxbNSwyXSxbNSwxXSxbNSwwXSxbNiwwXSxbNywwXSxbNywxXSxbNywyXSxbNywzXSxbNyw0XSxbOCw0XSxcbiAgICBbOCw1XSxbOSw1XSxbMTAsNV0sWzExLDVdLFsxMiw1XSxbMTIsNl0sWzEyLDddLFsxMSw3XSxbMTAsN10sWzksN10sWzgsN10sWzgsOF0sXG4gICAgWzcsOF0sWzcsOV0sWzcsMTBdLFs3LDExXSxbNywxMl1dO1xuICBjb25zdCBTQUZFID0gbmV3IFNldChbJzQsNCcsJzgsNCcsJzQsOCcsJzgsOCcsJzYsMCcsJzAsNicsJzEyLDYnLCc2LDEyJ10pO1xuICBmdW5jdGlvbiByb3RDZWxsKGMsIHIsIGspIHsgZm9yIChsZXQgaSA9IDA7IGkgPCBrOyBpKyspIHsgY29uc3QgdCA9IGM7IGMgPSAxMiAtIHI7IHIgPSB0OyB9IHJldHVybiBbYywgcl07IH1cbiAgY29uc3QgQ0VMTCA9IENPTE9SUy5tYXAoKF8sIGspID0+IFAwLm1hcCgoW2MsIHJdKSA9PiByb3RDZWxsKGMsIHIsIGspKSk7XG4gIGNvbnN0IGNlbGxLZXkgPSAoaywgc3RlcCkgPT4gQ0VMTFtrXVtzdGVwXS5qb2luKCcsJyk7XG4gIGNvbnN0IGlzU2FmZVN0ZXAgPSAoaywgc3RlcCkgPT4gU0FGRS5oYXMoY2VsbEtleShrLCBzdGVwKSk7XG4gIGNvbnN0IG9uTG9vcCA9IHMgPT4gcyA+PSAwICYmIHMgPD0gTEFTVF9MT09QO1xuXG4gIGNvbnN0IGNsb25lID0gbyA9PiBKU09OLnBhcnNlKEpTT04uc3RyaW5naWZ5KG8pKTtcbiAgY29uc3QgZW1wdHlUYWxseSA9ICgpID0+ICh7MTowLDI6MCwzOjAsNDowLDU6MCw2OjAsMTI6MH0pO1xuICBjb25zdCB0YWxseVRvdGFsID0gdCA9PiBUSFJPV1MucmVkdWNlKChhLCB2KSA9PiBhICsgdFt2XSwgMCk7XG4gIGNvbnN0IGNvbWJvS2V5ID0gYyA9PiBjLnNsaWNlKCkuc29ydCgoYSwgYikgPT4gYSAtIGIpLmpvaW4oJysnKTtcblxuICBmdW5jdGlvbiBuZXdHYW1lKHNlYXRzKSB7XG4gICAgY29uc3QgcGxheWVycyA9IHNlYXRzLm1hcChzID0+ICh7IHNlYXQ6IHMuc2VhdCwgY29sb3I6IHMuY29sb3IgfHwgQ09MT1JTW3Muc2VhdF0sIG5hbWU6IHMubmFtZSwgYXV0bzogISFzLmF1dG8sXG4gICAgICBjb2luczogW0JBU0UsQkFTRSxCQVNFLEJBU0UsQkFTRSxCQVNFXSwgcGFpcjogWy0xLC0xLC0xLC0xLC0xLC0xXSwgb3BlbmVkOiBmYWxzZSwgc3RydWNrOiBmYWxzZSwgcmFuazogbnVsbCB9KSk7XG4gICAgcGxheWVycy5zb3J0KChhLCBiKSA9PiBhLnNlYXQgLSBiLnNlYXQpO1xuICAgIHJldHVybiB7IHBsYXllcnMsIHR1cm46IDAsIHBoYXNlOiAncm9sbCcsIHRhbGx5OiBlbXB0eVRhbGx5KCksIHJvdW5kOiBbXSwgYm9udXM6IDAsXG4gICAgICBmb3JiaWRkZW46IFtdLCBzdHJpa2VzOiBbXSwgaGlzdG9yeTogW10sIHJlZG86IFtdLCByYW5rczogW10sIG92ZXI6IGZhbHNlLFxuICAgICAgbXNnOiBgJHtwbGF5ZXJzWzBdLm5hbWV9OiByb2xsIHRoZSBkaGF5YWthdHRhaWAsIGxhc3RSb2xsOiBudWxsIH07XG4gIH1cbiAgY29uc3QgY3VyID0gZyA9PiBnLnBsYXllcnNbZy50dXJuXTtcbiAgY29uc3Qgc25hcCA9IGcgPT4gY2xvbmUoeyBwbGF5ZXJzOiBnLnBsYXllcnMsIHRhbGx5OiBnLnRhbGx5LCBib251czogZy5ib251cywgcGhhc2U6IGcucGhhc2UsIHJhbmtzOiBnLnJhbmtzLCBvdmVyOiBnLm92ZXIsIG1zZzogZy5tc2csIHN0cmlrZXM6IGcuc3RyaWtlcyB9KTtcbiAgZnVuY3Rpb24gcmVzdG9yZShnLCBzKSB7IE9iamVjdC5hc3NpZ24oZywgY2xvbmUocykpOyB9XG5cbiAgLy8gLS0tLS0tLS0tLSB1bml0cyAtLS0tLS0tLS0tXG4gIGNvbnN0IGlzU2luZ2xlID0gKHAsIGkpID0+ICFwLnBhaXIgfHwgcC5wYWlyW2ldIDwgMDtcbiAgZnVuY3Rpb24gc2luZ2xlc0F0KHAsIHN0ZXApIHsgY29uc3QgciA9IFtdOyBwLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHsgaWYgKGMgPT09IHN0ZXAgJiYgaXNTaW5nbGUocCwgaSkpIHIucHVzaChpKTsgfSk7IHJldHVybiByOyB9XG4gIGZ1bmN0aW9uIGpvZHVzQXQocCwgc3RlcCkgeyBjb25zdCByID0gW107IHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4geyBpZiAoYyA9PT0gc3RlcCAmJiAhaXNTaW5nbGUocCwgaSkgJiYgcC5wYWlyW2ldID4gaSkgci5wdXNoKFtpLCBwLnBhaXJbaV1dKTsgfSk7IHJldHVybiByOyB9XG4gIGZ1bmN0aW9uIGpvZHVzT2YocCkgeyBjb25zdCByID0gW107IHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4geyBpZiAoIWlzU2luZ2xlKHAsIGkpICYmIHAucGFpcltpXSA+IGkpIHIucHVzaCh7IHN0ZXA6IGMsIGE6IGksIGI6IHAucGFpcltpXSB9KTsgfSk7IHJldHVybiByOyB9XG5cbiAgLy8gLS0tLS0tLS0tLSBzaW5nbGUtY29pbiBtb3ZlcyAtLS0tLS0tLS0tXG4gIGZ1bmN0aW9uIGxlZ2FsTW92ZXNGb3IocCwgdCwgZm9yYmlkZGVuKSB7XG4gICAgY29uc3QgcmVzID0gW10sIHNlZW4gPSBuZXcgU2V0KCk7XG4gICAgY29uc3QgaW5CYXNlID0gcC5jb2lucy5zb21lKGMgPT4gYyA9PT0gQkFTRSk7XG4gICAgcC5jb2lucy5mb3JFYWNoKChzLCBpKSA9PiB7XG4gICAgICBpZiAoIWlzU2luZ2xlKHAsIGkpIHx8IHNlZW4uaGFzKHMpKSByZXR1cm47IHNlZW4uYWRkKHMpO1xuICAgICAgbGV0IHRvID0gbnVsbDtcbiAgICAgIGlmIChzID09PSBCQVNFKSB7IGlmICh0ID09PSAxIHx8IHQgPT09IDUpIHRvID0gMDsgfVxuICAgICAgZWxzZSBpZiAocyA8IERPTkUpIHtcbiAgICAgICAgaWYgKHQgPT09IDEgJiYgaW5CYXNlKSByZXR1cm47ICAgICAgICAgICAgICAgICAgIC8vIGRoYXlhbSBnb2VzIHRvIHRoZSBiYXNlIGNvaW5zIGZpcnN0XG4gICAgICAgIGNvbnN0IG4gPSBzICsgdDtcbiAgICAgICAgaWYgKG4gPD0gRE9ORSAmJiAocC5zdHJ1Y2sgfHwgbiA8PSBMQVNUX0xPT1ApKSB0byA9IG47XG4gICAgICB9XG4gICAgICBpZiAodG8gPT09IG51bGwpIHJldHVybjtcbiAgICAgIGlmIChmb3JiaWRkZW4gJiYgZm9yYmlkZGVuLmluY2x1ZGVzKGAke3N9OiR7dH1gKSkgcmV0dXJuO1xuICAgICAgcmVzLnB1c2goeyBraW5kOiAnbW92ZScsIGZyb206IHMsIHRvLCB0IH0pO1xuICAgIH0pO1xuICAgIHJldHVybiByZXM7XG4gIH1cbiAgZnVuY3Rpb24gY2FuQWxsNihwLCB0YWxseSkgeyByZXR1cm4gcC5jb2lucy5ldmVyeShjID0+IGMgPT09IEJBU0UpICYmIHRhbGx5WzFdID4gMCAmJiB0YWxseVs1XSA+IDA7IH1cblxuICAvLyAtLS0tLS0tLS0tIGpvZHUgLS0tLS0tLS0tLVxuICAvLyBzdGFydGluZyBwb2ludHMgZm9yIGEgam9kdSBtb3ZlOiBleGlzdGluZyBqb2R1cywgb3IgMisgc2luZ2xlIGNvaW5zIG9uIHRoZSBzYW1lIGhvbWUtY29sdW1uIHNxdWFyZVxuICBmdW5jdGlvbiBqb2R1U291cmNlcyhwKSB7XG4gICAgY29uc3Qgc3JjID0gbmV3IE1hcCgpOyAgIC8vIHN0ZXAgLT4gJ2pvZHUnIHwgJ2Zvcm0nXG4gICAgam9kdXNPZihwKS5mb3JFYWNoKGogPT4geyBpZiAoai5zdGVwIDwgRE9ORSkgc3JjLnNldChqLnN0ZXAsICdqb2R1Jyk7IH0pO1xuICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IEhPTUVfQ09MX0VORDsgcysrKSBpZiAoIXNyYy5oYXMocykgJiYgc2luZ2xlc0F0KHAsIHMpLmxlbmd0aCA+PSAyKSBzcmMuc2V0KHMsICdmb3JtJyk7XG4gICAgcmV0dXJuIHNyYztcbiAgfVxuICAvLyBldmVyeSBzdWItbXVsdGlzZXQgb2YgdGhlIHRhbGx5IHdpdGggYW4gZXZlbiB0b3RhbCAobm8gMXMgd2hpbGUgY29pbnMgd2FpdCBpbiB0aGUgY2VudHJlKVxuICBmdW5jdGlvbiBldmVuQ29tYm9zKHRhbGx5LCBub09uZXMpIHtcbiAgICBjb25zdCB2YWxzID0gVEhST1dTLmZpbHRlcih2ID0+IHRhbGx5W3ZdID4gMCAmJiAhKG5vT25lcyAmJiB2ID09PSAxKSksIG91dCA9IFtdO1xuICAgIChmdW5jdGlvbiByZWMoaSwgYWNjLCBzdW0pIHtcbiAgICAgIGlmIChpID09PSB2YWxzLmxlbmd0aCkgeyBpZiAoYWNjLmxlbmd0aCAmJiBzdW0gJSAyID09PSAwKSBvdXQucHVzaChhY2Muc2xpY2UoKSk7IHJldHVybjsgfVxuICAgICAgY29uc3QgdiA9IHZhbHNbaV07XG4gICAgICBmb3IgKGxldCBuID0gMDsgbiA8PSB0YWxseVt2XTsgbisrKSB7IGZvciAobGV0IGsgPSAwOyBrIDwgbjsgaysrKSBhY2MucHVzaCh2KTsgcmVjKGkgKyAxLCBhY2MsIHN1bSArIHYgKiBuKTsgZm9yIChsZXQgayA9IDA7IGsgPCBuOyBrKyspIGFjYy5wb3AoKTsgfVxuICAgIH0pKDAsIFtdLCAwKTtcbiAgICByZXR1cm4gb3V0O1xuICB9XG4gIGZ1bmN0aW9uIGpvZHVUYXJnZXQocCwgZnJvbSwgY29tYm8pIHtcbiAgICBjb25zdCBoID0gY29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyAyOyBjb25zdCB0byA9IGZyb20gKyBoO1xuICAgIGlmICh0byA+IERPTkUpIHJldHVybiBudWxsOyBpZiAoIXAuc3RydWNrICYmIHRvID4gTEFTVF9MT09QKSByZXR1cm4gbnVsbDsgcmV0dXJuIHRvO1xuICB9XG4gIGZ1bmN0aW9uIGxlZ2FsSm9kdU1vdmVzKHAsIHRhbGx5LCBmb3JiaWRkZW4sIG9ubHlGcm9tKSB7XG4gICAgY29uc3QgcmVzID0gW107IGNvbnN0IHNyYyA9IGpvZHVTb3VyY2VzKHApOyBpZiAoIXNyYy5zaXplKSByZXR1cm4gcmVzO1xuICAgIGNvbnN0IGluQmFzZSA9IHAuY29pbnMuc29tZShjID0+IGMgPT09IEJBU0UpO1xuICAgIGNvbnN0IGNvbWJvcyA9IGV2ZW5Db21ib3ModGFsbHksIGluQmFzZSk7XG4gICAgc3JjLmZvckVhY2goKGtpbmQsIGZyb20pID0+IHtcbiAgICAgIGlmIChvbmx5RnJvbSAhPT0gdW5kZWZpbmVkICYmIG9ubHlGcm9tICE9PSBmcm9tKSByZXR1cm47XG4gICAgICBjb21ib3MuZm9yRWFjaChjb21ibyA9PiB7XG4gICAgICAgIGNvbnN0IHRvID0gam9kdVRhcmdldChwLCBmcm9tLCBjb21ibyk7IGlmICh0byA9PT0gbnVsbCkgcmV0dXJuO1xuICAgICAgICBpZiAoZm9yYmlkZGVuICYmIGZvcmJpZGRlbi5pbmNsdWRlcyhgSiR7ZnJvbX06JHtjb21ib0tleShjb21ibyl9YCkpIHJldHVybjtcbiAgICAgICAgcmVzLnB1c2goeyBraW5kOiAnam9kdScsIGZyb20sIHRvLCBjb21ibywgZm9ybToga2luZCA9PT0gJ2Zvcm0nIH0pO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgcmV0dXJuIHJlcztcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gc3RyaWtlIHJlc29sdXRpb24gLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBzdHJpa2VWaWN0aW1zKGcsIHAsIHRvLCBtb3ZlcklzSm9kdSkge1xuICAgIGlmICh0byA9PT0gUE9JTlQ5KSB7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIERva2t1OiBvbmUgc2hhcmVkIHNwb3QgZm9yIGV2ZXJ5b25lLCBubyBzaGVsdGVyXG4gICAgICBjb25zdCBvY2MgPSBbXTtcbiAgICAgIGcucGxheWVycy5mb3JFYWNoKChxLCBwaSkgPT4geyBpZiAocS5zZWF0ID09PSBwLnNlYXQpIHJldHVybjtcbiAgICAgICAgcS5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4geyBpZiAoYyA9PT0gUE9JTlQ5ICYmIChtb3ZlcklzSm9kdSB8fCBpc1NpbmdsZShxLCBjaSkpKSBvY2MucHVzaCh7IHBpLCBjaSwgam9kdTogIWlzU2luZ2xlKHEsIGNpKSB9KTsgfSk7IH0pO1xuICAgICAgcmV0dXJuIG9jYztcbiAgICB9XG4gICAgaWYgKCFvbkxvb3AodG8pIHx8IGlzU2FmZVN0ZXAocC5zZWF0LCB0bykpIHJldHVybiBbXTtcbiAgICBjb25zdCBrZXkgPSBjZWxsS2V5KHAuc2VhdCwgdG8pO1xuICAgIGNvbnN0IG9jYyA9IFtdOyAgIC8vIHtwaSwgY2ksIGpvZHV9XG4gICAgZy5wbGF5ZXJzLmZvckVhY2goKHEsIHBpKSA9PiB7IGlmIChxLnNlYXQgPT09IHAuc2VhdCkgcmV0dXJuO1xuICAgICAgcS5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4geyBpZiAob25Mb29wKGMpICYmIGNlbGxLZXkocS5zZWF0LCBjKSA9PT0ga2V5KSBvY2MucHVzaCh7IHBpLCBjaSwgam9kdTogIWlzU2luZ2xlKHEsIGNpKSB9KTsgfSk7IH0pO1xuICAgIGlmICghb2NjLmxlbmd0aCkgcmV0dXJuIFtdO1xuICAgIGNvbnN0IG9wcEpvZHUgPSBvY2Muc29tZShvID0+IG8uam9kdSk7XG4gICAgaWYgKG1vdmVySXNKb2R1KSByZXR1cm4gb3BwSm9kdSA/IG9jYyA6IG9jYy5maWx0ZXIobyA9PiAhby5qb2R1KTtcbiAgICBpZiAob3BwSm9kdSkgcmV0dXJuIFtdOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLy8gYSBzaW5nbGUgY29pbiBjYW5ub3Qgc3RyaWtlIHVuZGVyIGEgam9kdSdzIHNoZWx0ZXJcbiAgICByZXR1cm4gb2NjOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIG93biBqb2R1IGhlcmUgb3Igbm8gam9kdTogc3RyaWtlIGFsbCBzaW5nbGVzXG4gIH1cbiAgZnVuY3Rpb24gYXBwbHlTdHJpa2UoZywgdmljdGltcykge1xuICAgIGNvbnN0IHNlYXRzID0gbmV3IFNldCgpLCBvdXQgPSBbXTtcbiAgICB2aWN0aW1zLmZvckVhY2gobyA9PiB7IGNvbnN0IHEgPSBnLnBsYXllcnNbby5waV07IHNlYXRzLmFkZChxLnNlYXQpOyBvdXQucHVzaCh7IHNlYXQ6IHEuc2VhdCwgZnJvbTogcS5jb2luc1tvLmNpXSB9KTtcbiAgICAgIGNvbnN0IHBhcnRuZXIgPSBxLnBhaXJbby5jaV07IHEuY29pbnNbby5jaV0gPSBCQVNFOyBxLnBhaXJbby5jaV0gPSAtMTsgaWYgKHBhcnRuZXIgPj0gMCAmJiBxLnBhaXJbcGFydG5lcl0gPT09IG8uY2kpIHEucGFpcltwYXJ0bmVyXSA9IC0xOyB9KTtcbiAgICByZXR1cm4geyBzdHJ1Y2s6IG91dCwgcGxheWVyczogc2VhdHMuc2l6ZSB9O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBmZWFzaWJpbGl0eTogY2FuIEFMTCB0aHJvd3MgaW4gdGhlIHRhbGx5IGJlIHVzZWQgaW4gc29tZSBvcmRlcj8gLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBmZWFzaWJsZShnKSB7XG4gICAgY29uc3QgcCA9IGN1cihnKTtcbiAgICBjb25zdCBvcHBTaW5nbGVzID0gbmV3IFNldCgpLCBvcHBKb2R1cyA9IG5ldyBTZXQoKTtcbiAgICBnLnBsYXllcnMuZm9yRWFjaChxID0+IHsgaWYgKHEuc2VhdCAhPT0gcC5zZWF0KSBxLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGlmIChvbkxvb3AoYykgJiYgIWlzU2FmZVN0ZXAocS5zZWF0LCBjKSkgKGlzU2luZ2xlKHEsIGkpID8gb3BwU2luZ2xlcyA6IG9wcEpvZHVzKS5hZGQoY2VsbEtleShxLnNlYXQsIGMpKTsgfSk7IH0pO1xuICAgIGNvbnN0IHN0cmlrZXMgPSAoY2VsbCwgaXNKb2R1KSA9PiBpc0pvZHUgPyAob3BwU2luZ2xlcy5oYXMoY2VsbCkgfHwgb3BwSm9kdXMuaGFzKGNlbGwpKSA6ICghb3BwSm9kdXMuaGFzKGNlbGwpICYmIG9wcFNpbmdsZXMuaGFzKGNlbGwpKTtcbiAgICBjb25zdCBtZW1vID0gbmV3IE1hcCgpOyBsZXQgbm9kZXMgPSAwOyBjb25zdCBMSU1JVCA9IDI1MDAwMDtcbiAgICBmdW5jdGlvbiByZWMoc3QpIHtcbiAgICAgIGlmIChzdC5jb2lucy5ldmVyeShjID0+IGMgPT09IERPTkUpKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGlmICh0YWxseVRvdGFsKHN0LnRhbGx5KSA9PT0gMCkgcmV0dXJuIHRydWU7XG4gICAgICBpZiAoKytub2RlcyA+IExJTUlUKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGNvbnN0IHNpbmcgPSBbXSwgam9kID0gW107XG4gICAgICBzdC5jb2lucy5mb3JFYWNoKChjLCBpKSA9PiB7IGlmIChzdC5wYWlyW2ldIDwgMCkgc2luZy5wdXNoKGMpOyBlbHNlIGlmIChzdC5wYWlyW2ldID4gaSkgam9kLnB1c2goYyk7IH0pO1xuICAgICAgY29uc3Qga2V5ID0gc2luZy5zb3J0KChhLGIpPT5hLWIpLmpvaW4oJywnKSArICcvJyArIGpvZC5zb3J0KChhLGIpPT5hLWIpLmpvaW4oJywnKSArICd8JyArIChzdC5zdHJ1Y2s/MTowKSArICd8JyArIFRIUk9XUy5tYXAodiA9PiBzdC50YWxseVt2XSkuam9pbignLCcpO1xuICAgICAgaWYgKG1lbW8uaGFzKGtleSkpIHJldHVybiBtZW1vLmdldChrZXkpO1xuICAgICAgbGV0IG9rID0gZmFsc2U7XG4gICAgICBjb25zdCBwcCA9IHsgY29pbnM6IHN0LmNvaW5zLCBwYWlyOiBzdC5wYWlyLCBzdHJ1Y2s6IHN0LnN0cnVjaywgc2VhdDogcC5zZWF0IH07XG4gICAgICBpZiAoY2FuQWxsNihwcCwgc3QudGFsbHkpKSB7IGNvbnN0IHQyID0geyAuLi5zdC50YWxseSB9OyB0MlsxXS0tOyB0Mls1XS0tOyBvayA9IHJlYyh7IGNvaW5zOiBbMCwwLDAsMCwwLDBdLCBwYWlyOiBzdC5wYWlyLnNsaWNlKCksIHN0cnVjazogc3Quc3RydWNrLCB0YWxseTogdDIgfSk7IH1cbiAgICAgIGZvciAoY29uc3QgdCBvZiBUSFJPV1MpIHtcbiAgICAgICAgaWYgKG9rKSBicmVhazsgaWYgKCFzdC50YWxseVt0XSkgY29udGludWU7XG4gICAgICAgIGZvciAoY29uc3QgbSBvZiBsZWdhbE1vdmVzRm9yKHBwLCB0LCBnLmZvcmJpZGRlbikpIHtcbiAgICAgICAgICBjb25zdCBjMiA9IHN0LmNvaW5zLnNsaWNlKCk7IGNvbnN0IGNpID0gYzIuZmluZEluZGV4KChjLCBpKSA9PiBjID09PSBtLmZyb20gJiYgc3QucGFpcltpXSA8IDApOyBjMltjaV0gPSBtLnRvO1xuICAgICAgICAgIGNvbnN0IHMyID0gc3Quc3RydWNrIHx8IChvbkxvb3AobS50bykgJiYgIWlzU2FmZVN0ZXAocC5zZWF0LCBtLnRvKSAmJiBzdHJpa2VzKGNlbGxLZXkocC5zZWF0LCBtLnRvKSwgZmFsc2UpKTtcbiAgICAgICAgICBjb25zdCB0MiA9IHsgLi4uc3QudGFsbHkgfTsgdDJbdF0tLTtcbiAgICAgICAgICBpZiAocmVjKHsgY29pbnM6IGMyLCBwYWlyOiBzdC5wYWlyLCBzdHJ1Y2s6IHMyLCB0YWxseTogdDIgfSkpIHsgb2sgPSB0cnVlOyBicmVhazsgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIW9rKSBmb3IgKGNvbnN0IG0gb2YgbGVnYWxKb2R1TW92ZXMocHAsIHN0LnRhbGx5LCBnLmZvcmJpZGRlbikpIHtcbiAgICAgICAgY29uc3QgYzIgPSBzdC5jb2lucy5zbGljZSgpLCBwciA9IHN0LnBhaXIuc2xpY2UoKTtcbiAgICAgICAgbGV0IGEsIGI7XG4gICAgICAgIGlmIChtLmZvcm0pIHsgY29uc3QgcyA9IFtdOyBjMi5mb3JFYWNoKChjLCBpKSA9PiB7IGlmIChjID09PSBtLmZyb20gJiYgcHJbaV0gPCAwICYmIHMubGVuZ3RoIDwgMikgcy5wdXNoKGkpOyB9KTsgW2EsIGJdID0gczsgcHJbYV0gPSBiOyBwcltiXSA9IGE7IH1cbiAgICAgICAgZWxzZSB7IGEgPSBjMi5maW5kSW5kZXgoKGMsIGkpID0+IGMgPT09IG0uZnJvbSAmJiBwcltpXSA+IGkpOyBiID0gcHJbYV07IH1cbiAgICAgICAgYzJbYV0gPSBjMltiXSA9IG0udG87XG4gICAgICAgIGNvbnN0IHMyID0gc3Quc3RydWNrIHx8IChvbkxvb3AobS50bykgJiYgIWlzU2FmZVN0ZXAocC5zZWF0LCBtLnRvKSAmJiBzdHJpa2VzKGNlbGxLZXkocC5zZWF0LCBtLnRvKSwgdHJ1ZSkpO1xuICAgICAgICBjb25zdCB0MiA9IHsgLi4uc3QudGFsbHkgfTsgbS5jb21iby5mb3JFYWNoKHYgPT4gdDJbdl0tLSk7XG4gICAgICAgIGlmIChyZWMoeyBjb2luczogYzIsIHBhaXI6IHByLCBzdHJ1Y2s6IHMyLCB0YWxseTogdDIgfSkpIHsgb2sgPSB0cnVlOyBicmVhazsgfVxuICAgICAgfVxuICAgICAgbWVtby5zZXQoa2V5LCBvayk7IHJldHVybiBvaztcbiAgICB9XG4gICAgcmV0dXJuIHJlYyh7IGNvaW5zOiBwLmNvaW5zLnNsaWNlKCksIHBhaXI6IHAucGFpci5zbGljZSgpLCBzdHJ1Y2s6IHAuc3RydWNrLCB0YWxseTogeyAuLi5nLnRhbGx5IH0gfSk7XG4gIH1cblxuICBmdW5jdGlvbiBhbnlNb3ZlTm93KGcpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpO1xuICAgIGlmIChjYW5BbGw2KHAsIGcudGFsbHkpKSByZXR1cm4gdHJ1ZTtcbiAgICBpZiAoVEhST1dTLnNvbWUodCA9PiBnLnRhbGx5W3RdID4gMCAmJiBsZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKS5sZW5ndGggPiAwKSkgcmV0dXJuIHRydWU7XG4gICAgcmV0dXJuIGxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuKS5sZW5ndGggPiAwO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSByb2xsaW5nIC0tLS0tLS0tLS1cbiAgZnVuY3Rpb24gcm9sbFZhbHVlKHJhbmQgPSBNYXRoLnJhbmRvbSkgeyBjb25zdCBhID0gTWF0aC5mbG9vcihyYW5kKCkgKiA0KSwgYiA9IE1hdGguZmxvb3IocmFuZCgpICogNCk7IHJldHVybiB7IGEsIGIsIHY6IChhICsgYikgPT09IDAgPyAxMiA6IGEgKyBiIH07IH1cbiAgZnVuY3Rpb24gY2FuUm9sbChnKSB7IHJldHVybiAhZy5vdmVyICYmIChnLnBoYXNlID09PSAncm9sbCcgfHwgKGcucGhhc2UgPT09ICdtb3ZlJyAmJiBnLmJvbnVzID4gMCAmJiBnLnJvdW5kLmxlbmd0aCA9PT0gMCkpOyB9XG4gIGZ1bmN0aW9uIGFwcGx5Um9sbChnLCByKSB7XG4gICAgaWYgKCFjYW5Sb2xsKGcpICYmIGcucGhhc2UgIT09ICdyb2xsaW5nJykgdGhyb3cgbmV3IEVycm9yKCdjYW5ub3Qgcm9sbCBub3cnKTtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBjb25zdCBldiA9IFtdO1xuICAgIGlmIChnLnBoYXNlICE9PSAncm9sbGluZycpIHtcbiAgICAgIGlmIChnLnBoYXNlID09PSAnbW92ZScpIHsgZy5ib251cy0tOyBnLmlzQm9udXNSb3VuZCA9IHRydWU7IH0gZWxzZSBnLmlzQm9udXNSb3VuZCA9IGZhbHNlO1xuICAgICAgZy5oaXN0b3J5ID0gW107IGcucmVkbyA9IFtdOyAgICAgICAgICAgICAgICAgICAgLy8gYSByb2xsIGlzIGEgY29tbWl0IHBvaW50XG4gICAgICBnLnBoYXNlID0gJ3JvbGxpbmcnOyBnLnJvdW5kID0gW107XG4gICAgfVxuICAgIGcucm91bmQucHVzaChyLnYpOyBnLmxhc3RSb2xsID0gcjtcbiAgICBpZiAoRVhUUkFfUk9MTC5oYXMoci52KSkgeyBnLm1zZyA9IGAke3Iudn0gXHUyMDE0IHJvbGwgYWdhaW5gOyByZXR1cm4gZXY7IH1cbiAgICBjb25zdCByb3VuZCA9IGcucm91bmQ7IGcucm91bmQgPSBbXTtcbiAgICBpZiAoIXAub3BlbmVkKSB7XG4gICAgICBpZiAocm91bmQuaW5jbHVkZXMoMSkpIHsgcC5vcGVuZWQgPSB0cnVlOyBldi5wdXNoKCdvcGVuZWQnKTsgfVxuICAgICAgZWxzZSB7IGcubXNnID0gYE5vIGRoYXlhbSB0aGlzIHJvdW5kICgke3JvdW5kLmpvaW4oJywgJyl9KSBcdTIwMTQgdGhyb3dzIHdhc3RlZGA7IGV2LnB1c2goJ3dhc3RlZCcpOyByZXR1cm4gZmluaXNoUm91bmRDaGVjayhnLCBldik7IH1cbiAgICB9XG4gICAgcm91bmQuZm9yRWFjaCh2ID0+IGcudGFsbHlbdl0rKyk7XG4gICAgcmV0dXJuIGZpbmlzaFJvdW5kQ2hlY2soZywgZXYpO1xuICB9XG4gIGZ1bmN0aW9uIGZpbmlzaFJvdW5kQ2hlY2soZywgZXYpIHtcbiAgICBnLnBoYXNlID0gJ21vdmUnO1xuICAgIGlmICh0YWxseVRvdGFsKGcudGFsbHkpID09PSAwICYmIGcuYm9udXMgPT09IDApIHsgZy5waGFzZSA9ICdkb25lJzsgaWYgKCFldi5pbmNsdWRlcygnd2FzdGVkJykpIGcubXNnID0gJ1R1cm4gb3ZlciBcdTIwMTQgdGFwIE5leHQnOyByZXR1cm4gZXY7IH1cbiAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA9PT0gMCkgeyBnLm1zZyA9IGBSb2xsIHlvdXIgZXh0cmEgY2hhbmNlICgke2cuYm9udXN9IGxlZnQpYDsgcmV0dXJuIGV2OyB9XG4gICAgaWYgKGZlYXNpYmxlKGcpKSB7IGcubXNnID0gYCR7Y3VyKGcpLm5hbWV9OiBwaWNrIGEgbnVtYmVyLCB0aGVuIGEgY29pbmA7IHJldHVybiBldjsgfVxuICAgIGlmIChnLmlzQm9udXNSb3VuZCAmJiBnLnN0cmlrZXMubGVuZ3RoKSB7XG4gICAgICB3aGlsZSAoZy5zdHJpa2VzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBzID0gZy5zdHJpa2VzLnBvcCgpOyByZXN0b3JlKGcsIHMuc25hcCk7IGcuZm9yYmlkZGVuLnB1c2gocy5rZXkpO1xuICAgICAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA9PT0gMCB8fCBmZWFzaWJsZShnKSkgYnJlYWs7XG4gICAgICB9XG4gICAgICBnLmhpc3RvcnkgPSBbXTsgZy5yZWRvID0gW107IGV2LnB1c2goJ3N0cmlrZVJldmVydGVkJyk7XG4gICAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA+IDAgJiYgZmVhc2libGUoZykpIHsgZy5waGFzZSA9ICdtb3ZlJzsgZy5tc2cgPSAnVmV0dHVkaGFsIHVuZG9uZTogYWZ0ZXIgdGhlIGV4dHJhIHRocm93LCBub3QgYWxsIHlvdXIgdGhyb3dzIGNvdWxkIGJlIHVzZWQuIENob29zZSBhbm90aGVyIG1vdmUuJzsgcmV0dXJuIGV2OyB9XG4gICAgfVxuICAgIGcudGFsbHkgPSBlbXB0eVRhbGx5KCk7IGcuYm9udXMgPSAwOyBnLnBoYXNlID0gJ2RvbmUnO1xuICAgIGcubXNnID0gJ05vIGxlZ2FsIG1vdmUgXHUyMDE0IHRoZXNlIHRocm93cyBjYW5ub3QgYWxsIGJlIHVzZWQsIHNvIHRoZXkgYXJlIGNhbmNlbGxlZC4gVGFwIE5leHQuJztcbiAgICBldi5wdXNoKCdjYW5jZWxsZWQnKTsgcmV0dXJuIGV2O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBtb3ZpbmcgLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBsYW5kaW5nKGcsIHAsIGJlZm9yZSwgdG8sIGlzSm9kdSwga2V5LCBldikge1xuICAgIGNvbnN0IHZpY3RpbXMgPSBzdHJpa2VWaWN0aW1zKGcsIHAsIHRvLCBpc0pvZHUpO1xuICAgIGlmICh2aWN0aW1zLmxlbmd0aCkge1xuICAgICAgY29uc3QgciA9IGFwcGx5U3RyaWtlKGcsIHZpY3RpbXMpOyBldi5zdHJ1Y2sgPSByLnN0cnVjazsgZXYuc3RyaWtlUGxheWVycyA9IHIucGxheWVycztcbiAgICAgIHAuc3RydWNrID0gdHJ1ZTsgZy5ib251cyArPSByLnBsYXllcnM7ICAgICAgICAgICAgLy8gb25lIGV4dHJhIHJvbGwgcGVyIG9wcG9uZW50IHN0cnVjayBvbiB0aGlzIHNxdWFyZVxuICAgICAgZy5zdHJpa2VzLnB1c2goeyBzbmFwOiBiZWZvcmUsIGtleSB9KTtcbiAgICB9XG4gIH1cbiAgZnVuY3Rpb24gZG9Nb3ZlKGcsIGZyb20sIHQpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFnLnRhbGx5W3RdKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBtID0gbGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuZmluZCh4ID0+IHguZnJvbSA9PT0gZnJvbSk7IGlmICghbSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgYmVmb3JlID0gc25hcChnKTsgZy5oaXN0b3J5LnB1c2goYmVmb3JlKTsgZy5yZWRvID0gW107XG4gICAgY29uc3QgY2kgPSBwLmNvaW5zLmZpbmRJbmRleCgoYywgaSkgPT4gYyA9PT0gZnJvbSAmJiBpc1NpbmdsZShwLCBpKSk7XG4gICAgcC5jb2luc1tjaV0gPSBtLnRvOyBnLnRhbGx5W3RdLS07XG4gICAgY29uc3QgZXYgPSB7IHR5cGU6ICdtb3ZlJywgc2VhdDogcC5zZWF0LCBmcm9tLCB0bzogbS50bywgdCwgc3RydWNrOiBbXSwgam9kdTogZmFsc2UgfTtcbiAgICBsYW5kaW5nKGcsIHAsIGJlZm9yZSwgbS50bywgZmFsc2UsIGAke2Zyb219OiR7dH1gLCBldik7XG4gICAgaWYgKG0udG8gPT09IERPTkUpIGV2LmZpbmlzaGVkID0gdHJ1ZTtcbiAgICBhZnRlckFjdGlvbihnLCBldik7IHJldHVybiBldjtcbiAgfVxuICBmdW5jdGlvbiBkb0pvZHUoZywgZnJvbSwgY29tYm8pIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBrZXkgPSBjb21ib0tleShjb21ibyk7XG4gICAgY29uc3QgbSA9IGxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuLCBmcm9tKS5maW5kKHggPT4gY29tYm9LZXkoeC5jb21ibykgPT09IGtleSk7IGlmICghbSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgYmVmb3JlID0gc25hcChnKTsgZy5oaXN0b3J5LnB1c2goYmVmb3JlKTsgZy5yZWRvID0gW107XG4gICAgbGV0IGEsIGI7XG4gICAgaWYgKG0uZm9ybSkgeyBjb25zdCBzID0gc2luZ2xlc0F0KHAsIGZyb20pOyBbYSwgYl0gPSBzOyBwLnBhaXJbYV0gPSBiOyBwLnBhaXJbYl0gPSBhOyB9XG4gICAgZWxzZSB7IFthLCBiXSA9IGpvZHVzQXQocCwgZnJvbSlbMF07IH1cbiAgICBwLmNvaW5zW2FdID0gcC5jb2luc1tiXSA9IG0udG87IGNvbWJvLmZvckVhY2godiA9PiBnLnRhbGx5W3ZdLS0pO1xuICAgIGNvbnN0IGV2ID0geyB0eXBlOiAnbW92ZScsIHNlYXQ6IHAuc2VhdCwgZnJvbSwgdG86IG0udG8sIGNvbWJvLCBzdHJ1Y2s6IFtdLCBqb2R1OiB0cnVlLCBmb3JtZWQ6IG0uZm9ybSB9O1xuICAgIGxhbmRpbmcoZywgcCwgYmVmb3JlLCBtLnRvLCB0cnVlLCBgSiR7ZnJvbX06JHtrZXl9YCwgZXYpO1xuICAgIGlmIChtLnRvID09PSBET05FKSBldi5maW5pc2hlZCA9IHRydWU7XG4gICAgYWZ0ZXJBY3Rpb24oZywgZXYpOyByZXR1cm4gZXY7XG4gIH1cbiAgZnVuY3Rpb24gZG9BbGw2KGcpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFjYW5BbGw2KHAsIGcudGFsbHkpKSByZXR1cm4gbnVsbDtcbiAgICBnLmhpc3RvcnkucHVzaChzbmFwKGcpKTsgZy5yZWRvID0gW107XG4gICAgcC5jb2lucyA9IFswLDAsMCwwLDAsMF07IHAucGFpciA9IFstMSwtMSwtMSwtMSwtMSwtMV07IGcudGFsbHlbMV0tLTsgZy50YWxseVs1XS0tO1xuICAgIGNvbnN0IGV2ID0geyB0eXBlOiAnYWxsNicsIHNlYXQ6IHAuc2VhdCB9OyBhZnRlckFjdGlvbihnLCBldik7IHJldHVybiBldjtcbiAgfVxuICBmdW5jdGlvbiBhZnRlckFjdGlvbihnLCBldikge1xuICAgIGNvbnN0IHAgPSBjdXIoZyk7XG4gICAgaWYgKHAuY29pbnMuZXZlcnkoYyA9PiBjID09PSBET05FKSkge1xuICAgICAgcC5yYW5rID0gZy5yYW5rcy5sZW5ndGggKyAxOyBnLnJhbmtzLnB1c2gocC5zZWF0KTsgZy50YWxseSA9IGVtcHR5VGFsbHkoKTsgZy5ib251cyA9IDA7IGcucGhhc2UgPSAnZG9uZSc7IGV2LndvbiA9IHRydWU7XG4gICAgICBjb25zdCBsZWZ0ID0gZy5wbGF5ZXJzLmZpbHRlcihxID0+IHEucmFuayA9PT0gbnVsbCk7XG4gICAgICBpZiAobGVmdC5sZW5ndGggPD0gMSkgeyBsZWZ0LmZvckVhY2gocSA9PiB7IHEucmFuayA9IGcucmFua3MubGVuZ3RoICsgMTsgZy5yYW5rcy5wdXNoKHEuc2VhdCk7IH0pOyBnLm92ZXIgPSB0cnVlOyBnLm1zZyA9IGAke3AubmFtZX0gZmluaXNoZXMhIEdhbWUgb3Zlci5gOyB9XG4gICAgICBlbHNlIGcubXNnID0gYCR7cC5uYW1lfSBmaW5pc2hlcyBpbiBwb3NpdGlvbiAke3AucmFua30hIFRhcCBOZXh0LmA7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGxlZnQgPSB0YWxseVRvdGFsKGcudGFsbHkpO1xuICAgIGlmIChsZWZ0ID09PSAwICYmIGcuYm9udXMgPT09IDApIHsgZy5waGFzZSA9ICdkb25lJzsgZy5tc2cgPSAnQWxsIHRocm93cyB1c2VkIFx1MjAxNCB0YXAgTmV4dCc7IH1cbiAgICBlbHNlIGlmIChsZWZ0ID09PSAwKSBnLm1zZyA9IGBcdTBCQjVcdTBCQzZcdTBCOUZcdTBCQ0RcdTBCOUZcdTBCQzEhIFRocm93IHlvdXIgZXh0cmEgdHVybiAoJHtnLmJvbnVzfSlgO1xuICAgIGVsc2UgaWYgKCFhbnlNb3ZlTm93KGcpKSBnLm1zZyA9IGcuYm9udXMgPiAwID8gYFJvbGwgeW91ciBleHRyYSBjaGFuY2UgZmlyc3QgKCR7Zy5ib251c30pYCA6ICdUaGlzIG9yZGVyIGxlYXZlcyBhIHRocm93IHVudXNhYmxlIFx1MjAxNCB0YXAgVW5kbyBhbmQgdHJ5IGFub3RoZXIgb3JkZXInO1xuICAgIGVsc2UgZy5tc2cgPSBnLmJvbnVzID4gMCA/IGBcdTBCQjVcdTBCQzZcdTBCOUZcdTBCQ0RcdTBCOUZcdTBCQzEhICR7Zy5ib251c30gZXh0cmEgdGhyb3cke2cuYm9udXMgPiAxID8gJ3MnIDogJyd9IHdhaXRpbmcgXHUyMDE0IHVzZSB5b3VyIHRocm93cyBvciByb2xsYCA6ICdQaWNrIGEgbnVtYmVyLCB0aGVuIGEgY29pbic7XG4gIH1cbiAgZnVuY3Rpb24gdW5kbyhnKSB7IGlmICghZy5oaXN0b3J5Lmxlbmd0aCkgcmV0dXJuIGZhbHNlOyBnLnJlZG8ucHVzaChzbmFwKGcpKTsgcmVzdG9yZShnLCBnLmhpc3RvcnkucG9wKCkpOyByZXR1cm4gdHJ1ZTsgfVxuICBmdW5jdGlvbiByZWRvKGcpIHsgaWYgKCFnLnJlZG8ubGVuZ3RoKSByZXR1cm4gZmFsc2U7IGcuaGlzdG9yeS5wdXNoKHNuYXAoZykpOyByZXN0b3JlKGcsIGcucmVkby5wb3AoKSk7IHJldHVybiB0cnVlOyB9XG4gIGZ1bmN0aW9uIGNhbk5leHQoZykgeyByZXR1cm4gIWcub3ZlciAmJiBnLnBoYXNlID09PSAnZG9uZScgJiYgZy5yb3VuZC5sZW5ndGggPT09IDA7IH1cbiAgZnVuY3Rpb24gbmV4dChnKSB7XG4gICAgaWYgKCFjYW5OZXh0KGcpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbiA9IGcucGxheWVycy5sZW5ndGg7IGxldCBpID0gZy50dXJuO1xuICAgIGRvIHsgaSA9IChpICsgMSkgJSBuOyB9IHdoaWxlIChnLnBsYXllcnNbaV0ucmFuayAhPT0gbnVsbCk7XG4gICAgZy50dXJuID0gaTsgZy5waGFzZSA9ICdyb2xsJzsgZy50YWxseSA9IGVtcHR5VGFsbHkoKTsgZy5ib251cyA9IDA7IGcucm91bmQgPSBbXTtcbiAgICBnLmZvcmJpZGRlbiA9IFtdOyBnLnN0cmlrZXMgPSBbXTsgZy5oaXN0b3J5ID0gW107IGcucmVkbyA9IFtdO1xuICAgIGcubXNnID0gYCR7Y3VyKGcpLm5hbWV9OiByb2xsIHRoZSBkaGF5YWthdHRhaWA7IHJldHVybiB0cnVlO1xuICB9XG4gIGZ1bmN0aW9uIG1pZ3JhdGUoZykgeyBnLnBsYXllcnMuZm9yRWFjaChwID0+IHsgaWYgKCFwLnBhaXIpIHAucGFpciA9IFstMSwtMSwtMSwtMSwtMSwtMV07IH0pOyByZXR1cm4gZzsgfVxuXG4gIHJldHVybiB7IENPTE9SUywgQUxMX0NPTE9SUywgVEhST1dTLCBCQVNFLCBMQVNUX0xPT1AsIFBPSU5UOSwgRE9ORSwgSE9NRV9DT0xfRU5ELCBDRUxMLCBTQUZFLCBQMCwgcm90Q2VsbCwgY2VsbEtleSwgaXNTYWZlU3RlcCxcbiAgICBuZXdHYW1lLCBjdXIsIGxlZ2FsTW92ZXNGb3IsIGxlZ2FsSm9kdU1vdmVzLCBqb2R1U291cmNlcywgZXZlbkNvbWJvcywgY29tYm9LZXksIGNhbkFsbDYsIGZlYXNpYmxlLCBhbnlNb3ZlTm93LFxuICAgIHJvbGxWYWx1ZSwgY2FuUm9sbCwgYXBwbHlSb2xsLCBkb01vdmUsIGRvSm9kdSwgZG9BbGw2LCB1bmRvLCByZWRvLCBjYW5OZXh0LCBuZXh0LCB0YWxseVRvdGFsLCBpc1NpbmdsZSwgc2luZ2xlc0F0LCBqb2R1c0F0LCBqb2R1c09mLFxuICAgIHN0cmlrZVZpY3RpbXMsIGNsb25lLCBtaWdyYXRlIH07XG59KSgpO1xuaWYgKHR5cGVvZiBtb2R1bGUgIT09ICd1bmRlZmluZWQnKSBtb2R1bGUuZXhwb3J0cyA9IEVuZ2luZTtcbiIsICIvKiBDb3BpZWQgdW5jaGFuZ2VkIGZyb20gdGhlIDJEIERoYXlhbSBnYW1lIChnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0sIHNyYy9haS5qcyk6IGNvbXB1dGVyIHBsYXllciArIHJhbmRvbSBib2FyZC4gKi9cbi8qID09PT09IERoYXlhbSBjb21wdXRlciBwbGF5ZXIgKyByYW5kb20gYm9hcmQgKHB1cmUsIHVzZXMgRW5naW5lKSA9PT09PSAqL1xuY29uc3QgQUkgPSAoKEUpID0+IHtcbiAgY29uc3Qgb25Mb29wID0gcyA9PiBzID49IDAgJiYgcyA8PSBFLkxBU1RfTE9PUDtcbiAgY29uc3QgcHJvZ3Jlc3MgPSBzID0+IChzID09PSBFLkJBU0UgPyAtMSA6IHMpO1xuXG4gIC8vIC0tLS0tLS0tLS0gcmFuZG9tIGJvYXJkOiByZWFsLWxvb2tpbmcgcG9zaXRpb24sIG5vYm9keSBoYXMgZG9uZSBhIFZldHR1ZGhhbCB5ZXQgLS0tLS0tLS0tLVxuICBmdW5jdGlvbiByYW5kb21HYW1lKHNlYXRzLCByYW5kID0gTWF0aC5yYW5kb20pIHtcbiAgICBjb25zdCBnID0gRS5uZXdHYW1lKHNlYXRzKTtcbiAgICBjb25zdCB0YWtlbiA9IG5ldyBNYXAoKTsgICAgICAgICAgICAgICAgICAgICAgICAgLy8gY2VsbEtleSAtPiBzZWF0IChwbGFpbiBzcXVhcmVzIG9ubHkpXG4gICAgZy5wbGF5ZXJzLmZvckVhY2gocCA9PiB7XG4gICAgICBwLnN0cnVjayA9IGZhbHNlO1xuICAgICAgcC5vcGVuZWQgPSByYW5kKCkgPCAwLjk7XG4gICAgICBpZiAoIXAub3BlbmVkKSByZXR1cm47XG4gICAgICBjb25zdCBvdXQgPSAxICsgTWF0aC5mbG9vcihyYW5kKCkgKiA2KTsgICAgICAgLy8gMS4uNiBjb2lucyBvbiB0aGUgYm9hcmRcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3V0OyBpKyspIHtcbiAgICAgICAgZm9yIChsZXQgdHJpZXMgPSAwOyB0cmllcyA8IDYwOyB0cmllcysrKSB7XG4gICAgICAgICAgLy8gc3ByZWFkIGFsb25nIHRoZSByb3V0ZSwgYSBmZXcgZmFyIGFsb25nIGFzIFBhemhhIGthYWlcbiAgICAgICAgICBjb25zdCBzID0gTWF0aC5taW4oRS5MQVNUX0xPT1AsIE1hdGguZmxvb3IoTWF0aC5wb3cocmFuZCgpLCAwLjg1KSAqIChFLkxBU1RfTE9PUCArIDEpKSk7XG4gICAgICAgICAgY29uc3Qga2V5ID0gRS5jZWxsS2V5KHAuc2VhdCwgcyksIHNhZmUgPSBFLmlzU2FmZVN0ZXAocC5zZWF0LCBzKTtcbiAgICAgICAgICBpZiAoIXNhZmUgJiYgdGFrZW4uaGFzKGtleSkgJiYgdGFrZW4uZ2V0KGtleSkgIT09IHAuc2VhdCkgY29udGludWU7ICAgLy8gbmV2ZXIgdHdvIHBsYXllcnMgb24gYSBwbGFpbiBzcXVhcmVcbiAgICAgICAgICBpZiAoIXNhZmUpIHRha2VuLnNldChrZXksIHAuc2VhdCk7XG4gICAgICAgICAgcC5jb2luc1tpXSA9IHM7IGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgZy5tc2cgPSBgJHtnLnBsYXllcnNbMF0ubmFtZX06IHJvbGwgdGhlIGRoYXlha2F0dGFpYDtcbiAgICByZXR1cm4gZztcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gc2NvcmluZyBoZWxwZXJzIC0tLS0tLS0tLS1cbiAgLy8gaG93IG1hbnkgb3Bwb25lbnQgY29pbnMgY291bGQgcmVhY2ggdGhpcyBzcXVhcmUgd2l0aCBvbmUgdGhyb3cgKDFcdTIwMTM2IG9yIDEyKVxuICBmdW5jdGlvbiBkYW5nZXIoZywgc2VhdCwgc3RlcCkge1xuICAgIGlmICghb25Mb29wKHN0ZXApIHx8IEUuaXNTYWZlU3RlcChzZWF0LCBzdGVwKSkgcmV0dXJuIDA7XG4gICAgY29uc3Qga2V5ID0gRS5jZWxsS2V5KHNlYXQsIHN0ZXApOyBsZXQgbiA9IDA7XG4gICAgZy5wbGF5ZXJzLmZvckVhY2gocSA9PiB7IGlmIChxLnNlYXQgPT09IHNlYXQgfHwgcS5yYW5rICE9PSBudWxsKSByZXR1cm47XG4gICAgICBxLmNvaW5zLmZvckVhY2goYyA9PiB7XG4gICAgICAgIGlmICghb25Mb29wKGMpKSByZXR1cm47XG4gICAgICAgIGZvciAoY29uc3QgZCBvZiBbMSwgMiwgMywgNCwgNSwgNiwgMTJdKSB7IGNvbnN0IHQgPSBjICsgZDsgaWYgKHQgPD0gRS5MQVNUX0xPT1AgJiYgRS5jZWxsS2V5KHEuc2VhdCwgdCkgPT09IGtleSkgeyBuKys7IGJyZWFrOyB9IH1cbiAgICAgIH0pOyB9KTtcbiAgICByZXR1cm4gbjtcbiAgfVxuICBmdW5jdGlvbiBjYW5kaWRhdGVzKGcpIHtcbiAgICBjb25zdCBwID0gRS5jdXIoZyksIG91dCA9IFtdO1xuICAgIGlmIChFLmNhbkFsbDYocCwgZy50YWxseSkpIG91dC5wdXNoKHsgazogJ2FsbDYnIH0pO1xuICAgIEUuVEhST1dTLmZvckVhY2godCA9PiB7IGlmIChnLnRhbGx5W3RdKSBFLmxlZ2FsTW92ZXNGb3IocCwgdCwgZy5mb3JiaWRkZW4pLmZvckVhY2gobSA9PiBvdXQucHVzaCh7IGs6ICdtb3ZlJywgZnJvbTogbS5mcm9tLCB0LCB0bzogbS50byB9KSk7IH0pO1xuICAgIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4pLmZvckVhY2gobSA9PiBvdXQucHVzaCh7IGs6ICdqb2R1JywgZnJvbTogbS5mcm9tLCBjb21ibzogbS5jb21ibywgdG86IG0udG8sIGZvcm06IG0uZm9ybSB9KSk7XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuICBmdW5jdGlvbiBhcHBseShnLCBjKSB7XG4gICAgaWYgKGMuayA9PT0gJ2FsbDYnKSByZXR1cm4gRS5kb0FsbDYoZyk7XG4gICAgaWYgKGMuayA9PT0gJ21vdmUnKSByZXR1cm4gRS5kb01vdmUoZywgYy5mcm9tLCBjLnQpO1xuICAgIHJldHVybiBFLmRvSm9kdShnLCBjLmZyb20sIGMuY29tYm8pO1xuICB9XG4gIGZ1bmN0aW9uIHNjb3JlKGcsIGMsIGFmdGVyLCBldikge1xuICAgIGNvbnN0IHAgPSBFLmN1cihnKTsgbGV0IHMgPSBNYXRoLnJhbmRvbSgpICogNjsgICAgICAgICAgICAgICAgICAgIC8vIGEgbGl0dGxlIGh1bWFuIHVucHJlZGljdGFiaWxpdHlcbiAgICBpZiAoIWV2KSByZXR1cm4gLTFlOTtcbiAgICBpZiAoZXYuc3RydWNrICYmIGV2LnN0cnVjay5sZW5ndGgpIHMgKz0gMTIwICogKGV2LnN0cmlrZVBsYXllcnMgfHwgMSkgKyBldi5zdHJ1Y2sucmVkdWNlKChhLCB4KSA9PiBhICsgTWF0aC5tYXgoMCwgeC5mcm9tKSAqIDEuNSwgMCk7XG4gICAgaWYgKGV2LmZpbmlzaGVkKSBzICs9IDkwO1xuICAgIGlmIChjLmsgPT09ICdhbGw2JykgcmV0dXJuIHMgKyA3MDtcbiAgICBpZiAoYy5mcm9tID09PSBFLkJBU0UpIHMgKz0gMzU7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIFRob3lhcmRodVxuICAgIGlmIChjLmsgPT09ICdqb2R1JykgcyArPSBjLmZvcm0gPyAtNCA6IDY7XG4gICAgY29uc3QgZnJvbSA9IGMuZnJvbSwgdG8gPSBjLnRvO1xuICAgIHMgKz0gKHByb2dyZXNzKHRvKSAtIHByb2dyZXNzKGZyb20pKSAqIDAuODtcbiAgICBjb25zdCBkRnJvbSA9IGZyb20gPT09IEUuQkFTRSA/IDAgOiBkYW5nZXIoZywgcC5zZWF0LCBmcm9tKSwgZFRvID0gZGFuZ2VyKGFmdGVyLCBwLnNlYXQsIHRvKTtcbiAgICBjb25zdCB3b3J0aCA9IDEwICsgTWF0aC5tYXgoMCwgdG8pICogMS4yOyAgICAgICAgICAgICAgICAgICAgICAgICAvLyBhIFBhemhhIGthYWkgaXMgd29ydGggbW9yZVxuICAgIHMgKz0gZEZyb20gKiB3b3J0aCAqIDAuOSAtIGRUbyAqIHdvcnRoO1xuICAgIGlmICh0byA+IEUuTEFTVF9MT09QICYmIHRvIDwgRS5ET05FKSBzICs9IDIwOyAgICAgICAgICAgICAgICAgICAgICAvLyBjbGltYmVkIHRoZSBNYWxhaTogc2FmZVxuICAgIGVsc2UgaWYgKG9uTG9vcCh0bykgJiYgRS5pc1NhZmVTdGVwKHAuc2VhdCwgdG8pKSBzICs9IDEyO1xuICAgIHJldHVybiBzO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBjaG9vc2UgdGhlIG5leHQgYWN0aW9uIGZvciB0aGUgY3VycmVudCAoY29tcHV0ZXIpIHBsYXllciAtLS0tLS0tLS0tXG4gIGZ1bmN0aW9uIGRlY2lkZShnKSB7XG4gICAgaWYgKGcub3ZlcikgcmV0dXJuIG51bGw7XG4gICAgaWYgKGcucGhhc2UgPT09ICdyb2xsJyB8fCBnLnBoYXNlID09PSAncm9sbGluZycpIHJldHVybiB7IGs6ICdyb2xsJyB9O1xuICAgIGlmIChnLnBoYXNlID09PSAnZG9uZScpIHJldHVybiB7IGs6ICduZXh0JyB9O1xuICAgIGlmIChnLnBoYXNlICE9PSAnbW92ZScpIHJldHVybiBudWxsO1xuICAgIGlmIChFLnRhbGx5VG90YWwoZy50YWxseSkgPT09IDApIHJldHVybiBnLmJvbnVzID4gMCA/IHsgazogJ3JvbGwnIH0gOiB7IGs6ICduZXh0JyB9O1xuICAgIGxldCBiZXN0ID0gbnVsbCwgYmVzdFMgPSAtSW5maW5pdHksIGZhbGxiYWNrID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2FuZGlkYXRlcyhnKSkge1xuICAgICAgY29uc3QgdCA9IEUuY2xvbmUoZyk7IGNvbnN0IGV2ID0gYXBwbHkodCwgYyk7IGlmICghZXYpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgb2sgPSBFLnRhbGx5VG90YWwodC50YWxseSkgPT09IDAgfHwgdC5waGFzZSA9PT0gJ2RvbmUnIHx8IEUuZmVhc2libGUodCk7XG4gICAgICBjb25zdCBzYyA9IHNjb3JlKGcsIGMsIHQsIGV2KTtcbiAgICAgIGlmICghZmFsbGJhY2spIGZhbGxiYWNrID0gYztcbiAgICAgIGlmIChvayAmJiBzYyA+IGJlc3RTKSB7IGJlc3RTID0gc2M7IGJlc3QgPSBjOyB9XG4gICAgfVxuICAgIGlmIChiZXN0KSByZXR1cm4gYmVzdDtcbiAgICBpZiAoZy5ib251cyA+IDApIHJldHVybiB7IGs6ICdyb2xsJyB9O1xuICAgIGlmIChnLmhpc3RvcnkubGVuZ3RoKSByZXR1cm4geyBrOiAndW5kbycgfTtcbiAgICByZXR1cm4gZmFsbGJhY2s7XG4gIH1cbiAgcmV0dXJuIHsgcmFuZG9tR2FtZSwgZGVjaWRlLCBkYW5nZXIgfTtcbn0pKHR5cGVvZiBFbmdpbmUgIT09ICd1bmRlZmluZWQnID8gRW5naW5lIDogcmVxdWlyZSgnLi9lbmdpbmUuanMnKSk7XG5pZiAodHlwZW9mIG1vZHVsZSAhPT0gJ3VuZGVmaW5lZCcpIG1vZHVsZS5leHBvcnRzID0gQUk7XG4iLCAiLypcbiAqIERoYXlhbSAzRCBjb250cm9sbGVyLlxuICogVGhlIHJ1bGVzIGFyZSB0aGUgMkQgZ2FtZSdzIGVuZ2luZSAoc3JjL2RoYXlhbTJkL2VuZ2luZS5qcyksIHNvIGV2ZXJ5IHJ1bGUgcGxheXMgZXhhY3RseSBhcyBpbiAyRC5cbiAqIFRoZSBnYW1lIGZsb3cgKHRhcCBhIG51bWJlciB0aGVuIGEgcGF3biwgV2hpY2ggY29pbj8sIEpvZHUgbW92ZSwgYXV0by1tb3ZlLCBtZW51LCBzYXZlL2xvYWQsXG4gKiByZWNvcmQvcmVwbGF5LCBiYWNrLWJ1dHRvbiBleGl0LCBmaW5pc2hpbmcgcGxhY2VzKSBmb2xsb3dzIHRoZSAyRCBnYW1lJ3MgaW5kZXguc3JjLmh0bWwuXG4gKiBUaGUgM0Qgc2NlbmUgb25seSBkcmF3cyB0aGUgZW5naW5lJ3MgZ2FtZS5cbiAqL1xuaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgR2FtZVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBFLFxuICBFbmdpbmVHYW1lLFxuICBOQU1FUyxcbiAgVGhyb3csXG4gIGNsZWFuR2FtZSxcbiAgZXhwbGFpbixcbiAgZXhwbGFpbk5vbmUsXG4gIG1vdmFibGVTdGVwcyxcbiAgb3duVW5pdHNBdCxcbiAgcGFyc2VQaWVjZUlkLFxuICB0YXBUYXJnZXRzLFxuICB0b1ZpZXcsXG4gIHZhbGlkR2FtZSxcbn0gZnJvbSAnLi9ydWxlcyc7XG5pbXBvcnQgeyBkZWNpZGVBSSwgcmFuZG9tR2FtZSB9IGZyb20gJy4vYWknO1xuaW1wb3J0IHsgRGhheWFtU2NlbmUzRCB9IGZyb20gJy4vc2NlbmUzZCc7XG5pbXBvcnQgeyAkLCBhc2ssIGVzYywgZ2VtRG90LCBoZXhPZiwgaGlkZSwgcmVuZGVySHVkLCByZW5kZXJSYW5rcywgc2hvdywgc2hvd24sIHRvYXN0IH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTZXR0aW5nLCBzYXZlU2V0dGluZyB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBNb3ZlRXZlbnQsIFJvbGwgfSBmcm9tICcuL2RoYXlhbTJkL2VuZ2luZS5qcyc7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gbG9jYWwgc3RvcmFnZSAoa2V5cyBrZXB0IGFwYXJ0IGZyb20gdGhlIDJEIGdhbWUsIHdoaWNoIG1heSBzaGFyZSB0aGUgc2l0ZSkgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgS0VZID0ge1xuICBzYXZlOiAnZGhheWFtM2Rfc2F2ZScsXG4gIHNldHVwOiAnZGhheWFtM2Rfc2V0dXAnLFxuICBhdXRvOiAnZGhheWFtM2RfYXV0bycsXG4gIGZ1bGw6ICdkaGF5YW0zZF9mdWxsJyxcbiAgcmVjOiAnZGhheWFtM2RfcmVjJyxcbn07XG5mdW5jdGlvbiBsc0dldChrOiBzdHJpbmcpOiBzdHJpbmcgfCBudWxsIHtcbiAgdHJ5IHtcbiAgICByZXR1cm4gbG9jYWxTdG9yYWdlLmdldEl0ZW0oayk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBudWxsO1xuICB9XG59XG5mdW5jdGlvbiBsc1NldChrOiBzdHJpbmcsIHY6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodiA9PT0gbnVsbCkgbG9jYWxTdG9yYWdlLnJlbW92ZUl0ZW0oayk7XG4gICAgZWxzZSBsb2NhbFN0b3JhZ2Uuc2V0SXRlbShrLCB2KTtcbiAgfSBjYXRjaCB7XG4gICAgLyogc3RvcmFnZSBtYXkgYmUgYmxvY2tlZCAqL1xuICB9XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gc3RhdGUgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgY2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG5jb25zdCBhdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoKTtcbmNvbnN0IHNjZW5lM2QgPSBuZXcgRGhheWFtU2NlbmUzRChjYW52YXMpO1xuXG5pbnRlcmZhY2UgUmVjRXZlbnQge1xuICBrOiAncm9sbCcgfCAnbW92ZScgfCAnam9kdScgfCAnYWxsNicgfCAndW5kbycgfCAncmVkbycgfCAnbmV4dCc7XG4gIGE/OiBudW1iZXI7XG4gIGI/OiBudW1iZXI7XG4gIHY/OiBudW1iZXI7XG4gIGZyb20/OiBudW1iZXI7XG4gIHQ/OiBUaHJvdztcbiAgY29tYm8/OiBUaHJvd1tdO1xufVxuaW50ZXJmYWNlIFJlY29yZGluZyB7XG4gIHN0YXJ0ZWRBdDogc3RyaW5nO1xuICBzdGFydDogRW5naW5lR2FtZTtcbiAgZXZlbnRzOiBSZWNFdmVudFtdO1xufVxuXG5sZXQgZzogRW5naW5lR2FtZSB8IG51bGwgPSBudWxsO1xuY29uc3QgdWkgPSB7XG4gIGF1dG86IGxzR2V0KEtFWS5hdXRvKSAhPT0gJzAnLFxuICBzZWxUaHJvdzogbnVsbCBhcyBUaHJvdyB8IG51bGwsXG4gIHNlbEZyb206IG51bGwgYXMgbnVtYmVyIHwgbnVsbCxcbiAgc2VsSm9kdTogZmFsc2UsXG4gIHJvbGxpbmc6IGZhbHNlLFxuICBmeDogZmFsc2UsIC8vIGEgbW92ZSBpcyBiZWluZyBzaG93biAocGF3biBzbGlkaW5nLCBzb3VuZHMsIHRvYXN0cylcbiAgcmVwbGF5OiBmYWxzZSxcbiAgYWlBY3Rpbmc6IGZhbHNlLFxuICBsYXN0Um9sbDogbnVsbCBhcyB7IGE6IG51bWJlcjsgYjogbnVtYmVyOyB2OiBudW1iZXIgfSB8IG51bGwsXG4gIHJlYzogbnVsbCBhcyBSZWNvcmRpbmcgfCBudWxsLFxuICB3YXNCdXN5OiBmYWxzZSxcbn07XG50cnkge1xuICB1aS5yZWMgPSBKU09OLnBhcnNlKGxzR2V0KEtFWS5yZWMpIHx8ICdudWxsJyk7XG59IGNhdGNoIHtcbiAgdWkucmVjID0gbnVsbDtcbn1cbmxldCBwYXVzZWQgPSBmYWxzZTtcbmxldCBhaUNvb2xkb3duID0gMC42NTtcbmxldCB0dXJuTnVtYmVyID0gMTtcbmxldCBtYXRjaEtleSA9ICcnO1xubGV0IGZ4UGVuZGluZzogeyB0OiBudW1iZXI7IGZuOiAoKSA9PiB2b2lkIH0gfCBudWxsID0gbnVsbDtcblxuLyoqIERpY2Ugcm9sbGluZyBvciBhIG1vdmUgc3RpbGwgYmVpbmcgc2hvd246IHRoZSBwbGF5ZXIgaGFzIHRvIHdhaXQuICovXG5jb25zdCBidXN5SGFyZCA9ICgpOiBib29sZWFuID0+IHVpLnJvbGxpbmcgfHwgdWkuZnggfHwgc2NlbmUzZC5pc0RpY2VBbmltYXRpbmcoKTtcbi8qKiBBbHNvIHdhaXRzIGZvciBwYXducyB0byBmaW5pc2ggc2xpZGluZyAodXNlZCB0byBwYWNlIHRoZSBjb21wdXRlciBhbmQgcmVwbGF5cykuICovXG5jb25zdCBidXN5ID0gKCk6IGJvb2xlYW4gPT4gYnVzeUhhcmQoKSB8fCBzY2VuZTNkLmlzUGF3bkFuaW1hdGluZygpO1xuY29uc3QgYXV0b1R1cm4gPSAoKTogYm9vbGVhbiA9PiAhIShnICYmICFnLm92ZXIgJiYgRS5jdXIoZykuYXV0byAmJiAhdWkucmVwbGF5KTtcbmNvbnN0IE9WRVJMQVlTID0gW1xuICAncGljay1vdmVybGF5JywgJ3Bhd24tb3ZlcmxheScsICd0aXRsZS1vdmVybGF5JywgJ21lbnUtb3ZlcmxheScsICdydWxlcy1vdmVybGF5JywgJ2hpc3Qtb3ZlcmxheScsXG4gICdqb2R1LW92ZXJsYXknLCAnYXNrLW92ZXJsYXknLCAnZXhpdC1vdmVybGF5JywgJ2J5ZS1vdmVybGF5JywgJ3ZpY3Rvcnktb3ZlcmxheScsXG5dO1xuY29uc3Qgb3ZlcmxheU9wZW4gPSAoKTogYm9vbGVhbiA9PiBPVkVSTEFZUy5zb21lKHNob3duKTtcbmNvbnN0IHNjcmVlbiA9ICgpOiBHYW1lU3RhdGVbJ3NjcmVlbiddID0+IChzaG93bigndGl0bGUtb3ZlcmxheScpIHx8ICFnID8gJ3RpdGxlJyA6IGcub3ZlciA/ICdnYW1lb3ZlcicgOiAncGxheWluZycpO1xuXG5mdW5jdGlvbiBzYXZlKCk6IHZvaWQge1xuICBpZiAoZykgbHNTZXQoS0VZLnNhdmUsIEpTT04uc3RyaW5naWZ5KGcpKTtcbn1cblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBkcmF3aW5nIC0tLS0tLS0tLS0tLS0tLS1cbmZ1bmN0aW9uIHJlZnJlc2goaW5zdGFudCA9IGZhbHNlKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBiID0gYnVzeUhhcmQoKTtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBodW1hbiA9ICFwLmF1dG8gJiYgIXVpLnJlcGxheSAmJiAhZy5vdmVyO1xuICBjb25zdCBjYW5Sb2xsTm93ID0gKEUuY2FuUm9sbChnKSB8fCBnLnBoYXNlID09PSAncm9sbGluZycpICYmICFiICYmIGh1bWFuO1xuICBjb25zdCB2aWV3ID0gdG9WaWV3KGcsIHNjcmVlbigpLCBjYW5Sb2xsTm93KTtcbiAgY29uc3Qga2V5ID0gZy5wbGF5ZXJzLm1hcCgocSkgPT4gYCR7cS5zZWF0fSR7cS5jb2xvcn1gKS5qb2luKCcsJyk7XG4gIGlmIChrZXkgIT09IG1hdGNoS2V5KSB7XG4gICAgbWF0Y2hLZXkgPSBrZXk7XG4gICAgc2NlbmUzZC5zeW5jTmV3TWF0Y2godmlldyk7XG4gICAgaW5zdGFudCA9IHRydWU7XG4gIH1cbiAgY29uc3QgdGFyZ2V0cyA9IGh1bWFuICYmICFiICYmIGcucGhhc2UgPT09ICdtb3ZlJyA/IHRhcFRhcmdldHMoZywgdWkpIDogW107XG4gIHNjZW5lM2Quc3luY0JvYXJkU3RhdGUodmlldywgdGFyZ2V0cywgaW5zdGFudCk7XG4gIHJlbmRlckh1ZChnLCB1aSwgeyBidXN5OiBiLCByZXBsYXk6IHVpLnJlcGxheSwgcmVjb3JkaW5nOiAhIXVpLnJlYywgbGFzdFJvbGw6IHVpLmxhc3RSb2xsIH0sIG9uVGhyb3cpO1xuICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gcm9sbGluZyAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiByb2xsRGljZShyOiBSb2xsLCBkb25lOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXkoJ2RpY2Vfcm9sbCcsIDAuNzgpO1xuICBzY2VuZTNkLmFuaW1hdGVEaWNlUm9sbChcbiAgICB7IGRpZUE6IHIuYSBhcyAwIHwgMSB8IDIgfCAzLCBkaWVCOiByLmIgYXMgMCB8IDEgfCAyIHwgMywgdmFsdWU6IHIudiwgZXh0cmFUaHJvdzogWzEsIDUsIDYsIDEyXS5pbmNsdWRlcyhyLnYpIH0sXG4gICAgZG9uZVxuICApO1xufVxuXG5mdW5jdGlvbiBkb1JvbGwoKTogdm9pZCB7XG4gIGlmICghZyB8fCB1aS5yb2xsaW5nIHx8IGJ1c3lIYXJkKCkpIHJldHVybjtcbiAgaWYgKCEoRS5jYW5Sb2xsKGcpIHx8IGcucGhhc2UgPT09ICdyb2xsaW5nJykpIHJldHVybjtcbiAgdWkucm9sbGluZyA9IHRydWU7XG4gIHVpLnNlbFRocm93ID0gbnVsbDtcbiAgdWkuc2VsRnJvbSA9IG51bGw7XG4gIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgcmVmcmVzaCgpO1xuICBjb25zdCByID0gRS5yb2xsVmFsdWUoKTtcbiAgY29uc3QgZ0F0ID0gZztcbiAgcm9sbERpY2UociwgKCkgPT4ge1xuICAgIGlmIChnICE9PSBnQXQpIHJldHVybjsgLy8gYSBkaWZmZXJlbnQgZ2FtZSB3YXMgc3RhcnRlZCBvciBsb2FkZWQgbWVhbndoaWxlXG4gICAgYWZ0ZXJSb2xsKHIpO1xuICAgIHJlY0V2KHsgazogJ3JvbGwnLCBhOiByLmEsIGI6IHIuYiwgdjogci52IH0pO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gYWZ0ZXJSb2xsKHI6IFJvbGwpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IHAwID0gRS5jdXIoZykubmFtZTtcbiAgY29uc3QgZXYgPSBFLmFwcGx5Um9sbChnLCByKTtcbiAgdWkucm9sbGluZyA9IGZhbHNlO1xuICB1aS5sYXN0Um9sbCA9IHI7XG4gIGFpQ29vbGRvd24gPSAwLjU1O1xuICBpZiAoZXYuaW5jbHVkZXMoJ29wZW5lZCcpKSB0b2FzdChgXHUwQkE0XHUwQkJFXHUwQkFGXHUwQkFFXHUwQkNEISAke3AwfSBpcyBvcGVuIFx1MjAxNCBhbGwgdGhyb3dzIGluIHRoaXMgcm91bmQgY291bnRgKTtcbiAgaWYgKGV2LmluY2x1ZGVzKCdzdHJpa2VSZXZlcnRlZCcpKSB0b2FzdChnLm1zZywgNTAwMCk7XG4gIGVsc2UgaWYgKGV2LmluY2x1ZGVzKCdjYW5jZWxsZWQnKSkgdG9hc3QoZy5tc2csIDQyMDApO1xuICBlbHNlIGlmIChldi5pbmNsdWRlcygnd2FzdGVkJykpIHRvYXN0KGcubXNnLCAzMDAwKTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5cbmZ1bmN0aW9uIGh1bWFuUm9sbCgpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghZyB8fCBzaG93bigndGl0bGUtb3ZlcmxheScpKSByZXR1cm47XG4gIGlmIChhdXRvVHVybigpKSB7XG4gICAgdG9hc3QoJ0NvbXB1dGVyIGlzIHBsYXlpbmcgXHUyMDE0IHdhaXQgZm9yIHlvdXIgdHVybicsIDE1MDAsIHRydWUpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodWkucmVwbGF5KSByZXR1cm47XG4gIGRvUm9sbCgpO1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIG1vdmluZyAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBhZnRlck1vdmUoZXY6IE1vdmVFdmVudCk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3Qgc2VhdCA9IGV2LnNlYXQgYXMgMCB8IDEgfCAyIHwgMztcbiAgdWkuZnggPSB0cnVlO1xuICBhdWRpby5wbGF5KCdwYXduX21vdmUnLCAwLjcyKTtcbiAgcmVmcmVzaCgpO1xuICAvLyB0aGUgc291bmRzLCBzcGFya3MgYW5kIG1lc3NhZ2VzIGZvbGxvdyBvbmNlIHRoZSBwYXduIGhhcyBsYW5kZWQgKHRpbWVkIG9uIHRoZSBnYW1lIGNsb2NrKVxuICBmeFBlbmRpbmcgPSB7IHQ6IDAuMzgsIGZuOiAoKSA9PiB7XG4gICAgdWkuZnggPSBmYWxzZTtcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBjb25zdCB0byA9IGV2LnRvID8/IDA7XG4gICAgaWYgKGV2LnN0cnVjayAmJiBldi5zdHJ1Y2subGVuZ3RoKSB7XG4gICAgICBjb25zdCBuID0gZXYuc3RydWNrLmxlbmd0aDtcbiAgICAgIGNvbnN0IHBsID0gZXYuc3RyaWtlUGxheWVycyB8fCAxO1xuICAgICAgYXVkaW8ucGxheSgndmV0dHVkaGFsJywgMC44NSk7XG4gICAgICBzY2VuZTNkLnNwYXduQnVyc3RBdChzZWF0LCB0bywgMHhmZjQyNDIsIDI0KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzUpO1xuICAgICAgdG9hc3QoYFx1MEJCNVx1MEJDNlx1MEI5Rlx1MEJDRFx1MEI5Rlx1MEJDMSEgJHtufSBjb2luJHtuID4gMSA/ICdzJyA6ICcnfSBzZW50IGJhY2sgdG8gJHtuID4gMSA/ICd0aGVpcicgOiAnaXRzJ30gVmVlZHUgXHUyMDE0ICR7cGx9IGV4dHJhIHRocm93JHtwbCA+IDEgPyAncycgOiAnJ31gKTtcbiAgICB9XG4gICAgaWYgKGV2LmZpbmlzaGVkKSB7XG4gICAgICBhdWRpby5wbGF5KCdwYXpodXRoYWwnLCAwLjg1KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIEUuRE9ORSwgMHhmZmUwNjYsIDI4KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgICAgdG9hc3QoZXYuam9kdSA/ICdcdTBCQUFcdTBCQjRcdTBCQzFcdTBCQTRcdTBCQ0RcdTBCQTRcdTBCQkVcdTBCOUFcdTBCQ0RcdTBCOUFcdTBCQzEhIFBhemh1dGhhbCBcdTIwMTQgdGhlIEpvZHUgaXMgZG9uZScgOiAnXHUwQkFBXHUwQkI0XHUwQkMxXHUwQkE0XHUwQkNEXHUwQkE0XHUwQkJFXHUwQjlBXHUwQkNEXHUwQjlBXHUwQkMxISBQYXpodXRoYWwgXHUyMDE0IGEgY29pbiBpcyBkb25lJyk7XG4gICAgfSBlbHNlIGlmIChldi5mb3JtZWQpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2pvZHVfbWVyZ2UnLCAwLjc4KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIHRvLCAweGZmZDc2NiwgMTgpO1xuICAgICAgdG9hc3QoJ0pvZHUgZm9ybWVkIScpO1xuICAgIH0gZWxzZSBpZiAoZXYuam9kdSkge1xuICAgICAgYXVkaW8ucGxheSgnam9kdV9tZXJnZScsIDAuNSk7XG4gICAgfVxuICAgIGlmIChldi53b24pIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3ZpY3RvcnknLCAwLjkpO1xuICAgICAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgRS5ET05FLCAweGZmZGM2NiwgNDApO1xuICAgICAgaWYgKGcub3Zlcikgd2luZG93LnNldFRpbWVvdXQoc2hvd1dpbiwgOTAwKTtcbiAgICB9XG4gICAgYWlDb29sZG93biA9IDAuNTU7XG4gICAgcmVmcmVzaCgpO1xuICB9IH07XG59XG5cbmZ1bmN0aW9uIGNsZWFyU2VsKCk6IHZvaWQge1xuICB1aS5zZWxUaHJvdyA9IG51bGw7XG4gIHVpLnNlbEZyb20gPSBudWxsO1xuICB1aS5zZWxKb2R1ID0gZmFsc2U7XG59XG5cbmZ1bmN0aW9uIHRyeU1vdmUoZnJvbTogbnVtYmVyLCB0OiBUaHJvdyk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBpZiAoIUUubGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuc29tZSgobSkgPT4gbS5mcm9tID09PSBmcm9tKSkge1xuICAgIHRvYXN0KGV4cGxhaW4oZywgcCwgZnJvbSwgdCkpO1xuICAgIHJldHVybjtcbiAgfVxuICBjb25zdCBldiA9IEUuZG9Nb3ZlKGcsIGZyb20sIHQpO1xuICBjbGVhclNlbCgpO1xuICBpZiAoIWV2KSByZXR1cm47XG4gIHJlY0V2KHsgazogJ21vdmUnLCBmcm9tLCB0IH0pO1xuICBzYXZlKCk7XG4gIGFmdGVyTW92ZShldik7XG59XG5cbmZ1bmN0aW9uIGRvSm9kdU1vdmUoZnJvbTogbnVtYmVyLCBjb21ibzogVGhyb3dbXSk6IGJvb2xlYW4ge1xuICBpZiAoIWcpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgZXYgPSBFLmRvSm9kdShnLCBmcm9tLCBjb21ibyk7XG4gIGNsZWFyU2VsKCk7XG4gIGlmICghZXYpIHtcbiAgICByZWZyZXNoKCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIHJlY0V2KHsgazogJ2pvZHUnLCBmcm9tLCBjb21ibyB9KTtcbiAgc2F2ZSgpO1xuICBhZnRlck1vdmUoZXYpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gb25UaHJvdyh0OiBUaHJvdyk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFnIHx8IGcucGhhc2UgIT09ICdtb3ZlJyB8fCBidXN5SGFyZCgpIHx8IGF1dG9UdXJuKCkgfHwgdWkucmVwbGF5KSByZXR1cm47XG4gIGlmICghZy50YWxseVt0XSkgcmV0dXJuO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNCk7XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsKSB7XG4gICAgdHJ5TW92ZSh1aS5zZWxGcm9tLCB0KTtcbiAgICByZXR1cm47XG4gIH1cbiAgdWkuc2VsVGhyb3cgPSB1aS5zZWxUaHJvdyA9PT0gdCA/IG51bGwgOiB0O1xuICBpZiAodWkuc2VsVGhyb3cgJiYgbW92YWJsZVN0ZXBzKGcsIHVpLnNlbFRocm93KS5zaXplID09PSAwKSB0b2FzdChleHBsYWluTm9uZShnLCB0KSk7XG4gIGVsc2UgaWYgKHVpLnNlbFRocm93ICYmIHVpLmF1dG8gJiYgYXV0b01vdmUodCkpIHJldHVybjtcbiAgcmVmcmVzaCgpO1xufVxuXG4vLyBvbmx5IG9uZSBjb2luIChvciBvbmUgam9kdSBtb3ZlKSBjYW4gdXNlIHRoaXMgdGhyb3cgLT4gbW92ZSBpdCBzdHJhaWdodCBhd2F5XG5mdW5jdGlvbiBhdXRvTW92ZSh0OiBUaHJvdyk6IGJvb2xlYW4ge1xuICBpZiAoIWcpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBzaW5nbGVzID0gRS5sZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKTtcbiAgY29uc3Qgam9kdXMgPSBFLmxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuKS5maWx0ZXIoKG0pID0+IG0uY29tYm8uaW5jbHVkZXModCkpO1xuICBjb25zdCBhbGw2ID0gKHQgPT09IDEgfHwgdCA9PT0gNSkgJiYgRS5jYW5BbGw2KHAsIGcudGFsbHkpID8gMSA6IDA7XG4gIGlmIChzaW5nbGVzLmxlbmd0aCArIGpvZHVzLmxlbmd0aCArIGFsbDYgIT09IDEpIHJldHVybiBmYWxzZTtcbiAgY29uc3Qgbm90ZSA9IGBNb3ZlZCBhdXRvbWF0aWNhbGx5IFx1MjAxNCBvbmx5IG9uZSAke2pvZHVzLmxlbmd0aCA/ICdqb2R1IG1vdmUnIDogJ2NvaW4nfSBjb3VsZCB1c2UgdGhpcyAke3R9LiBUYXAgVW5kbyB0byBjaGFuZ2UgaXQuYDtcbiAgaWYgKHNpbmdsZXMubGVuZ3RoKSB0cnlNb3ZlKHNpbmdsZXNbMF0uZnJvbSwgdCk7XG4gIGVsc2UgaWYgKGpvZHVzLmxlbmd0aCkge1xuICAgIGlmICghZG9Kb2R1TW92ZShqb2R1c1swXS5mcm9tLCBqb2R1c1swXS5jb21ibykpIHJldHVybiBmYWxzZTtcbiAgfSBlbHNlIHJldHVybiBmYWxzZTtcbiAgZy5tc2cgPSBub3RlO1xuICB0b2FzdChub3RlLCAzMjAwKTtcbiAgcmVmcmVzaCgpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gb25QaWVjZVRhcHBlZChwaWVjZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghZyB8fCBnLm92ZXIgfHwgYnVzeUhhcmQoKSB8fCB1aS5yZXBsYXkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGNvbnN0IHsgcGksIGNpIH0gPSBwYXJzZVBpZWNlSWQocGllY2VJZCk7XG4gIGlmIChwaSAhPT0gZy50dXJuKSByZXR1cm47XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgY29uc3Qgc3RlcCA9IHAuY29pbnNbY2ldO1xuICBpZiAoc3RlcCA9PT0gdW5kZWZpbmVkIHx8IHN0ZXAgPT09IEUuRE9ORSkgcmV0dXJuO1xuICBjb25zdCBqb2R1ID0gcC5wYWlyW2NpXSA+PSAwO1xuICBjb25zdCBtaW5lID0gb3duVW5pdHNBdChnLCBzdGVwKTtcbiAgaWYgKG1pbmUuc2luZ2xlcyArIG1pbmUuam9kdXMgPj0gMikge1xuICAgIG9wZW5QaWNrKHN0ZXAsIG1pbmUpO1xuICAgIHJldHVybjtcbiAgfVxuICBvbkNvaW4oc3RlcCwgam9kdSk7XG59XG5cbmZ1bmN0aW9uIG9wZW5QaWNrKHN0ZXA6IG51bWJlciwgbWluZTogeyBzaW5nbGVzOiBudW1iZXI7IGpvZHVzOiBudW1iZXIgfSk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBvbmUgPSBnZW1Eb3QocC5jb2xvciwgJ3dpZHRoOjIycHg7aGVpZ2h0OjIycHgnKTtcbiAgY29uc3QgdHdvID0gYDxzcGFuIGNsYXNzPVwiam9kdS1wYWlyXCI+JHtvbmV9JHtvbmV9PC9zcGFuPmA7XG4gIGNvbnN0IGJveCA9ICQoJ3BpY2stbGlzdCcpO1xuICBib3guaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IGFkZCA9IChodG1sOiBzdHJpbmcsIGxhYmVsOiBzdHJpbmcsIGZuOiAoKSA9PiB2b2lkKSA9PiB7XG4gICAgY29uc3QgZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGQuY2xhc3NOYW1lID0gJ3BpY2stcm93JztcbiAgICBkLmlubmVySFRNTCA9IGA8c3Bhbj4ke2h0bWx9PC9zcGFuPjxiPiR7bGFiZWx9PC9iPmA7XG4gICAgZC5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgaGlkZSgncGljay1vdmVybGF5Jyk7XG4gICAgICBmbigpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGQpO1xuICB9O1xuICBpZiAobWluZS5qb2R1cykgYWRkKHR3bywgbWluZS5qb2R1cyA+IDEgPyBgSm9kdSAoXHUwMEQ3JHttaW5lLmpvZHVzfSlgIDogJ0pvZHUnLCAoKSA9PiBvbkNvaW4oc3RlcCwgdHJ1ZSkpO1xuICBpZiAobWluZS5zaW5nbGVzKSBhZGQob25lLCBtaW5lLnNpbmdsZXMgPiAxID8gYFNpbmdsZSBjb2luIChcdTAwRDcke21pbmUuc2luZ2xlc30pYCA6ICdTaW5nbGUgY29pbicsICgpID0+IG9uQ29pbihzdGVwLCBmYWxzZSkpO1xuICBpZiAobWluZS5zaW5nbGVzID49IDIgJiYgRS5qb2R1U291cmNlcyhwKS5nZXQoc3RlcCkgPT09ICdmb3JtJykgYWRkKHR3bywgJ0pvaW4gdHdvIGFzIGEgSm9kdScsICgpID0+IG9wZW5Kb2R1KHN0ZXAsIHVpLnNlbFRocm93KSk7XG4gIHNob3coJ3BpY2stb3ZlcmxheScpO1xufVxuXG5mdW5jdGlvbiBvbkNvaW4oc3RlcDogbnVtYmVyLCBqb2R1OiBib29sZWFuKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBpZiAoZy5waGFzZSAhPT0gJ21vdmUnKSB7XG4gICAgaWYgKGcucGhhc2UgPT09ICdyb2xsJyB8fCBnLnBoYXNlID09PSAncm9sbGluZycpIHRvYXN0KCdSb2xsIGZpcnN0Jyk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChqb2R1KSB7XG4gICAgb3BlbkpvZHUoc3RlcCwgdWkuc2VsVGhyb3cpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodWkuc2VsVGhyb3cpIHtcbiAgICBjb25zdCBwID0gRS5jdXIoZyk7XG4gICAgaWYgKFxuICAgICAgIUUubGVnYWxNb3Zlc0ZvcihwLCB1aS5zZWxUaHJvdywgZy5mb3JiaWRkZW4pLnNvbWUoKG0pID0+IG0uZnJvbSA9PT0gc3RlcCkgJiZcbiAgICAgIEUuam9kdVNvdXJjZXMocCkuZ2V0KHN0ZXApID09PSAnZm9ybScgJiZcbiAgICAgIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4sIHN0ZXApLnNvbWUoKG0pID0+IG0uY29tYm8uaW5jbHVkZXModWkuc2VsVGhyb3cgYXMgVGhyb3cpKVxuICAgICkge1xuICAgICAgb3BlbkpvZHUoc3RlcCwgdWkuc2VsVGhyb3cpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnlNb3ZlKHN0ZXAsIHVpLnNlbFRocm93KTtcbiAgICByZXR1cm47XG4gIH1cbiAgdWkuc2VsRnJvbSA9IHVpLnNlbEZyb20gPT09IHN0ZXAgPyBudWxsIDogc3RlcDtcbiAgdWkuc2VsSm9kdSA9IGZhbHNlO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuMzUpO1xuICByZWZyZXNoKCk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gam9kdSBjYXJkIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IEogPSB7XG4gIGZyb206IDAsXG4gIHBpY2tlZDogW10gYXMgbnVtYmVyW10sXG4gIHRocm93czogW10gYXMgVGhyb3dbXSxcbiAgbGVnYWw6IG5ldyBNYXA8c3RyaW5nLCB7IGNvbWJvOiBUaHJvd1tdIH0+KCksXG59O1xuZnVuY3Rpb24gb3BlbkpvZHUoZnJvbTogbnVtYmVyLCBwcmVUaHJvdzogVGhyb3cgfCBudWxsKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IG1vdmVzID0gRS5sZWdhbEpvZHVNb3ZlcyhwLCBnLnRhbGx5LCBnLmZvcmJpZGRlbiwgZnJvbSk7XG4gIGlmICghbW92ZXMubGVuZ3RoKSB7XG4gICAgdG9hc3QoXG4gICAgICBFLmpvZHVTb3VyY2VzKHApLmhhcyhmcm9tKVxuICAgICAgICA/ICdObyBldmVuIGNvbWJpbmF0aW9uIG9mIHlvdXIgdGhyb3dzIGNhbiBtb3ZlIHRoaXMgam9kdSdcbiAgICAgICAgOiAnQSBqb2R1IGZvcm1zIG9ubHkgZnJvbSB0d28gY29pbnMgb24gdGhlIHNhbWUgc3F1YXJlIG9mIHlvdXIgaG9tZSBjb2x1bW4nXG4gICAgKTtcbiAgICByZXR1cm47XG4gIH1cbiAgSi5mcm9tID0gZnJvbTtcbiAgSi5waWNrZWQgPSBbXTtcbiAgY29uc3QgdGhyb3dzOiBUaHJvd1tdID0gW107XG4gIEUuVEhST1dTLmZvckVhY2goKHYpID0+IHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGchLnRhbGx5W3ZdOyBpKyspIHRocm93cy5wdXNoKHYpO1xuICB9KTtcbiAgaWYgKHByZVRocm93ICYmIHRocm93cy5pbmNsdWRlcyhwcmVUaHJvdykpIEoucGlja2VkLnB1c2godGhyb3dzLmluZGV4T2YocHJlVGhyb3cpKTtcbiAgSi50aHJvd3MgPSB0aHJvd3M7XG4gIEoubGVnYWwgPSBuZXcgTWFwKG1vdmVzLm1hcCgobSkgPT4gW0UuY29tYm9LZXkobS5jb21ibyksIG1dKSk7XG4gICQoJ2pvZHUtaW5mbycpLnRleHRDb250ZW50ID1cbiAgICBFLmpvZHVTb3VyY2VzKHApLmdldChmcm9tKSA9PT0gJ2Zvcm0nXG4gICAgICA/ICdUaGVzZSB0d28gY29pbnMgd2lsbCBqb2luIGFuZCBtb3ZlIHRvZ2V0aGVyIGZyb20gbm93IG9uLidcbiAgICAgIDogJ0JvdGggY29pbnMgbW92ZSB0b2dldGhlci4gVXNlIGFueSB0aHJvd3Mgd2hvc2UgdG90YWwgaXMgZXZlbiBcdTIwMTQgdGhlIGpvZHUgbW92ZXMgaGFsZi4nO1xuICBjb25zdCBxID0gJCgnam9kdS1xdWljaycpO1xuICBxLmlubmVySFRNTCA9ICcnO1xuICBtb3Zlc1xuICAgIC5maWx0ZXIoKG0pID0+IG0uY29tYm8ubGVuZ3RoIDw9IDIgJiYgKCFwcmVUaHJvdyB8fCBtLmNvbWJvLmluY2x1ZGVzKHByZVRocm93KSkpXG4gICAgLnNvcnQoKGEsIGIpID0+IGEudG8gLSBiLnRvIHx8IGEuY29tYm8ubGVuZ3RoIC0gYi5jb21iby5sZW5ndGgpXG4gICAgLnNsaWNlKDAsIDEwKVxuICAgIC5mb3JFYWNoKChtKSA9PiB7XG4gICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBiLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNvbnN0IG4gPSBtLnRvIC0gZnJvbTtcbiAgICAgIGIudGV4dENvbnRlbnQgPSBgJHttLmNvbWJvLmpvaW4oJyArICcpfSBcdTIxOTIgJHtufSBzdGVwJHtuID4gMSA/ICdzJyA6ICcnfWA7XG4gICAgICBiLm9uY2xpY2sgPSAoKSA9PiBnb0pvZHUobS5jb21ibyk7XG4gICAgICBxLmFwcGVuZENoaWxkKGIpO1xuICAgIH0pO1xuICBpZiAoIXEuY2hpbGRyZW4ubGVuZ3RoKSBxLmlubmVySFRNTCA9ICc8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4XCI+Tm8gb25lLSBvciB0d28tdGhyb3cgbW92ZXMgXHUyMDE0IGNvbWJpbmUgYmVsb3cuPC9zcGFuPic7XG4gIGRyYXdKVGhyb3dzKCk7XG4gIHNob3coJ2pvZHUtb3ZlcmxheScpO1xufVxuZnVuY3Rpb24gZHJhd0pUaHJvd3MoKTogdm9pZCB7XG4gIGNvbnN0IGJveCA9ICQoJ2pvZHUtdGhyb3dzJyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgSi50aHJvd3MuZm9yRWFjaCgodiwgaSkgPT4ge1xuICAgIGNvbnN0IGIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBiLnR5cGUgPSAnYnV0dG9uJztcbiAgICBiLnRleHRDb250ZW50ID0gU3RyaW5nKHYpO1xuICAgIGIuY2xhc3NOYW1lID0gSi5waWNrZWQuaW5jbHVkZXMoaSkgPyAnb24nIDogJyc7XG4gICAgYi5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgY29uc3QgayA9IEoucGlja2VkLmluZGV4T2YoaSk7XG4gICAgICBpZiAoayA+PSAwKSBKLnBpY2tlZC5zcGxpY2UoaywgMSk7XG4gICAgICBlbHNlIEoucGlja2VkLnB1c2goaSk7XG4gICAgICBkcmF3SlRocm93cygpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGIpO1xuICB9KTtcbiAgY29uc3QgY29tYm8gPSBKLnBpY2tlZC5tYXAoKGkpID0+IEoudGhyb3dzW2ldKTtcbiAgY29uc3Qgc3VtID0gY29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gIGNvbnN0IG0gPSBKLmxlZ2FsLmdldChFLmNvbWJvS2V5KGNvbWJvKSk7XG4gICQoJ2pvZHUtc3VtJykudGV4dENvbnRlbnQgPSAhY29tYm8ubGVuZ3RoXG4gICAgPyAnVGFwIHRocm93cyB0byBjb21iaW5lJ1xuICAgIDogYCR7Y29tYm8uam9pbignICsgJyl9ID0gJHtzdW19YCArIChzdW0gJSAyID8gJyBcdTIwMTQgdG90YWwgbXVzdCBiZSBldmVuJyA6IG0gPyBgIFx1MjE5MiBqb2R1IG1vdmVzICR7c3VtIC8gMn1gIDogJyBcdTIxOTIgbm90IGFsbG93ZWQgZnJvbSBoZXJlJyk7XG4gICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdqb2R1LWdvJykuZGlzYWJsZWQgPSAhbTtcbn1cbmZ1bmN0aW9uIGdvSm9kdShjb21ibzogVGhyb3dbXSk6IHZvaWQge1xuICBoaWRlKCdqb2R1LW92ZXJsYXknKTtcbiAgZG9Kb2R1TW92ZShKLmZyb20sIGNvbWJvKTtcbn1cbiQoJ2pvZHUtZ28nKS5vbmNsaWNrID0gKCkgPT4gZ29Kb2R1KEoucGlja2VkLm1hcCgoaSkgPT4gSi50aHJvd3NbaV0pKTtcbiQoJ2pvZHUtY2FuY2VsJykub25jbGljayA9ICgpID0+IGhpZGUoJ2pvZHUtb3ZlcmxheScpO1xuJCgncGljay1jYW5jZWwnKS5vbmNsaWNrID0gKCkgPT4gaGlkZSgncGljay1vdmVybGF5Jyk7XG4kKCdidG4tam9kdScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsKSBvcGVuSm9kdSh1aS5zZWxGcm9tLCBudWxsKTtcbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gdW5kbyAvIHJlZG8gLyBuZXh0IC8gYWxsIHNpeCAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBkb1VuZG8oKTogdm9pZCB7XG4gIGlmICghZyB8fCAhRS51bmRvKGcpKSByZXR1cm47XG4gIHJlY0V2KHsgazogJ3VuZG8nIH0pO1xuICBjbGVhclNlbCgpO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xufVxuZnVuY3Rpb24gZG9SZWRvKCk6IHZvaWQge1xuICBpZiAoIWcgfHwgIUUucmVkbyhnKSkgcmV0dXJuO1xuICByZWNFdih7IGs6ICdyZWRvJyB9KTtcbiAgY2xlYXJTZWwoKTtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjUpO1xuICBzYXZlKCk7XG4gIHJlZnJlc2goKTtcbn1cbmZ1bmN0aW9uIGRvTmV4dCgpOiB2b2lkIHtcbiAgaWYgKCFnIHx8ICFFLm5leHQoZykpIHJldHVybjtcbiAgcmVjRXYoeyBrOiAnbmV4dCcgfSk7XG4gIGNsZWFyU2VsKCk7XG4gIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgdHVybk51bWJlcisrO1xuICBhaUNvb2xkb3duID0gMC41NTtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjU1KTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5mdW5jdGlvbiBkb0FsbDYoKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBzZWF0ID0gRS5jdXIoZykuc2VhdDtcbiAgY29uc3QgZXYgPSBFLmRvQWxsNihnKTtcbiAgaWYgKCFldikgcmV0dXJuO1xuICByZWNFdih7IGs6ICdhbGw2JyB9KTtcbiAgY2xlYXJTZWwoKTtcbiAgYXVkaW8ucGxheSgncGF6aHV0aGFsJywgMC44KTtcbiAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgMCwgMHhmZmUwNjYsIDI4KTtcbiAgdG9hc3QoJ0FsbCA2IGNvaW5zIGFyZSBvdXQhJyk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xufVxuY29uc3QgaHVtYW5Pbmx5ID0gKGZuOiAoKSA9PiB2b2lkKSA9PiAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBpZiAoIWcgfHwgdWkucmVwbGF5IHx8IGJ1c3lIYXJkKCkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGZuKCk7XG59O1xuJCgnYnRuLXVuZG8nKS5vbmNsaWNrID0gaHVtYW5Pbmx5KGRvVW5kbyk7XG4kKCdidG4tcmVkbycpLm9uY2xpY2sgPSBodW1hbk9ubHkoZG9SZWRvKTtcbiQoJ2J0bi1uZXh0Jykub25jbGljayA9IGh1bWFuT25seShkb05leHQpO1xuJCgnYnRuLWFsbDYnKS5vbmNsaWNrID0gaHVtYW5Pbmx5KGRvQWxsNik7XG4kKCdyb2xsLXRyYXknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgaWYgKCEkKCdyb2xsLXRyYXknKS5jbGFzc0xpc3QuY29udGFpbnMoJ2Rpc2FibGVkJykpIGh1bWFuUm9sbCgpO1xuICBlbHNlIGlmIChhdXRvVHVybigpKSB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG59KTtcbiQoJ3JvbGwtdHJheScpLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmICEkKCdyb2xsLXRyYXknKS5jbGFzc0xpc3QuY29udGFpbnMoJ2Rpc2FibGVkJykpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgaHVtYW5Sb2xsKCk7XG4gIH1cbn0pO1xuXG5zY2VuZTNkLm9uUGllY2VDbGlja2VkID0gKGlkKSA9PiBvblBpZWNlVGFwcGVkKGlkKTtcbnNjZW5lM2Qub25EaWNlVHJheUNsaWNrZWQgPSAoKSA9PiBodW1hblJvbGwoKTtcbnNjZW5lM2Qub25FbXB0eUNsaWNrZWQgPSAoKSA9PiB7XG4gIGlmICghZyB8fCB1aS5yZXBsYXkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsIHx8IHVpLnNlbFRocm93KSB7XG4gICAgY2xlYXJTZWwoKTtcbiAgICByZWZyZXNoKCk7XG4gIH1cbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gY29tcHV0ZXIgcGxheWVycyAodGhlIDJEIGdhbWUncyBBSSkgLS0tLS0tLS0tLS0tLS0tLVxuZnVuY3Rpb24gc3RlcEFJKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgaWYgKCFnIHx8ICFhdXRvVHVybigpIHx8IGJ1c3koKSB8fCBvdmVybGF5T3BlbigpKSByZXR1cm47XG4gIGFpQ29vbGRvd24gLT0gZHQ7XG4gIGlmIChhaUNvb2xkb3duID4gMCkgcmV0dXJuO1xuICBhaUNvb2xkb3duID0gMC42NTtcbiAgY29uc3QgYSA9IGRlY2lkZUFJKGcpO1xuICBpZiAoIWEpIHJldHVybjtcbiAgdWkuYWlBY3RpbmcgPSB0cnVlO1xuICB0cnkge1xuICAgIGlmIChhLmsgPT09ICdyb2xsJykgZG9Sb2xsKCk7XG4gICAgZWxzZSBpZiAoYS5rID09PSAnbmV4dCcpIGRvTmV4dCgpO1xuICAgIGVsc2UgaWYgKGEuayA9PT0gJ3VuZG8nKSBkb1VuZG8oKTtcbiAgICBlbHNlIGlmIChhLmsgPT09ICdhbGw2JykgZG9BbGw2KCk7XG4gICAgZWxzZSBpZiAoYS5rID09PSAnbW92ZScpIHtcbiAgICAgIHVpLnNlbFRocm93ID0gYS50O1xuICAgICAgdHJ5TW92ZShhLmZyb20sIGEudCk7XG4gICAgfSBlbHNlIGlmIChhLmsgPT09ICdqb2R1Jykge1xuICAgICAgaWYgKGRvSm9kdU1vdmUoYS5mcm9tLCBhLmNvbWJvKSkgdG9hc3QoYEpvZHU6ICR7YS5jb21iby5qb2luKCcgKyAnKX1gLCAxMjAwLCB0cnVlKTtcbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgdWkuYWlBY3RpbmcgPSBmYWxzZTtcbiAgfVxufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGZpbmlzaGluZyBwbGFjZXMgLS0tLS0tLS0tLS0tLS0tLVxuZnVuY3Rpb24gc2hvd1dpbigpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIHJlbmRlclJhbmtzKGcpO1xuICBzaG93KCd2aWN0b3J5LW92ZXJsYXknKTtcbn1cbiQoJ2J0bi1yZW1hdGNoJykub25jbGljayA9ICgpID0+IHtcbiAgaGlkZSgndmljdG9yeS1vdmVybGF5Jyk7XG4gIHNlYXRzU3QgPSBsb2FkU2VhdHMoKTtcbiAgc3RhcnRHYW1lKGZhbHNlKTtcbn07XG4kKCdidG4tc2V0dXAnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgb3BlblNldHVwKCk7XG59O1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIG1lbnUgLS0tLS0tLS0tLS0tLS0tLVxuJCgnYnRuLW1lbnUnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgZnVsbExhYmVsKCk7XG4gIGF1dG9MYWJlbCgpO1xuICByZWNMYWJlbCgpO1xuICBzaG93KCdtZW51LW92ZXJsYXknKTtcbn07XG4kKCdtLWNsb3NlJykub25jbGljayA9ICgpID0+IGhpZGUoJ21lbnUtb3ZlcmxheScpO1xuZnVuY3Rpb24gYXV0b0xhYmVsKCk6IHZvaWQge1xuICAkKCdtLWF1dG8nKS50ZXh0Q29udGVudCA9ICdcdUQ4M0VcdUREMTYgQXV0by1tb3ZlOiAnICsgKHVpLmF1dG8gPyAnT24nIDogJ09mZicpO1xufVxuJCgnbS1hdXRvJykub25jbGljayA9ICgpID0+IHtcbiAgdWkuYXV0byA9ICF1aS5hdXRvO1xuICBsc1NldChLRVkuYXV0bywgdWkuYXV0byA/ICcxJyA6ICcwJyk7XG4gIGF1dG9MYWJlbCgpO1xuICB0b2FzdCgnQXV0by1tb3ZlICcgKyAodWkuYXV0byA/ICdvbicgOiAnb2ZmJykpO1xufTtcbmxldCBpbmZvRnJvbTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5mdW5jdGlvbiBvcGVuSW5mbyhpZDogc3RyaW5nLCBmcm9tOiBzdHJpbmcpOiB2b2lkIHtcbiAgaW5mb0Zyb20gPSBmcm9tO1xuICBpZiAoZnJvbSA9PT0gJ21lbnUnKSBoaWRlKCdtZW51LW92ZXJsYXknKTtcbiAgc2hvdyhpZCk7XG59XG5mdW5jdGlvbiBjbG9zZUluZm8oaWQ6IHN0cmluZyk6IHZvaWQge1xuICBoaWRlKGlkKTtcbiAgaWYgKGluZm9Gcm9tID09PSAnbWVudScpIHNob3coJ21lbnUtb3ZlcmxheScpO1xuICBpbmZvRnJvbSA9IG51bGw7XG59XG4kKCdtLXJ1bGVzJykub25jbGljayA9ICgpID0+IG9wZW5JbmZvKCdydWxlcy1vdmVybGF5JywgJ21lbnUnKTtcbiQoJ20taGlzdCcpLm9uY2xpY2sgPSAoKSA9PiBvcGVuSW5mbygnaGlzdC1vdmVybGF5JywgJ21lbnUnKTtcbiQoJ2J0bi1ydWxlczInKS5vbmNsaWNrID0gKCkgPT4gb3BlbkluZm8oJ3J1bGVzLW92ZXJsYXknLCAnc2V0dXAnKTtcbiQoJ2J0bi1jbG9zZS1ydWxlcycpLm9uY2xpY2sgPSAoKSA9PiBjbG9zZUluZm8oJ3J1bGVzLW92ZXJsYXknKTtcbiQoJ2hpc3QtY2xvc2UnKS5vbmNsaWNrID0gKCkgPT4gY2xvc2VJbmZvKCdoaXN0LW92ZXJsYXknKTtcbiQoJ20tbmV3Jykub25jbGljayA9ICgpID0+IHtcbiAgaGlkZSgnbWVudS1vdmVybGF5Jyk7XG4gIG9wZW5TZXR1cCgpO1xufTtcbiQoJ20tdmlldycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGhpZGUoJ21lbnUtb3ZlcmxheScpO1xuICBzY2VuZTNkLnJlc2V0Q2FtZXJhKGZhbHNlKTtcbn07XG4kKCdidG4tcmVzZXQtdmlldycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gIHNjZW5lM2QucmVzZXRDYW1lcmEoZmFsc2UpO1xufTtcbiQoJ2J0bi1hdWRpbycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBjb25zdCBuZXh0ID0gIWF1ZGlvLm11dGVkO1xuICBhdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgc2F2ZVNldHRpbmcoJ2RoYXlhbV9tdXRlZCcsIG5leHQgPyAnMScgOiAnMCcpLmNhdGNoKCgpID0+IHt9KTtcbiAgJCgnYnRuLWF1ZGlvJykudGV4dENvbnRlbnQgPSBuZXh0ID8gJ1NvdW5kOiBPZmYnIDogJ1NvdW5kOiBPbic7XG59O1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGZ1bGwgc2NyZWVuICsga2VlcCBzY3JlZW4gYXdha2UgKGFzIGluIHRoZSAyRCBnYW1lKSAtLS0tLS0tLS0tLS0tLS0tXG5jb25zdCBkb2NBbnkgPSBkb2N1bWVudCBhcyBhbnk7XG5jb25zdCBmc0VsID0gKCk6IEVsZW1lbnQgfCBudWxsID0+IGRvY3VtZW50LmZ1bGxzY3JlZW5FbGVtZW50IHx8IGRvY0FueS53ZWJraXRGdWxsc2NyZWVuRWxlbWVudCB8fCBudWxsO1xuY29uc3QgZnNBdmFpbCA9ICgpOiBib29sZWFuID0+ICEhKGRvY3VtZW50LmRvY3VtZW50RWxlbWVudC5yZXF1ZXN0RnVsbHNjcmVlbiB8fCAoZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50IGFzIGFueSkud2Via2l0UmVxdWVzdEZ1bGxzY3JlZW4pO1xuY29uc3QgYXBwRnVsbCA9ICgpOiBib29sZWFuID0+IG1hdGNoTWVkaWEoJyhkaXNwbGF5LW1vZGU6IGZ1bGxzY3JlZW4pJykubWF0Y2hlcztcbmxldCBmdWxsUHJlZiA9IGxzR2V0KEtFWS5mdWxsKSAhPT0gJzAnOyAvLyBmdWxsIHNjcmVlbiBvbiBieSBkZWZhdWx0LCBhcyBpbiB0aGUgMkQgZ2FtZVxuZnVuY3Rpb24gZnVsbExhYmVsKCk6IHZvaWQge1xuICAkKCdtLWZ1bGwnKS50ZXh0Q29udGVudCA9ICdcdTI2RjYgRnVsbCBzY3JlZW46ICcgKyAoZnVsbFByZWYgPyAnT24nIDogJ09mZicpO1xufVxuZnVuY3Rpb24gZW50ZXJGdWxsKCk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBkID0gZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50IGFzIGFueTtcbiAgY29uc3QgZiA9IGQucmVxdWVzdEZ1bGxzY3JlZW4gfHwgZC53ZWJraXRSZXF1ZXN0RnVsbHNjcmVlbjtcbiAgaWYgKCFmKSByZXR1cm4gUHJvbWlzZS5yZWplY3QoKTtcbiAgdHJ5IHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZXNvbHZlKGYuY2FsbChkLCB7IG5hdmlnYXRpb25VSTogJ2hpZGUnIH0pKS50aGVuKCgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIChzY3JlZW4gYXMgYW55KS5vcmllbnRhdGlvbj8ubG9jaz8uKCdhbnknKT8uY2F0Y2g/LigoKSA9PiB7fSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLyogaWdub3JlICovXG4gICAgICB9XG4gICAgfSk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QoZSk7XG4gIH1cbn1cbmZ1bmN0aW9uIGV4aXRGdWxsKCk6IHZvaWQge1xuICBjb25zdCBmID0gZG9jdW1lbnQuZXhpdEZ1bGxzY3JlZW4gfHwgZG9jQW55LndlYmtpdEV4aXRGdWxsc2NyZWVuO1xuICBpZiAoZiAmJiBmc0VsKCkpIGYuY2FsbChkb2N1bWVudCk7XG59XG4kKCdtLWZ1bGwnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBmdWxsUHJlZiA9ICFmdWxsUHJlZjtcbiAgaWYgKGZ1bGxQcmVmKSB7XG4gICAgaWYgKCFmc0F2YWlsKCkpIHRvYXN0KCdUaGlzIGJyb3dzZXIgY2Fubm90IGdvIGZ1bGwgc2NyZWVuJyk7XG4gICAgZWxzZSBlbnRlckZ1bGwoKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gZWxzZSB7XG4gICAgZXhpdEZ1bGwoKTtcbiAgICB0b2FzdChhcHBGdWxsKCkgPyAnRnVsbCBzY3JlZW4gb2ZmICh0aGUgaW5zdGFsbGVkIGFwcCBtYXkgc3RpbGwgaGlkZSB0aGUgc3RhdHVzIGJhciknIDogJ0Z1bGwgc2NyZWVuIG9mZicpO1xuICB9XG4gIGxzU2V0KEtFWS5mdWxsLCBmdWxsUHJlZiA/ICcxJyA6ICcwJyk7XG4gIGZ1bGxMYWJlbCgpO1xufTtcblsnZnVsbHNjcmVlbmNoYW5nZScsICd3ZWJraXRmdWxsc2NyZWVuY2hhbmdlJ10uZm9yRWFjaCgoZXYpID0+XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoZXYsICgpID0+IHtcbiAgICBmdWxsTGFiZWwoKTtcbiAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBzY2VuZTNkLmhhbmRsZVJlc2l6ZSgpLCAxMjApO1xuICB9KVxuKTtcbmNvbnN0IHRhbGxlc3Q6IFJlY29yZDxzdHJpbmcsIG51bWJlcj4gPSB7fTtcbmNvbnN0IG9yaWVudEtleSA9ICgpID0+IChpbm5lcldpZHRoID4gaW5uZXJIZWlnaHQgPyAnTCcgOiAnUCcpO1xuZnVuY3Rpb24gbm90ZUhlaWdodCgpOiB2b2lkIHtcbiAgY29uc3QgayA9IG9yaWVudEtleSgpO1xuICB0YWxsZXN0W2tdID0gTWF0aC5tYXgodGFsbGVzdFtrXSB8fCAwLCBpbm5lckhlaWdodCk7XG59XG5ub3RlSGVpZ2h0KCk7XG5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCBub3RlSGVpZ2h0KTtcbmNvbnN0IGJhcnNTaG93aW5nID0gKCkgPT4gaW5uZXJIZWlnaHQgPCAodGFsbGVzdFtvcmllbnRLZXkoKV0gfHwgMCkgLSAxMjtcbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoXG4gICdwb2ludGVyZG93bicsXG4gIChlKSA9PiB7XG4gICAgY29uc3QgdCA9IGUudGFyZ2V0IGFzIEhUTUxFbGVtZW50IHwgbnVsbDtcbiAgICBpZiAodCAmJiB0LmNsb3Nlc3QgJiYgdC5jbG9zZXN0KCdbZGF0YS1ub2ZzXScpKSByZXR1cm47XG4gICAgaWYgKCFmdWxsUHJlZiB8fCBmc0VsKCkgfHwgIWZzQXZhaWwoKSkgcmV0dXJuO1xuICAgIGlmIChhcHBGdWxsKCkgJiYgIWJhcnNTaG93aW5nKCkpIHJldHVybjtcbiAgICBlbnRlckZ1bGwoKS5jYXRjaCgoKSA9PiB7fSk7XG4gIH0sXG4gIHRydWVcbik7XG5sZXQgd2FrZTogYW55ID0gbnVsbDtcbmZ1bmN0aW9uIGtlZXBBd2FrZSgpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBjb25zdCBuYXYgPSBuYXZpZ2F0b3IgYXMgYW55O1xuICAgIGlmICgnd2FrZUxvY2snIGluIG5hdiAmJiBkb2N1bWVudC52aXNpYmlsaXR5U3RhdGUgPT09ICd2aXNpYmxlJyAmJiAhd2FrZSlcbiAgICAgIG5hdi53YWtlTG9ja1xuICAgICAgICAucmVxdWVzdCgnc2NyZWVuJylcbiAgICAgICAgLnRoZW4oKHc6IGFueSkgPT4ge1xuICAgICAgICAgIHdha2UgPSB3O1xuICAgICAgICAgIHcuYWRkRXZlbnRMaXN0ZW5lcigncmVsZWFzZScsICgpID0+ICh3YWtlID0gbnVsbCkpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge30pO1xuICB9IGNhdGNoIHtcbiAgICAvKiBpZ25vcmUgKi9cbiAgfVxufVxuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndmlzaWJpbGl0eWNoYW5nZScsIGtlZXBBd2FrZSk7XG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIGtlZXBBd2FrZSwgeyBvbmNlOiB0cnVlIH0pO1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIHNhdmUgLyBsb2FkIC8gcmVjb3JkIC8gcmVwbGF5IChzYW1lIGZpbGVzIGFzIHRoZSAyRCBnYW1lKSAtLS0tLS0tLS0tLS0tLS0tXG5jb25zdCBzdGFtcCA9ICgpID0+IHtcbiAgY29uc3QgZCA9IG5ldyBEYXRlKCk7XG4gIGNvbnN0IHogPSAobjogbnVtYmVyKSA9PiBTdHJpbmcobikucGFkU3RhcnQoMiwgJzAnKTtcbiAgcmV0dXJuIGAke2QuZ2V0RnVsbFllYXIoKX0tJHt6KGQuZ2V0TW9udGgoKSArIDEpfS0ke3ooZC5nZXREYXRlKCkpfS0ke3ooZC5nZXRIb3VycygpKX0ke3ooZC5nZXRNaW51dGVzKCkpfWA7XG59O1xuZnVuY3Rpb24gZG93bmxvYWRKU09OKG9iajogdW5rbm93biwgbmFtZTogc3RyaW5nKTogdm9pZCB7XG4gIGNvbnN0IGJsb2IgPSBuZXcgQmxvYihbSlNPTi5zdHJpbmdpZnkob2JqLCBudWxsLCAxKV0sIHsgdHlwZTogJ2FwcGxpY2F0aW9uL2pzb24nIH0pO1xuICBjb25zdCBhID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYScpO1xuICBhLmhyZWYgPSBVUkwuY3JlYXRlT2JqZWN0VVJMKGJsb2IpO1xuICBhLmRvd25sb2FkID0gbmFtZTtcbiAgZG9jdW1lbnQuYm9keS5hcHBlbmRDaGlsZChhKTtcbiAgYS5jbGljaygpO1xuICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgVVJMLnJldm9rZU9iamVjdFVSTChhLmhyZWYpO1xuICAgIGEucmVtb3ZlKCk7XG4gIH0sIDE1MDApO1xufVxubGV0IHBpY2tGaWxlOiAoKGQ6IGFueSkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiQ8SFRNTElucHV0RWxlbWVudD4oJ2ZpbGUtaW4nKS5vbmNoYW5nZSA9IChlKSA9PiB7XG4gIGNvbnN0IGlucHV0ID0gZS50YXJnZXQgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgY29uc3QgZiA9IGlucHV0LmZpbGVzICYmIGlucHV0LmZpbGVzWzBdO1xuICBpbnB1dC52YWx1ZSA9ICcnO1xuICBpZiAoIWYgfHwgIXBpY2tGaWxlKSByZXR1cm47XG4gIGNvbnN0IGNiID0gcGlja0ZpbGU7XG4gIGNvbnN0IHIgPSBuZXcgRmlsZVJlYWRlcigpO1xuICByLm9ubG9hZCA9ICgpID0+IHtcbiAgICBsZXQgZCA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGQgPSBKU09OLnBhcnNlKFN0cmluZyhyLnJlc3VsdCkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgZCA9IG51bGw7XG4gICAgfVxuICAgIGNiKGQpO1xuICB9O1xuICByLnJlYWRBc1RleHQoZik7XG59O1xuZnVuY3Rpb24gY2hvb3NlRmlsZShjYjogKGQ6IGFueSkgPT4gdm9pZCk6IHZvaWQge1xuICBwaWNrRmlsZSA9IGNiO1xuICAkKCdmaWxlLWluJykuY2xpY2soKTtcbn1cbmNvbnN0IGluUHJvZ3Jlc3MgPSAoKSA9PiAhIShnICYmICFnLm92ZXIgJiYgZy5wbGF5ZXJzLnNvbWUoKHApID0+IHAub3BlbmVkKSk7XG5mdW5jdGlvbiBjbG9zZU92ZXJsYXlzKCk6IHZvaWQge1xuICBbJ3RpdGxlLW92ZXJsYXknLCAnbWVudS1vdmVybGF5J10uZm9yRWFjaChoaWRlKTtcbiAgc2NlbmUzZC5zZXRUaXRsZU1vZGUoZmFsc2UpO1xuICAkKCdodWQtcm9vdCcpLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG4gICQoJ2luLWdhbWUtZG9jaycpLnN0eWxlLmRpc3BsYXkgPSAnZmxleCc7XG59XG5cbiQoJ20tc2F2ZScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGlmICghZykgcmV0dXJuO1xuICBkb3dubG9hZEpTT04oeyBhcHA6ICdkaGF5YW0nLCB0eXBlOiAnc2F2ZScsIHZlcnNpb246IDEsIHNhdmVkQXQ6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKSwgZ2FtZTogY2xlYW5HYW1lKGcpIH0sIGBkaGF5YW0tM2QtJHtzdGFtcCgpfS5qc29uYCk7XG4gIHRvYXN0KCdHYW1lIHNhdmVkIHRvIHlvdXIgRG93bmxvYWRzJyk7XG59O1xuZnVuY3Rpb24gc2V0R2FtZSh4OiBFbmdpbmVHYW1lKTogdm9pZCB7XG4gIGcgPSB4O1xuICBjbGVhclNlbCgpO1xuICB1aS5meCA9IGZhbHNlO1xuICB1aS5yb2xsaW5nID0gZmFsc2U7XG4gIGZ4UGVuZGluZyA9IG51bGw7XG4gIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgdHVybk51bWJlciA9IDE7XG4gIGFpQ29vbGRvd24gPSAwLjY1O1xufVxuZnVuY3Rpb24gbG9hZEZsb3coKTogdm9pZCB7XG4gIGNob29zZUZpbGUoYXN5bmMgKGQpID0+IHtcbiAgICBpZiAoIWQgfHwgZC5hcHAgIT09ICdkaGF5YW0nKSB7XG4gICAgICB0b2FzdCgnVGhhdCBpcyBub3QgYSBEaGF5YW0gZmlsZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZC50eXBlID09PSAncmVjb3JkaW5nJykge1xuICAgICAgdG9hc3QoJ1RoYXQgZmlsZSBpcyBhIHJlY29yZGluZyBcdTIwMTQgdXNlIFwiUGxheSBhIHJlY29yZGluZ1wiJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHggPSBkLmdhbWU7XG4gICAgY29uc3QgZXJyID0gdmFsaWRHYW1lKHgpO1xuICAgIGlmIChlcnIpIHtcbiAgICAgIHRvYXN0KCdDYW5ub3QgbG9hZDogJyArIGVyciwgNDAwMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChpblByb2dyZXNzKCkgJiYgIXNob3duKCd0aXRsZS1vdmVybGF5JykgJiYgIShhd2FpdCBhc2soJ1JlcGxhY2UgdGhlIGN1cnJlbnQgZ2FtZSB3aXRoIHRoZSBzYXZlZCBvbmU/JywgJ0xvYWQgc2F2ZWQgZ2FtZScpKSkgcmV0dXJuO1xuICAgIHN0b3BSZWNvcmRpbmcodHJ1ZSk7XG4gICAgaGlkZSgndmljdG9yeS1vdmVybGF5Jyk7XG4gICAgc2V0R2FtZSh4KTtcbiAgICBjbG9zZU92ZXJsYXlzKCk7XG4gICAgc2F2ZSgpO1xuICAgIHJlZnJlc2godHJ1ZSk7XG4gICAgdG9hc3QoJ1NhdmVkIGdhbWUgbG9hZGVkIFx1MjAxNCBjYXJyeSBvbiEnKTtcbiAgICBpZiAoZC50ZXN0ICYmIGQudGVzdC5leHBlY3QpIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IGFzayhgJHtkLnRlc3QudGl0bGV9XFxuXFxuRXhwZWN0ZWQ6ICR7ZC50ZXN0LmV4cGVjdH1gLCAnU3RhcnQgdGVzdCcpLCAzMDApO1xuICB9KTtcbn1cbiQoJ20tbG9hZCcpLm9uY2xpY2sgPSBsb2FkRmxvdztcbiQoJ2J0bi1sb2FkMicpLm9uY2xpY2sgPSBsb2FkRmxvdztcblxuZnVuY3Rpb24gcGVyc2lzdFJlYygpOiB2b2lkIHtcbiAgbHNTZXQoS0VZLnJlYywgdWkucmVjID8gSlNPTi5zdHJpbmdpZnkodWkucmVjKSA6IG51bGwpO1xufVxuZnVuY3Rpb24gcmVjTGFiZWwoKTogdm9pZCB7XG4gICQoJ20tcmVjJykudGV4dENvbnRlbnQgPSB1aS5yZWMgPyBgXHUyM0Y5IFN0b3AgcmVjb3JkaW5nICYgc2F2ZSAoJHt1aS5yZWMuZXZlbnRzLmxlbmd0aH0gc3RlcHMpYCA6ICdcdTIzRkEgU3RhcnQgcmVjb3JkaW5nJztcbiAgJCgncmVjLWRvdCcpLmNsYXNzTGlzdC50b2dnbGUoJ29uJywgISF1aS5yZWMgJiYgIXVpLnJlcGxheSk7XG59XG5mdW5jdGlvbiBzdGFydFJlY29yZGluZygpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIHVpLnJlYyA9IHsgc3RhcnRlZEF0OiBuZXcgRGF0ZSgpLnRvSVNPU3RyaW5nKCksIHN0YXJ0OiBFLmNsb25lKGcpLCBldmVudHM6IFtdIH07XG4gIHBlcnNpc3RSZWMoKTtcbiAgcmVjTGFiZWwoKTtcbiAgdG9hc3QoJ1x1MjNGQSBSZWNvcmRpbmcgc3RhcnRlZCcpO1xufVxuZnVuY3Rpb24gc3RvcFJlY29yZGluZyhzaWxlbnQgPSBmYWxzZSk6IHZvaWQge1xuICBpZiAoIXVpLnJlYykgcmV0dXJuO1xuICBjb25zdCByID0gdWkucmVjO1xuICB1aS5yZWMgPSBudWxsO1xuICBwZXJzaXN0UmVjKCk7XG4gIHJlY0xhYmVsKCk7XG4gIGlmICghci5ldmVudHMubGVuZ3RoKSB7XG4gICAgaWYgKCFzaWxlbnQpIHRvYXN0KCdOb3RoaW5nIHdhcyByZWNvcmRlZCcpO1xuICAgIHJldHVybjtcbiAgfVxuICBkb3dubG9hZEpTT04oXG4gICAgeyBhcHA6ICdkaGF5YW0nLCB0eXBlOiAncmVjb3JkaW5nJywgdmVyc2lvbjogMSwgcmVjb3JkZWRBdDogci5zdGFydGVkQXQsIHN0ZXBzOiByLmV2ZW50cy5sZW5ndGgsIHN0YXJ0OiByLnN0YXJ0LCBldmVudHM6IHIuZXZlbnRzIH0sXG4gICAgYGRoYXlhbS0zZC1yZWNvcmRpbmctJHtzdGFtcCgpfS5qc29uYFxuICApO1xuICB0b2FzdChgUmVjb3JkaW5nIHNhdmVkIHRvIERvd25sb2FkcyAoJHtyLmV2ZW50cy5sZW5ndGh9IHN0ZXBzKWApO1xufVxuZnVuY3Rpb24gcmVjRXYoZTogUmVjRXZlbnQpOiB2b2lkIHtcbiAgaWYgKCF1aS5yZWMgfHwgdWkucmVwbGF5IHx8ICFnKSByZXR1cm47XG4gIHVpLnJlYy5ldmVudHMucHVzaChlKTtcbiAgcGVyc2lzdFJlYygpO1xuICByZWNMYWJlbCgpO1xuICBpZiAoZy5vdmVyKSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBzdG9wUmVjb3JkaW5nKCksIDE1MDApO1xufVxuJCgnbS1yZWMnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBpZiAodWkucmVjKSBzdG9wUmVjb3JkaW5nKCk7XG4gIGVsc2UgaWYgKGcpIHN0YXJ0UmVjb3JkaW5nKCk7XG4gIGhpZGUoJ21lbnUtb3ZlcmxheScpO1xufTtcblxuY29uc3Qgc2xlZXAgPSAobXM6IG51bWJlcikgPT4gbmV3IFByb21pc2U8dm9pZD4oKHIpID0+IHdpbmRvdy5zZXRUaW1lb3V0KHIsIG1zKSk7XG5jb25zdCBpZGxlID0gYXN5bmMgKCkgPT4ge1xuICB3aGlsZSAoYnVzeSgpKSBhd2FpdCBzbGVlcCg0MCk7XG59O1xuZnVuY3Rpb24gcGxheUZsb3coKTogdm9pZCB7XG4gIGNob29zZUZpbGUoYXN5bmMgKGQpID0+IHtcbiAgICBpZiAoIWQgfHwgZC5hcHAgIT09ICdkaGF5YW0nKSB7XG4gICAgICB0b2FzdCgnVGhhdCBpcyBub3QgYSBEaGF5YW0gZmlsZScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoZC50eXBlICE9PSAncmVjb3JkaW5nJyB8fCAhQXJyYXkuaXNBcnJheShkLmV2ZW50cykpIHtcbiAgICAgIHRvYXN0KCdUaGF0IGZpbGUgaXMgYSBzYXZlZCBnYW1lIFx1MjAxNCB1c2UgXCJMb2FkIHNhdmVkIGdhbWVcIicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBlcnIgPSB2YWxpZEdhbWUoZC5zdGFydCk7XG4gICAgaWYgKGVycikge1xuICAgICAgdG9hc3QoJ0Nhbm5vdCBwbGF5OiAnICsgZXJyLCA0MDAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGluUHJvZ3Jlc3MoKSAmJiAhc2hvd24oJ3RpdGxlLW92ZXJsYXknKSAmJiAhKGF3YWl0IGFzaygnUGxheWluZyB0aGUgcmVjb3JkaW5nIHdpbGwgcmVwbGFjZSB0aGUgY3VycmVudCBnYW1lLicsICdQbGF5IHJlY29yZGluZycpKSkgcmV0dXJuO1xuICAgIHN0b3BSZWNvcmRpbmcodHJ1ZSk7XG4gICAgaGlkZSgndmljdG9yeS1vdmVybGF5Jyk7XG4gICAgY2xvc2VPdmVybGF5cygpO1xuICAgIHBsYXlSZWNvcmRpbmcoZCk7XG4gIH0pO1xufVxuJCgnbS1wbGF5Jykub25jbGljayA9IHBsYXlGbG93O1xuJCgnYnRuLXBsYXkyJykub25jbGljayA9IHBsYXlGbG93O1xuY29uc3QgUiA9IHsgcGF1c2VkOiBmYWxzZSwgc3RvcDogZmFsc2UgfTtcbmZ1bmN0aW9uIHNldFBhdXNlSWNvbigpOiB2b2lkIHtcbiAgJCgnci1wYXVzZScpLnRleHRDb250ZW50ID0gUi5wYXVzZWQgPyAnXHUyNUI2JyA6ICdcdTI3NUFcdTI3NUEnO1xuICAkKCdyLXBhdXNlJykuc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgUi5wYXVzZWQgPyAnUGxheScgOiAnUGF1c2UnKTtcbn1cbiQoJ3ItcGF1c2UnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBSLnBhdXNlZCA9ICFSLnBhdXNlZDtcbiAgc2V0UGF1c2VJY29uKCk7XG59O1xuJCgnci1zdG9wJykub25jbGljayA9ICgpID0+IHtcbiAgUi5zdG9wID0gdHJ1ZTtcbiAgUi5wYXVzZWQgPSBmYWxzZTtcbiAgdG9hc3QoJ1JlcGxheSBzdG9wcGVkIFx1MjAxNCB0aGUgZ2FtZSBzdGF5cyBhdCB0aGlzIHBvaW50Jyk7XG59O1xuYXN5bmMgZnVuY3Rpb24gcGxheVJlY29yZGluZyhkOiB7IHN0YXJ0OiBFbmdpbmVHYW1lOyBldmVudHM6IFJlY0V2ZW50W10gfSk6IFByb21pc2U8dm9pZD4ge1xuICBzZXRHYW1lKGQuc3RhcnQpO1xuICB1aS5yZXBsYXkgPSB0cnVlO1xuICBSLnBhdXNlZCA9IGZhbHNlO1xuICBSLnN0b3AgPSBmYWxzZTtcbiAgJCgnc2hpZWxkJykuY2xhc3NMaXN0LmFkZCgnb24nKTtcbiAgJCgncmJhcicpLmNsYXNzTGlzdC5hZGQoJ29uJyk7XG4gIHNldFBhdXNlSWNvbigpO1xuICByZWNMYWJlbCgpO1xuICByZWZyZXNoKHRydWUpO1xuICBhd2FpdCBzbGVlcCg5MDApO1xuICBjb25zdCBuID0gZC5ldmVudHMubGVuZ3RoO1xuICBsZXQgb2sgPSB0cnVlO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIHdoaWxlIChSLnBhdXNlZCAmJiAhUi5zdG9wKSBhd2FpdCBzbGVlcCgxMDApO1xuICAgIGlmIChSLnN0b3ApIGJyZWFrO1xuICAgICQoJ3ItaW5mbycpLnRleHRDb250ZW50ID0gYFx1MjVCNiBSZXBsYXkgJHtpICsgMX0gLyAke259YDtcbiAgICBpZiAoIShhd2FpdCByZXBsYXlTdGVwKGQuZXZlbnRzW2ldKSkpIHtcbiAgICAgIG9rID0gZmFsc2U7XG4gICAgICB0b2FzdChgUmVjb3JkaW5nIHN0b3BwZWQgYXQgc3RlcCAke2kgKyAxfTogaXQgZG9lcyBub3QgbWF0Y2ggdGhlIGdhbWVgLCA1MDAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBhd2FpdCBpZGxlKCk7XG4gICAgYXdhaXQgc2xlZXAoNTAwKTtcbiAgfVxuICB1aS5yZXBsYXkgPSBmYWxzZTtcbiAgJCgnc2hpZWxkJykuY2xhc3NMaXN0LnJlbW92ZSgnb24nKTtcbiAgJCgncmJhcicpLmNsYXNzTGlzdC5yZW1vdmUoJ29uJyk7XG4gIHJlY0xhYmVsKCk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xuICBpZiAob2sgJiYgIVIuc3RvcCkge1xuICAgIHRvYXN0KCdSZXBsYXkgZmluaXNoZWQgXHUyMDE0IHlvdSBjYW4gY2Fycnkgb24gcGxheWluZyBmcm9tIGhlcmUnKTtcbiAgICBpZiAoZyAmJiBnLm92ZXIpIHdpbmRvdy5zZXRUaW1lb3V0KHNob3dXaW4sIDYwMCk7XG4gIH1cbn1cbmZ1bmN0aW9uIHJlcGxheVN0ZXAoZTogUmVjRXZlbnQpOiBQcm9taXNlPGJvb2xlYW4+IHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXMpID0+IHtcbiAgICBjb25zdCBnZyA9IGc7XG4gICAgaWYgKCFnZykgcmV0dXJuIHJlcyhmYWxzZSk7XG4gICAgaWYgKGUuayA9PT0gJ3JvbGwnKSB7XG4gICAgICBpZiAoIShFLmNhblJvbGwoZ2cpIHx8IGdnLnBoYXNlID09PSAncm9sbGluZycpKSByZXR1cm4gcmVzKGZhbHNlKTtcbiAgICAgIGNvbnN0IHIgPSB7IGE6IGUuYSA/PyAwLCBiOiBlLmIgPz8gMCwgdjogKGUudiA/PyAxMikgYXMgVGhyb3cgfTtcbiAgICAgIHVpLnJvbGxpbmcgPSB0cnVlO1xuICAgICAgY2xlYXJTZWwoKTtcbiAgICAgIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHJvbGxEaWNlKHIsICgpID0+IHtcbiAgICAgICAgYWZ0ZXJSb2xsKHIpO1xuICAgICAgICByZXModHJ1ZSk7XG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ21vdmUnKSB7XG4gICAgICB1aS5zZWxUaHJvdyA9IGUudCA/PyBudWxsO1xuICAgICAgcmVmcmVzaCgpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBjb25zdCBldiA9IEUuZG9Nb3ZlKGdnLCBlLmZyb20gPz8gMCwgZS50IGFzIFRocm93KTtcbiAgICAgICAgdWkuc2VsVGhyb3cgPSBudWxsO1xuICAgICAgICBpZiAoIWV2KSByZXR1cm4gcmVzKGZhbHNlKTtcbiAgICAgICAgYWZ0ZXJNb3ZlKGV2KTtcbiAgICAgICAgcmVzKHRydWUpO1xuICAgICAgfSwgNDUwKTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ2pvZHUnKSB7XG4gICAgICBjb25zdCBjb21ibyA9IGUuY29tYm8gfHwgW107XG4gICAgICB0b2FzdChgSm9kdTogJHtjb21iby5qb2luKCcgKyAnKX0gXHUyMTkyICR7Y29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyAyfSBzdGVwc2AsIDE0MDApO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBjb25zdCBldiA9IEUuZG9Kb2R1KGdnLCBlLmZyb20gPz8gMCwgY29tYm8pO1xuICAgICAgICBpZiAoIWV2KSByZXR1cm4gcmVzKGZhbHNlKTtcbiAgICAgICAgYWZ0ZXJNb3ZlKGV2KTtcbiAgICAgICAgcmVzKHRydWUpO1xuICAgICAgfSwgNDUwKTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ2FsbDYnKSB7XG4gICAgICBjb25zdCBzZWF0ID0gRS5jdXIoZ2cpLnNlYXQ7XG4gICAgICBjb25zdCBldiA9IEUuZG9BbGw2KGdnKTtcbiAgICAgIGlmICghZXYpIHJldHVybiByZXMoZmFsc2UpO1xuICAgICAgYXVkaW8ucGxheSgncGF6aHV0aGFsJywgMC44KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIDAsIDB4ZmZlMDY2LCAyOCk7XG4gICAgICB0b2FzdCgnQWxsIDYgY29pbnMgYXJlIG91dCEnKTtcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHJlcyh0cnVlKTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ3VuZG8nKSB7XG4gICAgICB0b2FzdCgnXHUyMUI2IFVuZG8nLCA5MDApO1xuICAgICAgcmVzKEUudW5kbyhnZykpO1xuICAgICAgcmVmcmVzaCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAncmVkbycpIHtcbiAgICAgIHRvYXN0KCdSZWRvIFx1MjFCNycsIDkwMCk7XG4gICAgICByZXMoRS5yZWRvKGdnKSk7XG4gICAgICByZWZyZXNoKCk7XG4gICAgfSBlbHNlIGlmIChlLmsgPT09ICduZXh0Jykge1xuICAgICAgY29uc3Qgb2trID0gRS5uZXh0KGdnKTtcbiAgICAgIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgICAgIHR1cm5OdW1iZXIrKztcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHJlcyhva2spO1xuICAgIH0gZWxzZSByZXMoZmFsc2UpO1xuICB9KTtcbn1cblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBwaG9uZSBiYWNrIGJ1dHRvbjogY29uZmlybSBiZWZvcmUgbGVhdmluZyAtLS0tLS0tLS0tLS0tLS0tXG5sZXQgYmFja0FybWVkID0gZmFsc2U7XG5sZXQgbGVhdmluZyA9IGZhbHNlO1xuZnVuY3Rpb24gYXJtQmFjaygpOiB2b2lkIHtcbiAgaWYgKCFiYWNrQXJtZWQgJiYgIWxlYXZpbmcgJiYgIXNob3duKCdleGl0LW92ZXJsYXknKSkge1xuICAgIHRyeSB7XG4gICAgICBoaXN0b3J5LnB1c2hTdGF0ZSh7IGRoYXlhbTNkOiAxIH0sICcnKTtcbiAgICAgIGJhY2tBcm1lZCA9IHRydWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvKiBpZ25vcmUgKi9cbiAgICB9XG4gIH1cbn1cbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgYXJtQmFjaywgdHJ1ZSk7XG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9wc3RhdGUnLCAoKSA9PiB7XG4gIGJhY2tBcm1lZCA9IGZhbHNlO1xuICBpZiAobGVhdmluZykgcmV0dXJuO1xuICBjb25zdCB0b3AgPSBbJ2Fzay1vdmVybGF5JywgJ3Bhd24tb3ZlcmxheScsICdwaWNrLW92ZXJsYXknLCAnam9kdS1vdmVybGF5JywgJ2hpc3Qtb3ZlcmxheScsICdydWxlcy1vdmVybGF5JywgJ21lbnUtb3ZlcmxheSddLmZpbmQoc2hvd24pO1xuICBpZiAodG9wID09PSAnYXNrLW92ZXJsYXknKSB7XG4gICAgJCgnYXNrLW5vJykuY2xpY2soKTtcbiAgICBhcm1CYWNrKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChzaG93bignZXhpdC1vdmVybGF5JykpIHJldHVybjsgLy8gc2Vjb25kIGJhY2sgd2hpbGUgYXNraW5nOiBsZXQgdGhlIGFwcCBjbG9zZVxuICBpZiAodG9wID09PSAncnVsZXMtb3ZlcmxheScgfHwgdG9wID09PSAnaGlzdC1vdmVybGF5Jykge1xuICAgIGNsb3NlSW5mbyh0b3ApO1xuICAgIGFybUJhY2soKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHRvcCkge1xuICAgIGhpZGUodG9wKTtcbiAgICBhcm1CYWNrKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmICh1aS5yZXBsYXkgJiYgIVIucGF1c2VkKSB7XG4gICAgUi5wYXVzZWQgPSB0cnVlO1xuICAgIHNldFBhdXNlSWNvbigpO1xuICB9XG4gIHNob3coJ2V4aXQtb3ZlcmxheScpOyAvLyBub3QgcmUtYXJtZWQ6IHByZXNzaW5nIGJhY2sgYWdhaW4gbGVhdmVzXG59KTtcbiQoJ2V4LXN0YXknKS5vbmNsaWNrID0gKCkgPT4ge1xuICBoaWRlKCdleGl0LW92ZXJsYXknKTtcbiAgYXJtQmFjaygpO1xufTtcbiQoJ2V4LWxlYXZlJykub25jbGljayA9ICgpID0+IHtcbiAgc2F2ZSgpO1xuICBsZWF2aW5nID0gdHJ1ZTtcbiAgaGlkZSgnZXhpdC1vdmVybGF5Jyk7XG4gIGlmIChmc0VsKCkpIGV4aXRGdWxsKCk7XG4gIHRyeSB7XG4gICAgd2luZG93LmNsb3NlKCk7XG4gIH0gY2F0Y2gge1xuICAgIC8qIGlnbm9yZSAqL1xuICB9XG4gIHNob3coJ2J5ZS1vdmVybGF5Jyk7XG59O1xuJCgnYnllLW92ZXJsYXknKS5vbmNsaWNrID0gKCkgPT4ge1xuICBsZWF2aW5nID0gZmFsc2U7XG4gIGhpZGUoJ2J5ZS1vdmVybGF5Jyk7XG4gIGFybUJhY2soKTtcbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gc2V0dXAgLS0tLS0tLS0tLS0tLS0tLVxuLy8gMlx1MjAxMzQgcGxheWVyczsgUGxheWVyIDEgYm90dG9tLCB0aGVuIGNsb2Nrd2lzZTsgZWFjaCBwaWNrcyBvbmUgb2YgdGhlIDEwIHBhd25zIChubyB0d28gdGhlIHNhbWUpXG5jb25zdCBTRUFUTUFQOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXJbXT4gPSB7IDI6IFswLCAyXSwgMzogWzAsIDEsIDJdLCA0OiBbMCwgMSwgMiwgM10gfTtcbmNvbnN0IFNJREUgPSBbJ2JvdHRvbScsICdsZWZ0JywgJ3RvcCcsICdyaWdodCddO1xuaW50ZXJmYWNlIFNlYXRTdCB7XG4gIGNvbG9yOiBzdHJpbmc7XG4gIG5hbWU6IHN0cmluZztcbiAgYXV0bzogYm9vbGVhbjtcbn1cbmxldCBzZWF0c1N0OiB7IGNvdW50OiBudW1iZXI7IHNlYXRzOiBTZWF0U3RbXSB9ID0gbG9hZFNlYXRzKCk7XG5mdW5jdGlvbiBsb2FkU2VhdHMoKTogeyBjb3VudDogbnVtYmVyOyBzZWF0czogU2VhdFN0W10gfSB7XG4gIGxldCBzOiB7IGNvdW50OiBudW1iZXI7IHNlYXRzOiBTZWF0U3RbXSB9IHwgbnVsbCA9IG51bGw7XG4gIHRyeSB7XG4gICAgcyA9IEpTT04ucGFyc2UobHNHZXQoS0VZLnNldHVwKSB8fCAnbnVsbCcpO1xuICB9IGNhdGNoIHtcbiAgICBzID0gbnVsbDtcbiAgfVxuICBpZiAoIXMgfHwgIUFycmF5LmlzQXJyYXkocy5zZWF0cykgfHwgcy5zZWF0cy5sZW5ndGggIT09IDQpXG4gICAgcyA9IHsgY291bnQ6IDQsIHNlYXRzOiBFLkNPTE9SUy5tYXAoKGMpID0+ICh7IGNvbG9yOiBjLCBuYW1lOiBOQU1FU1tjXSwgYXV0bzogZmFsc2UgfSkpIH07XG4gIGNvbnN0IHNlZW4gPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3Qgc3QgPSBzO1xuICBzdC5zZWF0cy5mb3JFYWNoKCh4KSA9PiB7XG4gICAgaWYgKCFFLkFMTF9DT0xPUlMuaW5jbHVkZXMoeC5jb2xvcikgfHwgc2Vlbi5oYXMoeC5jb2xvcikpXG4gICAgICB4LmNvbG9yID0gRS5BTExfQ09MT1JTLmZpbmQoKGMpID0+ICFzZWVuLmhhcyhjKSAmJiAhc3Quc2VhdHMuc29tZSgoeSkgPT4geSAhPT0geCAmJiB5LmNvbG9yID09PSBjKSkgfHwgJ2FtYmVyJztcbiAgICBzZWVuLmFkZCh4LmNvbG9yKTtcbiAgICB4Lm5hbWUgPSBTdHJpbmcoeC5uYW1lID8/ICcnKTtcbiAgICB4LmF1dG8gPSAhIXguYXV0bztcbiAgfSk7XG4gIHN0LmNvdW50ID0gTWF0aC5taW4oNCwgTWF0aC5tYXgoMiwgK3N0LmNvdW50IHx8IDQpKTtcbiAgcmV0dXJuIHN0O1xufVxuZnVuY3Rpb24gc2F2ZVNlYXRzKCk6IHZvaWQge1xuICBsc1NldChLRVkuc2V0dXAsIEpTT04uc3RyaW5naWZ5KHNlYXRzU3QpKTtcbn1cbmNvbnN0IGlzRGVmYXVsdE5hbWUgPSAobjogc3RyaW5nKSA9PiAhbiB8fCBPYmplY3QudmFsdWVzKE5BTUVTKS5pbmNsdWRlcyhuKSB8fCBuID09PSAnR29sZCc7XG5mdW5jdGlvbiBkcmF3U2VhdHMoKTogdm9pZCB7XG4gICQoJ3BsYXllci1jb3VudC1yb3cnKVxuICAgIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNvdW50LWJ0bicpXG4gICAgLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTnVtYmVyKGIuZGF0YXNldC5jb3VudCkgPT09IHNlYXRzU3QuY291bnQpKTtcbiAgY29uc3QgYm94ID0gJCgnc2VhdC1saXN0Jyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgc2VhdHNTdC5zZWF0cy5zbGljZSgwLCBzZWF0c1N0LmNvdW50KS5mb3JFYWNoKChzdCwgaykgPT4ge1xuICAgIGNvbnN0IGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBkLmNsYXNzTmFtZSA9ICdzZWF0LXJvdyc7XG4gICAgZC5zdHlsZS5nYXAgPSAnOHB4JztcbiAgICBkLmlubmVySFRNTCA9XG4gICAgICBgPHNwYW4gY2xhc3M9XCJzZWF0LW5vXCI+UGxheWVyICR7ayArIDF9PGJyPjxzbWFsbD4ke1NJREVbU0VBVE1BUFtzZWF0c1N0LmNvdW50XVtrXV19PC9zbWFsbD48L3NwYW4+YCArXG4gICAgICBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJnZW0tYnRuXCIgdGl0bGU9XCJDaGFuZ2UgcGF3biAoJHtOQU1FU1tzdC5jb2xvcl19KVwiIHN0eWxlPVwiYmFja2dyb3VuZDoke2hleE9mKHN0LmNvbG9yKX1cIj48L2J1dHRvbj5gICtcbiAgICAgIGA8aW5wdXQgdHlwZT1cInRleHRcIiBtYXhsZW5ndGg9XCIxNFwiIHZhbHVlPVwiJHtlc2Moc3QubmFtZSl9XCIgYXJpYS1sYWJlbD1cIk5hbWUgb2YgcGxheWVyICR7ayArIDF9XCI+YCArXG4gICAgICBgPGxhYmVsIGNsYXNzPVwiYm90LWJveFwiIHRpdGxlPVwiQ29tcHV0ZXIgcGxheWVyXCI+XHVEODNFXHVERDE2PGlucHV0IHR5cGU9XCJjaGVja2JveFwiICR7c3QuYXV0byA/ICdjaGVja2VkJyA6ICcnfT48L2xhYmVsPmA7XG4gICAgKGQucXVlcnlTZWxlY3RvcignLmdlbS1idG4nKSBhcyBIVE1MRWxlbWVudCkub25jbGljayA9ICgpID0+IG9wZW5QYXduUGlja2VyKGspO1xuICAgIChkLnF1ZXJ5U2VsZWN0b3IoJ2lucHV0W3R5cGU9dGV4dF0nKSBhcyBIVE1MSW5wdXRFbGVtZW50KS5vbmlucHV0ID0gKGV2KSA9PiB7XG4gICAgICBzdC5uYW1lID0gKGV2LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS52YWx1ZTtcbiAgICAgIHNhdmVTZWF0cygpO1xuICAgIH07XG4gICAgKGQucXVlcnlTZWxlY3RvcignaW5wdXRbdHlwZT1jaGVja2JveF0nKSBhcyBIVE1MSW5wdXRFbGVtZW50KS5vbmNoYW5nZSA9IChldikgPT4ge1xuICAgICAgc3QuYXV0byA9IChldi50YXJnZXQgYXMgSFRNTElucHV0RWxlbWVudCkuY2hlY2tlZDtcbiAgICAgIHNhdmVTZWF0cygpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGQpO1xuICB9KTtcbn1cbmZ1bmN0aW9uIG9wZW5QYXduUGlja2VyKGs6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBncmlkID0gJCgncGF3bi1ncmlkJyk7XG4gIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IHVzZWQgPSBzZWF0c1N0LnNlYXRzLnNsaWNlKDAsIHNlYXRzU3QuY291bnQpLm1hcCgocywgaSkgPT4gKGkgPT09IGsgPyBudWxsIDogcy5jb2xvcikpO1xuICBFLkFMTF9DT0xPUlMuZm9yRWFjaCgoYykgPT4ge1xuICAgIGNvbnN0IG93bmVyID0gdXNlZC5pbmRleE9mKGMpO1xuICAgIGNvbnN0IG8gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBvLmNsYXNzTmFtZSA9ICdwYXduLW9wdCcgKyAoc2VhdHNTdC5zZWF0c1trXS5jb2xvciA9PT0gYyA/ICcgc2VsJyA6ICcnKSArIChvd25lciA+PSAwID8gJyB0YWtlbicgOiAnJyk7XG4gICAgby5pbm5lckhUTUwgPVxuICAgICAgYDxzcGFuIGNsYXNzPVwiZ2VtLWJpZ1wiIHN0eWxlPVwiYmFja2dyb3VuZDoke2hleE9mKGMpfVwiPjwvc3Bhbj48c3Bhbj4ke05BTUVTW2NdfTwvc3Bhbj5gICtcbiAgICAgIChvd25lciA+PSAwID8gYDxzbWFsbD4ke2VzYyhzZWF0c1N0LnNlYXRzW293bmVyXS5uYW1lIHx8IE5BTUVTW2NdKX08L3NtYWxsPmAgOiAnJyk7XG4gICAgaWYgKG93bmVyIDwgMClcbiAgICAgIG8ub25jbGljayA9ICgpID0+IHtcbiAgICAgICAgY29uc3Qgc3QgPSBzZWF0c1N0LnNlYXRzW2tdO1xuICAgICAgICBjb25zdCBoaWRkZW5TZWF0ID0gc2VhdHNTdC5zZWF0cy5maW5kSW5kZXgoKHMsIGkpID0+IGkgPj0gc2VhdHNTdC5jb3VudCAmJiBzLmNvbG9yID09PSBjKTtcbiAgICAgICAgaWYgKGhpZGRlblNlYXQgPj0gMCkge1xuICAgICAgICAgIHNlYXRzU3Quc2VhdHNbaGlkZGVuU2VhdF0uY29sb3IgPSBzdC5jb2xvcjtcbiAgICAgICAgICBpZiAoaXNEZWZhdWx0TmFtZShzZWF0c1N0LnNlYXRzW2hpZGRlblNlYXRdLm5hbWUpKSBzZWF0c1N0LnNlYXRzW2hpZGRlblNlYXRdLm5hbWUgPSBOQU1FU1tzdC5jb2xvcl07XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGlzRGVmYXVsdE5hbWUoc3QubmFtZSkpIHN0Lm5hbWUgPSBOQU1FU1tjXTtcbiAgICAgICAgc3QuY29sb3IgPSBjO1xuICAgICAgICBzYXZlU2VhdHMoKTtcbiAgICAgICAgZHJhd1NlYXRzKCk7XG4gICAgICAgIGhpZGUoJ3Bhd24tb3ZlcmxheScpO1xuICAgICAgfTtcbiAgICBncmlkLmFwcGVuZENoaWxkKG8pO1xuICB9KTtcbiAgc2hvdygncGF3bi1vdmVybGF5Jyk7XG59XG4kKCdwYXduLWNsb3NlJykub25jbGljayA9ICgpID0+IGhpZGUoJ3Bhd24tb3ZlcmxheScpO1xuJCgncGxheWVyLWNvdW50LXJvdycpXG4gIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNvdW50LWJ0bicpXG4gIC5mb3JFYWNoKChidG4pID0+XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjQ1KTtcbiAgICAgIHNlYXRzU3QuY291bnQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuY291bnQpO1xuICAgICAgc2F2ZVNlYXRzKCk7XG4gICAgICBkcmF3U2VhdHMoKTtcbiAgICB9KVxuICApO1xuZnVuY3Rpb24gb3BlblNldHVwKCk6IHZvaWQge1xuICBzZWF0c1N0ID0gbG9hZFNlYXRzKCk7XG4gIGRyYXdTZWF0cygpO1xuICBsZXQgaGFzU2F2ZSA9IGZhbHNlO1xuICB0cnkge1xuICAgIGNvbnN0IHMgPSBKU09OLnBhcnNlKGxzR2V0KEtFWS5zYXZlKSB8fCAnbnVsbCcpO1xuICAgIGhhc1NhdmUgPSAhIShzICYmICFzLm92ZXIpO1xuICB9IGNhdGNoIHtcbiAgICBoYXNTYXZlID0gZmFsc2U7XG4gIH1cbiAgJCgnYnRuLXJlc3VtZScpLnN0eWxlLmRpc3BsYXkgPSBoYXNTYXZlID8gJ2Jsb2NrJyA6ICdub25lJztcbiAgJCgnaHVkLXJvb3QnKS5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICBzY2VuZTNkLnNldFRpdGxlTW9kZSh0cnVlKTtcbiAgc2hvdygndGl0bGUtb3ZlcmxheScpO1xuICByZWZyZXNoKCk7XG59XG5mdW5jdGlvbiBzdGFydEdhbWUocmFuZG9tOiBib29sZWFuKTogdm9pZCB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBzYXZlU2VhdHMoKTtcbiAgaWYgKHVpLnJlYykgc3RvcFJlY29yZGluZygpO1xuICBjb25zdCBtYXAgPSBTRUFUTUFQW3NlYXRzU3QuY291bnRdO1xuICBjb25zdCBzZWF0c0luID0gc2VhdHNTdC5zZWF0cy5zbGljZSgwLCBzZWF0c1N0LmNvdW50KS5tYXAoKHN0LCBrKSA9PiAoe1xuICAgIHNlYXQ6IG1hcFtrXSxcbiAgICBuYW1lOiAoc3QubmFtZSB8fCAnJykudHJpbSgpIHx8IE5BTUVTW3N0LmNvbG9yXSxcbiAgICBjb2xvcjogc3QuY29sb3IsXG4gICAgYXV0bzogISFzdC5hdXRvLFxuICB9KSk7XG4gIGNvbnN0IG5nID0gcmFuZG9tID8gcmFuZG9tR2FtZShzZWF0c0luKSA6IEUubmV3R2FtZShzZWF0c0luKTtcbiAgbmcucGxheWVycy5mb3JFYWNoKChwKSA9PiB7XG4gICAgY29uc3Qgc3QgPSBzZWF0c0luLmZpbmQoKHgpID0+IHguc2VhdCA9PT0gcC5zZWF0KSE7XG4gICAgcC5hdXRvID0gc3QuYXV0bztcbiAgICBwLmNvbG9yID0gc3QuY29sb3I7XG4gIH0pO1xuICBzZXRHYW1lKG5nKTtcbiAgaWYgKHJhbmRvbSkgdG9hc3QoJ1x1RDgzQ1x1REZCMiBSYW5kb20gYm9hcmQgXHUyMDE0IG5vYm9keSBoYXMgZG9uZSBhIFZldHR1ZGhhbCB5ZXQnKTtcbiAgY2xvc2VPdmVybGF5cygpO1xuICBzYXZlKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG4gIGlmICgkPEhUTUxJbnB1dEVsZW1lbnQ+KCdyZWMtbmV3JykuY2hlY2tlZCkgc3RhcnRSZWNvcmRpbmcoKTtcbn1cbiQoJ2J0bi1zdGFydC1nYW1lJykub25jbGljayA9ICgpID0+IHN0YXJ0R2FtZShmYWxzZSk7XG4kKCdidG4tcmFuZG9tLWdhbWUnKS5vbmNsaWNrID0gKCkgPT4gc3RhcnRHYW1lKHRydWUpO1xuJCgnYnRuLXJlc3VtZScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGxldCB4OiBFbmdpbmVHYW1lIHwgbnVsbCA9IG51bGw7XG4gIHRyeSB7XG4gICAgeCA9IEpTT04ucGFyc2UobHNHZXQoS0VZLnNhdmUpIHx8ICdudWxsJyk7XG4gIH0gY2F0Y2gge1xuICAgIHggPSBudWxsO1xuICB9XG4gIGlmICgheCB8fCB2YWxpZEdhbWUoeCkpIHtcbiAgICB0b2FzdCgnVGhlIHNhdmVkIGdhbWUgY291bGQgbm90IGJlIHJlYWQnKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHgucGhhc2UgPT09ICdyb2xsaW5nJykgeC5waGFzZSA9IHgucm91bmQubGVuZ3RoID8gJ3JvbGxpbmcnIDogJ3JvbGwnO1xuICBzZXRHYW1lKHgpO1xuICBjbG9zZU92ZXJsYXlzKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG59O1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGtleWJvYXJkIChkZXNrdG9wKSAtLS0tLS0tLS0tLS0tLS0tXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gIGlmICghZyB8fCBvdmVybGF5T3BlbigpIHx8IHVpLnJlcGxheSB8fCBhdXRvVHVybigpKSByZXR1cm47XG4gIGNvbnN0IHQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudDtcbiAgaWYgKHQgJiYgKHQudGFnTmFtZSA9PT0gJ0lOUFVUJyB8fCB0LnRhZ05hbWUgPT09ICdURVhUQVJFQScpKSByZXR1cm47XG4gIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgaHVtYW5Sb2xsKCk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInICYmIEUuY2FuTmV4dChnKSAmJiAhYnVzeUhhcmQoKSkge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBkb05leHQoKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlaJyAmJiAoZS5jdHJsS2V5IHx8IGUubWV0YUtleSkgJiYgIWJ1c3lIYXJkKCkpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgaWYgKGUuc2hpZnRLZXkpIGRvUmVkbygpO1xuICAgIGVsc2UgZG9VbmRvKCk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5WScgJiYgKGUuY3RybEtleSB8fCBlLm1ldGFLZXkpICYmICFidXN5SGFyZCgpKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGRvUmVkbygpO1xuICB9XG59KTtcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsICgpID0+IGF1ZGlvLnVubG9jaygpLCB7IG9uY2U6IHRydWUgfSk7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gdGVzdCAvIGF1dG9tYXRpb24gaGFuZGxlIC0tLS0tLS0tLS0tLS0tLS1cbmZ1bmN0aW9uIHN5bmNXaW5kb3dHYW1lU3RhdGUoKTogdm9pZCB7XG4gIGlmICghd2luZG93LmdhbWUgfHwgIWcpIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCB3aW5uZXIgPSBnLm92ZXIgJiYgZy5yYW5rcy5sZW5ndGggPyBnLnBsYXllcnMuZmluZEluZGV4KChxKSA9PiBxLnNlYXQgPT09IGchLnJhbmtzWzBdKSA6IC0xO1xuICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICBzY3JlZW46IHNjcmVlbigpLFxuICAgIHNjb3JlOiBnLnBsYXllcnNbMF0uY29pbnMuZmlsdGVyKChjKSA9PiBjID09PSBFLkRPTkUpLmxlbmd0aCxcbiAgICBsaXZlczogNixcbiAgICBwbGF5ZXI6IHtcbiAgICAgIGluZGV4OiBnLnR1cm4sXG4gICAgICBuYW1lOiBwLm5hbWUsXG4gICAgICBwaGFzZTogZy5vdmVyID8gJ2dhbWVvdmVyJyA6IChFLmNhblJvbGwoZykgfHwgZy5waGFzZSA9PT0gJ3JvbGxpbmcnKSA/ICdyb2xsaW5nJyA6ICdtb3ZpbmcnLFxuICAgICAgZmluaXNoZWQ6IHAuY29pbnMuZmlsdGVyKChjKSA9PiBjID09PSBFLkRPTkUpLmxlbmd0aCxcbiAgICAgIHRocm93c1JlbWFpbmluZzogRS50YWxseVRvdGFsKGcudGFsbHkpLFxuICAgIH0sXG4gICAgdHVybk51bWJlcixcbiAgICB3aW5uZXJJbmRleDogd2lubmVyID49IDAgPyB3aW5uZXIgOiBudWxsLFxuICB9O1xufVxuXG5mdW5jdGlvbiBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gIGlmIChwYXVzZWQpIHJldHVybjtcbiAgaWYgKGZ4UGVuZGluZykge1xuICAgIGZ4UGVuZGluZy50IC09IGR0O1xuICAgIGlmIChmeFBlbmRpbmcudCA8PSAwKSB7XG4gICAgICBjb25zdCBmID0gZnhQZW5kaW5nLmZuO1xuICAgICAgZnhQZW5kaW5nID0gbnVsbDtcbiAgICAgIGYoKTtcbiAgICB9XG4gIH1cbiAgc3RlcEFJKGR0KTtcbiAgc2NlbmUzZC51cGRhdGUoZHQpO1xuICBjb25zdCBiID0gYnVzeUhhcmQoKTtcbiAgaWYgKHVpLndhc0J1c3kgJiYgIWIpIHJlZnJlc2goKTsgLy8gcGF3bnMgZmluaXNoZWQgc2xpZGluZzogc2hvdyB0aGUgbmV4dCBjaG9pY2VzXG4gIHVpLndhc0J1c3kgPSBiO1xufVxuXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDYsXG4gICAgcGxheWVyOiB7IGluZGV4OiAwLCBuYW1lOiAnJywgcGhhc2U6ICdyb2xsaW5nJywgZmluaXNoZWQ6IDAsIHRocm93c1JlbWFpbmluZzogMCB9LFxuICAgIHR1cm5OdW1iZXI6IDEsXG4gICAgd2lubmVySW5kZXg6IG51bGwsXG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW0gPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtID4gMWUtNikge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW0pO1xuICAgICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtIC09IGR0O1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgcGF1c2VkID0gdHJ1ZTtcbiAgfSxcbiAgcmVzdW1lKCkge1xuICAgIHBhdXNlZCA9IGZhbHNlO1xuICB9LFxuICByb2xsRGljZSgpIHtcbiAgICBodW1hblJvbGwoKTtcbiAgfSxcbiAgc3RhcnRNYXRjaCgpIHtcbiAgICBzZWF0c1N0ID0gbG9hZFNlYXRzKCk7XG4gICAgc3RhcnRHYW1lKGZhbHNlKTtcbiAgfSxcbn07XG4od2luZG93IGFzIGFueSkuX19kaGF5YW0zZCA9IHtcbiAgZ2V0IGcoKSB7XG4gICAgcmV0dXJuIGc7XG4gIH0sXG4gIHNldCBnKHY6IEVuZ2luZUdhbWUgfCBudWxsKSB7XG4gICAgaWYgKCF2KSByZXR1cm47XG4gICAgc2V0R2FtZSh2KTtcbiAgICByZWZyZXNoKHRydWUpO1xuICB9LFxuICBFLFxuICB1aSxcbiAgcmVmcmVzaCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGxvYWRTZXR0aW5nKCdkaGF5YW1fbXV0ZWQnKS50aGVuKCh2YWwpID0+IHtcbiAgICBpZiAodmFsID09PSAnMScpIHtcbiAgICAgIGF1ZGlvLnNldE11dGVkKHRydWUpO1xuICAgICAgJCgnYnRuLWF1ZGlvJykudGV4dENvbnRlbnQgPSAnU291bmQ6IE9mZic7XG4gICAgfVxuICB9KTtcbiAgcmVjTGFiZWwoKTtcbiAgYXdhaXQgc2NlbmUzZC5sb2FkTW9kZWxzKCk7XG4gIGcgPSBnIHx8IEUubmV3R2FtZShbMCwgMSwgMiwgM10ubWFwKChrKSA9PiAoeyBzZWF0OiBrLCBuYW1lOiBOQU1FU1tFLkNPTE9SU1trXV0gfSkpKTtcbiAgb3BlblNldHVwKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG5cbiAgY29uc3QgdGltZXIgPSBuZXcgVEhSRUUuVGltZXIoKTtcbiAgZnVuY3Rpb24gYW5pbWF0ZSh0aW1lOiBudW1iZXIpIHtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoYW5pbWF0ZSk7XG4gICAgdGltZXIudXBkYXRlKHRpbWUpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4odGltZXIuZ2V0RGVsdGEoKSwgMC4wNSk7XG4gICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHNjZW5lM2QucmVuZGVyKCk7XG4gIH1cbiAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGFuaW1hdGUpO1xufVxuXG5ib290KCkuY2F0Y2goKGVycikgPT4ge1xuICBjb25zb2xlLmVycm9yKCdGYWlsZWQgdG8gYm9vdCBEaGF5YW0gM0Q6JywgZXJyKTtcbn0pO1xuIiwgIi8qXG4gKiBEaGF5YW0gM0QgcnVsZXMgPSB0aGUgMkQgZ2FtZSdzIHJ1bGVzIGVuZ2luZSAoc3JjL2RoYXlhbTJkL2VuZ2luZS5qcywgY29waWVkIHVuY2hhbmdlZFxuICogZnJvbSBnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0pLiBUaGlzIGZpbGUgb25seSB0dXJucyB0aGUgZW5naW5lJ3MgZ2FtZSBpbnRvIHRoZSB2aWV3IHRoZVxuICogM0Qgc2NlbmUgZHJhd3MsIGFuZCB3b3JrcyBvdXQgd2hpY2ggcGF3bnMgdGhlIHBsYXllciBtYXkgdGFwLlxuICovXG5pbXBvcnQgRSwgeyBFbmdpbmVHYW1lLCBFbmdpbmVQbGF5ZXIsIFRocm93IH0gZnJvbSAnLi9kaGF5YW0yZC9lbmdpbmUuanMnO1xuaW1wb3J0IHsgR2FtZVN0YXRlLCBHZW1Db2xvcklkLCBHRU1fUEFMRVRURVMsIE1vdmVPcHRpb24sIFBpZWNlLCBQbGF5ZXJTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgeyBFIH07XG5leHBvcnQgdHlwZSB7IEVuZ2luZUdhbWUsIEVuZ2luZVBsYXllciwgVGhyb3cgfTtcblxuZXhwb3J0IGNvbnN0IE5BTUVTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBhbWJlcjogJ0FtYmVyJywgYmx1ZTogJ0JsdWUnLCByZWQ6ICdSZWQnLCBncmVlbjogJ0dyZWVuJywgZGlhbW9uZDogJ0RpYW1vbmQnLFxuICBwZWFybDogJ1BlYXJsJywgYmxhY2s6ICdCbGFjaycsIHZpb2xldDogJ1Zpb2xldCcsIHBpbms6ICdQaW5rJywgbGF2ZW5kZXI6ICdMYXZlbmRlcicsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2VtT2YoY29sb3I6IHN0cmluZyk6IEdlbUNvbG9ySWQge1xuICByZXR1cm4gKGNvbG9yIGluIEdFTV9QQUxFVFRFUyA/IGNvbG9yIDogJ2FtYmVyJykgYXMgR2VtQ29sb3JJZDtcbn1cblxuZXhwb3J0IGNvbnN0IHBpZWNlSWQgPSAocGk6IG51bWJlciwgY2k6IG51bWJlcik6IHN0cmluZyA9PiBgcCR7cGl9X2Mke2NpfWA7XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZVBpZWNlSWQoaWQ6IHN0cmluZyk6IHsgcGk6IG51bWJlcjsgY2k6IG51bWJlciB9IHtcbiAgY29uc3QgbSA9IC9ecChcXGQrKV9jKFxcZCspJC8uZXhlYyhpZCk7XG4gIHJldHVybiBtID8geyBwaTogK21bMV0sIGNpOiArbVsyXSB9IDogeyBwaTogLTEsIGNpOiAtMSB9O1xufVxuXG4vKiogVGhlIHBpZWNlcyBkcmF3biBmb3Igb25lIGVuZ2luZSBnYW1lLiBBIEpvZHUgaXMgZHJhd24gb25jZSwgb24gaXRzIGxvd2VyLW51bWJlcmVkIGNvaW4uICovXG5leHBvcnQgZnVuY3Rpb24gdG9WaWV3KGc6IEVuZ2luZUdhbWUsIHNjcmVlbjogR2FtZVN0YXRlWydzY3JlZW4nXSwgY2FuUm9sbE5vdzogYm9vbGVhbik6IEdhbWVTdGF0ZSB7XG4gIGNvbnN0IHBsYXllcnM6IFBsYXllclN0YXRlW10gPSBnLnBsYXllcnMubWFwKChwLCBpKSA9PiAoe1xuICAgIGluZGV4OiBpLFxuICAgIHNpZGU6IHAuc2VhdCxcbiAgICBuYW1lOiBwLm5hbWUsXG4gICAgZ2VtOiBnZW1PZihwLmNvbG9yKSxcbiAgICBpc0FJOiAhIXAuYXV0byxcbiAgfSkpO1xuICBjb25zdCBwaWVjZXM6IFBpZWNlW10gPSBbXTtcbiAgZy5wbGF5ZXJzLmZvckVhY2goKHAsIHBpKSA9PiB7XG4gICAgcC5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4ge1xuICAgICAgY29uc3QgcGFydG5lciA9IHAucGFpciA/IHAucGFpcltjaV0gOiAtMTtcbiAgICAgIGNvbnN0IGpvaW5lZCA9IHBhcnRuZXIgPj0gMCAmJiBjICE9PSBFLkRPTkU7XG4gICAgICBwaWVjZXMucHVzaCh7XG4gICAgICAgIGlkOiBwaWVjZUlkKHBpLCBjaSksXG4gICAgICAgIHBsYXllckluZGV4OiBwaSxcbiAgICAgICAgc3RlcDogYyxcbiAgICAgICAgY29pbjogY2ksXG4gICAgICAgIGlzSm9kdTogam9pbmVkICYmIHBhcnRuZXIgPiBjaSxcbiAgICAgICAgbWVyZ2VkOiBqb2luZWQgJiYgcGFydG5lciA8IGNpLFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH0pO1xuICByZXR1cm4ge1xuICAgIHNjcmVlbixcbiAgICBwbGF5ZXJzLFxuICAgIHBpZWNlcyxcbiAgICBjdXJyZW50UGxheWVySW5kZXg6IGcudHVybixcbiAgICBwaGFzZTogZy5vdmVyID8gJ2dhbWVvdmVyJyA6IGNhblJvbGxOb3cgPyAncm9sbGluZycgOiAnbW92aW5nJyxcbiAgfTtcbn1cblxuLyoqIFRoZSBjdXJyZW50IHBsYXllcidzIHVuaXRzIG9uIGEgc3F1YXJlOiBob3cgbWFueSBzaW5nbGUgY29pbnMgYW5kIEpvZHVzLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG93blVuaXRzQXQoZzogRW5naW5lR2FtZSwgc3RlcDogbnVtYmVyKTogeyBzaW5nbGVzOiBudW1iZXI7IGpvZHVzOiBudW1iZXIgfSB7XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgbGV0IHNpbmdsZXMgPSAwO1xuICBsZXQgam9kdXMgPSAwO1xuICBwLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICBpZiAoYyAhPT0gc3RlcCB8fCBjID09PSBFLkJBU0UgfHwgYyA9PT0gRS5ET05FKSByZXR1cm47XG4gICAgaWYgKEUuaXNTaW5nbGUocCwgaSkpIHNpbmdsZXMrKztcbiAgICBlbHNlIGlmIChwLnBhaXJbaV0gPiBpKSBqb2R1cysrO1xuICB9KTtcbiAgcmV0dXJuIHsgc2luZ2xlcywgam9kdXMgfTtcbn1cblxuLyoqIFN0ZXBzIHdob3NlIHVuaXRzIGNhbiB1c2UgdGhlIHNlbGVjdGVkIHRocm93IChzYW1lIGFzIHRoZSAyRCBnYW1lJ3MgbW92YWJsZVN0ZXBzKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBtb3ZhYmxlU3RlcHMoZzogRW5naW5lR2FtZSwgc2VsVGhyb3c6IFRocm93IHwgbnVsbCk6IFNldDxzdHJpbmc+IHtcbiAgY29uc3Qgc2V0ID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGlmIChnLnBoYXNlICE9PSAnbW92ZScgfHwgIXNlbFRocm93KSByZXR1cm4gc2V0O1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIEUubGVnYWxNb3Zlc0ZvcihwLCBzZWxUaHJvdywgZy5mb3JiaWRkZW4pLmZvckVhY2goKG0pID0+IHNldC5hZGQoJycgKyBtLmZyb20pKTtcbiAgRS5sZWdhbEpvZHVNb3ZlcyhwLCBnLnRhbGx5LCBnLmZvcmJpZGRlbikuZm9yRWFjaCgobSkgPT4ge1xuICAgIGlmIChtLmNvbWJvLmluY2x1ZGVzKHNlbFRocm93KSkge1xuICAgICAgc2V0LmFkZCgnSicgKyBtLmZyb20pO1xuICAgICAgaWYgKG0uZm9ybSkgc2V0LmFkZCgnJyArIG0uZnJvbSk7XG4gICAgfVxuICB9KTtcbiAgcmV0dXJuIHNldDtcbn1cblxuLyoqXG4gKiBQYXducyB0aGUgaHVtYW4gcGxheWVyIG1heSB0YXAgbm93LCB3aXRoIGEgZ29sZCByaW5nIG9uIHRob3NlIHRoYXQgY2FuIHVzZSB0aGVcbiAqIHNlbGVjdGVkIHRocm93IChvciBvbiB0aGUgc2VsZWN0ZWQgY29pbikuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB0YXBUYXJnZXRzKFxuICBnOiBFbmdpbmVHYW1lLFxuICBzZWw6IHsgc2VsVGhyb3c6IFRocm93IHwgbnVsbDsgc2VsRnJvbTogbnVtYmVyIHwgbnVsbDsgc2VsSm9kdTogYm9vbGVhbiB9XG4pOiBNb3ZlT3B0aW9uW10ge1xuICBpZiAoZy5vdmVyIHx8IGcucGhhc2UgIT09ICdtb3ZlJykgcmV0dXJuIFtdO1xuICBjb25zdCBwaSA9IGcudHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBtb3ZhYmxlID0gbW92YWJsZVN0ZXBzKGcsIHNlbC5zZWxUaHJvdyk7XG4gIGNvbnN0IG91dDogTW92ZU9wdGlvbltdID0gW107XG4gIHAuY29pbnMuZm9yRWFjaCgoYywgY2kpID0+IHtcbiAgICBpZiAoYyA9PT0gRS5ET05FKSByZXR1cm47XG4gICAgY29uc3QgcGFydG5lciA9IHAucGFpcltjaV07XG4gICAgaWYgKHBhcnRuZXIgPj0gMCAmJiBwYXJ0bmVyIDwgY2kpIHJldHVybjsgLy8gYSBqb2R1IGlzIGRyYXduIG9uIGl0cyBmaXJzdCBjb2luXG4gICAgY29uc3QgaXNKID0gcGFydG5lciA+PSAwO1xuICAgIGxldCBoaWdobGlnaHQgPSBmYWxzZTtcbiAgICBsZXQgdG9TdGVwOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgd2lsbEN1dCA9IGZhbHNlO1xuICAgIGlmIChzZWwuc2VsVGhyb3cpIHtcbiAgICAgIGhpZ2hsaWdodCA9IG1vdmFibGUuaGFzKChpc0ogPyAnSicgOiAnJykgKyBjKTtcbiAgICAgIGlmIChoaWdobGlnaHQgJiYgIWlzSikge1xuICAgICAgICBjb25zdCBtID0gRS5sZWdhbE1vdmVzRm9yKHAsIHNlbC5zZWxUaHJvdywgZy5mb3JiaWRkZW4pLmZpbmQoKHgpID0+IHguZnJvbSA9PT0gYyk7XG4gICAgICAgIGlmIChtKSB7XG4gICAgICAgICAgdG9TdGVwID0gbS50bztcbiAgICAgICAgICB3aWxsQ3V0ID0gRS5zdHJpa2VWaWN0aW1zKGcsIHAsIG0udG8sIGZhbHNlKS5sZW5ndGggPiAwO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChzZWwuc2VsRnJvbSAhPT0gbnVsbCkge1xuICAgICAgaGlnaGxpZ2h0ID0gYyA9PT0gc2VsLnNlbEZyb20gJiYgaXNKID09PSBzZWwuc2VsSm9kdTtcbiAgICB9XG4gICAgb3V0LnB1c2goeyBwaWVjZUlkOiBwaWVjZUlkKHBpLCBjaSksIGhpZ2hsaWdodCwgdG9TdGVwLCB3aWxsQ3V0LCBpc0ZpbmlzaDogdG9TdGVwID09PSBFLkRPTkUgfSk7XG4gIH0pO1xuICByZXR1cm4gb3V0O1xufVxuXG4vKiogV2h5IGEgc2luZ2xlIGNvaW4gY2Fubm90IHVzZSBhIHRocm93IChzYW1lIHdvcmRzIGFzIHRoZSAyRCBnYW1lKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBleHBsYWluKGc6IEVuZ2luZUdhbWUsIHA6IEVuZ2luZVBsYXllciwgZnJvbTogbnVtYmVyLCB0OiBUaHJvdyk6IHN0cmluZyB7XG4gIGNvbnN0IGluQmFzZSA9IHAuY29pbnMuaW5jbHVkZXMoRS5CQVNFKTtcbiAgaWYgKGcuZm9yYmlkZGVuLmluY2x1ZGVzKGAke2Zyb219OiR7dH1gKSkgcmV0dXJuICdUaGF0IFZldHR1ZGhhbCB3YXMgdW5kb25lIFx1MjAxNCBjaG9vc2UgYSBkaWZmZXJlbnQgbW92ZSc7XG4gIGlmIChmcm9tID09PSBFLkJBU0UpIHJldHVybiAnT25seSBhIERoYXlhbSBvciBhIDUgY2FuIGJyaW5nIGEgY29pbiBvdXQgb2YgdGhlIFZlZWR1JztcbiAgaWYgKHQgPT09IDEgJiYgaW5CYXNlKSByZXR1cm4gJ0RoYXlhbSBtdXN0IGZpcnN0IGJyaW5nIGEgY29pbiBvdXQgb2YgdGhlIFZlZWR1IChUaG95YXJkaHUpJztcbiAgaWYgKGZyb20gPT09IEUuUE9JTlQ5ICYmIHQgIT09IDEpIHJldHVybiAnRnJvbSBEb2trdSwgb25seSBhIERoYXlhbSBnaXZlcyBQYXpodXRoYWwnO1xuICBpZiAoZnJvbSArIHQgPiBFLkRPTkUpIHJldHVybiAnVG9vIGZhciBcdTIwMTQgYSBjb2luIG11c3QgZmluaXNoIHdpdGggYW4gZXhhY3QgY291bnQnO1xuICBpZiAoIXAuc3RydWNrICYmIGZyb20gKyB0ID4gRS5MQVNUX0xPT1ApIHJldHVybiAnRG8gYXQgbGVhc3Qgb25lIFZldHR1ZGhhbCBiZWZvcmUgY2xpbWJpbmcgdGhlIE1hbGFpJztcbiAgcmV0dXJuICdUaGF0IG1vdmUgaXMgbm90IGFsbG93ZWQnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhwbGFpbk5vbmUoZzogRW5naW5lR2FtZSwgdDogVGhyb3cpOiBzdHJpbmcge1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGlmICh0ID09PSAxICYmIHAuY29pbnMuaW5jbHVkZXMoRS5CQVNFKSkgcmV0dXJuICdObyBjb2luIGNhbiB1c2UgdGhpcyAxIHJpZ2h0IG5vdyc7XG4gIHJldHVybiBgTm8gY29pbiBjYW4gbW92ZSAke3R9IHJpZ2h0IG5vd2A7XG59XG5cbi8qKiBDaGVja3MgYSBzYXZlZCBnYW1lIGZyb20gYSBmaWxlIChzYW1lIGNoZWNrcyBhcyB0aGUgMkQgZ2FtZSwgc28gMkQgZmlsZXMgbG9hZCBoZXJlIHRvbykuICovXG5leHBvcnQgZnVuY3Rpb24gdmFsaWRHYW1lKHg6IGFueSk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIGlmICgheCB8fCAhQXJyYXkuaXNBcnJheSh4LnBsYXllcnMpIHx8IHgucGxheWVycy5sZW5ndGggPCAyIHx8IHgucGxheWVycy5sZW5ndGggPiA0KSByZXR1cm4gJ3BsYXllcnMgbWlzc2luZyc7XG4gICAgZm9yIChjb25zdCBwIG9mIHgucGxheWVycykge1xuICAgICAgaWYgKCFbMCwgMSwgMiwgM10uaW5jbHVkZXMocC5zZWF0KSkgcmV0dXJuICdiYWQgc2VhdCc7XG4gICAgICBpZiAoIUFycmF5LmlzQXJyYXkocC5jb2lucykgfHwgcC5jb2lucy5sZW5ndGggIT09IDYgfHwgcC5jb2lucy5zb21lKChjOiBudW1iZXIpID0+ICFOdW1iZXIuaXNJbnRlZ2VyKGMpIHx8IGMgPCAtMSB8fCBjID4gNTgpKSByZXR1cm4gJ2JhZCBjb2luIHBvc2l0aW9ucyBmb3IgJyArIHAubmFtZTtcbiAgICAgIGlmIChwLnBhaXIgJiYgKHAucGFpci5sZW5ndGggIT09IDYgfHwgcC5wYWlyLnNvbWUoKHE6IG51bWJlciwgaTogbnVtYmVyKSA9PiBxICE9PSAtMSAmJiAocC5wYWlyW3FdICE9PSBpIHx8IHAuY29pbnNbcV0gIT09IHAuY29pbnNbaV0pKSkpIHJldHVybiAnYmFkIGpvZHUgcGFpcnMgZm9yICcgKyBwLm5hbWU7XG4gICAgICBpZiAocC5jb2xvciA9PT0gJ2dvbGQnKSBwLmNvbG9yID0gJ2FtYmVyJztcbiAgICAgIGlmICghRS5BTExfQ09MT1JTLmluY2x1ZGVzKHAuY29sb3IpIHx8IHgucGxheWVycy5zb21lKChxOiBhbnkpID0+IHEgIT09IHAgJiYgcS5jb2xvciA9PT0gcC5jb2xvcikpIHAuY29sb3IgPSBFLkNPTE9SU1twLnNlYXRdO1xuICAgICAgcC5uYW1lID0gU3RyaW5nKHAubmFtZSB8fCBOQU1FU1twLmNvbG9yXSkuc2xpY2UoMCwgMTQpO1xuICAgIH1cbiAgICBpZiAoIU51bWJlci5pc0ludGVnZXIoeC50dXJuKSB8fCB4LnR1cm4gPCAwIHx8IHgudHVybiA+PSB4LnBsYXllcnMubGVuZ3RoKSByZXR1cm4gJ2JhZCB0dXJuJztcbiAgICBpZiAoIVsncm9sbCcsICdyb2xsaW5nJywgJ21vdmUnLCAnZG9uZSddLmluY2x1ZGVzKHgucGhhc2UpKSByZXR1cm4gJ2JhZCBwaGFzZSc7XG4gICAgeC50YWxseSA9IE9iamVjdC5hc3NpZ24oeyAxOiAwLCAyOiAwLCAzOiAwLCA0OiAwLCA1OiAwLCA2OiAwLCAxMjogMCB9LCB4LnRhbGx5IHx8IHt9KTtcbiAgICBpZiAoRS5USFJPV1Muc29tZSgodCkgPT4gIU51bWJlci5pc0ludGVnZXIoeC50YWxseVt0XSkgfHwgeC50YWxseVt0XSA8IDApKSByZXR1cm4gJ2JhZCB0aHJvd3MnO1xuICAgIFsncm91bmQnLCAnZm9yYmlkZGVuJywgJ3JhbmtzJywgJ2hpc3RvcnknLCAncmVkbycsICdzdHJpa2VzJ10uZm9yRWFjaCgoaykgPT4geyBpZiAoIUFycmF5LmlzQXJyYXkoeFtrXSkpIHhba10gPSBbXTsgfSk7XG4gICAgeC5ib251cyA9IE51bWJlci5pc0ludGVnZXIoeC5ib251cykgJiYgeC5ib251cyA+PSAwID8geC5ib251cyA6IDA7XG4gICAgeC5vdmVyID0gISF4Lm92ZXI7XG4gICAgeC5tc2cgPSB4Lm1zZyB8fCAnJztcbiAgICBFLm1pZ3JhdGUoeCk7XG4gICAgcmV0dXJuIG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiAndW5yZWFkYWJsZSc7XG4gIH1cbn1cblxuLyoqIEEgY29weSBvZiB0aGUgZ2FtZSBmb3Igc2F2aW5nIHRvIGEgZmlsZSAoc2FtZSBhcyB0aGUgMkQgZ2FtZSkuICovXG5leHBvcnQgZnVuY3Rpb24gY2xlYW5HYW1lKHNyYzogRW5naW5lR2FtZSk6IEVuZ2luZUdhbWUge1xuICBjb25zdCBjID0gRS5jbG9uZShzcmMpO1xuICBjLmhpc3RvcnkgPSBbXTtcbiAgYy5yZWRvID0gW107XG4gIGMuc3RyaWtlcyA9IFtdO1xuICBkZWxldGUgYy5pc0JvbnVzUm91bmQ7XG4gIHJldHVybiBjO1xufVxuIiwgImV4cG9ydCB0eXBlIFRocm93VmFsdWUgPSAxIHwgMiB8IDMgfCA0IHwgNSB8IDYgfCAxMjtcblxuZXhwb3J0IGNvbnN0IFRIUk9XX1ZBTFVFUzogcmVhZG9ubHkgVGhyb3dWYWx1ZVtdID0gWzEsIDIsIDMsIDQsIDUsIDYsIDEyXTtcblxuZXhwb3J0IHR5cGUgVGFsbHkgPSBSZWNvcmQ8VGhyb3dWYWx1ZSwgbnVtYmVyPjtcblxuZXhwb3J0IHR5cGUgR2VtQ29sb3JJZCA9XG4gIHwgJ2FtYmVyJ1xuICB8ICdibHVlJ1xuICB8ICdyZWQnXG4gIHwgJ2dyZWVuJ1xuICB8ICdkaWFtb25kJ1xuICB8ICdwZWFybCdcbiAgfCAnYmxhY2snXG4gIHwgJ3Zpb2xldCdcbiAgfCAncGluaydcbiAgfCAnbGF2ZW5kZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdlbVBhbGV0dGUge1xuICBpZDogR2VtQ29sb3JJZDtcbiAgbGFiZWw6IHN0cmluZztcbiAgaGV4OiBzdHJpbmc7XG4gIGVtaXNzaXZlOiBzdHJpbmc7XG4gIHJvdWdobmVzczogbnVtYmVyO1xuICBtZXRhbG5lc3M6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IEdFTV9QQUxFVFRFUzogUmVjb3JkPEdlbUNvbG9ySWQsIEdlbVBhbGV0dGU+ID0ge1xuICBibHVlOiAgICAgeyBpZDogJ2JsdWUnLCAgICAgbGFiZWw6ICdCbHVlJywgICAgIGhleDogJyMxYzU2ZDgnLCBlbWlzc2l2ZTogJyMwNzFiNTInLCByb3VnaG5lc3M6IDAuMTIsIG1ldGFsbmVzczogMC4wOCB9LFxuICBhbWJlcjogICAgeyBpZDogJ2FtYmVyJywgICAgbGFiZWw6ICdBbWJlcicsICAgIGhleDogJyNkOTgyMTgnLCBlbWlzc2l2ZTogJyM0ZDI3MDQnLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4xMCB9LFxuICByZWQ6ICAgICAgeyBpZDogJ3JlZCcsICAgICAgbGFiZWw6ICdSZWQnLCAgICAgIGhleDogJyNjYzFiMmMnLCBlbWlzc2l2ZTogJyM0YTA2MGUnLCByb3VnaG5lc3M6IDAuMTIsIG1ldGFsbmVzczogMC4wOCB9LFxuICBncmVlbjogICAgeyBpZDogJ2dyZWVuJywgICAgbGFiZWw6ICdHcmVlbicsICAgIGhleDogJyMxYzllNDQnLCBlbWlzc2l2ZTogJyMwNjM4MTQnLCByb3VnaG5lc3M6IDAuMTIsIG1ldGFsbmVzczogMC4wOCB9LFxuICBsYXZlbmRlcjogeyBpZDogJ2xhdmVuZGVyJywgbGFiZWw6ICdMYXZlbmRlcicsIGhleDogJyM4YzQyZDYnLCBlbWlzc2l2ZTogJyMyYzBkNTInLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4wOCB9LFxuICBkaWFtb25kOiAgeyBpZDogJ2RpYW1vbmQnLCAgbGFiZWw6ICdEaWFtb25kJywgIGhleDogJyNkY2U3ZjUnLCBlbWlzc2l2ZTogJyMzNDQ3NWMnLCByb3VnaG5lc3M6IDAuMDYsIG1ldGFsbmVzczogMC4xOCB9LFxuICBwZWFybDogICAgeyBpZDogJ3BlYXJsJywgICAgbGFiZWw6ICdQZWFybCcsICAgIGhleDogJyNmM2VmZTYnLCBlbWlzc2l2ZTogJyMzZDM3MmInLCByb3VnaG5lc3M6IDAuMjIsIG1ldGFsbmVzczogMC4xMiB9LFxuICBibGFjazogICAgeyBpZDogJ2JsYWNrJywgICAgbGFiZWw6ICdCbGFjaycsICAgIGhleDogJyMyYjJkMzYnLCBlbWlzc2l2ZTogJyMwYzBkMTInLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4yNSB9LFxuICB2aW9sZXQ6ICAgeyBpZDogJ3Zpb2xldCcsICAgbGFiZWw6ICdWaW9sZXQnLCAgIGhleDogJyM1NzEyOGEnLCBlbWlzc2l2ZTogJyMxZTA0MzYnLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4xMCB9LFxuICBwaW5rOiAgICAgeyBpZDogJ3BpbmsnLCAgICAgbGFiZWw6ICdQaW5rJywgICAgIGhleDogJyNlODVkOTknLCBlbWlzc2l2ZTogJyM0ZDEzMmQnLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4wOCB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdFTV9DT0xPUl9MSVNUOiBHZW1Db2xvcklkW10gPSBbXG4gICdibHVlJywgJ2FtYmVyJywgJ3JlZCcsICdncmVlbicsICdsYXZlbmRlcicsICdkaWFtb25kJywgJ3BlYXJsJywgJ2JsYWNrJywgJ3Zpb2xldCcsICdwaW5rJ1xuXTtcblxuZXhwb3J0IHR5cGUgU2VhdFNpZGUgPSAwIHwgMSB8IDIgfCAzOyAvLyAwPVNvdXRoLCAxPVdlc3QsIDI9Tm9ydGgsIDM9RWFzdFxuXG5leHBvcnQgaW50ZXJmYWNlIFBsYXllclNldHVwIHtcbiAgc2lkZTogU2VhdFNpZGU7XG4gIG5hbWU6IHN0cmluZztcbiAgZ2VtOiBHZW1Db2xvcklkO1xuICBpc0FJOiBib29sZWFuO1xufVxuXG4vKipcbiAqIFRoZSAzRCBzY2VuZSBkcmF3cyBhICp2aWV3KiBvZiB0aGUgMkQgcnVsZXMgZW5naW5lJ3MgZ2FtZSAoc3JjL2VuZ2luZS5qcykuXG4gKiBFYWNoIGVuZ2luZSBjb2luIGJlY29tZXMgb25lIFBpZWNlOyBhIEpvZHUgaXMgZHJhd24gb24gaXRzIGxvd2VyLW51bWJlcmVkIGNvaW5cbiAqIChpc0pvZHUpIHdoaWxlIGl0cyBwYXJ0bmVyIGlzIGhpZGRlbiAobWVyZ2VkKS5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBQbGF5ZXJTdGF0ZSB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHNpZGU6IFNlYXRTaWRlO1xuICBuYW1lOiBzdHJpbmc7XG4gIGdlbTogR2VtQ29sb3JJZDtcbiAgaXNBSTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQaWVjZSB7XG4gIGlkOiBzdHJpbmc7XG4gIHBsYXllckluZGV4OiBudW1iZXI7XG4gIC8qKlxuICAgKiBTYW1lIG51bWJlcmluZyBhcyB0aGUgMkQgZ2FtZTpcbiAgICogLTEgPSBpbiBWZWVkdSAoaG9tZSlcbiAgICogMC4uNCA9IG93biBzdGFydGluZyBjZW50cmUgY29sdW1uXG4gICAqIDUuLjUxID0gcm91bmQgdGhlIGJvYXJkICg1MSA9IGZvb3Qgb2YgdGhlIE1hbGFpKVxuICAgKiA1Mi4uNTYgPSBwcml2YXRlIHNhZmUgTWFsYWkgY2xpbWJcbiAgICogNTcgPSBEb2trdSAoc2hhcmVkIGJ5IGV2ZXJ5b25lKVxuICAgKiA1OCA9IFBhemh1dGhhbCAoZmluaXNoZWQpXG4gICAqL1xuICBzdGVwOiBudW1iZXI7XG4gIGlzSm9kdTogYm9vbGVhbjtcbiAgbWVyZ2VkOiBib29sZWFuO1xuICAvKiogZW5naW5lIGNvaW4gaW5kZXggKDAuLjUpICovXG4gIGNvaW46IG51bWJlcjtcbn1cblxuZXhwb3J0IHR5cGUgVHVyblBoYXNlID0gJ3JvbGxpbmcnIHwgJ21vdmluZycgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIERpY2VSb2xsUmVzdWx0IHtcbiAgZGllQTogMCB8IDEgfCAyIHwgMztcbiAgZGllQjogMCB8IDEgfCAyIHwgMztcbiAgdmFsdWU6IFRocm93VmFsdWU7XG4gIGV4dHJhVGhyb3c6IGJvb2xlYW47XG59XG5cbi8qKiBBIHBhd24gdGhlIHBsYXllciBtYXkgdGFwLiBgaGlnaGxpZ2h0YCBzaG93cyB0aGUgZ29sZCByaW5nOyBgdG9TdGVwYCAoaWYga25vd24pIHNob3dzIHRoZSBsYW5kaW5nIG1hcmtlci4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgTW92ZU9wdGlvbiB7XG4gIHBpZWNlSWQ6IHN0cmluZztcbiAgaGlnaGxpZ2h0OiBib29sZWFuO1xuICB0b1N0ZXA6IG51bWJlciB8IG51bGw7XG4gIHdpbGxDdXQ6IGJvb2xlYW47XG4gIGlzRmluaXNoOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZSB7XG4gIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG4gIHBsYXllcnM6IFBsYXllclN0YXRlW107XG4gIHBpZWNlczogUGllY2VbXTtcbiAgY3VycmVudFBsYXllckluZGV4OiBudW1iZXI7XG4gIHBoYXNlOiBUdXJuUGhhc2U7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJztcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGxpdmVzOiBudW1iZXI7XG4gICAgcGxheWVyOiB7XG4gICAgICBpbmRleDogbnVtYmVyO1xuICAgICAgbmFtZTogc3RyaW5nO1xuICAgICAgcGhhc2U6IFR1cm5QaGFzZTtcbiAgICAgIGZpbmlzaGVkOiBudW1iZXI7XG4gICAgICB0aHJvd3NSZW1haW5pbmc6IG51bWJlcjtcbiAgICB9O1xuICAgIHR1cm5OdW1iZXI6IG51bWJlcjtcbiAgICB3aW5uZXJJbmRleDogbnVtYmVyIHwgbnVsbDtcbiAgfTtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICByb2xsRGljZSgpOiB2b2lkO1xuICBzdGFydE1hdGNoKCk6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gICAgcGlsbG93Zm9ydD86IHtcbiAgICAgIHN0b3JhZ2U/OiB7XG4gICAgICAgIGdldEl0ZW0oa2V5OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+O1xuICAgICAgICBzZXRJdGVtKGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgICAgIH07XG4gICAgICBnYW1lcGFkPzoge1xuICAgICAgICBzZXRDb250cm9scyhjb25maWc6IHVua25vd24pOiB2b2lkO1xuICAgICAgICBoaWRlPygpOiB2b2lkO1xuICAgICAgfTtcbiAgICB9O1xuICB9XG59XG4iLCAiLypcbiAqIENvbXB1dGVyIHBsYXllciBhbmQgcmFuZG9tIGJvYXJkOiB0aGUgMkQgZ2FtZSdzIHNyYy9haS5qcyAoaW4gc3JjL2RoYXlhbTJkLyksXG4gKiBjb3BpZWQgdW5jaGFuZ2VkLCBzbyB0aGUgY29tcHV0ZXIgcGxheXMgZXhhY3RseSBhcyBpdCBkb2VzIGluIDJELlxuICovXG5pbXBvcnQgQUksIHsgQUlBY3Rpb24gfSBmcm9tICcuL2RoYXlhbTJkL2FpLmpzJztcblxuZXhwb3J0IHR5cGUgeyBBSUFjdGlvbiB9O1xuZXhwb3J0IGNvbnN0IGRlY2lkZUFJID0gQUkuZGVjaWRlO1xuZXhwb3J0IGNvbnN0IHJhbmRvbUdhbWUgPSBBSS5yYW5kb21HYW1lO1xuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yYml0Q29udHJvbHMgfSBmcm9tICd0aHJlZS9hZGRvbnMvY29udHJvbHMvT3JiaXRDb250cm9scy5qcyc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBSb29tRW52aXJvbm1lbnQgfSBmcm9tICd0aHJlZS9hZGRvbnMvZW52aXJvbm1lbnRzL1Jvb21FbnZpcm9ubWVudC5qcyc7XG5pbXBvcnQge1xuICBEaWNlUm9sbFJlc3VsdCxcbiAgR2FtZVN0YXRlLFxuICBHRU1fUEFMRVRURVMsXG4gIE1vdmVPcHRpb24sXG4gIFBpZWNlLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7XG4gIEJPQVJEX1NJWkUsXG4gIEJPQVJEX1NVUkZBQ0VfWSxcbiAgZ2V0U3F1YXJlS2V5LFxuICBnZXRTdGVwV29ybGRQb3MsXG4gIFNURVBfRE9LS1UsXG4gIFNURVBfUEFaSEFfS0FBSSxcbiAgU1RFUF9QQVpIVVRIQUwsXG4gIFNURVBfVkVFRFUsXG59IGZyb20gJy4vYm9hcmQnO1xuXG5pbnRlcmZhY2UgUGF3blZpc3VhbCB7XG4gIHBpZWNlSWQ6IHN0cmluZztcbiAgcGxheWVySW5kZXg6IG51bWJlcjtcbiAgcm9vdDogVEhSRUUuR3JvdXA7XG4gIHByaW1hcnlNZXNoOiBUSFJFRS5Hcm91cDtcbiAgam9kdVR3aW46IFRIUkVFLkdyb3VwO1xuICBqb2R1UmluZzogVEhSRUUuTWVzaDtcbiAgcGF6aGFCYWRnZTogVEhSRUUuTWVzaDtcbiAgc2VsZWN0UmluZzogVEhSRUUuTWVzaDtcbiAgZ2VtTWF0OiBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbDtcbiAgY3VycmVudFBvczogVEhSRUUuVmVjdG9yMztcbiAgc3RhcnRQb3M6IFRIUkVFLlZlY3RvcjM7XG4gIHRhcmdldFBvczogVEhSRUUuVmVjdG9yMztcbiAgYW5pbVRpbWU6IG51bWJlcjtcbiAgYW5pbUR1cmF0aW9uOiBudW1iZXI7XG4gIGFuaW1BcmNIZWlnaHQ6IG51bWJlcjtcbiAgaXNWYWxpZFRhcmdldDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UGFydGljbGUge1xuICBtZXNoOiBUSFJFRS5NZXNoO1xuICB2ZWw6IFRIUkVFLlZlY3RvcjM7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRGljZUFuaW1TdGF0ZSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgZWxhcHNlZDogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICByZXN1bHQ6IERpY2VSb2xsUmVzdWx0IHwgbnVsbDtcbiAgc3RhcnRQb3NBOiBUSFJFRS5WZWN0b3IzO1xuICBlbmRQb3NBOiBUSFJFRS5WZWN0b3IzO1xuICBzdGFydFBvc0I6IFRIUkVFLlZlY3RvcjM7XG4gIGVuZFBvc0I6IFRIUkVFLlZlY3RvcjM7XG4gIHRhcmdldFJvdFhBOiBudW1iZXI7XG4gIHRhcmdldFJvdFhCOiBudW1iZXI7XG4gIHRhcmdldFJvdFlBOiBudW1iZXI7XG4gIHRhcmdldFJvdFlCOiBudW1iZXI7XG4gIG9uQ29tcGxldGU6ICgoKSA9PiB2b2lkKSB8IG51bGw7XG59XG5cbmNvbnN0IFRSQVlfQ0VOVEVSID0gbmV3IFRIUkVFLlZlY3RvcjMoOC40NSwgMC4yNCwgMS4zNSk7XG5cbmV4cG9ydCBjbGFzcyBEaGF5YW1TY2VuZTNEIHtcbiAgcHVibGljIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwdWJsaWMgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwdWJsaWMgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcHVibGljIGNvbnRyb2xzOiBPcmJpdENvbnRyb2xzO1xuXG4gIHByaXZhdGUgcGF3blRlbXBsYXRlOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpZVRlbXBsYXRlOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhd25zID0gbmV3IE1hcDxzdHJpbmcsIFBhd25WaXN1YWw+KCk7XG4gIHByaXZhdGUgcGF3bkdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgZGVzdE1hcmtlcjogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBkZXN0TWFya2VyTWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEJ1cnN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcblxuICBwcml2YXRlIGRpZU1lc2hBOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpZU1lc2hCOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpY2VBbmltOiBEaWNlQW5pbVN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgZWxhcHNlZDogMCxcbiAgICBkdXJhdGlvbjogMC43OCxcbiAgICByZXN1bHQ6IG51bGwsXG4gICAgc3RhcnRQb3NBOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgIGVuZFBvc0E6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgc3RhcnRQb3NCOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgIGVuZFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgdGFyZ2V0Um90WEE6IDAsXG4gICAgdGFyZ2V0Um90WEI6IDAsXG4gICAgdGFyZ2V0Um90WUE6IDAsXG4gICAgdGFyZ2V0Um90WUI6IDAsXG4gICAgb25Db21wbGV0ZTogbnVsbCxcbiAgfTtcblxuICBwcml2YXRlIHJheWNhc3RlciA9IG5ldyBUSFJFRS5SYXljYXN0ZXIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blBvcyA9IG5ldyBUSFJFRS5WZWN0b3IyKCk7XG4gIHByaXZhdGUgaG92ZXJlZFBpZWNlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHZhbGlkTW92ZXNCeVBpZWNlID0gbmV3IE1hcDxzdHJpbmcsIE1vdmVPcHRpb24+KCk7XG4gIHByaXZhdGUgY3VycmVudFN0YXRlOiBHYW1lU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0aW1lQWNjdW0gPSAwO1xuICBwcml2YXRlIGlzVGl0bGVPcmJpdCA9IHRydWU7XG5cbiAgcHVibGljIG9uUGllY2VDbGlja2VkOiAoKHBpZWNlSWQ6IHN0cmluZykgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG9uRGljZVRyYXlDbGlja2VkOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG9uRW1wdHlDbGlja2VkOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHRyYXlIaXRib3g6IFRIUkVFLk1lc2ggfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyOiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgVEhSRUUuV2ViR0xSZW5kZXJlcih7IGNhbnZhcywgYW50aWFsaWFzOiB0cnVlLCBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyB9KTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFBpeGVsUmF0aW8oTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMikpO1xuICAgIHRoaXMucmVuZGVyZXIub3V0cHV0Q29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmcgPSBUSFJFRS5BQ0VTRmlsbWljVG9uZU1hcHBpbmc7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZ0V4cG9zdXJlID0gMS4wODtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC5lbmFibGVkID0gdHJ1ZTtcbiAgICB0aGlzLnJlbmRlcmVyLnNoYWRvd01hcC50eXBlID0gVEhSRUUuUENGU2hhZG93TWFwO1xuXG4gICAgdGhpcy5zY2VuZSA9IG5ldyBUSFJFRS5TY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUuYmFja2dyb3VuZCA9IG5ldyBUSFJFRS5Db2xvcigweDFmMTAwOCk7XG4gICAgdGhpcy5zY2VuZS5mb2cgPSBuZXcgVEhSRUUuRm9nRXhwMigweDFmMTAwOCwgMC4wMTUpO1xuXG4gICAgY29uc3QgcG1yZW0gPSBuZXcgVEhSRUUuUE1SRU1HZW5lcmF0b3IodGhpcy5yZW5kZXJlcik7XG4gICAgdGhpcy5zY2VuZS5lbnZpcm9ubWVudCA9IHBtcmVtLmZyb21TY2VuZShuZXcgUm9vbUVudmlyb25tZW50KCksIDAuMDQpLnRleHR1cmU7XG4gICAgdGhpcy5zY2VuZS5lbnZpcm9ubWVudEludGVuc2l0eSA9IDAuNTU7XG4gICAgcG1yZW0uZGlzcG9zZSgpO1xuXG4gICAgdGhpcy5jYW1lcmEgPSBuZXcgVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmEoNDIsIHdpbmRvdy5pbm5lcldpZHRoIC8gd2luZG93LmlubmVySGVpZ2h0LCAwLjEsIDEwMCk7XG4gICAgdGhpcy5yZXNldENhbWVyYSh0cnVlKTtcblxuICAgIHRoaXMuY29udHJvbHMgPSBuZXcgT3JiaXRDb250cm9scyh0aGlzLmNhbWVyYSwgY2FudmFzKTtcbiAgICB0aGlzLmNvbnRyb2xzLmVuYWJsZURhbXBpbmcgPSB0cnVlO1xuICAgIHRoaXMuY29udHJvbHMuZGFtcGluZ0ZhY3RvciA9IDAuMDc7XG4gICAgdGhpcy5jb250cm9scy5taW5EaXN0YW5jZSA9IDguNTtcbiAgICB0aGlzLmNvbnRyb2xzLm1heERpc3RhbmNlID0gMjYuMDtcbiAgICB0aGlzLmNvbnRyb2xzLm1pblBvbGFyQW5nbGUgPSAwLjE0O1xuICAgIHRoaXMuY29udHJvbHMubWF4UG9sYXJBbmdsZSA9IDEuMjg7XG4gICAgdGhpcy5jb250cm9scy50YXJnZXQuc2V0KDEuMiwgMC4zNSwgMC4yNSk7XG5cbiAgICB0aGlzLnNldHVwTGlnaHRpbmcoKTtcbiAgICB0aGlzLmJ1aWxkVGFibGVBbmRCb2FyZCgpO1xuICAgIHRoaXMuYnVpbGREaWNlVHJheSgpO1xuXG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5wYXduR3JvdXApO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMucGFydGljbGVHcm91cCk7XG5cbiAgICAvLyBEZXN0aW5hdGlvbiBzcXVhcmUgZ2xvd2luZyByaW5nXG4gICAgY29uc3QgZGVzdEdlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoMC4yOCwgMC40MiwgMzIpO1xuICAgIGRlc3RHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIHRoaXMuZGVzdE1hcmtlck1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHg1MmUwN2EsXG4gICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgIG9wYWNpdHk6IDAuOSxcbiAgICAgIHNpZGU6IFRIUkVFLkRvdWJsZVNpZGUsXG4gICAgfSk7XG4gICAgdGhpcy5kZXN0TWFya2VyID0gbmV3IFRIUkVFLk1lc2goZGVzdEdlbywgdGhpcy5kZXN0TWFya2VyTWF0KTtcbiAgICB0aGlzLmRlc3RNYXJrZXIudmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuZGVzdE1hcmtlci5wb3NpdGlvbi55ID0gQk9BUkRfU1VSRkFDRV9ZICsgMC4wMztcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRlc3RNYXJrZXIpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4gdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGUpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlckRvd25Qb3Muc2V0KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9KTtcblxuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICB0aGlzLnVwZGF0ZUhvdmVyKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9KTtcblxuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCAoZSkgPT4ge1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZS5jbGllbnRYIC0gdGhpcy5wb2ludGVyRG93blBvcy54LCBlLmNsaWVudFkgLSB0aGlzLnBvaW50ZXJEb3duUG9zLnkpO1xuICAgICAgaWYgKGRpc3QgPCA4KSB7XG4gICAgICAgIHRoaXMuaGFuZGxlQ2xpY2soZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGxvYWRNb2RlbHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgbG9hZGVyID0gbmV3IEdMVEZMb2FkZXIoKTtcbiAgICBjb25zdCBbcGF3bkdsdGYsIGRpZUdsdGYsIGZyYW1lR2x0Zl0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL3Bhd24uZ2xiJyksXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2RoYXlha2F0dGFpLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9ib2FyZF9mcmFtZS5nbGInKSxcbiAgICBdKTtcblxuICAgIHRoaXMucGF3blRlbXBsYXRlID0gcGF3bkdsdGYuc2NlbmU7XG4gICAgdGhpcy5kaWVUZW1wbGF0ZSA9IGRpZUdsdGYuc2NlbmU7XG5cbiAgICAvLyBBZGQgY2FydmVkIHdvb2RlbiBib2FyZCBmcmFtZVxuICAgIGNvbnN0IGZyYW1lID0gZnJhbWVHbHRmLnNjZW5lO1xuICAgIGZyYW1lLnRyYXZlcnNlKChjaGlsZCkgPT4ge1xuICAgICAgaWYgKChjaGlsZCBhcyBUSFJFRS5NZXNoKS5pc01lc2gpIHtcbiAgICAgICAgY29uc3QgbSA9IGNoaWxkIGFzIFRIUkVFLk1lc2g7XG4gICAgICAgIG0uY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICAgIG0ucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICAgIGlmIChtLm5hbWUuaW5jbHVkZXMoJ0JvYXJkUGxpbnRoJykpIHtcbiAgICAgICAgICBtLm1hdGVyaWFsID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgICAgICAgIGNvbG9yOiAweDNhMTgwYSxcbiAgICAgICAgICAgIHJvdWdobmVzczogMC40NixcbiAgICAgICAgICAgIG1ldGFsbmVzczogMC4wNixcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuc2NlbmUuYWRkKGZyYW1lKTtcblxuICAgIC8vIFNwYXduIHRoZSAyIHBoeXNpY2FsIDNEIGJyYXNzIGRoYXlha2F0dGFpIGRpY2UgaW4gdGhlIHZlbHZldCB0cmF5XG4gICAgdGhpcy5kaWVNZXNoQSA9IHRoaXMuY2xvbmVEaWUoKTtcbiAgICB0aGlzLmRpZU1lc2hCID0gdGhpcy5jbG9uZURpZSgpO1xuICAgIHRoaXMuZGllTWVzaEEucG9zaXRpb24uc2V0KFRSQVlfQ0VOVEVSLngsIFRSQVlfQ0VOVEVSLnkgKyAwLjI4LCBUUkFZX0NFTlRFUi56IC0gMC41NSk7XG4gICAgdGhpcy5kaWVNZXNoQS5yb3RhdGlvbi5zZXQoTWF0aC5QSSAvIDIsIDAuMTQsIDApO1xuICAgIHRoaXMuZGllTWVzaEIucG9zaXRpb24uc2V0KFRSQVlfQ0VOVEVSLngsIFRSQVlfQ0VOVEVSLnkgKyAwLjI4LCBUUkFZX0NFTlRFUi56ICsgMC41NSk7XG4gICAgdGhpcy5kaWVNZXNoQi5yb3RhdGlvbi5zZXQoTWF0aC5QSSwgLTAuMTgsIDApO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZGllTWVzaEEpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZGllTWVzaEIpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9uZURpZSgpOiBUSFJFRS5Hcm91cCB7XG4gICAgY29uc3QgY2xvbmUgPSB0aGlzLmRpZVRlbXBsYXRlIS5jbG9uZSh0cnVlKTtcbiAgICBjbG9uZS5zY2FsZS5zZXRTY2FsYXIoMS4wMik7XG4gICAgY2xvbmUudHJhdmVyc2UoKGNoaWxkKSA9PiB7XG4gICAgICBpZiAoKGNoaWxkIGFzIFRIUkVFLk1lc2gpLmlzTWVzaCkge1xuICAgICAgICBjaGlsZC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgY2hpbGQucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB9XG4gICAgfSk7XG4gICAgcmV0dXJuIGNsb25lO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cExpZ2h0aW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IGhlbWkgPSBuZXcgVEhSRUUuSGVtaXNwaGVyZUxpZ2h0KDB4ZmZmMWQ2LCAweDNiMjAxMCwgMS4zNSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoaGVtaSk7XG5cbiAgICBjb25zdCBrZXkgPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgweGZmZTFhZCwgMi43NSk7XG4gICAga2V5LnBvc2l0aW9uLnNldCg3LjUsIDE2LjUsIDkuNSk7XG4gICAga2V5LmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIGtleS5zaGFkb3cubWFwU2l6ZS5zZXQoMjA0OCwgMjA0OCk7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEubmVhciA9IDI7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEuZmFyID0gMzY7XG4gICAgY29uc3QgZCA9IDEzLjU7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEubGVmdCA9IC1kO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLnJpZ2h0ID0gZDtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS50b3AgPSBkO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLmJvdHRvbSA9IC1kO1xuICAgIGtleS5zaGFkb3cuYmlhcyA9IC0wLjAwMDU7XG4gICAgdGhpcy5zY2VuZS5hZGQoa2V5KTtcblxuICAgIGNvbnN0IHJpbSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KDB4ZmZiODY2LCAwLjk1KTtcbiAgICByaW0ucG9zaXRpb24uc2V0KC0xMCwgOSwgLTgpO1xuICAgIHRoaXMuc2NlbmUuYWRkKHJpbSk7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBwb29sIGxpZ2h0IG92ZXIgdGhlIHZlbHZldCBkaWNlIHRyYXlcbiAgICBjb25zdCB0cmF5TGlnaHQgPSBuZXcgVEhSRUUuUG9pbnRMaWdodCgweGZmZDc4YSwgMTQsIDEwLCAyKTtcbiAgICB0cmF5TGlnaHQucG9zaXRpb24uc2V0KFRSQVlfQ0VOVEVSLngsIDMuNiwgVFJBWV9DRU5URVIueik7XG4gICAgdGhpcy5zY2VuZS5hZGQodHJheUxpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUYWJsZUFuZEJvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IHRleExvYWRlciA9IG5ldyBUSFJFRS5UZXh0dXJlTG9hZGVyKCk7XG5cbiAgICAvLyBSaWNoIGNhcnZlZCByb3Nld29vZCB0YWJsZXRvcFxuICAgIGNvbnN0IHRhYmxlVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy90YWJsZV93b29kLnBuZycpO1xuICAgIHRhYmxlVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0YWJsZVRleC53cmFwUyA9IFRIUkVFLlJlcGVhdFdyYXBwaW5nO1xuICAgIHRhYmxlVGV4LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGFibGVUZXgucmVwZWF0LnNldCgzLCAzKTtcbiAgICB0YWJsZVRleC5hbmlzb3Ryb3B5ID0gODtcblxuICAgIGNvbnN0IHRhYmxlR2VvID0gbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoNDYsIDQ2KTtcbiAgICB0YWJsZUdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgY29uc3QgdGFibGVNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiB0YWJsZVRleCxcbiAgICAgIHJvdWdobmVzczogMC41MixcbiAgICAgIG1ldGFsbmVzczogMC4wNSxcbiAgICB9KTtcbiAgICBjb25zdCB0YWJsZU1lc2ggPSBuZXcgVEhSRUUuTWVzaCh0YWJsZUdlbywgdGFibGVNYXQpO1xuICAgIHRhYmxlTWVzaC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0YWJsZU1lc2gucG9zaXRpb24ueSA9IC0wLjAxO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRhYmxlTWVzaCk7XG5cbiAgICAvLyBSb3lhbCBJdm9yeSAmIEdvbGQgQm9hcmQgdG9wIHRleHR1cmVcbiAgICBjb25zdCBib2FyZFRleCA9IHRleExvYWRlci5sb2FkKCdhc3NldHMvdGV4dHVyZXMvYm9hcmRfdG9wLnBuZycpO1xuICAgIGJvYXJkVGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICBib2FyZFRleC5hbmlzb3Ryb3B5ID0gODtcblxuICAgIGNvbnN0IGJvYXJkR2VvID0gbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoQk9BUkRfU0laRSwgQk9BUkRfU0laRSk7XG4gICAgYm9hcmRHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IGJvYXJkTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogYm9hcmRUZXgsXG4gICAgICByb3VnaG5lc3M6IDAuNDQsXG4gICAgICBtZXRhbG5lc3M6IDAuMDgsXG4gICAgfSk7XG4gICAgY29uc3QgYm9hcmRNZXNoID0gbmV3IFRIUkVFLk1lc2goYm9hcmRHZW8sIGJvYXJkTWF0KTtcbiAgICBib2FyZE1lc2gucG9zaXRpb24ueSA9IEJPQVJEX1NVUkZBQ0VfWTtcbiAgICBib2FyZE1lc2gucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5hZGQoYm9hcmRNZXNoKTtcblxuICAgIC8vIFJhaXNlZCAzRCBnb2xkZW4gY2VudGVyIGRvbWUgc3R1ZCBpbiB0aGUgbWlkZGxlIG9mIHRoZSBWZWVkdVxuICAgIGNvbnN0IHN0dWRHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC4yNCwgMjQsIDE2LCAwLCBNYXRoLlBJICogMiwgMCwgTWF0aC5QSSAqIDAuNTUpO1xuICAgIGNvbnN0IHN0dWRNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4ZThiOTQ4LFxuICAgICAgbWV0YWxuZXNzOiAwLjkyLFxuICAgICAgcm91Z2huZXNzOiAwLjE4LFxuICAgIH0pO1xuICAgIGNvbnN0IHN0dWQgPSBuZXcgVEhSRUUuTWVzaChzdHVkR2VvLCBzdHVkTWF0KTtcbiAgICBzdHVkLnBvc2l0aW9uLnNldCgwLCBCT0FSRF9TVVJGQUNFX1kgLSAwLjAyLCAwKTtcbiAgICBzdHVkLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHN0dWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERpY2VUcmF5KCk6IHZvaWQge1xuICAgIGNvbnN0IHRyYXlHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIHRyYXlHcm91cC5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgMCwgVFJBWV9DRU5URVIueik7XG5cbiAgICBjb25zdCB3b29kTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDNiMWIwZCxcbiAgICAgIHJvdWdobmVzczogMC4zOCxcbiAgICAgIG1ldGFsbmVzczogMC4wOCxcbiAgICB9KTtcbiAgICBjb25zdCB2ZWx2ZXRNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4MTAyOTY2LFxuICAgICAgcm91Z2huZXNzOiAwLjkyLFxuICAgICAgbWV0YWxuZXNzOiAwLjAyLFxuICAgIH0pO1xuICAgIGNvbnN0IGJyYXNzTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweGUzYjQ0YyxcbiAgICAgIG1ldGFsbmVzczogMC45MixcbiAgICAgIHJvdWdobmVzczogMC4yMixcbiAgICB9KTtcblxuICAgIC8vIEJhc2UgYm94XG4gICAgY29uc3QgYmFzZSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgyLjksIDAuMjIsIDMuMyksIHdvb2RNYXQpO1xuICAgIGJhc2UucG9zaXRpb24ueSA9IDAuMTE7XG4gICAgYmFzZS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBiYXNlLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRyYXlHcm91cC5hZGQoYmFzZSk7XG5cbiAgICAvLyBWZWx2ZXQgY3VzaGlvbiBmbG9vclxuICAgIGNvbnN0IHZlbHZldCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgyLjQ1LCAwLjA2LCAyLjg1KSwgdmVsdmV0TWF0KTtcbiAgICB2ZWx2ZXQucG9zaXRpb24ueSA9IDAuMjM7XG4gICAgdmVsdmV0LnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRyYXlHcm91cC5hZGQodmVsdmV0KTtcbiAgICB0aGlzLnRyYXlIaXRib3ggPSB2ZWx2ZXQ7XG5cbiAgICAvLyBSYWlzZWQgd29vZCByaW0gcmFpbHNcbiAgICBjb25zdCByYWlsSCA9IDAuMzY7XG4gICAgY29uc3QgcmFpbFQgPSAwLjIyO1xuICAgIGNvbnN0IHJhaWxzOiBBcnJheTxbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICBbMCwgLTEuNTQsIDIuOSwgcmFpbFRdLFxuICAgICAgWzAsIDEuNTQsIDIuOSwgcmFpbFRdLFxuICAgICAgWy0xLjM0LCAwLCByYWlsVCwgMi44Nl0sXG4gICAgICBbMS4zNCwgMCwgcmFpbFQsIDIuODZdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbcngsIHJ6LCBydywgcmRdIG9mIHJhaWxzKSB7XG4gICAgICBjb25zdCByYWlsID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLkJveEdlb21ldHJ5KHJ3LCByYWlsSCwgcmQpLCB3b29kTWF0KTtcbiAgICAgIHJhaWwucG9zaXRpb24uc2V0KHJ4LCByYWlsSCAqIDAuNSwgcnopO1xuICAgICAgcmFpbC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgIHJhaWwucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgICB0cmF5R3JvdXAuYWRkKHJhaWwpO1xuICAgIH1cblxuICAgIC8vIDQgQnJhc3MgY29ybmVyIHN0dWRzIG9uIHRyYXlcbiAgICBmb3IgKGNvbnN0IHN4IG9mIFstMS4zNCwgMS4zNF0pIHtcbiAgICAgIGZvciAoY29uc3Qgc3ogb2YgWy0xLjU0LCAxLjU0XSkge1xuICAgICAgICBjb25zdCBwaW4gPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC4wOSwgMTIsIDEwKSwgYnJhc3NNYXQpO1xuICAgICAgICBwaW4ucG9zaXRpb24uc2V0KHN4LCByYWlsSCArIDAuMDIsIHN6KTtcbiAgICAgICAgdHJheUdyb3VwLmFkZChwaW4pO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc2NlbmUuYWRkKHRyYXlHcm91cCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGl0bGVNb2RlKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNUaXRsZU9yYml0ID0gYWN0aXZlO1xuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICB0aGlzLnJlc2V0Q2FtZXJhKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVzZXRDYW1lcmEoaW5zdGFudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgYXNwZWN0ID0gd2luZG93LmlubmVyV2lkdGggLyBNYXRoLm1heCh3aW5kb3cuaW5uZXJIZWlnaHQsIDEpO1xuICAgIGNvbnN0IGlzTmFycm93ID0gYXNwZWN0IDwgMS4xNTtcbiAgICBjb25zdCB0YXJnZXRYID0gaXNOYXJyb3cgPyAwLjUgOiAxLjU1O1xuICAgIGNvbnN0IGNhbVBvcyA9IGlzTmFycm93XG4gICAgICA/IG5ldyBUSFJFRS5WZWN0b3IzKDAuNSwgMTkuNSwgMTUuMilcbiAgICAgIDogbmV3IFRIUkVFLlZlY3RvcjMoMi40LCAxNS44LCAxMy4wKTtcblxuICAgIGlmIChpbnN0YW50IHx8ICF0aGlzLmNvbnRyb2xzKSB7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KGNhbVBvcyk7XG4gICAgICBpZiAodGhpcy5jb250cm9scykge1xuICAgICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQodGFyZ2V0WCwgMC4zNSwgMC4zNSk7XG4gICAgICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmNvcHkoY2FtUG9zKTtcbiAgICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCh0YXJnZXRYLCAwLjM1LCAwLjM1KTtcbiAgICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KHdpbmRvdy5pbm5lckhlaWdodCwgMSk7XG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gdyAvIGg7XG4gICAgdGhpcy5jYW1lcmEudXBkYXRlUHJvamVjdGlvbk1hdHJpeCgpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0U2l6ZSh3LCBoLCBmYWxzZSk7XG4gIH1cblxuICAvKipcbiAgICogUmVidWlsZHMgYWxsIDNEIGdlbXN0b25lIHBhd25zIGZvciBhIG5ldyBtYXRjaC5cbiAgICovXG4gIHB1YmxpYyBzeW5jTmV3TWF0Y2goc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIC8vIENsZWFyIHByZXZpb3VzIHBhd25zXG4gICAgZm9yIChjb25zdCBwdiBvZiB0aGlzLnBhd25zLnZhbHVlcygpKSB7XG4gICAgICB0aGlzLnBhd25Hcm91cC5yZW1vdmUocHYucm9vdCk7XG4gICAgfVxuICAgIHRoaXMucGF3bnMuY2xlYXIoKTtcblxuICAgIGlmICghdGhpcy5wYXduVGVtcGxhdGUpIHJldHVybjtcblxuICAgIGZvciAoY29uc3QgcGllY2Ugb2Ygc3RhdGUucGllY2VzKSB7XG4gICAgICBjb25zdCBwbGF5ZXIgPSBzdGF0ZS5wbGF5ZXJzW3BpZWNlLnBsYXllckluZGV4XTtcbiAgICAgIGNvbnN0IHBhbCA9IEdFTV9QQUxFVFRFU1twbGF5ZXIuZ2VtXTtcblxuICAgICAgY29uc3QgZ2VtTWF0ID0gbmV3IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6IG5ldyBUSFJFRS5Db2xvcihwYWwuaGV4KSxcbiAgICAgICAgZW1pc3NpdmU6IG5ldyBUSFJFRS5Db2xvcihwYWwuZW1pc3NpdmUpLFxuICAgICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC40NSxcbiAgICAgICAgcm91Z2huZXNzOiBwYWwucm91Z2huZXNzLFxuICAgICAgICBtZXRhbG5lc3M6IHBhbC5tZXRhbG5lc3MsXG4gICAgICAgIGNsZWFyY29hdDogMS4wLFxuICAgICAgICBjbGVhcmNvYXRSb3VnaG5lc3M6IDAuMDYsXG4gICAgICB9KTtcblxuICAgICAgY29uc3Qgcm9vdCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgICAgcm9vdC51c2VyRGF0YS5waWVjZUlkID0gcGllY2UuaWQ7XG5cbiAgICAgIGNvbnN0IG1ha2VTdWJQYXduID0gKHNjYWxlOiBudW1iZXIpOiBUSFJFRS5Hcm91cCA9PiB7XG4gICAgICAgIGNvbnN0IGNsb25lID0gdGhpcy5wYXduVGVtcGxhdGUhLmNsb25lKHRydWUpO1xuICAgICAgICBjbG9uZS5zY2FsZS5zZXRTY2FsYXIoc2NhbGUpO1xuICAgICAgICBjbG9uZS50cmF2ZXJzZSgoY2hpbGQpID0+IHtcbiAgICAgICAgICBpZiAoKGNoaWxkIGFzIFRIUkVFLk1lc2gpLmlzTWVzaCkge1xuICAgICAgICAgICAgY29uc3QgbSA9IGNoaWxkIGFzIFRIUkVFLk1lc2g7XG4gICAgICAgICAgICBtLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICAgICAgbS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgICAgIG0udXNlckRhdGEucGllY2VJZCA9IHBpZWNlLmlkO1xuICAgICAgICAgICAgaWYgKG0ubmFtZS5pbmNsdWRlcygnR2VtJykpIHtcbiAgICAgICAgICAgICAgbS5tYXRlcmlhbCA9IGdlbU1hdDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm4gY2xvbmU7XG4gICAgICB9O1xuXG4gICAgICBjb25zdCBwcmltYXJ5TWVzaCA9IG1ha2VTdWJQYXduKDAuNzYpO1xuICAgICAgcm9vdC5hZGQocHJpbWFyeU1lc2gpO1xuXG4gICAgICAvLyBKb2R1IHR3aW4gKGhpZGRlbiB1bmxlc3MgcGllY2UuaXNKb2R1KVxuICAgICAgY29uc3Qgam9kdVR3aW4gPSBtYWtlU3ViUGF3bigwLjY4KTtcbiAgICAgIGpvZHVUd2luLnBvc2l0aW9uLnNldCgwLjI0LCAwLCAwLjA0KTtcbiAgICAgIGpvZHVUd2luLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHJvb3QuYWRkKGpvZHVUd2luKTtcblxuICAgICAgLy8gR29sZGVuIEpvZHUgbGluayBwZWRlc3RhbCByaW5nXG4gICAgICBjb25zdCBqb2R1UmluZ0dlbyA9IG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KDAuMzIsIDAuMDM4LCAxMiwgMjgpO1xuICAgICAgam9kdVJpbmdHZW8ucm90YXRlWChNYXRoLlBJIC8gMik7XG4gICAgICBjb25zdCBqb2R1UmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmZDI2MixcbiAgICAgICAgbWV0YWxuZXNzOiAwLjkyLFxuICAgICAgICByb3VnaG5lc3M6IDAuMTgsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGpvZHVSaW5nID0gbmV3IFRIUkVFLk1lc2goam9kdVJpbmdHZW8sIGpvZHVSaW5nTWF0KTtcbiAgICAgIGpvZHVSaW5nLnBvc2l0aW9uLnNldCgwLjA1LCAwLjA0LCAwKTtcbiAgICAgIGpvZHVSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHJvb3QuYWRkKGpvZHVSaW5nKTtcblxuICAgICAgLy8gUGF6aGEga2FhaSByaXBlIGdvbGRlbiBjaGFybSBvcmJcbiAgICAgIGNvbnN0IHBhemhhR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDAuMDg1LCAxNCwgMTIpO1xuICAgICAgY29uc3QgcGF6aGFNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmM4MzAsXG4gICAgICAgIGVtaXNzaXZlOiAweGZmOTkwMCxcbiAgICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuODUsXG4gICAgICAgIHJvdWdobmVzczogMC4yLFxuICAgICAgICBtZXRhbG5lc3M6IDAuNCxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgcGF6aGFCYWRnZSA9IG5ldyBUSFJFRS5NZXNoKHBhemhhR2VvLCBwYXpoYU1hdCk7XG4gICAgICBwYXpoYUJhZGdlLnBvc2l0aW9uLnNldCgwLjIyLCAwLjkyLCAwKTtcbiAgICAgIHBhemhhQmFkZ2UudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQocGF6aGFCYWRnZSk7XG5cbiAgICAgIC8vIENsaWNrYWJsZSBoaWdobGlnaHQgcmluZ1xuICAgICAgY29uc3QgcmluZ0dlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoMC4yOCwgMC4zOSwgMjgpO1xuICAgICAgcmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgICBjb25zdCByaW5nTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6IDB4ZmZlMDc0LFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC45MixcbiAgICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgIH0pO1xuICAgICAgY29uc3Qgc2VsZWN0UmluZyA9IG5ldyBUSFJFRS5NZXNoKHJpbmdHZW8sIHJpbmdNYXQpO1xuICAgICAgc2VsZWN0UmluZy5wb3NpdGlvbi55ID0gMC4wMjU7XG4gICAgICBzZWxlY3RSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHJvb3QuYWRkKHNlbGVjdFJpbmcpO1xuXG4gICAgICB0aGlzLnBhd25Hcm91cC5hZGQocm9vdCk7XG5cbiAgICAgIGNvbnN0IHBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKDAsIEJPQVJEX1NVUkZBQ0VfWSwgMCk7XG4gICAgICB0aGlzLnBhd25zLnNldChwaWVjZS5pZCwge1xuICAgICAgICBwaWVjZUlkOiBwaWVjZS5pZCxcbiAgICAgICAgcGxheWVySW5kZXg6IHBpZWNlLnBsYXllckluZGV4LFxuICAgICAgICByb290LFxuICAgICAgICBwcmltYXJ5TWVzaCxcbiAgICAgICAgam9kdVR3aW4sXG4gICAgICAgIGpvZHVSaW5nLFxuICAgICAgICBwYXpoYUJhZGdlLFxuICAgICAgICBzZWxlY3RSaW5nLFxuICAgICAgICBnZW1NYXQsXG4gICAgICAgIGN1cnJlbnRQb3M6IHBvcy5jbG9uZSgpLFxuICAgICAgICBzdGFydFBvczogcG9zLmNsb25lKCksXG4gICAgICAgIHRhcmdldFBvczogcG9zLmNsb25lKCksXG4gICAgICAgIGFuaW1UaW1lOiAxLFxuICAgICAgICBhbmltRHVyYXRpb246IDAuMzUsXG4gICAgICAgIGFuaW1BcmNIZWlnaHQ6IDAuNyxcbiAgICAgICAgaXNWYWxpZFRhcmdldDogZmFsc2UsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNCb2FyZFN0YXRlKHN0YXRlLCBbXSwgdHJ1ZSk7XG4gIH1cblxuICAvKipcbiAgICogU3luY2hyb25pemVzIGFsbCBwYXduIHBvc2l0aW9ucywgSm9kdSB2aXN1YWxzLCBQYXpoYSBrYWFpIGJhZGdlcywgYW5kIHZhbGlkIG1vdmUgcmluZ3MuXG4gICAqL1xuICBwdWJsaWMgc3luY0JvYXJkU3RhdGUoc3RhdGU6IEdhbWVTdGF0ZSwgdmFsaWRNb3ZlczogTW92ZU9wdGlvbltdLCBpbnN0YW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTdGF0ZSA9IHN0YXRlO1xuICAgIHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdmFsaWRNb3Zlcykge1xuICAgICAgdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5zZXQobS5waWVjZUlkLCBtKTtcbiAgICB9XG5cbiAgICAvLyBHcm91cCB2aXNpYmxlIHBpZWNlcyBieSB2aXN1YWwgY2VsbCBrZXkgc28gY28tbG9jYXRlZCBwYXducyBmYW4gb3V0IG5lYXRseVxuICAgIGNvbnN0IGNlbGxHcm91cHMgPSBuZXcgTWFwPHN0cmluZywgUGllY2VbXT4oKTtcbiAgICBjb25zdCB2ZWVkdUNvdW50cyA9IG5ldyBNYXA8bnVtYmVyLCBudW1iZXI+KCk7XG4gICAgY29uc3QgZmluaXNoQ291bnRzID0gbmV3IE1hcDxudW1iZXIsIG51bWJlcj4oKTtcblxuICAgIGZvciAoY29uc3QgcGMgb2Ygc3RhdGUucGllY2VzKSB7XG4gICAgICBjb25zdCBwdiA9IHRoaXMucGF3bnMuZ2V0KHBjLmlkKTtcbiAgICAgIGlmICghcHYpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAocGMubWVyZ2VkKSB7XG4gICAgICAgIHB2LnJvb3QudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICBwdi5pc1ZhbGlkVGFyZ2V0ID0gZmFsc2U7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcHYucm9vdC52aXNpYmxlID0gdHJ1ZTtcblxuICAgICAgLy8gVXBkYXRlIEpvZHUgYXBwZWFyYW5jZVxuICAgICAgaWYgKHBjLmlzSm9kdSkge1xuICAgICAgICBwdi5wcmltYXJ5TWVzaC5zY2FsZS5zZXRTY2FsYXIoMC42OCk7XG4gICAgICAgIHB2LnByaW1hcnlNZXNoLnBvc2l0aW9uLnNldCgtMC4xNiwgMCwgLTAuMDMpO1xuICAgICAgICBwdi5qb2R1VHdpbi5wb3NpdGlvbi5zZXQoMC4xNiwgMCwgMC4wMyk7XG4gICAgICAgIHB2LmpvZHVUd2luLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBwdi5qb2R1UmluZy52aXNpYmxlID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHB2LnByaW1hcnlNZXNoLnNjYWxlLnNldFNjYWxhcigwLjc2KTtcbiAgICAgICAgcHYucHJpbWFyeU1lc2gucG9zaXRpb24uc2V0KDAsIDAsIDApO1xuICAgICAgICBwdi5qb2R1VHdpbi52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIHB2LmpvZHVSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gUGF6aGEga2FhaSBiYWRnZSAobmVhcmluZyB2aWN0b3J5KVxuICAgICAgcHYucGF6aGFCYWRnZS52aXNpYmxlID0gcGMuc3RlcCA+PSBTVEVQX1BBWkhBX0tBQUkgJiYgcGMuc3RlcCA8IFNURVBfUEFaSFVUSEFMO1xuXG4gICAgICAvLyBWYWxpZCBtb3ZlIHJpbmdcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuZ2V0KHBjLmlkKTtcbiAgICAgIHB2LmlzVmFsaWRUYXJnZXQgPSAhIXRhcmdldDtcbiAgICAgIHB2LnNlbGVjdFJpbmcudmlzaWJsZSA9ICEhdGFyZ2V0ICYmIHRhcmdldC5oaWdobGlnaHQ7XG5cbiAgICAgIGlmIChwYy5zdGVwID09PSBTVEVQX1ZFRURVKSB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSB2ZWVkdUNvdW50cy5nZXQocGMucGxheWVySW5kZXgpID8/IDA7XG4gICAgICAgIHZlZWR1Q291bnRzLnNldChwYy5wbGF5ZXJJbmRleCwgc2xvdCArIDEpO1xuICAgICAgICBjb25zdCBzaWRlID0gc3RhdGUucGxheWVyc1twYy5wbGF5ZXJJbmRleF0uc2lkZTtcbiAgICAgICAgY29uc3Qgd3AgPSBnZXRTdGVwV29ybGRQb3Moc2lkZSwgU1RFUF9WRUVEVSwgc2xvdCk7XG4gICAgICAgIHRoaXMuc2V0UGF3blRhcmdldChwdiwgd3AueCwgQk9BUkRfU1VSRkFDRV9ZLCB3cC56LCBpbnN0YW50LCAxLjMpO1xuICAgICAgfSBlbHNlIGlmIChwYy5zdGVwID09PSBTVEVQX1BBWkhVVEhBTCkge1xuICAgICAgICBjb25zdCBzbG90ID0gZmluaXNoQ291bnRzLmdldChwYy5wbGF5ZXJJbmRleCkgPz8gMDtcbiAgICAgICAgZmluaXNoQ291bnRzLnNldChwYy5wbGF5ZXJJbmRleCwgc2xvdCArIChwYy5pc0pvZHUgPyAyIDogMSkpO1xuICAgICAgICBjb25zdCBzaWRlID0gc3RhdGUucGxheWVyc1twYy5wbGF5ZXJJbmRleF0uc2lkZTtcbiAgICAgICAgY29uc3Qgd3AgPSBnZXRTdGVwV29ybGRQb3Moc2lkZSwgU1RFUF9QQVpIVVRIQUwsIHNsb3QpO1xuICAgICAgICB0aGlzLnNldFBhd25UYXJnZXQocHYsIHdwLngsIEJPQVJEX1NVUkZBQ0VfWSwgd3AueiwgaW5zdGFudCwgMS41KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNpZGUgPSBzdGF0ZS5wbGF5ZXJzW3BjLnBsYXllckluZGV4XS5zaWRlO1xuICAgICAgICAvLyBEb2trdSBpcyB2aXN1YWxseSBwZXItcGxheWVyIGNvcm5lciBldmVuIHRob3VnaCBsb2dpY2FsbHkgc2hhcmVkXG4gICAgICAgIGNvbnN0IHZpc0tleSA9IHBjLnN0ZXAgPT09IFNURVBfRE9LS1UgPyBgRE9LS1VfVklTXyR7c2lkZX1gIDogZ2V0U3F1YXJlS2V5KHNpZGUsIHBjLnN0ZXApO1xuICAgICAgICBjb25zdCBsaXN0ID0gY2VsbEdyb3Vwcy5nZXQodmlzS2V5KSA/PyBbXTtcbiAgICAgICAgbGlzdC5wdXNoKHBjKTtcbiAgICAgICAgY2VsbEdyb3Vwcy5zZXQodmlzS2V5LCBsaXN0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBGYW4gb3V0IGNvLWxvY2F0ZWQgcGllY2VzIG9uIGJvYXJkIHNxdWFyZXNcbiAgICBmb3IgKGNvbnN0IGxpc3Qgb2YgY2VsbEdyb3Vwcy52YWx1ZXMoKSkge1xuICAgICAgY29uc3QgbiA9IGxpc3QubGVuZ3RoO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgICAgY29uc3QgcGMgPSBsaXN0W2ldO1xuICAgICAgICBjb25zdCBwdiA9IHRoaXMucGF3bnMuZ2V0KHBjLmlkKSE7XG4gICAgICAgIGNvbnN0IHNpZGUgPSBzdGF0ZS5wbGF5ZXJzW3BjLnBsYXllckluZGV4XS5zaWRlO1xuICAgICAgICBjb25zdCBiYXNlID0gZ2V0U3RlcFdvcmxkUG9zKHNpZGUsIHBjLnN0ZXAsIDApO1xuICAgICAgICBsZXQgb3ggPSAwO1xuICAgICAgICBsZXQgb3ogPSAwO1xuICAgICAgICBpZiAobiA9PT0gMikge1xuICAgICAgICAgIG94ID0gKGkgPT09IDAgPyAtMSA6IDEpICogMC4yMjtcbiAgICAgICAgfSBlbHNlIGlmIChuID4gMikge1xuICAgICAgICAgIGNvbnN0IGFuZyA9IChpIC8gbikgKiBNYXRoLlBJICogMjtcbiAgICAgICAgICBjb25zdCByYWQgPSAwLjI0O1xuICAgICAgICAgIG94ID0gTWF0aC5jb3MoYW5nKSAqIHJhZDtcbiAgICAgICAgICBveiA9IE1hdGguc2luKGFuZykgKiByYWQ7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zZXRQYXduVGFyZ2V0KHB2LCBiYXNlLnggKyBveCwgQk9BUkRfU1VSRkFDRV9ZLCBiYXNlLnogKyBveiwgaW5zdGFudCwgMC43Mik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0UGF3blRhcmdldChcbiAgICBwdjogUGF3blZpc3VhbCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHo6IG51bWJlcixcbiAgICBpbnN0YW50OiBib29sZWFuLFxuICAgIGFyY0hlaWdodDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IG5leHQgPSBuZXcgVEhSRUUuVmVjdG9yMyh4LCB5LCB6KTtcbiAgICBpZiAoaW5zdGFudCkge1xuICAgICAgcHYuY3VycmVudFBvcy5jb3B5KG5leHQpO1xuICAgICAgcHYuc3RhcnRQb3MuY29weShuZXh0KTtcbiAgICAgIHB2LnRhcmdldFBvcy5jb3B5KG5leHQpO1xuICAgICAgcHYuYW5pbVRpbWUgPSAxO1xuICAgICAgcHYucm9vdC5wb3NpdGlvbi5jb3B5KG5leHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAocHYudGFyZ2V0UG9zLmRpc3RhbmNlVG9TcXVhcmVkKG5leHQpID4gMC4wMDIpIHtcbiAgICAgIHB2LnN0YXJ0UG9zLmNvcHkocHYuY3VycmVudFBvcyk7XG4gICAgICBwdi50YXJnZXRQb3MuY29weShuZXh0KTtcbiAgICAgIHB2LmFuaW1UaW1lID0gMDtcbiAgICAgIHB2LmFuaW1EdXJhdGlvbiA9IDAuMzQ7XG4gICAgICBwdi5hbmltQXJjSGVpZ2h0ID0gYXJjSGVpZ2h0O1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBQbGF5cyBhIHBoeXNpY2FsIDNEIGJyYXNzIGRoYXlha2F0dGFpIHR1bWJsZSBhbmltYXRpb24gbGFuZGluZyBvbiBleGFjdCBwaXAgZmFjZXMhXG4gICAqL1xuICBwdWJsaWMgYW5pbWF0ZURpY2VSb2xsKHJlc3VsdDogRGljZVJvbGxSZXN1bHQsIG9uQ29tcGxldGU6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZGllTWVzaEEgfHwgIXRoaXMuZGllTWVzaEIpIHtcbiAgICAgIG9uQ29tcGxldGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBmYWNlVG9Sb3RYID0gKHBpcHM6IDAgfCAxIHwgMiB8IDMpOiBudW1iZXIgPT4ge1xuICAgICAgc3dpdGNoIChwaXBzKSB7XG4gICAgICAgIGNhc2UgMDogcmV0dXJuIDA7XG4gICAgICAgIGNhc2UgMTogcmV0dXJuIE1hdGguUEkgLyAyO1xuICAgICAgICBjYXNlIDI6IHJldHVybiBNYXRoLlBJO1xuICAgICAgICBjYXNlIDM6IHJldHVybiAtTWF0aC5QSSAvIDI7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGNvbnN0IHNwaW5zID0gTWF0aC5QSSAqIDY7XG4gICAgdGhpcy5kaWNlQW5pbSA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIGVsYXBzZWQ6IDAsXG4gICAgICBkdXJhdGlvbjogMC43MixcbiAgICAgIHJlc3VsdCxcbiAgICAgIHN0YXJ0UG9zQTogbmV3IFRIUkVFLlZlY3RvcjMoVFJBWV9DRU5URVIueCAtIDAuMywgVFJBWV9DRU5URVIueSArIDIuNSwgVFJBWV9DRU5URVIueiAtIDAuNzUpLFxuICAgICAgZW5kUG9zQTogbmV3IFRIUkVFLlZlY3RvcjMoVFJBWV9DRU5URVIueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjIsIFRSQVlfQ0VOVEVSLnkgKyAwLjI3LCBUUkFZX0NFTlRFUi56IC0gMC41MiksXG4gICAgICBzdGFydFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKFRSQVlfQ0VOVEVSLnggKyAwLjMsIFRSQVlfQ0VOVEVSLnkgKyAyLjcsIFRSQVlfQ0VOVEVSLnogKyAwLjc1KSxcbiAgICAgIGVuZFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKFRSQVlfQ0VOVEVSLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjIyLCBUUkFZX0NFTlRFUi55ICsgMC4yNywgVFJBWV9DRU5URVIueiArIDAuNTIpLFxuICAgICAgdGFyZ2V0Um90WEE6IHNwaW5zICsgZmFjZVRvUm90WChyZXN1bHQuZGllQSksXG4gICAgICB0YXJnZXRSb3RYQjogc3BpbnMgKyBmYWNlVG9Sb3RYKHJlc3VsdC5kaWVCKSxcbiAgICAgIHRhcmdldFJvdFlBOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1LFxuICAgICAgdGFyZ2V0Um90WUI6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDUsXG4gICAgICBvbkNvbXBsZXRlLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgaXNEaWNlQW5pbWF0aW5nKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmRpY2VBbmltLmFjdGl2ZTtcbiAgfVxuXG4gIC8qKiBUcnVlIHdoaWxlIGFueSBwYXduIGlzIHN0aWxsIHNsaWRpbmcgdG8gaXRzIG5ldyBzcXVhcmUuICovXG4gIHB1YmxpYyBpc1Bhd25BbmltYXRpbmcoKTogYm9vbGVhbiB7XG4gICAgZm9yIChjb25zdCBwdiBvZiB0aGlzLnBhd25zLnZhbHVlcygpKSB7XG4gICAgICBpZiAocHYucm9vdC52aXNpYmxlICYmIHB2LmFuaW1UaW1lIDwgMSkgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBTcGF3bnMgYSBnb2xkZW4vcnVieSBjZWxlYnJhdGlvbiBwYXJ0aWNsZSBidXJzdCBhdCBhIGJvYXJkIHNxdWFyZSFcbiAgICovXG4gIHB1YmxpYyBzcGF3bkJ1cnN0QXQoc2lkZTogMCB8IDEgfCAyIHwgMywgc3RlcDogbnVtYmVyLCBjb2xvckhleDogbnVtYmVyLCBjb3VudCA9IDE4KTogdm9pZCB7XG4gICAgY29uc3Qgd3AgPSBnZXRTdGVwV29ybGRQb3Moc2lkZSwgc3RlcCwgMCk7XG4gICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLk9jdGFoZWRyb25HZW9tZXRyeSgwLjA5LCAwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiBjb2xvckhleCwgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDEgfSk7XG4gICAgICBjb25zdCBtZXNoID0gbmV3IFRIUkVFLk1lc2goZ2VvLCBtYXQpO1xuICAgICAgbWVzaC5wb3NpdGlvbi5zZXQod3AueCwgQk9BUkRfU1VSRkFDRV9ZICsgMC40NSwgd3Aueik7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSAxLjQgKyBNYXRoLnJhbmRvbSgpICogMi40O1xuICAgICAgY29uc3QgdmVsID0gbmV3IFRIUkVFLlZlY3RvcjMoTWF0aC5jb3MoYW5nKSAqIHNwZCwgMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNCwgTWF0aC5zaW4oYW5nKSAqIHNwZCk7XG4gICAgICB0aGlzLnBhcnRpY2xlR3JvdXAuYWRkKG1lc2gpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7IG1lc2gsIHZlbCwgbGlmZTogMCwgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0UG9pbnRlck5EQyhjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLnBvaW50ZXIueCA9ICgoY2xpZW50WCAtIHJlY3QubGVmdCkgLyByZWN0LndpZHRoKSAqIDIgLSAxO1xuICAgIHRoaXMucG9pbnRlci55ID0gLSgoY2xpZW50WSAtIHJlY3QudG9wKSAvIHJlY3QuaGVpZ2h0KSAqIDIgKyAxO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3ZlcihjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50U3RhdGUgfHwgdGhpcy5jdXJyZW50U3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuaG92ZXJlZFBpZWNlSWQgPSBudWxsO1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdncmFiJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmdldFBvaW50ZXJOREMoY2xpZW50WCwgY2xpZW50WSk7XG4gICAgdGhpcy5yYXljYXN0ZXIuc2V0RnJvbUNhbWVyYSh0aGlzLnBvaW50ZXIsIHRoaXMuY2FtZXJhKTtcblxuICAgIGNvbnN0IGhpdHMgPSB0aGlzLnJheWNhc3Rlci5pbnRlcnNlY3RPYmplY3RzKHRoaXMucGF3bkdyb3VwLmNoaWxkcmVuLCB0cnVlKTtcbiAgICBsZXQgZm91bmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBoIG9mIGhpdHMpIHtcbiAgICAgIGNvbnN0IHBpZCA9IGgub2JqZWN0LnVzZXJEYXRhPy5waWVjZUlkIGFzIHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChwaWQgJiYgdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5oYXMocGlkKSkge1xuICAgICAgICBmb3VuZElkID0gcGlkO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmhvdmVyZWRQaWVjZUlkID0gZm91bmRJZDtcblxuICAgIGNvbnN0IG1vdmUgPSBmb3VuZElkID8gdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5nZXQoZm91bmRJZCkhIDogbnVsbDtcbiAgICBpZiAoZm91bmRJZCkgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIGlmIChtb3ZlICYmIG1vdmUuaGlnaGxpZ2h0ICYmIG1vdmUudG9TdGVwICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBwbGF5ZXIgPSB0aGlzLmN1cnJlbnRTdGF0ZS5wbGF5ZXJzW3RoaXMuY3VycmVudFN0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleF07XG4gICAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhwbGF5ZXIuc2lkZSwgbW92ZS50b1N0ZXAsIDApO1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnBvc2l0aW9uLnNldCh3cC54LCBCT0FSRF9TVVJGQUNFX1kgKyAwLjAzLCB3cC56KTtcbiAgICAgIGlmIChtb3ZlLndpbGxDdXQpIHtcbiAgICAgICAgdGhpcy5kZXN0TWFya2VyTWF0LmNvbG9yLnNldEhleCgweGZmNGM0Yyk7XG4gICAgICB9IGVsc2UgaWYgKG1vdmUuaXNGaW5pc2gpIHtcbiAgICAgICAgdGhpcy5kZXN0TWFya2VyTWF0LmNvbG9yLnNldEhleCgweGZmZDY1Yyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRlc3RNYXJrZXJNYXQuY29sb3Iuc2V0SGV4KDB4NTJlMDdhKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIGlmIChmb3VuZElkKSByZXR1cm47XG4gICAgICAvLyBDaGVjayBkaWNlIHRyYXkgaG92ZXJcbiAgICAgIGlmICh0aGlzLnRyYXlIaXRib3ggJiYgdGhpcy5jdXJyZW50U3RhdGUucGhhc2UgPT09ICdyb2xsaW5nJykge1xuICAgICAgICBjb25zdCB0cmF5SGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdCh0aGlzLnRyYXlIaXRib3gsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gdHJheUhpdHMubGVuZ3RoID4gMCA/ICdwb2ludGVyJyA6ICdncmFiJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdncmFiJztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNsaWNrKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRTdGF0ZSB8fCB0aGlzLmN1cnJlbnRTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5nZXRQb2ludGVyTkRDKGNsaWVudFgsIGNsaWVudFkpO1xuICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEodGhpcy5wb2ludGVyLCB0aGlzLmNhbWVyYSk7XG5cbiAgICAvLyAxLiBDaGVjayB2YWxpZCBwYXduc1xuICAgIGNvbnN0IHBhd25IaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0cyh0aGlzLnBhd25Hcm91cC5jaGlsZHJlbiwgdHJ1ZSk7XG4gICAgZm9yIChjb25zdCBoIG9mIHBhd25IaXRzKSB7XG4gICAgICBjb25zdCBwaWQgPSBoLm9iamVjdC51c2VyRGF0YT8ucGllY2VJZCBhcyBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAocGlkICYmIHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuaGFzKHBpZCkpIHtcbiAgICAgICAgdGhpcy5vblBpZWNlQ2xpY2tlZD8uKHBpZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBDaGVjayAzRCBkaWNlIHRyYXkgY2xpY2sgd2hlbiBpbiByb2xsaW5nIHBoYXNlXG4gICAgaWYgKHRoaXMudHJheUhpdGJveCAmJiB0aGlzLmN1cnJlbnRTdGF0ZS5waGFzZSA9PT0gJ3JvbGxpbmcnKSB7XG4gICAgICBjb25zdCB0cmF5SGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdCh0aGlzLnRyYXlIaXRib3gsIGZhbHNlKTtcbiAgICAgIGlmICh0cmF5SGl0cy5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMub25EaWNlVHJheUNsaWNrZWQ/LigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gVGFwIG9uIGFuIGVtcHR5IHNwb3Q6IGxldHMgdGhlIGdhbWUgY2xlYXIgYSBzZWxlY3Rpb24gKGFzIGluIHRoZSAyRCBnYW1lKVxuICAgIHRoaXMub25FbXB0eUNsaWNrZWQ/LigpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lQWNjdW0gKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgc2NlbmljIGNhbWVyYSBkcmlmdCBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5pc1RpdGxlT3JiaXQpIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gdGhpcy50aW1lQWNjdW0gKiAwLjE0O1xuICAgICAgY29uc3QgcmFkaXVzID0gMTguMDtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldChNYXRoLnNpbihhbmdsZSkgKiByYWRpdXMsIDEzLjgsIE1hdGguY29zKGFuZ2xlKSAqIHJhZGl1cyk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMC40LCAwLjM1LCAwKTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuXG4gICAgLy8gVXBkYXRlIHBhd24gaG9wIGFuaW1hdGlvbnMgJiB2YWxpZCBoaWdobGlnaHQgcHVsc2VzXG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy50aW1lQWNjdW0gKiA2LjApICogMC4xO1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYXducy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHB2LmFuaW1UaW1lIDwgMSkge1xuICAgICAgICBwdi5hbmltVGltZSA9IE1hdGgubWluKDEsIHB2LmFuaW1UaW1lICsgZHQgLyBwdi5hbmltRHVyYXRpb24pO1xuICAgICAgICBjb25zdCB0ID0gcHYuYW5pbVRpbWU7XG4gICAgICAgIGNvbnN0IGVhc2UgPSB0IDwgMC41ID8gMiAqIHQgKiB0IDogMSAtIE1hdGgucG93KC0yICogdCArIDIsIDIpIC8gMjtcbiAgICAgICAgcHYuY3VycmVudFBvcy5sZXJwVmVjdG9ycyhwdi5zdGFydFBvcywgcHYudGFyZ2V0UG9zLCBlYXNlKTtcbiAgICAgICAgY29uc3QgYXJjID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogcHYuYW5pbUFyY0hlaWdodDtcbiAgICAgICAgcHYucm9vdC5wb3NpdGlvbi5zZXQocHYuY3VycmVudFBvcy54LCBwdi5jdXJyZW50UG9zLnkgKyBhcmMsIHB2LmN1cnJlbnRQb3Mueik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBob3ZlckxpZnQgPSBwdi5waWVjZUlkID09PSB0aGlzLmhvdmVyZWRQaWVjZUlkID8gMC4xNCA6IDA7XG4gICAgICAgIHB2LnJvb3QucG9zaXRpb24uc2V0KHB2LmN1cnJlbnRQb3MueCwgcHYuY3VycmVudFBvcy55ICsgaG92ZXJMaWZ0LCBwdi5jdXJyZW50UG9zLnopO1xuICAgICAgfVxuXG4gICAgICBpZiAocHYuc2VsZWN0UmluZy52aXNpYmxlKSB7XG4gICAgICAgIHB2LnNlbGVjdFJpbmcuc2NhbGUuc2V0U2NhbGFyKHB1bHNlKTtcbiAgICAgIH1cbiAgICAgIGlmIChwdi5wYXpoYUJhZGdlLnZpc2libGUpIHtcbiAgICAgICAgcHYucGF6aGFCYWRnZS5wb3NpdGlvbi55ID0gMC45MCArIE1hdGguc2luKHRoaXMudGltZUFjY3VtICogNC4wKSAqIDAuMDY7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGVzdE1hcmtlci52aXNpYmxlKSB7XG4gICAgICB0aGlzLmRlc3RNYXJrZXIuc2NhbGUuc2V0U2NhbGFyKDEgKyBNYXRoLnNpbih0aGlzLnRpbWVBY2N1bSAqIDcuNSkgKiAwLjEyKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgM0QgYnJhc3MgZGljZSByb2xsIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLmRpY2VBbmltLmFjdGl2ZSAmJiB0aGlzLmRpZU1lc2hBICYmIHRoaXMuZGllTWVzaEIpIHtcbiAgICAgIHRoaXMuZGljZUFuaW0uZWxhcHNlZCArPSBkdDtcbiAgICAgIGNvbnN0IHUgPSBNYXRoLm1pbigxLCB0aGlzLmRpY2VBbmltLmVsYXBzZWQgLyB0aGlzLmRpY2VBbmltLmR1cmF0aW9uKTtcbiAgICAgIGNvbnN0IGVhc2VPdXQgPSAxIC0gTWF0aC5wb3coMSAtIHUsIDMpO1xuICAgICAgY29uc3QgYm91bmNlID0gTWF0aC5hYnMoTWF0aC5zaW4odSAqIE1hdGguUEkgKiAyLjUpKSAqICgxIC0gdSkgKiAxLjE1O1xuXG4gICAgICB0aGlzLmRpZU1lc2hBLnBvc2l0aW9uLmxlcnBWZWN0b3JzKHRoaXMuZGljZUFuaW0uc3RhcnRQb3NBLCB0aGlzLmRpY2VBbmltLmVuZFBvc0EsIGVhc2VPdXQpO1xuICAgICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi55ICs9IGJvdW5jZTtcbiAgICAgIHRoaXMuZGllTWVzaEEucm90YXRpb24uc2V0KFxuICAgICAgICB0aGlzLmRpY2VBbmltLnRhcmdldFJvdFhBICogZWFzZU91dCxcbiAgICAgICAgdGhpcy5kaWNlQW5pbS50YXJnZXRSb3RZQSAqIGVhc2VPdXQgKyAoMSAtIGVhc2VPdXQpICogNC4yLFxuICAgICAgICAoMSAtIGVhc2VPdXQpICogMi40XG4gICAgICApO1xuXG4gICAgICB0aGlzLmRpZU1lc2hCLnBvc2l0aW9uLmxlcnBWZWN0b3JzKHRoaXMuZGljZUFuaW0uc3RhcnRQb3NCLCB0aGlzLmRpY2VBbmltLmVuZFBvc0IsIGVhc2VPdXQpO1xuICAgICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi55ICs9IGJvdW5jZSAqIDEuMTtcbiAgICAgIHRoaXMuZGllTWVzaEIucm90YXRpb24uc2V0KFxuICAgICAgICB0aGlzLmRpY2VBbmltLnRhcmdldFJvdFhCICogZWFzZU91dCxcbiAgICAgICAgdGhpcy5kaWNlQW5pbS50YXJnZXRSb3RZQiAqIGVhc2VPdXQgLSAoMSAtIGVhc2VPdXQpICogMy44LFxuICAgICAgICAtKDEgLSBlYXNlT3V0KSAqIDIuMVxuICAgICAgKTtcblxuICAgICAgaWYgKHUgPj0gMSkge1xuICAgICAgICB0aGlzLmRpY2VBbmltLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICBjb25zdCBjYiA9IHRoaXMuZGljZUFuaW0ub25Db21wbGV0ZTtcbiAgICAgICAgdGhpcy5kaWNlQW5pbS5vbkNvbXBsZXRlID0gbnVsbDtcbiAgICAgICAgY2I/LigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBidXJzdCBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVHcm91cC5yZW1vdmUocC5tZXNoKTtcbiAgICAgICAgKHAubWVzaC5tYXRlcmlhbCBhcyBUSFJFRS5NYXRlcmlhbCkuZGlzcG9zZSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52ZWwueSAtPSA3LjggKiBkdDtcbiAgICAgIHAubWVzaC5wb3NpdGlvbi5hZGRTY2FsZWRWZWN0b3IocC52ZWwsIGR0KTtcbiAgICAgIHAubWVzaC5yb3RhdGlvbi54ICs9IDUgKiBkdDtcbiAgICAgIHAubWVzaC5yb3RhdGlvbi55ICs9IDQgKiBkdDtcbiAgICAgIChwLm1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLm9wYWNpdHkgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zY2VuZSwgdGhpcy5jYW1lcmEpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5jb250cm9scy5kaXNwb3NlKCk7XG4gICAgdGhpcy5yZW5kZXJlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTZWF0U2lkZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQk9BUkRfU0laRSA9IDEyLjY7IC8vIFdvcmxkIHVuaXRzIGFjcm9zcyB0aGUgaXZvcnkgYm9hcmQgc3VyZmFjZVxuZXhwb3J0IGNvbnN0IEJPQVJEX1NVUkZBQ0VfWSA9IDAuNTY7IC8vIFRvcCBzdXJmYWNlIGhlaWdodCBvZiB0aGUgYm9hcmRcblxuZXhwb3J0IGNvbnN0IFNURVBfVkVFRFUgPSAtMTtcbmV4cG9ydCBjb25zdCBTVEVQX09XTl9DT0xfRU5EID0gNDtcbmV4cG9ydCBjb25zdCBTVEVQX01BTEFJX0ZPT1QgPSA1MTtcbmV4cG9ydCBjb25zdCBTVEVQX01BTEFJX1NUQVJUID0gNTI7XG5leHBvcnQgY29uc3QgU1RFUF9NQUxBSV9FTkQgPSA1NjtcbmV4cG9ydCBjb25zdCBTVEVQX0RPS0tVID0gNTc7XG5leHBvcnQgY29uc3QgU1RFUF9QQVpIVVRIQUwgPSA1ODtcbi8qKiBTYW1lIGFzIHRoZSAyRCBnYW1lOiBhIGNvaW4gZnJvbSBzdGVwIDM5IG9uIGlzIGEgUGF6aGEga2FhaSAoXHVEODNFXHVERDZEKS4gKi9cbmV4cG9ydCBjb25zdCBTVEVQX1BBWkhBX0tBQUkgPSAzOTtcblxuLyoqXG4gKiBTdGVwcyBvbiB0aGUgMC4uNTEgdHJhY2sgdGhhdCBjb3JyZXNwb25kIHRvIHRoZSA4IGNyb3NzZWQgKFgpIHNhZmUgc3F1YXJlcy5cbiAqIElkZW50aWNhbCBmb3IgZXZlcnkgcGxheWVyIGR1ZSB0byA0LXdheSByb3RhdGlvbmFsIHN5bW1ldHJ5IVxuICovXG5leHBvcnQgY29uc3QgU0FGRV9TVEVQUyA9IG5ldyBTZXQ8bnVtYmVyPihbNCwgMTAsIDE2LCAyMiwgMjgsIDM0LCA0MCwgNDZdKTtcblxuLyoqXG4gKiBDYWxpYnJhdGVkIG5vcm1hbGl6ZWQgWzAuLjFdIGdyaWQgY2VsbCBjZW50ZXJzIG1lYXN1cmVkIGRpcmVjdGx5IGZyb21cbiAqIGFzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nIHNvIGV2ZXJ5IDNEIHBhd24gc2l0cyBkZWFkLWNlbnRlciBpbiBpdHMgcmVkIHNxdWFyZS5cbiAqL1xuY29uc3QgWF9FREdFUyA9IFtcbiAgMC4wMzk5LCAwLjExMTYsIDAuMTgxOCwgMC4yNTIwLCAwLjMyMTQsXG4gIDAuMzg1MiwgMC40NjE1LCAwLjUzNzgsIDAuNjE0MCxcbiAgMC42Nzc4LCAwLjc0NzIsIDAuODE3NCwgMC44ODg0LCAwLjk1OTMsXG5dO1xuXG5jb25zdCBZX0VER0VTID0gW1xuICAwLjAzNjcsIDAuMTEyNCwgMC4xODUwLCAwLjI1NjgsIDAuMzI3MCxcbiAgMC4zOTIzLCAwLjQ2NDEsIDAuNTM1OSwgMC42MDc3LFxuICAwLjY3NDYsIDAuNzQ0MCwgMC44MTU4LCAwLjg4MzYsIDAuOTU1Myxcbl07XG5cbmZ1bmN0aW9uIGNlbGxDZW50ZXJOb3JtKGVkZ2VzOiBudW1iZXJbXSwgaWR4OiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAoaWR4ID49IDAgJiYgaWR4IDwgMTMpIHtcbiAgICByZXR1cm4gKGVkZ2VzW2lkeF0gKyBlZGdlc1tpZHggKyAxXSkgKiAwLjU7XG4gIH1cbiAgLy8gRXh0cmFwb2xhdGUgc21vb3RobHkgZm9yIG91dC1vZi1ncmlkIE1hbGFpL0Rva2t1IHBvc2l0aW9uc1xuICBjb25zdCBhdmcgPSAwLjA3MDU7XG4gIGlmIChpZHggPCAwKSByZXR1cm4gZWRnZXNbMF0gKyAoaWR4ICsgMC41KSAqIGF2ZztcbiAgcmV0dXJuIGVkZ2VzWzEzXSArIChpZHggLSAxMi41KSAqIGF2Zztcbn1cblxuLyoqXG4gKiBDb252ZXJ0IGZyYWN0aW9uYWwgZ3JpZCBjb29yZGluYXRlIChjb2wsIHJvdykgd2hlcmUgY29sLCByb3cgaW4gWzAuLjEyXVxuICogaW50byAzRCB3b3JsZCAoeCwgeikgb24gdGhlIGJvYXJkIHN1cmZhY2UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBncmlkVG9Xb3JsZChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH0ge1xuICBjb25zdCBjRmxvb3IgPSBNYXRoLmZsb29yKGNvbCk7XG4gIGNvbnN0IGNGcmFjID0gY29sIC0gY0Zsb29yO1xuICBjb25zdCByRmxvb3IgPSBNYXRoLmZsb29yKHJvdyk7XG4gIGNvbnN0IHJGcmFjID0gcm93IC0gckZsb29yO1xuXG4gIGNvbnN0IHUwID0gY2VsbENlbnRlck5vcm0oWF9FREdFUywgY0Zsb29yKTtcbiAgY29uc3QgdTEgPSBjZWxsQ2VudGVyTm9ybShYX0VER0VTLCBjRmxvb3IgKyAxKTtcbiAgY29uc3QgdSA9IHUwICsgKHUxIC0gdTApICogY0ZyYWM7XG5cbiAgY29uc3QgdjAgPSBjZWxsQ2VudGVyTm9ybShZX0VER0VTLCByRmxvb3IpO1xuICBjb25zdCB2MSA9IGNlbGxDZW50ZXJOb3JtKFlfRURHRVMsIHJGbG9vciArIDEpO1xuICBjb25zdCB2ID0gdjAgKyAodjEgLSB2MCkgKiByRnJhYztcblxuICByZXR1cm4ge1xuICAgIHg6ICh1IC0gMC41KSAqIEJPQVJEX1NJWkUsXG4gICAgejogKHYgLSAwLjUpICogQk9BUkRfU0laRSxcbiAgfTtcbn1cblxuLyoqXG4gKiBSb3RhdGUgYSAoY29sLCByb3cpIGNvb3JkaW5hdGUgY2xvY2t3aXNlIGJ5IHNpZGUgKiA5MCBkZWdyZWVzIGFyb3VuZCBjZW50ZXIgKDYsIDYpLlxuICogc2lkZSAwID0gU291dGggKEJvdHRvbSksIDEgPSBXZXN0IChMZWZ0KSwgMiA9IE5vcnRoIChUb3ApLCAzID0gRWFzdCAoUmlnaHQpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByb3RhdGVHcmlkKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgc2lkZTogU2VhdFNpZGUpOiBbbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3QgZHggPSBjb2wgLSA2O1xuICBjb25zdCBkeSA9IHJvdyAtIDY7XG4gIHN3aXRjaCAoc2lkZSkge1xuICAgIGNhc2UgMDogcmV0dXJuIFs2ICsgZHgsIDYgKyBkeV07XG4gICAgY2FzZSAxOiByZXR1cm4gWzYgLSBkeSwgNiArIGR4XTtcbiAgICBjYXNlIDI6IHJldHVybiBbNiAtIGR4LCA2IC0gZHldO1xuICAgIGNhc2UgMzogcmV0dXJuIFs2ICsgZHksIDYgLSBkeF07XG4gIH1cbn1cblxuLyoqXG4gKiBFeGFjdCA1Mi1zcXVhcmUgbWFpbiB0cmFjayAoc3RlcHMgMC4uNTEpIGZvciBTb3V0aCBwbGF5ZXIgKHNpZGUgMCksXG4gKiB0cmFjZWQgZGlyZWN0bHkgZnJvbSByZWZlcmVuY2UgaW1hZ2UgMDIucG5nOlxuICogLSBPd24gY2VudGVyIGNvbHVtbiBnb2luZyBkb3duOiAoNiw4KSAtPiAoNiwxMikgW3N0ZXBzIDAuLjRdXG4gKiAtIENsb2Nrd2lzZSBhcm91bmQgb3V0ZXIgcGVyaW1ldGVyIG9mIGFsbCA0IGFybXM6ICg1LDEyKSAtPiAuLi4gLT4gKDcsMTIpIFtzdGVwcyA1Li41MV1cbiAqL1xuY29uc3QgU09VVEhfTUFJTl9UUkFDSzogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gIC8vIE93biBjZW50ZXIgY29sdW1uIChzdGVwcyAwLi40KVxuICBbNiwgOF0sIFs2LCA5XSwgWzYsIDEwXSwgWzYsIDExXSwgWzYsIDEyXSxcbiAgLy8gQm90dG9tIGFybSBsZWZ0IGNvbCB1cCAoNS4uOSlcbiAgWzUsIDEyXSwgWzUsIDExXSwgWzUsIDEwXSwgWzUsIDldLCBbNSwgOF0sXG4gIC8vIEJvdHRvbS1sZWZ0IGNvcm5lciBYICgxMClcbiAgWzQsIDhdLFxuICAvLyBMZWZ0IGFybSBib3R0b20gcm93IGxlZnQgKDExLi4xNSlcbiAgWzQsIDddLCBbMywgN10sIFsyLCA3XSwgWzEsIDddLCBbMCwgN10sXG4gIC8vIExlZnQgYXJtIHRpcCBYICgxNilcbiAgWzAsIDZdLFxuICAvLyBMZWZ0IGFybSB0b3Agcm93IHJpZ2h0ICgxNy4uMjEpXG4gIFswLCA1XSwgWzEsIDVdLCBbMiwgNV0sIFszLCA1XSwgWzQsIDVdLFxuICAvLyBUb3AtbGVmdCBjb3JuZXIgWCAoMjIpXG4gIFs0LCA0XSxcbiAgLy8gVG9wIGFybSBsZWZ0IGNvbCB1cCAoMjMuLjI3KVxuICBbNSwgNF0sIFs1LCAzXSwgWzUsIDJdLCBbNSwgMV0sIFs1LCAwXSxcbiAgLy8gVG9wIGFybSB0aXAgWCAoMjgpXG4gIFs2LCAwXSxcbiAgLy8gVG9wIGFybSByaWdodCBjb2wgZG93biAoMjkuLjMzKVxuICBbNywgMF0sIFs3LCAxXSwgWzcsIDJdLCBbNywgM10sIFs3LCA0XSxcbiAgLy8gVG9wLXJpZ2h0IGNvcm5lciBYICgzNClcbiAgWzgsIDRdLFxuICAvLyBSaWdodCBhcm0gdG9wIHJvdyByaWdodCAoMzUuLjM5KVxuICBbOCwgNV0sIFs5LCA1XSwgWzEwLCA1XSwgWzExLCA1XSwgWzEyLCA1XSxcbiAgLy8gUmlnaHQgYXJtIHRpcCBYICg0MClcbiAgWzEyLCA2XSxcbiAgLy8gUmlnaHQgYXJtIGJvdHRvbSByb3cgbGVmdCAoNDEuLjQ1KVxuICBbMTIsIDddLCBbMTEsIDddLCBbMTAsIDddLCBbOSwgN10sIFs4LCA3XSxcbiAgLy8gQm90dG9tLXJpZ2h0IGNvcm5lciBYICg0NilcbiAgWzgsIDhdLFxuICAvLyBCb3R0b20gYXJtIHJpZ2h0IGNvbCBkb3duIHRvIGZvb3Qgb2YgTWFsYWkgKDQ3Li41MSlcbiAgWzcsIDhdLCBbNywgOV0sIFs3LCAxMF0sIFs3LCAxMV0sIFs3LCAxMl0sXG5dO1xuXG4vKipcbiAqIE1hbGFpICg1Mi4uNTYpICsgRG9ra3UgKDU3KSB2aXN1YWwgcG9zaXRpb25zIGZvciBTb3V0aCBwbGF5ZXIgKHNpZGUgMCkuXG4gKiBTYW1lIGFzIHRoZSAyRCBnYW1lOiBmb3VyIHNxdWFyZXMgdXAgdGhlIG91dHNpZGUgb2YgeW91ciBvd24gYXJtLCBvbmUgbW9yZSBhdCB0aGUgY29ybmVyLFxuICogdGhlbiBEb2trdSBpbiB0aGUgY29ybmVyIGJlc2lkZSB0aGUgYXJtLlxuICovXG5jb25zdCBTT1VUSF9NQUxBSV9BTkRfRE9LS1U6IEFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW1xuICBbOC4xNSwgMTIuMF0sIC8vIDUyOiBNYWxhaSAxXG4gIFs4LjE1LCAxMS4wXSwgLy8gNTM6IE1hbGFpIDJcbiAgWzguMTUsIDEwLjBdLCAvLyA1NDogTWFsYWkgM1xuICBbOC4xNSwgOS4wXSwgIC8vIDU1OiBNYWxhaSA0XG4gIFs5LjA1LCA5LjFdLCAgLy8gNTY6IE1hbGFpIDUgKHR1cm5zIGFsb25nIHRoZSBjb3JuZXIsIGFzIGluIHRoZSAyRCBib2FyZClcbiAgWzkuMCwgOC4yXSwgICAvLyA1NzogRG9ra3UsIGJlc2lkZSB0aGUgY29ybmVyIFggc3F1YXJlIChTb3V0aCdzIGNvcm5lciBvZiB0aGUgc2hhcmVkIERva2t1IHNwb3QpXG5dO1xuXG4vKipcbiAqIFJldHVybnMgYSBjYW5vbmljYWwgYm9hcmQtc3F1YXJlIGtleSBmb3IgY29sbGlzaW9uIC8gY3V0dGluZyBjaGVja3MhXG4gKiAtIFN0ZXBzIDAuLjUxOiByZXR1cm5zIFwiYyxyXCIgb2YgdGhlIHBoeXNpY2FsIGdyaWQgc3F1YXJlIChzaGFyZWQgYWNyb3NzIGFsbCBwbGF5ZXJzKVxuICogLSBTdGVwcyA1Mi4uNTYgKE1hbGFpKTogcHJpdmF0ZSB0byBlYWNoIHBsYXllciAoXCJtYWxhaV9zaWRlX3N0ZXBcIilcbiAqIC0gU3RlcCA1NyAoRG9ra3UpOiBPTkUgc2hhcmVkIHNwb3QgZm9yIGFsbCBwbGF5ZXJzIChcIkRPS0tVXCIpXG4gKiAtIFN0ZXAgLTEgLyA1ODogbm9uLWNvbGxpZGluZ1xuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3F1YXJlS2V5KHNpZGU6IFNlYXRTaWRlLCBzdGVwOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoc3RlcCA9PT0gU1RFUF9WRUVEVSkgcmV0dXJuIGBWRUVEVV8ke3NpZGV9YDtcbiAgaWYgKHN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSByZXR1cm4gYFBBWkhVVEhBTF8ke3NpZGV9YDtcbiAgaWYgKHN0ZXAgPT09IFNURVBfRE9LS1UpIHJldHVybiAnRE9LS1UnO1xuICBpZiAoc3RlcCA+PSBTVEVQX01BTEFJX1NUQVJUICYmIHN0ZXAgPD0gU1RFUF9NQUxBSV9FTkQpIHtcbiAgICByZXR1cm4gYE1BTEFJXyR7c2lkZX1fJHtzdGVwfWA7XG4gIH1cbiAgY29uc3QgW2MsIHJdID0gcm90YXRlR3JpZChTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdWzBdLCBTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdWzFdLCBzaWRlKTtcbiAgcmV0dXJuIGAke01hdGgucm91bmQoYyl9LCR7TWF0aC5yb3VuZChyKX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNTdGVwU2FmZShzdGVwOiBudW1iZXIpOiBib29sZWFuIHtcbiAgaWYgKHN0ZXAgPT09IFNURVBfVkVFRFUgfHwgc3RlcCA9PT0gU1RFUF9QQVpIVVRIQUwpIHJldHVybiB0cnVlO1xuICBpZiAoc3RlcCA+PSBTVEVQX01BTEFJX1NUQVJUICYmIHN0ZXAgPD0gU1RFUF9NQUxBSV9FTkQpIHJldHVybiB0cnVlO1xuICByZXR1cm4gU0FGRV9TVEVQUy5oYXMoc3RlcCk7XG59XG5cbi8qKlxuICogUmV0dXJucyB0aGUgM0Qgd29ybGQgcG9zaXRpb24gKHgsIHopIGZvciBhIHBpZWNlIGF0IChzaWRlLCBzdGVwKS5cbiAqIHNsb3RJbmRleCAoMC4uNSkgZmFucyBvdXQgbXVsdGlwbGUgcGF3bnMgbmVhdGx5IGluc2lkZSBWZWVkdSBvciBQYXpodXRoYWwuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdGVwV29ybGRQb3Moc2lkZTogU2VhdFNpZGUsIHN0ZXA6IG51bWJlciwgc2xvdEluZGV4ID0gMCk6IHsgeDogbnVtYmVyOyB6OiBudW1iZXIgfSB7XG4gIGlmIChzdGVwID09PSBTVEVQX1ZFRURVKSB7XG4gICAgLy8gTmVhdCAyLXJvdyBweXJhbWlkIGluc2lkZSBTb3V0aCB0cmlhbmdsZSBvZiB0aGUgM3gzIFZlZWR1LCBjbGVhciBvZiB0aGUgY2VudGVyIGdvbGRlbiBzdHVkXG4gICAgY29uc3QgdmVlZHVPZmZzZXRzOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICAgIFs2LjAsIDYuNzhdLFxuICAgICAgWzUuNTQsIDcuMTBdLFxuICAgICAgWzYuNDYsIDcuMTBdLFxuICAgICAgWzUuMjgsIDcuNDJdLFxuICAgICAgWzYuMCwgNy40Ml0sXG4gICAgICBbNi43MiwgNy40Ml0sXG4gICAgXTtcbiAgICBjb25zdCBbc2MsIHNyXSA9IHZlZWR1T2Zmc2V0c1tzbG90SW5kZXggJSB2ZWVkdU9mZnNldHMubGVuZ3RoXTtcbiAgICBjb25zdCBbcmMsIHJyXSA9IHJvdGF0ZUdyaWQoc2MsIHNyLCBzaWRlKTtcbiAgICByZXR1cm4gZ3JpZFRvV29ybGQocmMsIHJyKTtcbiAgfVxuXG4gIGlmIChzdGVwID09PSBTVEVQX1BBWkhVVEhBTCkge1xuICAgIC8vIFJlc3RpbmcgbmVhdGx5IGluIHRoZSBnb2xkZW4gdmljdG9yeSB6b25lIGJlbG93IHRoZSBjb3JuZXIgbWVkYWxsaW9uIChsaWtlIDAyLnBuZyEpXG4gICAgY29uc3QgZmluaXNoT2Zmc2V0czogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICBbOS40LCAxMS43NV0sXG4gICAgICBbMTAuMCwgMTEuNzVdLFxuICAgICAgWzEwLjYsIDExLjc1XSxcbiAgICAgIFs5LjQsIDEyLjI1XSxcbiAgICAgIFsxMC4wLCAxMi4yNV0sXG4gICAgICBbMTAuNiwgMTIuMjVdLFxuICAgIF07XG4gICAgY29uc3QgW3NjLCBzcl0gPSBmaW5pc2hPZmZzZXRzW3Nsb3RJbmRleCAlIGZpbmlzaE9mZnNldHMubGVuZ3RoXTtcbiAgICBjb25zdCBbcmMsIHJyXSA9IHJvdGF0ZUdyaWQoc2MsIHNyLCBzaWRlKTtcbiAgICByZXR1cm4gZ3JpZFRvV29ybGQocmMsIHJyKTtcbiAgfVxuXG4gIGlmIChzdGVwID49IFNURVBfTUFMQUlfU1RBUlQgJiYgc3RlcCA8PSBTVEVQX0RPS0tVKSB7XG4gICAgY29uc3QgW3NjLCBzcl0gPSBTT1VUSF9NQUxBSV9BTkRfRE9LS1Vbc3RlcCAtIFNURVBfTUFMQUlfU1RBUlRdO1xuICAgIGNvbnN0IFtyYywgcnJdID0gcm90YXRlR3JpZChzYywgc3IsIHNpZGUpO1xuICAgIHJldHVybiBncmlkVG9Xb3JsZChyYywgcnIpO1xuICB9XG5cbiAgY29uc3QgW3NjLCBzcl0gPSBTT1VUSF9NQUlOX1RSQUNLW3N0ZXBdO1xuICBjb25zdCBbcmMsIHJyXSA9IHJvdGF0ZUdyaWQoc2MsIHNyLCBzaWRlKTtcbiAgcmV0dXJuIGdyaWRUb1dvcmxkKHJjLCBycik7XG59XG5cbi8qKlxuICogUmV0dXJucyB0aGUgNCBzdGFuZGFyZCBzZWF0IHNpZGVzIGZvciAyLCAzLCBvciA0IHBsYXllcnMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaWRlc0ZvclBsYXllckNvdW50KGNvdW50OiAyIHwgMyB8IDQpOiBTZWF0U2lkZVtdIHtcbiAgaWYgKGNvdW50ID09PSAyKSByZXR1cm4gWzAsIDJdOyAvLyBTb3V0aCB2cyBOb3J0aFxuICBpZiAoY291bnQgPT09IDMpIHJldHVybiBbMCwgMSwgMl07IC8vIFNvdXRoLCBXZXN0LCBOb3J0aFxuICByZXR1cm4gWzAsIDEsIDIsIDNdOyAvLyBTb3V0aCwgV2VzdCwgTm9ydGgsIEVhc3Rcbn1cbiIsICIvKlxuICogRE9NIGhlbHBlcnMgZm9yIHRoZSBIVUQgYW5kIHRoZSBkaWFsb2dzIHRoYXQgY2FtZSBvdmVyIGZyb20gdGhlIDJEIGdhbWVcbiAqIChtZW51LCBzZXR1cCwgXCJXaGljaCBjb2luP1wiLCBKb2R1IG1vdmUsIHBhd24gcGlja2VyLCBmaW5pc2hpbmcgcGxhY2VzLCB0b2FzdHMsIHF1ZXN0aW9ucykuXG4gKi9cbmltcG9ydCB7IEdFTV9QQUxFVFRFUyB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgRSwgRW5naW5lR2FtZSwgTkFNRVMsIGdlbU9mLCBUaHJvdyB9IGZyb20gJy4vcnVsZXMnO1xuXG5leHBvcnQgY29uc3QgJCA9IDxUIGV4dGVuZHMgSFRNTEVsZW1lbnQgPSBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQgPT4gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpIGFzIFQ7XG5cbmV4cG9ydCBjb25zdCBlc2MgPSAoczogdW5rbm93bik6IHN0cmluZyA9PlxuICBTdHJpbmcocykucmVwbGFjZSgvWyY8PlwiXS9nLCAoYykgPT4gKHsgJyYnOiAnJmFtcDsnLCAnPCc6ICcmbHQ7JywgJz4nOiAnJmd0OycsICdcIic6ICcmcXVvdDsnIH1bY10gYXMgc3RyaW5nKSk7XG5cbmV4cG9ydCBjb25zdCBCT1QgPSAnXHVEODNFXHVERDE2ICc7XG5cbmV4cG9ydCBmdW5jdGlvbiBoZXhPZihjb2xvcjogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIEdFTV9QQUxFVFRFU1tnZW1PZihjb2xvcildLmhleDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbURvdChjb2xvcjogc3RyaW5nLCBleHRyYSA9ICcnKTogc3RyaW5nIHtcbiAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cImdlbS1kb3RcIiBzdHlsZT1cImJhY2tncm91bmQ6JHtoZXhPZihjb2xvcil9OyR7ZXh0cmF9XCI+PC9zcGFuPmA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaG93KGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgJChpZCkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIGNvbnN0IG0gPSAkKGlkKS5xdWVyeVNlbGVjdG9yKCcucm95YWwtbW9kYWwnKTtcbiAgaWYgKG0pIChtIGFzIEhUTUxFbGVtZW50KS5zY3JvbGxUb3AgPSAwO1xufVxuZXhwb3J0IGZ1bmN0aW9uIGhpZGUoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAkKGlkKS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbn1cbmV4cG9ydCBmdW5jdGlvbiBzaG93bihpZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiAhJChpZCkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbn1cblxubGV0IHRvYXN0VGltZXIgPSAwO1xuZXhwb3J0IGZ1bmN0aW9uIHRvYXN0KHRleHQ6IHN0cmluZywgbXMgPSAyNjAwLCBib3QgPSBmYWxzZSk6IHZvaWQge1xuICBjb25zdCBlbCA9ICQoJ3RvYXN0Jyk7XG4gIGVsLnRleHRDb250ZW50ID0gKGJvdCA/IEJPVCA6ICcnKSArIHRleHQ7XG4gIGVsLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICBjbGVhclRpbWVvdXQodG9hc3RUaW1lcik7XG4gIHRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiAoZWwuc3R5bGUuZGlzcGxheSA9ICdub25lJyksIG1zKTtcbn1cblxuLyoqIEEgeWVzL25vIHF1ZXN0aW9uIChzYW1lIGFzIHRoZSAyRCBnYW1lJ3MgYXNrKCkpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFzayhtc2c6IHN0cmluZywgb2sgPSAnQ29udGludWUnKTogUHJvbWlzZTxib29sZWFuPiB7XG4gIHJldHVybiBuZXcgUHJvbWlzZSgocmVzKSA9PiB7XG4gICAgJCgnYXNrLW1zZycpLnRleHRDb250ZW50ID0gbXNnO1xuICAgICQoJ2Fzay1vaycpLnRleHRDb250ZW50ID0gb2s7XG4gICAgc2hvdygnYXNrLW92ZXJsYXknKTtcbiAgICBjb25zdCBkb25lID0gKHY6IGJvb2xlYW4pID0+IHtcbiAgICAgIGhpZGUoJ2Fzay1vdmVybGF5Jyk7XG4gICAgICAkKCdhc2stb2snKS5vbmNsaWNrID0gJCgnYXNrLW5vJykub25jbGljayA9IG51bGw7XG4gICAgICByZXModik7XG4gICAgfTtcbiAgICAkKCdhc2stb2snKS5vbmNsaWNrID0gKCkgPT4gZG9uZSh0cnVlKTtcbiAgICAkKCdhc2stbm8nKS5vbmNsaWNrID0gKCkgPT4gZG9uZShmYWxzZSk7XG4gIH0pO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZFNlbCB7XG4gIHNlbFRocm93OiBUaHJvdyB8IG51bGw7XG4gIHNlbEZyb206IG51bWJlciB8IG51bGw7XG4gIHNlbEpvZHU6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkSW5mbyB7XG4gIGJ1c3k6IGJvb2xlYW47IC8vIGRpY2Ugcm9sbGluZyBvciBwYXducyBtb3ZpbmdcbiAgcmVwbGF5OiBib29sZWFuO1xuICByZWNvcmRpbmc6IGJvb2xlYW47XG4gIGxhc3RSb2xsOiB7IGE6IG51bWJlcjsgYjogbnVtYmVyOyB2OiBudW1iZXIgfSB8IG51bGw7XG59XG5cbi8qKiBEcmF3cyB0aGUgcmlnaHQtaGFuZCBwYW5lbCBmcm9tIHRoZSBlbmdpbmUgZ2FtZSAoc2FtZSBjb250ZW50cyBhcyB0aGUgMkQgc2lkZSBwYW5lbCkuICovXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVySHVkKGc6IEVuZ2luZUdhbWUsIHNlbDogSHVkU2VsLCBpbmZvOiBIdWRJbmZvLCBvblRocm93OiAodDogVGhyb3cpID0+IHZvaWQpOiB2b2lkIHtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICAkKCd0dXJuLWRvdCcpLnN0eWxlLmJhY2tncm91bmQgPSBoZXhPZihwLmNvbG9yKTtcbiAgJCgndHVybi1uYW1lJykudGV4dENvbnRlbnQgPSBgJHtwLmF1dG8gPyBCT1QgOiAnJ30ke3AubmFtZX0ncyB0dXJuYDtcbiAgJCgncmVjLWRvdCcpLmNsYXNzTGlzdC50b2dnbGUoJ29uJywgaW5mby5yZWNvcmRpbmcgJiYgIWluZm8ucmVwbGF5KTtcbiAgJCgnc3RhdHVzLWJhbm5lcicpLnRleHRDb250ZW50ID0gZy5tc2cgfHwgJyc7XG5cbiAgLy8gcGxheWVyc1xuICBjb25zdCBwbCA9ICQoJ3BsYXllci1zY29yZXMnKTtcbiAgcGwuaW5uZXJIVE1MID0gJyc7XG4gIGcucGxheWVycy5mb3JFYWNoKChxLCBpKSA9PiB7XG4gICAgY29uc3QgZmluID0gcS5jb2lucy5maWx0ZXIoKGMpID0+IGMgPT09IEUuRE9ORSkubGVuZ3RoO1xuICAgIGNvbnN0IGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBkLmNsYXNzTmFtZSA9ICdwbGF5ZXItYmFkZ2UnICsgKGkgPT09IGcudHVybiA/ICcgYWN0aXZlJyA6ICcnKTtcbiAgICBjb25zdCBzdGF0ZSA9IHEucmFuayA/IGBcdUQ4M0NcdURGQzYgJHtxLnJhbmt9YCA6IGAke3Eub3BlbmVkID8gJycgOiAnXHUyM0YzICd9JHtxLnN0cnVjayA/ICdcdTI2OTRcdUZFMEYgJyA6ICcnfSR7ZmlufS82YDtcbiAgICBkLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwiYmFkZ2UtaGVhZGVyXCI+JHtnZW1Eb3QocS5jb2xvcil9PHNwYW4+JHtxLmF1dG8gPyBCT1QgOiAnJ30ke2VzYyhxLm5hbWUpfTwvc3Bhbj48L2Rpdj48ZGl2IGNsYXNzPVwiYmFkZ2Utc2NvcmVcIj4ke3N0YXRlfTwvZGl2PmA7XG4gICAgZC50aXRsZSA9IGAke05BTUVTW3EuY29sb3JdIHx8IHEuY29sb3J9JHtxLm9wZW5lZCA/ICcnIDogJyBcdTAwQjcgd2FpdGluZyBmb3IgYSBEaGF5YW0nfSR7cS5zdHJ1Y2sgPyAnIFx1MDBCNyBoYXMgZG9uZSBhIFZldHR1ZGhhbCcgOiAnJ31gO1xuICAgIHBsLmFwcGVuZENoaWxkKGQpO1xuICB9KTtcblxuICAvLyByb2xsIHRyYXlcbiAgY29uc3QgaHVtYW4gPSAhcC5hdXRvICYmICFpbmZvLnJlcGxheSAmJiAhZy5vdmVyO1xuICBjb25zdCBjYW5Sb2xsTm93ID0gKEUuY2FuUm9sbChnKSB8fCBnLnBoYXNlID09PSAncm9sbGluZycpICYmICFpbmZvLmJ1c3kgJiYgaHVtYW47XG4gICQoJ3JvbGwtdHJheScpLmNsYXNzTGlzdC50b2dnbGUoJ2Rpc2FibGVkJywgIWNhblJvbGxOb3cpO1xuICBjb25zdCB0aXRsZSA9ICQoJ3JvbGwtdHJheS10aXRsZScpO1xuICBpZiAoZy5vdmVyKSB0aXRsZS50ZXh0Q29udGVudCA9ICdHYW1lIG92ZXInO1xuICBlbHNlIGlmIChwLmF1dG8gJiYgIWluZm8ucmVwbGF5KSB0aXRsZS50ZXh0Q29udGVudCA9IGAke3AubmFtZX0gaXMgcGxheWluZ1x1MjAyNmA7XG4gIGVsc2UgaWYgKGluZm8uYnVzeSkgdGl0bGUudGV4dENvbnRlbnQgPSAnXHUyMDI2JztcbiAgZWxzZSBpZiAoY2FuUm9sbE5vdykge1xuICAgIHRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgIGcucGhhc2UgPT09ICdyb2xsaW5nJ1xuICAgICAgICA/ICdSb2xsIGFnYWluIFx1MjAxNCB0YXAgaGVyZSdcbiAgICAgICAgOiBnLnBoYXNlID09PSAnbW92ZScgJiYgZy5ib251cyA+IDBcbiAgICAgICAgICA/IGBFeHRyYSByb2xsICgke2cuYm9udXN9KSBcdTIwMTQgdGFwIGhlcmVgXG4gICAgICAgICAgOiAnVGFwIGhlcmUgdG8gcm9sbCB0aGUgZGhheWFrYXR0YWknO1xuICB9IGVsc2UgaWYgKGcucGhhc2UgPT09ICdtb3ZlJykgdGl0bGUudGV4dENvbnRlbnQgPSAnVXNlIHlvdXIgdGhyb3dzIGJlbG93JztcbiAgZWxzZSB0aXRsZS50ZXh0Q29udGVudCA9IGcucGhhc2UgPT09ICdkb25lJyA/ICdUYXAgTmV4dCBcdTI3OUMnIDogJyc7XG5cbiAgY29uc3Qgcm93ID0gJCgncm9sbC1yZXN1bHQtcm93Jyk7XG4gIHJvdy5pbm5lckhUTUwgPSAnJztcbiAgaWYgKGluZm8ubGFzdFJvbGwpIHtcbiAgICBjb25zdCByb2QgPSAocGlwczogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCByID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByLmNsYXNzTmFtZSA9ICdicmFzcy1yb2QtY2hpcCc7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBpcHM7IGkrKykge1xuICAgICAgICBjb25zdCBzID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBzLmNsYXNzTmFtZSA9ICdicmFzcy1waXAnO1xuICAgICAgICByLmFwcGVuZENoaWxkKHMpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHI7XG4gICAgfTtcbiAgICBjb25zdCBiYWRnZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBiYWRnZS5jbGFzc05hbWUgPSAncm9sbC1zdW0tYmFkZ2UnO1xuICAgIGJhZGdlLnRleHRDb250ZW50ID0gaW5mby5sYXN0Um9sbC52ID09PSAxID8gJ0RoYXlhbSAoMSknIDogYD0gJHtpbmZvLmxhc3RSb2xsLnZ9YDtcbiAgICByb3cuYXBwZW5kKHJvZChpbmZvLmxhc3RSb2xsLmEpLCByb2QoaW5mby5sYXN0Um9sbC5iKSwgYmFkZ2UpO1xuICB9XG5cbiAgLy8gdGFsbHkgKDEsIDIsIDMsIDQsIDUsIDYsIDEyKVxuICBjb25zdCBsZWdhbEZyb20gPVxuICAgIHNlbC5zZWxGcm9tICE9PSBudWxsXG4gICAgICA/IG5ldyBTZXQoRS5USFJPV1MuZmlsdGVyKCh0KSA9PiBnLnRhbGx5W3RdICYmIEUubGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuc29tZSgobSkgPT4gbS5mcm9tID09PSBzZWwuc2VsRnJvbSkpKVxuICAgICAgOiBudWxsO1xuICBjb25zdCBncmlkID0gJCgndGFsbHktZ3JpZCcpO1xuICBncmlkLmlubmVySFRNTCA9ICcnO1xuICBFLlRIUk9XUy5mb3JFYWNoKCh0KSA9PiB7XG4gICAgY29uc3QgbiA9IGcudGFsbHlbdF07XG4gICAgY29uc3QgY2hpcCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGNoaXAudHlwZSA9ICdidXR0b24nO1xuICAgIGNoaXAuY2xhc3NOYW1lID1cbiAgICAgICd0YWxseS1jaGlwJyArXG4gICAgICAobiA+IDAgPyAnIGhhcy1jb3VudCcgOiAnJykgK1xuICAgICAgKHNlbC5zZWxUaHJvdyA9PT0gdCA/ICcgc2VsZWN0ZWQnIDogJycpICtcbiAgICAgIChsZWdhbEZyb20gJiYgbiA+IDAgJiYgIWxlZ2FsRnJvbS5oYXModCkgPyAnIGRpbScgOiAnJyk7XG4gICAgY2hpcC5kaXNhYmxlZCA9IG4gPD0gMCB8fCBnLnBoYXNlICE9PSAnbW92ZScgfHwgaW5mby5idXN5IHx8ICFodW1hbjtcbiAgICBjaGlwLmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cInRhbGx5LXZhbFwiPiR7dH08L3NwYW4+PHNwYW4gY2xhc3M9XCJ0YWxseS1jbnRcIj5cdTAwRDcke259PC9zcGFuPmA7XG4gICAgY2hpcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IG9uVGhyb3codCkpO1xuICAgIGdyaWQuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gIH0pO1xuXG4gICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tdW5kbycpLmRpc2FibGVkID0gaW5mby5idXN5IHx8ICFodW1hbiB8fCAhZy5oaXN0b3J5Lmxlbmd0aDtcbiAgJDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZWRvJykuZGlzYWJsZWQgPSBpbmZvLmJ1c3kgfHwgIWh1bWFuIHx8ICFnLnJlZG8ubGVuZ3RoO1xuICAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW5leHQnKS5kaXNhYmxlZCA9IGluZm8uYnVzeSB8fCAhaHVtYW4gfHwgIUUuY2FuTmV4dChnKTtcbiAgJCgnYnRuLWFsbDYnKS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhKGh1bWFuICYmIGcucGhhc2UgPT09ICdtb3ZlJyAmJiBFLmNhbkFsbDYocCwgZy50YWxseSkgJiYgIWluZm8uYnVzeSkpO1xuICAkKCdidG4tam9kdScpLmNsYXNzTGlzdC50b2dnbGUoXG4gICAgJ2hpZGRlbicsXG4gICAgIShcbiAgICAgIGh1bWFuICYmXG4gICAgICBnLnBoYXNlID09PSAnbW92ZScgJiZcbiAgICAgICFpbmZvLmJ1c3kgJiZcbiAgICAgIHNlbC5zZWxGcm9tICE9PSBudWxsICYmXG4gICAgICAhc2VsLnNlbEpvZHUgJiZcbiAgICAgIEUuam9kdVNvdXJjZXMocCkuZ2V0KHNlbC5zZWxGcm9tKSA9PT0gJ2Zvcm0nICYmXG4gICAgICBFLmxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuLCBzZWwuc2VsRnJvbSkubGVuZ3RoID4gMFxuICAgIClcbiAgKTtcbn1cblxuLyoqIFRoZSBmaW5pc2hpbmcgcGxhY2VzOiBcdUQ4M0VcdURENDdcdUQ4M0VcdURENDhcdUQ4M0VcdURENDk0XHVGRTBGXHUyMEUzIChzYW1lIGFzIHRoZSAyRCBnYW1lKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJSYW5rcyhnOiBFbmdpbmVHYW1lKTogdm9pZCB7XG4gIGNvbnN0IHIgPSAkKCdyYW5rcycpO1xuICByLmlubmVySFRNTCA9ICcnO1xuICBnLnJhbmtzLmZvckVhY2goKHNlYXQsIGkpID0+IHtcbiAgICBjb25zdCBxID0gZy5wbGF5ZXJzLmZpbmQoKHApID0+IHAuc2VhdCA9PT0gc2VhdCk7XG4gICAgaWYgKCFxKSByZXR1cm47XG4gICAgci5pbm5lckhUTUwgKz0gYDxkaXYgY2xhc3M9XCJyYW5rLXJvd1wiPjxzcGFuPiR7WydcdUQ4M0VcdURENDcnLCAnXHVEODNFXHVERDQ4JywgJ1x1RDgzRVx1REQ0OScsICc0XHVGRTBGXHUyMEUzJ11baV19PC9zcGFuPiR7Z2VtRG90KHEuY29sb3IpfTxzcGFuPiR7ZXNjKHEubmFtZSl9PC9zcGFuPjwvZGl2PmA7XG4gIH0pO1xufVxuIiwgImV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdkaWNlX3JvbGwnXG4gIHwgJ3Bhd25fbW92ZSdcbiAgfCAndmV0dHVkaGFsJ1xuICB8ICdqb2R1X21lcmdlJ1xuICB8ICdwYXpodXRoYWwnXG4gIHwgJ3VpX2NsaWNrJ1xuICB8ICd2aWN0b3J5JztcblxuY29uc3QgU0ZYX1BBVEhTOiBSZWNvcmQ8U2Z4TmFtZSwgc3RyaW5nPiA9IHtcbiAgZGljZV9yb2xsOiAnYXNzZXRzL2F1ZGlvL2RpY2Vfcm9sbC53YXYnLFxuICBwYXduX21vdmU6ICdhc3NldHMvYXVkaW8vcGF3bl9tb3ZlLndhdicsXG4gIHZldHR1ZGhhbDogJ2Fzc2V0cy9hdWRpby92ZXR0dWRoYWwud2F2JyxcbiAgam9kdV9tZXJnZTogJ2Fzc2V0cy9hdWRpby9qb2R1X21lcmdlLndhdicsXG4gIHBhemh1dGhhbDogJ2Fzc2V0cy9hdWRpby9wYXpodXRoYWwud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgdmljdG9yeTogJ2Fzc2V0cy9hdWRpby92aWN0b3J5LndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeE5hbWUsIEF1ZGlvQnVmZmVyPigpO1xuICBwcml2YXRlIGJnbUVsOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHVibGljIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IEF1ZGlvQ3R4ID0gd2luZG93LkF1ZGlvQ29udGV4dCB8fCAod2luZG93IGFzIHVua25vd24gYXMgeyB3ZWJraXRBdWRpb0NvbnRleHQ6IHR5cGVvZiBBdWRpb0NvbnRleHQgfSkud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgaWYgKEF1ZGlvQ3R4KSB7XG4gICAgICAgIHRoaXMuY3R4ID0gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wcmVsb2FkU2Z4KCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgYXVkaW8gY29udGV4dCBlcnJvcnMgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzXG4gICAgfVxuXG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYmdtRWwgPSBuZXcgQXVkaW8oJ2Fzc2V0cy9hdWRpby9iZ21fcm95YWwubXAzJyk7XG4gICAgICB0aGlzLmJnbUVsLmxvb3AgPSB0cnVlO1xuICAgICAgdGhpcy5iZ21FbC52b2x1bWUgPSAwLjI0O1xuICAgICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgcHJlbG9hZFNmeCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoIXRoaXMuY3R4KSByZXR1cm47XG4gICAgY29uc3QgZW50cmllcyA9IE9iamVjdC5lbnRyaWVzKFNGWF9QQVRIUykgYXMgQXJyYXk8W1NmeE5hbWUsIHN0cmluZ10+O1xuICAgIGZvciAoY29uc3QgW25hbWUsIHVybF0gb2YgZW50cmllcykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2godXJsKTtcbiAgICAgICAgaWYgKCFyZXMub2spIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgdGhpcy5jdHguZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICAgIHRoaXMuYnVmZmVycy5zZXQobmFtZSwgYnVmKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBpZ25vcmUgZGVjb2RlIGZhaWx1cmVzXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbUVsKSB7XG4gICAgICBpZiAobXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIHRoaXMuYmdtRWwucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShuYW1lOiBTZnhOYW1lLCB2b2x1bWUgPSAwLjcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCB8fCAhdGhpcy5jdHgpIHJldHVybjtcbiAgICBpZiAodGhpcy5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0aGlzLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGNvbnN0IGJ1ZiA9IHRoaXMuYnVmZmVycy5nZXQobmFtZSk7XG4gICAgaWYgKCFidWYpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gdGhpcy5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgc3JjLmJ1ZmZlciA9IGJ1ZjtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZVxuICAgIH1cbiAgfVxufVxuIiwgImNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTZXR0aW5nKGtleTogc3RyaW5nKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPiB7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5nZXRJdGVtKSB7XG4gICAgICBjb25zdCB2YWwgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLmdldEl0ZW0oa2V5KSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmICh2YWwgIT09IG51bGwpIHJldHVybiB2YWw7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmUgcGxhdGZvcm0gc3RvcmFnZSBlcnJvcnNcbiAgfVxuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeUZhbGxiYWNrLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTZXR0aW5nKGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LnNldEl0ZW0pIHtcbiAgICAgIGF3YWl0IHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZVxuICB9XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsdWUpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBzYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrIGFscmVhZHkgc3RvcmVkIGluIG1lbW9yeUZhbGxiYWNrXG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBRUEsUUFBTUEsV0FBVSxNQUFNO0FBQ3BCLFlBQU0sU0FBUyxDQUFDLFNBQVMsUUFBUSxPQUFPLE9BQU87QUFDL0MsWUFBTSxhQUFhLENBQUMsU0FBUyxRQUFRLE9BQU8sU0FBUyxXQUFXLFNBQVMsU0FBUyxVQUFVLFFBQVEsVUFBVTtBQUM5RyxZQUFNLFNBQVMsQ0FBQyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQ3BDLFlBQU0sT0FBTyxJQUFJLFlBQVksSUFBSSxTQUFTLElBQUksT0FBTyxJQUFJLGVBQWU7QUFDeEUsWUFBTSxhQUFhLG9CQUFJLElBQUksQ0FBQyxHQUFHLEdBQUcsR0FBRyxFQUFFLENBQUM7QUFHeEMsWUFBTSxLQUFLO0FBQUEsUUFBQyxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUNoRixDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFDdEUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQ3RFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxJQUFHLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FBQUEsUUFBRSxDQUFDLElBQUcsQ0FBQztBQUFBLFFBQUUsQ0FBQyxJQUFHLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FBQUEsUUFBRSxDQUFDLElBQUcsQ0FBQztBQUFBLFFBQUUsQ0FBQyxJQUFHLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUM3RSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFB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QyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRXhDLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVMLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFckMsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRUwsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVyQyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFTCxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRXJDLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVMLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFckMsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRUwsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLElBQUksQ0FBQztBQUFBLEVBQUcsQ0FBQyxJQUFJLENBQUM7QUFBQSxFQUFHLENBQUMsSUFBSSxDQUFDO0FBQUE7QUFBQSxFQUV4QyxDQUFDLElBQUksQ0FBQztBQUFBO0FBQUEsRUFFTixDQUFDLElBQUksQ0FBQztBQUFBLEVBQUcsQ0FBQyxJQUFJLENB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QUMsRUFBRSxFQUFFLENBQUM7QUFDbkYsWUFBVTtBQUNWLFVBQVEsSUFBSTtBQUVaLFFBQU0sUUFBUSxJQUFVLGFBQU07QUFDOUIsV0FBUyxRQUFRLE1BQWM7QUFDN0IsMEJBQXNCLE9BQU87QUFDN0IsVUFBTSxPQUFPLElBQUk7QUFDakIsVUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLFNBQVMsR0FBRyxJQUFJO0FBQzFDLG1CQUFlLEVBQUU7QUFDakIsWUFBUSxPQUFPO0FBQUEsRUFDakI7QUFDQSx3QkFBc0IsT0FBTztBQUMvQjtBQUVBLEtBQUssRUFBRSxNQUFNLENBQUMsUUFBUTtBQUNwQixVQUFRLE1BQU0sNkJBQTZCLEdBQUc7QUFDaEQsQ0FBQzsiLAogICJuYW1lcyI6IFsiRW5naW5lIiwgImciLCAib2NjIiwgImRvQWxsNiIsICJsZWZ0IiwgIkFJIiwgIkUiLCAicmFuZG9tR2FtZSIsICJnIiwgIlRIUkVFIiwgImciLCAic2NyZWVuIiwgIkUiLCAiQUkiLCAic2MiLCAic3IiLCAicmMiLCAicnIiLCAiY2FudmFzIiwgImciLCAib25UaHJvdyIsICJFIiwgIkUiLCAicGllY2VJZCJdCn0K
