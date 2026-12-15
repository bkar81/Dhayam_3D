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
import * as THREE3 from "three";

// src/rules.ts
var import_engine = __toESM(require_engine());

// src/types.ts
var GEM_PALETTES = {
  blue: { id: "blue", label: "Sapphire", hex: "#1236a8", emissive: "#040c3a", roughness: 0.12, metalness: 0.08 },
  amber: { id: "amber", label: "Amber", hex: "#e07a08", emissive: "#4d2704", roughness: 0.14, metalness: 0.1 },
  red: { id: "red", label: "Ruby", hex: "#b0101e", emissive: "#3a0408", roughness: 0.12, metalness: 0.08 },
  green: { id: "green", label: "Emerald", hex: "#0f8a40", emissive: "#032a12", roughness: 0.12, metalness: 0.08 },
  lavender: { id: "lavender", label: "Amethyst", hex: "#7a1fa8", emissive: "#260938", roughness: 0.14, metalness: 0.08 },
  diamond: { id: "diamond", label: "Topaz", hex: "#139fe0", emissive: "#063a54", roughness: 0.06, metalness: 0.18 },
  pearl: { id: "pearl", label: "Diamond", hex: "#8f98b8", emissive: "#2a2e3c", roughness: 0.22, metalness: 0.12 },
  black: { id: "black", label: "Black", hex: "#2b2d33", emissive: "#0c0d12", roughness: 0.14, metalness: 0.25 },
  violet: { id: "violet", label: "Tanzanite", hex: "#4a2ec8", emissive: "#160c44", roughness: 0.14, metalness: 0.1 },
  pink: { id: "pink", label: "Pink", hex: "#d8609e", emissive: "#4d132d", roughness: 0.14, metalness: 0.08 }
};

// src/rules.ts
var NAMES = {
  // ids stay the same as the 2D game so old save files still load; only the names changed
  diamond: "Topaz",
  amber: "Amber",
  blue: "Sapphire",
  violet: "Tanzanite",
  lavender: "Amethyst",
  pink: "Pink",
  red: "Ruby",
  green: "Emerald",
  black: "Black",
  pearl: "Diamond"
};
var OLD_NAMES = [
  "Blue",
  "Red",
  "Green",
  "Lavender",
  "Pearl",
  "Violet",
  "Diamond",
  "Gold",
  "Topaz",
  "Amber",
  "Pink",
  "Black",
  "Sapphire",
  "Ruby",
  "Emerald",
  "Amethyst",
  "Tanzanite"
];
var PICK_ORDER = ["diamond", "amber", "blue", "violet", "lavender", "pink", "red", "green", "black", "pearl"];
var isOldDefaultName = (n) => OLD_NAMES.includes(n) || Object.values(NAMES).includes(n);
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
      if (isOldDefaultName(p.name)) p.name = NAMES[p.color];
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
import * as THREE2 from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// src/gemcoin.ts
import * as THREE from "three";
var PROFILE = [0, 1.1421, 1, 0.0713, 1.1316, 3, 0.1032, 1.1211, 5, 0.1247, 1.1105, 7, 0.1418, 1.1, 9, 0.1561, 1.0895, 11, 0.1684, 1.0789, 13, 0.1789, 1.0684, 15, 0.1892, 1.0579, 17, 0.1976, 1.0474, 19, 0.205, 1.0368, 21, 0.2121, 1.0263, 23, 0.2176, 1.0158, 25, 0.2224, 1.0053, 27, 0.2268, 0.9947, 29, 0.2308, 0.9842, 31, 0.2339, 0.9737, 33, 0.2368, 0.9632, 35, 0.2384, 0.9526, 37, 0.2395, 0.9421, 39, 0.2395, 0.9316, 41, 0.2397, 0.9211, 43, 0.2397, 0.9105, 45, 0.2392, 0.9, 47, 0.2371, 0.8895, 49, 0.2345, 0.8789, 51, 0.2313, 0.8684, 53, 0.2268, 0.8579, 55, 0.2216, 0.8474, 57, 0.2155, 0.8368, 59, 0.2089, 0.8263, 61, 0.2011, 0.8158, 63, 0.1924, 0.8053, 65, 0.1847, 0.7947, 67, 0.1813, 0.7842, 69, 0.1845, 0.7737, 71, 0.1897, 0.7632, 73, 0.1942, 0.7526, 75, 0.1968, 0.7421, 77, 0.1968, 0.7316, 79, 0.1926, 0.7211, 81, 0.1845, 0.7105, 83, 0.1782, 0.7, 85, 0.1766, 0.6895, 87, 0.1792, 0.6789, 89, 0.1837, 0.6684, 91, 0.1889, 0.6579, 93, 0.1942, 0.6474, 95, 0.2, 0.6368, 97, 0.2058, 0.6263, 99, 0.2121, 0.6158, 101, 0.2182, 0.6053, 103, 0.2239, 0.5947, 105, 0.23, 0.5842, 107, 0.2366, 0.5737, 109, 0.2432, 0.5632, 111, 0.2495, 0.5526, 113, 0.2558, 0.5421, 115, 0.2624, 0.5316, 117, 0.2684, 0.5211, 119, 0.2745, 0.5105, 121, 0.2805, 0.5, 123, 0.2866, 0.4895, 125, 0.2921, 0.4789, 127, 0.2974, 0.4684, 129, 0.3026, 0.4579, 131, 0.3082, 0.4474, 133, 0.3134, 0.4368, 135, 0.3182, 0.4263, 137, 0.3232, 0.4158, 139, 0.3271, 0.4053, 141, 0.3305, 0.3947, 143, 0.3345, 0.3842, 145, 0.3368, 0.3737, 147, 0.3397, 0.3632, 149, 0.3418, 0.3526, 151, 0.3439, 0.3421, 153, 0.3455, 0.3316, 155, 0.3476, 0.3211, 157, 0.3484, 0.3105, 159, 0.3487, 0.3, 161, 0.3489, 0.2895, 163, 0.3505, 0.2789, 165, 0.3547, 0.2684, 167, 0.3613, 0.2579, 169, 0.3682, 0.2474, 171, 0.3737, 0.2368, 173, 0.3784, 0.2263, 175, 0.3811, 0.2158, 177, 0.3837, 0.2053, 179, 0.3861, 0.1947, 181, 0.3871, 0.1842, 183, 0.3858, 0.1737, 185, 0.3861, 0.1632, 187, 0.3871, 0.1526, 189, 0.3882, 0.1421, 191, 0.3887, 0.1316, 193, 0.3897, 0.1211, 195, 0.3921, 0.1105, 197, 0.3942, 0.1, 199, 0.3966, 0.0895, 201, 0.3987, 0.0789, 203, 0.4008, 0.0684, 205, 0.4011, 0.0579, 207, 0.3997, 0.0474, 209, 0.3971, 0.0368, 211, 0.3937, 0.0263, 213, 0.3884, 0.0158, 215, 0.3813, 53e-4, 217, 0, 0, 218.5];
var ROW_COLLAR = 69;
var ROW_BODY = 93;
var ROW_BASE = 171;
var ROW_END = 218;
var SEGMENTS = 64;
function uvFor(band, u, row) {
  if (band === "collar") return [u, 1 - Math.min(Math.max((row - ROW_COLLAR) / (ROW_BODY - ROW_COLLAR), 0), 1)];
  if (band === "base") return [u * 7, 1 - Math.min(Math.max((row - ROW_BASE) / (ROW_END - ROW_BASE), 0), 1)];
  return [u * 2, 1 - row / 154];
}
function bandGeometry(band, from, to) {
  const n = PROFILE.length / 3;
  const R2 = (i) => PROFILE[i * 3], Y = (i) => PROFILE[i * 3 + 1], W = (i) => PROFILE[i * 3 + 2];
  const idx = [];
  for (let i = 0; i < n; i++) if (W(i) >= from && W(i) <= to) idx.push(i);
  const pos = [], nor = [], uv = [], tri = [];
  for (const i of idx) {
    const a = Math.max(i - 1, 0), b = Math.min(i + 1, n - 1);
    let nr = -(Y(b) - Y(a)), ny = R2(b) - R2(a);
    const l = Math.hypot(nr, ny) || 1;
    nr /= l;
    ny /= l;
    for (let j = 0; j <= SEGMENTS; j++) {
      const u = j / SEGMENTS, ph = u * Math.PI * 2, c = Math.cos(ph), s = Math.sin(ph);
      pos.push(R2(i) * s, Y(i), R2(i) * c);
      nor.push(nr * s, ny, nr * c);
      const t = uvFor(band, u, W(i));
      uv.push(t[0], t[1]);
    }
  }
  const w = SEGMENTS + 1;
  for (let k = 0; k < idx.length - 1; k++) for (let j = 0; j < SEGMENTS; j++) {
    const p = k * w + j, q = p + w;
    tri.push(p, q, p + 1, p + 1, q, q + 1);
  }
  const g2 = new THREE.BufferGeometry();
  g2.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g2.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
  g2.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g2.setIndex(tri);
  g2.computeBoundingSphere();
  return g2;
}
var GEOMS = null;
function geoms() {
  if (!GEOMS) GEOMS = {
    head: bandGeometry("head", 0, ROW_COLLAR),
    collar: bandGeometry("collar", ROW_COLLAR, ROW_BODY),
    body: bandGeometry("body", ROW_BODY, ROW_BASE),
    base: bandGeometry("base", ROW_BASE, ROW_END + 1)
  };
  return GEOMS;
}
var loader = new THREE.TextureLoader();
var texCache = /* @__PURE__ */ new Map();
function tex(url) {
  let t = texCache.get(url);
  if (!t) {
    t = loader.load(url);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    texCache.set(url, t);
  }
  return t;
}
var goldBeads = null;
var goldLotus = null;
function goldMat(url) {
  const t = tex(url);
  return new THREE.MeshStandardMaterial({
    color: 16777215,
    map: t,
    bumpMap: t,
    bumpScale: 1.2,
    emissive: 16777215,
    emissiveMap: t,
    emissiveIntensity: 0.14,
    metalness: 0.9,
    roughness: 0.32
  });
}
var gemMats = /* @__PURE__ */ new Map();
function gemMaterial(gem) {
  let m = gemMats.get(gem);
  if (!m) {
    const t = tex(`assets/textures/gems/gem_${gem}.webp`);
    m = new THREE.MeshPhysicalMaterial({
      color: 16777215,
      map: t,
      emissive: 16777215,
      emissiveMap: t,
      emissiveIntensity: gem === "black" ? 0.08 : 0.3,
      roughness: 0.1,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.04
    });
    gemMats.set(gem, m);
  }
  return m;
}
function buildGemCoin(gem) {
  const g2 = geoms();
  goldBeads = goldBeads || goldMat("assets/textures/gems/gold_beads.webp");
  goldLotus = goldLotus || goldMat("assets/textures/gems/gold_lotus.webp");
  const gm = gemMaterial(gem);
  const grp = new THREE.Group();
  const add = (name, geo, mat) => {
    const m = new THREE.Mesh(geo, mat);
    m.name = name;
    m.castShadow = true;
    m.receiveShadow = true;
    grp.add(m);
  };
  add("GemHead", g2.head, gm);
  add("GoldCollar", g2.collar, goldBeads);
  add("GemBody", g2.body, gm);
  add("GoldBase", g2.base, goldLotus);
  return grp;
}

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
var TRAY_CENTER = new THREE2.Vector3(8.45, 0.24, 1.35);
var DhayamScene3D = class {
  constructor(canvas2) {
    this.canvas = canvas2;
    this.renderer = new THREE2.WebGLRenderer({ canvas: canvas2, antialias: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE2.SRGBColorSpace;
    this.renderer.toneMapping = THREE2.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE2.PCFShadowMap;
    this.scene = new THREE2.Scene();
    this.scene.background = new THREE2.Color(2035720);
    this.scene.fog = new THREE2.FogExp2(2035720, 0.015);
    const pmrem = new THREE2.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    pmrem.dispose();
    this.camera = new THREE2.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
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
    const destGeo = new THREE2.RingGeometry(0.28, 0.42, 32);
    destGeo.rotateX(-Math.PI / 2);
    this.destMarkerMat = new THREE2.MeshBasicMaterial({
      color: 5431418,
      transparent: true,
      opacity: 0.9,
      side: THREE2.DoubleSide
    });
    this.destMarker = new THREE2.Mesh(destGeo, this.destMarkerMat);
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
  dieTemplate = null;
  pawns = /* @__PURE__ */ new Map();
  pawnGroup = new THREE2.Group();
  destMarker;
  destMarkerMat;
  particles = [];
  particleGroup = new THREE2.Group();
  dieMeshA = null;
  dieMeshB = null;
  diceAnim = {
    active: false,
    elapsed: 0,
    duration: 0.78,
    result: null,
    startPosA: new THREE2.Vector3(),
    endPosA: new THREE2.Vector3(),
    startPosB: new THREE2.Vector3(),
    endPosB: new THREE2.Vector3(),
    targetRotXA: 0,
    targetRotXB: 0,
    targetRotYA: 0,
    targetRotYB: 0,
    onComplete: null
  };
  raycaster = new THREE2.Raycaster();
  pointer = new THREE2.Vector2();
  pointerDownPos = new THREE2.Vector2();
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
    const loader2 = new GLTFLoader();
    const [dieGltf, frameGltf] = await Promise.all([
      loader2.loadAsync("assets/models/dhayakattai.glb"),
      loader2.loadAsync("assets/models/board_frame.glb")
    ]);
    this.dieTemplate = dieGltf.scene;
    const frame = frameGltf.scene;
    frame.traverse((child) => {
      if (child.isMesh) {
        const m = child;
        m.castShadow = true;
        m.receiveShadow = true;
        if (m.name.includes("BoardPlinth")) {
          m.material = new THREE2.MeshStandardMaterial({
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
    const hemi = new THREE2.HemisphereLight(16773590, 3874832, 1.35);
    this.scene.add(hemi);
    const key = new THREE2.DirectionalLight(16769453, 2.75);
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
    const rim = new THREE2.DirectionalLight(16758886, 0.95);
    rim.position.set(-10, 9, -8);
    this.scene.add(rim);
    const trayLight = new THREE2.PointLight(16766858, 14, 10, 2);
    trayLight.position.set(TRAY_CENTER.x, 3.6, TRAY_CENTER.z);
    this.scene.add(trayLight);
  }
  buildTableAndBoard() {
    const texLoader = new THREE2.TextureLoader();
    const tableTex = texLoader.load("assets/textures/table_wood.png");
    tableTex.colorSpace = THREE2.SRGBColorSpace;
    tableTex.wrapS = THREE2.RepeatWrapping;
    tableTex.wrapT = THREE2.RepeatWrapping;
    tableTex.repeat.set(3, 3);
    tableTex.anisotropy = 8;
    const tableGeo = new THREE2.PlaneGeometry(46, 46);
    tableGeo.rotateX(-Math.PI / 2);
    const tableMat = new THREE2.MeshStandardMaterial({
      map: tableTex,
      roughness: 0.52,
      metalness: 0.05
    });
    const tableMesh = new THREE2.Mesh(tableGeo, tableMat);
    tableMesh.receiveShadow = true;
    tableMesh.position.y = -0.01;
    this.scene.add(tableMesh);
    const boardTex = texLoader.load("assets/textures/board_top.png");
    boardTex.colorSpace = THREE2.SRGBColorSpace;
    boardTex.anisotropy = 8;
    const boardGeo = new THREE2.PlaneGeometry(BOARD_SIZE, BOARD_SIZE);
    boardGeo.rotateX(-Math.PI / 2);
    const boardMat = new THREE2.MeshStandardMaterial({
      map: boardTex,
      roughness: 0.44,
      metalness: 0.08
    });
    this.boardMat = boardMat;
    this.boardTex = boardTex;
    const boardMesh = new THREE2.Mesh(boardGeo, boardMat);
    boardMesh.position.y = BOARD_SURFACE_Y;
    boardMesh.receiveShadow = true;
    this.scene.add(boardMesh);
    const studGeo = new THREE2.SphereGeometry(0.24, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const studMat = new THREE2.MeshStandardMaterial({
      color: 15251784,
      metalness: 0.92,
      roughness: 0.18
    });
    const stud = new THREE2.Mesh(studGeo, studMat);
    stud.position.set(0, BOARD_SURFACE_Y - 0.02, 0);
    stud.castShadow = true;
    this.scene.add(stud);
  }
  buildDiceTray() {
    const trayGroup = new THREE2.Group();
    trayGroup.position.set(TRAY_CENTER.x, 0, TRAY_CENTER.z);
    const woodMat = new THREE2.MeshStandardMaterial({
      color: 3873549,
      roughness: 0.38,
      metalness: 0.08
    });
    const velvetMat = new THREE2.MeshStandardMaterial({
      color: 1059174,
      roughness: 0.92,
      metalness: 0.02
    });
    const brassMat = new THREE2.MeshStandardMaterial({
      color: 14922828,
      metalness: 0.92,
      roughness: 0.22
    });
    const base = new THREE2.Mesh(new THREE2.BoxGeometry(2.9, 0.22, 3.3), woodMat);
    base.position.y = 0.11;
    base.castShadow = true;
    base.receiveShadow = true;
    trayGroup.add(base);
    const velvet = new THREE2.Mesh(new THREE2.BoxGeometry(2.45, 0.06, 2.85), velvetMat);
    velvet.position.y = 0.23;
    velvet.receiveShadow = true;
    trayGroup.add(velvet);
    this.trayHitbox = velvet;
    for (let i = 0; i < 2; i++) {
      const geo = new THREE2.PlaneGeometry(2.45, 2.85);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE2.MeshStandardMaterial({ roughness: 0.9, metalness: 0.02, transparent: true, opacity: 0, depthWrite: false });
      const mesh = new THREE2.Mesh(geo, mat);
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
      const rail = new THREE2.Mesh(new THREE2.BoxGeometry(rw, railH, rd), woodMat);
      rail.position.set(rx, railH * 0.5, rz);
      rail.castShadow = true;
      rail.receiveShadow = true;
      trayGroup.add(rail);
    }
    for (const sx of [-1.34, 1.34]) {
      for (const sz of [-1.54, 1.54]) {
        const pin = new THREE2.Mesh(new THREE2.SphereGeometry(0.09, 12, 10), brassMat);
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
    const camPos = isNarrow ? new THREE2.Vector3(0.5, 19.5, 15.2) : new THREE2.Vector3(2.4, 15.8, 13);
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
    for (const piece of state.pieces) {
      const player = state.players[piece.playerIndex];
      const gemMat = gemMaterial(player.gem);
      const root = new THREE2.Group();
      root.userData.pieceId = piece.id;
      const makeSubPawn = (scale) => {
        const coin = buildGemCoin(player.gem);
        coin.scale.setScalar(scale);
        coin.traverse((child) => {
          if (child.isMesh) child.userData.pieceId = piece.id;
        });
        return coin;
      };
      const primaryMesh = makeSubPawn(0.76);
      root.add(primaryMesh);
      const joduTwin = makeSubPawn(0.68);
      joduTwin.position.set(0.24, 0, 0.04);
      joduTwin.visible = false;
      root.add(joduTwin);
      const joduRingGeo = new THREE2.TorusGeometry(0.32, 0.038, 12, 28);
      joduRingGeo.rotateX(Math.PI / 2);
      const joduRingMat = new THREE2.MeshStandardMaterial({
        color: 16765538,
        metalness: 0.92,
        roughness: 0.18
      });
      const joduRing = new THREE2.Mesh(joduRingGeo, joduRingMat);
      joduRing.position.set(0.05, 0.04, 0);
      joduRing.visible = false;
      root.add(joduRing);
      const pazhaGeo = new THREE2.SphereGeometry(0.085, 14, 12);
      const pazhaMat = new THREE2.MeshStandardMaterial({
        color: 16762928,
        emissive: 16750848,
        emissiveIntensity: 0.85,
        roughness: 0.2,
        metalness: 0.4
      });
      const pazhaBadge = new THREE2.Mesh(pazhaGeo, pazhaMat);
      pazhaBadge.position.set(0.22, 0.92, 0);
      pazhaBadge.visible = false;
      root.add(pazhaBadge);
      const ringGeo = new THREE2.RingGeometry(0.28, 0.39, 28);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE2.MeshBasicMaterial({
        color: 16769140,
        transparent: true,
        opacity: 0.92,
        side: THREE2.DoubleSide
      });
      const selectRing = new THREE2.Mesh(ringGeo, ringMat);
      selectRing.position.y = 0.025;
      selectRing.visible = false;
      root.add(selectRing);
      this.pawnGroup.add(root);
      const pos = new THREE2.Vector3(0, BOARD_SURFACE_Y, 0);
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
    let tex2 = this.badgeTex.get(n);
    if (!tex2) {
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
      tex2 = new THREE2.CanvasTexture(cv);
      tex2.colorSpace = THREE2.SRGBColorSpace;
      this.badgeTex.set(n, tex2);
    }
    if (!pv.countBadge) {
      const sp = new THREE2.Sprite(new THREE2.SpriteMaterial({ map: tex2, depthTest: false, transparent: true }));
      sp.raycast = () => {
      };
      sp.renderOrder = 5;
      sp.scale.setScalar(0.4);
      sp.position.set(0.3, 0.32, 0.3);
      pv.root.add(sp);
      pv.countBadge = sp;
    }
    pv.countBadge.material.map = tex2;
    pv.countBadge.visible = true;
  }
  setPawnTarget(pv, x, y, z, instant, arcHeight, scale = 1) {
    pv.scaleTarget = scale;
    if (instant) pv.root.scale.setScalar(scale);
    const next = new THREE2.Vector3(x, y, z);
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
      startPosA: new THREE2.Vector3(TRAY_CENTER.x - 0.3, TRAY_CENTER.y + 2.5, TRAY_CENTER.z - 0.75),
      endPosA: new THREE2.Vector3(TRAY_CENTER.x + (Math.random() - 0.5) * 0.22, TRAY_CENTER.y + 0.27, TRAY_CENTER.z - 0.52),
      startPosB: new THREE2.Vector3(TRAY_CENTER.x + 0.3, TRAY_CENTER.y + 2.7, TRAY_CENTER.z + 0.75),
      endPosB: new THREE2.Vector3(TRAY_CENTER.x + (Math.random() - 0.5) * 0.22, TRAY_CENTER.y + 0.27, TRAY_CENTER.z + 0.52),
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
    const geo = new THREE2.OctahedronGeometry(0.09, 0);
    for (let i = 0; i < count; i++) {
      const mat = new THREE2.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 1 });
      const mesh = new THREE2.Mesh(geo, mat);
      mesh.position.set(wp.x, BOARD_SURFACE_Y + 0.45, wp.z);
      const ang = Math.random() * Math.PI * 2;
      const spd = 1.4 + Math.random() * 2.4;
      const vel = new THREE2.Vector3(Math.cos(ang) * spd, 2.5 + Math.random() * 2.4, Math.sin(ang) * spd);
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
      const tex2 = new THREE2.CanvasTexture(cv);
      tex2.mipmaps = levels;
      tex2.generateMipmaps = false;
      tex2.minFilter = THREE2.LinearMipmapLinearFilter;
      tex2.magFilter = THREE2.LinearFilter;
      tex2.colorSpace = THREE2.SRGBColorSpace;
      tex2.anisotropy = 8;
      const old = this.boardTex;
      this.boardMat.map = tex2;
      this.boardMat.needsUpdate = true;
      this.boardTex = tex2;
      if (old && old !== tex2) old.dispose();
    }).catch(() => {
      if (key === this.boardLookKey) this.boardLookKey = "";
    });
  }
  /** The dice tray shows the current player's velvet mat, fading on turn change (as in 2D). */
  setTrayMat(color, src) {
    if (color === this.matNow || this.matLayers.length < 2) return;
    this.matNow = color;
    let tex2 = this.texCache.get(src);
    if (!tex2) {
      tex2 = new THREE2.TextureLoader().load(src);
      tex2.colorSpace = THREE2.SRGBColorSpace;
      tex2.center.set(0.5, 0.5);
      tex2.rotation = Math.PI / 2;
      tex2.anisotropy = 4;
      this.texCache.set(src, tex2);
    }
    const [a, b] = this.matLayers[0].mat.opacity <= this.matLayers[1].mat.opacity ? [this.matLayers[0], this.matLayers[1]] : [this.matLayers[1], this.matLayers[0]];
    a.mat.map = tex2;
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
    const out = new THREE2.Vector3(home.x, 0, home.z).normalize();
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
  diamond: "#139fe0",
  amber: "#e07a08",
  blue: "#1236a8",
  violet: "#4a2ec8",
  lavender: "#7a1fa8",
  pink: "#d8609e",
  red: "#b0101e",
  green: "#0f8a40",
  black: "#2b2d33",
  pearl: "#8f98b8"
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
  victory: "assets/audio/victory.wav",
  celebrate: "assets/audio/celebrate.mp3",
  celebrate_first: "assets/audio/celebrate_first.mp3"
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
  /** Lowers the background music for a while (so a celebration tune can be heard), then brings it back. */
  duckMusic(ms) {
    const el = this.bgmEl;
    if (!el) return;
    el.volume = 0.05;
    window.clearTimeout(this.duckTimer);
    this.duckTimer = window.setTimeout(() => {
      el.volume = 0.24;
    }, ms);
  }
  duckTimer = 0;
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
  "zoom-overlay",
  "win-overlay"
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
  const isDef = !nm || isOldDefaultName(nm) || /^Player \d$/.test(nm);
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
      const winner = g.players.find((q) => q.seat === seat);
      scene3d.spawnBurstAt(seat, import_engine.default.DONE, 16768102, 40);
      const gAt = g;
      if (winner) window.setTimeout(() => {
        if (g === gAt && winner.rank !== null) celebrate(winner);
      }, 350);
      else if (g.over) window.setTimeout(showWin, 900);
    }
    aiCooldown = ev.won ? 3 : 0.55;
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
var ORD = ["1st", "2nd", "3rd", "4th"];
var MEDAL = ["\u{1F947}", "\u{1F948}", "\u{1F949}", "\u{1F3C5}"];
var CONFETTI = ["#ffd24a", "#ff5a7a", "#4ac8ff", "#7dff8a", "#c78cff", "#ff9a3c", "#ffffff"];
var winTimer = 0;
function celebrate(q) {
  if (!g) return;
  const place = (q.rank || 1) - 1;
  $("win-title").textContent = place === 0 ? "Winner!" : "Finished!";
  $("win-coin").src = coinSrc(q.color);
  $("win-badge").textContent = MEDAL[place] || "\u{1F3C5}";
  $("win-name").textContent = ribbonText(q);
  $("win-sub").textContent = `finishes in ${ORD[place] || place + 1 + "th"} place` + (g.over ? " \xB7 game over" : "");
  const box = $("confetti");
  box.innerHTML = "";
  for (let i = 0; i < 90; i++) {
    const c = document.createElement("i");
    const w = 6 + Math.random() * 8;
    c.style.cssText = `left:${Math.random() * 100}%;width:${w}px;height:${w * 0.5}px;background:${CONFETTI[i % CONFETTI.length]};animation-duration:${2.6 + Math.random() * 2.4}s;animation-delay:${-Math.random() * 4}s;--dx:${Math.round(Math.random() * 120 - 60)}px;--rot:${Math.round(Math.random() * 720 - 360)}deg`;
    box.appendChild(c);
  }
  const tune = place === 0 ? "celebrate_first" : "celebrate";
  audio.duckMusic(place === 0 ? 6e3 : 4200);
  audio.play(tune, 0.95);
  navigator.vibrate?.([60, 60, 120]);
  for (let k = 1; k <= 2; k++) window.setTimeout(() => scene3d.spawnBurstAt(q.seat, import_engine.default.DONE, 16768102, 34), k * 600);
  show("win-overlay");
  window.clearTimeout(winTimer);
  if (ui.replay) winTimer = window.setTimeout(() => closeWin(false), 2800);
}
function closeWin(passTurn) {
  if (!shown("win-overlay")) return;
  window.clearTimeout(winTimer);
  hide("win-overlay");
  $("confetti").innerHTML = "";
  if (!g) return;
  if (g.over) window.setTimeout(showWin, 300);
  else if (passTurn && !ui.replay && import_engine.default.canNext(g)) doNext();
}
$("win-go").onclick = () => {
  audio.unlock();
  closeWin(true);
};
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
    hide("win-overlay");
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
    hide("win-overlay");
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
    while (shown("win-overlay") && !R.stop) await sleep(100);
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
  if (shown("win-overlay")) {
    closeWin(true);
    armBack();
    return;
  }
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
var isDefaultName = (n) => !n || isOldDefaultName(n);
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
  PICK_ORDER.forEach((c) => {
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
  if (shown("win-overlay") && !ui.replay && (e.code === "Enter" || e.code === "Space" || e.code === "Escape")) {
    e.preventDefault();
    closeWin(true);
    return;
  }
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
  const timer = new THREE3.Timer();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RoYXlhbTJkL2VuZ2luZS5qcyIsICIuLi9zcmMvZGhheWFtMmQvYWkuanMiLCAiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL3J1bGVzLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvYWkudHMiLCAiLi4vc3JjL3NjZW5lM2QudHMiLCAiLi4vc3JjL2dlbWNvaW4udHMiLCAiLi4vc3JjL2JvYXJkLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKiBDb3BpZWQgdW5jaGFuZ2VkIGZyb20gdGhlIDJEIERoYXlhbSBnYW1lIChnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0sIHNyYy9lbmdpbmUuanMpIHNvIGJvdGggZ2FtZXMgZm9sbG93IGV4YWN0bHkgdGhlIHNhbWUgcnVsZXMuICovXG4vKiA9PT09PSBEaGF5YW0gcnVsZXMgZW5naW5lIChwdXJlLCBubyBET00pID09PT09ICovXG5jb25zdCBFbmdpbmUgPSAoKCkgPT4ge1xuICBjb25zdCBDT0xPUlMgPSBbJ2FtYmVyJywgJ2JsdWUnLCAncmVkJywgJ2dyZWVuJ107ICAgICAvLyBkZWZhdWx0IGNvaW4gY29sb3VyIHBlciBzZWF0IGs6IDAgYm90dG9tLCAxIGxlZnQsIDIgdG9wLCAzIHJpZ2h0ICh0dXJuIG9yZGVyKVxuICBjb25zdCBBTExfQ09MT1JTID0gWydhbWJlcicsICdibHVlJywgJ3JlZCcsICdncmVlbicsICdkaWFtb25kJywgJ3BlYXJsJywgJ2JsYWNrJywgJ3Zpb2xldCcsICdwaW5rJywgJ2xhdmVuZGVyJ107XG4gIGNvbnN0IFRIUk9XUyA9IFsxLCAyLCAzLCA0LCA1LCA2LCAxMl07XG4gIGNvbnN0IEJBU0UgPSAtMSwgTEFTVF9MT09QID0gNTEsIFBPSU5UOSA9IDU3LCBET05FID0gNTgsIEhPTUVfQ09MX0VORCA9IDQ7XG4gIGNvbnN0IEVYVFJBX1JPTEwgPSBuZXcgU2V0KFsxLCA1LCA2LCAxMl0pO1xuXG4gIC8vIE9yYW5nZS9nb2xkIChib3R0b20pIHBhdGgsIHN0ZXBzIDAuLjUxIGFzIFtjb2wscm93XVxuICBjb25zdCBQMCA9IFtbNiw4XSxbNiw5XSxbNiwxMF0sWzYsMTFdLFs2LDEyXSxbNSwxMl0sWzUsMTFdLFs1LDEwXSxbNSw5XSxbNSw4XSxbNCw4XSxcbiAgICBbNCw3XSxbMyw3XSxbMiw3XSxbMSw3XSxbMCw3XSxbMCw2XSxbMCw1XSxbMSw1XSxbMiw1XSxbMyw1XSxbNCw1XSxbNCw0XSxcbiAgICBbNSw0XSxbNSwzXSxbNSwyXSxbNSwxXSxbNSwwXSxbNiwwXSxbNywwXSxbNywxXSxbNywyXSxbNywzXSxbNyw0XSxbOCw0XSxcbiAgICBbOCw1XSxbOSw1XSxbMTAsNV0sWzExLDVdLFsxMiw1XSxbMTIsNl0sWzEyLDddLFsxMSw3XSxbMTAsN10sWzksN10sWzgsN10sWzgsOF0sXG4gICAgWzcsOF0sWzcsOV0sWzcsMTBdLFs3LDExXSxbNywxMl1dO1xuICBjb25zdCBTQUZFID0gbmV3IFNldChbJzQsNCcsJzgsNCcsJzQsOCcsJzgsOCcsJzYsMCcsJzAsNicsJzEyLDYnLCc2LDEyJ10pO1xuICBmdW5jdGlvbiByb3RDZWxsKGMsIHIsIGspIHsgZm9yIChsZXQgaSA9IDA7IGkgPCBrOyBpKyspIHsgY29uc3QgdCA9IGM7IGMgPSAxMiAtIHI7IHIgPSB0OyB9IHJldHVybiBbYywgcl07IH1cbiAgY29uc3QgQ0VMTCA9IENPTE9SUy5tYXAoKF8sIGspID0+IFAwLm1hcCgoW2MsIHJdKSA9PiByb3RDZWxsKGMsIHIsIGspKSk7XG4gIGNvbnN0IGNlbGxLZXkgPSAoaywgc3RlcCkgPT4gQ0VMTFtrXVtzdGVwXS5qb2luKCcsJyk7XG4gIGNvbnN0IGlzU2FmZVN0ZXAgPSAoaywgc3RlcCkgPT4gU0FGRS5oYXMoY2VsbEtleShrLCBzdGVwKSk7XG4gIGNvbnN0IG9uTG9vcCA9IHMgPT4gcyA+PSAwICYmIHMgPD0gTEFTVF9MT09QO1xuXG4gIGNvbnN0IGNsb25lID0gbyA9PiBKU09OLnBhcnNlKEpTT04uc3RyaW5naWZ5KG8pKTtcbiAgY29uc3QgZW1wdHlUYWxseSA9ICgpID0+ICh7MTowLDI6MCwzOjAsNDowLDU6MCw2OjAsMTI6MH0pO1xuICBjb25zdCB0YWxseVRvdGFsID0gdCA9PiBUSFJPV1MucmVkdWNlKChhLCB2KSA9PiBhICsgdFt2XSwgMCk7XG4gIGNvbnN0IGNvbWJvS2V5ID0gYyA9PiBjLnNsaWNlKCkuc29ydCgoYSwgYikgPT4gYSAtIGIpLmpvaW4oJysnKTtcblxuICBmdW5jdGlvbiBuZXdHYW1lKHNlYXRzKSB7XG4gICAgY29uc3QgcGxheWVycyA9IHNlYXRzLm1hcChzID0+ICh7IHNlYXQ6IHMuc2VhdCwgY29sb3I6IHMuY29sb3IgfHwgQ09MT1JTW3Muc2VhdF0sIG5hbWU6IHMubmFtZSwgYXV0bzogISFzLmF1dG8sXG4gICAgICBjb2luczogW0JBU0UsQkFTRSxCQVNFLEJBU0UsQkFTRSxCQVNFXSwgcGFpcjogWy0xLC0xLC0xLC0xLC0xLC0xXSwgb3BlbmVkOiBmYWxzZSwgc3RydWNrOiBmYWxzZSwgcmFuazogbnVsbCB9KSk7XG4gICAgcGxheWVycy5zb3J0KChhLCBiKSA9PiBhLnNlYXQgLSBiLnNlYXQpO1xuICAgIHJldHVybiB7IHBsYXllcnMsIHR1cm46IDAsIHBoYXNlOiAncm9sbCcsIHRhbGx5OiBlbXB0eVRhbGx5KCksIHJvdW5kOiBbXSwgYm9udXM6IDAsXG4gICAgICBmb3JiaWRkZW46IFtdLCBzdHJpa2VzOiBbXSwgaGlzdG9yeTogW10sIHJlZG86IFtdLCByYW5rczogW10sIG92ZXI6IGZhbHNlLFxuICAgICAgbXNnOiBgJHtwbGF5ZXJzWzBdLm5hbWV9OiByb2xsIHRoZSBkaGF5YWthdHRhaWAsIGxhc3RSb2xsOiBudWxsIH07XG4gIH1cbiAgY29uc3QgY3VyID0gZyA9PiBnLnBsYXllcnNbZy50dXJuXTtcbiAgY29uc3Qgc25hcCA9IGcgPT4gY2xvbmUoeyBwbGF5ZXJzOiBnLnBsYXllcnMsIHRhbGx5OiBnLnRhbGx5LCBib251czogZy5ib251cywgcGhhc2U6IGcucGhhc2UsIHJhbmtzOiBnLnJhbmtzLCBvdmVyOiBnLm92ZXIsIG1zZzogZy5tc2csIHN0cmlrZXM6IGcuc3RyaWtlcyB9KTtcbiAgZnVuY3Rpb24gcmVzdG9yZShnLCBzKSB7IE9iamVjdC5hc3NpZ24oZywgY2xvbmUocykpOyB9XG5cbiAgLy8gLS0tLS0tLS0tLSB1bml0cyAtLS0tLS0tLS0tXG4gIGNvbnN0IGlzU2luZ2xlID0gKHAsIGkpID0+ICFwLnBhaXIgfHwgcC5wYWlyW2ldIDwgMDtcbiAgZnVuY3Rpb24gc2luZ2xlc0F0KHAsIHN0ZXApIHsgY29uc3QgciA9IFtdOyBwLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHsgaWYgKGMgPT09IHN0ZXAgJiYgaXNTaW5nbGUocCwgaSkpIHIucHVzaChpKTsgfSk7IHJldHVybiByOyB9XG4gIGZ1bmN0aW9uIGpvZHVzQXQocCwgc3RlcCkgeyBjb25zdCByID0gW107IHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4geyBpZiAoYyA9PT0gc3RlcCAmJiAhaXNTaW5nbGUocCwgaSkgJiYgcC5wYWlyW2ldID4gaSkgci5wdXNoKFtpLCBwLnBhaXJbaV1dKTsgfSk7IHJldHVybiByOyB9XG4gIGZ1bmN0aW9uIGpvZHVzT2YocCkgeyBjb25zdCByID0gW107IHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4geyBpZiAoIWlzU2luZ2xlKHAsIGkpICYmIHAucGFpcltpXSA+IGkpIHIucHVzaCh7IHN0ZXA6IGMsIGE6IGksIGI6IHAucGFpcltpXSB9KTsgfSk7IHJldHVybiByOyB9XG5cbiAgLy8gLS0tLS0tLS0tLSBzaW5nbGUtY29pbiBtb3ZlcyAtLS0tLS0tLS0tXG4gIGZ1bmN0aW9uIGxlZ2FsTW92ZXNGb3IocCwgdCwgZm9yYmlkZGVuKSB7XG4gICAgY29uc3QgcmVzID0gW10sIHNlZW4gPSBuZXcgU2V0KCk7XG4gICAgY29uc3QgaW5CYXNlID0gcC5jb2lucy5zb21lKGMgPT4gYyA9PT0gQkFTRSk7XG4gICAgcC5jb2lucy5mb3JFYWNoKChzLCBpKSA9PiB7XG4gICAgICBpZiAoIWlzU2luZ2xlKHAsIGkpIHx8IHNlZW4uaGFzKHMpKSByZXR1cm47IHNlZW4uYWRkKHMpO1xuICAgICAgbGV0IHRvID0gbnVsbDtcbiAgICAgIGlmIChzID09PSBCQVNFKSB7IGlmICh0ID09PSAxIHx8IHQgPT09IDUpIHRvID0gMDsgfVxuICAgICAgZWxzZSBpZiAocyA8IERPTkUpIHtcbiAgICAgICAgaWYgKHQgPT09IDEgJiYgaW5CYXNlKSByZXR1cm47ICAgICAgICAgICAgICAgICAgIC8vIGRoYXlhbSBnb2VzIHRvIHRoZSBiYXNlIGNvaW5zIGZpcnN0XG4gICAgICAgIGNvbnN0IG4gPSBzICsgdDtcbiAgICAgICAgaWYgKG4gPD0gRE9ORSAmJiAocC5zdHJ1Y2sgfHwgbiA8PSBMQVNUX0xPT1ApKSB0byA9IG47XG4gICAgICB9XG4gICAgICBpZiAodG8gPT09IG51bGwpIHJldHVybjtcbiAgICAgIGlmIChmb3JiaWRkZW4gJiYgZm9yYmlkZGVuLmluY2x1ZGVzKGAke3N9OiR7dH1gKSkgcmV0dXJuO1xuICAgICAgcmVzLnB1c2goeyBraW5kOiAnbW92ZScsIGZyb206IHMsIHRvLCB0IH0pO1xuICAgIH0pO1xuICAgIHJldHVybiByZXM7XG4gIH1cbiAgZnVuY3Rpb24gY2FuQWxsNihwLCB0YWxseSkgeyByZXR1cm4gcC5jb2lucy5ldmVyeShjID0+IGMgPT09IEJBU0UpICYmIHRhbGx5WzFdID4gMCAmJiB0YWxseVs1XSA+IDA7IH1cblxuICAvLyAtLS0tLS0tLS0tIGpvZHUgLS0tLS0tLS0tLVxuICAvLyBzdGFydGluZyBwb2ludHMgZm9yIGEgam9kdSBtb3ZlOiBleGlzdGluZyBqb2R1cywgb3IgMisgc2luZ2xlIGNvaW5zIG9uIHRoZSBzYW1lIGhvbWUtY29sdW1uIHNxdWFyZVxuICBmdW5jdGlvbiBqb2R1U291cmNlcyhwKSB7XG4gICAgY29uc3Qgc3JjID0gbmV3IE1hcCgpOyAgIC8vIHN0ZXAgLT4gJ2pvZHUnIHwgJ2Zvcm0nXG4gICAgam9kdXNPZihwKS5mb3JFYWNoKGogPT4geyBpZiAoai5zdGVwIDwgRE9ORSkgc3JjLnNldChqLnN0ZXAsICdqb2R1Jyk7IH0pO1xuICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IEhPTUVfQ09MX0VORDsgcysrKSBpZiAoIXNyYy5oYXMocykgJiYgc2luZ2xlc0F0KHAsIHMpLmxlbmd0aCA+PSAyKSBzcmMuc2V0KHMsICdmb3JtJyk7XG4gICAgcmV0dXJuIHNyYztcbiAgfVxuICAvLyBldmVyeSBzdWItbXVsdGlzZXQgb2YgdGhlIHRhbGx5IHdpdGggYW4gZXZlbiB0b3RhbCAobm8gMXMgd2hpbGUgY29pbnMgd2FpdCBpbiB0aGUgY2VudHJlKVxuICBmdW5jdGlvbiBldmVuQ29tYm9zKHRhbGx5LCBub09uZXMpIHtcbiAgICBjb25zdCB2YWxzID0gVEhST1dTLmZpbHRlcih2ID0+IHRhbGx5W3ZdID4gMCAmJiAhKG5vT25lcyAmJiB2ID09PSAxKSksIG91dCA9IFtdO1xuICAgIChmdW5jdGlvbiByZWMoaSwgYWNjLCBzdW0pIHtcbiAgICAgIGlmIChpID09PSB2YWxzLmxlbmd0aCkgeyBpZiAoYWNjLmxlbmd0aCAmJiBzdW0gJSAyID09PSAwKSBvdXQucHVzaChhY2Muc2xpY2UoKSk7IHJldHVybjsgfVxuICAgICAgY29uc3QgdiA9IHZhbHNbaV07XG4gICAgICBmb3IgKGxldCBuID0gMDsgbiA8PSB0YWxseVt2XTsgbisrKSB7IGZvciAobGV0IGsgPSAwOyBrIDwgbjsgaysrKSBhY2MucHVzaCh2KTsgcmVjKGkgKyAxLCBhY2MsIHN1bSArIHYgKiBuKTsgZm9yIChsZXQgayA9IDA7IGsgPCBuOyBrKyspIGFjYy5wb3AoKTsgfVxuICAgIH0pKDAsIFtdLCAwKTtcbiAgICByZXR1cm4gb3V0O1xuICB9XG4gIGZ1bmN0aW9uIGpvZHVUYXJnZXQocCwgZnJvbSwgY29tYm8pIHtcbiAgICBjb25zdCBoID0gY29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyAyOyBjb25zdCB0byA9IGZyb20gKyBoO1xuICAgIGlmICh0byA+IERPTkUpIHJldHVybiBudWxsOyBpZiAoIXAuc3RydWNrICYmIHRvID4gTEFTVF9MT09QKSByZXR1cm4gbnVsbDsgcmV0dXJuIHRvO1xuICB9XG4gIGZ1bmN0aW9uIGxlZ2FsSm9kdU1vdmVzKHAsIHRhbGx5LCBmb3JiaWRkZW4sIG9ubHlGcm9tKSB7XG4gICAgY29uc3QgcmVzID0gW107IGNvbnN0IHNyYyA9IGpvZHVTb3VyY2VzKHApOyBpZiAoIXNyYy5zaXplKSByZXR1cm4gcmVzO1xuICAgIGNvbnN0IGluQmFzZSA9IHAuY29pbnMuc29tZShjID0+IGMgPT09IEJBU0UpO1xuICAgIGNvbnN0IGNvbWJvcyA9IGV2ZW5Db21ib3ModGFsbHksIGluQmFzZSk7XG4gICAgc3JjLmZvckVhY2goKGtpbmQsIGZyb20pID0+IHtcbiAgICAgIGlmIChvbmx5RnJvbSAhPT0gdW5kZWZpbmVkICYmIG9ubHlGcm9tICE9PSBmcm9tKSByZXR1cm47XG4gICAgICBjb21ib3MuZm9yRWFjaChjb21ibyA9PiB7XG4gICAgICAgIGNvbnN0IHRvID0gam9kdVRhcmdldChwLCBmcm9tLCBjb21ibyk7IGlmICh0byA9PT0gbnVsbCkgcmV0dXJuO1xuICAgICAgICBpZiAoZm9yYmlkZGVuICYmIGZvcmJpZGRlbi5pbmNsdWRlcyhgSiR7ZnJvbX06JHtjb21ib0tleShjb21ibyl9YCkpIHJldHVybjtcbiAgICAgICAgcmVzLnB1c2goeyBraW5kOiAnam9kdScsIGZyb20sIHRvLCBjb21ibywgZm9ybToga2luZCA9PT0gJ2Zvcm0nIH0pO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgcmV0dXJuIHJlcztcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gc3RyaWtlIHJlc29sdXRpb24gLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBzdHJpa2VWaWN0aW1zKGcsIHAsIHRvLCBtb3ZlcklzSm9kdSkge1xuICAgIGlmICh0byA9PT0gUE9JTlQ5KSB7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIERva2t1OiBvbmUgc2hhcmVkIHNwb3QgZm9yIGV2ZXJ5b25lLCBubyBzaGVsdGVyXG4gICAgICBjb25zdCBvY2MgPSBbXTtcbiAgICAgIGcucGxheWVycy5mb3JFYWNoKChxLCBwaSkgPT4geyBpZiAocS5zZWF0ID09PSBwLnNlYXQpIHJldHVybjtcbiAgICAgICAgcS5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4geyBpZiAoYyA9PT0gUE9JTlQ5ICYmIChtb3ZlcklzSm9kdSB8fCBpc1NpbmdsZShxLCBjaSkpKSBvY2MucHVzaCh7IHBpLCBjaSwgam9kdTogIWlzU2luZ2xlKHEsIGNpKSB9KTsgfSk7IH0pO1xuICAgICAgcmV0dXJuIG9jYztcbiAgICB9XG4gICAgaWYgKCFvbkxvb3AodG8pIHx8IGlzU2FmZVN0ZXAocC5zZWF0LCB0bykpIHJldHVybiBbXTtcbiAgICBjb25zdCBrZXkgPSBjZWxsS2V5KHAuc2VhdCwgdG8pO1xuICAgIGNvbnN0IG9jYyA9IFtdOyAgIC8vIHtwaSwgY2ksIGpvZHV9XG4gICAgZy5wbGF5ZXJzLmZvckVhY2goKHEsIHBpKSA9PiB7IGlmIChxLnNlYXQgPT09IHAuc2VhdCkgcmV0dXJuO1xuICAgICAgcS5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4geyBpZiAob25Mb29wKGMpICYmIGNlbGxLZXkocS5zZWF0LCBjKSA9PT0ga2V5KSBvY2MucHVzaCh7IHBpLCBjaSwgam9kdTogIWlzU2luZ2xlKHEsIGNpKSB9KTsgfSk7IH0pO1xuICAgIGlmICghb2NjLmxlbmd0aCkgcmV0dXJuIFtdO1xuICAgIGNvbnN0IG9wcEpvZHUgPSBvY2Muc29tZShvID0+IG8uam9kdSk7XG4gICAgaWYgKG1vdmVySXNKb2R1KSByZXR1cm4gb3BwSm9kdSA/IG9jYyA6IG9jYy5maWx0ZXIobyA9PiAhby5qb2R1KTtcbiAgICBpZiAob3BwSm9kdSkgcmV0dXJuIFtdOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLy8gYSBzaW5nbGUgY29pbiBjYW5ub3Qgc3RyaWtlIHVuZGVyIGEgam9kdSdzIHNoZWx0ZXJcbiAgICByZXR1cm4gb2NjOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIG93biBqb2R1IGhlcmUgb3Igbm8gam9kdTogc3RyaWtlIGFsbCBzaW5nbGVzXG4gIH1cbiAgZnVuY3Rpb24gYXBwbHlTdHJpa2UoZywgdmljdGltcykge1xuICAgIGNvbnN0IHNlYXRzID0gbmV3IFNldCgpLCBvdXQgPSBbXTtcbiAgICB2aWN0aW1zLmZvckVhY2gobyA9PiB7IGNvbnN0IHEgPSBnLnBsYXllcnNbby5waV07IHNlYXRzLmFkZChxLnNlYXQpOyBvdXQucHVzaCh7IHNlYXQ6IHEuc2VhdCwgZnJvbTogcS5jb2luc1tvLmNpXSB9KTtcbiAgICAgIGNvbnN0IHBhcnRuZXIgPSBxLnBhaXJbby5jaV07IHEuY29pbnNbby5jaV0gPSBCQVNFOyBxLnBhaXJbby5jaV0gPSAtMTsgaWYgKHBhcnRuZXIgPj0gMCAmJiBxLnBhaXJbcGFydG5lcl0gPT09IG8uY2kpIHEucGFpcltwYXJ0bmVyXSA9IC0xOyB9KTtcbiAgICByZXR1cm4geyBzdHJ1Y2s6IG91dCwgcGxheWVyczogc2VhdHMuc2l6ZSB9O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBmZWFzaWJpbGl0eTogY2FuIEFMTCB0aHJvd3MgaW4gdGhlIHRhbGx5IGJlIHVzZWQgaW4gc29tZSBvcmRlcj8gLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBmZWFzaWJsZShnKSB7XG4gICAgY29uc3QgcCA9IGN1cihnKTtcbiAgICBjb25zdCBvcHBTaW5nbGVzID0gbmV3IFNldCgpLCBvcHBKb2R1cyA9IG5ldyBTZXQoKTtcbiAgICBnLnBsYXllcnMuZm9yRWFjaChxID0+IHsgaWYgKHEuc2VhdCAhPT0gcC5zZWF0KSBxLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGlmIChvbkxvb3AoYykgJiYgIWlzU2FmZVN0ZXAocS5zZWF0LCBjKSkgKGlzU2luZ2xlKHEsIGkpID8gb3BwU2luZ2xlcyA6IG9wcEpvZHVzKS5hZGQoY2VsbEtleShxLnNlYXQsIGMpKTsgfSk7IH0pO1xuICAgIGNvbnN0IHN0cmlrZXMgPSAoY2VsbCwgaXNKb2R1KSA9PiBpc0pvZHUgPyAob3BwU2luZ2xlcy5oYXMoY2VsbCkgfHwgb3BwSm9kdXMuaGFzKGNlbGwpKSA6ICghb3BwSm9kdXMuaGFzKGNlbGwpICYmIG9wcFNpbmdsZXMuaGFzKGNlbGwpKTtcbiAgICBjb25zdCBtZW1vID0gbmV3IE1hcCgpOyBsZXQgbm9kZXMgPSAwOyBjb25zdCBMSU1JVCA9IDI1MDAwMDtcbiAgICBmdW5jdGlvbiByZWMoc3QpIHtcbiAgICAgIGlmIChzdC5jb2lucy5ldmVyeShjID0+IGMgPT09IERPTkUpKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGlmICh0YWxseVRvdGFsKHN0LnRhbGx5KSA9PT0gMCkgcmV0dXJuIHRydWU7XG4gICAgICBpZiAoKytub2RlcyA+IExJTUlUKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGNvbnN0IHNpbmcgPSBbXSwgam9kID0gW107XG4gICAgICBzdC5jb2lucy5mb3JFYWNoKChjLCBpKSA9PiB7IGlmIChzdC5wYWlyW2ldIDwgMCkgc2luZy5wdXNoKGMpOyBlbHNlIGlmIChzdC5wYWlyW2ldID4gaSkgam9kLnB1c2goYyk7IH0pO1xuICAgICAgY29uc3Qga2V5ID0gc2luZy5zb3J0KChhLGIpPT5hLWIpLmpvaW4oJywnKSArICcvJyArIGpvZC5zb3J0KChhLGIpPT5hLWIpLmpvaW4oJywnKSArICd8JyArIChzdC5zdHJ1Y2s/MTowKSArICd8JyArIFRIUk9XUy5tYXAodiA9PiBzdC50YWxseVt2XSkuam9pbignLCcpO1xuICAgICAgaWYgKG1lbW8uaGFzKGtleSkpIHJldHVybiBtZW1vLmdldChrZXkpO1xuICAgICAgbGV0IG9rID0gZmFsc2U7XG4gICAgICBjb25zdCBwcCA9IHsgY29pbnM6IHN0LmNvaW5zLCBwYWlyOiBzdC5wYWlyLCBzdHJ1Y2s6IHN0LnN0cnVjaywgc2VhdDogcC5zZWF0IH07XG4gICAgICBpZiAoY2FuQWxsNihwcCwgc3QudGFsbHkpKSB7IGNvbnN0IHQyID0geyAuLi5zdC50YWxseSB9OyB0MlsxXS0tOyB0Mls1XS0tOyBvayA9IHJlYyh7IGNvaW5zOiBbMCwwLDAsMCwwLDBdLCBwYWlyOiBzdC5wYWlyLnNsaWNlKCksIHN0cnVjazogc3Quc3RydWNrLCB0YWxseTogdDIgfSk7IH1cbiAgICAgIGZvciAoY29uc3QgdCBvZiBUSFJPV1MpIHtcbiAgICAgICAgaWYgKG9rKSBicmVhazsgaWYgKCFzdC50YWxseVt0XSkgY29udGludWU7XG4gICAgICAgIGZvciAoY29uc3QgbSBvZiBsZWdhbE1vdmVzRm9yKHBwLCB0LCBnLmZvcmJpZGRlbikpIHtcbiAgICAgICAgICBjb25zdCBjMiA9IHN0LmNvaW5zLnNsaWNlKCk7IGNvbnN0IGNpID0gYzIuZmluZEluZGV4KChjLCBpKSA9PiBjID09PSBtLmZyb20gJiYgc3QucGFpcltpXSA8IDApOyBjMltjaV0gPSBtLnRvO1xuICAgICAgICAgIGNvbnN0IHMyID0gc3Quc3RydWNrIHx8IChvbkxvb3AobS50bykgJiYgIWlzU2FmZVN0ZXAocC5zZWF0LCBtLnRvKSAmJiBzdHJpa2VzKGNlbGxLZXkocC5zZWF0LCBtLnRvKSwgZmFsc2UpKTtcbiAgICAgICAgICBjb25zdCB0MiA9IHsgLi4uc3QudGFsbHkgfTsgdDJbdF0tLTtcbiAgICAgICAgICBpZiAocmVjKHsgY29pbnM6IGMyLCBwYWlyOiBzdC5wYWlyLCBzdHJ1Y2s6IHMyLCB0YWxseTogdDIgfSkpIHsgb2sgPSB0cnVlOyBicmVhazsgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIW9rKSBmb3IgKGNvbnN0IG0gb2YgbGVnYWxKb2R1TW92ZXMocHAsIHN0LnRhbGx5LCBnLmZvcmJpZGRlbikpIHtcbiAgICAgICAgY29uc3QgYzIgPSBzdC5jb2lucy5zbGljZSgpLCBwciA9IHN0LnBhaXIuc2xpY2UoKTtcbiAgICAgICAgbGV0IGEsIGI7XG4gICAgICAgIGlmIChtLmZvcm0pIHsgY29uc3QgcyA9IFtdOyBjMi5mb3JFYWNoKChjLCBpKSA9PiB7IGlmIChjID09PSBtLmZyb20gJiYgcHJbaV0gPCAwICYmIHMubGVuZ3RoIDwgMikgcy5wdXNoKGkpOyB9KTsgW2EsIGJdID0gczsgcHJbYV0gPSBiOyBwcltiXSA9IGE7IH1cbiAgICAgICAgZWxzZSB7IGEgPSBjMi5maW5kSW5kZXgoKGMsIGkpID0+IGMgPT09IG0uZnJvbSAmJiBwcltpXSA+IGkpOyBiID0gcHJbYV07IH1cbiAgICAgICAgYzJbYV0gPSBjMltiXSA9IG0udG87XG4gICAgICAgIGNvbnN0IHMyID0gc3Quc3RydWNrIHx8IChvbkxvb3AobS50bykgJiYgIWlzU2FmZVN0ZXAocC5zZWF0LCBtLnRvKSAmJiBzdHJpa2VzKGNlbGxLZXkocC5zZWF0LCBtLnRvKSwgdHJ1ZSkpO1xuICAgICAgICBjb25zdCB0MiA9IHsgLi4uc3QudGFsbHkgfTsgbS5jb21iby5mb3JFYWNoKHYgPT4gdDJbdl0tLSk7XG4gICAgICAgIGlmIChyZWMoeyBjb2luczogYzIsIHBhaXI6IHByLCBzdHJ1Y2s6IHMyLCB0YWxseTogdDIgfSkpIHsgb2sgPSB0cnVlOyBicmVhazsgfVxuICAgICAgfVxuICAgICAgbWVtby5zZXQoa2V5LCBvayk7IHJldHVybiBvaztcbiAgICB9XG4gICAgcmV0dXJuIHJlYyh7IGNvaW5zOiBwLmNvaW5zLnNsaWNlKCksIHBhaXI6IHAucGFpci5zbGljZSgpLCBzdHJ1Y2s6IHAuc3RydWNrLCB0YWxseTogeyAuLi5nLnRhbGx5IH0gfSk7XG4gIH1cblxuICBmdW5jdGlvbiBhbnlNb3ZlTm93KGcpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpO1xuICAgIGlmIChjYW5BbGw2KHAsIGcudGFsbHkpKSByZXR1cm4gdHJ1ZTtcbiAgICBpZiAoVEhST1dTLnNvbWUodCA9PiBnLnRhbGx5W3RdID4gMCAmJiBsZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKS5sZW5ndGggPiAwKSkgcmV0dXJuIHRydWU7XG4gICAgcmV0dXJuIGxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuKS5sZW5ndGggPiAwO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSByb2xsaW5nIC0tLS0tLS0tLS1cbiAgZnVuY3Rpb24gcm9sbFZhbHVlKHJhbmQgPSBNYXRoLnJhbmRvbSkgeyBjb25zdCBhID0gTWF0aC5mbG9vcihyYW5kKCkgKiA0KSwgYiA9IE1hdGguZmxvb3IocmFuZCgpICogNCk7IHJldHVybiB7IGEsIGIsIHY6IChhICsgYikgPT09IDAgPyAxMiA6IGEgKyBiIH07IH1cbiAgZnVuY3Rpb24gY2FuUm9sbChnKSB7IHJldHVybiAhZy5vdmVyICYmIChnLnBoYXNlID09PSAncm9sbCcgfHwgKGcucGhhc2UgPT09ICdtb3ZlJyAmJiBnLmJvbnVzID4gMCAmJiBnLnJvdW5kLmxlbmd0aCA9PT0gMCkpOyB9XG4gIGZ1bmN0aW9uIGFwcGx5Um9sbChnLCByKSB7XG4gICAgaWYgKCFjYW5Sb2xsKGcpICYmIGcucGhhc2UgIT09ICdyb2xsaW5nJykgdGhyb3cgbmV3IEVycm9yKCdjYW5ub3Qgcm9sbCBub3cnKTtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBjb25zdCBldiA9IFtdO1xuICAgIGlmIChnLnBoYXNlICE9PSAncm9sbGluZycpIHtcbiAgICAgIGlmIChnLnBoYXNlID09PSAnbW92ZScpIHsgZy5ib251cy0tOyBnLmlzQm9udXNSb3VuZCA9IHRydWU7IH0gZWxzZSBnLmlzQm9udXNSb3VuZCA9IGZhbHNlO1xuICAgICAgZy5oaXN0b3J5ID0gW107IGcucmVkbyA9IFtdOyAgICAgICAgICAgICAgICAgICAgLy8gYSByb2xsIGlzIGEgY29tbWl0IHBvaW50XG4gICAgICBnLnBoYXNlID0gJ3JvbGxpbmcnOyBnLnJvdW5kID0gW107XG4gICAgfVxuICAgIGcucm91bmQucHVzaChyLnYpOyBnLmxhc3RSb2xsID0gcjtcbiAgICBpZiAoRVhUUkFfUk9MTC5oYXMoci52KSkgeyBnLm1zZyA9IGAke3Iudn0gXHUyMDE0IHJvbGwgYWdhaW5gOyByZXR1cm4gZXY7IH1cbiAgICBjb25zdCByb3VuZCA9IGcucm91bmQ7IGcucm91bmQgPSBbXTtcbiAgICBpZiAoIXAub3BlbmVkKSB7XG4gICAgICBpZiAocm91bmQuaW5jbHVkZXMoMSkpIHsgcC5vcGVuZWQgPSB0cnVlOyBldi5wdXNoKCdvcGVuZWQnKTsgfVxuICAgICAgZWxzZSB7IGcubXNnID0gYE5vIGRoYXlhbSB0aGlzIHJvdW5kICgke3JvdW5kLmpvaW4oJywgJyl9KSBcdTIwMTQgdGhyb3dzIHdhc3RlZGA7IGV2LnB1c2goJ3dhc3RlZCcpOyByZXR1cm4gZmluaXNoUm91bmRDaGVjayhnLCBldik7IH1cbiAgICB9XG4gICAgcm91bmQuZm9yRWFjaCh2ID0+IGcudGFsbHlbdl0rKyk7XG4gICAgcmV0dXJuIGZpbmlzaFJvdW5kQ2hlY2soZywgZXYpO1xuICB9XG4gIGZ1bmN0aW9uIGZpbmlzaFJvdW5kQ2hlY2soZywgZXYpIHtcbiAgICBnLnBoYXNlID0gJ21vdmUnO1xuICAgIGlmICh0YWxseVRvdGFsKGcudGFsbHkpID09PSAwICYmIGcuYm9udXMgPT09IDApIHsgZy5waGFzZSA9ICdkb25lJzsgaWYgKCFldi5pbmNsdWRlcygnd2FzdGVkJykpIGcubXNnID0gJ1R1cm4gb3ZlciBcdTIwMTQgdGFwIE5leHQnOyByZXR1cm4gZXY7IH1cbiAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA9PT0gMCkgeyBnLm1zZyA9IGBSb2xsIHlvdXIgZXh0cmEgY2hhbmNlICgke2cuYm9udXN9IGxlZnQpYDsgcmV0dXJuIGV2OyB9XG4gICAgaWYgKGZlYXNpYmxlKGcpKSB7IGcubXNnID0gYCR7Y3VyKGcpLm5hbWV9OiBwaWNrIGEgbnVtYmVyLCB0aGVuIGEgY29pbmA7IHJldHVybiBldjsgfVxuICAgIGlmIChnLmlzQm9udXNSb3VuZCAmJiBnLnN0cmlrZXMubGVuZ3RoKSB7XG4gICAgICB3aGlsZSAoZy5zdHJpa2VzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBzID0gZy5zdHJpa2VzLnBvcCgpOyByZXN0b3JlKGcsIHMuc25hcCk7IGcuZm9yYmlkZGVuLnB1c2gocy5rZXkpO1xuICAgICAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA9PT0gMCB8fCBmZWFzaWJsZShnKSkgYnJlYWs7XG4gICAgICB9XG4gICAgICBnLmhpc3RvcnkgPSBbXTsgZy5yZWRvID0gW107IGV2LnB1c2goJ3N0cmlrZVJldmVydGVkJyk7XG4gICAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA+IDAgJiYgZmVhc2libGUoZykpIHsgZy5waGFzZSA9ICdtb3ZlJzsgZy5tc2cgPSAnVmV0dHVkaGFsIHVuZG9uZTogYWZ0ZXIgdGhlIGV4dHJhIHRocm93LCBub3QgYWxsIHlvdXIgdGhyb3dzIGNvdWxkIGJlIHVzZWQuIENob29zZSBhbm90aGVyIG1vdmUuJzsgcmV0dXJuIGV2OyB9XG4gICAgfVxuICAgIGcudGFsbHkgPSBlbXB0eVRhbGx5KCk7IGcuYm9udXMgPSAwOyBnLnBoYXNlID0gJ2RvbmUnO1xuICAgIGcubXNnID0gJ05vIGxlZ2FsIG1vdmUgXHUyMDE0IHRoZXNlIHRocm93cyBjYW5ub3QgYWxsIGJlIHVzZWQsIHNvIHRoZXkgYXJlIGNhbmNlbGxlZC4gVGFwIE5leHQuJztcbiAgICBldi5wdXNoKCdjYW5jZWxsZWQnKTsgcmV0dXJuIGV2O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBtb3ZpbmcgLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBsYW5kaW5nKGcsIHAsIGJlZm9yZSwgdG8sIGlzSm9kdSwga2V5LCBldikge1xuICAgIGNvbnN0IHZpY3RpbXMgPSBzdHJpa2VWaWN0aW1zKGcsIHAsIHRvLCBpc0pvZHUpO1xuICAgIGlmICh2aWN0aW1zLmxlbmd0aCkge1xuICAgICAgY29uc3QgciA9IGFwcGx5U3RyaWtlKGcsIHZpY3RpbXMpOyBldi5zdHJ1Y2sgPSByLnN0cnVjazsgZXYuc3RyaWtlUGxheWVycyA9IHIucGxheWVycztcbiAgICAgIHAuc3RydWNrID0gdHJ1ZTsgZy5ib251cyArPSByLnBsYXllcnM7ICAgICAgICAgICAgLy8gb25lIGV4dHJhIHJvbGwgcGVyIG9wcG9uZW50IHN0cnVjayBvbiB0aGlzIHNxdWFyZVxuICAgICAgZy5zdHJpa2VzLnB1c2goeyBzbmFwOiBiZWZvcmUsIGtleSB9KTtcbiAgICB9XG4gIH1cbiAgZnVuY3Rpb24gZG9Nb3ZlKGcsIGZyb20sIHQpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFnLnRhbGx5W3RdKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBtID0gbGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuZmluZCh4ID0+IHguZnJvbSA9PT0gZnJvbSk7IGlmICghbSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgYmVmb3JlID0gc25hcChnKTsgZy5oaXN0b3J5LnB1c2goYmVmb3JlKTsgZy5yZWRvID0gW107XG4gICAgY29uc3QgY2kgPSBwLmNvaW5zLmZpbmRJbmRleCgoYywgaSkgPT4gYyA9PT0gZnJvbSAmJiBpc1NpbmdsZShwLCBpKSk7XG4gICAgcC5jb2luc1tjaV0gPSBtLnRvOyBnLnRhbGx5W3RdLS07XG4gICAgY29uc3QgZXYgPSB7IHR5cGU6ICdtb3ZlJywgc2VhdDogcC5zZWF0LCBmcm9tLCB0bzogbS50bywgdCwgc3RydWNrOiBbXSwgam9kdTogZmFsc2UgfTtcbiAgICBsYW5kaW5nKGcsIHAsIGJlZm9yZSwgbS50bywgZmFsc2UsIGAke2Zyb219OiR7dH1gLCBldik7XG4gICAgaWYgKG0udG8gPT09IERPTkUpIGV2LmZpbmlzaGVkID0gdHJ1ZTtcbiAgICBhZnRlckFjdGlvbihnLCBldik7IHJldHVybiBldjtcbiAgfVxuICBmdW5jdGlvbiBkb0pvZHUoZywgZnJvbSwgY29tYm8pIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBrZXkgPSBjb21ib0tleShjb21ibyk7XG4gICAgY29uc3QgbSA9IGxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuLCBmcm9tKS5maW5kKHggPT4gY29tYm9LZXkoeC5jb21ibykgPT09IGtleSk7IGlmICghbSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgYmVmb3JlID0gc25hcChnKTsgZy5oaXN0b3J5LnB1c2goYmVmb3JlKTsgZy5yZWRvID0gW107XG4gICAgbGV0IGEsIGI7XG4gICAgaWYgKG0uZm9ybSkgeyBjb25zdCBzID0gc2luZ2xlc0F0KHAsIGZyb20pOyBbYSwgYl0gPSBzOyBwLnBhaXJbYV0gPSBiOyBwLnBhaXJbYl0gPSBhOyB9XG4gICAgZWxzZSB7IFthLCBiXSA9IGpvZHVzQXQocCwgZnJvbSlbMF07IH1cbiAgICBwLmNvaW5zW2FdID0gcC5jb2luc1tiXSA9IG0udG87IGNvbWJvLmZvckVhY2godiA9PiBnLnRhbGx5W3ZdLS0pO1xuICAgIGNvbnN0IGV2ID0geyB0eXBlOiAnbW92ZScsIHNlYXQ6IHAuc2VhdCwgZnJvbSwgdG86IG0udG8sIGNvbWJvLCBzdHJ1Y2s6IFtdLCBqb2R1OiB0cnVlLCBmb3JtZWQ6IG0uZm9ybSB9O1xuICAgIGxhbmRpbmcoZywgcCwgYmVmb3JlLCBtLnRvLCB0cnVlLCBgSiR7ZnJvbX06JHtrZXl9YCwgZXYpO1xuICAgIGlmIChtLnRvID09PSBET05FKSBldi5maW5pc2hlZCA9IHRydWU7XG4gICAgYWZ0ZXJBY3Rpb24oZywgZXYpOyByZXR1cm4gZXY7XG4gIH1cbiAgZnVuY3Rpb24gZG9BbGw2KGcpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFjYW5BbGw2KHAsIGcudGFsbHkpKSByZXR1cm4gbnVsbDtcbiAgICBnLmhpc3RvcnkucHVzaChzbmFwKGcpKTsgZy5yZWRvID0gW107XG4gICAgcC5jb2lucyA9IFswLDAsMCwwLDAsMF07IHAucGFpciA9IFstMSwtMSwtMSwtMSwtMSwtMV07IGcudGFsbHlbMV0tLTsgZy50YWxseVs1XS0tO1xuICAgIGNvbnN0IGV2ID0geyB0eXBlOiAnYWxsNicsIHNlYXQ6IHAuc2VhdCB9OyBhZnRlckFjdGlvbihnLCBldik7IHJldHVybiBldjtcbiAgfVxuICBmdW5jdGlvbiBhZnRlckFjdGlvbihnLCBldikge1xuICAgIGNvbnN0IHAgPSBjdXIoZyk7XG4gICAgaWYgKHAuY29pbnMuZXZlcnkoYyA9PiBjID09PSBET05FKSkge1xuICAgICAgcC5yYW5rID0gZy5yYW5rcy5sZW5ndGggKyAxOyBnLnJhbmtzLnB1c2gocC5zZWF0KTsgZy50YWxseSA9IGVtcHR5VGFsbHkoKTsgZy5ib251cyA9IDA7IGcucGhhc2UgPSAnZG9uZSc7IGV2LndvbiA9IHRydWU7XG4gICAgICBjb25zdCBsZWZ0ID0gZy5wbGF5ZXJzLmZpbHRlcihxID0+IHEucmFuayA9PT0gbnVsbCk7XG4gICAgICBpZiAobGVmdC5sZW5ndGggPD0gMSkgeyBsZWZ0LmZvckVhY2gocSA9PiB7IHEucmFuayA9IGcucmFua3MubGVuZ3RoICsgMTsgZy5yYW5rcy5wdXNoKHEuc2VhdCk7IH0pOyBnLm92ZXIgPSB0cnVlOyBnLm1zZyA9IGAke3AubmFtZX0gZmluaXNoZXMhIEdhbWUgb3Zlci5gOyB9XG4gICAgICBlbHNlIGcubXNnID0gYCR7cC5uYW1lfSBmaW5pc2hlcyBpbiBwb3NpdGlvbiAke3AucmFua30hIFRhcCBOZXh0LmA7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGxlZnQgPSB0YWxseVRvdGFsKGcudGFsbHkpO1xuICAgIGlmIChsZWZ0ID09PSAwICYmIGcuYm9udXMgPT09IDApIHsgZy5waGFzZSA9ICdkb25lJzsgZy5tc2cgPSAnQWxsIHRocm93cyB1c2VkIFx1MjAxNCB0YXAgTmV4dCc7IH1cbiAgICBlbHNlIGlmIChsZWZ0ID09PSAwKSBnLm1zZyA9IGBcdTBCQjVcdTBCQzZcdTBCOUZcdTBCQ0RcdTBCOUZcdTBCQzEhIFRocm93IHlvdXIgZXh0cmEgdHVybiAoJHtnLmJvbnVzfSlgO1xuICAgIGVsc2UgaWYgKCFhbnlNb3ZlTm93KGcpKSBnLm1zZyA9IGcuYm9udXMgPiAwID8gYFJvbGwgeW91ciBleHRyYSBjaGFuY2UgZmlyc3QgKCR7Zy5ib251c30pYCA6ICdUaGlzIG9yZGVyIGxlYXZlcyBhIHRocm93IHVudXNhYmxlIFx1MjAxNCB0YXAgVW5kbyBhbmQgdHJ5IGFub3RoZXIgb3JkZXInO1xuICAgIGVsc2UgZy5tc2cgPSBnLmJvbnVzID4gMCA/IGBcdTBCQjVcdTBCQzZcdTBCOUZcdTBCQ0RcdTBCOUZcdTBCQzEhICR7Zy5ib251c30gZXh0cmEgdGhyb3cke2cuYm9udXMgPiAxID8gJ3MnIDogJyd9IHdhaXRpbmcgXHUyMDE0IHVzZSB5b3VyIHRocm93cyBvciByb2xsYCA6ICdQaWNrIGEgbnVtYmVyLCB0aGVuIGEgY29pbic7XG4gIH1cbiAgZnVuY3Rpb24gdW5kbyhnKSB7IGlmICghZy5oaXN0b3J5Lmxlbmd0aCkgcmV0dXJuIGZhbHNlOyBnLnJlZG8ucHVzaChzbmFwKGcpKTsgcmVzdG9yZShnLCBnLmhpc3RvcnkucG9wKCkpOyByZXR1cm4gdHJ1ZTsgfVxuICBmdW5jdGlvbiByZWRvKGcpIHsgaWYgKCFnLnJlZG8ubGVuZ3RoKSByZXR1cm4gZmFsc2U7IGcuaGlzdG9yeS5wdXNoKHNuYXAoZykpOyByZXN0b3JlKGcsIGcucmVkby5wb3AoKSk7IHJldHVybiB0cnVlOyB9XG4gIGZ1bmN0aW9uIGNhbk5leHQoZykgeyByZXR1cm4gIWcub3ZlciAmJiBnLnBoYXNlID09PSAnZG9uZScgJiYgZy5yb3VuZC5sZW5ndGggPT09IDA7IH1cbiAgZnVuY3Rpb24gbmV4dChnKSB7XG4gICAgaWYgKCFjYW5OZXh0KGcpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbiA9IGcucGxheWVycy5sZW5ndGg7IGxldCBpID0gZy50dXJuO1xuICAgIGRvIHsgaSA9IChpICsgMSkgJSBuOyB9IHdoaWxlIChnLnBsYXllcnNbaV0ucmFuayAhPT0gbnVsbCk7XG4gICAgZy50dXJuID0gaTsgZy5waGFzZSA9ICdyb2xsJzsgZy50YWxseSA9IGVtcHR5VGFsbHkoKTsgZy5ib251cyA9IDA7IGcucm91bmQgPSBbXTtcbiAgICBnLmZvcmJpZGRlbiA9IFtdOyBnLnN0cmlrZXMgPSBbXTsgZy5oaXN0b3J5ID0gW107IGcucmVkbyA9IFtdO1xuICAgIGcubXNnID0gYCR7Y3VyKGcpLm5hbWV9OiByb2xsIHRoZSBkaGF5YWthdHRhaWA7IHJldHVybiB0cnVlO1xuICB9XG4gIGZ1bmN0aW9uIG1pZ3JhdGUoZykgeyBnLnBsYXllcnMuZm9yRWFjaChwID0+IHsgaWYgKCFwLnBhaXIpIHAucGFpciA9IFstMSwtMSwtMSwtMSwtMSwtMV07IH0pOyByZXR1cm4gZzsgfVxuXG4gIHJldHVybiB7IENPTE9SUywgQUxMX0NPTE9SUywgVEhST1dTLCBCQVNFLCBMQVNUX0xPT1AsIFBPSU5UOSwgRE9ORSwgSE9NRV9DT0xfRU5ELCBDRUxMLCBTQUZFLCBQMCwgcm90Q2VsbCwgY2VsbEtleSwgaXNTYWZlU3RlcCxcbiAgICBuZXdHYW1lLCBjdXIsIGxlZ2FsTW92ZXNGb3IsIGxlZ2FsSm9kdU1vdmVzLCBqb2R1U291cmNlcywgZXZlbkNvbWJvcywgY29tYm9LZXksIGNhbkFsbDYsIGZlYXNpYmxlLCBhbnlNb3ZlTm93LFxuICAgIHJvbGxWYWx1ZSwgY2FuUm9sbCwgYXBwbHlSb2xsLCBkb01vdmUsIGRvSm9kdSwgZG9BbGw2LCB1bmRvLCByZWRvLCBjYW5OZXh0LCBuZXh0LCB0YWxseVRvdGFsLCBpc1NpbmdsZSwgc2luZ2xlc0F0LCBqb2R1c0F0LCBqb2R1c09mLFxuICAgIHN0cmlrZVZpY3RpbXMsIGNsb25lLCBtaWdyYXRlIH07XG59KSgpO1xuaWYgKHR5cGVvZiBtb2R1bGUgIT09ICd1bmRlZmluZWQnKSBtb2R1bGUuZXhwb3J0cyA9IEVuZ2luZTtcbiIsICIvKiBDb3BpZWQgdW5jaGFuZ2VkIGZyb20gdGhlIDJEIERoYXlhbSBnYW1lIChnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0sIHNyYy9haS5qcyk6IGNvbXB1dGVyIHBsYXllciArIHJhbmRvbSBib2FyZC4gKi9cbi8qID09PT09IERoYXlhbSBjb21wdXRlciBwbGF5ZXIgKyByYW5kb20gYm9hcmQgKHB1cmUsIHVzZXMgRW5naW5lKSA9PT09PSAqL1xuY29uc3QgQUkgPSAoKEUpID0+IHtcbiAgY29uc3Qgb25Mb29wID0gcyA9PiBzID49IDAgJiYgcyA8PSBFLkxBU1RfTE9PUDtcbiAgY29uc3QgcHJvZ3Jlc3MgPSBzID0+IChzID09PSBFLkJBU0UgPyAtMSA6IHMpO1xuXG4gIC8vIC0tLS0tLS0tLS0gcmFuZG9tIGJvYXJkOiByZWFsLWxvb2tpbmcgcG9zaXRpb24sIG5vYm9keSBoYXMgZG9uZSBhIFZldHR1ZGhhbCB5ZXQgLS0tLS0tLS0tLVxuICBmdW5jdGlvbiByYW5kb21HYW1lKHNlYXRzLCByYW5kID0gTWF0aC5yYW5kb20pIHtcbiAgICBjb25zdCBnID0gRS5uZXdHYW1lKHNlYXRzKTtcbiAgICBjb25zdCB0YWtlbiA9IG5ldyBNYXAoKTsgICAgICAgICAgICAgICAgICAgICAgICAgLy8gY2VsbEtleSAtPiBzZWF0IChwbGFpbiBzcXVhcmVzIG9ubHkpXG4gICAgZy5wbGF5ZXJzLmZvckVhY2gocCA9PiB7XG4gICAgICBwLnN0cnVjayA9IGZhbHNlO1xuICAgICAgcC5vcGVuZWQgPSByYW5kKCkgPCAwLjk7XG4gICAgICBpZiAoIXAub3BlbmVkKSByZXR1cm47XG4gICAgICBjb25zdCBvdXQgPSAxICsgTWF0aC5mbG9vcihyYW5kKCkgKiA2KTsgICAgICAgLy8gMS4uNiBjb2lucyBvbiB0aGUgYm9hcmRcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3V0OyBpKyspIHtcbiAgICAgICAgZm9yIChsZXQgdHJpZXMgPSAwOyB0cmllcyA8IDYwOyB0cmllcysrKSB7XG4gICAgICAgICAgLy8gc3ByZWFkIGFsb25nIHRoZSByb3V0ZSwgYSBmZXcgZmFyIGFsb25nIGFzIFBhemhhIGthYWlcbiAgICAgICAgICBjb25zdCBzID0gTWF0aC5taW4oRS5MQVNUX0xPT1AsIE1hdGguZmxvb3IoTWF0aC5wb3cocmFuZCgpLCAwLjg1KSAqIChFLkxBU1RfTE9PUCArIDEpKSk7XG4gICAgICAgICAgY29uc3Qga2V5ID0gRS5jZWxsS2V5KHAuc2VhdCwgcyksIHNhZmUgPSBFLmlzU2FmZVN0ZXAocC5zZWF0LCBzKTtcbiAgICAgICAgICBpZiAoIXNhZmUgJiYgdGFrZW4uaGFzKGtleSkgJiYgdGFrZW4uZ2V0KGtleSkgIT09IHAuc2VhdCkgY29udGludWU7ICAgLy8gbmV2ZXIgdHdvIHBsYXllcnMgb24gYSBwbGFpbiBzcXVhcmVcbiAgICAgICAgICBpZiAoIXNhZmUpIHRha2VuLnNldChrZXksIHAuc2VhdCk7XG4gICAgICAgICAgcC5jb2luc1tpXSA9IHM7IGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgZy5tc2cgPSBgJHtnLnBsYXllcnNbMF0ubmFtZX06IHJvbGwgdGhlIGRoYXlha2F0dGFpYDtcbiAgICByZXR1cm4gZztcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gc2NvcmluZyBoZWxwZXJzIC0tLS0tLS0tLS1cbiAgLy8gaG93IG1hbnkgb3Bwb25lbnQgY29pbnMgY291bGQgcmVhY2ggdGhpcyBzcXVhcmUgd2l0aCBvbmUgdGhyb3cgKDFcdTIwMTM2IG9yIDEyKVxuICBmdW5jdGlvbiBkYW5nZXIoZywgc2VhdCwgc3RlcCkge1xuICAgIGlmICghb25Mb29wKHN0ZXApIHx8IEUuaXNTYWZlU3RlcChzZWF0LCBzdGVwKSkgcmV0dXJuIDA7XG4gICAgY29uc3Qga2V5ID0gRS5jZWxsS2V5KHNlYXQsIHN0ZXApOyBsZXQgbiA9IDA7XG4gICAgZy5wbGF5ZXJzLmZvckVhY2gocSA9PiB7IGlmIChxLnNlYXQgPT09IHNlYXQgfHwgcS5yYW5rICE9PSBudWxsKSByZXR1cm47XG4gICAgICBxLmNvaW5zLmZvckVhY2goYyA9PiB7XG4gICAgICAgIGlmICghb25Mb29wKGMpKSByZXR1cm47XG4gICAgICAgIGZvciAoY29uc3QgZCBvZiBbMSwgMiwgMywgNCwgNSwgNiwgMTJdKSB7IGNvbnN0IHQgPSBjICsgZDsgaWYgKHQgPD0gRS5MQVNUX0xPT1AgJiYgRS5jZWxsS2V5KHEuc2VhdCwgdCkgPT09IGtleSkgeyBuKys7IGJyZWFrOyB9IH1cbiAgICAgIH0pOyB9KTtcbiAgICByZXR1cm4gbjtcbiAgfVxuICBmdW5jdGlvbiBjYW5kaWRhdGVzKGcpIHtcbiAgICBjb25zdCBwID0gRS5jdXIoZyksIG91dCA9IFtdO1xuICAgIGlmIChFLmNhbkFsbDYocCwgZy50YWxseSkpIG91dC5wdXNoKHsgazogJ2FsbDYnIH0pO1xuICAgIEUuVEhST1dTLmZvckVhY2godCA9PiB7IGlmIChnLnRhbGx5W3RdKSBFLmxlZ2FsTW92ZXNGb3IocCwgdCwgZy5mb3JiaWRkZW4pLmZvckVhY2gobSA9PiBvdXQucHVzaCh7IGs6ICdtb3ZlJywgZnJvbTogbS5mcm9tLCB0LCB0bzogbS50byB9KSk7IH0pO1xuICAgIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4pLmZvckVhY2gobSA9PiBvdXQucHVzaCh7IGs6ICdqb2R1JywgZnJvbTogbS5mcm9tLCBjb21ibzogbS5jb21ibywgdG86IG0udG8sIGZvcm06IG0uZm9ybSB9KSk7XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuICBmdW5jdGlvbiBhcHBseShnLCBjKSB7XG4gICAgaWYgKGMuayA9PT0gJ2FsbDYnKSByZXR1cm4gRS5kb0FsbDYoZyk7XG4gICAgaWYgKGMuayA9PT0gJ21vdmUnKSByZXR1cm4gRS5kb01vdmUoZywgYy5mcm9tLCBjLnQpO1xuICAgIHJldHVybiBFLmRvSm9kdShnLCBjLmZyb20sIGMuY29tYm8pO1xuICB9XG4gIGZ1bmN0aW9uIHNjb3JlKGcsIGMsIGFmdGVyLCBldikge1xuICAgIGNvbnN0IHAgPSBFLmN1cihnKTsgbGV0IHMgPSBNYXRoLnJhbmRvbSgpICogNjsgICAgICAgICAgICAgICAgICAgIC8vIGEgbGl0dGxlIGh1bWFuIHVucHJlZGljdGFiaWxpdHlcbiAgICBpZiAoIWV2KSByZXR1cm4gLTFlOTtcbiAgICBpZiAoZXYuc3RydWNrICYmIGV2LnN0cnVjay5sZW5ndGgpIHMgKz0gMTIwICogKGV2LnN0cmlrZVBsYXllcnMgfHwgMSkgKyBldi5zdHJ1Y2sucmVkdWNlKChhLCB4KSA9PiBhICsgTWF0aC5tYXgoMCwgeC5mcm9tKSAqIDEuNSwgMCk7XG4gICAgaWYgKGV2LmZpbmlzaGVkKSBzICs9IDkwO1xuICAgIGlmIChjLmsgPT09ICdhbGw2JykgcmV0dXJuIHMgKyA3MDtcbiAgICBpZiAoYy5mcm9tID09PSBFLkJBU0UpIHMgKz0gMzU7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIFRob3lhcmRodVxuICAgIGlmIChjLmsgPT09ICdqb2R1JykgcyArPSBjLmZvcm0gPyAtNCA6IDY7XG4gICAgY29uc3QgZnJvbSA9IGMuZnJvbSwgdG8gPSBjLnRvO1xuICAgIHMgKz0gKHByb2dyZXNzKHRvKSAtIHByb2dyZXNzKGZyb20pKSAqIDAuODtcbiAgICBjb25zdCBkRnJvbSA9IGZyb20gPT09IEUuQkFTRSA/IDAgOiBkYW5nZXIoZywgcC5zZWF0LCBmcm9tKSwgZFRvID0gZGFuZ2VyKGFmdGVyLCBwLnNlYXQsIHRvKTtcbiAgICBjb25zdCB3b3J0aCA9IDEwICsgTWF0aC5tYXgoMCwgdG8pICogMS4yOyAgICAgICAgICAgICAgICAgICAgICAgICAvLyBhIFBhemhhIGthYWkgaXMgd29ydGggbW9yZVxuICAgIHMgKz0gZEZyb20gKiB3b3J0aCAqIDAuOSAtIGRUbyAqIHdvcnRoO1xuICAgIGlmICh0byA+IEUuTEFTVF9MT09QICYmIHRvIDwgRS5ET05FKSBzICs9IDIwOyAgICAgICAgICAgICAgICAgICAgICAvLyBjbGltYmVkIHRoZSBNYWxhaTogc2FmZVxuICAgIGVsc2UgaWYgKG9uTG9vcCh0bykgJiYgRS5pc1NhZmVTdGVwKHAuc2VhdCwgdG8pKSBzICs9IDEyO1xuICAgIHJldHVybiBzO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBjaG9vc2UgdGhlIG5leHQgYWN0aW9uIGZvciB0aGUgY3VycmVudCAoY29tcHV0ZXIpIHBsYXllciAtLS0tLS0tLS0tXG4gIGZ1bmN0aW9uIGRlY2lkZShnKSB7XG4gICAgaWYgKGcub3ZlcikgcmV0dXJuIG51bGw7XG4gICAgaWYgKGcucGhhc2UgPT09ICdyb2xsJyB8fCBnLnBoYXNlID09PSAncm9sbGluZycpIHJldHVybiB7IGs6ICdyb2xsJyB9O1xuICAgIGlmIChnLnBoYXNlID09PSAnZG9uZScpIHJldHVybiB7IGs6ICduZXh0JyB9O1xuICAgIGlmIChnLnBoYXNlICE9PSAnbW92ZScpIHJldHVybiBudWxsO1xuICAgIGlmIChFLnRhbGx5VG90YWwoZy50YWxseSkgPT09IDApIHJldHVybiBnLmJvbnVzID4gMCA/IHsgazogJ3JvbGwnIH0gOiB7IGs6ICduZXh0JyB9O1xuICAgIGxldCBiZXN0ID0gbnVsbCwgYmVzdFMgPSAtSW5maW5pdHksIGZhbGxiYWNrID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2FuZGlkYXRlcyhnKSkge1xuICAgICAgY29uc3QgdCA9IEUuY2xvbmUoZyk7IGNvbnN0IGV2ID0gYXBwbHkodCwgYyk7IGlmICghZXYpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgb2sgPSBFLnRhbGx5VG90YWwodC50YWxseSkgPT09IDAgfHwgdC5waGFzZSA9PT0gJ2RvbmUnIHx8IEUuZmVhc2libGUodCk7XG4gICAgICBjb25zdCBzYyA9IHNjb3JlKGcsIGMsIHQsIGV2KTtcbiAgICAgIGlmICghZmFsbGJhY2spIGZhbGxiYWNrID0gYztcbiAgICAgIGlmIChvayAmJiBzYyA+IGJlc3RTKSB7IGJlc3RTID0gc2M7IGJlc3QgPSBjOyB9XG4gICAgfVxuICAgIGlmIChiZXN0KSByZXR1cm4gYmVzdDtcbiAgICBpZiAoZy5ib251cyA+IDApIHJldHVybiB7IGs6ICdyb2xsJyB9O1xuICAgIGlmIChnLmhpc3RvcnkubGVuZ3RoKSByZXR1cm4geyBrOiAndW5kbycgfTtcbiAgICByZXR1cm4gZmFsbGJhY2s7XG4gIH1cbiAgcmV0dXJuIHsgcmFuZG9tR2FtZSwgZGVjaWRlLCBkYW5nZXIgfTtcbn0pKHR5cGVvZiBFbmdpbmUgIT09ICd1bmRlZmluZWQnID8gRW5naW5lIDogcmVxdWlyZSgnLi9lbmdpbmUuanMnKSk7XG5pZiAodHlwZW9mIG1vZHVsZSAhPT0gJ3VuZGVmaW5lZCcpIG1vZHVsZS5leHBvcnRzID0gQUk7XG4iLCAiLypcbiAqIERoYXlhbSAzRCBjb250cm9sbGVyLlxuICogVGhlIHJ1bGVzIGFyZSB0aGUgMkQgZ2FtZSdzIGVuZ2luZSAoc3JjL2RoYXlhbTJkL2VuZ2luZS5qcyksIHNvIGV2ZXJ5IHJ1bGUgcGxheXMgZXhhY3RseSBhcyBpbiAyRC5cbiAqIFRoZSBnYW1lIGZsb3cgKHRhcCBhIG51bWJlciB0aGVuIGEgcGF3biwgV2hpY2ggY29pbj8sIEpvZHUgbW92ZSwgYXV0by1tb3ZlLCBtZW51LCBzYXZlL2xvYWQsXG4gKiByZWNvcmQvcmVwbGF5LCBiYWNrLWJ1dHRvbiBleGl0LCBmaW5pc2hpbmcgcGxhY2VzKSBmb2xsb3dzIHRoZSAyRCBnYW1lJ3MgaW5kZXguc3JjLmh0bWwuXG4gKiBUaGUgM0Qgc2NlbmUgb25seSBkcmF3cyB0aGUgZW5naW5lJ3MgZ2FtZS5cbiAqL1xuaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgR2FtZVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBFLFxuICBFbmdpbmVHYW1lLFxuICBFbmdpbmVQbGF5ZXIsXG4gIE5BTUVTLFxuICBUaHJvdyxcbiAgY2xlYW5HYW1lLFxuICBleHBsYWluLFxuICBleHBsYWluTm9uZSxcbiAgbW92YWJsZVN0ZXBzLFxuICBvd25Vbml0c0F0LFxuICBwYXJzZVBpZWNlSWQsXG4gIHRhcFRhcmdldHMsXG4gIHRvVmlldyxcbiAgdmFsaWRHYW1lLFxuICBpc09sZERlZmF1bHROYW1lLFxuICBQSUNLX09SREVSLFxufSBmcm9tICcuL3J1bGVzJztcbmltcG9ydCB7IGRlY2lkZUFJLCByYW5kb21HYW1lIH0gZnJvbSAnLi9haSc7XG5pbXBvcnQgeyBEaGF5YW1TY2VuZTNEIH0gZnJvbSAnLi9zY2VuZTNkJztcbmltcG9ydCB7ICQsIGFzaywgQk9ULCBjb2luU3JjLCBlc2MsIGdlbURvdCwgSEVYMkQsIGhpZGUsIG1hdFNyYywgcmVuZGVySHVkLCByZW5kZXJSYW5rcywgc2hvdywgc2hvd24sIHRvYXN0IH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTZXR0aW5nLCBzYXZlU2V0dGluZyB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBNb3ZlRXZlbnQsIFJvbGwgfSBmcm9tICcuL2RoYXlhbTJkL2VuZ2luZS5qcyc7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gbG9jYWwgc3RvcmFnZSAoa2V5cyBrZXB0IGFwYXJ0IGZyb20gdGhlIDJEIGdhbWUsIHdoaWNoIG1heSBzaGFyZSB0aGUgc2l0ZSkgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgS0VZID0ge1xuICBzYXZlOiAnZGhheWFtM2Rfc2F2ZScsXG4gIGJvYXJkOiAnZGhheWFtM2RfYm9hcmQnLFxuICBzZXR1cDogJ2RoYXlhbTNkX3NldHVwJyxcbiAgYXV0bzogJ2RoYXlhbTNkX2F1dG8nLFxuICBmdWxsOiAnZGhheWFtM2RfZnVsbCcsXG4gIHJlYzogJ2RoYXlhbTNkX3JlYycsXG59O1xuZnVuY3Rpb24gbHNHZXQoazogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIGxvY2FsU3RvcmFnZS5nZXRJdGVtKGspO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuZnVuY3Rpb24gbHNTZXQoazogc3RyaW5nLCB2OiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHYgPT09IG51bGwpIGxvY2FsU3RvcmFnZS5yZW1vdmVJdGVtKGspO1xuICAgIGVsc2UgbG9jYWxTdG9yYWdlLnNldEl0ZW0oaywgdik7XG4gIH0gY2F0Y2gge1xuICAgIC8qIHN0b3JhZ2UgbWF5IGJlIGJsb2NrZWQgKi9cbiAgfVxufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIHN0YXRlIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG5jb25zdCBzY2VuZTNkID0gbmV3IERoYXlhbVNjZW5lM0QoY2FudmFzKTtcblxuaW50ZXJmYWNlIFJlY0V2ZW50IHtcbiAgazogJ3JvbGwnIHwgJ21vdmUnIHwgJ2pvZHUnIHwgJ2FsbDYnIHwgJ3VuZG8nIHwgJ3JlZG8nIHwgJ25leHQnO1xuICBhPzogbnVtYmVyO1xuICBiPzogbnVtYmVyO1xuICB2PzogbnVtYmVyO1xuICBmcm9tPzogbnVtYmVyO1xuICB0PzogVGhyb3c7XG4gIGNvbWJvPzogVGhyb3dbXTtcbn1cbmludGVyZmFjZSBSZWNvcmRpbmcge1xuICBzdGFydGVkQXQ6IHN0cmluZztcbiAgc3RhcnQ6IEVuZ2luZUdhbWU7XG4gIGV2ZW50czogUmVjRXZlbnRbXTtcbn1cblxubGV0IGc6IEVuZ2luZUdhbWUgfCBudWxsID0gbnVsbDtcbmNvbnN0IHVpID0ge1xuICBhdXRvOiBsc0dldChLRVkuYXV0bykgIT09ICcwJyxcbiAgc2VsVGhyb3c6IG51bGwgYXMgVGhyb3cgfCBudWxsLFxuICBzZWxGcm9tOiBudWxsIGFzIG51bWJlciB8IG51bGwsXG4gIHNlbEpvZHU6IGZhbHNlLFxuICByb2xsaW5nOiBmYWxzZSxcbiAgZng6IGZhbHNlLCAvLyBhIG1vdmUgaXMgYmVpbmcgc2hvd24gKHBhd24gc2xpZGluZywgc291bmRzLCB0b2FzdHMpXG4gIHJlcGxheTogZmFsc2UsXG4gIGFpQWN0aW5nOiBmYWxzZSxcbiAgbGFzdFJvbGw6IG51bGwgYXMgeyBhOiBudW1iZXI7IGI6IG51bWJlcjsgdjogbnVtYmVyIH0gfCBudWxsLFxuICByZWM6IG51bGwgYXMgUmVjb3JkaW5nIHwgbnVsbCxcbiAgd2FzQnVzeTogZmFsc2UsXG59O1xudHJ5IHtcbiAgdWkucmVjID0gSlNPTi5wYXJzZShsc0dldChLRVkucmVjKSB8fCAnbnVsbCcpO1xufSBjYXRjaCB7XG4gIHVpLnJlYyA9IG51bGw7XG59XG5sZXQgcGF1c2VkID0gZmFsc2U7XG5sZXQgYWlDb29sZG93biA9IDAuNjU7XG5sZXQgdHVybk51bWJlciA9IDE7XG5sZXQgbWF0Y2hLZXkgPSAnJztcbmxldCBmeFBlbmRpbmc6IHsgdDogbnVtYmVyOyBmbjogKCkgPT4gdm9pZCB9IHwgbnVsbCA9IG51bGw7XG5cbi8qKiBEaWNlIHJvbGxpbmcgb3IgYSBtb3ZlIHN0aWxsIGJlaW5nIHNob3duOiB0aGUgcGxheWVyIGhhcyB0byB3YWl0LiAqL1xuY29uc3QgYnVzeUhhcmQgPSAoKTogYm9vbGVhbiA9PiB1aS5yb2xsaW5nIHx8IHVpLmZ4IHx8IHNjZW5lM2QuaXNEaWNlQW5pbWF0aW5nKCk7XG4vKiogQWxzbyB3YWl0cyBmb3IgcGF3bnMgdG8gZmluaXNoIHNsaWRpbmcgKHVzZWQgdG8gcGFjZSB0aGUgY29tcHV0ZXIgYW5kIHJlcGxheXMpLiAqL1xuY29uc3QgYnVzeSA9ICgpOiBib29sZWFuID0+IGJ1c3lIYXJkKCkgfHwgc2NlbmUzZC5pc1Bhd25BbmltYXRpbmcoKTtcbmNvbnN0IGF1dG9UdXJuID0gKCk6IGJvb2xlYW4gPT4gISEoZyAmJiAhZy5vdmVyICYmIEUuY3VyKGcpLmF1dG8gJiYgIXVpLnJlcGxheSk7XG5jb25zdCBPVkVSTEFZUyA9IFtcbiAgJ3BpY2stb3ZlcmxheScsICdwYXduLW92ZXJsYXknLCAndGl0bGUtb3ZlcmxheScsICdtZW51LW92ZXJsYXknLCAncnVsZXMtb3ZlcmxheScsICdoaXN0LW92ZXJsYXknLFxuICAnam9kdS1vdmVybGF5JywgJ2Fzay1vdmVybGF5JywgJ2V4aXQtb3ZlcmxheScsICdieWUtb3ZlcmxheScsICd2aWN0b3J5LW92ZXJsYXknLCAnYm9hcmQtb3ZlcmxheScsICd6b29tLW92ZXJsYXknLCAnd2luLW92ZXJsYXknLFxuXTtcbmNvbnN0IG92ZXJsYXlPcGVuID0gKCk6IGJvb2xlYW4gPT4gT1ZFUkxBWVMuc29tZShzaG93bik7XG5jb25zdCBzY3JlZW4gPSAoKTogR2FtZVN0YXRlWydzY3JlZW4nXSA9PiAoc2hvd24oJ3RpdGxlLW92ZXJsYXknKSB8fCAhZyA/ICd0aXRsZScgOiBnLm92ZXIgPyAnZ2FtZW92ZXInIDogJ3BsYXlpbmcnKTtcblxuZnVuY3Rpb24gc2F2ZSgpOiB2b2lkIHtcbiAgaWYgKGcpIGxzU2V0KEtFWS5zYXZlLCBKU09OLnN0cmluZ2lmeShnKSk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gZHJhd2luZyAtLS0tLS0tLS0tLS0tLS0tXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGJvYXJkIGxvb2s6IGJvYXJkIGNob2ljZSBhbmQgbmFtZSByaWJib25zIChhcyBpbiB0aGUgMkQgZ2FtZSkgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgQk9BUkRTID0gW1xuICB7IGlkOiAncm95YWwnLCBuYW1lOiAnUm95YWwgSXZvcnkgKDNEKScsIHNyYzogJ2Fzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nJyB9LFxuICB7IGlkOiAnc2lsaycsIG5hbWU6ICdDbG90aCAtIFNhdGluIFNpbGsnLCBzcmM6ICdhc3NldHMvdGV4dHVyZXMvYm9hcmRzL2JvYXJkX3NpbGsud2VicCcgfSxcbiAgeyBpZDogJ2VtcGVyb3JzJywgbmFtZTogJ1dvb2RlbiAtIDQgRW1wZXJvcnMnLCBzcmM6ICdhc3NldHMvdGV4dHVyZXMvYm9hcmRzL2JvYXJkX2VtcGVyb3JzLndlYnAnIH0sXG5dO1xubGV0IGJvYXJkSWQgPSBsc0dldChLRVkuYm9hcmQpIHx8ICdyb3lhbCc7XG5pZiAoIUJPQVJEUy5zb21lKChiKSA9PiBiLmlkID09PSBib2FyZElkKSkgYm9hcmRJZCA9ICdyb3lhbCc7XG5jb25zdCBib2FyZFNyYyA9ICgpOiBzdHJpbmcgPT4gKEJPQVJEUy5maW5kKChiKSA9PiBiLmlkID09PSBib2FyZElkKSB8fCBCT0FSRFNbMF0pLnNyYztcbmZ1bmN0aW9uIGJvYXJkTGFiZWwoKTogdm9pZCB7XG4gIGNvbnN0IGIgPSBCT0FSRFMuZmluZCgoeCkgPT4geC5pZCA9PT0gYm9hcmRJZCkgfHwgQk9BUkRTWzBdO1xuICAkKCdtLWJvYXJkJykudGV4dENvbnRlbnQgPSAnXHVEODNDXHVERkE4IEJvYXJkOiAnICsgYi5uYW1lO1xufVxuZnVuY3Rpb24gcmliYm9uVGV4dChxOiBFbmdpbmVQbGF5ZXIpOiBzdHJpbmcge1xuICBpZiAoIWcpIHJldHVybiAnJztcbiAgY29uc3Qgb3JkZXIgPSBnLnBsYXllcnMuaW5kZXhPZihxKSArIDE7XG4gIGNvbnN0IG5tID0gKHEubmFtZSB8fCAnJykudHJpbSgpO1xuICBjb25zdCBpc0RlZiA9ICFubSB8fCBpc09sZERlZmF1bHROYW1lKG5tKSB8fCAvXlBsYXllciBcXGQkLy50ZXN0KG5tKTtcbiAgcmV0dXJuIGAke2lzRGVmID8gJ1BsYXllciAnICsgb3JkZXIgOiBubX0gXHUwMEI3ICR7TkFNRVNbcS5jb2xvcl0gfHwgcS5jb2xvcn1gO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoKGluc3RhbnQgPSBmYWxzZSk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgYiA9IGJ1c3lIYXJkKCk7XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgY29uc3QgaHVtYW4gPSAhcC5hdXRvICYmICF1aS5yZXBsYXkgJiYgIWcub3ZlcjtcbiAgY29uc3QgY2FuUm9sbE5vdyA9IChFLmNhblJvbGwoZykgfHwgZy5waGFzZSA9PT0gJ3JvbGxpbmcnKSAmJiAhYiAmJiBodW1hbjtcbiAgY29uc3QgdmlldyA9IHRvVmlldyhnLCBzY3JlZW4oKSwgY2FuUm9sbE5vdyk7XG4gIGNvbnN0IGtleSA9IGcucGxheWVycy5tYXAoKHEpID0+IGAke3Euc2VhdH0ke3EuY29sb3J9YCkuam9pbignLCcpO1xuICBpZiAoa2V5ICE9PSBtYXRjaEtleSkge1xuICAgIG1hdGNoS2V5ID0ga2V5O1xuICAgIHNjZW5lM2Quc3luY05ld01hdGNoKHZpZXcpO1xuICAgIGluc3RhbnQgPSB0cnVlO1xuICB9XG4gIGNvbnN0IHRhcmdldHMgPSBodW1hbiAmJiAhYiAmJiBnLnBoYXNlID09PSAnbW92ZScgPyB0YXBUYXJnZXRzKGcsIHVpKSA6IFtdO1xuICBzY2VuZTNkLnN5bmNCb2FyZFN0YXRlKHZpZXcsIHRhcmdldHMsIGluc3RhbnQpO1xuICBzY2VuZTNkLnNldEJvYXJkTG9vayhib2FyZFNyYygpLCBnLnBsYXllcnMubWFwKChxKSA9PiAoeyBzZWF0OiBxLnNlYXQsIGhleDogSEVYMkRbcS5jb2xvcl0gfHwgJyM4YTVhMmEnLCBjb2luU3JjOiBjb2luU3JjKHEuY29sb3IpLCB0ZXh0OiByaWJib25UZXh0KHEpIH0pKSk7XG4gIHNjZW5lM2Quc2V0VHJheU1hdChwLmNvbG9yLCBtYXRTcmMocC5jb2xvcikpO1xuICBzY2VuZTNkLnNldFJvbGxOdWRnZShjYW5Sb2xsTm93ICYmIHNjcmVlbigpID09PSAncGxheWluZycpO1xuICAkKCdidG4tem9vbScpLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNjZW5lM2QuaXNab29tZWQoKSk7XG4gIHJlbmRlckh1ZChnLCB1aSwgeyBidXN5OiBiLCByZXBsYXk6IHVpLnJlcGxheSwgcmVjb3JkaW5nOiAhIXVpLnJlYywgbGFzdFJvbGw6IHVpLmxhc3RSb2xsIH0sIG9uVGhyb3cpO1xuICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gcm9sbGluZyAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiByb2xsRGljZShyOiBSb2xsLCBkb25lOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXkoJ2RpY2Vfcm9sbCcsIDAuNzgpO1xuICBzY2VuZTNkLmFuaW1hdGVEaWNlUm9sbChcbiAgICB7IGRpZUE6IHIuYSBhcyAwIHwgMSB8IDIgfCAzLCBkaWVCOiByLmIgYXMgMCB8IDEgfCAyIHwgMywgdmFsdWU6IHIudiwgZXh0cmFUaHJvdzogWzEsIDUsIDYsIDEyXS5pbmNsdWRlcyhyLnYpIH0sXG4gICAgZG9uZVxuICApO1xufVxuXG5mdW5jdGlvbiBkb1JvbGwoKTogdm9pZCB7XG4gIGlmICghZyB8fCB1aS5yb2xsaW5nIHx8IGJ1c3lIYXJkKCkpIHJldHVybjtcbiAgaWYgKCEoRS5jYW5Sb2xsKGcpIHx8IGcucGhhc2UgPT09ICdyb2xsaW5nJykpIHJldHVybjtcbiAgdWkucm9sbGluZyA9IHRydWU7XG4gIHVpLnNlbFRocm93ID0gbnVsbDtcbiAgdWkuc2VsRnJvbSA9IG51bGw7XG4gIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgcmVmcmVzaCgpO1xuICBjb25zdCByID0gRS5yb2xsVmFsdWUoKTtcbiAgY29uc3QgZ0F0ID0gZztcbiAgcm9sbERpY2UociwgKCkgPT4ge1xuICAgIGlmIChnICE9PSBnQXQpIHJldHVybjsgLy8gYSBkaWZmZXJlbnQgZ2FtZSB3YXMgc3RhcnRlZCBvciBsb2FkZWQgbWVhbndoaWxlXG4gICAgYWZ0ZXJSb2xsKHIpO1xuICAgIHJlY0V2KHsgazogJ3JvbGwnLCBhOiByLmEsIGI6IHIuYiwgdjogci52IH0pO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gYWZ0ZXJSb2xsKHI6IFJvbGwpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IHAwID0gRS5jdXIoZykubmFtZTtcbiAgY29uc3QgZXYgPSBFLmFwcGx5Um9sbChnLCByKTtcbiAgdWkucm9sbGluZyA9IGZhbHNlO1xuICB1aS5sYXN0Um9sbCA9IHI7XG4gIGFpQ29vbGRvd24gPSAwLjU1O1xuICBpZiAoZXYuaW5jbHVkZXMoJ29wZW5lZCcpKSB0b2FzdChgXHUwQkE0XHUwQkJFXHUwQkFGXHUwQkFFXHUwQkNEISAke3AwfSBpcyBvcGVuIFx1MjAxNCBhbGwgdGhyb3dzIGluIHRoaXMgcm91bmQgY291bnRgKTtcbiAgaWYgKGV2LmluY2x1ZGVzKCdzdHJpa2VSZXZlcnRlZCcpKSB0b2FzdChnLm1zZywgNTAwMCk7XG4gIGVsc2UgaWYgKGV2LmluY2x1ZGVzKCdjYW5jZWxsZWQnKSkgdG9hc3QoZy5tc2csIDQyMDApO1xuICBlbHNlIGlmIChldi5pbmNsdWRlcygnd2FzdGVkJykpIHRvYXN0KGcubXNnLCAzMDAwKTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5cbmZ1bmN0aW9uIGh1bWFuUm9sbCgpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghZyB8fCBzaG93bigndGl0bGUtb3ZlcmxheScpKSByZXR1cm47XG4gIGlmIChhdXRvVHVybigpKSB7XG4gICAgdG9hc3QoJ0NvbXB1dGVyIGlzIHBsYXlpbmcgXHUyMDE0IHdhaXQgZm9yIHlvdXIgdHVybicsIDE1MDAsIHRydWUpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodWkucmVwbGF5KSByZXR1cm47XG4gIGRvUm9sbCgpO1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIG1vdmluZyAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBhZnRlck1vdmUoZXY6IE1vdmVFdmVudCk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3Qgc2VhdCA9IGV2LnNlYXQgYXMgMCB8IDEgfCAyIHwgMztcbiAgdWkuZnggPSB0cnVlO1xuICBhdWRpby5wbGF5KCdwYXduX21vdmUnLCAwLjcyKTtcbiAgcmVmcmVzaCgpO1xuICAvLyB0aGUgc291bmRzLCBzcGFya3MgYW5kIG1lc3NhZ2VzIGZvbGxvdyBvbmNlIHRoZSBwYXduIGhhcyBsYW5kZWQgKHRpbWVkIG9uIHRoZSBnYW1lIGNsb2NrKVxuICBmeFBlbmRpbmcgPSB7IHQ6IDAuMzgsIGZuOiAoKSA9PiB7XG4gICAgdWkuZnggPSBmYWxzZTtcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBjb25zdCB0byA9IGV2LnRvID8/IDA7XG4gICAgaWYgKGV2LnN0cnVjayAmJiBldi5zdHJ1Y2subGVuZ3RoKSB7XG4gICAgICBjb25zdCBuID0gZXYuc3RydWNrLmxlbmd0aDtcbiAgICAgIGNvbnN0IHBsID0gZXYuc3RyaWtlUGxheWVycyB8fCAxO1xuICAgICAgYXVkaW8ucGxheSgndmV0dHVkaGFsJywgMC44NSk7XG4gICAgICBzY2VuZTNkLnNwYXduQnVyc3RBdChzZWF0LCB0bywgMHhmZjQyNDIsIDI0KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzUpO1xuICAgICAgdG9hc3QoYFx1MEJCNVx1MEJDNlx1MEI5Rlx1MEJDRFx1MEI5Rlx1MEJDMSEgJHtufSBjb2luJHtuID4gMSA/ICdzJyA6ICcnfSBzZW50IGJhY2sgdG8gJHtuID4gMSA/ICd0aGVpcicgOiAnaXRzJ30gVmVlZHUgXHUyMDE0ICR7cGx9IGV4dHJhIHRocm93JHtwbCA+IDEgPyAncycgOiAnJ31gKTtcbiAgICB9XG4gICAgaWYgKGV2LmZpbmlzaGVkKSB7XG4gICAgICBhdWRpby5wbGF5KCdwYXpodXRoYWwnLCAwLjg1KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIEUuRE9ORSwgMHhmZmUwNjYsIDI4KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgICAgdG9hc3QoZXYuam9kdSA/ICdcdTBCQUFcdTBCQjRcdTBCQzFcdTBCQTRcdTBCQ0RcdTBCQTRcdTBCQkVcdTBCOUFcdTBCQ0RcdTBCOUFcdTBCQzEhIFBhemh1dGhhbCBcdTIwMTQgdGhlIEpvZHUgaXMgZG9uZScgOiAnXHUwQkFBXHUwQkI0XHUwQkMxXHUwQkE0XHUwQkNEXHUwQkE0XHUwQkJFXHUwQjlBXHUwQkNEXHUwQjlBXHUwQkMxISBQYXpodXRoYWwgXHUyMDE0IGEgY29pbiBpcyBkb25lJyk7XG4gICAgfSBlbHNlIGlmIChldi5mb3JtZWQpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2pvZHVfbWVyZ2UnLCAwLjc4KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIHRvLCAweGZmZDc2NiwgMTgpO1xuICAgICAgdG9hc3QoJ0pvZHUgZm9ybWVkIScpO1xuICAgIH0gZWxzZSBpZiAoZXYuam9kdSkge1xuICAgICAgYXVkaW8ucGxheSgnam9kdV9tZXJnZScsIDAuNSk7XG4gICAgfVxuICAgIGlmIChldi53b24pIHtcbiAgICAgIGNvbnN0IHdpbm5lciA9IGcucGxheWVycy5maW5kKChxKSA9PiBxLnNlYXQgPT09IHNlYXQpO1xuICAgICAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgRS5ET05FLCAweGZmZGM2NiwgNDApO1xuICAgICAgY29uc3QgZ0F0ID0gZztcbiAgICAgIGlmICh3aW5uZXIpIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHsgaWYgKGcgPT09IGdBdCAmJiB3aW5uZXIucmFuayAhPT0gbnVsbCkgY2VsZWJyYXRlKHdpbm5lcik7IH0sIDM1MCk7XG4gICAgICBlbHNlIGlmIChnLm92ZXIpIHdpbmRvdy5zZXRUaW1lb3V0KHNob3dXaW4sIDkwMCk7XG4gICAgfVxuICAgIGFpQ29vbGRvd24gPSBldi53b24gPyAzIDogMC41NTsgLy8gYSBjb21wdXRlciB3YWl0cyBmb3IgdGhlIGNlbGVicmF0aW9uIGNhcmQgaW5zdGVhZCBvZiB0YXBwaW5nIE5leHRcbiAgICByZWZyZXNoKCk7XG4gIH0gfTtcbn1cblxuZnVuY3Rpb24gY2xlYXJTZWwoKTogdm9pZCB7XG4gIHVpLnNlbFRocm93ID0gbnVsbDtcbiAgdWkuc2VsRnJvbSA9IG51bGw7XG4gIHVpLnNlbEpvZHUgPSBmYWxzZTtcbn1cblxuZnVuY3Rpb24gdHJ5TW92ZShmcm9tOiBudW1iZXIsIHQ6IFRocm93KTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGlmICghRS5sZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKS5zb21lKChtKSA9PiBtLmZyb20gPT09IGZyb20pKSB7XG4gICAgdG9hc3QoZXhwbGFpbihnLCBwLCBmcm9tLCB0KSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGNvbnN0IGV2ID0gRS5kb01vdmUoZywgZnJvbSwgdCk7XG4gIGNsZWFyU2VsKCk7XG4gIGlmICghZXYpIHJldHVybjtcbiAgcmVjRXYoeyBrOiAnbW92ZScsIGZyb20sIHQgfSk7XG4gIHNhdmUoKTtcbiAgYWZ0ZXJNb3ZlKGV2KTtcbn1cblxuZnVuY3Rpb24gZG9Kb2R1TW92ZShmcm9tOiBudW1iZXIsIGNvbWJvOiBUaHJvd1tdKTogYm9vbGVhbiB7XG4gIGlmICghZykgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBldiA9IEUuZG9Kb2R1KGcsIGZyb20sIGNvbWJvKTtcbiAgY2xlYXJTZWwoKTtcbiAgaWYgKCFldikge1xuICAgIHJlZnJlc2goKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgcmVjRXYoeyBrOiAnam9kdScsIGZyb20sIGNvbWJvIH0pO1xuICBzYXZlKCk7XG4gIGFmdGVyTW92ZShldik7XG4gIHJldHVybiB0cnVlO1xufVxuXG5mdW5jdGlvbiBvblRocm93KHQ6IFRocm93KTogdm9pZCB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBpZiAoIWcgfHwgZy5waGFzZSAhPT0gJ21vdmUnIHx8IGJ1c3lIYXJkKCkgfHwgYXV0b1R1cm4oKSB8fCB1aS5yZXBsYXkpIHJldHVybjtcbiAgaWYgKCFnLnRhbGx5W3RdKSByZXR1cm47XG4gIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40KTtcbiAgaWYgKHVpLnNlbEZyb20gIT09IG51bGwpIHtcbiAgICB0cnlNb3ZlKHVpLnNlbEZyb20sIHQpO1xuICAgIHJldHVybjtcbiAgfVxuICB1aS5zZWxUaHJvdyA9IHVpLnNlbFRocm93ID09PSB0ID8gbnVsbCA6IHQ7XG4gIGlmICh1aS5zZWxUaHJvdyAmJiBtb3ZhYmxlU3RlcHMoZywgdWkuc2VsVGhyb3cpLnNpemUgPT09IDApIHRvYXN0KGV4cGxhaW5Ob25lKGcsIHQpKTtcbiAgZWxzZSBpZiAodWkuc2VsVGhyb3cgJiYgdWkuYXV0byAmJiBhdXRvTW92ZSh0KSkgcmV0dXJuO1xuICByZWZyZXNoKCk7XG59XG5cbi8vIG9ubHkgb25lIGNvaW4gKG9yIG9uZSBqb2R1IG1vdmUpIGNhbiB1c2UgdGhpcyB0aHJvdyAtPiBtb3ZlIGl0IHN0cmFpZ2h0IGF3YXlcbmZ1bmN0aW9uIGF1dG9Nb3ZlKHQ6IFRocm93KTogYm9vbGVhbiB7XG4gIGlmICghZykgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IHNpbmdsZXMgPSBFLmxlZ2FsTW92ZXNGb3IocCwgdCwgZy5mb3JiaWRkZW4pO1xuICBjb25zdCBqb2R1cyA9IEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4pLmZpbHRlcigobSkgPT4gbS5jb21iby5pbmNsdWRlcyh0KSk7XG4gIGNvbnN0IGFsbDYgPSAodCA9PT0gMSB8fCB0ID09PSA1KSAmJiBFLmNhbkFsbDYocCwgZy50YWxseSkgPyAxIDogMDtcbiAgaWYgKHNpbmdsZXMubGVuZ3RoICsgam9kdXMubGVuZ3RoICsgYWxsNiAhPT0gMSkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBub3RlID0gYE1vdmVkIGF1dG9tYXRpY2FsbHkgXHUyMDE0IG9ubHkgb25lICR7am9kdXMubGVuZ3RoID8gJ2pvZHUgbW92ZScgOiAnY29pbid9IGNvdWxkIHVzZSB0aGlzICR7dH0uIFRhcCBVbmRvIHRvIGNoYW5nZSBpdC5gO1xuICBpZiAoc2luZ2xlcy5sZW5ndGgpIHRyeU1vdmUoc2luZ2xlc1swXS5mcm9tLCB0KTtcbiAgZWxzZSBpZiAoam9kdXMubGVuZ3RoKSB7XG4gICAgaWYgKCFkb0pvZHVNb3ZlKGpvZHVzWzBdLmZyb20sIGpvZHVzWzBdLmNvbWJvKSkgcmV0dXJuIGZhbHNlO1xuICB9IGVsc2UgcmV0dXJuIGZhbHNlO1xuICBnLm1zZyA9IG5vdGU7XG4gIHRvYXN0KG5vdGUsIDMyMDApO1xuICByZWZyZXNoKCk7XG4gIHJldHVybiB0cnVlO1xufVxuXG5mdW5jdGlvbiBvblBpZWNlVGFwcGVkKHBpZWNlSWQ6IHN0cmluZyk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFnIHx8IGcub3ZlciB8fCBidXN5SGFyZCgpIHx8IHVpLnJlcGxheSkgcmV0dXJuO1xuICBpZiAoYXV0b1R1cm4oKSkge1xuICAgIHRvYXN0KCdDb21wdXRlciBpcyBwbGF5aW5nIFx1MjAxNCB3YWl0IGZvciB5b3VyIHR1cm4nLCAxNTAwLCB0cnVlKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKGNyb3dkWm9vbShwaWVjZUlkKSkgcmV0dXJuO1xuICBjb25zdCB7IHBpLCBjaSB9ID0gcGFyc2VQaWVjZUlkKHBpZWNlSWQpO1xuICBpZiAocGkgIT09IGcudHVybikgcmV0dXJuO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IHN0ZXAgPSBwLmNvaW5zW2NpXTtcbiAgaWYgKHN0ZXAgPT09IHVuZGVmaW5lZCB8fCBzdGVwID09PSBFLkRPTkUpIHJldHVybjtcbiAgY29uc3Qgam9kdSA9IHAucGFpcltjaV0gPj0gMDtcbiAgY29uc3QgbWluZSA9IG93blVuaXRzQXQoZywgc3RlcCk7XG4gIGlmIChtaW5lLnNpbmdsZXMgKyBtaW5lLmpvZHVzID49IDIpIHtcbiAgICBvcGVuUGljayhzdGVwLCBtaW5lKTtcbiAgICByZXR1cm47XG4gIH1cbiAgb25Db2luKHN0ZXAsIGpvZHUpO1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGNyb3dkZWQgc3F1YXJlIGNsb3NlLXVwICgyRCBcInpvb21cIiBjYXJkKSAtLS0tLS0tLS0tLS0tLS0tXG4vKiogU2FtZSBzcXVhcmUgb24gdGhlIGJvYXJkIGZvciBldmVyeSBwbGF5ZXIgKG51bGwgZm9yIFZlZWR1LCBNYWxhaSwgRG9ra3UgYW5kIGZpbmlzaGVkIGNvaW5zLCBhcyBpbiAyRCkuICovXG5mdW5jdGlvbiBjZWxsT2ZTdGVwKHNlYXQ6IG51bWJlciwgc3RlcDogbnVtYmVyKTogc3RyaW5nIHwgbnVsbCB7XG4gIGlmIChzdGVwIDwgMCB8fCBzdGVwID4gRS5MQVNUX0xPT1ApIHJldHVybiBudWxsO1xuICByZXR1cm4gRS5jZWxsS2V5KHNlYXQsIHN0ZXApO1xufVxuLyoqIFRhcHBpbmcgYSBzcXVhcmUgd2l0aCA1IG9yIG1vcmUgY29pbnMgb3BlbnMgdGhlIGNsb3NlLXVwLCBhcyBpbiB0aGUgMkQgZ2FtZS4gKi9cbmZ1bmN0aW9uIGNyb3dkWm9vbShwaWVjZUlkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgaWYgKCFnKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IHsgcGksIGNpIH0gPSBwYXJzZVBpZWNlSWQocGllY2VJZCk7XG4gIGNvbnN0IHEgPSBnLnBsYXllcnNbcGldO1xuICBpZiAoIXEpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgY2VsbCA9IGNlbGxPZlN0ZXAocS5zZWF0LCBxLmNvaW5zW2NpXSk7XG4gIGlmICghY2VsbCkgcmV0dXJuIGZhbHNlO1xuICBjb25zdCBsaXN0OiBBcnJheTx7IHNlYXQ6IG51bWJlcjsgc3RlcDogbnVtYmVyOyBqb2R1OiBib29sZWFuIH0+ID0gW107XG4gIGcucGxheWVycy5mb3JFYWNoKChwbCkgPT5cbiAgICBwbC5jb2lucy5mb3JFYWNoKChjLCBpKSA9PiB7XG4gICAgICBpZiAoY2VsbE9mU3RlcChwbC5zZWF0LCBjKSA9PT0gY2VsbCkgbGlzdC5wdXNoKHsgc2VhdDogcGwuc2VhdCwgc3RlcDogYywgam9kdTogcGwucGFpcltpXSA+PSAwIH0pO1xuICAgIH0pXG4gICk7XG4gIGlmIChsaXN0Lmxlbmd0aCA8IDUpIHJldHVybiBmYWxzZTtcbiAgb3Blblpvb20oY2VsbCwgbGlzdCk7XG4gIHJldHVybiB0cnVlO1xufVxuZnVuY3Rpb24gb3Blblpvb20oY2VsbDogc3RyaW5nLCBsaXN0OiBBcnJheTx7IHNlYXQ6IG51bWJlcjsgc3RlcDogbnVtYmVyOyBqb2R1OiBib29sZWFuIH0+KTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBjdXIgPSBFLmN1cihnKTtcbiAgY29uc3Qgc2FmZSA9IEUuU0FGRS5oYXMoY2VsbCk7XG4gICQoJ3pvb20tdGl0bGUnKS50ZXh0Q29udGVudCA9IGAke3NhZmUgPyAnU2FmZSBzcXVhcmUnIDogJ1NxdWFyZSd9IFx1MDBCNyAke2xpc3QubGVuZ3RofSBjb2luc2A7XG4gIGNvbnN0IGdyaWQgPSAkKCd6b29tLWdyaWQnKTtcbiAgZ3JpZC5pbm5lckhUTUwgPSAnJztcbiAgY29uc3QgY2FuQWN0ID0gIWcub3ZlciAmJiAhYXV0b1R1cm4oKSAmJiAhdWkucmVwbGF5O1xuICBbMCwgMSwgMiwgM10uZm9yRWFjaCgocykgPT4ge1xuICAgIGNvbnN0IHBsID0gZyEucGxheWVycy5maW5kKChxKSA9PiBxLnNlYXQgPT09IHMpO1xuICAgIGlmICghcGwpIHJldHVybjtcbiAgICBbdHJ1ZSwgZmFsc2VdLmZvckVhY2goKGopID0+IHtcbiAgICAgIGNvbnN0IG4gPSBsaXN0LmZpbHRlcigobykgPT4gby5zZWF0ID09PSBzICYmIG8uam9kdSA9PT0gaik7XG4gICAgICBpZiAoIW4ubGVuZ3RoKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5lID0gcyA9PT0gY3VyLnNlYXQgJiYgY2FuQWN0O1xuICAgICAgY29uc3Qgcm93ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICByb3cuY2xhc3NOYW1lID0gJ3pyb3cnICsgKG1pbmUgPyAnIG1pbmUnIDogJycpO1xuICAgICAgY29uc3QgaW1nID0gZ2VtRG90KHBsLmNvbG9yKTtcbiAgICAgIGNvbnN0IHBpY3MgPSBqID8gbi5maWx0ZXIoKF8sIGkpID0+IGkgJSAyID09PSAwKS5tYXAoKCkgPT4gYDxzcGFuIGNsYXNzPVwiam9kdS1wYWlyXCI+JHtpbWd9JHtpbWd9PC9zcGFuPmApLmpvaW4oJycpIDogbi5tYXAoKCkgPT4gaW1nKS5qb2luKCcnKTtcbiAgICAgIHJvdy5pbm5lckhUTUwgPSBgPGI+JHtlc2MocGwubmFtZSl9JHtqID8gJyBcdTAwQjcgam9kdScgOiAnJ30ke21pbmUgPyAnPGJyPjxzbWFsbD50YXAgdG8gc2VsZWN0PC9zbWFsbD4nIDogJyd9PC9iPjxzcGFuIGNsYXNzPVwienBpY3NcIj4ke3BpY3N9PC9zcGFuPmA7XG4gICAgICBpZiAobWluZSlcbiAgICAgICAgcm93Lm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICAgICAgaGlkZSgnem9vbS1vdmVybGF5Jyk7XG4gICAgICAgICAgb25Db2luKG5bMF0uc3RlcCwgaik7XG4gICAgICAgIH07XG4gICAgICBncmlkLmFwcGVuZENoaWxkKHJvdyk7XG4gICAgfSk7XG4gIH0pO1xuICBzaG93KCd6b29tLW92ZXJsYXknKTtcbn1cblxuZnVuY3Rpb24gb3BlblBpY2soc3RlcDogbnVtYmVyLCBtaW5lOiB7IHNpbmdsZXM6IG51bWJlcjsgam9kdXM6IG51bWJlciB9KTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IG9uZSA9IGdlbURvdChwLmNvbG9yLCAnd2lkdGg6MjJweDtoZWlnaHQ6MjJweCcpO1xuICBjb25zdCB0d28gPSBgPHNwYW4gY2xhc3M9XCJqb2R1LXBhaXJcIj4ke29uZX0ke29uZX08L3NwYW4+YDtcbiAgY29uc3QgYm94ID0gJCgncGljay1saXN0Jyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgY29uc3QgYWRkID0gKGh0bWw6IHN0cmluZywgbGFiZWw6IHN0cmluZywgZm46ICgpID0+IHZvaWQpID0+IHtcbiAgICBjb25zdCBkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZC5jbGFzc05hbWUgPSAncGljay1yb3cnO1xuICAgIGQuaW5uZXJIVE1MID0gYDxzcGFuPiR7aHRtbH08L3NwYW4+PGI+JHtsYWJlbH08L2I+YDtcbiAgICBkLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICBoaWRlKCdwaWNrLW92ZXJsYXknKTtcbiAgICAgIGZuKCk7XG4gICAgfTtcbiAgICBib3guYXBwZW5kQ2hpbGQoZCk7XG4gIH07XG4gIGlmIChtaW5lLmpvZHVzKSBhZGQodHdvLCBtaW5lLmpvZHVzID4gMSA/IGBKb2R1IChcdTAwRDcke21pbmUuam9kdXN9KWAgOiAnSm9kdScsICgpID0+IG9uQ29pbihzdGVwLCB0cnVlKSk7XG4gIGlmIChtaW5lLnNpbmdsZXMpIGFkZChvbmUsIG1pbmUuc2luZ2xlcyA+IDEgPyBgU2luZ2xlIGNvaW4gKFx1MDBENyR7bWluZS5zaW5nbGVzfSlgIDogJ1NpbmdsZSBjb2luJywgKCkgPT4gb25Db2luKHN0ZXAsIGZhbHNlKSk7XG4gIGlmIChtaW5lLnNpbmdsZXMgPj0gMiAmJiBFLmpvZHVTb3VyY2VzKHApLmdldChzdGVwKSA9PT0gJ2Zvcm0nKSBhZGQodHdvLCAnSm9pbiB0d28gYXMgYSBKb2R1JywgKCkgPT4gb3BlbkpvZHUoc3RlcCwgdWkuc2VsVGhyb3cpKTtcbiAgc2hvdygncGljay1vdmVybGF5Jyk7XG59XG5cbmZ1bmN0aW9uIG9uQ29pbihzdGVwOiBudW1iZXIsIGpvZHU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGlmIChnLnBoYXNlICE9PSAnbW92ZScpIHtcbiAgICBpZiAoZy5waGFzZSA9PT0gJ3JvbGwnIHx8IGcucGhhc2UgPT09ICdyb2xsaW5nJykgdG9hc3QoJ1JvbGwgZmlyc3QnKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKGpvZHUpIHtcbiAgICBvcGVuSm9kdShzdGVwLCB1aS5zZWxUaHJvdyk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmICh1aS5zZWxUaHJvdykge1xuICAgIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgICBpZiAoXG4gICAgICAhRS5sZWdhbE1vdmVzRm9yKHAsIHVpLnNlbFRocm93LCBnLmZvcmJpZGRlbikuc29tZSgobSkgPT4gbS5mcm9tID09PSBzdGVwKSAmJlxuICAgICAgRS5qb2R1U291cmNlcyhwKS5nZXQoc3RlcCkgPT09ICdmb3JtJyAmJlxuICAgICAgRS5sZWdhbEpvZHVNb3ZlcyhwLCBnLnRhbGx5LCBnLmZvcmJpZGRlbiwgc3RlcCkuc29tZSgobSkgPT4gbS5jb21iby5pbmNsdWRlcyh1aS5zZWxUaHJvdyBhcyBUaHJvdykpXG4gICAgKSB7XG4gICAgICBvcGVuSm9kdShzdGVwLCB1aS5zZWxUaHJvdyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRyeU1vdmUoc3RlcCwgdWkuc2VsVGhyb3cpO1xuICAgIHJldHVybjtcbiAgfVxuICB1aS5zZWxGcm9tID0gdWkuc2VsRnJvbSA9PT0gc3RlcCA/IG51bGwgOiBzdGVwO1xuICB1aS5zZWxKb2R1ID0gZmFsc2U7XG4gIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC4zNSk7XG4gIHJlZnJlc2goKTtcbn1cblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBqb2R1IGNhcmQgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgSiA9IHtcbiAgZnJvbTogMCxcbiAgcGlja2VkOiBbXSBhcyBudW1iZXJbXSxcbiAgdGhyb3dzOiBbXSBhcyBUaHJvd1tdLFxuICBsZWdhbDogbmV3IE1hcDxzdHJpbmcsIHsgY29tYm86IFRocm93W10gfT4oKSxcbn07XG5mdW5jdGlvbiBvcGVuSm9kdShmcm9tOiBudW1iZXIsIHByZVRocm93OiBUaHJvdyB8IG51bGwpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgY29uc3QgbW92ZXMgPSBFLmxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuLCBmcm9tKTtcbiAgaWYgKCFtb3Zlcy5sZW5ndGgpIHtcbiAgICB0b2FzdChcbiAgICAgIEUuam9kdVNvdXJjZXMocCkuaGFzKGZyb20pXG4gICAgICAgID8gJ05vIGV2ZW4gY29tYmluYXRpb24gb2YgeW91ciB0aHJvd3MgY2FuIG1vdmUgdGhpcyBqb2R1J1xuICAgICAgICA6ICdBIGpvZHUgZm9ybXMgb25seSBmcm9tIHR3byBjb2lucyBvbiB0aGUgc2FtZSBzcXVhcmUgb2YgeW91ciBob21lIGNvbHVtbidcbiAgICApO1xuICAgIHJldHVybjtcbiAgfVxuICBKLmZyb20gPSBmcm9tO1xuICBKLnBpY2tlZCA9IFtdO1xuICBjb25zdCB0aHJvd3M6IFRocm93W10gPSBbXTtcbiAgRS5USFJPV1MuZm9yRWFjaCgodikgPT4ge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZyEudGFsbHlbdl07IGkrKykgdGhyb3dzLnB1c2godik7XG4gIH0pO1xuICBpZiAocHJlVGhyb3cgJiYgdGhyb3dzLmluY2x1ZGVzKHByZVRocm93KSkgSi5waWNrZWQucHVzaCh0aHJvd3MuaW5kZXhPZihwcmVUaHJvdykpO1xuICBKLnRocm93cyA9IHRocm93cztcbiAgSi5sZWdhbCA9IG5ldyBNYXAobW92ZXMubWFwKChtKSA9PiBbRS5jb21ib0tleShtLmNvbWJvKSwgbV0pKTtcbiAgJCgnam9kdS1pbmZvJykudGV4dENvbnRlbnQgPVxuICAgIEUuam9kdVNvdXJjZXMocCkuZ2V0KGZyb20pID09PSAnZm9ybSdcbiAgICAgID8gJ1RoZXNlIHR3byBjb2lucyB3aWxsIGpvaW4gYW5kIG1vdmUgdG9nZXRoZXIgZnJvbSBub3cgb24uJ1xuICAgICAgOiAnQm90aCBjb2lucyBtb3ZlIHRvZ2V0aGVyLiBVc2UgYW55IHRocm93cyB3aG9zZSB0b3RhbCBpcyBldmVuIFx1MjAxNCB0aGUgam9kdSBtb3ZlcyBoYWxmLic7XG4gIGNvbnN0IHEgPSAkKCdqb2R1LXF1aWNrJyk7XG4gIHEuaW5uZXJIVE1MID0gJyc7XG4gIG1vdmVzXG4gICAgLmZpbHRlcigobSkgPT4gbS5jb21iby5sZW5ndGggPD0gMiAmJiAoIXByZVRocm93IHx8IG0uY29tYm8uaW5jbHVkZXMocHJlVGhyb3cpKSlcbiAgICAuc29ydCgoYSwgYikgPT4gYS50byAtIGIudG8gfHwgYS5jb21iby5sZW5ndGggLSBiLmNvbWJvLmxlbmd0aClcbiAgICAuc2xpY2UoMCwgMTApXG4gICAgLmZvckVhY2goKG0pID0+IHtcbiAgICAgIGNvbnN0IGIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGIudHlwZSA9ICdidXR0b24nO1xuICAgICAgY29uc3QgbiA9IG0udG8gLSBmcm9tO1xuICAgICAgYi50ZXh0Q29udGVudCA9IGAke20uY29tYm8uam9pbignICsgJyl9IFx1MjE5MiAke259IHN0ZXAke24gPiAxID8gJ3MnIDogJyd9YDtcbiAgICAgIGIub25jbGljayA9ICgpID0+IGdvSm9kdShtLmNvbWJvKTtcbiAgICAgIHEuYXBwZW5kQ2hpbGQoYik7XG4gICAgfSk7XG4gIGlmICghcS5jaGlsZHJlbi5sZW5ndGgpIHEuaW5uZXJIVE1MID0gJzxzcGFuIHN0eWxlPVwiZm9udC1zaXplOjEzcHhcIj5ObyBvbmUtIG9yIHR3by10aHJvdyBtb3ZlcyBcdTIwMTQgY29tYmluZSBiZWxvdy48L3NwYW4+JztcbiAgZHJhd0pUaHJvd3MoKTtcbiAgc2hvdygnam9kdS1vdmVybGF5Jyk7XG59XG5mdW5jdGlvbiBkcmF3SlRocm93cygpOiB2b2lkIHtcbiAgY29uc3QgYm94ID0gJCgnam9kdS10aHJvd3MnKTtcbiAgYm94LmlubmVySFRNTCA9ICcnO1xuICBKLnRocm93cy5mb3JFYWNoKCh2LCBpKSA9PiB7XG4gICAgY29uc3QgYiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIGIudHlwZSA9ICdidXR0b24nO1xuICAgIGIudGV4dENvbnRlbnQgPSBTdHJpbmcodik7XG4gICAgYi5jbGFzc05hbWUgPSBKLnBpY2tlZC5pbmNsdWRlcyhpKSA/ICdvbicgOiAnJztcbiAgICBiLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICBjb25zdCBrID0gSi5waWNrZWQuaW5kZXhPZihpKTtcbiAgICAgIGlmIChrID49IDApIEoucGlja2VkLnNwbGljZShrLCAxKTtcbiAgICAgIGVsc2UgSi5waWNrZWQucHVzaChpKTtcbiAgICAgIGRyYXdKVGhyb3dzKCk7XG4gICAgfTtcbiAgICBib3guYXBwZW5kQ2hpbGQoYik7XG4gIH0pO1xuICBjb25zdCBjb21ibyA9IEoucGlja2VkLm1hcCgoaSkgPT4gSi50aHJvd3NbaV0pO1xuICBjb25zdCBzdW0gPSBjb21iby5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKTtcbiAgY29uc3QgbSA9IEoubGVnYWwuZ2V0KEUuY29tYm9LZXkoY29tYm8pKTtcbiAgJCgnam9kdS1zdW0nKS50ZXh0Q29udGVudCA9ICFjb21iby5sZW5ndGhcbiAgICA/ICdUYXAgdGhyb3dzIHRvIGNvbWJpbmUnXG4gICAgOiBgJHtjb21iby5qb2luKCcgKyAnKX0gPSAke3N1bX1gICsgKHN1bSAlIDIgPyAnIFx1MjAxNCB0b3RhbCBtdXN0IGJlIGV2ZW4nIDogbSA/IGAgXHUyMTkyIGpvZHUgbW92ZXMgJHtzdW0gLyAyfWAgOiAnIFx1MjE5MiBub3QgYWxsb3dlZCBmcm9tIGhlcmUnKTtcbiAgJDxIVE1MQnV0dG9uRWxlbWVudD4oJ2pvZHUtZ28nKS5kaXNhYmxlZCA9ICFtO1xufVxuZnVuY3Rpb24gZ29Kb2R1KGNvbWJvOiBUaHJvd1tdKTogdm9pZCB7XG4gIGhpZGUoJ2pvZHUtb3ZlcmxheScpO1xuICBkb0pvZHVNb3ZlKEouZnJvbSwgY29tYm8pO1xufVxuJCgnam9kdS1nbycpLm9uY2xpY2sgPSAoKSA9PiBnb0pvZHUoSi5waWNrZWQubWFwKChpKSA9PiBKLnRocm93c1tpXSkpO1xuJCgnam9kdS1jYW5jZWwnKS5vbmNsaWNrID0gKCkgPT4gaGlkZSgnam9kdS1vdmVybGF5Jyk7XG4kKCdwaWNrLWNhbmNlbCcpLm9uY2xpY2sgPSAoKSA9PiBoaWRlKCdwaWNrLW92ZXJsYXknKTtcbiQoJ2J0bi1qb2R1Jykub25jbGljayA9ICgpID0+IHtcbiAgaWYgKHVpLnNlbEZyb20gIT09IG51bGwpIG9wZW5Kb2R1KHVpLnNlbEZyb20sIG51bGwpO1xufTtcblxuLy8gLS0tLS0tLS0tLS0tLS0tLSB1bmRvIC8gcmVkbyAvIG5leHQgLyBhbGwgc2l4IC0tLS0tLS0tLS0tLS0tLS1cbmZ1bmN0aW9uIGRvVW5kbygpOiB2b2lkIHtcbiAgaWYgKCFnIHx8ICFFLnVuZG8oZykpIHJldHVybjtcbiAgcmVjRXYoeyBrOiAndW5kbycgfSk7XG4gIGNsZWFyU2VsKCk7XG4gIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC41KTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5mdW5jdGlvbiBkb1JlZG8oKTogdm9pZCB7XG4gIGlmICghZyB8fCAhRS5yZWRvKGcpKSByZXR1cm47XG4gIHJlY0V2KHsgazogJ3JlZG8nIH0pO1xuICBjbGVhclNlbCgpO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xufVxuZnVuY3Rpb24gZG9OZXh0KCk6IHZvaWQge1xuICBpZiAoIWcgfHwgIUUubmV4dChnKSkgcmV0dXJuO1xuICByZWNFdih7IGs6ICduZXh0JyB9KTtcbiAgY2xlYXJTZWwoKTtcbiAgdWkubGFzdFJvbGwgPSBudWxsO1xuICB0dXJuTnVtYmVyKys7XG4gIGFpQ29vbGRvd24gPSAwLjU1O1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNTUpO1xuICBzYXZlKCk7XG4gIHJlZnJlc2goKTtcbn1cbmZ1bmN0aW9uIGRvQWxsNigpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IHNlYXQgPSBFLmN1cihnKS5zZWF0O1xuICBjb25zdCBldiA9IEUuZG9BbGw2KGcpO1xuICBpZiAoIWV2KSByZXR1cm47XG4gIHJlY0V2KHsgazogJ2FsbDYnIH0pO1xuICBjbGVhclNlbCgpO1xuICBhdWRpby5wbGF5KCdwYXpodXRoYWwnLCAwLjgpO1xuICBzY2VuZTNkLnNwYXduQnVyc3RBdChzZWF0LCAwLCAweGZmZTA2NiwgMjgpO1xuICB0b2FzdCgnQWxsIDYgY29pbnMgYXJlIG91dCEnKTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5jb25zdCBodW1hbk9ubHkgPSAoZm46ICgpID0+IHZvaWQpID0+ICgpID0+IHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghZyB8fCB1aS5yZXBsYXkgfHwgYnVzeUhhcmQoKSkgcmV0dXJuO1xuICBpZiAoYXV0b1R1cm4oKSkge1xuICAgIHRvYXN0KCdDb21wdXRlciBpcyBwbGF5aW5nIFx1MjAxNCB3YWl0IGZvciB5b3VyIHR1cm4nLCAxNTAwLCB0cnVlKTtcbiAgICByZXR1cm47XG4gIH1cbiAgZm4oKTtcbn07XG4kKCdidG4tdW5kbycpLm9uY2xpY2sgPSBodW1hbk9ubHkoZG9VbmRvKTtcbiQoJ2J0bi1yZWRvJykub25jbGljayA9IGh1bWFuT25seShkb1JlZG8pO1xuJCgnYnRuLW5leHQnKS5vbmNsaWNrID0gaHVtYW5Pbmx5KGRvTmV4dCk7XG4kKCdidG4tYWxsNicpLm9uY2xpY2sgPSBodW1hbk9ubHkoZG9BbGw2KTtcbiQoJ3JvbGwtdHJheScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBpZiAoISQoJ3JvbGwtdHJheScpLmNsYXNzTGlzdC5jb250YWlucygnZGlzYWJsZWQnKSkgaHVtYW5Sb2xsKCk7XG4gIGVsc2UgaWYgKGF1dG9UdXJuKCkpIHRvYXN0KCdDb21wdXRlciBpcyBwbGF5aW5nIFx1MjAxNCB3YWl0IGZvciB5b3VyIHR1cm4nLCAxNTAwLCB0cnVlKTtcbn0pO1xuJCgncm9sbC10cmF5JykuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gIGlmICgoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgISQoJ3JvbGwtdHJheScpLmNsYXNzTGlzdC5jb250YWlucygnZGlzYWJsZWQnKSkge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBodW1hblJvbGwoKTtcbiAgfVxufSk7XG5cbnNjZW5lM2Qub25QaWVjZUNsaWNrZWQgPSAoaWQpID0+IG9uUGllY2VUYXBwZWQoaWQpO1xuc2NlbmUzZC5vbk90aGVyUGllY2VDbGlja2VkID0gKGlkKSA9PiB7XG4gIGlmICghZyB8fCBnLm92ZXIgfHwgYnVzeUhhcmQoKSB8fCB1aS5yZXBsYXkpIHJldHVybjtcbiAgaWYgKGNyb3dkWm9vbShpZCkpIHJldHVybjtcbiAgLy8gb3duIGNvaW4gd2hpbGUgaXQgaXMgdGltZSB0byByb2xsOiBzYW1lIGFuc3dlciBhcyB0aGUgMkQgZ2FtZSAoXCJSb2xsIGZpcnN0XCIpXG4gIGlmIChwYXJzZVBpZWNlSWQoaWQpLnBpID09PSBnLnR1cm4gJiYgIWF1dG9UdXJuKCkpIHtcbiAgICBvblBpZWNlVGFwcGVkKGlkKTtcbiAgICByZXR1cm47XG4gIH1cbiAgc2NlbmUzZC5vbkVtcHR5Q2xpY2tlZD8uKCk7XG59O1xuc2NlbmUzZC5vbkRpY2VUcmF5Q2xpY2tlZCA9ICgpID0+IGh1bWFuUm9sbCgpO1xuc2NlbmUzZC5vbkVtcHR5Q2xpY2tlZCA9ICgpID0+IHtcbiAgaWYgKCFnIHx8IHVpLnJlcGxheSkgcmV0dXJuO1xuICBpZiAoYXV0b1R1cm4oKSkge1xuICAgIHRvYXN0KCdDb21wdXRlciBpcyBwbGF5aW5nIFx1MjAxNCB3YWl0IGZvciB5b3VyIHR1cm4nLCAxNTAwLCB0cnVlKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHVpLnNlbEZyb20gIT09IG51bGwgfHwgdWkuc2VsVGhyb3cpIHtcbiAgICBjbGVhclNlbCgpO1xuICAgIHJlZnJlc2goKTtcbiAgfVxufTtcblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBjb21wdXRlciBwbGF5ZXJzICh0aGUgMkQgZ2FtZSdzIEFJKSAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBzdGVwQUkoZHQ6IG51bWJlcik6IHZvaWQge1xuICBpZiAoIWcgfHwgIWF1dG9UdXJuKCkgfHwgYnVzeSgpIHx8IG92ZXJsYXlPcGVuKCkpIHJldHVybjtcbiAgYWlDb29sZG93biAtPSBkdDtcbiAgaWYgKGFpQ29vbGRvd24gPiAwKSByZXR1cm47XG4gIGFpQ29vbGRvd24gPSAwLjY1O1xuICBjb25zdCBhID0gZGVjaWRlQUkoZyk7XG4gIGlmICghYSkgcmV0dXJuO1xuICB1aS5haUFjdGluZyA9IHRydWU7XG4gIHRyeSB7XG4gICAgaWYgKGEuayA9PT0gJ3JvbGwnKSBkb1JvbGwoKTtcbiAgICBlbHNlIGlmIChhLmsgPT09ICduZXh0JykgZG9OZXh0KCk7XG4gICAgZWxzZSBpZiAoYS5rID09PSAndW5kbycpIGRvVW5kbygpO1xuICAgIGVsc2UgaWYgKGEuayA9PT0gJ2FsbDYnKSBkb0FsbDYoKTtcbiAgICBlbHNlIGlmIChhLmsgPT09ICdtb3ZlJykge1xuICAgICAgdWkuc2VsVGhyb3cgPSBhLnQ7XG4gICAgICB0cnlNb3ZlKGEuZnJvbSwgYS50KTtcbiAgICB9IGVsc2UgaWYgKGEuayA9PT0gJ2pvZHUnKSB7XG4gICAgICBpZiAoZG9Kb2R1TW92ZShhLmZyb20sIGEuY29tYm8pKSB0b2FzdChgSm9kdTogJHthLmNvbWJvLmpvaW4oJyArICcpfWAsIDEyMDAsIHRydWUpO1xuICAgIH1cbiAgfSBmaW5hbGx5IHtcbiAgICB1aS5haUFjdGluZyA9IGZhbHNlO1xuICB9XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gZmluaXNoaW5nIHBsYWNlcyAtLS0tLS0tLS0tLS0tLS0tXG5jb25zdCBPUkQgPSBbJzFzdCcsICcybmQnLCAnM3JkJywgJzR0aCddO1xuY29uc3QgTUVEQUwgPSBbJ1x1RDgzRVx1REQ0NycsICdcdUQ4M0VcdURENDgnLCAnXHVEODNFXHVERDQ5JywgJ1x1RDgzQ1x1REZDNSddO1xuY29uc3QgQ09ORkVUVEkgPSBbJyNmZmQyNGEnLCAnI2ZmNWE3YScsICcjNGFjOGZmJywgJyM3ZGZmOGEnLCAnI2M3OGNmZicsICcjZmY5YTNjJywgJyNmZmZmZmYnXTtcbmxldCB3aW5UaW1lciA9IDA7XG4vKiogQ2VsZWJyYXRpb24gY2FyZCBmb3IgYSBwbGF5ZXIgd2hvIGhhcyBqdXN0IGZpbmlzaGVkOiB0aGVpciBjb2luLCBuYW1lLCBwbGFjZSwgY29uZmV0dGkgYW5kIG11c2ljLlxuICogIFBsYXkgd2FpdHMgKGNvbXB1dGVyIHBsYXllcnMgdG9vKSB1bnRpbCBDb250aW51ZSBpcyB0YXBwZWQ7IENvbnRpbnVlIGFsc28gcGFzc2VzIHRoZSB0dXJuIG9uLiAqL1xuZnVuY3Rpb24gY2VsZWJyYXRlKHE6IEVuZ2luZVBsYXllcik6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgcGxhY2UgPSAocS5yYW5rIHx8IDEpIC0gMTtcbiAgJCgnd2luLXRpdGxlJykudGV4dENvbnRlbnQgPSBwbGFjZSA9PT0gMCA/ICdXaW5uZXIhJyA6ICdGaW5pc2hlZCEnO1xuICAoJCgnd2luLWNvaW4nKSBhcyBIVE1MSW1hZ2VFbGVtZW50KS5zcmMgPSBjb2luU3JjKHEuY29sb3IpO1xuICAkKCd3aW4tYmFkZ2UnKS50ZXh0Q29udGVudCA9IE1FREFMW3BsYWNlXSB8fCAnXHVEODNDXHVERkM1JztcbiAgJCgnd2luLW5hbWUnKS50ZXh0Q29udGVudCA9IHJpYmJvblRleHQocSk7XG4gICQoJ3dpbi1zdWInKS50ZXh0Q29udGVudCA9IGBmaW5pc2hlcyBpbiAke09SRFtwbGFjZV0gfHwgcGxhY2UgKyAxICsgJ3RoJ30gcGxhY2VgICsgKGcub3ZlciA/ICcgXHUwMEI3IGdhbWUgb3ZlcicgOiAnJyk7XG4gIGNvbnN0IGJveCA9ICQoJ2NvbmZldHRpJyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA5MDsgaSsrKSB7XG4gICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2knKTtcbiAgICBjb25zdCB3ID0gNiArIE1hdGgucmFuZG9tKCkgKiA4O1xuICAgIGMuc3R5bGUuY3NzVGV4dCA9XG4gICAgICBgbGVmdDoke01hdGgucmFuZG9tKCkgKiAxMDB9JTt3aWR0aDoke3d9cHg7aGVpZ2h0OiR7dyAqIDAuNX1weDtiYWNrZ3JvdW5kOiR7Q09ORkVUVElbaSAlIENPTkZFVFRJLmxlbmd0aF19O2AgK1xuICAgICAgYGFuaW1hdGlvbi1kdXJhdGlvbjokezIuNiArIE1hdGgucmFuZG9tKCkgKiAyLjR9czthbmltYXRpb24tZGVsYXk6JHstTWF0aC5yYW5kb20oKSAqIDR9cztgICtcbiAgICAgIGAtLWR4OiR7TWF0aC5yb3VuZChNYXRoLnJhbmRvbSgpICogMTIwIC0gNjApfXB4Oy0tcm90OiR7TWF0aC5yb3VuZChNYXRoLnJhbmRvbSgpICogNzIwIC0gMzYwKX1kZWdgO1xuICAgIGJveC5hcHBlbmRDaGlsZChjKTtcbiAgfVxuICBjb25zdCB0dW5lID0gcGxhY2UgPT09IDAgPyAnY2VsZWJyYXRlX2ZpcnN0JyA6ICdjZWxlYnJhdGUnO1xuICBhdWRpby5kdWNrTXVzaWMocGxhY2UgPT09IDAgPyA2MDAwIDogNDIwMCk7XG4gIGF1ZGlvLnBsYXkodHVuZSwgMC45NSk7XG4gIG5hdmlnYXRvci52aWJyYXRlPy4oWzYwLCA2MCwgMTIwXSk7XG4gIGZvciAobGV0IGsgPSAxOyBrIDw9IDI7IGsrKykgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gc2NlbmUzZC5zcGF3bkJ1cnN0QXQocS5zZWF0IGFzIDAgfCAxIHwgMiB8IDMsIEUuRE9ORSwgMHhmZmRjNjYsIDM0KSwgayAqIDYwMCk7XG4gIHNob3coJ3dpbi1vdmVybGF5Jyk7XG4gIHdpbmRvdy5jbGVhclRpbWVvdXQod2luVGltZXIpO1xuICAvLyBkdXJpbmcgYSByZXBsYXkgdGhlIGNhcmQgc2hvd3MgZm9yIGEgbW9tZW50IGFuZCB0aGUgcmVwbGF5IGNhcnJpZXMgb24gYnkgaXRzZWxmXG4gIGlmICh1aS5yZXBsYXkpIHdpblRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4gY2xvc2VXaW4oZmFsc2UpLCAyODAwKTtcbn1cbmZ1bmN0aW9uIGNsb3NlV2luKHBhc3NUdXJuOiBib29sZWFuKTogdm9pZCB7XG4gIGlmICghc2hvd24oJ3dpbi1vdmVybGF5JykpIHJldHVybjtcbiAgd2luZG93LmNsZWFyVGltZW91dCh3aW5UaW1lcik7XG4gIGhpZGUoJ3dpbi1vdmVybGF5Jyk7XG4gICQoJ2NvbmZldHRpJykuaW5uZXJIVE1MID0gJyc7XG4gIGlmICghZykgcmV0dXJuO1xuICBpZiAoZy5vdmVyKSB3aW5kb3cuc2V0VGltZW91dChzaG93V2luLCAzMDApO1xuICBlbHNlIGlmIChwYXNzVHVybiAmJiAhdWkucmVwbGF5ICYmIEUuY2FuTmV4dChnKSkgZG9OZXh0KCk7XG59XG4kKCd3aW4tZ28nKS5vbmNsaWNrID0gKCkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgY2xvc2VXaW4odHJ1ZSk7XG59O1xuZnVuY3Rpb24gc2hvd1dpbigpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIHJlbmRlclJhbmtzKGcpO1xuICBzaG93KCd2aWN0b3J5LW92ZXJsYXknKTtcbn1cbiQoJ2J0bi1yZW1hdGNoJykub25jbGljayA9ICgpID0+IHtcbiAgaGlkZSgndmljdG9yeS1vdmVybGF5Jyk7XG4gIHNlYXRzU3QgPSBsb2FkU2VhdHMoKTtcbiAgc3RhcnRHYW1lKGZhbHNlKTtcbn07XG4kKCdidG4tc2V0dXAnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgb3BlblNldHVwKCk7XG59O1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIG1lbnUgLS0tLS0tLS0tLS0tLS0tLVxuJCgnYnRuLW1lbnUnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgZnVsbExhYmVsKCk7XG4gIGF1dG9MYWJlbCgpO1xuICByZWNMYWJlbCgpO1xuICBzaG93KCdtZW51LW92ZXJsYXknKTtcbn07XG4kKCdtLWNsb3NlJykub25jbGljayA9ICgpID0+IGhpZGUoJ21lbnUtb3ZlcmxheScpO1xuZnVuY3Rpb24gYXV0b0xhYmVsKCk6IHZvaWQge1xuICAkKCdtLWF1dG8nKS50ZXh0Q29udGVudCA9ICdcdUQ4M0VcdUREMTYgQXV0by1tb3ZlOiAnICsgKHVpLmF1dG8gPyAnT24nIDogJ09mZicpO1xufVxuJCgnbS1hdXRvJykub25jbGljayA9ICgpID0+IHtcbiAgdWkuYXV0byA9ICF1aS5hdXRvO1xuICBsc1NldChLRVkuYXV0bywgdWkuYXV0byA/ICcxJyA6ICcwJyk7XG4gIGF1dG9MYWJlbCgpO1xuICB0b2FzdCgnQXV0by1tb3ZlICcgKyAodWkuYXV0byA/ICdvbicgOiAnb2ZmJykpO1xufTtcbmxldCBpbmZvRnJvbTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5mdW5jdGlvbiBvcGVuSW5mbyhpZDogc3RyaW5nLCBmcm9tOiBzdHJpbmcpOiB2b2lkIHtcbiAgaW5mb0Zyb20gPSBmcm9tO1xuICBpZiAoZnJvbSA9PT0gJ21lbnUnKSBoaWRlKCdtZW51LW92ZXJsYXknKTtcbiAgc2hvdyhpZCk7XG59XG5mdW5jdGlvbiBjbG9zZUluZm8oaWQ6IHN0cmluZyk6IHZvaWQge1xuICBoaWRlKGlkKTtcbiAgaWYgKGluZm9Gcm9tID09PSAnbWVudScpIHNob3coJ21lbnUtb3ZlcmxheScpO1xuICBpbmZvRnJvbSA9IG51bGw7XG59XG4kKCdtLXJ1bGVzJykub25jbGljayA9ICgpID0+IG9wZW5JbmZvKCdydWxlcy1vdmVybGF5JywgJ21lbnUnKTtcbiQoJ20taGlzdCcpLm9uY2xpY2sgPSAoKSA9PiBvcGVuSW5mbygnaGlzdC1vdmVybGF5JywgJ21lbnUnKTtcbiQoJ2J0bi1ydWxlczInKS5vbmNsaWNrID0gKCkgPT4gb3BlbkluZm8oJ3J1bGVzLW92ZXJsYXknLCAnc2V0dXAnKTtcbiQoJ2J0bi1jbG9zZS1ydWxlcycpLm9uY2xpY2sgPSAoKSA9PiBjbG9zZUluZm8oJ3J1bGVzLW92ZXJsYXknKTtcbiQoJ2hpc3QtY2xvc2UnKS5vbmNsaWNrID0gKCkgPT4gY2xvc2VJbmZvKCdoaXN0LW92ZXJsYXknKTtcbiQoJ20tbmV3Jykub25jbGljayA9ICgpID0+IHtcbiAgaGlkZSgnbWVudS1vdmVybGF5Jyk7XG4gIG9wZW5TZXR1cCgpO1xufTtcbiQoJ20tYm9hcmQnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBjb25zdCBib3ggPSAkKCdib2FyZC1saXN0Jyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgQk9BUkRTLmZvckVhY2goKGIpID0+IHtcbiAgICBjb25zdCBkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZC5jbGFzc05hbWUgPSAnYm9hcmQtb3B0JyArIChiLmlkID09PSBib2FyZElkID8gJyBzZWwnIDogJycpO1xuICAgIGQuaW5uZXJIVE1MID0gYDxpbWcgc3JjPVwiJHtiLnNyY31cIiBhbHQ9XCJcIj48Yj4ke2IubmFtZX08L2I+JHtiLmlkID09PSBib2FyZElkID8gJzxzcGFuIGNsYXNzPVwidGlja1wiPlx1MjcxNDwvc3Bhbj4nIDogJyd9YDtcbiAgICBkLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICBib2FyZElkID0gYi5pZDtcbiAgICAgIGxzU2V0KEtFWS5ib2FyZCwgYi5pZCk7XG4gICAgICBib2FyZExhYmVsKCk7XG4gICAgICBoaWRlKCdib2FyZC1vdmVybGF5Jyk7XG4gICAgICBoaWRlKCdtZW51LW92ZXJsYXknKTtcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHRvYXN0KGIubmFtZSk7XG4gICAgfTtcbiAgICBib3guYXBwZW5kQ2hpbGQoZCk7XG4gIH0pO1xuICBzaG93KCdib2FyZC1vdmVybGF5Jyk7XG59O1xuJCgnYm9hcmQtY2xvc2UnKS5vbmNsaWNrID0gKCkgPT4gaGlkZSgnYm9hcmQtb3ZlcmxheScpO1xuJCgnem9vbS1jbG9zZScpLm9uY2xpY2sgPSAoKSA9PiBoaWRlKCd6b29tLW92ZXJsYXknKTtcbiQoJ2J0bi16b29tJykub25jbGljayA9ICgpID0+IHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IG9uID0gc2NlbmUzZC50b2dnbGVab29tKEUuY3VyKGcpLnNlYXQgYXMgMCB8IDEgfCAyIHwgMyk7XG4gICQoJ2J0bi16b29tJykuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgb24pO1xufTtcbiQoJ20tdmlldycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGhpZGUoJ21lbnUtb3ZlcmxheScpO1xuICBzY2VuZTNkLnJlc2V0Q2FtZXJhKGZhbHNlKTtcbiAgJCgnYnRuLXpvb20nKS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbn07XG4kKCdidG4tcmVzZXQtdmlldycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gIHNjZW5lM2QucmVzZXRDYW1lcmEoZmFsc2UpO1xuICAkKCdidG4tem9vbScpLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xufTtcbiQoJ2J0bi1hdWRpbycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBjb25zdCBuZXh0ID0gIWF1ZGlvLm11dGVkO1xuICBhdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgc2F2ZVNldHRpbmcoJ2RoYXlhbV9tdXRlZCcsIG5leHQgPyAnMScgOiAnMCcpLmNhdGNoKCgpID0+IHt9KTtcbiAgJCgnYnRuLWF1ZGlvJykudGV4dENvbnRlbnQgPSBuZXh0ID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gZnVsbCBzY3JlZW4gKyBrZWVwIHNjcmVlbiBhd2FrZSAoYXMgaW4gdGhlIDJEIGdhbWUpIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IGRvY0FueSA9IGRvY3VtZW50IGFzIGFueTtcbmNvbnN0IGZzRWwgPSAoKTogRWxlbWVudCB8IG51bGwgPT4gZG9jdW1lbnQuZnVsbHNjcmVlbkVsZW1lbnQgfHwgZG9jQW55LndlYmtpdEZ1bGxzY3JlZW5FbGVtZW50IHx8IG51bGw7XG5jb25zdCBmc0F2YWlsID0gKCk6IGJvb2xlYW4gPT4gISEoZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LnJlcXVlc3RGdWxsc2NyZWVuIHx8IChkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQgYXMgYW55KS53ZWJraXRSZXF1ZXN0RnVsbHNjcmVlbik7XG5jb25zdCBhcHBGdWxsID0gKCk6IGJvb2xlYW4gPT4gbWF0Y2hNZWRpYSgnKGRpc3BsYXktbW9kZTogZnVsbHNjcmVlbiknKS5tYXRjaGVzO1xubGV0IGZ1bGxQcmVmID0gbHNHZXQoS0VZLmZ1bGwpICE9PSAnMCc7IC8vIGZ1bGwgc2NyZWVuIG9uIGJ5IGRlZmF1bHQsIGFzIGluIHRoZSAyRCBnYW1lXG5mdW5jdGlvbiBmdWxsTGFiZWwoKTogdm9pZCB7XG4gICQoJ20tZnVsbCcpLnRleHRDb250ZW50ID0gJ1x1MjZGNiBGdWxsIHNjcmVlbjogJyArIChmdWxsUHJlZiA/ICdPbicgOiAnT2ZmJyk7XG59XG5mdW5jdGlvbiBlbnRlckZ1bGwoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGQgPSBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQgYXMgYW55O1xuICBjb25zdCBmID0gZC5yZXF1ZXN0RnVsbHNjcmVlbiB8fCBkLndlYmtpdFJlcXVlc3RGdWxsc2NyZWVuO1xuICBpZiAoIWYpIHJldHVybiBQcm9taXNlLnJlamVjdCgpO1xuICB0cnkge1xuICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoZi5jYWxsKGQsIHsgbmF2aWdhdGlvblVJOiAnaGlkZScgfSkpLnRoZW4oKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgKHNjcmVlbiBhcyBhbnkpLm9yaWVudGF0aW9uPy5sb2NrPy4oJ2FueScpPy5jYXRjaD8uKCgpID0+IHt9KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvKiBpZ25vcmUgKi9cbiAgICAgIH1cbiAgICB9KTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChlKTtcbiAgfVxufVxuZnVuY3Rpb24gZXhpdEZ1bGwoKTogdm9pZCB7XG4gIGNvbnN0IGYgPSBkb2N1bWVudC5leGl0RnVsbHNjcmVlbiB8fCBkb2NBbnkud2Via2l0RXhpdEZ1bGxzY3JlZW47XG4gIGlmIChmICYmIGZzRWwoKSkgZi5jYWxsKGRvY3VtZW50KTtcbn1cbiQoJ20tZnVsbCcpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGZ1bGxQcmVmID0gIWZ1bGxQcmVmO1xuICBpZiAoZnVsbFByZWYpIHtcbiAgICBpZiAoIWZzQXZhaWwoKSkgdG9hc3QoJ1RoaXMgYnJvd3NlciBjYW5ub3QgZ28gZnVsbCBzY3JlZW4nKTtcbiAgICBlbHNlIGVudGVyRnVsbCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBleGl0RnVsbCgpO1xuICAgIHRvYXN0KGFwcEZ1bGwoKSA/ICdGdWxsIHNjcmVlbiBvZmYgKHRoZSBpbnN0YWxsZWQgYXBwIG1heSBzdGlsbCBoaWRlIHRoZSBzdGF0dXMgYmFyKScgOiAnRnVsbCBzY3JlZW4gb2ZmJyk7XG4gIH1cbiAgbHNTZXQoS0VZLmZ1bGwsIGZ1bGxQcmVmID8gJzEnIDogJzAnKTtcbiAgZnVsbExhYmVsKCk7XG59O1xuWydmdWxsc2NyZWVuY2hhbmdlJywgJ3dlYmtpdGZ1bGxzY3JlZW5jaGFuZ2UnXS5mb3JFYWNoKChldikgPT5cbiAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihldiwgKCkgPT4ge1xuICAgIGZ1bGxMYWJlbCgpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHNjZW5lM2QuaGFuZGxlUmVzaXplKCksIDEyMCk7XG4gIH0pXG4pO1xuY29uc3QgdGFsbGVzdDogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuY29uc3Qgb3JpZW50S2V5ID0gKCkgPT4gKGlubmVyV2lkdGggPiBpbm5lckhlaWdodCA/ICdMJyA6ICdQJyk7XG5mdW5jdGlvbiBub3RlSGVpZ2h0KCk6IHZvaWQge1xuICBjb25zdCBrID0gb3JpZW50S2V5KCk7XG4gIHRhbGxlc3Rba10gPSBNYXRoLm1heCh0YWxsZXN0W2tdIHx8IDAsIGlubmVySGVpZ2h0KTtcbn1cbm5vdGVIZWlnaHQoKTtcbmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG5vdGVIZWlnaHQpO1xuY29uc3QgYmFyc1Nob3dpbmcgPSAoKSA9PiBpbm5lckhlaWdodCA8ICh0YWxsZXN0W29yaWVudEtleSgpXSB8fCAwKSAtIDEyO1xuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihcbiAgJ3BvaW50ZXJkb3duJyxcbiAgKGUpID0+IHtcbiAgICBjb25zdCB0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmICh0ICYmIHQuY2xvc2VzdCAmJiB0LmNsb3Nlc3QoJ1tkYXRhLW5vZnNdJykpIHJldHVybjtcbiAgICBpZiAoIWZ1bGxQcmVmIHx8IGZzRWwoKSB8fCAhZnNBdmFpbCgpKSByZXR1cm47XG4gICAgaWYgKGFwcEZ1bGwoKSAmJiAhYmFyc1Nob3dpbmcoKSkgcmV0dXJuO1xuICAgIGVudGVyRnVsbCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSxcbiAgdHJ1ZVxuKTtcbmxldCB3YWtlOiBhbnkgPSBudWxsO1xuZnVuY3Rpb24ga2VlcEF3YWtlKCk6IHZvaWQge1xuICB0cnkge1xuICAgIGNvbnN0IG5hdiA9IG5hdmlnYXRvciBhcyBhbnk7XG4gICAgaWYgKCd3YWtlTG9jaycgaW4gbmF2ICYmIGRvY3VtZW50LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ3Zpc2libGUnICYmICF3YWtlKVxuICAgICAgbmF2Lndha2VMb2NrXG4gICAgICAgIC5yZXF1ZXN0KCdzY3JlZW4nKVxuICAgICAgICAudGhlbigodzogYW55KSA9PiB7XG4gICAgICAgICAgd2FrZSA9IHc7XG4gICAgICAgICAgdy5hZGRFdmVudExpc3RlbmVyKCdyZWxlYXNlJywgKCkgPT4gKHdha2UgPSBudWxsKSk7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gY2F0Y2gge1xuICAgIC8qIGlnbm9yZSAqL1xuICB9XG59XG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd2aXNpYmlsaXR5Y2hhbmdlJywga2VlcEF3YWtlKTtcbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywga2VlcEF3YWtlLCB7IG9uY2U6IHRydWUgfSk7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gc2F2ZSAvIGxvYWQgLyByZWNvcmQgLyByZXBsYXkgKHNhbWUgZmlsZXMgYXMgdGhlIDJEIGdhbWUpIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IHN0YW1wID0gKCkgPT4ge1xuICBjb25zdCBkID0gbmV3IERhdGUoKTtcbiAgY29uc3QgeiA9IChuOiBudW1iZXIpID0+IFN0cmluZyhuKS5wYWRTdGFydCgyLCAnMCcpO1xuICByZXR1cm4gYCR7ZC5nZXRGdWxsWWVhcigpfS0ke3ooZC5nZXRNb250aCgpICsgMSl9LSR7eihkLmdldERhdGUoKSl9LSR7eihkLmdldEhvdXJzKCkpfSR7eihkLmdldE1pbnV0ZXMoKSl9YDtcbn07XG5mdW5jdGlvbiBkb3dubG9hZEpTT04ob2JqOiB1bmtub3duLCBuYW1lOiBzdHJpbmcpOiB2b2lkIHtcbiAgY29uc3QgYmxvYiA9IG5ldyBCbG9iKFtKU09OLnN0cmluZ2lmeShvYmosIG51bGwsIDEpXSwgeyB0eXBlOiAnYXBwbGljYXRpb24vanNvbicgfSk7XG4gIGNvbnN0IGEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdhJyk7XG4gIGEuaHJlZiA9IFVSTC5jcmVhdGVPYmplY3RVUkwoYmxvYik7XG4gIGEuZG93bmxvYWQgPSBuYW1lO1xuICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGEpO1xuICBhLmNsaWNrKCk7XG4gIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICBVUkwucmV2b2tlT2JqZWN0VVJMKGEuaHJlZik7XG4gICAgYS5yZW1vdmUoKTtcbiAgfSwgMTUwMCk7XG59XG5sZXQgcGlja0ZpbGU6ICgoZDogYW55KSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuJDxIVE1MSW5wdXRFbGVtZW50PignZmlsZS1pbicpLm9uY2hhbmdlID0gKGUpID0+IHtcbiAgY29uc3QgaW5wdXQgPSBlLnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBmID0gaW5wdXQuZmlsZXMgJiYgaW5wdXQuZmlsZXNbMF07XG4gIGlucHV0LnZhbHVlID0gJyc7XG4gIGlmICghZiB8fCAhcGlja0ZpbGUpIHJldHVybjtcbiAgY29uc3QgY2IgPSBwaWNrRmlsZTtcbiAgY29uc3QgciA9IG5ldyBGaWxlUmVhZGVyKCk7XG4gIHIub25sb2FkID0gKCkgPT4ge1xuICAgIGxldCBkID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgZCA9IEpTT04ucGFyc2UoU3RyaW5nKHIucmVzdWx0KSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICBkID0gbnVsbDtcbiAgICB9XG4gICAgY2IoZCk7XG4gIH07XG4gIHIucmVhZEFzVGV4dChmKTtcbn07XG5mdW5jdGlvbiBjaG9vc2VGaWxlKGNiOiAoZDogYW55KSA9PiB2b2lkKTogdm9pZCB7XG4gIHBpY2tGaWxlID0gY2I7XG4gICQoJ2ZpbGUtaW4nKS5jbGljaygpO1xufVxuY29uc3QgaW5Qcm9ncmVzcyA9ICgpID0+ICEhKGcgJiYgIWcub3ZlciAmJiBnLnBsYXllcnMuc29tZSgocCkgPT4gcC5vcGVuZWQpKTtcbmZ1bmN0aW9uIGNsb3NlT3ZlcmxheXMoKTogdm9pZCB7XG4gIFsndGl0bGUtb3ZlcmxheScsICdtZW51LW92ZXJsYXknXS5mb3JFYWNoKGhpZGUpO1xuICBzY2VuZTNkLnNldFRpdGxlTW9kZShmYWxzZSk7XG4gICQoJ2h1ZC1yb290Jykuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgJCgnaW4tZ2FtZS1kb2NrJykuc3R5bGUuZGlzcGxheSA9ICdmbGV4Jztcbn1cblxuJCgnbS1zYXZlJykub25jbGljayA9ICgpID0+IHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGRvd25sb2FkSlNPTih7IGFwcDogJ2RoYXlhbScsIHR5cGU6ICdzYXZlJywgdmVyc2lvbjogMSwgc2F2ZWRBdDogbmV3IERhdGUoKS50b0lTT1N0cmluZygpLCBnYW1lOiBjbGVhbkdhbWUoZykgfSwgYGRoYXlhbS0zZC0ke3N0YW1wKCl9Lmpzb25gKTtcbiAgdG9hc3QoJ0dhbWUgc2F2ZWQgdG8geW91ciBEb3dubG9hZHMnKTtcbn07XG5mdW5jdGlvbiBzZXRHYW1lKHg6IEVuZ2luZUdhbWUpOiB2b2lkIHtcbiAgZyA9IHg7XG4gIGNsZWFyU2VsKCk7XG4gIHVpLmZ4ID0gZmFsc2U7XG4gIHVpLnJvbGxpbmcgPSBmYWxzZTtcbiAgZnhQZW5kaW5nID0gbnVsbDtcbiAgdWkubGFzdFJvbGwgPSBudWxsO1xuICB0dXJuTnVtYmVyID0gMTtcbiAgYWlDb29sZG93biA9IDAuNjU7XG59XG5mdW5jdGlvbiBsb2FkRmxvdygpOiB2b2lkIHtcbiAgY2hvb3NlRmlsZShhc3luYyAoZCkgPT4ge1xuICAgIGlmICghZCB8fCBkLmFwcCAhPT0gJ2RoYXlhbScpIHtcbiAgICAgIHRvYXN0KCdUaGF0IGlzIG5vdCBhIERoYXlhbSBmaWxlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChkLnR5cGUgPT09ICdyZWNvcmRpbmcnKSB7XG4gICAgICB0b2FzdCgnVGhhdCBmaWxlIGlzIGEgcmVjb3JkaW5nIFx1MjAxNCB1c2UgXCJQbGF5IGEgcmVjb3JkaW5nXCInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgeCA9IGQuZ2FtZTtcbiAgICBjb25zdCBlcnIgPSB2YWxpZEdhbWUoeCk7XG4gICAgaWYgKGVycikge1xuICAgICAgdG9hc3QoJ0Nhbm5vdCBsb2FkOiAnICsgZXJyLCA0MDAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGluUHJvZ3Jlc3MoKSAmJiAhc2hvd24oJ3RpdGxlLW92ZXJsYXknKSAmJiAhKGF3YWl0IGFzaygnUmVwbGFjZSB0aGUgY3VycmVudCBnYW1lIHdpdGggdGhlIHNhdmVkIG9uZT8nLCAnTG9hZCBzYXZlZCBnYW1lJykpKSByZXR1cm47XG4gICAgc3RvcFJlY29yZGluZyh0cnVlKTtcbiAgICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgICBoaWRlKCd3aW4tb3ZlcmxheScpO1xuICAgIHNldEdhbWUoeCk7XG4gICAgY2xvc2VPdmVybGF5cygpO1xuICAgIHNhdmUoKTtcbiAgICByZWZyZXNoKHRydWUpO1xuICAgIHRvYXN0KCdTYXZlZCBnYW1lIGxvYWRlZCBcdTIwMTQgY2Fycnkgb24hJyk7XG4gICAgaWYgKGQudGVzdCAmJiBkLnRlc3QuZXhwZWN0KSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBhc2soYCR7ZC50ZXN0LnRpdGxlfVxcblxcbkV4cGVjdGVkOiAke2QudGVzdC5leHBlY3R9YCwgJ1N0YXJ0IHRlc3QnKSwgMzAwKTtcbiAgfSk7XG59XG4kKCdtLWxvYWQnKS5vbmNsaWNrID0gbG9hZEZsb3c7XG4kKCdidG4tbG9hZDInKS5vbmNsaWNrID0gbG9hZEZsb3c7XG5cbmZ1bmN0aW9uIHBlcnNpc3RSZWMoKTogdm9pZCB7XG4gIGxzU2V0KEtFWS5yZWMsIHVpLnJlYyA/IEpTT04uc3RyaW5naWZ5KHVpLnJlYykgOiBudWxsKTtcbn1cbmZ1bmN0aW9uIHJlY0xhYmVsKCk6IHZvaWQge1xuICAkKCdtLXJlYycpLnRleHRDb250ZW50ID0gdWkucmVjID8gYFx1MjNGOSBTdG9wIHJlY29yZGluZyAmIHNhdmUgKCR7dWkucmVjLmV2ZW50cy5sZW5ndGh9IHN0ZXBzKWAgOiAnXHUyM0ZBIFN0YXJ0IHJlY29yZGluZyc7XG4gICQoJ3JlYy1kb3QnKS5jbGFzc0xpc3QudG9nZ2xlKCdvbicsICEhdWkucmVjICYmICF1aS5yZXBsYXkpO1xufVxuZnVuY3Rpb24gc3RhcnRSZWNvcmRpbmcoKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICB1aS5yZWMgPSB7IHN0YXJ0ZWRBdDogbmV3IERhdGUoKS50b0lTT1N0cmluZygpLCBzdGFydDogRS5jbG9uZShnKSwgZXZlbnRzOiBbXSB9O1xuICBwZXJzaXN0UmVjKCk7XG4gIHJlY0xhYmVsKCk7XG4gIHRvYXN0KCdcdTIzRkEgUmVjb3JkaW5nIHN0YXJ0ZWQnKTtcbn1cbmZ1bmN0aW9uIHN0b3BSZWNvcmRpbmcoc2lsZW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgaWYgKCF1aS5yZWMpIHJldHVybjtcbiAgY29uc3QgciA9IHVpLnJlYztcbiAgdWkucmVjID0gbnVsbDtcbiAgcGVyc2lzdFJlYygpO1xuICByZWNMYWJlbCgpO1xuICBpZiAoIXIuZXZlbnRzLmxlbmd0aCkge1xuICAgIGlmICghc2lsZW50KSB0b2FzdCgnTm90aGluZyB3YXMgcmVjb3JkZWQnKTtcbiAgICByZXR1cm47XG4gIH1cbiAgZG93bmxvYWRKU09OKFxuICAgIHsgYXBwOiAnZGhheWFtJywgdHlwZTogJ3JlY29yZGluZycsIHZlcnNpb246IDEsIHJlY29yZGVkQXQ6IHIuc3RhcnRlZEF0LCBzdGVwczogci5ldmVudHMubGVuZ3RoLCBzdGFydDogci5zdGFydCwgZXZlbnRzOiByLmV2ZW50cyB9LFxuICAgIGBkaGF5YW0tM2QtcmVjb3JkaW5nLSR7c3RhbXAoKX0uanNvbmBcbiAgKTtcbiAgdG9hc3QoYFJlY29yZGluZyBzYXZlZCB0byBEb3dubG9hZHMgKCR7ci5ldmVudHMubGVuZ3RofSBzdGVwcylgKTtcbn1cbmZ1bmN0aW9uIHJlY0V2KGU6IFJlY0V2ZW50KTogdm9pZCB7XG4gIGlmICghdWkucmVjIHx8IHVpLnJlcGxheSB8fCAhZykgcmV0dXJuO1xuICB1aS5yZWMuZXZlbnRzLnB1c2goZSk7XG4gIHBlcnNpc3RSZWMoKTtcbiAgcmVjTGFiZWwoKTtcbiAgaWYgKGcub3Zlcikgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gc3RvcFJlY29yZGluZygpLCAxNTAwKTtcbn1cbiQoJ20tcmVjJykub25jbGljayA9ICgpID0+IHtcbiAgaWYgKHVpLnJlYykgc3RvcFJlY29yZGluZygpO1xuICBlbHNlIGlmIChnKSBzdGFydFJlY29yZGluZygpO1xuICBoaWRlKCdtZW51LW92ZXJsYXknKTtcbn07XG5cbmNvbnN0IHNsZWVwID0gKG1zOiBudW1iZXIpID0+IG5ldyBQcm9taXNlPHZvaWQ+KChyKSA9PiB3aW5kb3cuc2V0VGltZW91dChyLCBtcykpO1xuY29uc3QgaWRsZSA9IGFzeW5jICgpID0+IHtcbiAgd2hpbGUgKGJ1c3koKSkgYXdhaXQgc2xlZXAoNDApO1xufTtcbmZ1bmN0aW9uIHBsYXlGbG93KCk6IHZvaWQge1xuICBjaG9vc2VGaWxlKGFzeW5jIChkKSA9PiB7XG4gICAgaWYgKCFkIHx8IGQuYXBwICE9PSAnZGhheWFtJykge1xuICAgICAgdG9hc3QoJ1RoYXQgaXMgbm90IGEgRGhheWFtIGZpbGUnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGQudHlwZSAhPT0gJ3JlY29yZGluZycgfHwgIUFycmF5LmlzQXJyYXkoZC5ldmVudHMpKSB7XG4gICAgICB0b2FzdCgnVGhhdCBmaWxlIGlzIGEgc2F2ZWQgZ2FtZSBcdTIwMTQgdXNlIFwiTG9hZCBzYXZlZCBnYW1lXCInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgZXJyID0gdmFsaWRHYW1lKGQuc3RhcnQpO1xuICAgIGlmIChlcnIpIHtcbiAgICAgIHRvYXN0KCdDYW5ub3QgcGxheTogJyArIGVyciwgNDAwMCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChpblByb2dyZXNzKCkgJiYgIXNob3duKCd0aXRsZS1vdmVybGF5JykgJiYgIShhd2FpdCBhc2soJ1BsYXlpbmcgdGhlIHJlY29yZGluZyB3aWxsIHJlcGxhY2UgdGhlIGN1cnJlbnQgZ2FtZS4nLCAnUGxheSByZWNvcmRpbmcnKSkpIHJldHVybjtcbiAgICBzdG9wUmVjb3JkaW5nKHRydWUpO1xuICAgIGhpZGUoJ3ZpY3Rvcnktb3ZlcmxheScpO1xuICAgIGhpZGUoJ3dpbi1vdmVybGF5Jyk7XG4gICAgY2xvc2VPdmVybGF5cygpO1xuICAgIHBsYXlSZWNvcmRpbmcoZCk7XG4gIH0pO1xufVxuJCgnbS1wbGF5Jykub25jbGljayA9IHBsYXlGbG93O1xuJCgnYnRuLXBsYXkyJykub25jbGljayA9IHBsYXlGbG93O1xuY29uc3QgUiA9IHsgcGF1c2VkOiBmYWxzZSwgc3RvcDogZmFsc2UgfTtcbmZ1bmN0aW9uIHNldFBhdXNlSWNvbigpOiB2b2lkIHtcbiAgJCgnci1wYXVzZScpLnRleHRDb250ZW50ID0gUi5wYXVzZWQgPyAnXHUyNUI2JyA6ICdcdTI3NUFcdTI3NUEnO1xuICAkKCdyLXBhdXNlJykuc2V0QXR0cmlidXRlKCdhcmlhLWxhYmVsJywgUi5wYXVzZWQgPyAnUGxheScgOiAnUGF1c2UnKTtcbn1cbiQoJ3ItcGF1c2UnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBSLnBhdXNlZCA9ICFSLnBhdXNlZDtcbiAgc2V0UGF1c2VJY29uKCk7XG59O1xuJCgnci1zdG9wJykub25jbGljayA9ICgpID0+IHtcbiAgUi5zdG9wID0gdHJ1ZTtcbiAgUi5wYXVzZWQgPSBmYWxzZTtcbiAgdG9hc3QoJ1JlcGxheSBzdG9wcGVkIFx1MjAxNCB0aGUgZ2FtZSBzdGF5cyBhdCB0aGlzIHBvaW50Jyk7XG59O1xuYXN5bmMgZnVuY3Rpb24gcGxheVJlY29yZGluZyhkOiB7IHN0YXJ0OiBFbmdpbmVHYW1lOyBldmVudHM6IFJlY0V2ZW50W10gfSk6IFByb21pc2U8dm9pZD4ge1xuICBzZXRHYW1lKGQuc3RhcnQpO1xuICB1aS5yZXBsYXkgPSB0cnVlO1xuICBSLnBhdXNlZCA9IGZhbHNlO1xuICBSLnN0b3AgPSBmYWxzZTtcbiAgJCgnc2hpZWxkJykuY2xhc3NMaXN0LmFkZCgnb24nKTtcbiAgJCgncmJhcicpLmNsYXNzTGlzdC5hZGQoJ29uJyk7XG4gIHNldFBhdXNlSWNvbigpO1xuICByZWNMYWJlbCgpO1xuICByZWZyZXNoKHRydWUpO1xuICBhd2FpdCBzbGVlcCg5MDApO1xuICBjb25zdCBuID0gZC5ldmVudHMubGVuZ3RoO1xuICBsZXQgb2sgPSB0cnVlO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IG47IGkrKykge1xuICAgIHdoaWxlIChSLnBhdXNlZCAmJiAhUi5zdG9wKSBhd2FpdCBzbGVlcCgxMDApO1xuICAgIGlmIChSLnN0b3ApIGJyZWFrO1xuICAgICQoJ3ItaW5mbycpLnRleHRDb250ZW50ID0gYFx1MjVCNiBSZXBsYXkgJHtpICsgMX0gLyAke259YDtcbiAgICBpZiAoIShhd2FpdCByZXBsYXlTdGVwKGQuZXZlbnRzW2ldKSkpIHtcbiAgICAgIG9rID0gZmFsc2U7XG4gICAgICB0b2FzdChgUmVjb3JkaW5nIHN0b3BwZWQgYXQgc3RlcCAke2kgKyAxfTogaXQgZG9lcyBub3QgbWF0Y2ggdGhlIGdhbWVgLCA1MDAwKTtcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBhd2FpdCBpZGxlKCk7XG4gICAgYXdhaXQgc2xlZXAoNTAwKTtcbiAgICB3aGlsZSAoc2hvd24oJ3dpbi1vdmVybGF5JykgJiYgIVIuc3RvcCkgYXdhaXQgc2xlZXAoMTAwKTtcbiAgfVxuICB1aS5yZXBsYXkgPSBmYWxzZTtcbiAgJCgnc2hpZWxkJykuY2xhc3NMaXN0LnJlbW92ZSgnb24nKTtcbiAgJCgncmJhcicpLmNsYXNzTGlzdC5yZW1vdmUoJ29uJyk7XG4gIHJlY0xhYmVsKCk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xuICBpZiAob2sgJiYgIVIuc3RvcCkge1xuICAgIHRvYXN0KCdSZXBsYXkgZmluaXNoZWQgXHUyMDE0IHlvdSBjYW4gY2Fycnkgb24gcGxheWluZyBmcm9tIGhlcmUnKTtcbiAgICBpZiAoZyAmJiBnLm92ZXIpIHdpbmRvdy5zZXRUaW1lb3V0KHNob3dXaW4sIDYwMCk7XG4gIH1cbn1cbmZ1bmN0aW9uIHJlcGxheVN0ZXAoZTogUmVjRXZlbnQpOiBQcm9taXNlPGJvb2xlYW4+IHtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXMpID0+IHtcbiAgICBjb25zdCBnZyA9IGc7XG4gICAgaWYgKCFnZykgcmV0dXJuIHJlcyhmYWxzZSk7XG4gICAgaWYgKGUuayA9PT0gJ3JvbGwnKSB7XG4gICAgICBpZiAoIShFLmNhblJvbGwoZ2cpIHx8IGdnLnBoYXNlID09PSAncm9sbGluZycpKSByZXR1cm4gcmVzKGZhbHNlKTtcbiAgICAgIGNvbnN0IHIgPSB7IGE6IGUuYSA/PyAwLCBiOiBlLmIgPz8gMCwgdjogKGUudiA/PyAxMikgYXMgVGhyb3cgfTtcbiAgICAgIHVpLnJvbGxpbmcgPSB0cnVlO1xuICAgICAgY2xlYXJTZWwoKTtcbiAgICAgIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHJvbGxEaWNlKHIsICgpID0+IHtcbiAgICAgICAgYWZ0ZXJSb2xsKHIpO1xuICAgICAgICByZXModHJ1ZSk7XG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ21vdmUnKSB7XG4gICAgICB1aS5zZWxUaHJvdyA9IGUudCA/PyBudWxsO1xuICAgICAgcmVmcmVzaCgpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBjb25zdCBldiA9IEUuZG9Nb3ZlKGdnLCBlLmZyb20gPz8gMCwgZS50IGFzIFRocm93KTtcbiAgICAgICAgdWkuc2VsVGhyb3cgPSBudWxsO1xuICAgICAgICBpZiAoIWV2KSByZXR1cm4gcmVzKGZhbHNlKTtcbiAgICAgICAgYWZ0ZXJNb3ZlKGV2KTtcbiAgICAgICAgcmVzKHRydWUpO1xuICAgICAgfSwgNDUwKTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ2pvZHUnKSB7XG4gICAgICBjb25zdCBjb21ibyA9IGUuY29tYm8gfHwgW107XG4gICAgICB0b2FzdChgSm9kdTogJHtjb21iby5qb2luKCcgKyAnKX0gXHUyMTkyICR7Y29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyAyfSBzdGVwc2AsIDE0MDApO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBjb25zdCBldiA9IEUuZG9Kb2R1KGdnLCBlLmZyb20gPz8gMCwgY29tYm8pO1xuICAgICAgICBpZiAoIWV2KSByZXR1cm4gcmVzKGZhbHNlKTtcbiAgICAgICAgYWZ0ZXJNb3ZlKGV2KTtcbiAgICAgICAgcmVzKHRydWUpO1xuICAgICAgfSwgNDUwKTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ2FsbDYnKSB7XG4gICAgICBjb25zdCBzZWF0ID0gRS5jdXIoZ2cpLnNlYXQ7XG4gICAgICBjb25zdCBldiA9IEUuZG9BbGw2KGdnKTtcbiAgICAgIGlmICghZXYpIHJldHVybiByZXMoZmFsc2UpO1xuICAgICAgYXVkaW8ucGxheSgncGF6aHV0aGFsJywgMC44KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIDAsIDB4ZmZlMDY2LCAyOCk7XG4gICAgICB0b2FzdCgnQWxsIDYgY29pbnMgYXJlIG91dCEnKTtcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHJlcyh0cnVlKTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ3VuZG8nKSB7XG4gICAgICB0b2FzdCgnXHUyMUI2IFVuZG8nLCA5MDApO1xuICAgICAgcmVzKEUudW5kbyhnZykpO1xuICAgICAgcmVmcmVzaCgpO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAncmVkbycpIHtcbiAgICAgIHRvYXN0KCdSZWRvIFx1MjFCNycsIDkwMCk7XG4gICAgICByZXMoRS5yZWRvKGdnKSk7XG4gICAgICByZWZyZXNoKCk7XG4gICAgfSBlbHNlIGlmIChlLmsgPT09ICduZXh0Jykge1xuICAgICAgY29uc3Qgb2trID0gRS5uZXh0KGdnKTtcbiAgICAgIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgICAgIHR1cm5OdW1iZXIrKztcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHJlcyhva2spO1xuICAgIH0gZWxzZSByZXMoZmFsc2UpO1xuICB9KTtcbn1cblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBwaG9uZSBiYWNrIGJ1dHRvbjogY29uZmlybSBiZWZvcmUgbGVhdmluZyAtLS0tLS0tLS0tLS0tLS0tXG5sZXQgYmFja0FybWVkID0gZmFsc2U7XG5sZXQgbGVhdmluZyA9IGZhbHNlO1xuZnVuY3Rpb24gYXJtQmFjaygpOiB2b2lkIHtcbiAgaWYgKCFiYWNrQXJtZWQgJiYgIWxlYXZpbmcgJiYgIXNob3duKCdleGl0LW92ZXJsYXknKSkge1xuICAgIHRyeSB7XG4gICAgICBoaXN0b3J5LnB1c2hTdGF0ZSh7IGRoYXlhbTNkOiAxIH0sICcnKTtcbiAgICAgIGJhY2tBcm1lZCA9IHRydWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvKiBpZ25vcmUgKi9cbiAgICB9XG4gIH1cbn1cbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgYXJtQmFjaywgdHJ1ZSk7XG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9wc3RhdGUnLCAoKSA9PiB7XG4gIGJhY2tBcm1lZCA9IGZhbHNlO1xuICBpZiAobGVhdmluZykgcmV0dXJuO1xuICBjb25zdCB0b3AgPSBbJ2Fzay1vdmVybGF5JywgJ3Bhd24tb3ZlcmxheScsICdwaWNrLW92ZXJsYXknLCAnam9kdS1vdmVybGF5JywgJ2hpc3Qtb3ZlcmxheScsICdydWxlcy1vdmVybGF5JywgJ21lbnUtb3ZlcmxheSddLmZpbmQoc2hvd24pO1xuICBpZiAodG9wID09PSAnYXNrLW92ZXJsYXknKSB7XG4gICAgJCgnYXNrLW5vJykuY2xpY2soKTtcbiAgICBhcm1CYWNrKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChzaG93bignZXhpdC1vdmVybGF5JykpIHJldHVybjsgLy8gc2Vjb25kIGJhY2sgd2hpbGUgYXNraW5nOiBsZXQgdGhlIGFwcCBjbG9zZVxuICBpZiAoc2hvd24oJ3dpbi1vdmVybGF5JykpIHtcbiAgICBjbG9zZVdpbih0cnVlKTtcbiAgICBhcm1CYWNrKCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmICh0b3AgPT09ICdydWxlcy1vdmVybGF5JyB8fCB0b3AgPT09ICdoaXN0LW92ZXJsYXknKSB7XG4gICAgY2xvc2VJbmZvKHRvcCk7XG4gICAgYXJtQmFjaygpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodG9wKSB7XG4gICAgaGlkZSh0b3ApO1xuICAgIGFybUJhY2soKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHVpLnJlcGxheSAmJiAhUi5wYXVzZWQpIHtcbiAgICBSLnBhdXNlZCA9IHRydWU7XG4gICAgc2V0UGF1c2VJY29uKCk7XG4gIH1cbiAgc2hvdygnZXhpdC1vdmVybGF5Jyk7IC8vIG5vdCByZS1hcm1lZDogcHJlc3NpbmcgYmFjayBhZ2FpbiBsZWF2ZXNcbn0pO1xuJCgnZXgtc3RheScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGhpZGUoJ2V4aXQtb3ZlcmxheScpO1xuICBhcm1CYWNrKCk7XG59O1xuJCgnZXgtbGVhdmUnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBzYXZlKCk7XG4gIGxlYXZpbmcgPSB0cnVlO1xuICBoaWRlKCdleGl0LW92ZXJsYXknKTtcbiAgaWYgKGZzRWwoKSkgZXhpdEZ1bGwoKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cuY2xvc2UoKTtcbiAgfSBjYXRjaCB7XG4gICAgLyogaWdub3JlICovXG4gIH1cbiAgc2hvdygnYnllLW92ZXJsYXknKTtcbn07XG4kKCdieWUtb3ZlcmxheScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGxlYXZpbmcgPSBmYWxzZTtcbiAgaGlkZSgnYnllLW92ZXJsYXknKTtcbiAgYXJtQmFjaygpO1xufTtcblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBzZXR1cCAtLS0tLS0tLS0tLS0tLS0tXG4vLyAyXHUyMDEzNCBwbGF5ZXJzOyBQbGF5ZXIgMSBib3R0b20sIHRoZW4gY2xvY2t3aXNlOyBlYWNoIHBpY2tzIG9uZSBvZiB0aGUgMTAgcGF3bnMgKG5vIHR3byB0aGUgc2FtZSlcbmNvbnN0IFNFQVRNQVA6IFJlY29yZDxudW1iZXIsIG51bWJlcltdPiA9IHsgMjogWzAsIDJdLCAzOiBbMCwgMSwgMl0sIDQ6IFswLCAxLCAyLCAzXSB9O1xuY29uc3QgU0lERSA9IFsnYm90dG9tJywgJ2xlZnQnLCAndG9wJywgJ3JpZ2h0J107XG5pbnRlcmZhY2UgU2VhdFN0IHtcbiAgY29sb3I6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBhdXRvOiBib29sZWFuO1xufVxubGV0IHNlYXRzU3Q6IHsgY291bnQ6IG51bWJlcjsgc2VhdHM6IFNlYXRTdFtdIH0gPSBsb2FkU2VhdHMoKTtcbmZ1bmN0aW9uIGxvYWRTZWF0cygpOiB7IGNvdW50OiBudW1iZXI7IHNlYXRzOiBTZWF0U3RbXSB9IHtcbiAgbGV0IHM6IHsgY291bnQ6IG51bWJlcjsgc2VhdHM6IFNlYXRTdFtdIH0gfCBudWxsID0gbnVsbDtcbiAgdHJ5IHtcbiAgICBzID0gSlNPTi5wYXJzZShsc0dldChLRVkuc2V0dXApIHx8ICdudWxsJyk7XG4gIH0gY2F0Y2gge1xuICAgIHMgPSBudWxsO1xuICB9XG4gIGlmICghcyB8fCAhQXJyYXkuaXNBcnJheShzLnNlYXRzKSB8fCBzLnNlYXRzLmxlbmd0aCAhPT0gNClcbiAgICBzID0geyBjb3VudDogNCwgc2VhdHM6IEUuQ09MT1JTLm1hcCgoYykgPT4gKHsgY29sb3I6IGMsIG5hbWU6IE5BTUVTW2NdLCBhdXRvOiBmYWxzZSB9KSkgfTtcbiAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBzdCA9IHM7XG4gIHN0LnNlYXRzLmZvckVhY2goKHgpID0+IHtcbiAgICBpZiAoIUUuQUxMX0NPTE9SUy5pbmNsdWRlcyh4LmNvbG9yKSB8fCBzZWVuLmhhcyh4LmNvbG9yKSlcbiAgICAgIHguY29sb3IgPSBFLkFMTF9DT0xPUlMuZmluZCgoYykgPT4gIXNlZW4uaGFzKGMpICYmICFzdC5zZWF0cy5zb21lKCh5KSA9PiB5ICE9PSB4ICYmIHkuY29sb3IgPT09IGMpKSB8fCAnYW1iZXInO1xuICAgIHNlZW4uYWRkKHguY29sb3IpO1xuICAgIHgubmFtZSA9IFN0cmluZyh4Lm5hbWUgPz8gJycpO1xuICAgIHguYXV0byA9ICEheC5hdXRvO1xuICB9KTtcbiAgc3QuY291bnQgPSBNYXRoLm1pbig0LCBNYXRoLm1heCgyLCArc3QuY291bnQgfHwgNCkpO1xuICByZXR1cm4gc3Q7XG59XG5mdW5jdGlvbiBzYXZlU2VhdHMoKTogdm9pZCB7XG4gIGxzU2V0KEtFWS5zZXR1cCwgSlNPTi5zdHJpbmdpZnkoc2VhdHNTdCkpO1xufVxuY29uc3QgaXNEZWZhdWx0TmFtZSA9IChuOiBzdHJpbmcpID0+ICFuIHx8IGlzT2xkRGVmYXVsdE5hbWUobik7XG5mdW5jdGlvbiBkcmF3U2VhdHMoKTogdm9pZCB7XG4gICQoJ3BsYXllci1jb3VudC1yb3cnKVxuICAgIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNvdW50LWJ0bicpXG4gICAgLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTnVtYmVyKGIuZGF0YXNldC5jb3VudCkgPT09IHNlYXRzU3QuY291bnQpKTtcbiAgY29uc3QgYm94ID0gJCgnc2VhdC1saXN0Jyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgc2VhdHNTdC5zZWF0cy5zbGljZSgwLCBzZWF0c1N0LmNvdW50KS5mb3JFYWNoKChzdCwgaykgPT4ge1xuICAgIGNvbnN0IGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBkLmNsYXNzTmFtZSA9ICdzZWF0LXJvdyc7XG4gICAgZC5zdHlsZS5nYXAgPSAnOHB4JztcbiAgICBkLmlubmVySFRNTCA9XG4gICAgICBgPHNwYW4gY2xhc3M9XCJzZWF0LW5vXCI+UGxheWVyICR7ayArIDF9PGJyPjxzbWFsbD4ke1NJREVbU0VBVE1BUFtzZWF0c1N0LmNvdW50XVtrXV19PC9zbWFsbD48L3NwYW4+YCArXG4gICAgICBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJnZW0tYnRuXCIgdGl0bGU9XCJDaGFuZ2UgcGF3biAoJHtOQU1FU1tzdC5jb2xvcl19KVwiPjxpbWcgc3JjPVwiJHtjb2luU3JjKHN0LmNvbG9yKX1cIiBhbHQ9XCIke05BTUVTW3N0LmNvbG9yXX1cIj48L2J1dHRvbj5gICtcbiAgICAgIGA8aW5wdXQgdHlwZT1cInRleHRcIiBtYXhsZW5ndGg9XCIxNFwiIHZhbHVlPVwiJHtlc2Moc3QubmFtZSl9XCIgYXJpYS1sYWJlbD1cIk5hbWUgb2YgcGxheWVyICR7ayArIDF9XCI+YCArXG4gICAgICBgPGxhYmVsIGNsYXNzPVwiYm90LWJveFwiIHRpdGxlPVwiQ29tcHV0ZXIgcGxheWVyXCI+JHtCT1R9PGlucHV0IHR5cGU9XCJjaGVja2JveFwiICR7c3QuYXV0byA/ICdjaGVja2VkJyA6ICcnfT48L2xhYmVsPmA7XG4gICAgKGQucXVlcnlTZWxlY3RvcignLmdlbS1idG4nKSBhcyBIVE1MRWxlbWVudCkub25jbGljayA9ICgpID0+IG9wZW5QYXduUGlja2VyKGspO1xuICAgIChkLnF1ZXJ5U2VsZWN0b3IoJ2lucHV0W3R5cGU9dGV4dF0nKSBhcyBIVE1MSW5wdXRFbGVtZW50KS5vbmlucHV0ID0gKGV2KSA9PiB7XG4gICAgICBzdC5uYW1lID0gKGV2LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS52YWx1ZTtcbiAgICAgIHNhdmVTZWF0cygpO1xuICAgIH07XG4gICAgKGQucXVlcnlTZWxlY3RvcignaW5wdXRbdHlwZT1jaGVja2JveF0nKSBhcyBIVE1MSW5wdXRFbGVtZW50KS5vbmNoYW5nZSA9IChldikgPT4ge1xuICAgICAgc3QuYXV0byA9IChldi50YXJnZXQgYXMgSFRNTElucHV0RWxlbWVudCkuY2hlY2tlZDtcbiAgICAgIHNhdmVTZWF0cygpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGQpO1xuICB9KTtcbn1cbmZ1bmN0aW9uIG9wZW5QYXduUGlja2VyKGs6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBncmlkID0gJCgncGF3bi1ncmlkJyk7XG4gIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IHVzZWQgPSBzZWF0c1N0LnNlYXRzLnNsaWNlKDAsIHNlYXRzU3QuY291bnQpLm1hcCgocywgaSkgPT4gKGkgPT09IGsgPyBudWxsIDogcy5jb2xvcikpO1xuICBQSUNLX09SREVSLmZvckVhY2goKGMpID0+IHtcbiAgICBjb25zdCBvd25lciA9IHVzZWQuaW5kZXhPZihjKTtcbiAgICBjb25zdCBvID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgby5jbGFzc05hbWUgPSAncGF3bi1vcHQnICsgKHNlYXRzU3Quc2VhdHNba10uY29sb3IgPT09IGMgPyAnIHNlbCcgOiAnJykgKyAob3duZXIgPj0gMCA/ICcgdGFrZW4nIDogJycpO1xuICAgIG8uaW5uZXJIVE1MID1cbiAgICAgIGA8aW1nIGNsYXNzPVwiZ2VtLWJpZ1wiIHNyYz1cIiR7Y29pblNyYyhjKX1cIiBhbHQ9XCJcIj48c3Bhbj4ke05BTUVTW2NdfTwvc3Bhbj5gICtcbiAgICAgIChvd25lciA+PSAwID8gYDxzbWFsbD4ke2VzYyhzZWF0c1N0LnNlYXRzW293bmVyXS5uYW1lIHx8IE5BTUVTW2NdKX08L3NtYWxsPmAgOiAnJyk7XG4gICAgaWYgKG93bmVyIDwgMClcbiAgICAgIG8ub25jbGljayA9ICgpID0+IHtcbiAgICAgICAgY29uc3Qgc3QgPSBzZWF0c1N0LnNlYXRzW2tdO1xuICAgICAgICBjb25zdCBoaWRkZW5TZWF0ID0gc2VhdHNTdC5zZWF0cy5maW5kSW5kZXgoKHMsIGkpID0+IGkgPj0gc2VhdHNTdC5jb3VudCAmJiBzLmNvbG9yID09PSBjKTtcbiAgICAgICAgaWYgKGhpZGRlblNlYXQgPj0gMCkge1xuICAgICAgICAgIHNlYXRzU3Quc2VhdHNbaGlkZGVuU2VhdF0uY29sb3IgPSBzdC5jb2xvcjtcbiAgICAgICAgICBpZiAoaXNEZWZhdWx0TmFtZShzZWF0c1N0LnNlYXRzW2hpZGRlblNlYXRdLm5hbWUpKSBzZWF0c1N0LnNlYXRzW2hpZGRlblNlYXRdLm5hbWUgPSBOQU1FU1tzdC5jb2xvcl07XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGlzRGVmYXVsdE5hbWUoc3QubmFtZSkpIHN0Lm5hbWUgPSBOQU1FU1tjXTtcbiAgICAgICAgc3QuY29sb3IgPSBjO1xuICAgICAgICBzYXZlU2VhdHMoKTtcbiAgICAgICAgZHJhd1NlYXRzKCk7XG4gICAgICAgIGhpZGUoJ3Bhd24tb3ZlcmxheScpO1xuICAgICAgfTtcbiAgICBncmlkLmFwcGVuZENoaWxkKG8pO1xuICB9KTtcbiAgc2hvdygncGF3bi1vdmVybGF5Jyk7XG59XG4kKCdwYXduLWNsb3NlJykub25jbGljayA9ICgpID0+IGhpZGUoJ3Bhd24tb3ZlcmxheScpO1xuJCgncGxheWVyLWNvdW50LXJvdycpXG4gIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNvdW50LWJ0bicpXG4gIC5mb3JFYWNoKChidG4pID0+XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjQ1KTtcbiAgICAgIHNlYXRzU3QuY291bnQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuY291bnQpO1xuICAgICAgc2F2ZVNlYXRzKCk7XG4gICAgICBkcmF3U2VhdHMoKTtcbiAgICB9KVxuICApO1xuZnVuY3Rpb24gb3BlblNldHVwKCk6IHZvaWQge1xuICBzZWF0c1N0ID0gbG9hZFNlYXRzKCk7XG4gIGRyYXdTZWF0cygpO1xuICBsZXQgaGFzU2F2ZSA9IGZhbHNlO1xuICB0cnkge1xuICAgIGNvbnN0IHMgPSBKU09OLnBhcnNlKGxzR2V0KEtFWS5zYXZlKSB8fCAnbnVsbCcpO1xuICAgIGhhc1NhdmUgPSAhIShzICYmICFzLm92ZXIpO1xuICB9IGNhdGNoIHtcbiAgICBoYXNTYXZlID0gZmFsc2U7XG4gIH1cbiAgJCgnYnRuLXJlc3VtZScpLnN0eWxlLmRpc3BsYXkgPSBoYXNTYXZlID8gJ2Jsb2NrJyA6ICdub25lJztcbiAgJCgnaHVkLXJvb3QnKS5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICBzY2VuZTNkLnNldFRpdGxlTW9kZSh0cnVlKTtcbiAgc2hvdygndGl0bGUtb3ZlcmxheScpO1xuICByZWZyZXNoKCk7XG59XG5mdW5jdGlvbiBzdGFydEdhbWUocmFuZG9tOiBib29sZWFuKTogdm9pZCB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBzYXZlU2VhdHMoKTtcbiAgaWYgKHVpLnJlYykgc3RvcFJlY29yZGluZygpO1xuICBjb25zdCBtYXAgPSBTRUFUTUFQW3NlYXRzU3QuY291bnRdO1xuICBjb25zdCBzZWF0c0luID0gc2VhdHNTdC5zZWF0cy5zbGljZSgwLCBzZWF0c1N0LmNvdW50KS5tYXAoKHN0LCBrKSA9PiAoe1xuICAgIHNlYXQ6IG1hcFtrXSxcbiAgICBuYW1lOiAoc3QubmFtZSB8fCAnJykudHJpbSgpIHx8IE5BTUVTW3N0LmNvbG9yXSxcbiAgICBjb2xvcjogc3QuY29sb3IsXG4gICAgYXV0bzogISFzdC5hdXRvLFxuICB9KSk7XG4gIGNvbnN0IG5nID0gcmFuZG9tID8gcmFuZG9tR2FtZShzZWF0c0luKSA6IEUubmV3R2FtZShzZWF0c0luKTtcbiAgbmcucGxheWVycy5mb3JFYWNoKChwKSA9PiB7XG4gICAgY29uc3Qgc3QgPSBzZWF0c0luLmZpbmQoKHgpID0+IHguc2VhdCA9PT0gcC5zZWF0KSE7XG4gICAgcC5hdXRvID0gc3QuYXV0bztcbiAgICBwLmNvbG9yID0gc3QuY29sb3I7XG4gIH0pO1xuICBzZXRHYW1lKG5nKTtcbiAgaWYgKHJhbmRvbSkgdG9hc3QoJ1x1RDgzQ1x1REZCMiBSYW5kb20gYm9hcmQgXHUyMDE0IG5vYm9keSBoYXMgZG9uZSBhIFZldHR1ZGhhbCB5ZXQnKTtcbiAgY2xvc2VPdmVybGF5cygpO1xuICBzYXZlKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG4gIGlmICgkPEhUTUxJbnB1dEVsZW1lbnQ+KCdyZWMtbmV3JykuY2hlY2tlZCkgc3RhcnRSZWNvcmRpbmcoKTtcbn1cbiQoJ2J0bi1zdGFydC1nYW1lJykub25jbGljayA9ICgpID0+IHN0YXJ0R2FtZShmYWxzZSk7XG4kKCdidG4tcmFuZG9tLWdhbWUnKS5vbmNsaWNrID0gKCkgPT4gc3RhcnRHYW1lKHRydWUpO1xuJCgnYnRuLXJlc3VtZScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGxldCB4OiBFbmdpbmVHYW1lIHwgbnVsbCA9IG51bGw7XG4gIHRyeSB7XG4gICAgeCA9IEpTT04ucGFyc2UobHNHZXQoS0VZLnNhdmUpIHx8ICdudWxsJyk7XG4gIH0gY2F0Y2gge1xuICAgIHggPSBudWxsO1xuICB9XG4gIGlmICgheCB8fCB2YWxpZEdhbWUoeCkpIHtcbiAgICB0b2FzdCgnVGhlIHNhdmVkIGdhbWUgY291bGQgbm90IGJlIHJlYWQnKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHgucGhhc2UgPT09ICdyb2xsaW5nJykgeC5waGFzZSA9IHgucm91bmQubGVuZ3RoID8gJ3JvbGxpbmcnIDogJ3JvbGwnO1xuICBzZXRHYW1lKHgpO1xuICBjbG9zZU92ZXJsYXlzKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG59O1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGtleWJvYXJkIChkZXNrdG9wKSAtLS0tLS0tLS0tLS0tLS0tXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gIGlmIChzaG93bignd2luLW92ZXJsYXknKSAmJiAhdWkucmVwbGF5ICYmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VzY2FwZScpKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGNsb3NlV2luKHRydWUpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAoIWcgfHwgb3ZlcmxheU9wZW4oKSB8fCB1aS5yZXBsYXkgfHwgYXV0b1R1cm4oKSkgcmV0dXJuO1xuICBjb25zdCB0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQ7XG4gIGlmICh0ICYmICh0LnRhZ05hbWUgPT09ICdJTlBVVCcgfHwgdC50YWdOYW1lID09PSAnVEVYVEFSRUEnKSkgcmV0dXJuO1xuICBpZiAoZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGh1bWFuUm9sbCgpO1xuICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0VudGVyJyAmJiBFLmNhbk5leHQoZykgJiYgIWJ1c3lIYXJkKCkpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgZG9OZXh0KCk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5WicgJiYgKGUuY3RybEtleSB8fCBlLm1ldGFLZXkpICYmICFidXN5SGFyZCgpKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGlmIChlLnNoaWZ0S2V5KSBkb1JlZG8oKTtcbiAgICBlbHNlIGRvVW5kbygpO1xuICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleVknICYmIChlLmN0cmxLZXkgfHwgZS5tZXRhS2V5KSAmJiAhYnVzeUhhcmQoKSkge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBkb1JlZG8oKTtcbiAgfVxufSk7XG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoKSA9PiBhdWRpby51bmxvY2soKSwgeyBvbmNlOiB0cnVlIH0pO1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIHRlc3QgLyBhdXRvbWF0aW9uIGhhbmRsZSAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBzeW5jV2luZG93R2FtZVN0YXRlKCk6IHZvaWQge1xuICBpZiAoIXdpbmRvdy5nYW1lIHx8ICFnKSByZXR1cm47XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgY29uc3Qgd2lubmVyID0gZy5vdmVyICYmIGcucmFua3MubGVuZ3RoID8gZy5wbGF5ZXJzLmZpbmRJbmRleCgocSkgPT4gcS5zZWF0ID09PSBnIS5yYW5rc1swXSkgOiAtMTtcbiAgd2luZG93LmdhbWUuc3RhdGUgPSB7XG4gICAgc2NyZWVuOiBzY3JlZW4oKSxcbiAgICBzY29yZTogZy5wbGF5ZXJzWzBdLmNvaW5zLmZpbHRlcigoYykgPT4gYyA9PT0gRS5ET05FKS5sZW5ndGgsXG4gICAgbGl2ZXM6IDYsXG4gICAgcGxheWVyOiB7XG4gICAgICBpbmRleDogZy50dXJuLFxuICAgICAgbmFtZTogcC5uYW1lLFxuICAgICAgcGhhc2U6IGcub3ZlciA/ICdnYW1lb3ZlcicgOiAoRS5jYW5Sb2xsKGcpIHx8IGcucGhhc2UgPT09ICdyb2xsaW5nJykgPyAncm9sbGluZycgOiAnbW92aW5nJyxcbiAgICAgIGZpbmlzaGVkOiBwLmNvaW5zLmZpbHRlcigoYykgPT4gYyA9PT0gRS5ET05FKS5sZW5ndGgsXG4gICAgICB0aHJvd3NSZW1haW5pbmc6IEUudGFsbHlUb3RhbChnLnRhbGx5KSxcbiAgICB9LFxuICAgIHR1cm5OdW1iZXIsXG4gICAgd2lubmVySW5kZXg6IHdpbm5lciA+PSAwID8gd2lubmVyIDogbnVsbCxcbiAgfTtcbn1cblxuZnVuY3Rpb24gc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICBpZiAocGF1c2VkKSByZXR1cm47XG4gIGlmIChmeFBlbmRpbmcpIHtcbiAgICBmeFBlbmRpbmcudCAtPSBkdDtcbiAgICBpZiAoZnhQZW5kaW5nLnQgPD0gMCkge1xuICAgICAgY29uc3QgZiA9IGZ4UGVuZGluZy5mbjtcbiAgICAgIGZ4UGVuZGluZyA9IG51bGw7XG4gICAgICBmKCk7XG4gICAgfVxuICB9XG4gIHN0ZXBBSShkdCk7XG4gIHNjZW5lM2QudXBkYXRlKGR0KTtcbiAgY29uc3QgYiA9IGJ1c3lIYXJkKCk7XG4gIGlmICh1aS53YXNCdXN5ICYmICFiKSByZWZyZXNoKCk7IC8vIHBhd25zIGZpbmlzaGVkIHNsaWRpbmc6IHNob3cgdGhlIG5leHQgY2hvaWNlc1xuICB1aS53YXNCdXN5ID0gYjtcbn1cblxud2luZG93LmdhbWUgPSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiAwLFxuICAgIGxpdmVzOiA2LFxuICAgIHBsYXllcjogeyBpbmRleDogMCwgbmFtZTogJycsIHBoYXNlOiAncm9sbGluZycsIGZpbmlzaGVkOiAwLCB0aHJvd3NSZW1haW5pbmc6IDAgfSxcbiAgICB0dXJuTnVtYmVyOiAxLFxuICAgIHdpbm5lckluZGV4OiBudWxsLFxuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgY29uc3Qgc3RlcCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbSA+IDFlLTYpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtKTtcbiAgICAgIHN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbSAtPSBkdDtcbiAgICB9XG4gIH0sXG4gIHBhdXNlKCkge1xuICAgIHBhdXNlZCA9IHRydWU7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBwYXVzZWQgPSBmYWxzZTtcbiAgfSxcbiAgcm9sbERpY2UoKSB7XG4gICAgaHVtYW5Sb2xsKCk7XG4gIH0sXG4gIHN0YXJ0TWF0Y2goKSB7XG4gICAgc2VhdHNTdCA9IGxvYWRTZWF0cygpO1xuICAgIHN0YXJ0R2FtZShmYWxzZSk7XG4gIH0sXG59O1xuKHdpbmRvdyBhcyBhbnkpLl9fZGhheWFtM2QgPSB7XG4gIGdldCBnKCkge1xuICAgIHJldHVybiBnO1xuICB9LFxuICBzZXQgZyh2OiBFbmdpbmVHYW1lIHwgbnVsbCkge1xuICAgIGlmICghdikgcmV0dXJuO1xuICAgIHNldEdhbWUodik7XG4gICAgcmVmcmVzaCh0cnVlKTtcbiAgfSxcbiAgRSxcbiAgdWksXG4gIHJlZnJlc2gsXG59O1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBsb2FkU2V0dGluZygnZGhheWFtX211dGVkJykudGhlbigodmFsKSA9PiB7XG4gICAgaWYgKHZhbCA9PT0gJzEnKSB7XG4gICAgICBhdWRpby5zZXRNdXRlZCh0cnVlKTtcbiAgICAgICQoJ2J0bi1hdWRpbycpLnRleHRDb250ZW50ID0gJ1x1RDgzRFx1REQwNyc7XG4gICAgfVxuICB9KTtcbiAgcmVjTGFiZWwoKTtcbiAgYm9hcmRMYWJlbCgpO1xuICBhd2FpdCBzY2VuZTNkLmxvYWRNb2RlbHMoKTtcbiAgZyA9IGcgfHwgRS5uZXdHYW1lKFswLCAxLCAyLCAzXS5tYXAoKGspID0+ICh7IHNlYXQ6IGssIG5hbWU6IE5BTUVTW0UuQ09MT1JTW2tdXSB9KSkpO1xuICBvcGVuU2V0dXAoKTtcbiAgcmVmcmVzaCh0cnVlKTtcblxuICBjb25zdCB0aW1lciA9IG5ldyBUSFJFRS5UaW1lcigpO1xuICBmdW5jdGlvbiBhbmltYXRlKHRpbWU6IG51bWJlcikge1xuICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShhbmltYXRlKTtcbiAgICB0aW1lci51cGRhdGUodGltZSk7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbih0aW1lci5nZXREZWx0YSgpLCAwLjA1KTtcbiAgICBzdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgc2NlbmUzZC5yZW5kZXIoKTtcbiAgfVxuICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoYW5pbWF0ZSk7XG59XG5cbmJvb3QoKS5jYXRjaCgoZXJyKSA9PiB7XG4gIGNvbnNvbGUuZXJyb3IoJ0ZhaWxlZCB0byBib290IERoYXlhbSAzRDonLCBlcnIpO1xufSk7XG4iLCAiLypcbiAqIERoYXlhbSAzRCBydWxlcyA9IHRoZSAyRCBnYW1lJ3MgcnVsZXMgZW5naW5lIChzcmMvZGhheWFtMmQvZW5naW5lLmpzLCBjb3BpZWQgdW5jaGFuZ2VkXG4gKiBmcm9tIGdpdGh1Yi5jb20vYmthcjgxL0RoYXlhbSkuIFRoaXMgZmlsZSBvbmx5IHR1cm5zIHRoZSBlbmdpbmUncyBnYW1lIGludG8gdGhlIHZpZXcgdGhlXG4gKiAzRCBzY2VuZSBkcmF3cywgYW5kIHdvcmtzIG91dCB3aGljaCBwYXducyB0aGUgcGxheWVyIG1heSB0YXAuXG4gKi9cbmltcG9ydCBFLCB7IEVuZ2luZUdhbWUsIEVuZ2luZVBsYXllciwgVGhyb3cgfSBmcm9tICcuL2RoYXlhbTJkL2VuZ2luZS5qcyc7XG5pbXBvcnQgeyBHYW1lU3RhdGUsIEdlbUNvbG9ySWQsIEdFTV9QQUxFVFRFUywgTW92ZU9wdGlvbiwgUGllY2UsIFBsYXllclN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCB7IEUgfTtcbmV4cG9ydCB0eXBlIHsgRW5naW5lR2FtZSwgRW5naW5lUGxheWVyLCBUaHJvdyB9O1xuXG5leHBvcnQgY29uc3QgTkFNRVM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIC8vIGlkcyBzdGF5IHRoZSBzYW1lIGFzIHRoZSAyRCBnYW1lIHNvIG9sZCBzYXZlIGZpbGVzIHN0aWxsIGxvYWQ7IG9ubHkgdGhlIG5hbWVzIGNoYW5nZWRcbiAgZGlhbW9uZDogJ1RvcGF6JywgYW1iZXI6ICdBbWJlcicsIGJsdWU6ICdTYXBwaGlyZScsIHZpb2xldDogJ1Rhbnphbml0ZScsIGxhdmVuZGVyOiAnQW1ldGh5c3QnLFxuICBwaW5rOiAnUGluaycsIHJlZDogJ1J1YnknLCBncmVlbjogJ0VtZXJhbGQnLCBibGFjazogJ0JsYWNrJywgcGVhcmw6ICdEaWFtb25kJyxcbn07XG5cbi8qKiBDb2xvdXIgbmFtZXMgdXNlZCBiZWZvcmUgdGhlIGdlbSBjb2lucy4gQSBwbGF5ZXIgc3RpbGwgY2FsbGVkIGJ5IG9uZSBvZiB0aGVzZSBnZXRzIHRoZSBuZXcgbmFtZS4gKi9cbmV4cG9ydCBjb25zdCBPTERfTkFNRVMgPSBbJ0JsdWUnLCAnUmVkJywgJ0dyZWVuJywgJ0xhdmVuZGVyJywgJ1BlYXJsJywgJ1Zpb2xldCcsICdEaWFtb25kJywgJ0dvbGQnLCAnVG9wYXonLCAnQW1iZXInLCAnUGluaycsICdCbGFjaycsXG4gICdTYXBwaGlyZScsICdSdWJ5JywgJ0VtZXJhbGQnLCAnQW1ldGh5c3QnLCAnVGFuemFuaXRlJ107XG4vKiogVGhlIG9yZGVyIHRoZSBjb2lucyBhcmUgc2hvd24gaW4gdGhlIGNvbG91ciBwaWNrZXIuICovXG5leHBvcnQgY29uc3QgUElDS19PUkRFUiA9IFsnZGlhbW9uZCcsICdhbWJlcicsICdibHVlJywgJ3Zpb2xldCcsICdsYXZlbmRlcicsICdwaW5rJywgJ3JlZCcsICdncmVlbicsICdibGFjaycsICdwZWFybCddO1xuZXhwb3J0IGNvbnN0IGlzT2xkRGVmYXVsdE5hbWUgPSAobjogc3RyaW5nKTogYm9vbGVhbiA9PiBPTERfTkFNRVMuaW5jbHVkZXMobikgfHwgT2JqZWN0LnZhbHVlcyhOQU1FUykuaW5jbHVkZXMobik7XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW1PZihjb2xvcjogc3RyaW5nKTogR2VtQ29sb3JJZCB7XG4gIHJldHVybiAoY29sb3IgaW4gR0VNX1BBTEVUVEVTID8gY29sb3IgOiAnYW1iZXInKSBhcyBHZW1Db2xvcklkO1xufVxuXG5leHBvcnQgY29uc3QgcGllY2VJZCA9IChwaTogbnVtYmVyLCBjaTogbnVtYmVyKTogc3RyaW5nID0+IGBwJHtwaX1fYyR7Y2l9YDtcblxuZXhwb3J0IGZ1bmN0aW9uIHBhcnNlUGllY2VJZChpZDogc3RyaW5nKTogeyBwaTogbnVtYmVyOyBjaTogbnVtYmVyIH0ge1xuICBjb25zdCBtID0gL15wKFxcZCspX2MoXFxkKykkLy5leGVjKGlkKTtcbiAgcmV0dXJuIG0gPyB7IHBpOiArbVsxXSwgY2k6ICttWzJdIH0gOiB7IHBpOiAtMSwgY2k6IC0xIH07XG59XG5cbi8qKiBUaGUgcGllY2VzIGRyYXduIGZvciBvbmUgZW5naW5lIGdhbWUuIEEgSm9kdSBpcyBkcmF3biBvbmNlLCBvbiBpdHMgbG93ZXItbnVtYmVyZWQgY29pbi4gKi9cbmV4cG9ydCBmdW5jdGlvbiB0b1ZpZXcoZzogRW5naW5lR2FtZSwgc2NyZWVuOiBHYW1lU3RhdGVbJ3NjcmVlbiddLCBjYW5Sb2xsTm93OiBib29sZWFuKTogR2FtZVN0YXRlIHtcbiAgY29uc3QgcGxheWVyczogUGxheWVyU3RhdGVbXSA9IGcucGxheWVycy5tYXAoKHAsIGkpID0+ICh7XG4gICAgaW5kZXg6IGksXG4gICAgc2lkZTogcC5zZWF0LFxuICAgIG5hbWU6IHAubmFtZSxcbiAgICBnZW06IGdlbU9mKHAuY29sb3IpLFxuICAgIGlzQUk6ICEhcC5hdXRvLFxuICB9KSk7XG4gIGNvbnN0IHBpZWNlczogUGllY2VbXSA9IFtdO1xuICBnLnBsYXllcnMuZm9yRWFjaCgocCwgcGkpID0+IHtcbiAgICBwLmNvaW5zLmZvckVhY2goKGMsIGNpKSA9PiB7XG4gICAgICBjb25zdCBwYXJ0bmVyID0gcC5wYWlyID8gcC5wYWlyW2NpXSA6IC0xO1xuICAgICAgY29uc3Qgam9pbmVkID0gcGFydG5lciA+PSAwICYmIGMgIT09IEUuRE9ORTtcbiAgICAgIHBpZWNlcy5wdXNoKHtcbiAgICAgICAgaWQ6IHBpZWNlSWQocGksIGNpKSxcbiAgICAgICAgcGxheWVySW5kZXg6IHBpLFxuICAgICAgICBzdGVwOiBjLFxuICAgICAgICBjb2luOiBjaSxcbiAgICAgICAgaXNKb2R1OiBqb2luZWQgJiYgcGFydG5lciA+IGNpLFxuICAgICAgICBtZXJnZWQ6IGpvaW5lZCAmJiBwYXJ0bmVyIDwgY2ksXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfSk7XG4gIHJldHVybiB7XG4gICAgc2NyZWVuLFxuICAgIHBsYXllcnMsXG4gICAgcGllY2VzLFxuICAgIGN1cnJlbnRQbGF5ZXJJbmRleDogZy50dXJuLFxuICAgIHBoYXNlOiBnLm92ZXIgPyAnZ2FtZW92ZXInIDogY2FuUm9sbE5vdyA/ICdyb2xsaW5nJyA6ICdtb3ZpbmcnLFxuICB9O1xufVxuXG4vKiogVGhlIGN1cnJlbnQgcGxheWVyJ3MgdW5pdHMgb24gYSBzcXVhcmU6IGhvdyBtYW55IHNpbmdsZSBjb2lucyBhbmQgSm9kdXMuICovXG5leHBvcnQgZnVuY3Rpb24gb3duVW5pdHNBdChnOiBFbmdpbmVHYW1lLCBzdGVwOiBudW1iZXIpOiB7IHNpbmdsZXM6IG51bWJlcjsgam9kdXM6IG51bWJlciB9IHtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBsZXQgc2luZ2xlcyA9IDA7XG4gIGxldCBqb2R1cyA9IDA7XG4gIHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4ge1xuICAgIGlmIChjICE9PSBzdGVwIHx8IGMgPT09IEUuQkFTRSB8fCBjID09PSBFLkRPTkUpIHJldHVybjtcbiAgICBpZiAoRS5pc1NpbmdsZShwLCBpKSkgc2luZ2xlcysrO1xuICAgIGVsc2UgaWYgKHAucGFpcltpXSA+IGkpIGpvZHVzKys7XG4gIH0pO1xuICByZXR1cm4geyBzaW5nbGVzLCBqb2R1cyB9O1xufVxuXG4vKiogU3RlcHMgd2hvc2UgdW5pdHMgY2FuIHVzZSB0aGUgc2VsZWN0ZWQgdGhyb3cgKHNhbWUgYXMgdGhlIDJEIGdhbWUncyBtb3ZhYmxlU3RlcHMpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG1vdmFibGVTdGVwcyhnOiBFbmdpbmVHYW1lLCBzZWxUaHJvdzogVGhyb3cgfCBudWxsKTogU2V0PHN0cmluZz4ge1xuICBjb25zdCBzZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgaWYgKGcucGhhc2UgIT09ICdtb3ZlJyB8fCAhc2VsVGhyb3cpIHJldHVybiBzZXQ7XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgRS5sZWdhbE1vdmVzRm9yKHAsIHNlbFRocm93LCBnLmZvcmJpZGRlbikuZm9yRWFjaCgobSkgPT4gc2V0LmFkZCgnJyArIG0uZnJvbSkpO1xuICBFLmxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuKS5mb3JFYWNoKChtKSA9PiB7XG4gICAgaWYgKG0uY29tYm8uaW5jbHVkZXMoc2VsVGhyb3cpKSB7XG4gICAgICBzZXQuYWRkKCdKJyArIG0uZnJvbSk7XG4gICAgICBpZiAobS5mb3JtKSBzZXQuYWRkKCcnICsgbS5mcm9tKTtcbiAgICB9XG4gIH0pO1xuICByZXR1cm4gc2V0O1xufVxuXG4vKipcbiAqIFBhd25zIHRoZSBodW1hbiBwbGF5ZXIgbWF5IHRhcCBub3csIHdpdGggYSBnb2xkIHJpbmcgb24gdGhvc2UgdGhhdCBjYW4gdXNlIHRoZVxuICogc2VsZWN0ZWQgdGhyb3cgKG9yIG9uIHRoZSBzZWxlY3RlZCBjb2luKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHRhcFRhcmdldHMoXG4gIGc6IEVuZ2luZUdhbWUsXG4gIHNlbDogeyBzZWxUaHJvdzogVGhyb3cgfCBudWxsOyBzZWxGcm9tOiBudW1iZXIgfCBudWxsOyBzZWxKb2R1OiBib29sZWFuIH1cbik6IE1vdmVPcHRpb25bXSB7XG4gIGlmIChnLm92ZXIgfHwgZy5waGFzZSAhPT0gJ21vdmUnKSByZXR1cm4gW107XG4gIGNvbnN0IHBpID0gZy50dXJuO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IG1vdmFibGUgPSBtb3ZhYmxlU3RlcHMoZywgc2VsLnNlbFRocm93KTtcbiAgY29uc3Qgb3V0OiBNb3ZlT3B0aW9uW10gPSBbXTtcbiAgcC5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4ge1xuICAgIGlmIChjID09PSBFLkRPTkUpIHJldHVybjtcbiAgICBjb25zdCBwYXJ0bmVyID0gcC5wYWlyW2NpXTtcbiAgICBpZiAocGFydG5lciA+PSAwICYmIHBhcnRuZXIgPCBjaSkgcmV0dXJuOyAvLyBhIGpvZHUgaXMgZHJhd24gb24gaXRzIGZpcnN0IGNvaW5cbiAgICBjb25zdCBpc0ogPSBwYXJ0bmVyID49IDA7XG4gICAgbGV0IGhpZ2hsaWdodCA9IGZhbHNlO1xuICAgIGxldCB0b1N0ZXA6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICAgIGxldCB3aWxsQ3V0ID0gZmFsc2U7XG4gICAgaWYgKHNlbC5zZWxUaHJvdykge1xuICAgICAgaGlnaGxpZ2h0ID0gbW92YWJsZS5oYXMoKGlzSiA/ICdKJyA6ICcnKSArIGMpO1xuICAgICAgaWYgKGhpZ2hsaWdodCAmJiAhaXNKKSB7XG4gICAgICAgIGNvbnN0IG0gPSBFLmxlZ2FsTW92ZXNGb3IocCwgc2VsLnNlbFRocm93LCBnLmZvcmJpZGRlbikuZmluZCgoeCkgPT4geC5mcm9tID09PSBjKTtcbiAgICAgICAgaWYgKG0pIHtcbiAgICAgICAgICB0b1N0ZXAgPSBtLnRvO1xuICAgICAgICAgIHdpbGxDdXQgPSBFLnN0cmlrZVZpY3RpbXMoZywgcCwgbS50bywgZmFsc2UpLmxlbmd0aCA+IDA7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHNlbC5zZWxGcm9tICE9PSBudWxsKSB7XG4gICAgICBoaWdobGlnaHQgPSBjID09PSBzZWwuc2VsRnJvbSAmJiBpc0ogPT09IHNlbC5zZWxKb2R1O1xuICAgIH1cbiAgICBvdXQucHVzaCh7IHBpZWNlSWQ6IHBpZWNlSWQocGksIGNpKSwgaGlnaGxpZ2h0LCB0b1N0ZXAsIHdpbGxDdXQsIGlzRmluaXNoOiB0b1N0ZXAgPT09IEUuRE9ORSB9KTtcbiAgfSk7XG4gIHJldHVybiBvdXQ7XG59XG5cbi8qKiBXaHkgYSBzaW5nbGUgY29pbiBjYW5ub3QgdXNlIGEgdGhyb3cgKHNhbWUgd29yZHMgYXMgdGhlIDJEIGdhbWUpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGV4cGxhaW4oZzogRW5naW5lR2FtZSwgcDogRW5naW5lUGxheWVyLCBmcm9tOiBudW1iZXIsIHQ6IFRocm93KTogc3RyaW5nIHtcbiAgY29uc3QgaW5CYXNlID0gcC5jb2lucy5pbmNsdWRlcyhFLkJBU0UpO1xuICBpZiAoZy5mb3JiaWRkZW4uaW5jbHVkZXMoYCR7ZnJvbX06JHt0fWApKSByZXR1cm4gJ1RoYXQgVmV0dHVkaGFsIHdhcyB1bmRvbmUgXHUyMDE0IGNob29zZSBhIGRpZmZlcmVudCBtb3ZlJztcbiAgaWYgKGZyb20gPT09IEUuQkFTRSkgcmV0dXJuICdPbmx5IGEgRGhheWFtIG9yIGEgNSBjYW4gYnJpbmcgYSBjb2luIG91dCBvZiB0aGUgVmVlZHUnO1xuICBpZiAodCA9PT0gMSAmJiBpbkJhc2UpIHJldHVybiAnRGhheWFtIG11c3QgZmlyc3QgYnJpbmcgYSBjb2luIG91dCBvZiB0aGUgVmVlZHUgKFRob3lhcmRodSknO1xuICBpZiAoZnJvbSA9PT0gRS5QT0lOVDkgJiYgdCAhPT0gMSkgcmV0dXJuICdGcm9tIERva2t1LCBvbmx5IGEgRGhheWFtIGdpdmVzIFBhemh1dGhhbCc7XG4gIGlmIChmcm9tICsgdCA+IEUuRE9ORSkgcmV0dXJuICdUb28gZmFyIFx1MjAxNCBhIGNvaW4gbXVzdCBmaW5pc2ggd2l0aCBhbiBleGFjdCBjb3VudCc7XG4gIGlmICghcC5zdHJ1Y2sgJiYgZnJvbSArIHQgPiBFLkxBU1RfTE9PUCkgcmV0dXJuICdEbyBhdCBsZWFzdCBvbmUgVmV0dHVkaGFsIGJlZm9yZSBjbGltYmluZyB0aGUgTWFsYWknO1xuICByZXR1cm4gJ1RoYXQgbW92ZSBpcyBub3QgYWxsb3dlZCc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBleHBsYWluTm9uZShnOiBFbmdpbmVHYW1lLCB0OiBUaHJvdyk6IHN0cmluZyB7XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgaWYgKHQgPT09IDEgJiYgcC5jb2lucy5pbmNsdWRlcyhFLkJBU0UpKSByZXR1cm4gJ05vIGNvaW4gY2FuIHVzZSB0aGlzIDEgcmlnaHQgbm93JztcbiAgcmV0dXJuIGBObyBjb2luIGNhbiBtb3ZlICR7dH0gcmlnaHQgbm93YDtcbn1cblxuLyoqIENoZWNrcyBhIHNhdmVkIGdhbWUgZnJvbSBhIGZpbGUgKHNhbWUgY2hlY2tzIGFzIHRoZSAyRCBnYW1lLCBzbyAyRCBmaWxlcyBsb2FkIGhlcmUgdG9vKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiB2YWxpZEdhbWUoeDogYW55KTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgaWYgKCF4IHx8ICFBcnJheS5pc0FycmF5KHgucGxheWVycykgfHwgeC5wbGF5ZXJzLmxlbmd0aCA8IDIgfHwgeC5wbGF5ZXJzLmxlbmd0aCA+IDQpIHJldHVybiAncGxheWVycyBtaXNzaW5nJztcbiAgICBmb3IgKGNvbnN0IHAgb2YgeC5wbGF5ZXJzKSB7XG4gICAgICBpZiAoIVswLCAxLCAyLCAzXS5pbmNsdWRlcyhwLnNlYXQpKSByZXR1cm4gJ2JhZCBzZWF0JztcbiAgICAgIGlmICghQXJyYXkuaXNBcnJheShwLmNvaW5zKSB8fCBwLmNvaW5zLmxlbmd0aCAhPT0gNiB8fCBwLmNvaW5zLnNvbWUoKGM6IG51bWJlcikgPT4gIU51bWJlci5pc0ludGVnZXIoYykgfHwgYyA8IC0xIHx8IGMgPiA1OCkpIHJldHVybiAnYmFkIGNvaW4gcG9zaXRpb25zIGZvciAnICsgcC5uYW1lO1xuICAgICAgaWYgKHAucGFpciAmJiAocC5wYWlyLmxlbmd0aCAhPT0gNiB8fCBwLnBhaXIuc29tZSgocTogbnVtYmVyLCBpOiBudW1iZXIpID0+IHEgIT09IC0xICYmIChwLnBhaXJbcV0gIT09IGkgfHwgcC5jb2luc1txXSAhPT0gcC5jb2luc1tpXSkpKSkgcmV0dXJuICdiYWQgam9kdSBwYWlycyBmb3IgJyArIHAubmFtZTtcbiAgICAgIGlmIChwLmNvbG9yID09PSAnZ29sZCcpIHAuY29sb3IgPSAnYW1iZXInO1xuICAgICAgaWYgKCFFLkFMTF9DT0xPUlMuaW5jbHVkZXMocC5jb2xvcikgfHwgeC5wbGF5ZXJzLnNvbWUoKHE6IGFueSkgPT4gcSAhPT0gcCAmJiBxLmNvbG9yID09PSBwLmNvbG9yKSkgcC5jb2xvciA9IEUuQ09MT1JTW3Auc2VhdF07XG4gICAgICBwLm5hbWUgPSBTdHJpbmcocC5uYW1lIHx8IE5BTUVTW3AuY29sb3JdKS5zbGljZSgwLCAxNCk7XG4gICAgICBpZiAoaXNPbGREZWZhdWx0TmFtZShwLm5hbWUpKSBwLm5hbWUgPSBOQU1FU1twLmNvbG9yXTtcbiAgICB9XG4gICAgaWYgKCFOdW1iZXIuaXNJbnRlZ2VyKHgudHVybikgfHwgeC50dXJuIDwgMCB8fCB4LnR1cm4gPj0geC5wbGF5ZXJzLmxlbmd0aCkgcmV0dXJuICdiYWQgdHVybic7XG4gICAgaWYgKCFbJ3JvbGwnLCAncm9sbGluZycsICdtb3ZlJywgJ2RvbmUnXS5pbmNsdWRlcyh4LnBoYXNlKSkgcmV0dXJuICdiYWQgcGhhc2UnO1xuICAgIHgudGFsbHkgPSBPYmplY3QuYXNzaWduKHsgMTogMCwgMjogMCwgMzogMCwgNDogMCwgNTogMCwgNjogMCwgMTI6IDAgfSwgeC50YWxseSB8fCB7fSk7XG4gICAgaWYgKEUuVEhST1dTLnNvbWUoKHQpID0+ICFOdW1iZXIuaXNJbnRlZ2VyKHgudGFsbHlbdF0pIHx8IHgudGFsbHlbdF0gPCAwKSkgcmV0dXJuICdiYWQgdGhyb3dzJztcbiAgICBbJ3JvdW5kJywgJ2ZvcmJpZGRlbicsICdyYW5rcycsICdoaXN0b3J5JywgJ3JlZG8nLCAnc3RyaWtlcyddLmZvckVhY2goKGspID0+IHsgaWYgKCFBcnJheS5pc0FycmF5KHhba10pKSB4W2tdID0gW107IH0pO1xuICAgIHguYm9udXMgPSBOdW1iZXIuaXNJbnRlZ2VyKHguYm9udXMpICYmIHguYm9udXMgPj0gMCA/IHguYm9udXMgOiAwO1xuICAgIHgub3ZlciA9ICEheC5vdmVyO1xuICAgIHgubXNnID0geC5tc2cgfHwgJyc7XG4gICAgRS5taWdyYXRlKHgpO1xuICAgIHJldHVybiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gJ3VucmVhZGFibGUnO1xuICB9XG59XG5cbi8qKiBBIGNvcHkgb2YgdGhlIGdhbWUgZm9yIHNhdmluZyB0byBhIGZpbGUgKHNhbWUgYXMgdGhlIDJEIGdhbWUpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNsZWFuR2FtZShzcmM6IEVuZ2luZUdhbWUpOiBFbmdpbmVHYW1lIHtcbiAgY29uc3QgYyA9IEUuY2xvbmUoc3JjKTtcbiAgYy5oaXN0b3J5ID0gW107XG4gIGMucmVkbyA9IFtdO1xuICBjLnN0cmlrZXMgPSBbXTtcbiAgZGVsZXRlIGMuaXNCb251c1JvdW5kO1xuICByZXR1cm4gYztcbn1cbiIsICJleHBvcnQgdHlwZSBUaHJvd1ZhbHVlID0gMSB8IDIgfCAzIHwgNCB8IDUgfCA2IHwgMTI7XG5cbmV4cG9ydCBjb25zdCBUSFJPV19WQUxVRVM6IHJlYWRvbmx5IFRocm93VmFsdWVbXSA9IFsxLCAyLCAzLCA0LCA1LCA2LCAxMl07XG5cbmV4cG9ydCB0eXBlIFRhbGx5ID0gUmVjb3JkPFRocm93VmFsdWUsIG51bWJlcj47XG5cbmV4cG9ydCB0eXBlIEdlbUNvbG9ySWQgPVxuICB8ICdhbWJlcidcbiAgfCAnYmx1ZSdcbiAgfCAncmVkJ1xuICB8ICdncmVlbidcbiAgfCAnZGlhbW9uZCdcbiAgfCAncGVhcmwnXG4gIHwgJ2JsYWNrJ1xuICB8ICd2aW9sZXQnXG4gIHwgJ3BpbmsnXG4gIHwgJ2xhdmVuZGVyJztcblxuZXhwb3J0IGludGVyZmFjZSBHZW1QYWxldHRlIHtcbiAgaWQ6IEdlbUNvbG9ySWQ7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGhleDogc3RyaW5nO1xuICBlbWlzc2l2ZTogc3RyaW5nO1xuICByb3VnaG5lc3M6IG51bWJlcjtcbiAgbWV0YWxuZXNzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBHRU1fUEFMRVRURVM6IFJlY29yZDxHZW1Db2xvcklkLCBHZW1QYWxldHRlPiA9IHtcbiAgYmx1ZTogICAgIHsgaWQ6ICdibHVlJywgICAgIGxhYmVsOiAnU2FwcGhpcmUnLCBoZXg6ICcjMTIzNmE4JywgZW1pc3NpdmU6ICcjMDQwYzNhJywgcm91Z2huZXNzOiAwLjEyLCBtZXRhbG5lc3M6IDAuMDggfSxcbiAgYW1iZXI6ICAgIHsgaWQ6ICdhbWJlcicsICAgIGxhYmVsOiAnQW1iZXInLCBoZXg6ICcjZTA3YTA4JywgZW1pc3NpdmU6ICcjNGQyNzA0Jywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMTAgfSxcbiAgcmVkOiAgICAgIHsgaWQ6ICdyZWQnLCAgICAgIGxhYmVsOiAnUnVieScsIGhleDogJyNiMDEwMWUnLCBlbWlzc2l2ZTogJyMzYTA0MDgnLCByb3VnaG5lc3M6IDAuMTIsIG1ldGFsbmVzczogMC4wOCB9LFxuICBncmVlbjogICAgeyBpZDogJ2dyZWVuJywgICAgbGFiZWw6ICdFbWVyYWxkJywgaGV4OiAnIzBmOGE0MCcsIGVtaXNzaXZlOiAnIzAzMmExMicsIHJvdWdobmVzczogMC4xMiwgbWV0YWxuZXNzOiAwLjA4IH0sXG4gIGxhdmVuZGVyOiB7IGlkOiAnbGF2ZW5kZXInLCBsYWJlbDogJ0FtZXRoeXN0JywgaGV4OiAnIzdhMWZhOCcsIGVtaXNzaXZlOiAnIzI2MDkzOCcsIHJvdWdobmVzczogMC4xNCwgbWV0YWxuZXNzOiAwLjA4IH0sXG4gIGRpYW1vbmQ6ICB7IGlkOiAnZGlhbW9uZCcsICBsYWJlbDogJ1RvcGF6JywgaGV4OiAnIzEzOWZlMCcsIGVtaXNzaXZlOiAnIzA2M2E1NCcsIHJvdWdobmVzczogMC4wNiwgbWV0YWxuZXNzOiAwLjE4IH0sXG4gIHBlYXJsOiAgICB7IGlkOiAncGVhcmwnLCAgICBsYWJlbDogJ0RpYW1vbmQnLCBoZXg6ICcjOGY5OGI4JywgZW1pc3NpdmU6ICcjMmEyZTNjJywgcm91Z2huZXNzOiAwLjIyLCBtZXRhbG5lc3M6IDAuMTIgfSxcbiAgYmxhY2s6ICAgIHsgaWQ6ICdibGFjaycsICAgIGxhYmVsOiAnQmxhY2snLCBoZXg6ICcjMmIyZDMzJywgZW1pc3NpdmU6ICcjMGMwZDEyJywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMjUgfSxcbiAgdmlvbGV0OiAgIHsgaWQ6ICd2aW9sZXQnLCAgIGxhYmVsOiAnVGFuemFuaXRlJywgaGV4OiAnIzRhMmVjOCcsIGVtaXNzaXZlOiAnIzE2MGM0NCcsIHJvdWdobmVzczogMC4xNCwgbWV0YWxuZXNzOiAwLjEwIH0sXG4gIHBpbms6ICAgICB7IGlkOiAncGluaycsICAgICBsYWJlbDogJ1BpbmsnLCBoZXg6ICcjZDg2MDllJywgZW1pc3NpdmU6ICcjNGQxMzJkJywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMDggfSxcbn07XG5cbmV4cG9ydCBjb25zdCBHRU1fQ09MT1JfTElTVDogR2VtQ29sb3JJZFtdID0gW1xuICAnZGlhbW9uZCcsICdhbWJlcicsICdibHVlJywgJ3Zpb2xldCcsICdsYXZlbmRlcicsICdwaW5rJywgJ3JlZCcsICdncmVlbicsICdibGFjaycsICdwZWFybCdcbl07XG5cbmV4cG9ydCB0eXBlIFNlYXRTaWRlID0gMCB8IDEgfCAyIHwgMzsgLy8gMD1Tb3V0aCwgMT1XZXN0LCAyPU5vcnRoLCAzPUVhc3RcblxuZXhwb3J0IGludGVyZmFjZSBQbGF5ZXJTZXR1cCB7XG4gIHNpZGU6IFNlYXRTaWRlO1xuICBuYW1lOiBzdHJpbmc7XG4gIGdlbTogR2VtQ29sb3JJZDtcbiAgaXNBSTogYm9vbGVhbjtcbn1cblxuLyoqXG4gKiBUaGUgM0Qgc2NlbmUgZHJhd3MgYSAqdmlldyogb2YgdGhlIDJEIHJ1bGVzIGVuZ2luZSdzIGdhbWUgKHNyYy9lbmdpbmUuanMpLlxuICogRWFjaCBlbmdpbmUgY29pbiBiZWNvbWVzIG9uZSBQaWVjZTsgYSBKb2R1IGlzIGRyYXduIG9uIGl0cyBsb3dlci1udW1iZXJlZCBjb2luXG4gKiAoaXNKb2R1KSB3aGlsZSBpdHMgcGFydG5lciBpcyBoaWRkZW4gKG1lcmdlZCkuXG4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgUGxheWVyU3RhdGUge1xuICBpbmRleDogbnVtYmVyO1xuICBzaWRlOiBTZWF0U2lkZTtcbiAgbmFtZTogc3RyaW5nO1xuICBnZW06IEdlbUNvbG9ySWQ7XG4gIGlzQUk6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGllY2Uge1xuICBpZDogc3RyaW5nO1xuICBwbGF5ZXJJbmRleDogbnVtYmVyO1xuICAvKipcbiAgICogU2FtZSBudW1iZXJpbmcgYXMgdGhlIDJEIGdhbWU6XG4gICAqIC0xID0gaW4gVmVlZHUgKGhvbWUpXG4gICAqIDAuLjQgPSBvd24gc3RhcnRpbmcgY2VudHJlIGNvbHVtblxuICAgKiA1Li41MSA9IHJvdW5kIHRoZSBib2FyZCAoNTEgPSBmb290IG9mIHRoZSBNYWxhaSlcbiAgICogNTIuLjU2ID0gcHJpdmF0ZSBzYWZlIE1hbGFpIGNsaW1iXG4gICAqIDU3ID0gRG9ra3UgKHNoYXJlZCBieSBldmVyeW9uZSlcbiAgICogNTggPSBQYXpodXRoYWwgKGZpbmlzaGVkKVxuICAgKi9cbiAgc3RlcDogbnVtYmVyO1xuICBpc0pvZHU6IGJvb2xlYW47XG4gIG1lcmdlZDogYm9vbGVhbjtcbiAgLyoqIGVuZ2luZSBjb2luIGluZGV4ICgwLi41KSAqL1xuICBjb2luOiBudW1iZXI7XG59XG5cbmV4cG9ydCB0eXBlIFR1cm5QaGFzZSA9ICdyb2xsaW5nJyB8ICdtb3ZpbmcnIHwgJ2dhbWVvdmVyJztcblxuZXhwb3J0IGludGVyZmFjZSBEaWNlUm9sbFJlc3VsdCB7XG4gIGRpZUE6IDAgfCAxIHwgMiB8IDM7XG4gIGRpZUI6IDAgfCAxIHwgMiB8IDM7XG4gIHZhbHVlOiBUaHJvd1ZhbHVlO1xuICBleHRyYVRocm93OiBib29sZWFuO1xufVxuXG4vKiogQSBwYXduIHRoZSBwbGF5ZXIgbWF5IHRhcC4gYGhpZ2hsaWdodGAgc2hvd3MgdGhlIGdvbGQgcmluZzsgYHRvU3RlcGAgKGlmIGtub3duKSBzaG93cyB0aGUgbGFuZGluZyBtYXJrZXIuICovXG5leHBvcnQgaW50ZXJmYWNlIE1vdmVPcHRpb24ge1xuICBwaWVjZUlkOiBzdHJpbmc7XG4gIGhpZ2hsaWdodDogYm9vbGVhbjtcbiAgdG9TdGVwOiBudW1iZXIgfCBudWxsO1xuICB3aWxsQ3V0OiBib29sZWFuO1xuICBpc0ZpbmlzaDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lU3RhdGUge1xuICBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInO1xuICBwbGF5ZXJzOiBQbGF5ZXJTdGF0ZVtdO1xuICBwaWVjZXM6IFBpZWNlW107XG4gIGN1cnJlbnRQbGF5ZXJJbmRleDogbnVtYmVyO1xuICBwaGFzZTogVHVyblBoYXNlO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBsaXZlczogbnVtYmVyO1xuICAgIHBsYXllcjoge1xuICAgICAgaW5kZXg6IG51bWJlcjtcbiAgICAgIG5hbWU6IHN0cmluZztcbiAgICAgIHBoYXNlOiBUdXJuUGhhc2U7XG4gICAgICBmaW5pc2hlZDogbnVtYmVyO1xuICAgICAgdGhyb3dzUmVtYWluaW5nOiBudW1iZXI7XG4gICAgfTtcbiAgICB0dXJuTnVtYmVyOiBudW1iZXI7XG4gICAgd2lubmVySW5kZXg6IG51bWJlciB8IG51bGw7XG4gIH07XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgcm9sbERpY2UoKTogdm9pZDtcbiAgc3RhcnRNYXRjaCgpOiB2b2lkO1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICAgIHBpbGxvd2ZvcnQ/OiB7XG4gICAgICBzdG9yYWdlPzoge1xuICAgICAgICBnZXRJdGVtKGtleTogc3RyaW5nKTogUHJvbWlzZTxzdHJpbmcgfCBudWxsPjtcbiAgICAgICAgc2V0SXRlbShrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gICAgICB9O1xuICAgICAgZ2FtZXBhZD86IHtcbiAgICAgICAgc2V0Q29udHJvbHMoY29uZmlnOiB1bmtub3duKTogdm9pZDtcbiAgICAgICAgaGlkZT8oKTogdm9pZDtcbiAgICAgIH07XG4gICAgfTtcbiAgfVxufVxuIiwgIi8qXG4gKiBDb21wdXRlciBwbGF5ZXIgYW5kIHJhbmRvbSBib2FyZDogdGhlIDJEIGdhbWUncyBzcmMvYWkuanMgKGluIHNyYy9kaGF5YW0yZC8pLFxuICogY29waWVkIHVuY2hhbmdlZCwgc28gdGhlIGNvbXB1dGVyIHBsYXlzIGV4YWN0bHkgYXMgaXQgZG9lcyBpbiAyRC5cbiAqL1xuaW1wb3J0IEFJLCB7IEFJQWN0aW9uIH0gZnJvbSAnLi9kaGF5YW0yZC9haS5qcyc7XG5cbmV4cG9ydCB0eXBlIHsgQUlBY3Rpb24gfTtcbmV4cG9ydCBjb25zdCBkZWNpZGVBSSA9IEFJLmRlY2lkZTtcbmV4cG9ydCBjb25zdCByYW5kb21HYW1lID0gQUkucmFuZG9tR2FtZTtcbiIsICJpbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBPcmJpdENvbnRyb2xzIH0gZnJvbSAndGhyZWUvYWRkb25zL2NvbnRyb2xzL09yYml0Q29udHJvbHMuanMnO1xuaW1wb3J0IHsgR0xURkxvYWRlciB9IGZyb20gJ3RocmVlL2FkZG9ucy9sb2FkZXJzL0dMVEZMb2FkZXIuanMnO1xuaW1wb3J0IHsgUm9vbUVudmlyb25tZW50IH0gZnJvbSAndGhyZWUvYWRkb25zL2Vudmlyb25tZW50cy9Sb29tRW52aXJvbm1lbnQuanMnO1xuaW1wb3J0IHsgYnVpbGRHZW1Db2luLCBnZW1NYXRlcmlhbCB9IGZyb20gJy4vZ2VtY29pbic7XG5pbXBvcnQge1xuICBEaWNlUm9sbFJlc3VsdCxcbiAgR2FtZVN0YXRlLFxuICBNb3ZlT3B0aW9uLFxuICBQaWVjZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBCT0FSRF9TSVpFLFxuICBCT0FSRF9TVVJGQUNFX1ksXG4gIGdldFNxdWFyZUtleSxcbiAgZ2V0U3RlcFdvcmxkUG9zLFxuICBTVEVQX0RPS0tVLFxuICBTVEVQX01BTEFJX1NUQVJULFxuICBtYWxhaVdvcmxkUG9zLFxuICBjcm93ZExheW91dCxcbiAgU1FVQVJFX1dPUkxELFxuICBTVEVQX1BBWkhBX0tBQUksXG4gIFNURVBfUEFaSFVUSEFMLFxuICBTVEVQX1ZFRURVLFxufSBmcm9tICcuL2JvYXJkJztcblxuaW50ZXJmYWNlIFBhd25WaXN1YWwge1xuICBwaWVjZUlkOiBzdHJpbmc7XG4gIHBsYXllckluZGV4OiBudW1iZXI7XG4gIHJvb3Q6IFRIUkVFLkdyb3VwO1xuICBwcmltYXJ5TWVzaDogVEhSRUUuR3JvdXA7XG4gIGpvZHVUd2luOiBUSFJFRS5Hcm91cDtcbiAgam9kdVJpbmc6IFRIUkVFLk1lc2g7XG4gIHBhemhhQmFkZ2U6IFRIUkVFLk1lc2g7XG4gIHNlbGVjdFJpbmc6IFRIUkVFLk1lc2g7XG4gIGdlbU1hdDogVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWw7XG4gIGN1cnJlbnRQb3M6IFRIUkVFLlZlY3RvcjM7XG4gIHN0YXJ0UG9zOiBUSFJFRS5WZWN0b3IzO1xuICB0YXJnZXRQb3M6IFRIUkVFLlZlY3RvcjM7XG4gIGFuaW1UaW1lOiBudW1iZXI7XG4gIGFuaW1EdXJhdGlvbjogbnVtYmVyO1xuICBhbmltQXJjSGVpZ2h0OiBudW1iZXI7XG4gIGlzVmFsaWRUYXJnZXQ6IGJvb2xlYW47XG4gIHNjYWxlVGFyZ2V0OiBudW1iZXI7XG4gIGNvdW50QmFkZ2U6IFRIUkVFLlNwcml0ZSB8IG51bGw7XG59XG5cbmludGVyZmFjZSBCdXJzdFBhcnRpY2xlIHtcbiAgbWVzaDogVEhSRUUuTWVzaDtcbiAgdmVsOiBUSFJFRS5WZWN0b3IzO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIERpY2VBbmltU3RhdGUge1xuICBhY3RpdmU6IGJvb2xlYW47XG4gIGVsYXBzZWQ6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgcmVzdWx0OiBEaWNlUm9sbFJlc3VsdCB8IG51bGw7XG4gIHN0YXJ0UG9zQTogVEhSRUUuVmVjdG9yMztcbiAgZW5kUG9zQTogVEhSRUUuVmVjdG9yMztcbiAgc3RhcnRQb3NCOiBUSFJFRS5WZWN0b3IzO1xuICBlbmRQb3NCOiBUSFJFRS5WZWN0b3IzO1xuICB0YXJnZXRSb3RYQTogbnVtYmVyO1xuICB0YXJnZXRSb3RYQjogbnVtYmVyO1xuICB0YXJnZXRSb3RZQTogbnVtYmVyO1xuICB0YXJnZXRSb3RZQjogbnVtYmVyO1xuICBvbkNvbXBsZXRlOiAoKCkgPT4gdm9pZCkgfCBudWxsO1xufVxuXG5jb25zdCBUUkFZX0NFTlRFUiA9IG5ldyBUSFJFRS5WZWN0b3IzKDguNDUsIDAuMjQsIDEuMzUpO1xuXG5leHBvcnQgY2xhc3MgRGhheWFtU2NlbmUzRCB7XG4gIHB1YmxpYyByZW5kZXJlcjogVEhSRUUuV2ViR0xSZW5kZXJlcjtcbiAgcHVibGljIHNjZW5lOiBUSFJFRS5TY2VuZTtcbiAgcHVibGljIGNhbWVyYTogVEhSRUUuUGVyc3BlY3RpdmVDYW1lcmE7XG4gIHB1YmxpYyBjb250cm9sczogT3JiaXRDb250cm9scztcblxuICBwcml2YXRlIGRpZVRlbXBsYXRlOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHBhd25zID0gbmV3IE1hcDxzdHJpbmcsIFBhd25WaXN1YWw+KCk7XG4gIHByaXZhdGUgcGF3bkdyb3VwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIHByaXZhdGUgZGVzdE1hcmtlcjogVEhSRUUuTWVzaDtcbiAgcHJpdmF0ZSBkZXN0TWFya2VyTWF0OiBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbDtcbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IEJ1cnN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHBhcnRpY2xlR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcblxuICBwcml2YXRlIGRpZU1lc2hBOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpZU1lc2hCOiBUSFJFRS5Hcm91cCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRpY2VBbmltOiBEaWNlQW5pbVN0YXRlID0ge1xuICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgZWxhcHNlZDogMCxcbiAgICBkdXJhdGlvbjogMC43OCxcbiAgICByZXN1bHQ6IG51bGwsXG4gICAgc3RhcnRQb3NBOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgIGVuZFBvc0E6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgc3RhcnRQb3NCOiBuZXcgVEhSRUUuVmVjdG9yMygpLFxuICAgIGVuZFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgdGFyZ2V0Um90WEE6IDAsXG4gICAgdGFyZ2V0Um90WEI6IDAsXG4gICAgdGFyZ2V0Um90WUE6IDAsXG4gICAgdGFyZ2V0Um90WUI6IDAsXG4gICAgb25Db21wbGV0ZTogbnVsbCxcbiAgfTtcblxuICBwcml2YXRlIHJheWNhc3RlciA9IG5ldyBUSFJFRS5SYXljYXN0ZXIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blBvcyA9IG5ldyBUSFJFRS5WZWN0b3IyKCk7XG4gIHByaXZhdGUgaG92ZXJlZFBpZWNlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHZhbGlkTW92ZXNCeVBpZWNlID0gbmV3IE1hcDxzdHJpbmcsIE1vdmVPcHRpb24+KCk7XG4gIHByaXZhdGUgY3VycmVudFN0YXRlOiBHYW1lU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0aW1lQWNjdW0gPSAwO1xuICBwcml2YXRlIGlzVGl0bGVPcmJpdCA9IHRydWU7XG5cbiAgcHVibGljIG9uUGllY2VDbGlja2VkOiAoKHBpZWNlSWQ6IHN0cmluZykgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG9uRGljZVRyYXlDbGlja2VkOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHVibGljIG9uRW1wdHlDbGlja2VkOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIHRyYXlIaXRib3g6IFRIUkVFLk1lc2ggfCBudWxsID0gbnVsbDtcbiAgLyoqIEFub3RoZXIgcGxheWVyJ3MgcGF3biAob3Igb25lIHRoYXQgaXMgbm90IGEgdGFyZ2V0KSB3YXMgdGFwcGVkOiB1c2VkIGZvciB0aGUgY3Jvd2RlZC1zcXVhcmUgY2xvc2UtdXAuICovXG4gIHB1YmxpYyBvbk90aGVyUGllY2VDbGlja2VkOiAoKHBpZWNlSWQ6IHN0cmluZykgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICAvLyBCb2FyZCBsb29rOiB0aGUgYm9hcmQgcGljdHVyZSBwbHVzIGEgbmFtZSByaWJib24gaW4gZWFjaCBwbGF5ZXIncyBjb2xvdXIgKGFzIGluIHRoZSAyRCBnYW1lKVxuICBwcml2YXRlIGJvYXJkTWF0OiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJvYXJkVGV4OiBUSFJFRS5UZXh0dXJlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYm9hcmRMb29rS2V5ID0gJyc7XG4gIHByaXZhdGUgaW1nQ2FjaGUgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxIVE1MSW1hZ2VFbGVtZW50Pj4oKTtcbiAgLy8gRGljZSB0cmF5IHZlbHZldDogdGhlIGN1cnJlbnQgcGxheWVyJ3MgbWF0LCBmYWRpbmcgb3ZlciBvbiB0dXJuIGNoYW5nZVxuICBwcml2YXRlIG1hdExheWVyczogQXJyYXk8eyBtZXNoOiBUSFJFRS5NZXNoOyBtYXQ6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsOyB0YXJnZXQ6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIG1hdE5vdyA9ICcnO1xuICBwcml2YXRlIHRleENhY2hlID0gbmV3IE1hcDxzdHJpbmcsIFRIUkVFLlRleHR1cmU+KCk7XG4gIC8vIEdlbnRsZSBkaWNlIG51ZGdlIGFuZCB0cmF5IGdsb3cgd2hpbGUgYSBodW1hbiBwbGF5ZXIgY2FuIHJvbGxcbiAgcHJpdmF0ZSBudWRnZU9uID0gZmFsc2U7XG4gIHByaXZhdGUgbnVkZ2VPZmZzZXQgPSAwO1xuICBwcml2YXRlIHpvb21lZCA9IGZhbHNlO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYW52YXM6IEhUTUxDYW52YXNFbGVtZW50KSB7XG4gICAgdGhpcy5yZW5kZXJlciA9IG5ldyBUSFJFRS5XZWJHTFJlbmRlcmVyKHsgY2FudmFzLCBhbnRpYWxpYXM6IHRydWUsIHBvd2VyUHJlZmVyZW5jZTogJ2hpZ2gtcGVyZm9ybWFuY2UnIH0pO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0UGl4ZWxSYXRpbyhNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKSk7XG4gICAgdGhpcy5yZW5kZXJlci5vdXRwdXRDb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGhpcy5yZW5kZXJlci50b25lTWFwcGluZyA9IFRIUkVFLkFDRVNGaWxtaWNUb25lTWFwcGluZztcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nRXhwb3N1cmUgPSAxLjA4O1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLmVuYWJsZWQgPSB0cnVlO1xuICAgIHRoaXMucmVuZGVyZXIuc2hhZG93TWFwLnR5cGUgPSBUSFJFRS5QQ0ZTaGFkb3dNYXA7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IFRIUkVFLlNjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5iYWNrZ3JvdW5kID0gbmV3IFRIUkVFLkNvbG9yKDB4MWYxMDA4KTtcbiAgICB0aGlzLnNjZW5lLmZvZyA9IG5ldyBUSFJFRS5Gb2dFeHAyKDB4MWYxMDA4LCAwLjAxNSk7XG5cbiAgICBjb25zdCBwbXJlbSA9IG5ldyBUSFJFRS5QTVJFTUdlbmVyYXRvcih0aGlzLnJlbmRlcmVyKTtcbiAgICB0aGlzLnNjZW5lLmVudmlyb25tZW50ID0gcG1yZW0uZnJvbVNjZW5lKG5ldyBSb29tRW52aXJvbm1lbnQoKSwgMC4wNCkudGV4dHVyZTtcbiAgICB0aGlzLnNjZW5lLmVudmlyb25tZW50SW50ZW5zaXR5ID0gMC41NTtcbiAgICBwbXJlbS5kaXNwb3NlKCk7XG5cbiAgICB0aGlzLmNhbWVyYSA9IG5ldyBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYSg0Miwgd2luZG93LmlubmVyV2lkdGggLyB3aW5kb3cuaW5uZXJIZWlnaHQsIDAuMSwgMTAwKTtcbiAgICB0aGlzLnJlc2V0Q2FtZXJhKHRydWUpO1xuXG4gICAgdGhpcy5jb250cm9scyA9IG5ldyBPcmJpdENvbnRyb2xzKHRoaXMuY2FtZXJhLCBjYW52YXMpO1xuICAgIHRoaXMuY29udHJvbHMuZW5hYmxlRGFtcGluZyA9IHRydWU7XG4gICAgdGhpcy5jb250cm9scy5kYW1waW5nRmFjdG9yID0gMC4wNztcbiAgICB0aGlzLmNvbnRyb2xzLm1pbkRpc3RhbmNlID0gOC41O1xuICAgIHRoaXMuY29udHJvbHMubWF4RGlzdGFuY2UgPSAyNi4wO1xuICAgIHRoaXMuY29udHJvbHMubWluUG9sYXJBbmdsZSA9IDAuMTQ7XG4gICAgdGhpcy5jb250cm9scy5tYXhQb2xhckFuZ2xlID0gMS4yODtcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMS4yLCAwLjM1LCAwLjI1KTtcblxuICAgIHRoaXMuc2V0dXBMaWdodGluZygpO1xuICAgIHRoaXMuYnVpbGRUYWJsZUFuZEJvYXJkKCk7XG4gICAgdGhpcy5idWlsZERpY2VUcmF5KCk7XG5cbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnBhd25Hcm91cCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5wYXJ0aWNsZUdyb3VwKTtcblxuICAgIC8vIERlc3RpbmF0aW9uIHNxdWFyZSBnbG93aW5nIHJpbmdcbiAgICBjb25zdCBkZXN0R2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjI4LCAwLjQyLCAzMik7XG4gICAgZGVzdEdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgdGhpcy5kZXN0TWFya2VyTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDUyZTA3YSxcbiAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgb3BhY2l0eTogMC45LFxuICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICB9KTtcbiAgICB0aGlzLmRlc3RNYXJrZXIgPSBuZXcgVEhSRUUuTWVzaChkZXN0R2VvLCB0aGlzLmRlc3RNYXJrZXJNYXQpO1xuICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5kZXN0TWFya2VyLnBvc2l0aW9uLnkgPSBCT0FSRF9TVVJGQUNFX1kgKyAwLjAzO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMuZGVzdE1hcmtlcik7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKCk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgdGhpcy5wb2ludGVyRG93blBvcy5zZXQoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlSG92ZXIoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH0pO1xuXG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChlLmNsaWVudFggLSB0aGlzLnBvaW50ZXJEb3duUG9zLngsIGUuY2xpZW50WSAtIHRoaXMucG9pbnRlckRvd25Qb3MueSk7XG4gICAgICBpZiAoZGlzdCA8IDgpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVDbGljayhlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgbG9hZE1vZGVscygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBsb2FkZXIgPSBuZXcgR0xURkxvYWRlcigpO1xuICAgIGNvbnN0IFtkaWVHbHRmLCBmcmFtZUdsdGZdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9kaGF5YWthdHRhaS5nbGInKSxcbiAgICAgIGxvYWRlci5sb2FkQXN5bmMoJ2Fzc2V0cy9tb2RlbHMvYm9hcmRfZnJhbWUuZ2xiJyksXG4gICAgXSk7XG5cbiAgICB0aGlzLmRpZVRlbXBsYXRlID0gZGllR2x0Zi5zY2VuZTtcblxuICAgIC8vIEFkZCBjYXJ2ZWQgd29vZGVuIGJvYXJkIGZyYW1lXG4gICAgY29uc3QgZnJhbWUgPSBmcmFtZUdsdGYuc2NlbmU7XG4gICAgZnJhbWUudHJhdmVyc2UoKGNoaWxkKSA9PiB7XG4gICAgICBpZiAoKGNoaWxkIGFzIFRIUkVFLk1lc2gpLmlzTWVzaCkge1xuICAgICAgICBjb25zdCBtID0gY2hpbGQgYXMgVEhSRUUuTWVzaDtcbiAgICAgICAgbS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgbS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgICAgaWYgKG0ubmFtZS5pbmNsdWRlcygnQm9hcmRQbGludGgnKSkge1xuICAgICAgICAgIG0ubWF0ZXJpYWwgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICAgICAgY29sb3I6IDB4M2ExODBhLFxuICAgICAgICAgICAgcm91Z2huZXNzOiAwLjQ2LFxuICAgICAgICAgICAgbWV0YWxuZXNzOiAwLjA2LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5zY2VuZS5hZGQoZnJhbWUpO1xuXG4gICAgLy8gU3Bhd24gdGhlIDIgcGh5c2ljYWwgM0QgYnJhc3MgZGhheWFrYXR0YWkgZGljZSBpbiB0aGUgdmVsdmV0IHRyYXlcbiAgICB0aGlzLmRpZU1lc2hBID0gdGhpcy5jbG9uZURpZSgpO1xuICAgIHRoaXMuZGllTWVzaEIgPSB0aGlzLmNsb25lRGllKCk7XG4gICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgVFJBWV9DRU5URVIueSArIDAuMjgsIFRSQVlfQ0VOVEVSLnogLSAwLjU1KTtcbiAgICB0aGlzLmRpZU1lc2hBLnJvdGF0aW9uLnNldChNYXRoLlBJIC8gMiwgMC4xNCwgMCk7XG4gICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgVFJBWV9DRU5URVIueSArIDAuMjgsIFRSQVlfQ0VOVEVSLnogKyAwLjU1KTtcbiAgICB0aGlzLmRpZU1lc2hCLnJvdGF0aW9uLnNldChNYXRoLlBJLCAtMC4xOCwgMCk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kaWVNZXNoQSk7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kaWVNZXNoQik7XG4gIH1cblxuICBwcml2YXRlIGNsb25lRGllKCk6IFRIUkVFLkdyb3VwIHtcbiAgICBjb25zdCBjbG9uZSA9IHRoaXMuZGllVGVtcGxhdGUhLmNsb25lKHRydWUpO1xuICAgIGNsb25lLnNjYWxlLnNldFNjYWxhcigxLjAyKTtcbiAgICBjbG9uZS50cmF2ZXJzZSgoY2hpbGQpID0+IHtcbiAgICAgIGlmICgoY2hpbGQgYXMgVEhSRUUuTWVzaCkuaXNNZXNoKSB7XG4gICAgICAgIGNoaWxkLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICBjaGlsZC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICByZXR1cm4gY2xvbmU7XG4gIH1cblxuICBwcml2YXRlIHNldHVwTGlnaHRpbmcoKTogdm9pZCB7XG4gICAgY29uc3QgaGVtaSA9IG5ldyBUSFJFRS5IZW1pc3BoZXJlTGlnaHQoMHhmZmYxZDYsIDB4M2IyMDEwLCAxLjM1KTtcbiAgICB0aGlzLnNjZW5lLmFkZChoZW1pKTtcblxuICAgIGNvbnN0IGtleSA9IG5ldyBUSFJFRS5EaXJlY3Rpb25hbExpZ2h0KDB4ZmZlMWFkLCAyLjc1KTtcbiAgICBrZXkucG9zaXRpb24uc2V0KDcuNSwgMTYuNSwgOS41KTtcbiAgICBrZXkuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAga2V5LnNoYWRvdy5tYXBTaXplLnNldCgyMDQ4LCAyMDQ4KTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5uZWFyID0gMjtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5mYXIgPSAzNjtcbiAgICBjb25zdCBkID0gMTMuNTtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5sZWZ0ID0gLWQ7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEucmlnaHQgPSBkO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLnRvcCA9IGQ7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEuYm90dG9tID0gLWQ7XG4gICAga2V5LnNoYWRvdy5iaWFzID0gLTAuMDAwNTtcbiAgICB0aGlzLnNjZW5lLmFkZChrZXkpO1xuXG4gICAgY29uc3QgcmltID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoMHhmZmI4NjYsIDAuOTUpO1xuICAgIHJpbS5wb3NpdGlvbi5zZXQoLTEwLCA5LCAtOCk7XG4gICAgdGhpcy5zY2VuZS5hZGQocmltKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHBvb2wgbGlnaHQgb3ZlciB0aGUgdmVsdmV0IGRpY2UgdHJheVxuICAgIGNvbnN0IHRyYXlMaWdodCA9IG5ldyBUSFJFRS5Qb2ludExpZ2h0KDB4ZmZkNzhhLCAxNCwgMTAsIDIpO1xuICAgIHRyYXlMaWdodC5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgMy42LCBUUkFZX0NFTlRFUi56KTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0cmF5TGlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRhYmxlQW5kQm9hcmQoKTogdm9pZCB7XG4gICAgY29uc3QgdGV4TG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcblxuICAgIC8vIFJpY2ggY2FydmVkIHJvc2V3b29kIHRhYmxldG9wXG4gICAgY29uc3QgdGFibGVUZXggPSB0ZXhMb2FkZXIubG9hZCgnYXNzZXRzL3RleHR1cmVzL3RhYmxlX3dvb2QucG5nJyk7XG4gICAgdGFibGVUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHRhYmxlVGV4LndyYXBTID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdGFibGVUZXgud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICB0YWJsZVRleC5yZXBlYXQuc2V0KDMsIDMpO1xuICAgIHRhYmxlVGV4LmFuaXNvdHJvcHkgPSA4O1xuXG4gICAgY29uc3QgdGFibGVHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSg0NiwgNDYpO1xuICAgIHRhYmxlR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCB0YWJsZU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IHRhYmxlVGV4LFxuICAgICAgcm91Z2huZXNzOiAwLjUyLFxuICAgICAgbWV0YWxuZXNzOiAwLjA1LFxuICAgIH0pO1xuICAgIGNvbnN0IHRhYmxlTWVzaCA9IG5ldyBUSFJFRS5NZXNoKHRhYmxlR2VvLCB0YWJsZU1hdCk7XG4gICAgdGFibGVNZXNoLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRhYmxlTWVzaC5wb3NpdGlvbi55ID0gLTAuMDE7XG4gICAgdGhpcy5zY2VuZS5hZGQodGFibGVNZXNoKTtcblxuICAgIC8vIFJveWFsIEl2b3J5ICYgR29sZCBCb2FyZCB0b3AgdGV4dHVyZVxuICAgIGNvbnN0IGJvYXJkVGV4ID0gdGV4TG9hZGVyLmxvYWQoJ2Fzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nJyk7XG4gICAgYm9hcmRUZXguY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIGJvYXJkVGV4LmFuaXNvdHJvcHkgPSA4O1xuXG4gICAgY29uc3QgYm9hcmRHZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeShCT0FSRF9TSVpFLCBCT0FSRF9TSVpFKTtcbiAgICBib2FyZEdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgY29uc3QgYm9hcmRNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgbWFwOiBib2FyZFRleCxcbiAgICAgIHJvdWdobmVzczogMC40NCxcbiAgICAgIG1ldGFsbmVzczogMC4wOCxcbiAgICB9KTtcbiAgICB0aGlzLmJvYXJkTWF0ID0gYm9hcmRNYXQ7XG4gICAgdGhpcy5ib2FyZFRleCA9IGJvYXJkVGV4O1xuICAgIGNvbnN0IGJvYXJkTWVzaCA9IG5ldyBUSFJFRS5NZXNoKGJvYXJkR2VvLCBib2FyZE1hdCk7XG4gICAgYm9hcmRNZXNoLnBvc2l0aW9uLnkgPSBCT0FSRF9TVVJGQUNFX1k7XG4gICAgYm9hcmRNZXNoLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKGJvYXJkTWVzaCk7XG5cbiAgICAvLyBSYWlzZWQgM0QgZ29sZGVuIGNlbnRlciBkb21lIHN0dWQgaW4gdGhlIG1pZGRsZSBvZiB0aGUgVmVlZHVcbiAgICBjb25zdCBzdHVkR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDAuMjQsIDI0LCAxNiwgMCwgTWF0aC5QSSAqIDIsIDAsIE1hdGguUEkgKiAwLjU1KTtcbiAgICBjb25zdCBzdHVkTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweGU4Yjk0OCxcbiAgICAgIG1ldGFsbmVzczogMC45MixcbiAgICAgIHJvdWdobmVzczogMC4xOCxcbiAgICB9KTtcbiAgICBjb25zdCBzdHVkID0gbmV3IFRIUkVFLk1lc2goc3R1ZEdlbywgc3R1ZE1hdCk7XG4gICAgc3R1ZC5wb3NpdGlvbi5zZXQoMCwgQk9BUkRfU1VSRkFDRV9ZIC0gMC4wMiwgMCk7XG4gICAgc3R1ZC5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLmFkZChzdHVkKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREaWNlVHJheSgpOiB2b2lkIHtcbiAgICBjb25zdCB0cmF5R3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgICB0cmF5R3JvdXAucG9zaXRpb24uc2V0KFRSQVlfQ0VOVEVSLngsIDAsIFRSQVlfQ0VOVEVSLnopO1xuXG4gICAgY29uc3Qgd29vZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHgzYjFiMGQsXG4gICAgICByb3VnaG5lc3M6IDAuMzgsXG4gICAgICBtZXRhbG5lc3M6IDAuMDgsXG4gICAgfSk7XG4gICAgY29uc3QgdmVsdmV0TWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDEwMjk2NixcbiAgICAgIHJvdWdobmVzczogMC45MixcbiAgICAgIG1ldGFsbmVzczogMC4wMixcbiAgICB9KTtcbiAgICBjb25zdCBicmFzc01hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBjb2xvcjogMHhlM2I0NGMsXG4gICAgICBtZXRhbG5lc3M6IDAuOTIsXG4gICAgICByb3VnaG5lc3M6IDAuMjIsXG4gICAgfSk7XG5cbiAgICAvLyBCYXNlIGJveFxuICAgIGNvbnN0IGJhc2UgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMi45LCAwLjIyLCAzLjMpLCB3b29kTWF0KTtcbiAgICBiYXNlLnBvc2l0aW9uLnkgPSAwLjExO1xuICAgIGJhc2UuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgYmFzZS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0cmF5R3JvdXAuYWRkKGJhc2UpO1xuXG4gICAgLy8gVmVsdmV0IGN1c2hpb24gZmxvb3JcbiAgICBjb25zdCB2ZWx2ZXQgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkoMi40NSwgMC4wNiwgMi44NSksIHZlbHZldE1hdCk7XG4gICAgdmVsdmV0LnBvc2l0aW9uLnkgPSAwLjIzO1xuICAgIHZlbHZldC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICB0cmF5R3JvdXAuYWRkKHZlbHZldCk7XG4gICAgdGhpcy50cmF5SGl0Ym94ID0gdmVsdmV0O1xuXG4gICAgLy8gVHdvIHZlbHZldCBtYXQgcGljdHVyZXMgb24gdG9wIG9mIHRoZSBjdXNoaW9uLCBzbyB0aGUgY3VycmVudCBwbGF5ZXIncyBtYXQgY2FuIGZhZGUgaW5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLlBsYW5lR2VvbWV0cnkoMi40NSwgMi44NSk7XG4gICAgICBnZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgICAgY29uc3QgbWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHsgcm91Z2huZXNzOiAwLjksIG1ldGFsbmVzczogMC4wMiwgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDAsIGRlcHRoV3JpdGU6IGZhbHNlIH0pO1xuICAgICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKGdlbywgbWF0KTtcbiAgICAgIG1lc2gucG9zaXRpb24ueSA9IDAuMjYyICsgaSAqIDAuMDAyO1xuICAgICAgbWVzaC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIG1lc2gudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgbWVzaC5yYXljYXN0ID0gKCkgPT4ge307XG4gICAgICB0cmF5R3JvdXAuYWRkKG1lc2gpO1xuICAgICAgdGhpcy5tYXRMYXllcnMucHVzaCh7IG1lc2gsIG1hdCwgdGFyZ2V0OiAwIH0pO1xuICAgIH1cblxuICAgIC8vIFJhaXNlZCB3b29kIHJpbSByYWlsc1xuICAgIGNvbnN0IHJhaWxIID0gMC4zNjtcbiAgICBjb25zdCByYWlsVCA9IDAuMjI7XG4gICAgY29uc3QgcmFpbHM6IEFycmF5PFtudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgICAgIFswLCAtMS41NCwgMi45LCByYWlsVF0sXG4gICAgICBbMCwgMS41NCwgMi45LCByYWlsVF0sXG4gICAgICBbLTEuMzQsIDAsIHJhaWxULCAyLjg2XSxcbiAgICAgIFsxLjM0LCAwLCByYWlsVCwgMi44Nl0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyeCwgcnosIHJ3LCByZF0gb2YgcmFpbHMpIHtcbiAgICAgIGNvbnN0IHJhaWwgPSBuZXcgVEhSRUUuTWVzaChuZXcgVEhSRUUuQm94R2VvbWV0cnkocncsIHJhaWxILCByZCksIHdvb2RNYXQpO1xuICAgICAgcmFpbC5wb3NpdGlvbi5zZXQocngsIHJhaWxIICogMC41LCByeik7XG4gICAgICByYWlsLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgcmFpbC5yZWNlaXZlU2hhZG93ID0gdHJ1ZTtcbiAgICAgIHRyYXlHcm91cC5hZGQocmFpbCk7XG4gICAgfVxuXG4gICAgLy8gNCBCcmFzcyBjb3JuZXIgc3R1ZHMgb24gdHJheVxuICAgIGZvciAoY29uc3Qgc3ggb2YgWy0xLjM0LCAxLjM0XSkge1xuICAgICAgZm9yIChjb25zdCBzeiBvZiBbLTEuNTQsIDEuNTRdKSB7XG4gICAgICAgIGNvbnN0IHBpbiA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5TcGhlcmVHZW9tZXRyeSgwLjA5LCAxMiwgMTApLCBicmFzc01hdCk7XG4gICAgICAgIHBpbi5wb3NpdGlvbi5zZXQoc3gsIHJhaWxIICsgMC4wMiwgc3opO1xuICAgICAgICB0cmF5R3JvdXAuYWRkKHBpbik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zY2VuZS5hZGQodHJheUdyb3VwKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXRsZU1vZGUoYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc1RpdGxlT3JiaXQgPSBhY3RpdmU7XG4gICAgaWYgKCFhY3RpdmUpIHtcbiAgICAgIHRoaXMucmVzZXRDYW1lcmEoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldENhbWVyYShpbnN0YW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnpvb21lZCA9IGZhbHNlO1xuICAgIGNvbnN0IGFzcGVjdCA9IHdpbmRvdy5pbm5lcldpZHRoIC8gTWF0aC5tYXgod2luZG93LmlubmVySGVpZ2h0LCAxKTtcbiAgICBjb25zdCBpc05hcnJvdyA9IGFzcGVjdCA8IDEuMTU7XG4gICAgY29uc3QgdGFyZ2V0WCA9IGlzTmFycm93ID8gMC41IDogMS41NTtcbiAgICBjb25zdCBjYW1Qb3MgPSBpc05hcnJvd1xuICAgICAgPyBuZXcgVEhSRUUuVmVjdG9yMygwLjUsIDE5LjUsIDE1LjIpXG4gICAgICA6IG5ldyBUSFJFRS5WZWN0b3IzKDIuNCwgMTUuOCwgMTMuMCk7XG5cbiAgICBpZiAoaW5zdGFudCB8fCAhdGhpcy5jb250cm9scykge1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uY29weShjYW1Qb3MpO1xuICAgICAgaWYgKHRoaXMuY29udHJvbHMpIHtcbiAgICAgICAgdGhpcy5jb250cm9scy50YXJnZXQuc2V0KHRhcmdldFgsIDAuMzUsIDAuMzUpO1xuICAgICAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KGNhbVBvcyk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQodGFyZ2V0WCwgMC4zNSwgMC4zNSk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVSZXNpemUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCh3aW5kb3cuaW5uZXJIZWlnaHQsIDEpO1xuICAgIHRoaXMuY2FtZXJhLmFzcGVjdCA9IHcgLyBoO1xuICAgIHRoaXMuY2FtZXJhLnVwZGF0ZVByb2plY3Rpb25NYXRyaXgoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNldFNpemUodywgaCwgZmFsc2UpO1xuICB9XG5cbiAgLyoqXG4gICAqIFJlYnVpbGRzIGFsbCAzRCBnZW1zdG9uZSBwYXducyBmb3IgYSBuZXcgbWF0Y2guXG4gICAqL1xuICBwdWJsaWMgc3luY05ld01hdGNoKHN0YXRlOiBHYW1lU3RhdGUpOiB2b2lkIHtcbiAgICAvLyBDbGVhciBwcmV2aW91cyBwYXduc1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYXducy52YWx1ZXMoKSkge1xuICAgICAgdGhpcy5wYXduR3JvdXAucmVtb3ZlKHB2LnJvb3QpO1xuICAgIH1cbiAgICB0aGlzLnBhd25zLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IHBpZWNlIG9mIHN0YXRlLnBpZWNlcykge1xuICAgICAgY29uc3QgcGxheWVyID0gc3RhdGUucGxheWVyc1twaWVjZS5wbGF5ZXJJbmRleF07XG4gICAgICBjb25zdCBnZW1NYXQgPSBnZW1NYXRlcmlhbChwbGF5ZXIuZ2VtKTtcblxuICAgICAgY29uc3Qgcm9vdCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgICAgcm9vdC51c2VyRGF0YS5waWVjZUlkID0gcGllY2UuaWQ7XG5cbiAgICAgIGNvbnN0IG1ha2VTdWJQYXduID0gKHNjYWxlOiBudW1iZXIpOiBUSFJFRS5Hcm91cCA9PiB7XG4gICAgICAgIGNvbnN0IGNvaW4gPSBidWlsZEdlbUNvaW4ocGxheWVyLmdlbSk7XG4gICAgICAgIGNvaW4uc2NhbGUuc2V0U2NhbGFyKHNjYWxlKTtcbiAgICAgICAgY29pbi50cmF2ZXJzZSgoY2hpbGQpID0+IHtcbiAgICAgICAgICBpZiAoKGNoaWxkIGFzIFRIUkVFLk1lc2gpLmlzTWVzaCkgY2hpbGQudXNlckRhdGEucGllY2VJZCA9IHBpZWNlLmlkO1xuICAgICAgICB9KTtcbiAgICAgICAgcmV0dXJuIGNvaW47XG4gICAgICB9O1xuXG4gICAgICBjb25zdCBwcmltYXJ5TWVzaCA9IG1ha2VTdWJQYXduKDAuNzYpO1xuICAgICAgcm9vdC5hZGQocHJpbWFyeU1lc2gpO1xuXG4gICAgICAvLyBKb2R1IHR3aW4gKGhpZGRlbiB1bmxlc3MgcGllY2UuaXNKb2R1KVxuICAgICAgY29uc3Qgam9kdVR3aW4gPSBtYWtlU3ViUGF3bigwLjY4KTtcbiAgICAgIGpvZHVUd2luLnBvc2l0aW9uLnNldCgwLjI0LCAwLCAwLjA0KTtcbiAgICAgIGpvZHVUd2luLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHJvb3QuYWRkKGpvZHVUd2luKTtcblxuICAgICAgLy8gR29sZGVuIEpvZHUgbGluayBwZWRlc3RhbCByaW5nXG4gICAgICBjb25zdCBqb2R1UmluZ0dlbyA9IG5ldyBUSFJFRS5Ub3J1c0dlb21ldHJ5KDAuMzIsIDAuMDM4LCAxMiwgMjgpO1xuICAgICAgam9kdVJpbmdHZW8ucm90YXRlWChNYXRoLlBJIC8gMik7XG4gICAgICBjb25zdCBqb2R1UmluZ01hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmZDI2MixcbiAgICAgICAgbWV0YWxuZXNzOiAwLjkyLFxuICAgICAgICByb3VnaG5lc3M6IDAuMTgsXG4gICAgICB9KTtcbiAgICAgIGNvbnN0IGpvZHVSaW5nID0gbmV3IFRIUkVFLk1lc2goam9kdVJpbmdHZW8sIGpvZHVSaW5nTWF0KTtcbiAgICAgIGpvZHVSaW5nLnBvc2l0aW9uLnNldCgwLjA1LCAwLjA0LCAwKTtcbiAgICAgIGpvZHVSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHJvb3QuYWRkKGpvZHVSaW5nKTtcblxuICAgICAgLy8gUGF6aGEga2FhaSByaXBlIGdvbGRlbiBjaGFybSBvcmJcbiAgICAgIGNvbnN0IHBhemhhR2VvID0gbmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDAuMDg1LCAxNCwgMTIpO1xuICAgICAgY29uc3QgcGF6aGFNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmM4MzAsXG4gICAgICAgIGVtaXNzaXZlOiAweGZmOTkwMCxcbiAgICAgICAgZW1pc3NpdmVJbnRlbnNpdHk6IDAuODUsXG4gICAgICAgIHJvdWdobmVzczogMC4yLFxuICAgICAgICBtZXRhbG5lc3M6IDAuNCxcbiAgICAgIH0pO1xuICAgICAgY29uc3QgcGF6aGFCYWRnZSA9IG5ldyBUSFJFRS5NZXNoKHBhemhhR2VvLCBwYXpoYU1hdCk7XG4gICAgICBwYXpoYUJhZGdlLnBvc2l0aW9uLnNldCgwLjIyLCAwLjkyLCAwKTtcbiAgICAgIHBhemhhQmFkZ2UudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQocGF6aGFCYWRnZSk7XG5cbiAgICAgIC8vIENsaWNrYWJsZSBoaWdobGlnaHQgcmluZ1xuICAgICAgY29uc3QgcmluZ0dlbyA9IG5ldyBUSFJFRS5SaW5nR2VvbWV0cnkoMC4yOCwgMC4zOSwgMjgpO1xuICAgICAgcmluZ0dlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgICBjb25zdCByaW5nTWF0ID0gbmV3IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6IDB4ZmZlMDc0LFxuICAgICAgICB0cmFuc3BhcmVudDogdHJ1ZSxcbiAgICAgICAgb3BhY2l0eTogMC45MixcbiAgICAgICAgc2lkZTogVEhSRUUuRG91YmxlU2lkZSxcbiAgICAgIH0pO1xuICAgICAgY29uc3Qgc2VsZWN0UmluZyA9IG5ldyBUSFJFRS5NZXNoKHJpbmdHZW8sIHJpbmdNYXQpO1xuICAgICAgc2VsZWN0UmluZy5wb3NpdGlvbi55ID0gMC4wMjU7XG4gICAgICBzZWxlY3RSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHJvb3QuYWRkKHNlbGVjdFJpbmcpO1xuXG4gICAgICB0aGlzLnBhd25Hcm91cC5hZGQocm9vdCk7XG5cbiAgICAgIGNvbnN0IHBvcyA9IG5ldyBUSFJFRS5WZWN0b3IzKDAsIEJPQVJEX1NVUkZBQ0VfWSwgMCk7XG4gICAgICB0aGlzLnBhd25zLnNldChwaWVjZS5pZCwge1xuICAgICAgICBwaWVjZUlkOiBwaWVjZS5pZCxcbiAgICAgICAgcGxheWVySW5kZXg6IHBpZWNlLnBsYXllckluZGV4LFxuICAgICAgICByb290LFxuICAgICAgICBwcmltYXJ5TWVzaCxcbiAgICAgICAgam9kdVR3aW4sXG4gICAgICAgIGpvZHVSaW5nLFxuICAgICAgICBwYXpoYUJhZGdlLFxuICAgICAgICBzZWxlY3RSaW5nLFxuICAgICAgICBnZW1NYXQsXG4gICAgICAgIGN1cnJlbnRQb3M6IHBvcy5jbG9uZSgpLFxuICAgICAgICBzdGFydFBvczogcG9zLmNsb25lKCksXG4gICAgICAgIHRhcmdldFBvczogcG9zLmNsb25lKCksXG4gICAgICAgIGFuaW1UaW1lOiAxLFxuICAgICAgICBhbmltRHVyYXRpb246IDAuMzUsXG4gICAgICAgIGFuaW1BcmNIZWlnaHQ6IDAuNyxcbiAgICAgICAgaXNWYWxpZFRhcmdldDogZmFsc2UsXG4gICAgICAgIHNjYWxlVGFyZ2V0OiAxLFxuICAgICAgICBjb3VudEJhZGdlOiBudWxsLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jQm9hcmRTdGF0ZShzdGF0ZSwgW10sIHRydWUpO1xuICB9XG5cbiAgLyoqXG4gICAqIFN5bmNocm9uaXplcyBhbGwgcGF3biBwb3NpdGlvbnMsIEpvZHUgdmlzdWFscywgUGF6aGEga2FhaSBiYWRnZXMsIGFuZCB2YWxpZCBtb3ZlIHJpbmdzLlxuICAgKi9cbiAgcHVibGljIHN5bmNCb2FyZFN0YXRlKHN0YXRlOiBHYW1lU3RhdGUsIHZhbGlkTW92ZXM6IE1vdmVPcHRpb25bXSwgaW5zdGFudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50U3RhdGUgPSBzdGF0ZTtcbiAgICB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBtIG9mIHZhbGlkTW92ZXMpIHtcbiAgICAgIHRoaXMudmFsaWRNb3Zlc0J5UGllY2Uuc2V0KG0ucGllY2VJZCwgbSk7XG4gICAgfVxuXG4gICAgLy8gR3JvdXAgdmlzaWJsZSBwaWVjZXMgYnkgdmlzdWFsIGNlbGwga2V5IHNvIGNvLWxvY2F0ZWQgcGF3bnMgZmFuIG91dCBuZWF0bHlcbiAgICBjb25zdCBjZWxsR3JvdXBzID0gbmV3IE1hcDxzdHJpbmcsIFBpZWNlW10+KCk7XG4gICAgY29uc3QgdmVlZHVDb3VudHMgPSBuZXcgTWFwPG51bWJlciwgbnVtYmVyPigpO1xuICAgIGNvbnN0IGZpbmlzaENvdW50cyA9IG5ldyBNYXA8bnVtYmVyLCBudW1iZXI+KCk7XG5cbiAgICBmb3IgKGNvbnN0IHB2IG9mIHRoaXMucGF3bnMudmFsdWVzKCkpIGlmIChwdi5jb3VudEJhZGdlKSBwdi5jb3VudEJhZGdlLnZpc2libGUgPSBmYWxzZTtcblxuICAgIGZvciAoY29uc3QgcGMgb2Ygc3RhdGUucGllY2VzKSB7XG4gICAgICBjb25zdCBwdiA9IHRoaXMucGF3bnMuZ2V0KHBjLmlkKTtcbiAgICAgIGlmICghcHYpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAocGMubWVyZ2VkKSB7XG4gICAgICAgIHB2LnJvb3QudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICBwdi5pc1ZhbGlkVGFyZ2V0ID0gZmFsc2U7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcHYucm9vdC52aXNpYmxlID0gdHJ1ZTtcblxuICAgICAgLy8gVXBkYXRlIEpvZHUgYXBwZWFyYW5jZVxuICAgICAgaWYgKHBjLmlzSm9kdSkge1xuICAgICAgICBwdi5wcmltYXJ5TWVzaC5zY2FsZS5zZXRTY2FsYXIoMC42OCk7XG4gICAgICAgIHB2LnByaW1hcnlNZXNoLnBvc2l0aW9uLnNldCgtMC4xNiwgMCwgLTAuMDMpO1xuICAgICAgICBwdi5qb2R1VHdpbi5wb3NpdGlvbi5zZXQoMC4xNiwgMCwgMC4wMyk7XG4gICAgICAgIHB2LmpvZHVUd2luLnZpc2libGUgPSB0cnVlO1xuICAgICAgICBwdi5qb2R1UmluZy52aXNpYmxlID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHB2LnByaW1hcnlNZXNoLnNjYWxlLnNldFNjYWxhcigwLjc2KTtcbiAgICAgICAgcHYucHJpbWFyeU1lc2gucG9zaXRpb24uc2V0KDAsIDAsIDApO1xuICAgICAgICBwdi5qb2R1VHdpbi52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIHB2LmpvZHVSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gUGF6aGEga2FhaSBiYWRnZSAobmVhcmluZyB2aWN0b3J5KVxuICAgICAgcHYucGF6aGFCYWRnZS52aXNpYmxlID0gcGMuc3RlcCA+PSBTVEVQX1BBWkhBX0tBQUkgJiYgcGMuc3RlcCA8IFNURVBfUEFaSFVUSEFMO1xuXG4gICAgICAvLyBWYWxpZCBtb3ZlIHJpbmdcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuZ2V0KHBjLmlkKTtcbiAgICAgIHB2LmlzVmFsaWRUYXJnZXQgPSAhIXRhcmdldDtcbiAgICAgIHB2LnNlbGVjdFJpbmcudmlzaWJsZSA9ICEhdGFyZ2V0ICYmIHRhcmdldC5oaWdobGlnaHQ7XG5cbiAgICAgIGlmIChwYy5zdGVwID09PSBTVEVQX1ZFRURVKSB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSB2ZWVkdUNvdW50cy5nZXQocGMucGxheWVySW5kZXgpID8/IDA7XG4gICAgICAgIHZlZWR1Q291bnRzLnNldChwYy5wbGF5ZXJJbmRleCwgc2xvdCArIDEpO1xuICAgICAgICBjb25zdCBzaWRlID0gc3RhdGUucGxheWVyc1twYy5wbGF5ZXJJbmRleF0uc2lkZTtcbiAgICAgICAgY29uc3Qgd3AgPSBnZXRTdGVwV29ybGRQb3Moc2lkZSwgU1RFUF9WRUVEVSwgc2xvdCk7XG4gICAgICAgIHRoaXMuc2V0UGF3blRhcmdldChwdiwgd3AueCwgQk9BUkRfU1VSRkFDRV9ZLCB3cC56LCBpbnN0YW50LCAxLjMsIDAuNjIpO1xuICAgICAgfSBlbHNlIGlmIChwYy5zdGVwID09PSBTVEVQX1BBWkhVVEhBTCkge1xuICAgICAgICBjb25zdCBzbG90ID0gZmluaXNoQ291bnRzLmdldChwYy5wbGF5ZXJJbmRleCkgPz8gMDtcbiAgICAgICAgZmluaXNoQ291bnRzLnNldChwYy5wbGF5ZXJJbmRleCwgc2xvdCArIChwYy5pc0pvZHUgPyAyIDogMSkpO1xuICAgICAgICBjb25zdCBzaWRlID0gc3RhdGUucGxheWVyc1twYy5wbGF5ZXJJbmRleF0uc2lkZTtcbiAgICAgICAgY29uc3Qgd3AgPSBnZXRTdGVwV29ybGRQb3Moc2lkZSwgU1RFUF9QQVpIVVRIQUwsIHNsb3QpO1xuICAgICAgICB0aGlzLnNldFBhd25UYXJnZXQocHYsIHdwLngsIEJPQVJEX1NVUkZBQ0VfWSwgd3AueiwgaW5zdGFudCwgMS41LCAwLjYyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNpZGUgPSBzdGF0ZS5wbGF5ZXJzW3BjLnBsYXllckluZGV4XS5zaWRlO1xuICAgICAgICAvLyBEb2trdSBpcyB2aXN1YWxseSBwZXItcGxheWVyIGNvcm5lciBldmVuIHRob3VnaCBsb2dpY2FsbHkgc2hhcmVkXG4gICAgICAgIGNvbnN0IHZpc0tleSA9IHBjLnN0ZXAgPT09IFNURVBfRE9LS1UgPyBgRE9LS1VfVklTXyR7c2lkZX1gIDogZ2V0U3F1YXJlS2V5KHNpZGUsIHBjLnN0ZXApO1xuICAgICAgICBjb25zdCBsaXN0ID0gY2VsbEdyb3Vwcy5nZXQodmlzS2V5KSA/PyBbXTtcbiAgICAgICAgbGlzdC5wdXNoKHBjKTtcbiAgICAgICAgY2VsbEdyb3Vwcy5zZXQodmlzS2V5LCBsaXN0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDb2lucyBzaGFyaW5nIGEgc3BvdCBzaHJpbmsgYW5kIHNwcmVhZCBvdXQgaW5zaWRlIGl0LCB0aGUgd2F5IHRoZSAyRCBnYW1lIGxheXMgdGhlbSBvdXRcbiAgICBmb3IgKGNvbnN0IGxpc3Qgb2YgY2VsbEdyb3Vwcy52YWx1ZXMoKSkge1xuICAgICAgY29uc3Qgc2lkZU9mID0gKHBjOiBQaWVjZSkgPT4gc3RhdGUucGxheWVyc1twYy5wbGF5ZXJJbmRleF0uc2lkZTtcbiAgICAgIGxpc3Quc29ydCgoYSwgYikgPT4gc2lkZU9mKGEpIC0gc2lkZU9mKGIpIHx8IE51bWJlcihiLmlzSm9kdSkgLSBOdW1iZXIoYS5pc0pvZHUpKTtcbiAgICAgIGNvbnN0IGZpcnN0ID0gbGlzdFswXTtcbiAgICAgIGlmIChmaXJzdC5zdGVwID49IFNURVBfTUFMQUlfU1RBUlQgJiYgZmlyc3Quc3RlcCA8PSBTVEVQX0RPS0tVKSB7XG4gICAgICAgIC8vIE1hbGFpIGFuZCBEb2trdTogZXh0cmEgY29pbnMgbGluZSB1cCBiZXNpZGUgdGhlIHNwb3QsIGF3YXkgZnJvbSB0aGUgYXJtICgyRCBob21lWFkpXG4gICAgICAgIGNvbnN0IGYgPSBsaXN0Lmxlbmd0aCA9PT0gMSA/IDAuNzggOiAwLjU3O1xuICAgICAgICBsZXQgdW5pdHMgPSAwO1xuICAgICAgICBmb3IgKGNvbnN0IHBjIG9mIGxpc3QpIHtcbiAgICAgICAgICBjb25zdCBwdiA9IHRoaXMucGF3bnMuZ2V0KHBjLmlkKSE7XG4gICAgICAgICAgY29uc3QgdyA9IHBjLmlzSm9kdSA/IDEuNDUgOiAxO1xuICAgICAgICAgIGNvbnN0IHdwID0gbWFsYWlXb3JsZFBvcyhzaWRlT2YocGMpLCBwYy5zdGVwLCB1bml0cyArICh3IC0gMSkgLyAyKTtcbiAgICAgICAgICB1bml0cyArPSB3O1xuICAgICAgICAgIHRoaXMuc2V0UGF3blRhcmdldChwdiwgd3AueCwgQk9BUkRfU1VSRkFDRV9ZLCB3cC56LCBpbnN0YW50LCAwLjcyLCBmKTtcbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGJhc2UgPSBnZXRTdGVwV29ybGRQb3Moc2lkZU9mKGZpcnN0KSwgZmlyc3Quc3RlcCwgMCk7XG4gICAgICBjb25zdCBjb2lucyA9IGxpc3QucmVkdWNlKChuLCBwYykgPT4gbiArIChwYy5pc0pvZHUgPyAyIDogMSksIDApO1xuICAgICAgLy8gVW5pdHMgZHJhd24gb24gdGhlIHNxdWFyZTogZXZlcnkgY29pbiBvciBKb2R1LCBvciAob3ZlciA2IGNvaW5zKSBvbmUgY29pbiBwZXIgcGxheWVyIHdpdGggYSBjb3VudCwgYXMgaW4gMkRcbiAgICAgIHR5cGUgVW5pdCA9IHsgcGNzOiBQaWVjZVtdOyBqb2R1OiBib29sZWFuOyBjb3VudDogbnVtYmVyIH07XG4gICAgICBsZXQgdW5pdHM6IFVuaXRbXTtcbiAgICAgIGlmIChjb2lucyA8PSA2KSB7XG4gICAgICAgIHVuaXRzID0gbGlzdC5tYXAoKHBjKSA9PiAoeyBwY3M6IFtwY10sIGpvZHU6IHBjLmlzSm9kdSwgY291bnQ6IDAgfSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdW5pdHMgPSBsaXN0LmZpbHRlcigocGMpID0+IHBjLmlzSm9kdSkubWFwKChwYykgPT4gKHsgcGNzOiBbcGNdLCBqb2R1OiB0cnVlLCBjb3VudDogMCB9KSk7XG4gICAgICAgIGZvciAoY29uc3Qgc2lkZSBvZiBbMCwgMSwgMiwgM10pIHtcbiAgICAgICAgICBjb25zdCBzaW5nbGVzID0gbGlzdC5maWx0ZXIoKHBjKSA9PiAhcGMuaXNKb2R1ICYmIHNpZGVPZihwYykgPT09IHNpZGUpO1xuICAgICAgICAgIGlmIChzaW5nbGVzLmxlbmd0aCkgdW5pdHMucHVzaCh7IHBjczogc2luZ2xlcywgam9kdTogZmFsc2UsIGNvdW50OiBzaW5nbGVzLmxlbmd0aCB9KTtcbiAgICAgICAgfVxuICAgICAgICB1bml0cy5zb3J0KChhLCBiKSA9PiBzaWRlT2YoYS5wY3NbMF0pIC0gc2lkZU9mKGIucGNzWzBdKSk7XG4gICAgICB9XG4gICAgICBjb25zdCBbcHRzLCBmXSA9IGNyb3dkTGF5b3V0KHVuaXRzLmxlbmd0aCk7XG4gICAgICB1bml0cy5mb3JFYWNoKCh1LCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IGZ1ID0gdW5pdHMubGVuZ3RoID4gMSAmJiB1LmpvZHUgPyBmICogMC44IDogZjtcbiAgICAgICAgY29uc3QgeCA9IGJhc2UueCArIHB0c1tpXVswXSAqIFNRVUFSRV9XT1JMRDtcbiAgICAgICAgY29uc3QgeiA9IGJhc2UueiArIHB0c1tpXVsxXSAqIFNRVUFSRV9XT1JMRDtcbiAgICAgICAgdS5wY3MuZm9yRWFjaCgocGMsIGspID0+IHtcbiAgICAgICAgICBjb25zdCBwdiA9IHRoaXMucGF3bnMuZ2V0KHBjLmlkKSE7XG4gICAgICAgICAgdGhpcy5zZXRQYXduVGFyZ2V0KHB2LCB4LCBCT0FSRF9TVVJGQUNFX1ksIHosIGluc3RhbnQsIDAuNzIsIGZ1KTtcbiAgICAgICAgICBpZiAoayA+IDApIHtcbiAgICAgICAgICAgIC8vIHRoZSByZXN0IG9mIGEgcGxheWVyJ3MgY29pbnMgYXJlIHNob3duIGJ5IHRoZSBudW1iZXIgb24gdGhlIGZpcnN0IG9uZVxuICAgICAgICAgICAgcHYucm9vdC52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgICAgICBwdi5zZWxlY3RSaW5nLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgICBpZiAodS5jb3VudCA+IDApIHtcbiAgICAgICAgICBjb25zdCBoZWFkID0gdGhpcy5wYXducy5nZXQodS5wY3NbMF0uaWQpITtcbiAgICAgICAgICBoZWFkLnNlbGVjdFJpbmcudmlzaWJsZSA9IHUucGNzLnNvbWUoKHBjKSA9PiB7XG4gICAgICAgICAgICBjb25zdCB0ID0gdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5nZXQocGMuaWQpO1xuICAgICAgICAgICAgcmV0dXJuICEhdCAmJiB0LmhpZ2hsaWdodDtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLnNob3dDb3VudEJhZGdlKGhlYWQsIHUuY291bnQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmRlc3RNYXJrZXIudmlzaWJsZSA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBiYWRnZVRleCA9IG5ldyBNYXA8bnVtYmVyLCBUSFJFRS5DYW52YXNUZXh0dXJlPigpO1xuICAvKiogU21hbGwgcmVkIGRpc2Mgd2l0aCB0aGUgbnVtYmVyIG9mIGNvaW5zIGEgcGxheWVyIGhhcyBvbiBhIGNyb3dkZWQgc3F1YXJlIChhcyBpbiAyRCkuICovXG4gIHByaXZhdGUgc2hvd0NvdW50QmFkZ2UocHY6IFBhd25WaXN1YWwsIG46IG51bWJlcik6IHZvaWQge1xuICAgIGxldCB0ZXggPSB0aGlzLmJhZGdlVGV4LmdldChuKTtcbiAgICBpZiAoIXRleCkge1xuICAgICAgY29uc3QgY3YgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICAgIGN2LndpZHRoID0gY3YuaGVpZ2h0ID0gNjQ7XG4gICAgICBjb25zdCB4ID0gY3YuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICAgIGlmICh4KSB7XG4gICAgICAgIHguYmVnaW5QYXRoKCk7XG4gICAgICAgIHguYXJjKDMyLCAzMiwgMjgsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgeC5maWxsU3R5bGUgPSAnIzdhMTQwYSc7XG4gICAgICAgIHguZmlsbCgpO1xuICAgICAgICB4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICAgIHguc3Ryb2tlU3R5bGUgPSAnI2ZmZDc3OCc7XG4gICAgICAgIHguc3Ryb2tlKCk7XG4gICAgICAgIHguZmlsbFN0eWxlID0gJyNmZmYnO1xuICAgICAgICB4LmZvbnQgPSAnYm9sZCAzNnB4IHNhbnMtc2VyaWYnO1xuICAgICAgICB4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgICB4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICB4LmZpbGxUZXh0KFN0cmluZyhuKSwgMzIsIDM0KTtcbiAgICAgIH1cbiAgICAgIHRleCA9IG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKGN2KTtcbiAgICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgICB0aGlzLmJhZGdlVGV4LnNldChuLCB0ZXgpO1xuICAgIH1cbiAgICBpZiAoIXB2LmNvdW50QmFkZ2UpIHtcbiAgICAgIGNvbnN0IHNwID0gbmV3IFRIUkVFLlNwcml0ZShuZXcgVEhSRUUuU3ByaXRlTWF0ZXJpYWwoeyBtYXA6IHRleCwgZGVwdGhUZXN0OiBmYWxzZSwgdHJhbnNwYXJlbnQ6IHRydWUgfSkpO1xuICAgICAgc3AucmF5Y2FzdCA9ICgpID0+IHt9O1xuICAgICAgc3AucmVuZGVyT3JkZXIgPSA1O1xuICAgICAgc3Auc2NhbGUuc2V0U2NhbGFyKDAuNCk7XG4gICAgICBzcC5wb3NpdGlvbi5zZXQoMC4zLCAwLjMyLCAwLjMpO1xuICAgICAgcHYucm9vdC5hZGQoc3ApO1xuICAgICAgcHYuY291bnRCYWRnZSA9IHNwO1xuICAgIH1cbiAgICAocHYuY291bnRCYWRnZS5tYXRlcmlhbCBhcyBUSFJFRS5TcHJpdGVNYXRlcmlhbCkubWFwID0gdGV4O1xuICAgIHB2LmNvdW50QmFkZ2UudmlzaWJsZSA9IHRydWU7XG4gIH1cblxuICBwcml2YXRlIHNldFBhd25UYXJnZXQoXG4gICAgcHY6IFBhd25WaXN1YWwsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB6OiBudW1iZXIsXG4gICAgaW5zdGFudDogYm9vbGVhbixcbiAgICBhcmNIZWlnaHQ6IG51bWJlcixcbiAgICBzY2FsZSA9IDFcbiAgKTogdm9pZCB7XG4gICAgcHYuc2NhbGVUYXJnZXQgPSBzY2FsZTtcbiAgICBpZiAoaW5zdGFudCkgcHYucm9vdC5zY2FsZS5zZXRTY2FsYXIoc2NhbGUpO1xuICAgIGNvbnN0IG5leHQgPSBuZXcgVEhSRUUuVmVjdG9yMyh4LCB5LCB6KTtcbiAgICBpZiAoaW5zdGFudCkge1xuICAgICAgcHYuY3VycmVudFBvcy5jb3B5KG5leHQpO1xuICAgICAgcHYuc3RhcnRQb3MuY29weShuZXh0KTtcbiAgICAgIHB2LnRhcmdldFBvcy5jb3B5KG5leHQpO1xuICAgICAgcHYuYW5pbVRpbWUgPSAxO1xuICAgICAgcHYucm9vdC5wb3NpdGlvbi5jb3B5KG5leHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAocHYudGFyZ2V0UG9zLmRpc3RhbmNlVG9TcXVhcmVkKG5leHQpID4gMC4wMDIpIHtcbiAgICAgIHB2LnN0YXJ0UG9zLmNvcHkocHYuY3VycmVudFBvcyk7XG4gICAgICBwdi50YXJnZXRQb3MuY29weShuZXh0KTtcbiAgICAgIHB2LmFuaW1UaW1lID0gMDtcbiAgICAgIHB2LmFuaW1EdXJhdGlvbiA9IDAuMzQ7XG4gICAgICBwdi5hbmltQXJjSGVpZ2h0ID0gYXJjSGVpZ2h0O1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBQbGF5cyBhIHBoeXNpY2FsIDNEIGJyYXNzIGRoYXlha2F0dGFpIHR1bWJsZSBhbmltYXRpb24gbGFuZGluZyBvbiBleGFjdCBwaXAgZmFjZXMhXG4gICAqL1xuICBwdWJsaWMgYW5pbWF0ZURpY2VSb2xsKHJlc3VsdDogRGljZVJvbGxSZXN1bHQsIG9uQ29tcGxldGU6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5udWRnZU9mZnNldCAmJiB0aGlzLmRpZU1lc2hBICYmIHRoaXMuZGllTWVzaEIpIHtcbiAgICAgIHRoaXMuZGllTWVzaEEucG9zaXRpb24ueSAtPSB0aGlzLm51ZGdlT2Zmc2V0O1xuICAgICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi55IC09IHRoaXMubnVkZ2VPZmZzZXQ7XG4gICAgICB0aGlzLm51ZGdlT2Zmc2V0ID0gMDtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmRpZU1lc2hBIHx8ICF0aGlzLmRpZU1lc2hCKSB7XG4gICAgICBvbkNvbXBsZXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZmFjZVRvUm90WCA9IChwaXBzOiAwIHwgMSB8IDIgfCAzKTogbnVtYmVyID0+IHtcbiAgICAgIHN3aXRjaCAocGlwcykge1xuICAgICAgICBjYXNlIDA6IHJldHVybiAwO1xuICAgICAgICBjYXNlIDE6IHJldHVybiBNYXRoLlBJIC8gMjtcbiAgICAgICAgY2FzZSAyOiByZXR1cm4gTWF0aC5QSTtcbiAgICAgICAgY2FzZSAzOiByZXR1cm4gLU1hdGguUEkgLyAyO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBjb25zdCBzcGlucyA9IE1hdGguUEkgKiA2O1xuICAgIHRoaXMuZGljZUFuaW0gPSB7XG4gICAgICBhY3RpdmU6IHRydWUsXG4gICAgICBlbGFwc2VkOiAwLFxuICAgICAgZHVyYXRpb246IDAuNzIsXG4gICAgICByZXN1bHQsXG4gICAgICBzdGFydFBvc0E6IG5ldyBUSFJFRS5WZWN0b3IzKFRSQVlfQ0VOVEVSLnggLSAwLjMsIFRSQVlfQ0VOVEVSLnkgKyAyLjUsIFRSQVlfQ0VOVEVSLnogLSAwLjc1KSxcbiAgICAgIGVuZFBvc0E6IG5ldyBUSFJFRS5WZWN0b3IzKFRSQVlfQ0VOVEVSLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjIyLCBUUkFZX0NFTlRFUi55ICsgMC4yNywgVFJBWV9DRU5URVIueiAtIDAuNTIpLFxuICAgICAgc3RhcnRQb3NCOiBuZXcgVEhSRUUuVmVjdG9yMyhUUkFZX0NFTlRFUi54ICsgMC4zLCBUUkFZX0NFTlRFUi55ICsgMi43LCBUUkFZX0NFTlRFUi56ICsgMC43NSksXG4gICAgICBlbmRQb3NCOiBuZXcgVEhSRUUuVmVjdG9yMyhUUkFZX0NFTlRFUi54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yMiwgVFJBWV9DRU5URVIueSArIDAuMjcsIFRSQVlfQ0VOVEVSLnogKyAwLjUyKSxcbiAgICAgIHRhcmdldFJvdFhBOiBzcGlucyArIGZhY2VUb1JvdFgocmVzdWx0LmRpZUEpLFxuICAgICAgdGFyZ2V0Um90WEI6IHNwaW5zICsgZmFjZVRvUm90WChyZXN1bHQuZGllQiksXG4gICAgICB0YXJnZXRSb3RZQTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40NSxcbiAgICAgIHRhcmdldFJvdFlCOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1LFxuICAgICAgb25Db21wbGV0ZSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGlzRGljZUFuaW1hdGluZygpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5kaWNlQW5pbS5hY3RpdmU7XG4gIH1cblxuICAvKiogVHJ1ZSB3aGlsZSBhbnkgcGF3biBpcyBzdGlsbCBzbGlkaW5nIHRvIGl0cyBuZXcgc3F1YXJlLiAqL1xuICBwdWJsaWMgaXNQYXduQW5pbWF0aW5nKCk6IGJvb2xlYW4ge1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYXducy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHB2LnJvb3QudmlzaWJsZSAmJiBwdi5hbmltVGltZSA8IDEpIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICAvKipcbiAgICogU3Bhd25zIGEgZ29sZGVuL3J1YnkgY2VsZWJyYXRpb24gcGFydGljbGUgYnVyc3QgYXQgYSBib2FyZCBzcXVhcmUhXG4gICAqL1xuICBwdWJsaWMgc3Bhd25CdXJzdEF0KHNpZGU6IDAgfCAxIHwgMiB8IDMsIHN0ZXA6IG51bWJlciwgY29sb3JIZXg6IG51bWJlciwgY291bnQgPSAxOCk6IHZvaWQge1xuICAgIGNvbnN0IHdwID0gZ2V0U3RlcFdvcmxkUG9zKHNpZGUsIHN0ZXAsIDApO1xuICAgIGNvbnN0IGdlbyA9IG5ldyBUSFJFRS5PY3RhaGVkcm9uR2VvbWV0cnkoMC4wOSwgMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBtYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoeyBjb2xvcjogY29sb3JIZXgsIHRyYW5zcGFyZW50OiB0cnVlLCBvcGFjaXR5OiAxIH0pO1xuICAgICAgY29uc3QgbWVzaCA9IG5ldyBUSFJFRS5NZXNoKGdlbywgbWF0KTtcbiAgICAgIG1lc2gucG9zaXRpb24uc2V0KHdwLngsIEJPQVJEX1NVUkZBQ0VfWSArIDAuNDUsIHdwLnopO1xuICAgICAgY29uc3QgYW5nID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gMS40ICsgTWF0aC5yYW5kb20oKSAqIDIuNDtcbiAgICAgIGNvbnN0IHZlbCA9IG5ldyBUSFJFRS5WZWN0b3IzKE1hdGguY29zKGFuZykgKiBzcGQsIDIuNSArIE1hdGgucmFuZG9tKCkgKiAyLjQsIE1hdGguc2luKGFuZykgKiBzcGQpO1xuICAgICAgdGhpcy5wYXJ0aWNsZUdyb3VwLmFkZChtZXNoKTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goeyBtZXNoLCB2ZWwsIGxpZmU6IDAsIG1heExpZmU6IDAuNzUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFBvaW50ZXJOREMoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByZWN0ID0gdGhpcy5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgdGhpcy5wb2ludGVyLnggPSAoKGNsaWVudFggLSByZWN0LmxlZnQpIC8gcmVjdC53aWR0aCkgKiAyIC0gMTtcbiAgICB0aGlzLnBvaW50ZXIueSA9IC0oKGNsaWVudFkgLSByZWN0LnRvcCkgLyByZWN0LmhlaWdodCkgKiAyICsgMTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSG92ZXIoY2xpZW50WDogbnVtYmVyLCBjbGllbnRZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFN0YXRlIHx8IHRoaXMuY3VycmVudFN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmhvdmVyZWRQaWVjZUlkID0gbnVsbDtcbiAgICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gZmFsc2U7XG4gICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZ3JhYic7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5nZXRQb2ludGVyTkRDKGNsaWVudFgsIGNsaWVudFkpO1xuICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEodGhpcy5wb2ludGVyLCB0aGlzLmNhbWVyYSk7XG5cbiAgICBjb25zdCBoaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0cyh0aGlzLnBhd25Hcm91cC5jaGlsZHJlbiwgdHJ1ZSk7XG4gICAgbGV0IGZvdW5kSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICAgIGZvciAoY29uc3QgaCBvZiBoaXRzKSB7XG4gICAgICBjb25zdCBwaWQgPSBoLm9iamVjdC51c2VyRGF0YT8ucGllY2VJZCBhcyBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAocGlkICYmIHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuaGFzKHBpZCkpIHtcbiAgICAgICAgZm91bmRJZCA9IHBpZDtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5ob3ZlcmVkUGllY2VJZCA9IGZvdW5kSWQ7XG5cbiAgICBjb25zdCBtb3ZlID0gZm91bmRJZCA/IHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuZ2V0KGZvdW5kSWQpISA6IG51bGw7XG4gICAgaWYgKGZvdW5kSWQpIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdwb2ludGVyJztcbiAgICBpZiAobW92ZSAmJiBtb3ZlLmhpZ2hsaWdodCAmJiBtb3ZlLnRvU3RlcCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgcGxheWVyID0gdGhpcy5jdXJyZW50U3RhdGUucGxheWVyc1t0aGlzLmN1cnJlbnRTdGF0ZS5jdXJyZW50UGxheWVySW5kZXhdO1xuICAgICAgY29uc3Qgd3AgPSBnZXRTdGVwV29ybGRQb3MocGxheWVyLnNpZGUsIG1vdmUudG9TdGVwLCAwKTtcbiAgICAgIHRoaXMuZGVzdE1hcmtlci5wb3NpdGlvbi5zZXQod3AueCwgQk9BUkRfU1VSRkFDRV9ZICsgMC4wMywgd3Aueik7XG4gICAgICBpZiAobW92ZS53aWxsQ3V0KSB7XG4gICAgICAgIHRoaXMuZGVzdE1hcmtlck1hdC5jb2xvci5zZXRIZXgoMHhmZjRjNGMpO1xuICAgICAgfSBlbHNlIGlmIChtb3ZlLmlzRmluaXNoKSB7XG4gICAgICAgIHRoaXMuZGVzdE1hcmtlck1hdC5jb2xvci5zZXRIZXgoMHhmZmQ2NWMpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kZXN0TWFya2VyTWF0LmNvbG9yLnNldEhleCgweDUyZTA3YSk7XG4gICAgICB9XG4gICAgICB0aGlzLmRlc3RNYXJrZXIudmlzaWJsZSA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gZmFsc2U7XG4gICAgICBpZiAoZm91bmRJZCkgcmV0dXJuO1xuICAgICAgLy8gQ2hlY2sgZGljZSB0cmF5IGhvdmVyXG4gICAgICBpZiAodGhpcy50cmF5SGl0Ym94ICYmIHRoaXMuY3VycmVudFN0YXRlLnBoYXNlID09PSAncm9sbGluZycpIHtcbiAgICAgICAgY29uc3QgdHJheUhpdHMgPSB0aGlzLnJheWNhc3Rlci5pbnRlcnNlY3RPYmplY3QodGhpcy50cmF5SGl0Ym94LCBmYWxzZSk7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9IHRyYXlIaXRzLmxlbmd0aCA+IDAgPyAncG9pbnRlcicgOiAnZ3JhYic7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZ3JhYic7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDbGljayhjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50U3RhdGUgfHwgdGhpcy5jdXJyZW50U3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHRoaXMuZ2V0UG9pbnRlck5EQyhjbGllbnRYLCBjbGllbnRZKTtcbiAgICB0aGlzLnJheWNhc3Rlci5zZXRGcm9tQ2FtZXJhKHRoaXMucG9pbnRlciwgdGhpcy5jYW1lcmEpO1xuXG4gICAgLy8gMS4gQ2hlY2sgdmFsaWQgcGF3bnNcbiAgICBjb25zdCBwYXduSGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdHModGhpcy5wYXduR3JvdXAuY2hpbGRyZW4sIHRydWUpO1xuICAgIGxldCBvdGhlclBpZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBoIG9mIHBhd25IaXRzKSB7XG4gICAgICBjb25zdCBwaWQgPSBoLm9iamVjdC51c2VyRGF0YT8ucGllY2VJZCBhcyBzdHJpbmcgfCB1bmRlZmluZWQ7XG4gICAgICBpZiAocGlkICYmIHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuaGFzKHBpZCkpIHtcbiAgICAgICAgdGhpcy5vblBpZWNlQ2xpY2tlZD8uKHBpZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChwaWQgJiYgIW90aGVyUGlkKSBvdGhlclBpZCA9IHBpZDtcbiAgICB9XG4gICAgaWYgKG90aGVyUGlkICYmIHRoaXMub25PdGhlclBpZWNlQ2xpY2tlZCkge1xuICAgICAgdGhpcy5vbk90aGVyUGllY2VDbGlja2VkKG90aGVyUGlkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyAyLiBDaGVjayAzRCBkaWNlIHRyYXkgY2xpY2sgd2hlbiBpbiByb2xsaW5nIHBoYXNlXG4gICAgaWYgKHRoaXMudHJheUhpdGJveCAmJiB0aGlzLmN1cnJlbnRTdGF0ZS5waGFzZSA9PT0gJ3JvbGxpbmcnKSB7XG4gICAgICBjb25zdCB0cmF5SGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdCh0aGlzLnRyYXlIaXRib3gsIGZhbHNlKTtcbiAgICAgIGlmICh0cmF5SGl0cy5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMub25EaWNlVHJheUNsaWNrZWQ/LigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gVGFwIG9uIGFuIGVtcHR5IHNwb3Q6IGxldHMgdGhlIGdhbWUgY2xlYXIgYSBzZWxlY3Rpb24gKGFzIGluIHRoZSAyRCBnYW1lKVxuICAgIHRoaXMub25FbXB0eUNsaWNrZWQ/LigpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aW1lQWNjdW0gKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgc2NlbmljIGNhbWVyYSBkcmlmdCBvbiB0aXRsZSBzY3JlZW5cbiAgICBpZiAodGhpcy5pc1RpdGxlT3JiaXQpIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gdGhpcy50aW1lQWNjdW0gKiAwLjE0O1xuICAgICAgY29uc3QgcmFkaXVzID0gMTguMDtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldChNYXRoLnNpbihhbmdsZSkgKiByYWRpdXMsIDEzLjgsIE1hdGguY29zKGFuZ2xlKSAqIHJhZGl1cyk7XG4gICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQoMC40LCAwLjM1LCAwKTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuXG4gICAgLy8gVXBkYXRlIHBhd24gaG9wIGFuaW1hdGlvbnMgJiB2YWxpZCBoaWdobGlnaHQgcHVsc2VzXG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy50aW1lQWNjdW0gKiA2LjApICogMC4xO1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYXducy52YWx1ZXMoKSkge1xuICAgICAgaWYgKHB2LmFuaW1UaW1lIDwgMSkge1xuICAgICAgICBwdi5hbmltVGltZSA9IE1hdGgubWluKDEsIHB2LmFuaW1UaW1lICsgZHQgLyBwdi5hbmltRHVyYXRpb24pO1xuICAgICAgICBjb25zdCB0ID0gcHYuYW5pbVRpbWU7XG4gICAgICAgIGNvbnN0IGVhc2UgPSB0IDwgMC41ID8gMiAqIHQgKiB0IDogMSAtIE1hdGgucG93KC0yICogdCArIDIsIDIpIC8gMjtcbiAgICAgICAgcHYuY3VycmVudFBvcy5sZXJwVmVjdG9ycyhwdi5zdGFydFBvcywgcHYudGFyZ2V0UG9zLCBlYXNlKTtcbiAgICAgICAgY29uc3QgYXJjID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogcHYuYW5pbUFyY0hlaWdodDtcbiAgICAgICAgcHYucm9vdC5wb3NpdGlvbi5zZXQocHYuY3VycmVudFBvcy54LCBwdi5jdXJyZW50UG9zLnkgKyBhcmMsIHB2LmN1cnJlbnRQb3Mueik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBob3ZlckxpZnQgPSBwdi5waWVjZUlkID09PSB0aGlzLmhvdmVyZWRQaWVjZUlkID8gMC4xNCA6IDA7XG4gICAgICAgIHB2LnJvb3QucG9zaXRpb24uc2V0KHB2LmN1cnJlbnRQb3MueCwgcHYuY3VycmVudFBvcy55ICsgaG92ZXJMaWZ0LCBwdi5jdXJyZW50UG9zLnopO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBzYyA9IHB2LnJvb3Quc2NhbGUueDtcbiAgICAgIGlmIChNYXRoLmFicyhzYyAtIHB2LnNjYWxlVGFyZ2V0KSA+IDAuMDAxKSB7XG4gICAgICAgIHB2LnJvb3Quc2NhbGUuc2V0U2NhbGFyKHNjICsgKHB2LnNjYWxlVGFyZ2V0IC0gc2MpICogTWF0aC5taW4oMSwgZHQgKiAxMCkpO1xuICAgICAgfVxuICAgICAgaWYgKHB2LnNlbGVjdFJpbmcudmlzaWJsZSkge1xuICAgICAgICBwdi5zZWxlY3RSaW5nLnNjYWxlLnNldFNjYWxhcihwdWxzZSk7XG4gICAgICB9XG4gICAgICBpZiAocHYucGF6aGFCYWRnZS52aXNpYmxlKSB7XG4gICAgICAgIHB2LnBhemhhQmFkZ2UucG9zaXRpb24ueSA9IDAuOTAgKyBNYXRoLnNpbih0aGlzLnRpbWVBY2N1bSAqIDQuMCkgKiAwLjA2O1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLmRlc3RNYXJrZXIudmlzaWJsZSkge1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnNjYWxlLnNldFNjYWxhcigxICsgTWF0aC5zaW4odGhpcy50aW1lQWNjdW0gKiA3LjUpICogMC4xMik7XG4gICAgfVxuXG4gICAgLy8gRmFkZSB0aGUgZGljZSB0cmF5IG1hdHNcbiAgICBmb3IgKGNvbnN0IGwgb2YgdGhpcy5tYXRMYXllcnMpIHtcbiAgICAgIGNvbnN0IG8gPSBsLm1hdC5vcGFjaXR5O1xuICAgICAgaWYgKG8gIT09IGwudGFyZ2V0KSB7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBkdCAvIDAuNDU7XG4gICAgICAgIGwubWF0Lm9wYWNpdHkgPSBsLnRhcmdldCA+IG8gPyBNYXRoLm1pbihsLnRhcmdldCwgbyArIHN0ZXApIDogTWF0aC5tYXgobC50YXJnZXQsIG8gLSBzdGVwKTtcbiAgICAgICAgbC5tZXNoLnZpc2libGUgPSBsLm1hdC5vcGFjaXR5ID4gMC4wMDE7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIGhvcCBvZiB0aGUgZGljZSBldmVyeSBmZXcgc2Vjb25kcyB3aGlsZSBhIGh1bWFuIHBsYXllciBjYW4gcm9sbCAoMkQgXCJkaWNlIG51ZGdlXCIpXG4gICAgaWYgKHRoaXMuZGllTWVzaEEgJiYgdGhpcy5kaWVNZXNoQiAmJiAhdGhpcy5kaWNlQW5pbS5hY3RpdmUpIHtcbiAgICAgIGxldCBvZmYgPSAwO1xuICAgICAgaWYgKHRoaXMubnVkZ2VPbikge1xuICAgICAgICBjb25zdCBwaCA9ICh0aGlzLnRpbWVBY2N1bSAlIDMpIC8gMztcbiAgICAgICAgaWYgKHBoID4gMC43OCAmJiBwaCA8IDAuOSkgb2ZmID0gTWF0aC5zaW4oKChwaCAtIDAuNzgpIC8gMC4xMikgKiBNYXRoLlBJKSAqIDAuMTY7XG4gICAgICAgIGVsc2UgaWYgKHBoID49IDAuOSAmJiBwaCA8IDAuOTcpIG9mZiA9IE1hdGguc2luKCgocGggLSAwLjkpIC8gMC4wNykgKiBNYXRoLlBJKSAqIDAuMDY7XG4gICAgICB9XG4gICAgICBjb25zdCBkID0gb2ZmIC0gdGhpcy5udWRnZU9mZnNldDtcbiAgICAgIGlmIChkICE9PSAwKSB7XG4gICAgICAgIHRoaXMuZGllTWVzaEEucG9zaXRpb24ueSArPSBkO1xuICAgICAgICB0aGlzLmRpZU1lc2hCLnBvc2l0aW9uLnkgKz0gZDtcbiAgICAgICAgdGhpcy5udWRnZU9mZnNldCA9IG9mZjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgM0QgYnJhc3MgZGljZSByb2xsIGFuaW1hdGlvblxuICAgIGlmICh0aGlzLmRpY2VBbmltLmFjdGl2ZSAmJiB0aGlzLmRpZU1lc2hBICYmIHRoaXMuZGllTWVzaEIpIHtcbiAgICAgIHRoaXMuZGljZUFuaW0uZWxhcHNlZCArPSBkdDtcbiAgICAgIGNvbnN0IHUgPSBNYXRoLm1pbigxLCB0aGlzLmRpY2VBbmltLmVsYXBzZWQgLyB0aGlzLmRpY2VBbmltLmR1cmF0aW9uKTtcbiAgICAgIGNvbnN0IGVhc2VPdXQgPSAxIC0gTWF0aC5wb3coMSAtIHUsIDMpO1xuICAgICAgY29uc3QgYm91bmNlID0gTWF0aC5hYnMoTWF0aC5zaW4odSAqIE1hdGguUEkgKiAyLjUpKSAqICgxIC0gdSkgKiAxLjE1O1xuXG4gICAgICB0aGlzLmRpZU1lc2hBLnBvc2l0aW9uLmxlcnBWZWN0b3JzKHRoaXMuZGljZUFuaW0uc3RhcnRQb3NBLCB0aGlzLmRpY2VBbmltLmVuZFBvc0EsIGVhc2VPdXQpO1xuICAgICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi55ICs9IGJvdW5jZTtcbiAgICAgIHRoaXMuZGllTWVzaEEucm90YXRpb24uc2V0KFxuICAgICAgICB0aGlzLmRpY2VBbmltLnRhcmdldFJvdFhBICogZWFzZU91dCxcbiAgICAgICAgdGhpcy5kaWNlQW5pbS50YXJnZXRSb3RZQSAqIGVhc2VPdXQgKyAoMSAtIGVhc2VPdXQpICogNC4yLFxuICAgICAgICAoMSAtIGVhc2VPdXQpICogMi40XG4gICAgICApO1xuXG4gICAgICB0aGlzLmRpZU1lc2hCLnBvc2l0aW9uLmxlcnBWZWN0b3JzKHRoaXMuZGljZUFuaW0uc3RhcnRQb3NCLCB0aGlzLmRpY2VBbmltLmVuZFBvc0IsIGVhc2VPdXQpO1xuICAgICAgdGhpcy5kaWVNZXNoQi5wb3NpdGlvbi55ICs9IGJvdW5jZSAqIDEuMTtcbiAgICAgIHRoaXMuZGllTWVzaEIucm90YXRpb24uc2V0KFxuICAgICAgICB0aGlzLmRpY2VBbmltLnRhcmdldFJvdFhCICogZWFzZU91dCxcbiAgICAgICAgdGhpcy5kaWNlQW5pbS50YXJnZXRSb3RZQiAqIGVhc2VPdXQgLSAoMSAtIGVhc2VPdXQpICogMy44LFxuICAgICAgICAtKDEgLSBlYXNlT3V0KSAqIDIuMVxuICAgICAgKTtcblxuICAgICAgaWYgKHUgPj0gMSkge1xuICAgICAgICB0aGlzLmRpY2VBbmltLmFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICBjb25zdCBjYiA9IHRoaXMuZGljZUFuaW0ub25Db21wbGV0ZTtcbiAgICAgICAgdGhpcy5kaWNlQW5pbS5vbkNvbXBsZXRlID0gbnVsbDtcbiAgICAgICAgY2I/LigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBidXJzdCBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMucGFydGljbGVHcm91cC5yZW1vdmUocC5tZXNoKTtcbiAgICAgICAgKHAubWVzaC5tYXRlcmlhbCBhcyBUSFJFRS5NYXRlcmlhbCkuZGlzcG9zZSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52ZWwueSAtPSA3LjggKiBkdDtcbiAgICAgIHAubWVzaC5wb3NpdGlvbi5hZGRTY2FsZWRWZWN0b3IocC52ZWwsIGR0KTtcbiAgICAgIHAubWVzaC5yb3RhdGlvbi54ICs9IDUgKiBkdDtcbiAgICAgIHAubWVzaC5yb3RhdGlvbi55ICs9IDQgKiBkdDtcbiAgICAgIChwLm1lc2gubWF0ZXJpYWwgYXMgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwpLm9wYWNpdHkgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgIH1cbiAgfVxuXG4gIC8qKiBEaWNlIGhvcCBnZW50bHkgd2hpbGUgYSBodW1hbiBwbGF5ZXIgY2FuIHJvbGwgKDJEIHRyYXkgZ2xvdyAvIGRpY2UgbnVkZ2UpLiAqL1xuICBwdWJsaWMgc2V0Um9sbE51ZGdlKG9uOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5udWRnZU9uID0gb247XG4gIH1cblxuICBwcml2YXRlIGxvYWRJbWFnZShzcmM6IHN0cmluZyk6IFByb21pc2U8SFRNTEltYWdlRWxlbWVudD4ge1xuICAgIGxldCBwciA9IHRoaXMuaW1nQ2FjaGUuZ2V0KHNyYyk7XG4gICAgaWYgKCFwcikge1xuICAgICAgcHIgPSBuZXcgUHJvbWlzZSgocmVzLCByZWopID0+IHtcbiAgICAgICAgY29uc3QgaW0gPSBuZXcgSW1hZ2UoKTtcbiAgICAgICAgaW0ub25sb2FkID0gKCkgPT4gcmVzKGltKTtcbiAgICAgICAgaW0ub25lcnJvciA9ICgpID0+IHJlaihuZXcgRXJyb3IoJ2ltYWdlICcgKyBzcmMpKTtcbiAgICAgICAgaW0uc3JjID0gc3JjO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmltZ0NhY2hlLnNldChzcmMsIHByKTtcbiAgICB9XG4gICAgcmV0dXJuIHByO1xuICB9XG5cbiAgLyoqXG4gICAqIEJvYXJkIGxvb2ssIGFzIGluIHRoZSAyRCBnYW1lOiB0aGUgY2hvc2VuIGJvYXJkIHBpY3R1cmUgd2l0aCBhIG5hbWUgcmliYm9uIGluIGVhY2hcbiAgICogcGxheWVyJ3MgY29sb3VyIGF0IHRoZSBlbmQgb2YgdGhlaXIgYXJtLCBmYWNpbmcgdGhlbSAoc2VhdCAwIGJvdHRvbSwgdGhlbiBjbG9ja3dpc2UpLlxuICAgKi9cbiAgcHVibGljIHNldEJvYXJkTG9vayhib2FyZFNyYzogc3RyaW5nLCByaWJib25zOiBBcnJheTx7IHNlYXQ6IG51bWJlcjsgaGV4OiBzdHJpbmc7IGNvaW5TcmM6IHN0cmluZzsgdGV4dDogc3RyaW5nIH0+KTogdm9pZCB7XG4gICAgY29uc3Qga2V5ID0gYm9hcmRTcmMgKyAnfCcgKyByaWJib25zLm1hcCgocikgPT4gYCR7ci5zZWF0fSR7ci5oZXh9JHtyLnRleHR9YCkuam9pbignLCcpO1xuICAgIGlmIChrZXkgPT09IHRoaXMuYm9hcmRMb29rS2V5KSByZXR1cm47XG4gICAgdGhpcy5ib2FyZExvb2tLZXkgPSBrZXk7XG4gICAgUHJvbWlzZS5hbGwoW3RoaXMubG9hZEltYWdlKGJvYXJkU3JjKSwgLi4ucmliYm9ucy5tYXAoKHIpID0+IHRoaXMubG9hZEltYWdlKHIuY29pblNyYykuY2F0Y2goKCkgPT4gbnVsbCkpXSlcbiAgICAgIC50aGVuKChbYm9hcmQsIC4uLmNvaW5zXSkgPT4ge1xuICAgICAgICBpZiAoa2V5ICE9PSB0aGlzLmJvYXJkTG9va0tleSB8fCAhdGhpcy5ib2FyZE1hdCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBCVyA9IDEyNTQ7XG4gICAgICAgIGNvbnN0IFMgPSAyMDQ4O1xuICAgICAgICBjb25zdCBjdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgICAgICBjdi53aWR0aCA9IGN2LmhlaWdodCA9IFM7XG4gICAgICAgIGNvbnN0IHggPSBjdi5nZXRDb250ZXh0KCcyZCcpO1xuICAgICAgICBpZiAoIXgpIHJldHVybjtcbiAgICAgICAgeC5kcmF3SW1hZ2UoYm9hcmQgYXMgSFRNTEltYWdlRWxlbWVudCwgMCwgMCwgUywgUyk7XG4gICAgICAgIHguc2NhbGUoUyAvIEJXLCBTIC8gQlcpO1xuICAgICAgICBjb25zdCBSSUI6IFJlY29yZDxudW1iZXIsIFtudW1iZXIsIG51bWJlciwgbnVtYmVyXT4gPSB7XG4gICAgICAgICAgMDogWzYyNywgMTIyNywgMF0sXG4gICAgICAgICAgMTogWzI2LCA2MjcsIC1NYXRoLlBJIC8gMl0sXG4gICAgICAgICAgMjogWzYyNywgMjYsIE1hdGguUEldLFxuICAgICAgICAgIDM6IFsxMjI4LCA2MjcsIE1hdGguUEkgLyAyXSxcbiAgICAgICAgfTtcbiAgICAgICAgeC50ZXh0QWxpZ24gPSAnbGVmdCc7XG4gICAgICAgIHJpYmJvbnMuZm9yRWFjaCgociwgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IFtjeCwgY3ksIGFuZ10gPSBSSUJbci5zZWF0XTtcbiAgICAgICAgICBsZXQgZnMgPSAyODtcbiAgICAgICAgICBjb25zdCBmb250ID0gKCkgPT4gYGJvbGQgJHtmc31weCBcIlNlZ29lIFVJXCIsUm9ib3RvLHNhbnMtc2VyaWZgO1xuICAgICAgICAgIHguZm9udCA9IGZvbnQoKTtcbiAgICAgICAgICB3aGlsZSAoeC5tZWFzdXJlVGV4dChyLnRleHQpLndpZHRoID4gNDQwICYmIGZzID4gMTYpIHtcbiAgICAgICAgICAgIGZzLS07XG4gICAgICAgICAgICB4LmZvbnQgPSBmb250KCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGNvbnN0IHcgPSB4Lm1lYXN1cmVUZXh0KHIudGV4dCkud2lkdGggKyA4NDtcbiAgICAgICAgICBjb25zdCBoID0gNDY7XG4gICAgICAgICAgeC5zYXZlKCk7XG4gICAgICAgICAgeC50cmFuc2xhdGUoY3gsIGN5KTtcbiAgICAgICAgICB4LnJvdGF0ZShhbmcpO1xuICAgICAgICAgIHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgaWYgKHgucm91bmRSZWN0KSB4LnJvdW5kUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMjEpO1xuICAgICAgICAgIGVsc2UgeC5yZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoKTtcbiAgICAgICAgICB4LmZpbGxTdHlsZSA9IHIuaGV4O1xuICAgICAgICAgIHguZmlsbCgpO1xuICAgICAgICAgIHgubGluZVdpZHRoID0gMztcbiAgICAgICAgICB4LnN0cm9rZVN0eWxlID0gJyNmZmUxOTYnO1xuICAgICAgICAgIHguc3Ryb2tlKCk7XG4gICAgICAgICAgY29uc3QgY2kgPSBjb2luc1tpXSBhcyBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbDtcbiAgICAgICAgICBpZiAoY2kgJiYgY2kubmF0dXJhbFdpZHRoKSB7XG4gICAgICAgICAgICBjb25zdCBjaCA9IDM4O1xuICAgICAgICAgICAgY29uc3QgY3cgPSAoY2kubmF0dXJhbFdpZHRoICogY2gpIC8gY2kubmF0dXJhbEhlaWdodDtcbiAgICAgICAgICAgIHguZHJhd0ltYWdlKGNpLCAtdyAvIDIgKyAxMiwgLWNoIC8gMiwgY3csIGNoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgeC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcbiAgICAgICAgICB4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICAgICAgICB4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICAgICAgeC5zdHJva2VTdHlsZSA9ICcjMmExMDAwJztcbiAgICAgICAgICB4LnN0cm9rZVRleHQoci50ZXh0LCAtdyAvIDIgKyA1NiwgMSk7XG4gICAgICAgICAgeC5maWxsU3R5bGUgPSAnI2ZmZic7XG4gICAgICAgICAgeC5maWxsVGV4dChyLnRleHQsIC13IC8gMiArIDU2LCAxKTtcbiAgICAgICAgICB4LnJlc3RvcmUoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIC8vIEJ1aWxkIHRoZSBzbWFsbGVyIGNvcGllcyAobWlwbWFwcykgb3Vyc2VsdmVzLiBTb21lIGdyYXBoaWNzIGRyaXZlcnMgZmlsbCBHUFUtbWFkZVxuICAgICAgICAvLyBtaXBtYXBzIG9mIGEgY2FudmFzIHRleHR1cmUgd2l0aCBibGFjaywgd2hpY2ggYmxhY2tlZCBvdXQgdGhlIGZhciBwYXJ0IG9mIHRoZSBib2FyZC5cbiAgICAgICAgY29uc3QgbGV2ZWxzOiBIVE1MQ2FudmFzRWxlbWVudFtdID0gW2N2XTtcbiAgICAgICAgZm9yIChsZXQgc2l6ZSA9IFMgLyAyOyBzaXplID49IDE7IHNpemUgLz0gMikge1xuICAgICAgICAgIGNvbnN0IHByZXYgPSBsZXZlbHNbbGV2ZWxzLmxlbmd0aCAtIDFdO1xuICAgICAgICAgIGNvbnN0IGMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdjYW52YXMnKTtcbiAgICAgICAgICBjLndpZHRoID0gYy5oZWlnaHQgPSBzaXplO1xuICAgICAgICAgIGNvbnN0IGN4MiA9IGMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICAgICAgICBpZiAoY3gyKSB7XG4gICAgICAgICAgICBjeDIuaW1hZ2VTbW9vdGhpbmdFbmFibGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIGN4Mi5pbWFnZVNtb290aGluZ1F1YWxpdHkgPSAnaGlnaCc7XG4gICAgICAgICAgICBjeDIuZHJhd0ltYWdlKHByZXYsIDAsIDAsIHNpemUsIHNpemUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBsZXZlbHMucHVzaChjKTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCB0ZXggPSBuZXcgVEhSRUUuQ2FudmFzVGV4dHVyZShjdik7XG4gICAgICAgIHRleC5taXBtYXBzID0gbGV2ZWxzIGFzIHVua25vd24gYXMgVEhSRUUuVGV4dHVyZVsnbWlwbWFwcyddO1xuICAgICAgICB0ZXguZ2VuZXJhdGVNaXBtYXBzID0gZmFsc2U7XG4gICAgICAgIHRleC5taW5GaWx0ZXIgPSBUSFJFRS5MaW5lYXJNaXBtYXBMaW5lYXJGaWx0ZXI7XG4gICAgICAgIHRleC5tYWdGaWx0ZXIgPSBUSFJFRS5MaW5lYXJGaWx0ZXI7XG4gICAgICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgICAgIHRleC5hbmlzb3Ryb3B5ID0gODtcbiAgICAgICAgY29uc3Qgb2xkID0gdGhpcy5ib2FyZFRleDtcbiAgICAgICAgdGhpcy5ib2FyZE1hdC5tYXAgPSB0ZXg7XG4gICAgICAgIHRoaXMuYm9hcmRNYXQubmVlZHNVcGRhdGUgPSB0cnVlO1xuICAgICAgICB0aGlzLmJvYXJkVGV4ID0gdGV4O1xuICAgICAgICBpZiAob2xkICYmIG9sZCAhPT0gdGV4KSBvbGQuZGlzcG9zZSgpO1xuICAgICAgfSlcbiAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgIC8vIGtlZXAgdGhlIGJvYXJkIGFzIGl0IGlzIGlmIGEgcGljdHVyZSBjb3VsZCBub3QgYmUgbG9hZGVkXG4gICAgICAgIGlmIChrZXkgPT09IHRoaXMuYm9hcmRMb29rS2V5KSB0aGlzLmJvYXJkTG9va0tleSA9ICcnO1xuICAgICAgfSk7XG4gIH1cblxuICAvKiogVGhlIGRpY2UgdHJheSBzaG93cyB0aGUgY3VycmVudCBwbGF5ZXIncyB2ZWx2ZXQgbWF0LCBmYWRpbmcgb24gdHVybiBjaGFuZ2UgKGFzIGluIDJEKS4gKi9cbiAgcHVibGljIHNldFRyYXlNYXQoY29sb3I6IHN0cmluZywgc3JjOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoY29sb3IgPT09IHRoaXMubWF0Tm93IHx8IHRoaXMubWF0TGF5ZXJzLmxlbmd0aCA8IDIpIHJldHVybjtcbiAgICB0aGlzLm1hdE5vdyA9IGNvbG9yO1xuICAgIGxldCB0ZXggPSB0aGlzLnRleENhY2hlLmdldChzcmMpO1xuICAgIGlmICghdGV4KSB7XG4gICAgICB0ZXggPSBuZXcgVEhSRUUuVGV4dHVyZUxvYWRlcigpLmxvYWQoc3JjKTtcbiAgICAgIHRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgICB0ZXguY2VudGVyLnNldCgwLjUsIDAuNSk7XG4gICAgICB0ZXgucm90YXRpb24gPSBNYXRoLlBJIC8gMjsgLy8gdGhlIG1hdCBwaWN0dXJlIGlzIGxhbmRzY2FwZTsgdGhlIHRyYXkgaXMgZGVlcGVyIHRoYW4gd2lkZVxuICAgICAgdGV4LmFuaXNvdHJvcHkgPSA0O1xuICAgICAgdGhpcy50ZXhDYWNoZS5zZXQoc3JjLCB0ZXgpO1xuICAgIH1cbiAgICAvLyB0aGUgbGF5ZXIgdGhhdCBpcyBsZXNzIHZpc2libGUgYmVjb21lcyB0aGUgbmV3IG9uZSwgb24gdG9wXG4gICAgY29uc3QgW2EsIGJdID0gdGhpcy5tYXRMYXllcnNbMF0ubWF0Lm9wYWNpdHkgPD0gdGhpcy5tYXRMYXllcnNbMV0ubWF0Lm9wYWNpdHkgPyBbdGhpcy5tYXRMYXllcnNbMF0sIHRoaXMubWF0TGF5ZXJzWzFdXSA6IFt0aGlzLm1hdExheWVyc1sxXSwgdGhpcy5tYXRMYXllcnNbMF1dO1xuICAgIGEubWF0Lm1hcCA9IHRleDtcbiAgICBhLm1hdC5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgYS5tZXNoLnJlbmRlck9yZGVyID0gMjtcbiAgICBiLm1lc2gucmVuZGVyT3JkZXIgPSAxO1xuICAgIGEudGFyZ2V0ID0gMTtcbiAgICBiLnRhcmdldCA9IDA7XG4gICAgYS5tZXNoLnZpc2libGUgPSB0cnVlO1xuICB9XG5cbiAgLyoqIFpvb20gYnV0dG9uOiBjbG9zZSB2aWV3IG9mIHRoZSBjdXJyZW50IHBsYXllcidzIGNvcm5lciBvZiB0aGUgYm9hcmQsIG9yIGJhY2sgdG8gdGhlIG5vcm1hbCB2aWV3LiAqL1xuICBwdWJsaWMgdG9nZ2xlWm9vbShzaWRlOiAwIHwgMSB8IDIgfCAzKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuem9vbWVkKSB7XG4gICAgICB0aGlzLnpvb21lZCA9IGZhbHNlO1xuICAgICAgdGhpcy5yZXNldENhbWVyYShmYWxzZSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHRoaXMuem9vbWVkID0gdHJ1ZTtcbiAgICBjb25zdCBob21lID0gZ2V0U3RlcFdvcmxkUG9zKHNpZGUsIDIsIDApO1xuICAgIGNvbnN0IG91dCA9IG5ldyBUSFJFRS5WZWN0b3IzKGhvbWUueCwgMCwgaG9tZS56KS5ub3JtYWxpemUoKTtcbiAgICBjb25zdCB0eCA9IGhvbWUueDtcbiAgICBjb25zdCB0eiA9IGhvbWUuejtcbiAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQodHgsIDAuMzUsIHR6KTtcbiAgICAvLyBzZWVuIGZyb20gdGhhdCBwbGF5ZXIncyBvd24gc2lkZSBvZiB0aGUgdGFibGVcbiAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5zZXQodHggKyBvdXQueCAqIDUuNSwgOS4yLCB0eiArIG91dC56ICogNS41KTtcbiAgICB0aGlzLmNvbnRyb2xzLnVwZGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGlzWm9vbWVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnpvb21lZDtcbiAgfVxuXG4gIHB1YmxpYyByZW5kZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW5kZXJlci5yZW5kZXIodGhpcy5zY2VuZSwgdGhpcy5jYW1lcmEpO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5jb250cm9scy5kaXNwb3NlKCk7XG4gICAgdGhpcy5yZW5kZXJlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICIvKlxuICogVGhlIDNEIGdlbSBjb2luczogYSB0dXJuZWQgKGxhdGhlKSBzaGFwZSB0YWtlbiBmcm9tIHRoZSBjb2luIHBpY3R1cmVzLCB3aXRoXG4gKiB0aGUgcGxheWVyJ3MgZ2VtIHRleHR1cmUgb24gdGhlIGhlYWQgYW5kIGJvZHksIHRoZSBiZWFkZWQgZ29sZCBzdHJpcCBvbiB0aGVcbiAqIHJpbmcgdW5kZXIgdGhlIGhlYWQgYW5kIHRoZSBsb3R1cyBnb2xkIHN0cmlwIG9uIHRoZSBiYXNlLlxuICogU2FtZSBmb290cHJpbnQgYXMgdGhlIG9sZCBwYXduIG1vZGVsOiByYWRpdXMgMC40LCBoZWlnaHQgYWJvdXQgMS4xNC5cbiAqL1xuaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgR2VtQ29sb3JJZCB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKiogT3V0bGluZSBvZiB0aGUgY29pbjogcmFkaXVzLCBoZWlnaHQsIGFuZCB0aGUgcm93IG9mIHRoZSBjb2luIHBpY3R1cmUgaXQgY2FtZSBmcm9tIChyb3dzIHJ1biB0b3AgdG8gYm90dG9tKS4gKi9cbmNvbnN0IFBST0ZJTEU6IG51bWJlcltdID0gWzAuMCwxLjE0MjEsMSwwLjA3MTMsMS4xMzE2LDMsMC4xMDMyLDEuMTIxMSw1LDAuMTI0NywxLjExMDUsNywwLjE0MTgsMS4xLDksMC4xNTYxLDEuMDg5NSwxMSwwLjE2ODQsMS4wNzg5LDEzLDAuMTc4OSwxLjA2ODQsMTUsMC4xODkyLDEuMDU3OSwxNywwLjE5NzYsMS4wNDc0LDE5LDAuMjA1LDEuMDM2OCwyMSwwLjIxMjEsMS4wMjYzLDIzLDAuMjE3NiwxLjAxNTgsMjUsMC4yMjI0LDEuMDA1MywyNywwLjIyNjgsMC45OTQ3LDI5LDAuMjMwOCwwLjk4NDIsMzEsMC4yMzM5LDAuOTczNywzMywwLjIzNjgsMC45NjMyLDM1LDAuMjM4NCwwLjk1MjYsMzcsMC4yMzk1LDAuOTQyMSwzOSwwLjIzOTUsMC45MzE2LDQxLDAuMjM5NywwLjkyMTEsNDMsMC4yMzk3LDAuOTEwNSw0NSwwLjIzOTIsMC45LDQ3LDAuMjM3MSwwLjg4OTUsNDksMC4yMzQ1LDAuODc4OSw1MSwwLjIzMTMsMC44Njg0LDUzLDAuMjI2OCwwLjg1NzksNTUsMC4yMjE2LDAuODQ3NCw1NywwLjIxNTUsMC44MzY4LDU5LDAuMjA4OSwwLjgyNjMsNjEsMC4yMDExLDAuODE1OCw2MywwLjE5MjQsMC44MDUzLDY1LDAuMTg0NywwLjc5NDcsNjcsMC4xODEzLDAuNzg0Miw2OSwwLjE4NDUsMC43NzM3LDcxLDAuMTg5NywwLjc2MzIsNzMsMC4xOTQyLDAuNzUyNiw3NSwwLjE5NjgsMC43NDIxLDc3LDAuMTk2OCwwLjczMTYsNzksMC4xOTI2LDAuNzIxMSw4MSwwLjE4NDUsMC43MTA1LDgzLDAuMTc4MiwwLjcsODUsMC4xNzY2LDAuNjg5NSw4NywwLjE3OTIsMC42Nzg5LDg5LDAuMTgzNywwLjY2ODQsOTEsMC4xODg5LDAuNjU3OSw5MywwLjE5NDIsMC42NDc0LDk1LDAuMiwwLjYzNjgsOTcsMC4yMDU4LDAuNjI2Myw5OSwwLjIxMjEsMC42MTU4LDEwMSwwLjIxODIsMC42MDUzLDEwMywwLjIyMzksMC41OTQ3LDEwNSwwLjIzLDAuNTg0MiwxMDcsMC4yMzY2LDAuNTczNywxMDksMC4yNDMyLDAuNTYzMiwxMTEsMC4yNDk1LDAuNTUyNiwxMTMsMC4yNTU4LDAuNTQyMSwxMTUsMC4yNjI0LDAuNTMxNiwxMTcsMC4yNjg0LDAuNTIxMSwxMTksMC4yNzQ1LDAuNTEwNSwxMjEsMC4yODA1LDAuNSwxMjMsMC4yODY2LDAuNDg5NSwxMjUsMC4yOTIxLDAuNDc4OSwxMjcsMC4yOTc0LDAuNDY4NCwxMjksMC4zMDI2LDAuNDU3OSwxMzEsMC4zMDgyLDAuNDQ3NCwxMzMsMC4zMTM0LDAuNDM2OCwxMzUsMC4zMTgyLDAuNDI2MywxMzcsMC4zMjMyLDAuNDE1OCwxMzksMC4zMjcxLDAuNDA1MywxNDEsMC4zMzA1LDAuMzk0NywxNDMsMC4zMzQ1LDAuMzg0MiwxNDUsMC4zMzY4LDAuMzczNywxNDcsMC4zMzk3LDAuMzYzMiwxNDksMC4zNDE4LDAuMzUyNiwxNTEsMC4zNDM5LDAuMzQyMSwxNTMsMC4zNDU1LDAuMzMxNiwxNTUsMC4zNDc2LDAuMzIxMSwxNTcsMC4zNDg0LDAuMzEwNSwxNTksMC4zNDg3LDAuMywxNjEsMC4zNDg5LDAuMjg5NSwxNjMsMC4zNTA1LDAuMjc4OSwxNjUsMC4zNTQ3LDAuMjY4NCwxNjcsMC4zNjEzLDAuMjU3OSwxNjksMC4zNjgyLDAuMjQ3NCwxNzEsMC4zNzM3LDAuMjM2OCwxNzMsMC4zNzg0LDAuMjI2MywxNzUsMC4zODExLDAuMjE1OCwxNzcsMC4zODM3LDAuMjA1MywxNzksMC4zODYxLDAuMTk0NywxODEsMC4zODcxLDAuMTg0MiwxODMsMC4zODU4LDAuMTczNywxODUsMC4zODYxLDAuMTYzMiwxODcsMC4zODcxLDAuMTUyNiwxODksMC4zODgyLDAuMTQyMSwxOTEsMC4zODg3LDAuMTMxNiwxOTMsMC4zODk3LDAuMTIxMSwxOTUsMC4zOTIxLDAuMTEwNSwxOTcsMC4zOTQyLDAuMSwxOTksMC4zOTY2LDAuMDg5NSwyMDEsMC4zOTg3LDAuMDc4OSwyMDMsMC40MDA4LDAuMDY4NCwyMDUsMC40MDExLDAuMDU3OSwyMDcsMC4zOTk3LDAuMDQ3NCwyMDksMC4zOTcxLDAuMDM2OCwyMTEsMC4zOTM3LDAuMDI2MywyMTMsMC4zODg0LDAuMDE1OCwyMTUsMC4zODEzLDAuMDA1MywyMTcsMC4wLDAuMCwyMTguNV07XG5cbmNvbnN0IFJPV19DT0xMQVIgPSA2OSwgUk9XX0JPRFkgPSA5MywgUk9XX0JBU0UgPSAxNzEsIFJPV19FTkQgPSAyMTg7XG5jb25zdCBTRUdNRU5UUyA9IDY0O1xuXG50eXBlIEJhbmQgPSAnaGVhZCcgfCAnY29sbGFyJyB8ICdib2R5JyB8ICdiYXNlJztcblxuZnVuY3Rpb24gdXZGb3IoYmFuZDogQmFuZCwgdTogbnVtYmVyLCByb3c6IG51bWJlcik6IFtudW1iZXIsIG51bWJlcl0ge1xuICBpZiAoYmFuZCA9PT0gJ2NvbGxhcicpIHJldHVybiBbdSwgMSAtIE1hdGgubWluKE1hdGgubWF4KChyb3cgLSBST1dfQ09MTEFSKSAvIChST1dfQk9EWSAtIFJPV19DT0xMQVIpLCAwKSwgMSldO1xuICBpZiAoYmFuZCA9PT0gJ2Jhc2UnKSByZXR1cm4gW3UgKiA3LCAxIC0gTWF0aC5taW4oTWF0aC5tYXgoKHJvdyAtIFJPV19CQVNFKSAvIChST1dfRU5EIC0gUk9XX0JBU0UpLCAwKSwgMSldO1xuICByZXR1cm4gW3UgKiAyLCAxIC0gcm93IC8gMTU0XTtcbn1cblxuZnVuY3Rpb24gYmFuZEdlb21ldHJ5KGJhbmQ6IEJhbmQsIGZyb206IG51bWJlciwgdG86IG51bWJlcik6IFRIUkVFLkJ1ZmZlckdlb21ldHJ5IHtcbiAgY29uc3QgbiA9IFBST0ZJTEUubGVuZ3RoIC8gMztcbiAgY29uc3QgUiA9IChpOiBudW1iZXIpID0+IFBST0ZJTEVbaSAqIDNdLCBZID0gKGk6IG51bWJlcikgPT4gUFJPRklMRVtpICogMyArIDFdLCBXID0gKGk6IG51bWJlcikgPT4gUFJPRklMRVtpICogMyArIDJdO1xuICBjb25zdCBpZHg6IG51bWJlcltdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSBpZiAoVyhpKSA+PSBmcm9tICYmIFcoaSkgPD0gdG8pIGlkeC5wdXNoKGkpO1xuICBjb25zdCBwb3M6IG51bWJlcltdID0gW10sIG5vcjogbnVtYmVyW10gPSBbXSwgdXY6IG51bWJlcltdID0gW10sIHRyaTogbnVtYmVyW10gPSBbXTtcbiAgZm9yIChjb25zdCBpIG9mIGlkeCkge1xuICAgIGNvbnN0IGEgPSBNYXRoLm1heChpIC0gMSwgMCksIGIgPSBNYXRoLm1pbihpICsgMSwgbiAtIDEpO1xuICAgIGxldCBuciA9IC0oWShiKSAtIFkoYSkpLCBueSA9IFIoYikgLSBSKGEpO1xuICAgIGNvbnN0IGwgPSBNYXRoLmh5cG90KG5yLCBueSkgfHwgMTsgbnIgLz0gbDsgbnkgLz0gbDtcbiAgICBmb3IgKGxldCBqID0gMDsgaiA8PSBTRUdNRU5UUzsgaisrKSB7XG4gICAgICBjb25zdCB1ID0gaiAvIFNFR01FTlRTLCBwaCA9IHUgKiBNYXRoLlBJICogMiwgYyA9IE1hdGguY29zKHBoKSwgcyA9IE1hdGguc2luKHBoKTtcbiAgICAgIHBvcy5wdXNoKFIoaSkgKiBzLCBZKGkpLCBSKGkpICogYyk7XG4gICAgICBub3IucHVzaChuciAqIHMsIG55LCBuciAqIGMpO1xuICAgICAgY29uc3QgdCA9IHV2Rm9yKGJhbmQsIHUsIFcoaSkpOyB1di5wdXNoKHRbMF0sIHRbMV0pO1xuICAgIH1cbiAgfVxuICBjb25zdCB3ID0gU0VHTUVOVFMgKyAxO1xuICBmb3IgKGxldCBrID0gMDsgayA8IGlkeC5sZW5ndGggLSAxOyBrKyspIGZvciAobGV0IGogPSAwOyBqIDwgU0VHTUVOVFM7IGorKykge1xuICAgIGNvbnN0IHAgPSBrICogdyArIGosIHEgPSBwICsgdztcbiAgICB0cmkucHVzaChwLCBxLCBwICsgMSwgcCArIDEsIHEsIHEgKyAxKTtcbiAgfVxuICBjb25zdCBnID0gbmV3IFRIUkVFLkJ1ZmZlckdlb21ldHJ5KCk7XG4gIGcuc2V0QXR0cmlidXRlKCdwb3NpdGlvbicsIG5ldyBUSFJFRS5GbG9hdDMyQnVmZmVyQXR0cmlidXRlKHBvcywgMykpO1xuICBnLnNldEF0dHJpYnV0ZSgnbm9ybWFsJywgbmV3IFRIUkVFLkZsb2F0MzJCdWZmZXJBdHRyaWJ1dGUobm9yLCAzKSk7XG4gIGcuc2V0QXR0cmlidXRlKCd1dicsIG5ldyBUSFJFRS5GbG9hdDMyQnVmZmVyQXR0cmlidXRlKHV2LCAyKSk7XG4gIGcuc2V0SW5kZXgodHJpKTtcbiAgZy5jb21wdXRlQm91bmRpbmdTcGhlcmUoKTtcbiAgcmV0dXJuIGc7XG59XG5cbmxldCBHRU9NUzogUmVjb3JkPEJhbmQsIFRIUkVFLkJ1ZmZlckdlb21ldHJ5PiB8IG51bGwgPSBudWxsO1xuZnVuY3Rpb24gZ2VvbXMoKTogUmVjb3JkPEJhbmQsIFRIUkVFLkJ1ZmZlckdlb21ldHJ5PiB7XG4gIGlmICghR0VPTVMpIEdFT01TID0ge1xuICAgIGhlYWQ6IGJhbmRHZW9tZXRyeSgnaGVhZCcsIDAsIFJPV19DT0xMQVIpLFxuICAgIGNvbGxhcjogYmFuZEdlb21ldHJ5KCdjb2xsYXInLCBST1dfQ09MTEFSLCBST1dfQk9EWSksXG4gICAgYm9keTogYmFuZEdlb21ldHJ5KCdib2R5JywgUk9XX0JPRFksIFJPV19CQVNFKSxcbiAgICBiYXNlOiBiYW5kR2VvbWV0cnkoJ2Jhc2UnLCBST1dfQkFTRSwgUk9XX0VORCArIDEpLFxuICB9O1xuICByZXR1cm4gR0VPTVM7XG59XG5cbmNvbnN0IGxvYWRlciA9IG5ldyBUSFJFRS5UZXh0dXJlTG9hZGVyKCk7XG5jb25zdCB0ZXhDYWNoZSA9IG5ldyBNYXA8c3RyaW5nLCBUSFJFRS5UZXh0dXJlPigpO1xuZnVuY3Rpb24gdGV4KHVybDogc3RyaW5nKTogVEhSRUUuVGV4dHVyZSB7XG4gIGxldCB0ID0gdGV4Q2FjaGUuZ2V0KHVybCk7XG4gIGlmICghdCkge1xuICAgIHQgPSBsb2FkZXIubG9hZCh1cmwpO1xuICAgIHQuY29sb3JTcGFjZSA9IFRIUkVFLlNSR0JDb2xvclNwYWNlO1xuICAgIHQud3JhcFMgPSB0LndyYXBUID0gVEhSRUUuUmVwZWF0V3JhcHBpbmc7XG4gICAgdC5hbmlzb3Ryb3B5ID0gNDtcbiAgICB0ZXhDYWNoZS5zZXQodXJsLCB0KTtcbiAgfVxuICByZXR1cm4gdDtcbn1cblxubGV0IGdvbGRCZWFkczogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwgfCBudWxsID0gbnVsbDtcbmxldCBnb2xkTG90dXM6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsIHwgbnVsbCA9IG51bGw7XG5mdW5jdGlvbiBnb2xkTWF0KHVybDogc3RyaW5nKTogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwge1xuICBjb25zdCB0ID0gdGV4KHVybCk7XG4gIHJldHVybiBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgIGNvbG9yOiAweGZmZmZmZiwgbWFwOiB0LCBidW1wTWFwOiB0LCBidW1wU2NhbGU6IDEuMixcbiAgICBlbWlzc2l2ZTogMHhmZmZmZmYsIGVtaXNzaXZlTWFwOiB0LCBlbWlzc2l2ZUludGVuc2l0eTogMC4xNCxcbiAgICBtZXRhbG5lc3M6IDAuOSwgcm91Z2huZXNzOiAwLjMyLFxuICB9KTtcbn1cblxuY29uc3QgZ2VtTWF0cyA9IG5ldyBNYXA8R2VtQ29sb3JJZCwgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWw+KCk7XG4vKiogT25lIHNoYXJlZCBnZW0gbWF0ZXJpYWwgcGVyIGNvbG91ciAodGhlIGdlbSB0ZXh0dXJlIGlzIGxvYWRlZCBvbmNlLCB3aGVuIHRoYXQgY29sb3VyIGlzIGZpcnN0IHVzZWQpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdlbU1hdGVyaWFsKGdlbTogR2VtQ29sb3JJZCk6IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsIHtcbiAgbGV0IG0gPSBnZW1NYXRzLmdldChnZW0pO1xuICBpZiAoIW0pIHtcbiAgICBjb25zdCB0ID0gdGV4KGBhc3NldHMvdGV4dHVyZXMvZ2Vtcy9nZW1fJHtnZW19LndlYnBgKTtcbiAgICBtID0gbmV3IFRIUkVFLk1lc2hQaHlzaWNhbE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweGZmZmZmZiwgbWFwOiB0LFxuICAgICAgZW1pc3NpdmU6IDB4ZmZmZmZmLCBlbWlzc2l2ZU1hcDogdCwgZW1pc3NpdmVJbnRlbnNpdHk6IGdlbSA9PT0gJ2JsYWNrJyA/IDAuMDggOiAwLjMsXG4gICAgICByb3VnaG5lc3M6IDAuMSwgbWV0YWxuZXNzOiAwLjAsXG4gICAgICBjbGVhcmNvYXQ6IDEuMCwgY2xlYXJjb2F0Um91Z2huZXNzOiAwLjA0LFxuICAgIH0pO1xuICAgIGdlbU1hdHMuc2V0KGdlbSwgbSk7XG4gIH1cbiAgcmV0dXJuIG07XG59XG5cbi8qKiBCdWlsZHMgb25lIGdlbSBjb2luIChhbGwgcGFydHMgc2hhcmUgZ2VvbWV0cnkgYW5kIG1hdGVyaWFscyB3aXRoIG90aGVyIGNvaW5zIG9mIHRoZSBzYW1lIGNvbG91cikuICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRHZW1Db2luKGdlbTogR2VtQ29sb3JJZCk6IFRIUkVFLkdyb3VwIHtcbiAgY29uc3QgZyA9IGdlb21zKCk7XG4gIGdvbGRCZWFkcyA9IGdvbGRCZWFkcyB8fCBnb2xkTWF0KCdhc3NldHMvdGV4dHVyZXMvZ2Vtcy9nb2xkX2JlYWRzLndlYnAnKTtcbiAgZ29sZExvdHVzID0gZ29sZExvdHVzIHx8IGdvbGRNYXQoJ2Fzc2V0cy90ZXh0dXJlcy9nZW1zL2dvbGRfbG90dXMud2VicCcpO1xuICBjb25zdCBnbSA9IGdlbU1hdGVyaWFsKGdlbSk7XG4gIGNvbnN0IGdycCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICBjb25zdCBhZGQgPSAobmFtZTogc3RyaW5nLCBnZW86IFRIUkVFLkJ1ZmZlckdlb21ldHJ5LCBtYXQ6IFRIUkVFLk1hdGVyaWFsKSA9PiB7XG4gICAgY29uc3QgbSA9IG5ldyBUSFJFRS5NZXNoKGdlbywgbWF0KTsgbS5uYW1lID0gbmFtZTsgbS5jYXN0U2hhZG93ID0gdHJ1ZTsgbS5yZWNlaXZlU2hhZG93ID0gdHJ1ZTsgZ3JwLmFkZChtKTtcbiAgfTtcbiAgYWRkKCdHZW1IZWFkJywgZy5oZWFkLCBnbSk7XG4gIGFkZCgnR29sZENvbGxhcicsIGcuY29sbGFyLCBnb2xkQmVhZHMpO1xuICBhZGQoJ0dlbUJvZHknLCBnLmJvZHksIGdtKTtcbiAgYWRkKCdHb2xkQmFzZScsIGcuYmFzZSwgZ29sZExvdHVzKTtcbiAgcmV0dXJuIGdycDtcbn1cbiIsICJpbXBvcnQgeyBTZWF0U2lkZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQk9BUkRfU0laRSA9IDEyLjY7IC8vIFdvcmxkIHVuaXRzIGFjcm9zcyB0aGUgaXZvcnkgYm9hcmQgc3VyZmFjZVxuZXhwb3J0IGNvbnN0IEJPQVJEX1NVUkZBQ0VfWSA9IDAuNTY7IC8vIFRvcCBzdXJmYWNlIGhlaWdodCBvZiB0aGUgYm9hcmRcblxuZXhwb3J0IGNvbnN0IFNURVBfVkVFRFUgPSAtMTtcbmV4cG9ydCBjb25zdCBTVEVQX09XTl9DT0xfRU5EID0gNDtcbmV4cG9ydCBjb25zdCBTVEVQX01BTEFJX0ZPT1QgPSA1MTtcbmV4cG9ydCBjb25zdCBTVEVQX01BTEFJX1NUQVJUID0gNTI7XG5leHBvcnQgY29uc3QgU1RFUF9NQUxBSV9FTkQgPSA1NjtcbmV4cG9ydCBjb25zdCBTVEVQX0RPS0tVID0gNTc7XG5leHBvcnQgY29uc3QgU1RFUF9QQVpIVVRIQUwgPSA1ODtcbi8qKiBTYW1lIGFzIHRoZSAyRCBnYW1lOiBhIGNvaW4gZnJvbSBzdGVwIDM5IG9uIGlzIGEgUGF6aGEga2FhaSAoXHVEODNFXHVERDZEKS4gKi9cbmV4cG9ydCBjb25zdCBTVEVQX1BBWkhBX0tBQUkgPSAzOTtcblxuLyoqXG4gKiBTdGVwcyBvbiB0aGUgMC4uNTEgdHJhY2sgdGhhdCBjb3JyZXNwb25kIHRvIHRoZSA4IGNyb3NzZWQgKFgpIHNhZmUgc3F1YXJlcy5cbiAqIElkZW50aWNhbCBmb3IgZXZlcnkgcGxheWVyIGR1ZSB0byA0LXdheSByb3RhdGlvbmFsIHN5bW1ldHJ5IVxuICovXG5leHBvcnQgY29uc3QgU0FGRV9TVEVQUyA9IG5ldyBTZXQ8bnVtYmVyPihbNCwgMTAsIDE2LCAyMiwgMjgsIDM0LCA0MCwgNDZdKTtcblxuLyoqXG4gKiBDYWxpYnJhdGVkIG5vcm1hbGl6ZWQgWzAuLjFdIGdyaWQgY2VsbCBjZW50ZXJzIG1lYXN1cmVkIGRpcmVjdGx5IGZyb21cbiAqIGFzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nIHNvIGV2ZXJ5IDNEIHBhd24gc2l0cyBkZWFkLWNlbnRlciBpbiBpdHMgcmVkIHNxdWFyZS5cbiAqL1xuY29uc3QgWF9FREdFUyA9IFtcbiAgMC4wMzk5LCAwLjExMTYsIDAuMTgxOCwgMC4yNTIwLCAwLjMyMTQsXG4gIDAuMzg1MiwgMC40NjE1LCAwLjUzNzgsIDAuNjE0MCxcbiAgMC42Nzc4LCAwLjc0NzIsIDAuODE3NCwgMC44ODg0LCAwLjk1OTMsXG5dO1xuXG5jb25zdCBZX0VER0VTID0gW1xuICAwLjAzNjcsIDAuMTEyNCwgMC4xODUwLCAwLjI1NjgsIDAuMzI3MCxcbiAgMC4zOTIzLCAwLjQ2NDEsIDAuNTM1OSwgMC42MDc3LFxuICAwLjY3NDYsIDAuNzQ0MCwgMC44MTU4LCAwLjg4MzYsIDAuOTU1Myxcbl07XG5cbmZ1bmN0aW9uIGNlbGxDZW50ZXJOb3JtKGVkZ2VzOiBudW1iZXJbXSwgaWR4OiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAoaWR4ID49IDAgJiYgaWR4IDwgMTMpIHtcbiAgICByZXR1cm4gKGVkZ2VzW2lkeF0gKyBlZGdlc1tpZHggKyAxXSkgKiAwLjU7XG4gIH1cbiAgLy8gRXh0cmFwb2xhdGUgc21vb3RobHkgZm9yIG91dC1vZi1ncmlkIE1hbGFpL0Rva2t1IHBvc2l0aW9uc1xuICBjb25zdCBhdmcgPSAwLjA3MDU7XG4gIGlmIChpZHggPCAwKSByZXR1cm4gZWRnZXNbMF0gKyAoaWR4ICsgMC41KSAqIGF2ZztcbiAgcmV0dXJuIGVkZ2VzWzEzXSArIChpZHggLSAxMi41KSAqIGF2Zztcbn1cblxuLyoqXG4gKiBDb252ZXJ0IGZyYWN0aW9uYWwgZ3JpZCBjb29yZGluYXRlIChjb2wsIHJvdykgd2hlcmUgY29sLCByb3cgaW4gWzAuLjEyXVxuICogaW50byAzRCB3b3JsZCAoeCwgeikgb24gdGhlIGJvYXJkIHN1cmZhY2UuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBncmlkVG9Xb3JsZChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH0ge1xuICBjb25zdCBjRmxvb3IgPSBNYXRoLmZsb29yKGNvbCk7XG4gIGNvbnN0IGNGcmFjID0gY29sIC0gY0Zsb29yO1xuICBjb25zdCByRmxvb3IgPSBNYXRoLmZsb29yKHJvdyk7XG4gIGNvbnN0IHJGcmFjID0gcm93IC0gckZsb29yO1xuXG4gIGNvbnN0IHUwID0gY2VsbENlbnRlck5vcm0oWF9FREdFUywgY0Zsb29yKTtcbiAgY29uc3QgdTEgPSBjZWxsQ2VudGVyTm9ybShYX0VER0VTLCBjRmxvb3IgKyAxKTtcbiAgY29uc3QgdSA9IHUwICsgKHUxIC0gdTApICogY0ZyYWM7XG5cbiAgY29uc3QgdjAgPSBjZWxsQ2VudGVyTm9ybShZX0VER0VTLCByRmxvb3IpO1xuICBjb25zdCB2MSA9IGNlbGxDZW50ZXJOb3JtKFlfRURHRVMsIHJGbG9vciArIDEpO1xuICBjb25zdCB2ID0gdjAgKyAodjEgLSB2MCkgKiByRnJhYztcblxuICByZXR1cm4ge1xuICAgIHg6ICh1IC0gMC41KSAqIEJPQVJEX1NJWkUsXG4gICAgejogKHYgLSAwLjUpICogQk9BUkRfU0laRSxcbiAgfTtcbn1cblxuLyoqXG4gKiBSb3RhdGUgYSAoY29sLCByb3cpIGNvb3JkaW5hdGUgY2xvY2t3aXNlIGJ5IHNpZGUgKiA5MCBkZWdyZWVzIGFyb3VuZCBjZW50ZXIgKDYsIDYpLlxuICogc2lkZSAwID0gU291dGggKEJvdHRvbSksIDEgPSBXZXN0IChMZWZ0KSwgMiA9IE5vcnRoIChUb3ApLCAzID0gRWFzdCAoUmlnaHQpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByb3RhdGVHcmlkKGNvbDogbnVtYmVyLCByb3c6IG51bWJlciwgc2lkZTogU2VhdFNpZGUpOiBbbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3QgZHggPSBjb2wgLSA2O1xuICBjb25zdCBkeSA9IHJvdyAtIDY7XG4gIHN3aXRjaCAoc2lkZSkge1xuICAgIGNhc2UgMDogcmV0dXJuIFs2ICsgZHgsIDYgKyBkeV07XG4gICAgY2FzZSAxOiByZXR1cm4gWzYgLSBkeSwgNiArIGR4XTtcbiAgICBjYXNlIDI6IHJldHVybiBbNiAtIGR4LCA2IC0gZHldO1xuICAgIGNhc2UgMzogcmV0dXJuIFs2ICsgZHksIDYgLSBkeF07XG4gIH1cbn1cblxuLyoqXG4gKiBFeGFjdCA1Mi1zcXVhcmUgbWFpbiB0cmFjayAoc3RlcHMgMC4uNTEpIGZvciBTb3V0aCBwbGF5ZXIgKHNpZGUgMCksXG4gKiB0cmFjZWQgZGlyZWN0bHkgZnJvbSByZWZlcmVuY2UgaW1hZ2UgMDIucG5nOlxuICogLSBPd24gY2VudGVyIGNvbHVtbiBnb2luZyBkb3duOiAoNiw4KSAtPiAoNiwxMikgW3N0ZXBzIDAuLjRdXG4gKiAtIENsb2Nrd2lzZSBhcm91bmQgb3V0ZXIgcGVyaW1ldGVyIG9mIGFsbCA0IGFybXM6ICg1LDEyKSAtPiAuLi4gLT4gKDcsMTIpIFtzdGVwcyA1Li41MV1cbiAqL1xuY29uc3QgU09VVEhfTUFJTl9UUkFDSzogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gIC8vIE93biBjZW50ZXIgY29sdW1uIChzdGVwcyAwLi40KVxuICBbNiwgOF0sIFs2LCA5XSwgWzYsIDEwXSwgWzYsIDExXSwgWzYsIDEyXSxcbiAgLy8gQm90dG9tIGFybSBsZWZ0IGNvbCB1cCAoNS4uOSlcbiAgWzUsIDEyXSwgWzUsIDExXSwgWzUsIDEwXSwgWzUsIDldLCBbNSwgOF0sXG4gIC8vIEJvdHRvbS1sZWZ0IGNvcm5lciBYICgxMClcbiAgWzQsIDhdLFxuICAvLyBMZWZ0IGFybSBib3R0b20gcm93IGxlZnQgKDExLi4xNSlcbiAgWzQsIDddLCBbMywgN10sIFsyLCA3XSwgWzEsIDddLCBbMCwgN10sXG4gIC8vIExlZnQgYXJtIHRpcCBYICgxNilcbiAgWzAsIDZdLFxuICAvLyBMZWZ0IGFybSB0b3Agcm93IHJpZ2h0ICgxNy4uMjEpXG4gIFswLCA1XSwgWzEsIDVdLCBbMiwgNV0sIFszLCA1XSwgWzQsIDVdLFxuICAvLyBUb3AtbGVmdCBjb3JuZXIgWCAoMjIpXG4gIFs0LCA0XSxcbiAgLy8gVG9wIGFybSBsZWZ0IGNvbCB1cCAoMjMuLjI3KVxuICBbNSwgNF0sIFs1LCAzXSwgWzUsIDJdLCBbNSwgMV0sIFs1LCAwXSxcbiAgLy8gVG9wIGFybSB0aXAgWCAoMjgpXG4gIFs2LCAwXSxcbiAgLy8gVG9wIGFybSByaWdodCBjb2wgZG93biAoMjkuLjMzKVxuICBbNywgMF0sIFs3LCAxXSwgWzcsIDJdLCBbNywgM10sIFs3LCA0XSxcbiAgLy8gVG9wLXJpZ2h0IGNvcm5lciBYICgzNClcbiAgWzgsIDRdLFxuICAvLyBSaWdodCBhcm0gdG9wIHJvdyByaWdodCAoMzUuLjM5KVxuICBbOCwgNV0sIFs5LCA1XSwgWzEwLCA1XSwgWzExLCA1XSwgWzEyLCA1XSxcbiAgLy8gUmlnaHQgYXJtIHRpcCBYICg0MClcbiAgWzEyLCA2XSxcbiAgLy8gUmlnaHQgYXJtIGJvdHRvbSByb3cgbGVmdCAoNDEuLjQ1KVxuICBbMTIsIDddLCBbMTEsIDddLCBbMTAsIDddLCBbOSwgN10sIFs4LCA3XSxcbiAgLy8gQm90dG9tLXJpZ2h0IGNvcm5lciBYICg0NilcbiAgWzgsIDhdLFxuICAvLyBCb3R0b20gYXJtIHJpZ2h0IGNvbCBkb3duIHRvIGZvb3Qgb2YgTWFsYWkgKDQ3Li41MSlcbiAgWzcsIDhdLCBbNywgOV0sIFs3LCAxMF0sIFs3LCAxMV0sIFs3LCAxMl0sXG5dO1xuXG4vKlxuICogTWFsYWkgKDUyLi41NiksIERva2t1ICg1NykgYW5kIGZpbmlzaGVkIGNvaW5zICg1OCk6IHRoZSBzYW1lIHBsYWNlcyBhcyBvbiB0aGUgMkQgYm9hcmQuXG4gKiBUaGUgMkQgYm9hcmQgaXMgMTI1NCBweCB3aXRoIGdyaWQgbGluZXMgYXQgWDIgLyBZMiAodGhlIDNEIGJvYXJkIHBpY3R1cmUgdXNlcyB0aGUgc2FtZSBncmlkKS5cbiAqIFBvc2l0aW9ucyBhcmUgZ2l2ZW4gZm9yIHRoZSBib3R0b20gcGxheWVyIChzaWRlIDApIGluIDJEIGdyaWQtbGluZSB1bml0cyAodSwgdiBpbiAwLi4xMylcbiAqIGFuZCB0dXJuZWQgZm9yIHRoZSBvdGhlciBzaWRlcywgZXhhY3RseSBsaWtlIHRoZSAyRCBnYW1lJ3Mgcm90KCkuXG4gKi9cbmNvbnN0IFgyID0gWzUwLCAxNDAsIDIyOCwgMzE2LCA0MDMsIDQ4MywgNTc3LCA2NzMsIDc2OSwgODQ4LCA5MzUsIDEwMjMsIDExMTIsIDEyMDBdO1xuY29uc3QgWTIgPSBbNTAsIDE0NCwgMjM0LCAzMjQsIDQxMywgNDk0LCA1ODMsIDY3MywgNzY0LCA4NDcsIDkzNSwgMTAyNCwgMTEwOSwgMTE5OF07XG5jb25zdCBCVzIgPSAxMjU0O1xuY29uc3QgUzIgPSA4ODsgLy8gMkQgc3F1YXJlIHNpemUgaW4gcHhcbmZ1bmN0aW9uIGludGVycDIoYXJyOiBudW1iZXJbXSwgdTogbnVtYmVyKTogbnVtYmVyIHtcbiAgaWYgKHUgPD0gMCkgcmV0dXJuIGFyclswXSArIHUgKiAoYXJyWzFdIC0gYXJyWzBdKTtcbiAgaWYgKHUgPj0gMTMpIHJldHVybiBhcnJbMTNdICsgKHUgLSAxMykgKiAoYXJyWzEzXSAtIGFyclsxMl0pO1xuICBjb25zdCBpID0gTWF0aC5mbG9vcih1KTtcbiAgY29uc3QgZiA9IHUgLSBpO1xuICByZXR1cm4gYXJyW2ldICsgZiAqIChhcnJbaSArIDFdIC0gYXJyW2ldKTtcbn1cbmZ1bmN0aW9uIHVuaW50ZXJwMihhcnI6IG51bWJlcltdLCBwOiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAocCA8PSBhcnJbMF0pIHJldHVybiAocCAtIGFyclswXSkgLyAoYXJyWzFdIC0gYXJyWzBdKTtcbiAgaWYgKHAgPj0gYXJyWzEzXSkgcmV0dXJuIDEzICsgKHAgLSBhcnJbMTNdKSAvIChhcnJbMTNdIC0gYXJyWzEyXSk7XG4gIGxldCBpID0gMDtcbiAgd2hpbGUgKGkgPCAxMiAmJiBwID4gYXJyW2kgKyAxXSkgaSsrO1xuICByZXR1cm4gaSArIChwIC0gYXJyW2ldKSAvIChhcnJbaSArIDFdIC0gYXJyW2ldKTtcbn1cbi8qKiAyRCByb3QoKTogdHVybiAodSwgdikgYSBxdWFydGVyIGNsb2Nrd2lzZSBwZXIgc2lkZS4gKi9cbmZ1bmN0aW9uIHJvdDIodTogbnVtYmVyLCB2OiBudW1iZXIsIHNpZGU6IFNlYXRTaWRlKTogW251bWJlciwgbnVtYmVyXSB7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc2lkZTsgaSsrKSB7XG4gICAgY29uc3QgdCA9IHU7XG4gICAgdSA9IDEzIC0gdjtcbiAgICB2ID0gdDtcbiAgfVxuICByZXR1cm4gW3UsIHZdO1xufVxuZnVuY3Rpb24gcm90dmVjMihkeDogbnVtYmVyLCBkeTogbnVtYmVyLCBzaWRlOiBTZWF0U2lkZSk6IFtudW1iZXIsIG51bWJlcl0ge1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHNpZGU7IGkrKykge1xuICAgIGNvbnN0IHQgPSBkeDtcbiAgICBkeCA9IC1keTtcbiAgICBkeSA9IHQ7XG4gIH1cbiAgcmV0dXJuIFtkeCwgZHldO1xufVxuY29uc3QgcHhUb1dvcmxkID0gKHg6IG51bWJlciwgeTogbnVtYmVyKSA9PiAoeyB4OiAoeCAvIEJXMiAtIDAuNSkgKiBCT0FSRF9TSVpFLCB6OiAoeSAvIEJXMiAtIDAuNSkgKiBCT0FSRF9TSVpFIH0pO1xuXG4vKiogQm90dG9tIHBsYXllcidzIHNwb3RzLCBpbiAyRCBib2FyZCBwaXhlbHMgKGZyb20gdGhlIDJEIGdhbWUncyBob21lWFk6IHdoZXJlIGVhY2ggY29pbiBzdGFuZHMpLiAqL1xuY29uc3QgU09VVEhfTUFMQUlfRE9LS1VfUFg6IEFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW1xuICBbWDJbOF0gKyAwLjMyICogUzIsIFkyWzEzXV0sIC8vIDUyOiBNYWxhaSAxLCBvdXRzaWRlIHRoZSByaWdodCBlZGdlIG9mIHlvdXIgb3duIGFybVxuICBbWDJbOF0gKyAwLjMyICogUzIsIFkyWzEyXV0sIC8vIDUzOiBNYWxhaSAyXG4gIFtYMls4XSArIDAuMzIgKiBTMiwgWTJbMTFdXSwgLy8gNTQ6IE1hbGFpIDNcbiAgW1gyWzhdICsgMC4zMiAqIFMyLCBZMlsxMF1dLCAvLyA1NTogTWFsYWkgNFxuICBbWDJbOV0gKyAxMiwgODc4XSwgICAgICAgICAgIC8vIDU2OiBNYWxhaSA1LCB0dXJuaW5nIGludG8gdGhlIGNvcm5lclxuICBbWDJbOV0gKyAyOSwgODIwXSwgICAgICAgICAgIC8vIDU3OiBEb2trdSwgaW4gdGhlIGNvcm5lciBiZXNpZGUgdGhlIGNyb3NzZWQgc3F1YXJlXG5dO1xuLyoqIFNwb3QgaW4gMkQgZ3JpZC1saW5lIHVuaXRzIGZvciBhbnkgc2lkZS4gKi9cbmZ1bmN0aW9uIG1hbGFpVVYoc2lkZTogU2VhdFNpZGUsIHN0ZXA6IG51bWJlcik6IFtudW1iZXIsIG51bWJlcl0ge1xuICBjb25zdCBbeCwgeV0gPSBTT1VUSF9NQUxBSV9ET0tLVV9QWFtzdGVwIC0gU1RFUF9NQUxBSV9TVEFSVF07XG4gIHJldHVybiByb3QyKHVuaW50ZXJwMihYMiwgeCksIHVuaW50ZXJwMihZMiwgeSksIHNpZGUpO1xufVxuLyoqIFdvcmxkIHBvc2l0aW9uIG9mIGEgTWFsYWkgLyBEb2trdSBzcG90OyB1bml0ID4gMCBwbGFjZXMgZXh0cmEgY29pbnMgYmVzaWRlIGl0LCBhd2F5IGZyb20gdGhlIGFybSAoYXMgaW4gMkQpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG1hbGFpV29ybGRQb3Moc2lkZTogU2VhdFNpZGUsIHN0ZXA6IG51bWJlciwgdW5pdCA9IDApOiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH0ge1xuICBjb25zdCBbdSwgdl0gPSBtYWxhaVVWKHNpZGUsIHN0ZXApO1xuICBjb25zdCBbZHgsIGR5XSA9IHJvdHZlYzIodW5pdCAqIDAuNCAqIFMyLCAwLCBzaWRlKTtcbiAgcmV0dXJuIHB4VG9Xb3JsZChpbnRlcnAyKFgyLCB1KSArIGR4LCBpbnRlcnAyKFkyLCB2KSArIGR5KTtcbn1cbi8qKiBDb2lucyBzdGlsbCBhdCBob21lIGluIHRoZSBjZW50cmU6IHRoZSAyRCBnYW1lJ3Mgc2l4IHBsYWNlcyBpbiBlYWNoIHBsYXllcidzIHRyaWFuZ2xlLiAqL1xuY29uc3QgQkFTRTA6IEFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW1stMC41NSwgMS4xNV0sIFswLCAxLjE1XSwgWzAuNTUsIDEuMTVdLCBbLTAuMjgsIDAuOF0sIFswLjI4LCAwLjhdLCBbMCwgMC40N11dO1xuZnVuY3Rpb24gdmVlZHVXb3JsZFBvcyhzaWRlOiBTZWF0U2lkZSwgc2xvdDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHo6IG51bWJlciB9IHtcbiAgY29uc3QgW2J1LCBidl0gPSBCQVNFMFtzbG90ICUgQkFTRTAubGVuZ3RoXTtcbiAgY29uc3QgW2R1LCBkdl0gPSByb3R2ZWMyKGJ1LCBidiwgc2lkZSk7XG4gIHJldHVybiBweFRvV29ybGQoaW50ZXJwMihYMiwgNi41ICsgZHUpLCBpbnRlcnAyKFkyLCA2LjUgKyBkdikpO1xufVxuLyoqIE9uZSAyRCBzcXVhcmUgKDg4IHB4KSBpbiB3b3JsZCB1bml0cy4gKi9cbmV4cG9ydCBjb25zdCBTUVVBUkVfV09STEQgPSAoUzIgLyBCVzIpICogQk9BUkRfU0laRTtcbi8qKiBGaW5pc2hlZCBjb2luczogYSByb3cgb2Ygc2l4IGluIHRoZSBjb3JuZXIgYmVsb3cgeW91ciBNYWxhaSAoMkQgRklOMCkuICovXG5mdW5jdGlvbiBmaW5pc2hXb3JsZFBvcyhzaWRlOiBTZWF0U2lkZSwgc2xvdDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHo6IG51bWJlciB9IHtcbiAgY29uc3QgW3UsIHZdID0gcm90Mig5LjM1ICsgMC41ICogKHNsb3QgJSA2KSwgMTIuNTUsIHNpZGUpO1xuICByZXR1cm4gcHhUb1dvcmxkKGludGVycDIoWDIsIHUpLCBpbnRlcnAyKFkyLCB2KSk7XG59XG5cbi8qKlxuICogUmV0dXJucyBhIGNhbm9uaWNhbCBib2FyZC1zcXVhcmUga2V5IGZvciBjb2xsaXNpb24gLyBjdXR0aW5nIGNoZWNrcyFcbiAqIC0gU3RlcHMgMC4uNTE6IHJldHVybnMgXCJjLHJcIiBvZiB0aGUgcGh5c2ljYWwgZ3JpZCBzcXVhcmUgKHNoYXJlZCBhY3Jvc3MgYWxsIHBsYXllcnMpXG4gKiAtIFN0ZXBzIDUyLi41NiAoTWFsYWkpOiBwcml2YXRlIHRvIGVhY2ggcGxheWVyIChcIm1hbGFpX3NpZGVfc3RlcFwiKVxuICogLSBTdGVwIDU3IChEb2trdSk6IE9ORSBzaGFyZWQgc3BvdCBmb3IgYWxsIHBsYXllcnMgKFwiRE9LS1VcIilcbiAqIC0gU3RlcCAtMSAvIDU4OiBub24tY29sbGlkaW5nXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZXRTcXVhcmVLZXkoc2lkZTogU2VhdFNpZGUsIHN0ZXA6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmIChzdGVwID09PSBTVEVQX1ZFRURVKSByZXR1cm4gYFZFRURVXyR7c2lkZX1gO1xuICBpZiAoc3RlcCA9PT0gU1RFUF9QQVpIVVRIQUwpIHJldHVybiBgUEFaSFVUSEFMXyR7c2lkZX1gO1xuICBpZiAoc3RlcCA9PT0gU1RFUF9ET0tLVSkgcmV0dXJuICdET0tLVSc7XG4gIGlmIChzdGVwID49IFNURVBfTUFMQUlfU1RBUlQgJiYgc3RlcCA8PSBTVEVQX01BTEFJX0VORCkge1xuICAgIHJldHVybiBgTUFMQUlfJHtzaWRlfV8ke3N0ZXB9YDtcbiAgfVxuICBjb25zdCBbYywgcl0gPSByb3RhdGVHcmlkKFNPVVRIX01BSU5fVFJBQ0tbc3RlcF1bMF0sIFNPVVRIX01BSU5fVFJBQ0tbc3RlcF1bMV0sIHNpZGUpO1xuICByZXR1cm4gYCR7TWF0aC5yb3VuZChjKX0sJHtNYXRoLnJvdW5kKHIpfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1N0ZXBTYWZlKHN0ZXA6IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoc3RlcCA9PT0gU1RFUF9WRUVEVSB8fCBzdGVwID09PSBTVEVQX1BBWkhVVEhBTCkgcmV0dXJuIHRydWU7XG4gIGlmIChzdGVwID49IFNURVBfTUFMQUlfU1RBUlQgJiYgc3RlcCA8PSBTVEVQX01BTEFJX0VORCkgcmV0dXJuIHRydWU7XG4gIHJldHVybiBTQUZFX1NURVBTLmhhcyhzdGVwKTtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIHRoZSAzRCB3b3JsZCBwb3NpdGlvbiAoeCwgeikgZm9yIGEgcGllY2UgYXQgKHNpZGUsIHN0ZXApLlxuICogc2xvdEluZGV4ICgwLi41KSBmYW5zIG91dCBtdWx0aXBsZSBwYXducyBuZWF0bHkgaW5zaWRlIFZlZWR1IG9yIFBhemh1dGhhbC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFN0ZXBXb3JsZFBvcyhzaWRlOiBTZWF0U2lkZSwgc3RlcDogbnVtYmVyLCBzbG90SW5kZXggPSAwKTogeyB4OiBudW1iZXI7IHo6IG51bWJlciB9IHtcbiAgaWYgKHN0ZXAgPT09IFNURVBfVkVFRFUpIHJldHVybiB2ZWVkdVdvcmxkUG9zKHNpZGUsIHNsb3RJbmRleCk7XG5cbiAgaWYgKHN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSByZXR1cm4gZmluaXNoV29ybGRQb3Moc2lkZSwgc2xvdEluZGV4KTtcblxuICBpZiAoc3RlcCA+PSBTVEVQX01BTEFJX1NUQVJUICYmIHN0ZXAgPD0gU1RFUF9ET0tLVSkgcmV0dXJuIG1hbGFpV29ybGRQb3Moc2lkZSwgc3RlcCwgc2xvdEluZGV4KTtcblxuICBjb25zdCBbc2MsIHNyXSA9IFNPVVRIX01BSU5fVFJBQ0tbc3RlcF07XG4gIGNvbnN0IFtyYywgcnJdID0gcm90YXRlR3JpZChzYywgc3IsIHNpZGUpO1xuICByZXR1cm4gZ3JpZFRvV29ybGQocmMsIHJyKTtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIHRoZSA0IHN0YW5kYXJkIHNlYXQgc2lkZXMgZm9yIDIsIDMsIG9yIDQgcGxheWVycy5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFNpZGVzRm9yUGxheWVyQ291bnQoY291bnQ6IDIgfCAzIHwgNCk6IFNlYXRTaWRlW10ge1xuICBpZiAoY291bnQgPT09IDIpIHJldHVybiBbMCwgMl07IC8vIFNvdXRoIHZzIE5vcnRoXG4gIGlmIChjb3VudCA9PT0gMykgcmV0dXJuIFswLCAxLCAyXTsgLy8gU291dGgsIFdlc3QsIE5vcnRoXG4gIHJldHVybiBbMCwgMSwgMiwgM107IC8vIFNvdXRoLCBXZXN0LCBOb3J0aCwgRWFzdFxufVxuXG4vKipcbiAqIFdoZXJlIGNvaW5zIHNpdCBpbnNpZGUgb25lIHNxdWFyZSBhbmQgaG93IGJpZyB0aGV5IGFyZSwgZm9yIDEgdG8gbWFueSBjb2luc1xuICogKDJEIGxheW91dDogc2lkZSBieSBzaWRlIGZvciAyLCBhIHRyaWFuZ2xlIGZvciAzLCAyIGJ5IDIgZm9yIDQsIHR3byByb3dzIGZvciA1IGFuZCA2KS5cbiAqIFBvaW50cyBhcmUgaW4gc3F1YXJlcyBmcm9tIHRoZSBjZW50cmU7IHRoZSBzY2FsZSBpcyBhcHBsaWVkIHRvIHRoZSB3aG9sZSAzRCBjb2luLlxuICovXG5leHBvcnQgZnVuY3Rpb24gY3Jvd2RMYXlvdXQobjogbnVtYmVyKTogW0FycmF5PFtudW1iZXIsIG51bWJlcl0+LCBudW1iZXJdIHtcbiAgc3dpdGNoIChuKSB7XG4gICAgY2FzZSAxOiByZXR1cm4gW1tbMCwgMF1dLCAxXTtcbiAgICBjYXNlIDI6IHJldHVybiBbW1stMC4yNCwgMF0sIFswLjI0LCAwXV0sIDAuNjZdO1xuICAgIGNhc2UgMzogcmV0dXJuIFtbWzAsIC0wLjJdLCBbLTAuMjQsIDAuMTddLCBbMC4yNCwgMC4xN11dLCAwLjYyXTtcbiAgICBjYXNlIDQ6IHJldHVybiBbW1stMC4yMiwgLTAuMTldLCBbMC4yMiwgLTAuMTldLCBbLTAuMjIsIDAuMTldLCBbMC4yMiwgMC4xOV1dLCAwLjU1XTtcbiAgICBjYXNlIDU6IHJldHVybiBbW1stMC4xNywgLTAuMTldLCBbMC4xNywgLTAuMTldLCBbLTAuMzEsIDAuMTldLCBbMCwgMC4xOV0sIFswLjMxLCAwLjE5XV0sIDAuNDRdO1xuICAgIGNhc2UgNjogcmV0dXJuIFtbWy0wLjMxLCAtMC4xOV0sIFswLCAtMC4xOV0sIFswLjMxLCAtMC4xOV0sIFstMC4zMSwgMC4xOV0sIFswLCAwLjE5XSwgWzAuMzEsIDAuMTldXSwgMC40NF07XG4gIH1cbiAgY29uc3QgY29scyA9IE1hdGguY2VpbChNYXRoLnNxcnQobikpO1xuICBjb25zdCByb3dzID0gTWF0aC5jZWlsKG4gLyBjb2xzKTtcbiAgY29uc3Qgc3RlcCA9IDAuODQgLyBjb2xzO1xuICBjb25zdCBwdHM6IEFycmF5PFtudW1iZXIsIG51bWJlcl0+ID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgY29uc3QgYyA9IGkgJSBjb2xzO1xuICAgIGNvbnN0IHIgPSBNYXRoLmZsb29yKGkgLyBjb2xzKTtcbiAgICBwdHMucHVzaChbKGMgLSAoY29scyAtIDEpIC8gMikgKiBzdGVwLCAociAtIChyb3dzIC0gMSkgLyAyKSAqIHN0ZXBdKTtcbiAgfVxuICByZXR1cm4gW3B0cywgTWF0aC5tYXgoMC4yNCwgKHN0ZXAgKiBTUVVBUkVfV09STEQpIC8gMC42MSldO1xufVxuIiwgIi8qXG4gKiBET00gaGVscGVycyBmb3IgdGhlIEhVRCBhbmQgdGhlIGRpYWxvZ3MgdGhhdCBjYW1lIG92ZXIgZnJvbSB0aGUgMkQgZ2FtZVxuICogKG1lbnUsIHNldHVwLCBcIldoaWNoIGNvaW4/XCIsIEpvZHUgbW92ZSwgcGF3biBwaWNrZXIsIGZpbmlzaGluZyBwbGFjZXMsIHRvYXN0cywgcXVlc3Rpb25zKS5cbiAqL1xuaW1wb3J0IHsgR0VNX1BBTEVUVEVTIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBFLCBFbmdpbmVHYW1lLCBOQU1FUywgZ2VtT2YsIFRocm93IH0gZnJvbSAnLi9ydWxlcyc7XG5cbmV4cG9ydCBjb25zdCAkID0gPFQgZXh0ZW5kcyBIVE1MRWxlbWVudCA9IEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCA9PiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCkgYXMgVDtcblxuZXhwb3J0IGNvbnN0IGVzYyA9IChzOiB1bmtub3duKTogc3RyaW5nID0+XG4gIFN0cmluZyhzKS5yZXBsYWNlKC9bJjw+XCJdL2csIChjKSA9PiAoeyAnJic6ICcmYW1wOycsICc8JzogJyZsdDsnLCAnPic6ICcmZ3Q7JywgJ1wiJzogJyZxdW90OycgfVtjXSBhcyBzdHJpbmcpKTtcblxuLyoqIExpdHRsZSBjb21wdXRlci1wbGF5ZXIgaWNvbiAodGhlIDJEIGdhbWUncyBib3QgcGljdHVyZSkuICovXG5leHBvcnQgY29uc3QgQk9UID0gJzxpbWcgY2xhc3M9XCJib3RcIiBzcmM9XCJhc3NldHMvaW1hZ2VzL2JvdC5zdmdcIiBhbHQ9XCJjb21wdXRlclwiPic7XG5cbi8qKiBUaGUgMkQgZ2FtZSdzIGNvbG91cnMgZm9yIGVhY2ggcGF3biAodXNlZCBmb3IgdGhlIGJvYXJkJ3MgbmFtZSByaWJib25zKS4gKi9cbmV4cG9ydCBjb25zdCBIRVgyRDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgZGlhbW9uZDogJyMxMzlmZTAnLCBhbWJlcjogJyNlMDdhMDgnLCBibHVlOiAnIzEyMzZhOCcsIHZpb2xldDogJyM0YTJlYzgnLCBsYXZlbmRlcjogJyM3YTFmYTgnLFxuICBwaW5rOiAnI2Q4NjA5ZScsIHJlZDogJyNiMDEwMWUnLCBncmVlbjogJyMwZjhhNDAnLCBibGFjazogJyMyYjJkMzMnLCBwZWFybDogJyM4Zjk4YjgnLFxufTtcbmV4cG9ydCBjb25zdCBjb2luU3JjID0gKGNvbG9yOiBzdHJpbmcpOiBzdHJpbmcgPT4gYGFzc2V0cy9pbWFnZXMvY29pbnMvY29pbl8ke2dlbU9mKGNvbG9yKX0ud2VicGA7XG5leHBvcnQgY29uc3QgbWF0U3JjID0gKGNvbG9yOiBzdHJpbmcpOiBzdHJpbmcgPT4gYGFzc2V0cy90ZXh0dXJlcy9tYXRzL21hdF8ke2dlbU9mKGNvbG9yKX0ud2VicGA7XG5cbmV4cG9ydCBmdW5jdGlvbiBoZXhPZihjb2xvcjogc3RyaW5nKTogc3RyaW5nIHtcbiAgcmV0dXJuIEdFTV9QQUxFVFRFU1tnZW1PZihjb2xvcildLmhleDtcbn1cblxuLyoqIFRoZSBwbGF5ZXIncyBjb2luIHBpY3R1cmUgKHNhbWUgcGljdHVyZXMgYXMgdGhlIDJEIGdhbWUpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdlbURvdChjb2xvcjogc3RyaW5nLCBleHRyYSA9ICcnKTogc3RyaW5nIHtcbiAgcmV0dXJuIGA8aW1nIGNsYXNzPVwiY29pbi1pbWdcIiBzcmM9XCIke2NvaW5TcmMoY29sb3IpfVwiIGFsdD1cIiR7TkFNRVNbY29sb3JdIHx8IGNvbG9yfVwiIHN0eWxlPVwiJHtleHRyYX1cIj5gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2hvdyhpZDogc3RyaW5nKTogdm9pZCB7XG4gICQoaWQpLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICBjb25zdCBtID0gJChpZCkucXVlcnlTZWxlY3RvcignLnJveWFsLW1vZGFsJyk7XG4gIGlmIChtKSAobSBhcyBIVE1MRWxlbWVudCkuc2Nyb2xsVG9wID0gMDtcbn1cbmV4cG9ydCBmdW5jdGlvbiBoaWRlKGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgJChpZCkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG59XG5leHBvcnQgZnVuY3Rpb24gc2hvd24oaWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gISQoaWQpLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJyk7XG59XG5cbmxldCB0b2FzdFRpbWVyID0gMDtcbmV4cG9ydCBmdW5jdGlvbiB0b2FzdCh0ZXh0OiBzdHJpbmcsIG1zID0gMjYwMCwgYm90ID0gZmFsc2UpOiB2b2lkIHtcbiAgY29uc3QgZWwgPSAkKCd0b2FzdCcpO1xuICBlbC5pbm5lckhUTUwgPSAoYm90ID8gQk9UIDogJycpICsgZXNjKHRleHQpO1xuICBlbC5zdHlsZS5kaXNwbGF5ID0gJ2Jsb2NrJztcbiAgY2xlYXJUaW1lb3V0KHRvYXN0VGltZXIpO1xuICB0b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4gKGVsLnN0eWxlLmRpc3BsYXkgPSAnbm9uZScpLCBtcyk7XG59XG5cbi8qKiBBIHllcy9ubyBxdWVzdGlvbiAoc2FtZSBhcyB0aGUgMkQgZ2FtZSdzIGFzaygpKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBhc2sobXNnOiBzdHJpbmcsIG9rID0gJ0NvbnRpbnVlJyk6IFByb21pc2U8Ym9vbGVhbj4ge1xuICByZXR1cm4gbmV3IFByb21pc2UoKHJlcykgPT4ge1xuICAgICQoJ2Fzay1tc2cnKS50ZXh0Q29udGVudCA9IG1zZztcbiAgICAkKCdhc2stb2snKS50ZXh0Q29udGVudCA9IG9rO1xuICAgIHNob3coJ2Fzay1vdmVybGF5Jyk7XG4gICAgY29uc3QgZG9uZSA9ICh2OiBib29sZWFuKSA9PiB7XG4gICAgICBoaWRlKCdhc2stb3ZlcmxheScpO1xuICAgICAgJCgnYXNrLW9rJykub25jbGljayA9ICQoJ2Fzay1ubycpLm9uY2xpY2sgPSBudWxsO1xuICAgICAgcmVzKHYpO1xuICAgIH07XG4gICAgJCgnYXNrLW9rJykub25jbGljayA9ICgpID0+IGRvbmUodHJ1ZSk7XG4gICAgJCgnYXNrLW5vJykub25jbGljayA9ICgpID0+IGRvbmUoZmFsc2UpO1xuICB9KTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBIdWRTZWwge1xuICBzZWxUaHJvdzogVGhyb3cgfCBudWxsO1xuICBzZWxGcm9tOiBudW1iZXIgfCBudWxsO1xuICBzZWxKb2R1OiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZEluZm8ge1xuICBidXN5OiBib29sZWFuOyAvLyBkaWNlIHJvbGxpbmcgb3IgcGF3bnMgbW92aW5nXG4gIHJlcGxheTogYm9vbGVhbjtcbiAgcmVjb3JkaW5nOiBib29sZWFuO1xuICBsYXN0Um9sbDogeyBhOiBudW1iZXI7IGI6IG51bWJlcjsgdjogbnVtYmVyIH0gfCBudWxsO1xufVxuXG4vKiogRHJhd3MgdGhlIHJpZ2h0LWhhbmQgcGFuZWwgZnJvbSB0aGUgZW5naW5lIGdhbWUgKHNhbWUgY29udGVudHMgYXMgdGhlIDJEIHNpZGUgcGFuZWwpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlckh1ZChnOiBFbmdpbmVHYW1lLCBzZWw6IEh1ZFNlbCwgaW5mbzogSHVkSW5mbywgb25UaHJvdzogKHQ6IFRocm93KSA9PiB2b2lkKTogdm9pZCB7XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgY29uc3QgdGMgPSAkPEhUTUxJbWFnZUVsZW1lbnQ+KCd0dXJuLWNvaW4nKTtcbiAgaWYgKHRjLmdldEF0dHJpYnV0ZSgnc3JjJykgIT09IGNvaW5TcmMocC5jb2xvcikpIHRjLnNyYyA9IGNvaW5TcmMocC5jb2xvcik7XG4gIHNldE1hdChwLmNvbG9yKTtcbiAgJCgndHVybi1uYW1lJykuaW5uZXJIVE1MID0gYCR7cC5hdXRvID8gQk9UIDogJyd9JHtlc2MocC5uYW1lKX0ncyB0dXJuYDtcbiAgJCgncmVjLWRvdCcpLmNsYXNzTGlzdC50b2dnbGUoJ29uJywgaW5mby5yZWNvcmRpbmcgJiYgIWluZm8ucmVwbGF5KTtcbiAgJCgnc3RhdHVzLWJhbm5lcicpLnRleHRDb250ZW50ID0gZy5tc2cgfHwgJyc7XG5cbiAgLy8gcGxheWVyc1xuICBjb25zdCBwbCA9ICQoJ3BsYXllci1zY29yZXMnKTtcbiAgcGwuaW5uZXJIVE1MID0gJyc7XG4gIGcucGxheWVycy5mb3JFYWNoKChxLCBpKSA9PiB7XG4gICAgY29uc3QgZmluID0gcS5jb2lucy5maWx0ZXIoKGMpID0+IGMgPT09IEUuRE9ORSkubGVuZ3RoO1xuICAgIGNvbnN0IGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBkLmNsYXNzTmFtZSA9ICdwbGF5ZXItYmFkZ2UnICsgKGkgPT09IGcudHVybiA/ICcgYWN0aXZlJyA6ICcnKTtcbiAgICBjb25zdCBzdGF0ZSA9IHEucmFuayA/IGBcdUQ4M0NcdURGQzYgJHtxLnJhbmt9YCA6IGAke3Eub3BlbmVkID8gJycgOiAnXHUyM0YzICd9JHtxLnN0cnVjayA/ICdcdTI2OTRcdUZFMEYgJyA6ICcnfSR7ZmlufS82YDtcbiAgICBkLmlubmVySFRNTCA9IGA8ZGl2IGNsYXNzPVwiYmFkZ2UtaGVhZGVyXCI+JHtnZW1Eb3QocS5jb2xvcil9PHNwYW4+JHtxLmF1dG8gPyBCT1QgOiAnJ30ke2VzYyhxLm5hbWUpfTwvc3Bhbj48L2Rpdj48ZGl2IGNsYXNzPVwiYmFkZ2Utc2NvcmVcIj4ke3N0YXRlfTwvZGl2PmA7XG4gICAgZC50aXRsZSA9IGAke05BTUVTW3EuY29sb3JdIHx8IHEuY29sb3J9JHtxLm9wZW5lZCA/ICcnIDogJyBcdTAwQjcgd2FpdGluZyBmb3IgYSBEaGF5YW0nfSR7cS5zdHJ1Y2sgPyAnIFx1MDBCNyBoYXMgZG9uZSBhIFZldHR1ZGhhbCcgOiAnJ31gO1xuICAgIHBsLmFwcGVuZENoaWxkKGQpO1xuICB9KTtcblxuICAvLyByb2xsIHRyYXlcbiAgY29uc3QgaHVtYW4gPSAhcC5hdXRvICYmICFpbmZvLnJlcGxheSAmJiAhZy5vdmVyO1xuICBjb25zdCBjYW5Sb2xsTm93ID0gKEUuY2FuUm9sbChnKSB8fCBnLnBoYXNlID09PSAncm9sbGluZycpICYmICFpbmZvLmJ1c3kgJiYgaHVtYW47XG4gICQoJ3JvbGwtdHJheScpLmNsYXNzTGlzdC50b2dnbGUoJ2Rpc2FibGVkJywgIWNhblJvbGxOb3cpO1xuICAkKCdyb2xsLXRyYXknKS5jbGFzc0xpc3QudG9nZ2xlKCdjYW5yb2xsJywgY2FuUm9sbE5vdyk7XG4gIGNvbnN0IHRpdGxlID0gJCgncm9sbC10cmF5LXRpdGxlJyk7XG4gIGlmIChnLm92ZXIpIHRpdGxlLnRleHRDb250ZW50ID0gJ0dhbWUgb3Zlcic7XG4gIGVsc2UgaWYgKHAuYXV0byAmJiAhaW5mby5yZXBsYXkpIHRpdGxlLnRleHRDb250ZW50ID0gYCR7cC5uYW1lfSBpcyBwbGF5aW5nXHUyMDI2YDtcbiAgZWxzZSBpZiAoaW5mby5idXN5KSB0aXRsZS50ZXh0Q29udGVudCA9ICdcdTIwMjYnO1xuICBlbHNlIGlmIChjYW5Sb2xsTm93KSB7XG4gICAgdGl0bGUudGV4dENvbnRlbnQgPVxuICAgICAgZy5waGFzZSA9PT0gJ3JvbGxpbmcnXG4gICAgICAgID8gJ1JvbGwgYWdhaW4gXHUyMDE0IHRhcCBoZXJlJ1xuICAgICAgICA6IGcucGhhc2UgPT09ICdtb3ZlJyAmJiBnLmJvbnVzID4gMFxuICAgICAgICAgID8gYEV4dHJhIHJvbGwgKCR7Zy5ib251c30pIFx1MjAxNCB0YXAgaGVyZWBcbiAgICAgICAgICA6ICdUYXAgaGVyZSB0byByb2xsIHRoZSBkaGF5YWthdHRhaSc7XG4gIH0gZWxzZSBpZiAoZy5waGFzZSA9PT0gJ21vdmUnKSB0aXRsZS50ZXh0Q29udGVudCA9ICdVc2UgeW91ciB0aHJvd3MgYmVsb3cnO1xuICBlbHNlIHRpdGxlLnRleHRDb250ZW50ID0gZy5waGFzZSA9PT0gJ2RvbmUnID8gJ1RhcCBOZXh0IFx1Mjc5QycgOiAnJztcblxuICBjb25zdCByb3cgPSAkKCdyb2xsLXJlc3VsdC1yb3cnKTtcbiAgcm93LmlubmVySFRNTCA9ICcnO1xuICBpZiAoaW5mby5sYXN0Um9sbCkge1xuICAgIGNvbnN0IHJvZCA9IChwaXBzOiBudW1iZXIpID0+IHtcbiAgICAgIGNvbnN0IHIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHIuY2xhc3NOYW1lID0gJ2JyYXNzLXJvZC1jaGlwJztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGlwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHMgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICAgIHMuY2xhc3NOYW1lID0gJ2JyYXNzLXBpcCc7XG4gICAgICAgIHIuYXBwZW5kQ2hpbGQocyk7XG4gICAgICB9XG4gICAgICByZXR1cm4gcjtcbiAgICB9O1xuICAgIGNvbnN0IGJhZGdlID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIGJhZGdlLmNsYXNzTmFtZSA9ICdyb2xsLXN1bS1iYWRnZSc7XG4gICAgYmFkZ2UudGV4dENvbnRlbnQgPSBpbmZvLmxhc3RSb2xsLnYgPT09IDEgPyAnRGhheWFtICgxKScgOiBgPSAke2luZm8ubGFzdFJvbGwudn1gO1xuICAgIHJvdy5hcHBlbmQocm9kKGluZm8ubGFzdFJvbGwuYSksIHJvZChpbmZvLmxhc3RSb2xsLmIpLCBiYWRnZSk7XG4gIH1cblxuICAvLyB0YWxseSAoMSwgMiwgMywgNCwgNSwgNiwgMTIpXG4gIGNvbnN0IGxlZ2FsRnJvbSA9XG4gICAgc2VsLnNlbEZyb20gIT09IG51bGxcbiAgICAgID8gbmV3IFNldChFLlRIUk9XUy5maWx0ZXIoKHQpID0+IGcudGFsbHlbdF0gJiYgRS5sZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKS5zb21lKChtKSA9PiBtLmZyb20gPT09IHNlbC5zZWxGcm9tKSkpXG4gICAgICA6IG51bGw7XG4gIGNvbnN0IGdyaWQgPSAkKCd0YWxseS1ncmlkJyk7XG4gIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gIEUuVEhST1dTLmZvckVhY2goKHQpID0+IHtcbiAgICBjb25zdCBuID0gZy50YWxseVt0XTtcbiAgICBjb25zdCBjaGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgY2hpcC50eXBlID0gJ2J1dHRvbic7XG4gICAgY2hpcC5jbGFzc05hbWUgPVxuICAgICAgJ3RhbGx5LWNoaXAnICtcbiAgICAgIChuID4gMCA/ICcgaGFzLWNvdW50JyA6ICcnKSArXG4gICAgICAoc2VsLnNlbFRocm93ID09PSB0ID8gJyBzZWxlY3RlZCcgOiAnJykgK1xuICAgICAgKGxlZ2FsRnJvbSAmJiBuID4gMCAmJiAhbGVnYWxGcm9tLmhhcyh0KSA/ICcgZGltJyA6ICcnKTtcbiAgICBjaGlwLmRpc2FibGVkID0gbiA8PSAwIHx8IGcucGhhc2UgIT09ICdtb3ZlJyB8fCBpbmZvLmJ1c3kgfHwgIWh1bWFuO1xuICAgIGNoaXAuaW5uZXJIVE1MID0gYDxzcGFuIGNsYXNzPVwidGFsbHktdmFsXCI+JHt0fTwvc3Bhbj48c3BhbiBjbGFzcz1cInRhbGx5LWNudFwiPlx1MDBENyR7bn08L3NwYW4+YDtcbiAgICBjaGlwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gb25UaHJvdyh0KSk7XG4gICAgZ3JpZC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgfSk7XG5cbiAgJDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi11bmRvJykuZGlzYWJsZWQgPSBpbmZvLmJ1c3kgfHwgIWh1bWFuIHx8ICFnLmhpc3RvcnkubGVuZ3RoO1xuICAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlZG8nKS5kaXNhYmxlZCA9IGluZm8uYnVzeSB8fCAhaHVtYW4gfHwgIWcucmVkby5sZW5ndGg7XG4gICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tbmV4dCcpLmRpc2FibGVkID0gaW5mby5idXN5IHx8ICFodW1hbiB8fCAhRS5jYW5OZXh0KGcpO1xuICAkKCdidG4tYWxsNicpLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICEoaHVtYW4gJiYgZy5waGFzZSA9PT0gJ21vdmUnICYmIEUuY2FuQWxsNihwLCBnLnRhbGx5KSAmJiAhaW5mby5idXN5KSk7XG4gICQoJ2J0bi1qb2R1JykuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAnaGlkZGVuJyxcbiAgICAhKFxuICAgICAgaHVtYW4gJiZcbiAgICAgIGcucGhhc2UgPT09ICdtb3ZlJyAmJlxuICAgICAgIWluZm8uYnVzeSAmJlxuICAgICAgc2VsLnNlbEZyb20gIT09IG51bGwgJiZcbiAgICAgICFzZWwuc2VsSm9kdSAmJlxuICAgICAgRS5qb2R1U291cmNlcyhwKS5nZXQoc2VsLnNlbEZyb20pID09PSAnZm9ybScgJiZcbiAgICAgIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4sIHNlbC5zZWxGcm9tKS5sZW5ndGggPiAwXG4gICAgKVxuICApO1xufVxuXG4vKiogVGhlIHJvbGwgdHJheSBzaG93cyB0aGUgY3VycmVudCBwbGF5ZXIncyB2ZWx2ZXQgbWF0LCBmYWRpbmcgb24gdHVybiBjaGFuZ2UgKGFzIGluIDJEKS4gKi9cbmxldCBtYXROb3cgPSAnJztcbmZ1bmN0aW9uIHNldE1hdChjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gIGlmIChtYXROb3cgPT09IGNvbG9yKSByZXR1cm47XG4gIG1hdE5vdyA9IGNvbG9yO1xuICBjb25zdCB0cmF5ID0gJCgncm9sbC10cmF5Jyk7XG4gIGNvbnN0IGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgZC5jbGFzc05hbWUgPSAnbWF0JztcbiAgZC5zdHlsZS5iYWNrZ3JvdW5kSW1hZ2UgPSBgdXJsKCR7bWF0U3JjKGNvbG9yKX0pYDtcbiAgdHJheS5pbnNlcnRCZWZvcmUoZCwgdHJheS5maXJzdENoaWxkKTtcbiAgdm9pZCBkLm9mZnNldFdpZHRoO1xuICBkLmNsYXNzTGlzdC5hZGQoJ29uJyk7XG4gIEFycmF5LmZyb20odHJheS5xdWVyeVNlbGVjdG9yQWxsKCcubWF0JykpLnNsaWNlKDEpLmZvckVhY2goKG8pID0+IHtcbiAgICBvLmNsYXNzTGlzdC5yZW1vdmUoJ29uJyk7XG4gICAgc2V0VGltZW91dCgoKSA9PiBvLnJlbW92ZSgpLCA1MDApO1xuICB9KTtcbn1cblxuLyoqIFRoZSBmaW5pc2hpbmcgcGxhY2VzOiBcdUQ4M0VcdURENDdcdUQ4M0VcdURENDhcdUQ4M0VcdURENDk0XHVGRTBGXHUyMEUzIChzYW1lIGFzIHRoZSAyRCBnYW1lKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZW5kZXJSYW5rcyhnOiBFbmdpbmVHYW1lKTogdm9pZCB7XG4gIGNvbnN0IHIgPSAkKCdyYW5rcycpO1xuICByLmlubmVySFRNTCA9ICcnO1xuICBnLnJhbmtzLmZvckVhY2goKHNlYXQsIGkpID0+IHtcbiAgICBjb25zdCBxID0gZy5wbGF5ZXJzLmZpbmQoKHApID0+IHAuc2VhdCA9PT0gc2VhdCk7XG4gICAgaWYgKCFxKSByZXR1cm47XG4gICAgci5pbm5lckhUTUwgKz0gYDxkaXYgY2xhc3M9XCJyYW5rLXJvd1wiPjxzcGFuPiR7WydcdUQ4M0VcdURENDcnLCAnXHVEODNFXHVERDQ4JywgJ1x1RDgzRVx1REQ0OScsICc0XHVGRTBGXHUyMEUzJ11baV19PC9zcGFuPiR7Z2VtRG90KHEuY29sb3IpfTxzcGFuPiR7ZXNjKHEubmFtZSl9PC9zcGFuPjwvZGl2PmA7XG4gIH0pO1xufVxuIiwgImV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdkaWNlX3JvbGwnXG4gIHwgJ3Bhd25fbW92ZSdcbiAgfCAndmV0dHVkaGFsJ1xuICB8ICdqb2R1X21lcmdlJ1xuICB8ICdwYXpodXRoYWwnXG4gIHwgJ3VpX2NsaWNrJ1xuICB8ICd2aWN0b3J5J1xuICB8ICdjZWxlYnJhdGUnXG4gIHwgJ2NlbGVicmF0ZV9maXJzdCc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeE5hbWUsIHN0cmluZz4gPSB7XG4gIGRpY2Vfcm9sbDogJ2Fzc2V0cy9hdWRpby9kaWNlX3JvbGwud2F2JyxcbiAgcGF3bl9tb3ZlOiAnYXNzZXRzL2F1ZGlvL3Bhd25fbW92ZS53YXYnLFxuICB2ZXR0dWRoYWw6ICdhc3NldHMvYXVkaW8vdmV0dHVkaGFsLndhdicsXG4gIGpvZHVfbWVyZ2U6ICdhc3NldHMvYXVkaW8vam9kdV9tZXJnZS53YXYnLFxuICBwYXpodXRoYWw6ICdhc3NldHMvYXVkaW8vcGF6aHV0aGFsLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG4gIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vdmljdG9yeS53YXYnLFxuICBjZWxlYnJhdGU6ICdhc3NldHMvYXVkaW8vY2VsZWJyYXRlLm1wMycsXG4gIGNlbGVicmF0ZV9maXJzdDogJ2Fzc2V0cy9hdWRpby9jZWxlYnJhdGVfZmlyc3QubXAzJyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4TmFtZSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwdWJsaWMgbXV0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnByZWxvYWRTZngoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhdWRpbyBjb250ZXh0IGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ21FbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9yb3lhbC5tcDMnKTtcbiAgICAgIHRoaXMuYmdtRWwubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IDAuMjQ7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwcmVsb2FkU2Z4KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBlbnRyaWVzID0gT2JqZWN0LmVudHJpZXMoU0ZYX1BBVEhTKSBhcyBBcnJheTxbU2Z4TmFtZSwgc3RyaW5nXT47XG4gICAgZm9yIChjb25zdCBbbmFtZSwgdXJsXSBvZiBlbnRyaWVzKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaCh1cmwpO1xuICAgICAgICBpZiAoIXJlcy5vaykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCB0aGlzLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyKTtcbiAgICAgICAgdGhpcy5idWZmZXJzLnNldChuYW1lLCBidWYpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZSBkZWNvZGUgZmFpbHVyZXNcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIGlmIChtdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8qKiBMb3dlcnMgdGhlIGJhY2tncm91bmQgbXVzaWMgZm9yIGEgd2hpbGUgKHNvIGEgY2VsZWJyYXRpb24gdHVuZSBjYW4gYmUgaGVhcmQpLCB0aGVuIGJyaW5ncyBpdCBiYWNrLiAqL1xuICBwdWJsaWMgZHVja011c2ljKG1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBlbCA9IHRoaXMuYmdtRWw7XG4gICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgIGVsLnZvbHVtZSA9IDAuMDU7XG4gICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmR1Y2tUaW1lcik7XG4gICAgdGhpcy5kdWNrVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7IGVsLnZvbHVtZSA9IDAuMjQ7IH0sIG1zKTtcbiAgfVxuICBwcml2YXRlIGR1Y2tUaW1lciA9IDA7XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSwgdm9sdW1lID0gMC43KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMuY3R4KSByZXR1cm47XG4gICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBjb25zdCBidWYgPSB0aGlzLmJ1ZmZlcnMuZ2V0KG5hbWUpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBnYWluLmdhaW4udmFsdWUgPSB2b2x1bWU7XG4gICAgICBzcmMuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdCh0aGlzLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzcmMuc3RhcnQoMCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmVcbiAgICB9XG4gIH1cbn1cbiIsICJjb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2V0dGluZyhrZXk6IHN0cmluZyk6IFByb21pc2U8c3RyaW5nIHwgbnVsbD4ge1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uZ2V0SXRlbSkge1xuICAgICAgY29uc3QgdmFsID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXRJdGVtKGtleSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICBpZiAodmFsICE9PSBudWxsKSByZXR1cm4gdmFsO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlIHBsYXRmb3JtIHN0b3JhZ2UgZXJyb3JzXG4gIH1cbiAgdHJ5IHtcbiAgICByZXR1cm4gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KSA/PyBudWxsO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU2V0dGluZyhrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBtZW1vcnlGYWxsYmFjay5zZXQoa2V5LCB2YWx1ZSk7XG4gIHRyeSB7XG4gICAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlPy5zZXRJdGVtKSB7XG4gICAgICBhd2FpdCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBpZ25vcmVcbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHZhbHVlKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSBmYWxsYmFjayBhbHJlYWR5IHN0b3JlZCBpbiBtZW1vcnlGYWxsYmFja1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUVBLFFBQU1BLFdBQVUsTUFBTTtBQUNwQixZQUFNLFNBQVMsQ0FBQyxTQUFTLFFBQVEsT0FBTyxPQUFPO0FBQy9DLFlBQU0sYUFBYSxDQUFDLFNBQVMsUUFBUSxPQUFPLFNBQVMsV0FBVyxTQUFTLFNBQVMsVUFBVSxRQUFRLFVBQVU7QUFDOUcsWUFBTSxTQUFTLENBQUMsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUNwQyxZQUFNLE9BQU8sSUFBSSxZQUFZLElBQUksU0FBUyxJQUFJLE9BQU8sSUFBSSxlQUFlO0FBQ3hFLFlBQU0sYUFBYSxvQkFBSSxJQUFJLENBQUMsR0FBRyxHQUFHLEdBQUcsRUFBRSxDQUFDO0FBR3hDLFlBQU0sS0FBSztBQUFBLFFBQUMsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFDaEYsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQ3RFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUN0RSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FBQUEsUUFBRSxDQUFDLElBQUcsQ0FBQztBQUFBLFFBQUUsQ0FBQyxJQUFHLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FBQUEsUUFBRSxDQUFDLElBQUcsQ0FBQztBQUFBLFFBQUUsQ0FBQyxJQUFHLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFDN0UsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsTUFBQztBQUNsQyxZQUFNLE9BQU8sb0JBQUksSUFBSSxDQUFDLE9BQU0sT0FBTSxPQUFNLE9BQU0sT0FBTSxPQUFNLFFBQU8sTUFBTSxDQUFDO0FBQ3hFLGVBQVMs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QUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sS0FBSSxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLEtBQUksUUFBTyxJQUFHLFFBQU8sUUFBTyxJQUFHLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLE1BQUssUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sS0FBSSxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sS0FBSSxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxLQUFJLFFBQU8sUUFBTyxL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QUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFckMsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRUwsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVyQyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFTCxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRXJDLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVMLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFckMsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRUwsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLElBQUksQ0FBQztBQUFBLEVBQUcsQ0FBQyxJQUFJLENBQUM7QUFBQSxFQUFHLENBQUMsSUFBSSxDQUFDO0FBQUE7QUFBQSxFQUV4QyxDQUFDLElBQUksQ0FBQztBQUFBO0FBQUEsRUFFTixDQUFDLElBQUksQ0FBQztBQUFBLEVBQUcsQ0FBQyxJQUFJLENBQUM7QUFBQSxFQUFHLENBQUMsSUFBSSxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENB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QVc7QUFDWCxRQUFNLFFBQVEsV0FBVztBQUN6QixNQUFJLEtBQUssY0FBQUEsUUFBRSxRQUFRLENBQUMsR0FBRyxHQUFHLEdBQUcsQ0FBQyxFQUFFLElBQUksQ0FBQyxPQUFPLEVBQUUsTUFBTSxHQUFHLE1BQU0sTUFBTSxjQUFBQSxRQUFFLE9BQU8sQ0FBQyxDQUFDLEVBQUUsRUFBRSxDQUFDO0FBQ25GLFlBQVU7QUFDVixVQUFRLElBQUk7QUFFWixRQUFNLFFBQVEsSUFBVSxhQUFNO0FBQzlCLFdBQVMsUUFBUSxNQUFjO0FBQzdCLDBCQUFzQixPQUFPO0FBQzdCLFVBQU0sT0FBTyxJQUFJO0FBQ2pCLFVBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxTQUFTLEdBQUcsSUFBSTtBQUMxQyxtQkFBZSxFQUFFO0FBQ2pCLFlBQVEsT0FBTztBQUFBLEVBQ2pCO0FBQ0Esd0JBQXNCLE9BQU87QUFDL0I7QUFFQSxLQUFLLEVBQUUsTUFBTSxDQUFDLFFBQVE7QUFDcEIsVUFBUSxNQUFNLDZCQUE2QixHQUFHO0FBQ2hELENBQUM7IiwKICAibmFtZXMiOiBbIkVuZ2luZSIsICJnIiwgIm9jYyIsICJkb0FsbDYiLCAibGVmdCIsICJBSSIsICJFIiwgInJhbmRvbUdhbWUiLCAiZyIsICJUSFJFRSIsICJnIiwgInNjcmVlbiIsICJFIiwgIkFJIiwgIlRIUkVFIiwgIlIiLCAiZyIsICJjYW52YXMiLCAibG9hZGVyIiwgImYiLCAidW5pdHMiLCAidGV4IiwgImJvYXJkU3JjIiwgImciLCAib25UaHJvdyIsICJFIiwgIkUiLCAicGllY2VJZCJdCn0K
