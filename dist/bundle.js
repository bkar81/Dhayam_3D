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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2RoYXlhbTJkL2VuZ2luZS5qcyIsICIuLi9zcmMvZGhheWFtMmQvYWkuanMiLCAiLi4vc3JjL21haW4udHMiLCAiLi4vc3JjL3J1bGVzLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvYWkudHMiLCAiLi4vc3JjL3NjZW5lM2QudHMiLCAiLi4vc3JjL2dlbWNvaW4udHMiLCAiLi4vc3JjL2JvYXJkLnRzIiwgIi4uL3NyYy91aS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyIvKiBDb3BpZWQgdW5jaGFuZ2VkIGZyb20gdGhlIDJEIERoYXlhbSBnYW1lIChnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0sIHNyYy9lbmdpbmUuanMpIHNvIGJvdGggZ2FtZXMgZm9sbG93IGV4YWN0bHkgdGhlIHNhbWUgcnVsZXMuICovXG4vKiA9PT09PSBEaGF5YW0gcnVsZXMgZW5naW5lIChwdXJlLCBubyBET00pID09PT09ICovXG5jb25zdCBFbmdpbmUgPSAoKCkgPT4ge1xuICBjb25zdCBDT0xPUlMgPSBbJ2FtYmVyJywgJ2JsdWUnLCAncmVkJywgJ2dyZWVuJ107ICAgICAvLyBkZWZhdWx0IGNvaW4gY29sb3VyIHBlciBzZWF0IGs6IDAgYm90dG9tLCAxIGxlZnQsIDIgdG9wLCAzIHJpZ2h0ICh0dXJuIG9yZGVyKVxuICBjb25zdCBBTExfQ09MT1JTID0gWydhbWJlcicsICdibHVlJywgJ3JlZCcsICdncmVlbicsICdkaWFtb25kJywgJ3BlYXJsJywgJ2JsYWNrJywgJ3Zpb2xldCcsICdwaW5rJywgJ2xhdmVuZGVyJ107XG4gIGNvbnN0IFRIUk9XUyA9IFsxLCAyLCAzLCA0LCA1LCA2LCAxMl07XG4gIGNvbnN0IEJBU0UgPSAtMSwgTEFTVF9MT09QID0gNTEsIFBPSU5UOSA9IDU3LCBET05FID0gNTgsIEhPTUVfQ09MX0VORCA9IDQ7XG4gIGNvbnN0IEVYVFJBX1JPTEwgPSBuZXcgU2V0KFsxLCA1LCA2LCAxMl0pO1xuXG4gIC8vIE9yYW5nZS9nb2xkIChib3R0b20pIHBhdGgsIHN0ZXBzIDAuLjUxIGFzIFtjb2wscm93XVxuICBjb25zdCBQMCA9IFtbNiw4XSxbNiw5XSxbNiwxMF0sWzYsMTFdLFs2LDEyXSxbNSwxMl0sWzUsMTFdLFs1LDEwXSxbNSw5XSxbNSw4XSxbNCw4XSxcbiAgICBbNCw3XSxbMyw3XSxbMiw3XSxbMSw3XSxbMCw3XSxbMCw2XSxbMCw1XSxbMSw1XSxbMiw1XSxbMyw1XSxbNCw1XSxbNCw0XSxcbiAgICBbNSw0XSxbNSwzXSxbNSwyXSxbNSwxXSxbNSwwXSxbNiwwXSxbNywwXSxbNywxXSxbNywyXSxbNywzXSxbNyw0XSxbOCw0XSxcbiAgICBbOCw1XSxbOSw1XSxbMTAsNV0sWzExLDVdLFsxMiw1XSxbMTIsNl0sWzEyLDddLFsxMSw3XSxbMTAsN10sWzksN10sWzgsN10sWzgsOF0sXG4gICAgWzcsOF0sWzcsOV0sWzcsMTBdLFs3LDExXSxbNywxMl1dO1xuICBjb25zdCBTQUZFID0gbmV3IFNldChbJzQsNCcsJzgsNCcsJzQsOCcsJzgsOCcsJzYsMCcsJzAsNicsJzEyLDYnLCc2LDEyJ10pO1xuICBmdW5jdGlvbiByb3RDZWxsKGMsIHIsIGspIHsgZm9yIChsZXQgaSA9IDA7IGkgPCBrOyBpKyspIHsgY29uc3QgdCA9IGM7IGMgPSAxMiAtIHI7IHIgPSB0OyB9IHJldHVybiBbYywgcl07IH1cbiAgY29uc3QgQ0VMTCA9IENPTE9SUy5tYXAoKF8sIGspID0+IFAwLm1hcCgoW2MsIHJdKSA9PiByb3RDZWxsKGMsIHIsIGspKSk7XG4gIGNvbnN0IGNlbGxLZXkgPSAoaywgc3RlcCkgPT4gQ0VMTFtrXVtzdGVwXS5qb2luKCcsJyk7XG4gIGNvbnN0IGlzU2FmZVN0ZXAgPSAoaywgc3RlcCkgPT4gU0FGRS5oYXMoY2VsbEtleShrLCBzdGVwKSk7XG4gIGNvbnN0IG9uTG9vcCA9IHMgPT4gcyA+PSAwICYmIHMgPD0gTEFTVF9MT09QO1xuXG4gIGNvbnN0IGNsb25lID0gbyA9PiBKU09OLnBhcnNlKEpTT04uc3RyaW5naWZ5KG8pKTtcbiAgY29uc3QgZW1wdHlUYWxseSA9ICgpID0+ICh7MTowLDI6MCwzOjAsNDowLDU6MCw2OjAsMTI6MH0pO1xuICBjb25zdCB0YWxseVRvdGFsID0gdCA9PiBUSFJPV1MucmVkdWNlKChhLCB2KSA9PiBhICsgdFt2XSwgMCk7XG4gIGNvbnN0IGNvbWJvS2V5ID0gYyA9PiBjLnNsaWNlKCkuc29ydCgoYSwgYikgPT4gYSAtIGIpLmpvaW4oJysnKTtcblxuICBmdW5jdGlvbiBuZXdHYW1lKHNlYXRzKSB7XG4gICAgY29uc3QgcGxheWVycyA9IHNlYXRzLm1hcChzID0+ICh7IHNlYXQ6IHMuc2VhdCwgY29sb3I6IHMuY29sb3IgfHwgQ09MT1JTW3Muc2VhdF0sIG5hbWU6IHMubmFtZSwgYXV0bzogISFzLmF1dG8sXG4gICAgICBjb2luczogW0JBU0UsQkFTRSxCQVNFLEJBU0UsQkFTRSxCQVNFXSwgcGFpcjogWy0xLC0xLC0xLC0xLC0xLC0xXSwgb3BlbmVkOiBmYWxzZSwgc3RydWNrOiBmYWxzZSwgcmFuazogbnVsbCB9KSk7XG4gICAgcGxheWVycy5zb3J0KChhLCBiKSA9PiBhLnNlYXQgLSBiLnNlYXQpO1xuICAgIHJldHVybiB7IHBsYXllcnMsIHR1cm46IDAsIHBoYXNlOiAncm9sbCcsIHRhbGx5OiBlbXB0eVRhbGx5KCksIHJvdW5kOiBbXSwgYm9udXM6IDAsXG4gICAgICBmb3JiaWRkZW46IFtdLCBzdHJpa2VzOiBbXSwgaGlzdG9yeTogW10sIHJlZG86IFtdLCByYW5rczogW10sIG92ZXI6IGZhbHNlLFxuICAgICAgbXNnOiBgJHtwbGF5ZXJzWzBdLm5hbWV9OiByb2xsIHRoZSBkaGF5YWthdHRhaWAsIGxhc3RSb2xsOiBudWxsIH07XG4gIH1cbiAgY29uc3QgY3VyID0gZyA9PiBnLnBsYXllcnNbZy50dXJuXTtcbiAgY29uc3Qgc25hcCA9IGcgPT4gY2xvbmUoeyBwbGF5ZXJzOiBnLnBsYXllcnMsIHRhbGx5OiBnLnRhbGx5LCBib251czogZy5ib251cywgcGhhc2U6IGcucGhhc2UsIHJhbmtzOiBnLnJhbmtzLCBvdmVyOiBnLm92ZXIsIG1zZzogZy5tc2csIHN0cmlrZXM6IGcuc3RyaWtlcyB9KTtcbiAgZnVuY3Rpb24gcmVzdG9yZShnLCBzKSB7IE9iamVjdC5hc3NpZ24oZywgY2xvbmUocykpOyB9XG5cbiAgLy8gLS0tLS0tLS0tLSB1bml0cyAtLS0tLS0tLS0tXG4gIGNvbnN0IGlzU2luZ2xlID0gKHAsIGkpID0+ICFwLnBhaXIgfHwgcC5wYWlyW2ldIDwgMDtcbiAgZnVuY3Rpb24gc2luZ2xlc0F0KHAsIHN0ZXApIHsgY29uc3QgciA9IFtdOyBwLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHsgaWYgKGMgPT09IHN0ZXAgJiYgaXNTaW5nbGUocCwgaSkpIHIucHVzaChpKTsgfSk7IHJldHVybiByOyB9XG4gIGZ1bmN0aW9uIGpvZHVzQXQocCwgc3RlcCkgeyBjb25zdCByID0gW107IHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4geyBpZiAoYyA9PT0gc3RlcCAmJiAhaXNTaW5nbGUocCwgaSkgJiYgcC5wYWlyW2ldID4gaSkgci5wdXNoKFtpLCBwLnBhaXJbaV1dKTsgfSk7IHJldHVybiByOyB9XG4gIGZ1bmN0aW9uIGpvZHVzT2YocCkgeyBjb25zdCByID0gW107IHAuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4geyBpZiAoIWlzU2luZ2xlKHAsIGkpICYmIHAucGFpcltpXSA+IGkpIHIucHVzaCh7IHN0ZXA6IGMsIGE6IGksIGI6IHAucGFpcltpXSB9KTsgfSk7IHJldHVybiByOyB9XG5cbiAgLy8gLS0tLS0tLS0tLSBzaW5nbGUtY29pbiBtb3ZlcyAtLS0tLS0tLS0tXG4gIGZ1bmN0aW9uIGxlZ2FsTW92ZXNGb3IocCwgdCwgZm9yYmlkZGVuKSB7XG4gICAgY29uc3QgcmVzID0gW10sIHNlZW4gPSBuZXcgU2V0KCk7XG4gICAgY29uc3QgaW5CYXNlID0gcC5jb2lucy5zb21lKGMgPT4gYyA9PT0gQkFTRSk7XG4gICAgcC5jb2lucy5mb3JFYWNoKChzLCBpKSA9PiB7XG4gICAgICBpZiAoIWlzU2luZ2xlKHAsIGkpIHx8IHNlZW4uaGFzKHMpKSByZXR1cm47IHNlZW4uYWRkKHMpO1xuICAgICAgbGV0IHRvID0gbnVsbDtcbiAgICAgIGlmIChzID09PSBCQVNFKSB7IGlmICh0ID09PSAxIHx8IHQgPT09IDUpIHRvID0gMDsgfVxuICAgICAgZWxzZSBpZiAocyA8IERPTkUpIHtcbiAgICAgICAgaWYgKHQgPT09IDEgJiYgaW5CYXNlKSByZXR1cm47ICAgICAgICAgICAgICAgICAgIC8vIGRoYXlhbSBnb2VzIHRvIHRoZSBiYXNlIGNvaW5zIGZpcnN0XG4gICAgICAgIGNvbnN0IG4gPSBzICsgdDtcbiAgICAgICAgaWYgKG4gPD0gRE9ORSAmJiAocC5zdHJ1Y2sgfHwgbiA8PSBMQVNUX0xPT1ApKSB0byA9IG47XG4gICAgICB9XG4gICAgICBpZiAodG8gPT09IG51bGwpIHJldHVybjtcbiAgICAgIGlmIChmb3JiaWRkZW4gJiYgZm9yYmlkZGVuLmluY2x1ZGVzKGAke3N9OiR7dH1gKSkgcmV0dXJuO1xuICAgICAgcmVzLnB1c2goeyBraW5kOiAnbW92ZScsIGZyb206IHMsIHRvLCB0IH0pO1xuICAgIH0pO1xuICAgIHJldHVybiByZXM7XG4gIH1cbiAgZnVuY3Rpb24gY2FuQWxsNihwLCB0YWxseSkgeyByZXR1cm4gcC5jb2lucy5ldmVyeShjID0+IGMgPT09IEJBU0UpICYmIHRhbGx5WzFdID4gMCAmJiB0YWxseVs1XSA+IDA7IH1cblxuICAvLyAtLS0tLS0tLS0tIGpvZHUgLS0tLS0tLS0tLVxuICAvLyBzdGFydGluZyBwb2ludHMgZm9yIGEgam9kdSBtb3ZlOiBleGlzdGluZyBqb2R1cywgb3IgMisgc2luZ2xlIGNvaW5zIG9uIHRoZSBzYW1lIGhvbWUtY29sdW1uIHNxdWFyZVxuICBmdW5jdGlvbiBqb2R1U291cmNlcyhwKSB7XG4gICAgY29uc3Qgc3JjID0gbmV3IE1hcCgpOyAgIC8vIHN0ZXAgLT4gJ2pvZHUnIHwgJ2Zvcm0nXG4gICAgam9kdXNPZihwKS5mb3JFYWNoKGogPT4geyBpZiAoai5zdGVwIDwgRE9ORSkgc3JjLnNldChqLnN0ZXAsICdqb2R1Jyk7IH0pO1xuICAgIGZvciAobGV0IHMgPSAwOyBzIDw9IEhPTUVfQ09MX0VORDsgcysrKSBpZiAoIXNyYy5oYXMocykgJiYgc2luZ2xlc0F0KHAsIHMpLmxlbmd0aCA+PSAyKSBzcmMuc2V0KHMsICdmb3JtJyk7XG4gICAgcmV0dXJuIHNyYztcbiAgfVxuICAvLyBldmVyeSBzdWItbXVsdGlzZXQgb2YgdGhlIHRhbGx5IHdpdGggYW4gZXZlbiB0b3RhbCAobm8gMXMgd2hpbGUgY29pbnMgd2FpdCBpbiB0aGUgY2VudHJlKVxuICBmdW5jdGlvbiBldmVuQ29tYm9zKHRhbGx5LCBub09uZXMpIHtcbiAgICBjb25zdCB2YWxzID0gVEhST1dTLmZpbHRlcih2ID0+IHRhbGx5W3ZdID4gMCAmJiAhKG5vT25lcyAmJiB2ID09PSAxKSksIG91dCA9IFtdO1xuICAgIChmdW5jdGlvbiByZWMoaSwgYWNjLCBzdW0pIHtcbiAgICAgIGlmIChpID09PSB2YWxzLmxlbmd0aCkgeyBpZiAoYWNjLmxlbmd0aCAmJiBzdW0gJSAyID09PSAwKSBvdXQucHVzaChhY2Muc2xpY2UoKSk7IHJldHVybjsgfVxuICAgICAgY29uc3QgdiA9IHZhbHNbaV07XG4gICAgICBmb3IgKGxldCBuID0gMDsgbiA8PSB0YWxseVt2XTsgbisrKSB7IGZvciAobGV0IGsgPSAwOyBrIDwgbjsgaysrKSBhY2MucHVzaCh2KTsgcmVjKGkgKyAxLCBhY2MsIHN1bSArIHYgKiBuKTsgZm9yIChsZXQgayA9IDA7IGsgPCBuOyBrKyspIGFjYy5wb3AoKTsgfVxuICAgIH0pKDAsIFtdLCAwKTtcbiAgICByZXR1cm4gb3V0O1xuICB9XG4gIGZ1bmN0aW9uIGpvZHVUYXJnZXQocCwgZnJvbSwgY29tYm8pIHtcbiAgICBjb25zdCBoID0gY29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCkgLyAyOyBjb25zdCB0byA9IGZyb20gKyBoO1xuICAgIGlmICh0byA+IERPTkUpIHJldHVybiBudWxsOyBpZiAoIXAuc3RydWNrICYmIHRvID4gTEFTVF9MT09QKSByZXR1cm4gbnVsbDsgcmV0dXJuIHRvO1xuICB9XG4gIGZ1bmN0aW9uIGxlZ2FsSm9kdU1vdmVzKHAsIHRhbGx5LCBmb3JiaWRkZW4sIG9ubHlGcm9tKSB7XG4gICAgY29uc3QgcmVzID0gW107IGNvbnN0IHNyYyA9IGpvZHVTb3VyY2VzKHApOyBpZiAoIXNyYy5zaXplKSByZXR1cm4gcmVzO1xuICAgIGNvbnN0IGluQmFzZSA9IHAuY29pbnMuc29tZShjID0+IGMgPT09IEJBU0UpO1xuICAgIGNvbnN0IGNvbWJvcyA9IGV2ZW5Db21ib3ModGFsbHksIGluQmFzZSk7XG4gICAgc3JjLmZvckVhY2goKGtpbmQsIGZyb20pID0+IHtcbiAgICAgIGlmIChvbmx5RnJvbSAhPT0gdW5kZWZpbmVkICYmIG9ubHlGcm9tICE9PSBmcm9tKSByZXR1cm47XG4gICAgICBjb21ib3MuZm9yRWFjaChjb21ibyA9PiB7XG4gICAgICAgIGNvbnN0IHRvID0gam9kdVRhcmdldChwLCBmcm9tLCBjb21ibyk7IGlmICh0byA9PT0gbnVsbCkgcmV0dXJuO1xuICAgICAgICBpZiAoZm9yYmlkZGVuICYmIGZvcmJpZGRlbi5pbmNsdWRlcyhgSiR7ZnJvbX06JHtjb21ib0tleShjb21ibyl9YCkpIHJldHVybjtcbiAgICAgICAgcmVzLnB1c2goeyBraW5kOiAnam9kdScsIGZyb20sIHRvLCBjb21ibywgZm9ybToga2luZCA9PT0gJ2Zvcm0nIH0pO1xuICAgICAgfSk7XG4gICAgfSk7XG4gICAgcmV0dXJuIHJlcztcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gc3RyaWtlIHJlc29sdXRpb24gLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBzdHJpa2VWaWN0aW1zKGcsIHAsIHRvLCBtb3ZlcklzSm9kdSkge1xuICAgIGlmICh0byA9PT0gUE9JTlQ5KSB7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIERva2t1OiBvbmUgc2hhcmVkIHNwb3QgZm9yIGV2ZXJ5b25lLCBubyBzaGVsdGVyXG4gICAgICBjb25zdCBvY2MgPSBbXTtcbiAgICAgIGcucGxheWVycy5mb3JFYWNoKChxLCBwaSkgPT4geyBpZiAocS5zZWF0ID09PSBwLnNlYXQpIHJldHVybjtcbiAgICAgICAgcS5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4geyBpZiAoYyA9PT0gUE9JTlQ5ICYmIChtb3ZlcklzSm9kdSB8fCBpc1NpbmdsZShxLCBjaSkpKSBvY2MucHVzaCh7IHBpLCBjaSwgam9kdTogIWlzU2luZ2xlKHEsIGNpKSB9KTsgfSk7IH0pO1xuICAgICAgcmV0dXJuIG9jYztcbiAgICB9XG4gICAgaWYgKCFvbkxvb3AodG8pIHx8IGlzU2FmZVN0ZXAocC5zZWF0LCB0bykpIHJldHVybiBbXTtcbiAgICBjb25zdCBrZXkgPSBjZWxsS2V5KHAuc2VhdCwgdG8pO1xuICAgIGNvbnN0IG9jYyA9IFtdOyAgIC8vIHtwaSwgY2ksIGpvZHV9XG4gICAgZy5wbGF5ZXJzLmZvckVhY2goKHEsIHBpKSA9PiB7IGlmIChxLnNlYXQgPT09IHAuc2VhdCkgcmV0dXJuO1xuICAgICAgcS5jb2lucy5mb3JFYWNoKChjLCBjaSkgPT4geyBpZiAob25Mb29wKGMpICYmIGNlbGxLZXkocS5zZWF0LCBjKSA9PT0ga2V5KSBvY2MucHVzaCh7IHBpLCBjaSwgam9kdTogIWlzU2luZ2xlKHEsIGNpKSB9KTsgfSk7IH0pO1xuICAgIGlmICghb2NjLmxlbmd0aCkgcmV0dXJuIFtdO1xuICAgIGNvbnN0IG9wcEpvZHUgPSBvY2Muc29tZShvID0+IG8uam9kdSk7XG4gICAgaWYgKG1vdmVySXNKb2R1KSByZXR1cm4gb3BwSm9kdSA/IG9jYyA6IG9jYy5maWx0ZXIobyA9PiAhby5qb2R1KTtcbiAgICBpZiAob3BwSm9kdSkgcmV0dXJuIFtdOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgLy8gYSBzaW5nbGUgY29pbiBjYW5ub3Qgc3RyaWtlIHVuZGVyIGEgam9kdSdzIHNoZWx0ZXJcbiAgICByZXR1cm4gb2NjOyAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIG93biBqb2R1IGhlcmUgb3Igbm8gam9kdTogc3RyaWtlIGFsbCBzaW5nbGVzXG4gIH1cbiAgZnVuY3Rpb24gYXBwbHlTdHJpa2UoZywgdmljdGltcykge1xuICAgIGNvbnN0IHNlYXRzID0gbmV3IFNldCgpLCBvdXQgPSBbXTtcbiAgICB2aWN0aW1zLmZvckVhY2gobyA9PiB7IGNvbnN0IHEgPSBnLnBsYXllcnNbby5waV07IHNlYXRzLmFkZChxLnNlYXQpOyBvdXQucHVzaCh7IHNlYXQ6IHEuc2VhdCwgZnJvbTogcS5jb2luc1tvLmNpXSB9KTtcbiAgICAgIGNvbnN0IHBhcnRuZXIgPSBxLnBhaXJbby5jaV07IHEuY29pbnNbby5jaV0gPSBCQVNFOyBxLnBhaXJbby5jaV0gPSAtMTsgaWYgKHBhcnRuZXIgPj0gMCAmJiBxLnBhaXJbcGFydG5lcl0gPT09IG8uY2kpIHEucGFpcltwYXJ0bmVyXSA9IC0xOyB9KTtcbiAgICByZXR1cm4geyBzdHJ1Y2s6IG91dCwgcGxheWVyczogc2VhdHMuc2l6ZSB9O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBmZWFzaWJpbGl0eTogY2FuIEFMTCB0aHJvd3MgaW4gdGhlIHRhbGx5IGJlIHVzZWQgaW4gc29tZSBvcmRlcj8gLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBmZWFzaWJsZShnKSB7XG4gICAgY29uc3QgcCA9IGN1cihnKTtcbiAgICBjb25zdCBvcHBTaW5nbGVzID0gbmV3IFNldCgpLCBvcHBKb2R1cyA9IG5ldyBTZXQoKTtcbiAgICBnLnBsYXllcnMuZm9yRWFjaChxID0+IHsgaWYgKHEuc2VhdCAhPT0gcC5zZWF0KSBxLmNvaW5zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGlmIChvbkxvb3AoYykgJiYgIWlzU2FmZVN0ZXAocS5zZWF0LCBjKSkgKGlzU2luZ2xlKHEsIGkpID8gb3BwU2luZ2xlcyA6IG9wcEpvZHVzKS5hZGQoY2VsbEtleShxLnNlYXQsIGMpKTsgfSk7IH0pO1xuICAgIGNvbnN0IHN0cmlrZXMgPSAoY2VsbCwgaXNKb2R1KSA9PiBpc0pvZHUgPyAob3BwU2luZ2xlcy5oYXMoY2VsbCkgfHwgb3BwSm9kdXMuaGFzKGNlbGwpKSA6ICghb3BwSm9kdXMuaGFzKGNlbGwpICYmIG9wcFNpbmdsZXMuaGFzKGNlbGwpKTtcbiAgICBjb25zdCBtZW1vID0gbmV3IE1hcCgpOyBsZXQgbm9kZXMgPSAwOyBjb25zdCBMSU1JVCA9IDI1MDAwMDtcbiAgICBmdW5jdGlvbiByZWMoc3QpIHtcbiAgICAgIGlmIChzdC5jb2lucy5ldmVyeShjID0+IGMgPT09IERPTkUpKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGlmICh0YWxseVRvdGFsKHN0LnRhbGx5KSA9PT0gMCkgcmV0dXJuIHRydWU7XG4gICAgICBpZiAoKytub2RlcyA+IExJTUlUKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGNvbnN0IHNpbmcgPSBbXSwgam9kID0gW107XG4gICAgICBzdC5jb2lucy5mb3JFYWNoKChjLCBpKSA9PiB7IGlmIChzdC5wYWlyW2ldIDwgMCkgc2luZy5wdXNoKGMpOyBlbHNlIGlmIChzdC5wYWlyW2ldID4gaSkgam9kLnB1c2goYyk7IH0pO1xuICAgICAgY29uc3Qga2V5ID0gc2luZy5zb3J0KChhLGIpPT5hLWIpLmpvaW4oJywnKSArICcvJyArIGpvZC5zb3J0KChhLGIpPT5hLWIpLmpvaW4oJywnKSArICd8JyArIChzdC5zdHJ1Y2s/MTowKSArICd8JyArIFRIUk9XUy5tYXAodiA9PiBzdC50YWxseVt2XSkuam9pbignLCcpO1xuICAgICAgaWYgKG1lbW8uaGFzKGtleSkpIHJldHVybiBtZW1vLmdldChrZXkpO1xuICAgICAgbGV0IG9rID0gZmFsc2U7XG4gICAgICBjb25zdCBwcCA9IHsgY29pbnM6IHN0LmNvaW5zLCBwYWlyOiBzdC5wYWlyLCBzdHJ1Y2s6IHN0LnN0cnVjaywgc2VhdDogcC5zZWF0IH07XG4gICAgICBpZiAoY2FuQWxsNihwcCwgc3QudGFsbHkpKSB7IGNvbnN0IHQyID0geyAuLi5zdC50YWxseSB9OyB0MlsxXS0tOyB0Mls1XS0tOyBvayA9IHJlYyh7IGNvaW5zOiBbMCwwLDAsMCwwLDBdLCBwYWlyOiBzdC5wYWlyLnNsaWNlKCksIHN0cnVjazogc3Quc3RydWNrLCB0YWxseTogdDIgfSk7IH1cbiAgICAgIGZvciAoY29uc3QgdCBvZiBUSFJPV1MpIHtcbiAgICAgICAgaWYgKG9rKSBicmVhazsgaWYgKCFzdC50YWxseVt0XSkgY29udGludWU7XG4gICAgICAgIGZvciAoY29uc3QgbSBvZiBsZWdhbE1vdmVzRm9yKHBwLCB0LCBnLmZvcmJpZGRlbikpIHtcbiAgICAgICAgICBjb25zdCBjMiA9IHN0LmNvaW5zLnNsaWNlKCk7IGNvbnN0IGNpID0gYzIuZmluZEluZGV4KChjLCBpKSA9PiBjID09PSBtLmZyb20gJiYgc3QucGFpcltpXSA8IDApOyBjMltjaV0gPSBtLnRvO1xuICAgICAgICAgIGNvbnN0IHMyID0gc3Quc3RydWNrIHx8IChvbkxvb3AobS50bykgJiYgIWlzU2FmZVN0ZXAocC5zZWF0LCBtLnRvKSAmJiBzdHJpa2VzKGNlbGxLZXkocC5zZWF0LCBtLnRvKSwgZmFsc2UpKTtcbiAgICAgICAgICBjb25zdCB0MiA9IHsgLi4uc3QudGFsbHkgfTsgdDJbdF0tLTtcbiAgICAgICAgICBpZiAocmVjKHsgY29pbnM6IGMyLCBwYWlyOiBzdC5wYWlyLCBzdHJ1Y2s6IHMyLCB0YWxseTogdDIgfSkpIHsgb2sgPSB0cnVlOyBicmVhazsgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIW9rKSBmb3IgKGNvbnN0IG0gb2YgbGVnYWxKb2R1TW92ZXMocHAsIHN0LnRhbGx5LCBnLmZvcmJpZGRlbikpIHtcbiAgICAgICAgY29uc3QgYzIgPSBzdC5jb2lucy5zbGljZSgpLCBwciA9IHN0LnBhaXIuc2xpY2UoKTtcbiAgICAgICAgbGV0IGEsIGI7XG4gICAgICAgIGlmIChtLmZvcm0pIHsgY29uc3QgcyA9IFtdOyBjMi5mb3JFYWNoKChjLCBpKSA9PiB7IGlmIChjID09PSBtLmZyb20gJiYgcHJbaV0gPCAwICYmIHMubGVuZ3RoIDwgMikgcy5wdXNoKGkpOyB9KTsgW2EsIGJdID0gczsgcHJbYV0gPSBiOyBwcltiXSA9IGE7IH1cbiAgICAgICAgZWxzZSB7IGEgPSBjMi5maW5kSW5kZXgoKGMsIGkpID0+IGMgPT09IG0uZnJvbSAmJiBwcltpXSA+IGkpOyBiID0gcHJbYV07IH1cbiAgICAgICAgYzJbYV0gPSBjMltiXSA9IG0udG87XG4gICAgICAgIGNvbnN0IHMyID0gc3Quc3RydWNrIHx8IChvbkxvb3AobS50bykgJiYgIWlzU2FmZVN0ZXAocC5zZWF0LCBtLnRvKSAmJiBzdHJpa2VzKGNlbGxLZXkocC5zZWF0LCBtLnRvKSwgdHJ1ZSkpO1xuICAgICAgICBjb25zdCB0MiA9IHsgLi4uc3QudGFsbHkgfTsgbS5jb21iby5mb3JFYWNoKHYgPT4gdDJbdl0tLSk7XG4gICAgICAgIGlmIChyZWMoeyBjb2luczogYzIsIHBhaXI6IHByLCBzdHJ1Y2s6IHMyLCB0YWxseTogdDIgfSkpIHsgb2sgPSB0cnVlOyBicmVhazsgfVxuICAgICAgfVxuICAgICAgbWVtby5zZXQoa2V5LCBvayk7IHJldHVybiBvaztcbiAgICB9XG4gICAgcmV0dXJuIHJlYyh7IGNvaW5zOiBwLmNvaW5zLnNsaWNlKCksIHBhaXI6IHAucGFpci5zbGljZSgpLCBzdHJ1Y2s6IHAuc3RydWNrLCB0YWxseTogeyAuLi5nLnRhbGx5IH0gfSk7XG4gIH1cblxuICBmdW5jdGlvbiBhbnlNb3ZlTm93KGcpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpO1xuICAgIGlmIChjYW5BbGw2KHAsIGcudGFsbHkpKSByZXR1cm4gdHJ1ZTtcbiAgICBpZiAoVEhST1dTLnNvbWUodCA9PiBnLnRhbGx5W3RdID4gMCAmJiBsZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKS5sZW5ndGggPiAwKSkgcmV0dXJuIHRydWU7XG4gICAgcmV0dXJuIGxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuKS5sZW5ndGggPiAwO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSByb2xsaW5nIC0tLS0tLS0tLS1cbiAgZnVuY3Rpb24gcm9sbFZhbHVlKHJhbmQgPSBNYXRoLnJhbmRvbSkgeyBjb25zdCBhID0gTWF0aC5mbG9vcihyYW5kKCkgKiA0KSwgYiA9IE1hdGguZmxvb3IocmFuZCgpICogNCk7IHJldHVybiB7IGEsIGIsIHY6IChhICsgYikgPT09IDAgPyAxMiA6IGEgKyBiIH07IH1cbiAgZnVuY3Rpb24gY2FuUm9sbChnKSB7IHJldHVybiAhZy5vdmVyICYmIChnLnBoYXNlID09PSAncm9sbCcgfHwgKGcucGhhc2UgPT09ICdtb3ZlJyAmJiBnLmJvbnVzID4gMCAmJiBnLnJvdW5kLmxlbmd0aCA9PT0gMCkpOyB9XG4gIGZ1bmN0aW9uIGFwcGx5Um9sbChnLCByKSB7XG4gICAgaWYgKCFjYW5Sb2xsKGcpICYmIGcucGhhc2UgIT09ICdyb2xsaW5nJykgdGhyb3cgbmV3IEVycm9yKCdjYW5ub3Qgcm9sbCBub3cnKTtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBjb25zdCBldiA9IFtdO1xuICAgIGlmIChnLnBoYXNlICE9PSAncm9sbGluZycpIHtcbiAgICAgIGlmIChnLnBoYXNlID09PSAnbW92ZScpIHsgZy5ib251cy0tOyBnLmlzQm9udXNSb3VuZCA9IHRydWU7IH0gZWxzZSBnLmlzQm9udXNSb3VuZCA9IGZhbHNlO1xuICAgICAgZy5oaXN0b3J5ID0gW107IGcucmVkbyA9IFtdOyAgICAgICAgICAgICAgICAgICAgLy8gYSByb2xsIGlzIGEgY29tbWl0IHBvaW50XG4gICAgICBnLnBoYXNlID0gJ3JvbGxpbmcnOyBnLnJvdW5kID0gW107XG4gICAgfVxuICAgIGcucm91bmQucHVzaChyLnYpOyBnLmxhc3RSb2xsID0gcjtcbiAgICBpZiAoRVhUUkFfUk9MTC5oYXMoci52KSkgeyBnLm1zZyA9IGAke3Iudn0gXHUyMDE0IHJvbGwgYWdhaW5gOyByZXR1cm4gZXY7IH1cbiAgICBjb25zdCByb3VuZCA9IGcucm91bmQ7IGcucm91bmQgPSBbXTtcbiAgICBpZiAoIXAub3BlbmVkKSB7XG4gICAgICBpZiAocm91bmQuaW5jbHVkZXMoMSkpIHsgcC5vcGVuZWQgPSB0cnVlOyBldi5wdXNoKCdvcGVuZWQnKTsgfVxuICAgICAgZWxzZSB7IGcubXNnID0gYE5vIGRoYXlhbSB0aGlzIHJvdW5kICgke3JvdW5kLmpvaW4oJywgJyl9KSBcdTIwMTQgdGhyb3dzIHdhc3RlZGA7IGV2LnB1c2goJ3dhc3RlZCcpOyByZXR1cm4gZmluaXNoUm91bmRDaGVjayhnLCBldik7IH1cbiAgICB9XG4gICAgcm91bmQuZm9yRWFjaCh2ID0+IGcudGFsbHlbdl0rKyk7XG4gICAgcmV0dXJuIGZpbmlzaFJvdW5kQ2hlY2soZywgZXYpO1xuICB9XG4gIGZ1bmN0aW9uIGZpbmlzaFJvdW5kQ2hlY2soZywgZXYpIHtcbiAgICBnLnBoYXNlID0gJ21vdmUnO1xuICAgIGlmICh0YWxseVRvdGFsKGcudGFsbHkpID09PSAwICYmIGcuYm9udXMgPT09IDApIHsgZy5waGFzZSA9ICdkb25lJzsgaWYgKCFldi5pbmNsdWRlcygnd2FzdGVkJykpIGcubXNnID0gJ1R1cm4gb3ZlciBcdTIwMTQgdGFwIE5leHQnOyByZXR1cm4gZXY7IH1cbiAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA9PT0gMCkgeyBnLm1zZyA9IGBSb2xsIHlvdXIgZXh0cmEgY2hhbmNlICgke2cuYm9udXN9IGxlZnQpYDsgcmV0dXJuIGV2OyB9XG4gICAgaWYgKGZlYXNpYmxlKGcpKSB7IGcubXNnID0gYCR7Y3VyKGcpLm5hbWV9OiBwaWNrIGEgbnVtYmVyLCB0aGVuIGEgY29pbmA7IHJldHVybiBldjsgfVxuICAgIGlmIChnLmlzQm9udXNSb3VuZCAmJiBnLnN0cmlrZXMubGVuZ3RoKSB7XG4gICAgICB3aGlsZSAoZy5zdHJpa2VzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBzID0gZy5zdHJpa2VzLnBvcCgpOyByZXN0b3JlKGcsIHMuc25hcCk7IGcuZm9yYmlkZGVuLnB1c2gocy5rZXkpO1xuICAgICAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA9PT0gMCB8fCBmZWFzaWJsZShnKSkgYnJlYWs7XG4gICAgICB9XG4gICAgICBnLmhpc3RvcnkgPSBbXTsgZy5yZWRvID0gW107IGV2LnB1c2goJ3N0cmlrZVJldmVydGVkJyk7XG4gICAgICBpZiAodGFsbHlUb3RhbChnLnRhbGx5KSA+IDAgJiYgZmVhc2libGUoZykpIHsgZy5waGFzZSA9ICdtb3ZlJzsgZy5tc2cgPSAnVmV0dHVkaGFsIHVuZG9uZTogYWZ0ZXIgdGhlIGV4dHJhIHRocm93LCBub3QgYWxsIHlvdXIgdGhyb3dzIGNvdWxkIGJlIHVzZWQuIENob29zZSBhbm90aGVyIG1vdmUuJzsgcmV0dXJuIGV2OyB9XG4gICAgfVxuICAgIGcudGFsbHkgPSBlbXB0eVRhbGx5KCk7IGcuYm9udXMgPSAwOyBnLnBoYXNlID0gJ2RvbmUnO1xuICAgIGcubXNnID0gJ05vIGxlZ2FsIG1vdmUgXHUyMDE0IHRoZXNlIHRocm93cyBjYW5ub3QgYWxsIGJlIHVzZWQsIHNvIHRoZXkgYXJlIGNhbmNlbGxlZC4gVGFwIE5leHQuJztcbiAgICBldi5wdXNoKCdjYW5jZWxsZWQnKTsgcmV0dXJuIGV2O1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBtb3ZpbmcgLS0tLS0tLS0tLVxuICBmdW5jdGlvbiBsYW5kaW5nKGcsIHAsIGJlZm9yZSwgdG8sIGlzSm9kdSwga2V5LCBldikge1xuICAgIGNvbnN0IHZpY3RpbXMgPSBzdHJpa2VWaWN0aW1zKGcsIHAsIHRvLCBpc0pvZHUpO1xuICAgIGlmICh2aWN0aW1zLmxlbmd0aCkge1xuICAgICAgY29uc3QgciA9IGFwcGx5U3RyaWtlKGcsIHZpY3RpbXMpOyBldi5zdHJ1Y2sgPSByLnN0cnVjazsgZXYuc3RyaWtlUGxheWVycyA9IHIucGxheWVycztcbiAgICAgIHAuc3RydWNrID0gdHJ1ZTsgZy5ib251cyArPSByLnBsYXllcnM7ICAgICAgICAgICAgLy8gb25lIGV4dHJhIHJvbGwgcGVyIG9wcG9uZW50IHN0cnVjayBvbiB0aGlzIHNxdWFyZVxuICAgICAgZy5zdHJpa2VzLnB1c2goeyBzbmFwOiBiZWZvcmUsIGtleSB9KTtcbiAgICB9XG4gIH1cbiAgZnVuY3Rpb24gZG9Nb3ZlKGcsIGZyb20sIHQpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFnLnRhbGx5W3RdKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBtID0gbGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuZmluZCh4ID0+IHguZnJvbSA9PT0gZnJvbSk7IGlmICghbSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgYmVmb3JlID0gc25hcChnKTsgZy5oaXN0b3J5LnB1c2goYmVmb3JlKTsgZy5yZWRvID0gW107XG4gICAgY29uc3QgY2kgPSBwLmNvaW5zLmZpbmRJbmRleCgoYywgaSkgPT4gYyA9PT0gZnJvbSAmJiBpc1NpbmdsZShwLCBpKSk7XG4gICAgcC5jb2luc1tjaV0gPSBtLnRvOyBnLnRhbGx5W3RdLS07XG4gICAgY29uc3QgZXYgPSB7IHR5cGU6ICdtb3ZlJywgc2VhdDogcC5zZWF0LCBmcm9tLCB0bzogbS50bywgdCwgc3RydWNrOiBbXSwgam9kdTogZmFsc2UgfTtcbiAgICBsYW5kaW5nKGcsIHAsIGJlZm9yZSwgbS50bywgZmFsc2UsIGAke2Zyb219OiR7dH1gLCBldik7XG4gICAgaWYgKG0udG8gPT09IERPTkUpIGV2LmZpbmlzaGVkID0gdHJ1ZTtcbiAgICBhZnRlckFjdGlvbihnLCBldik7IHJldHVybiBldjtcbiAgfVxuICBmdW5jdGlvbiBkb0pvZHUoZywgZnJvbSwgY29tYm8pIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBrZXkgPSBjb21ib0tleShjb21ibyk7XG4gICAgY29uc3QgbSA9IGxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuLCBmcm9tKS5maW5kKHggPT4gY29tYm9LZXkoeC5jb21ibykgPT09IGtleSk7IGlmICghbSkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgYmVmb3JlID0gc25hcChnKTsgZy5oaXN0b3J5LnB1c2goYmVmb3JlKTsgZy5yZWRvID0gW107XG4gICAgbGV0IGEsIGI7XG4gICAgaWYgKG0uZm9ybSkgeyBjb25zdCBzID0gc2luZ2xlc0F0KHAsIGZyb20pOyBbYSwgYl0gPSBzOyBwLnBhaXJbYV0gPSBiOyBwLnBhaXJbYl0gPSBhOyB9XG4gICAgZWxzZSB7IFthLCBiXSA9IGpvZHVzQXQocCwgZnJvbSlbMF07IH1cbiAgICBwLmNvaW5zW2FdID0gcC5jb2luc1tiXSA9IG0udG87IGNvbWJvLmZvckVhY2godiA9PiBnLnRhbGx5W3ZdLS0pO1xuICAgIGNvbnN0IGV2ID0geyB0eXBlOiAnbW92ZScsIHNlYXQ6IHAuc2VhdCwgZnJvbSwgdG86IG0udG8sIGNvbWJvLCBzdHJ1Y2s6IFtdLCBqb2R1OiB0cnVlLCBmb3JtZWQ6IG0uZm9ybSB9O1xuICAgIGxhbmRpbmcoZywgcCwgYmVmb3JlLCBtLnRvLCB0cnVlLCBgSiR7ZnJvbX06JHtrZXl9YCwgZXYpO1xuICAgIGlmIChtLnRvID09PSBET05FKSBldi5maW5pc2hlZCA9IHRydWU7XG4gICAgYWZ0ZXJBY3Rpb24oZywgZXYpOyByZXR1cm4gZXY7XG4gIH1cbiAgZnVuY3Rpb24gZG9BbGw2KGcpIHtcbiAgICBjb25zdCBwID0gY3VyKGcpOyBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFjYW5BbGw2KHAsIGcudGFsbHkpKSByZXR1cm4gbnVsbDtcbiAgICBnLmhpc3RvcnkucHVzaChzbmFwKGcpKTsgZy5yZWRvID0gW107XG4gICAgcC5jb2lucyA9IFswLDAsMCwwLDAsMF07IHAucGFpciA9IFstMSwtMSwtMSwtMSwtMSwtMV07IGcudGFsbHlbMV0tLTsgZy50YWxseVs1XS0tO1xuICAgIGNvbnN0IGV2ID0geyB0eXBlOiAnYWxsNicsIHNlYXQ6IHAuc2VhdCB9OyBhZnRlckFjdGlvbihnLCBldik7IHJldHVybiBldjtcbiAgfVxuICBmdW5jdGlvbiBhZnRlckFjdGlvbihnLCBldikge1xuICAgIGNvbnN0IHAgPSBjdXIoZyk7XG4gICAgaWYgKHAuY29pbnMuZXZlcnkoYyA9PiBjID09PSBET05FKSkge1xuICAgICAgcC5yYW5rID0gZy5yYW5rcy5sZW5ndGggKyAxOyBnLnJhbmtzLnB1c2gocC5zZWF0KTsgZy50YWxseSA9IGVtcHR5VGFsbHkoKTsgZy5ib251cyA9IDA7IGcucGhhc2UgPSAnZG9uZSc7IGV2LndvbiA9IHRydWU7XG4gICAgICBjb25zdCBsZWZ0ID0gZy5wbGF5ZXJzLmZpbHRlcihxID0+IHEucmFuayA9PT0gbnVsbCk7XG4gICAgICBpZiAobGVmdC5sZW5ndGggPD0gMSkgeyBsZWZ0LmZvckVhY2gocSA9PiB7IHEucmFuayA9IGcucmFua3MubGVuZ3RoICsgMTsgZy5yYW5rcy5wdXNoKHEuc2VhdCk7IH0pOyBnLm92ZXIgPSB0cnVlOyBnLm1zZyA9IGAke3AubmFtZX0gZmluaXNoZXMhIEdhbWUgb3Zlci5gOyB9XG4gICAgICBlbHNlIGcubXNnID0gYCR7cC5uYW1lfSBmaW5pc2hlcyBpbiBwb3NpdGlvbiAke3AucmFua30hIFRhcCBOZXh0LmA7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGxlZnQgPSB0YWxseVRvdGFsKGcudGFsbHkpO1xuICAgIGlmIChsZWZ0ID09PSAwICYmIGcuYm9udXMgPT09IDApIHsgZy5waGFzZSA9ICdkb25lJzsgZy5tc2cgPSAnQWxsIHRocm93cyB1c2VkIFx1MjAxNCB0YXAgTmV4dCc7IH1cbiAgICBlbHNlIGlmIChsZWZ0ID09PSAwKSBnLm1zZyA9IGBcdTBCQjVcdTBCQzZcdTBCOUZcdTBCQ0RcdTBCOUZcdTBCQzEhIFRocm93IHlvdXIgZXh0cmEgdHVybiAoJHtnLmJvbnVzfSlgO1xuICAgIGVsc2UgaWYgKCFhbnlNb3ZlTm93KGcpKSBnLm1zZyA9IGcuYm9udXMgPiAwID8gYFJvbGwgeW91ciBleHRyYSBjaGFuY2UgZmlyc3QgKCR7Zy5ib251c30pYCA6ICdUaGlzIG9yZGVyIGxlYXZlcyBhIHRocm93IHVudXNhYmxlIFx1MjAxNCB0YXAgVW5kbyBhbmQgdHJ5IGFub3RoZXIgb3JkZXInO1xuICAgIGVsc2UgZy5tc2cgPSBnLmJvbnVzID4gMCA/IGBcdTBCQjVcdTBCQzZcdTBCOUZcdTBCQ0RcdTBCOUZcdTBCQzEhICR7Zy5ib251c30gZXh0cmEgdGhyb3cke2cuYm9udXMgPiAxID8gJ3MnIDogJyd9IHdhaXRpbmcgXHUyMDE0IHVzZSB5b3VyIHRocm93cyBvciByb2xsYCA6ICdQaWNrIGEgbnVtYmVyLCB0aGVuIGEgY29pbic7XG4gIH1cbiAgZnVuY3Rpb24gdW5kbyhnKSB7IGlmICghZy5oaXN0b3J5Lmxlbmd0aCkgcmV0dXJuIGZhbHNlOyBnLnJlZG8ucHVzaChzbmFwKGcpKTsgcmVzdG9yZShnLCBnLmhpc3RvcnkucG9wKCkpOyByZXR1cm4gdHJ1ZTsgfVxuICBmdW5jdGlvbiByZWRvKGcpIHsgaWYgKCFnLnJlZG8ubGVuZ3RoKSByZXR1cm4gZmFsc2U7IGcuaGlzdG9yeS5wdXNoKHNuYXAoZykpOyByZXN0b3JlKGcsIGcucmVkby5wb3AoKSk7IHJldHVybiB0cnVlOyB9XG4gIGZ1bmN0aW9uIGNhbk5leHQoZykgeyByZXR1cm4gIWcub3ZlciAmJiBnLnBoYXNlID09PSAnZG9uZScgJiYgZy5yb3VuZC5sZW5ndGggPT09IDA7IH1cbiAgZnVuY3Rpb24gbmV4dChnKSB7XG4gICAgaWYgKCFjYW5OZXh0KGcpKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbiA9IGcucGxheWVycy5sZW5ndGg7IGxldCBpID0gZy50dXJuO1xuICAgIGRvIHsgaSA9IChpICsgMSkgJSBuOyB9IHdoaWxlIChnLnBsYXllcnNbaV0ucmFuayAhPT0gbnVsbCk7XG4gICAgZy50dXJuID0gaTsgZy5waGFzZSA9ICdyb2xsJzsgZy50YWxseSA9IGVtcHR5VGFsbHkoKTsgZy5ib251cyA9IDA7IGcucm91bmQgPSBbXTtcbiAgICBnLmZvcmJpZGRlbiA9IFtdOyBnLnN0cmlrZXMgPSBbXTsgZy5oaXN0b3J5ID0gW107IGcucmVkbyA9IFtdO1xuICAgIGcubXNnID0gYCR7Y3VyKGcpLm5hbWV9OiByb2xsIHRoZSBkaGF5YWthdHRhaWA7IHJldHVybiB0cnVlO1xuICB9XG4gIGZ1bmN0aW9uIG1pZ3JhdGUoZykgeyBnLnBsYXllcnMuZm9yRWFjaChwID0+IHsgaWYgKCFwLnBhaXIpIHAucGFpciA9IFstMSwtMSwtMSwtMSwtMSwtMV07IH0pOyByZXR1cm4gZzsgfVxuXG4gIHJldHVybiB7IENPTE9SUywgQUxMX0NPTE9SUywgVEhST1dTLCBCQVNFLCBMQVNUX0xPT1AsIFBPSU5UOSwgRE9ORSwgSE9NRV9DT0xfRU5ELCBDRUxMLCBTQUZFLCBQMCwgcm90Q2VsbCwgY2VsbEtleSwgaXNTYWZlU3RlcCxcbiAgICBuZXdHYW1lLCBjdXIsIGxlZ2FsTW92ZXNGb3IsIGxlZ2FsSm9kdU1vdmVzLCBqb2R1U291cmNlcywgZXZlbkNvbWJvcywgY29tYm9LZXksIGNhbkFsbDYsIGZlYXNpYmxlLCBhbnlNb3ZlTm93LFxuICAgIHJvbGxWYWx1ZSwgY2FuUm9sbCwgYXBwbHlSb2xsLCBkb01vdmUsIGRvSm9kdSwgZG9BbGw2LCB1bmRvLCByZWRvLCBjYW5OZXh0LCBuZXh0LCB0YWxseVRvdGFsLCBpc1NpbmdsZSwgc2luZ2xlc0F0LCBqb2R1c0F0LCBqb2R1c09mLFxuICAgIHN0cmlrZVZpY3RpbXMsIGNsb25lLCBtaWdyYXRlIH07XG59KSgpO1xuaWYgKHR5cGVvZiBtb2R1bGUgIT09ICd1bmRlZmluZWQnKSBtb2R1bGUuZXhwb3J0cyA9IEVuZ2luZTtcbiIsICIvKiBDb3BpZWQgdW5jaGFuZ2VkIGZyb20gdGhlIDJEIERoYXlhbSBnYW1lIChnaXRodWIuY29tL2JrYXI4MS9EaGF5YW0sIHNyYy9haS5qcyk6IGNvbXB1dGVyIHBsYXllciArIHJhbmRvbSBib2FyZC4gKi9cbi8qID09PT09IERoYXlhbSBjb21wdXRlciBwbGF5ZXIgKyByYW5kb20gYm9hcmQgKHB1cmUsIHVzZXMgRW5naW5lKSA9PT09PSAqL1xuY29uc3QgQUkgPSAoKEUpID0+IHtcbiAgY29uc3Qgb25Mb29wID0gcyA9PiBzID49IDAgJiYgcyA8PSBFLkxBU1RfTE9PUDtcbiAgY29uc3QgcHJvZ3Jlc3MgPSBzID0+IChzID09PSBFLkJBU0UgPyAtMSA6IHMpO1xuXG4gIC8vIC0tLS0tLS0tLS0gcmFuZG9tIGJvYXJkOiByZWFsLWxvb2tpbmcgcG9zaXRpb24sIG5vYm9keSBoYXMgZG9uZSBhIFZldHR1ZGhhbCB5ZXQgLS0tLS0tLS0tLVxuICBmdW5jdGlvbiByYW5kb21HYW1lKHNlYXRzLCByYW5kID0gTWF0aC5yYW5kb20pIHtcbiAgICBjb25zdCBnID0gRS5uZXdHYW1lKHNlYXRzKTtcbiAgICBjb25zdCB0YWtlbiA9IG5ldyBNYXAoKTsgICAgICAgICAgICAgICAgICAgICAgICAgLy8gY2VsbEtleSAtPiBzZWF0IChwbGFpbiBzcXVhcmVzIG9ubHkpXG4gICAgZy5wbGF5ZXJzLmZvckVhY2gocCA9PiB7XG4gICAgICBwLnN0cnVjayA9IGZhbHNlO1xuICAgICAgcC5vcGVuZWQgPSByYW5kKCkgPCAwLjk7XG4gICAgICBpZiAoIXAub3BlbmVkKSByZXR1cm47XG4gICAgICBjb25zdCBvdXQgPSAxICsgTWF0aC5mbG9vcihyYW5kKCkgKiA2KTsgICAgICAgLy8gMS4uNiBjb2lucyBvbiB0aGUgYm9hcmRcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgb3V0OyBpKyspIHtcbiAgICAgICAgZm9yIChsZXQgdHJpZXMgPSAwOyB0cmllcyA8IDYwOyB0cmllcysrKSB7XG4gICAgICAgICAgLy8gc3ByZWFkIGFsb25nIHRoZSByb3V0ZSwgYSBmZXcgZmFyIGFsb25nIGFzIFBhemhhIGthYWlcbiAgICAgICAgICBjb25zdCBzID0gTWF0aC5taW4oRS5MQVNUX0xPT1AsIE1hdGguZmxvb3IoTWF0aC5wb3cocmFuZCgpLCAwLjg1KSAqIChFLkxBU1RfTE9PUCArIDEpKSk7XG4gICAgICAgICAgY29uc3Qga2V5ID0gRS5jZWxsS2V5KHAuc2VhdCwgcyksIHNhZmUgPSBFLmlzU2FmZVN0ZXAocC5zZWF0LCBzKTtcbiAgICAgICAgICBpZiAoIXNhZmUgJiYgdGFrZW4uaGFzKGtleSkgJiYgdGFrZW4uZ2V0KGtleSkgIT09IHAuc2VhdCkgY29udGludWU7ICAgLy8gbmV2ZXIgdHdvIHBsYXllcnMgb24gYSBwbGFpbiBzcXVhcmVcbiAgICAgICAgICBpZiAoIXNhZmUpIHRha2VuLnNldChrZXksIHAuc2VhdCk7XG4gICAgICAgICAgcC5jb2luc1tpXSA9IHM7IGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG4gICAgZy5tc2cgPSBgJHtnLnBsYXllcnNbMF0ubmFtZX06IHJvbGwgdGhlIGRoYXlha2F0dGFpYDtcbiAgICByZXR1cm4gZztcbiAgfVxuXG4gIC8vIC0tLS0tLS0tLS0gc2NvcmluZyBoZWxwZXJzIC0tLS0tLS0tLS1cbiAgLy8gaG93IG1hbnkgb3Bwb25lbnQgY29pbnMgY291bGQgcmVhY2ggdGhpcyBzcXVhcmUgd2l0aCBvbmUgdGhyb3cgKDFcdTIwMTM2IG9yIDEyKVxuICBmdW5jdGlvbiBkYW5nZXIoZywgc2VhdCwgc3RlcCkge1xuICAgIGlmICghb25Mb29wKHN0ZXApIHx8IEUuaXNTYWZlU3RlcChzZWF0LCBzdGVwKSkgcmV0dXJuIDA7XG4gICAgY29uc3Qga2V5ID0gRS5jZWxsS2V5KHNlYXQsIHN0ZXApOyBsZXQgbiA9IDA7XG4gICAgZy5wbGF5ZXJzLmZvckVhY2gocSA9PiB7IGlmIChxLnNlYXQgPT09IHNlYXQgfHwgcS5yYW5rICE9PSBudWxsKSByZXR1cm47XG4gICAgICBxLmNvaW5zLmZvckVhY2goYyA9PiB7XG4gICAgICAgIGlmICghb25Mb29wKGMpKSByZXR1cm47XG4gICAgICAgIGZvciAoY29uc3QgZCBvZiBbMSwgMiwgMywgNCwgNSwgNiwgMTJdKSB7IGNvbnN0IHQgPSBjICsgZDsgaWYgKHQgPD0gRS5MQVNUX0xPT1AgJiYgRS5jZWxsS2V5KHEuc2VhdCwgdCkgPT09IGtleSkgeyBuKys7IGJyZWFrOyB9IH1cbiAgICAgIH0pOyB9KTtcbiAgICByZXR1cm4gbjtcbiAgfVxuICBmdW5jdGlvbiBjYW5kaWRhdGVzKGcpIHtcbiAgICBjb25zdCBwID0gRS5jdXIoZyksIG91dCA9IFtdO1xuICAgIGlmIChFLmNhbkFsbDYocCwgZy50YWxseSkpIG91dC5wdXNoKHsgazogJ2FsbDYnIH0pO1xuICAgIEUuVEhST1dTLmZvckVhY2godCA9PiB7IGlmIChnLnRhbGx5W3RdKSBFLmxlZ2FsTW92ZXNGb3IocCwgdCwgZy5mb3JiaWRkZW4pLmZvckVhY2gobSA9PiBvdXQucHVzaCh7IGs6ICdtb3ZlJywgZnJvbTogbS5mcm9tLCB0LCB0bzogbS50byB9KSk7IH0pO1xuICAgIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4pLmZvckVhY2gobSA9PiBvdXQucHVzaCh7IGs6ICdqb2R1JywgZnJvbTogbS5mcm9tLCBjb21ibzogbS5jb21ibywgdG86IG0udG8sIGZvcm06IG0uZm9ybSB9KSk7XG4gICAgcmV0dXJuIG91dDtcbiAgfVxuICBmdW5jdGlvbiBhcHBseShnLCBjKSB7XG4gICAgaWYgKGMuayA9PT0gJ2FsbDYnKSByZXR1cm4gRS5kb0FsbDYoZyk7XG4gICAgaWYgKGMuayA9PT0gJ21vdmUnKSByZXR1cm4gRS5kb01vdmUoZywgYy5mcm9tLCBjLnQpO1xuICAgIHJldHVybiBFLmRvSm9kdShnLCBjLmZyb20sIGMuY29tYm8pO1xuICB9XG4gIGZ1bmN0aW9uIHNjb3JlKGcsIGMsIGFmdGVyLCBldikge1xuICAgIGNvbnN0IHAgPSBFLmN1cihnKTsgbGV0IHMgPSBNYXRoLnJhbmRvbSgpICogNjsgICAgICAgICAgICAgICAgICAgIC8vIGEgbGl0dGxlIGh1bWFuIHVucHJlZGljdGFiaWxpdHlcbiAgICBpZiAoIWV2KSByZXR1cm4gLTFlOTtcbiAgICBpZiAoZXYuc3RydWNrICYmIGV2LnN0cnVjay5sZW5ndGgpIHMgKz0gMTIwICogKGV2LnN0cmlrZVBsYXllcnMgfHwgMSkgKyBldi5zdHJ1Y2sucmVkdWNlKChhLCB4KSA9PiBhICsgTWF0aC5tYXgoMCwgeC5mcm9tKSAqIDEuNSwgMCk7XG4gICAgaWYgKGV2LmZpbmlzaGVkKSBzICs9IDkwO1xuICAgIGlmIChjLmsgPT09ICdhbGw2JykgcmV0dXJuIHMgKyA3MDtcbiAgICBpZiAoYy5mcm9tID09PSBFLkJBU0UpIHMgKz0gMzU7ICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC8vIFRob3lhcmRodVxuICAgIGlmIChjLmsgPT09ICdqb2R1JykgcyArPSBjLmZvcm0gPyAtNCA6IDY7XG4gICAgY29uc3QgZnJvbSA9IGMuZnJvbSwgdG8gPSBjLnRvO1xuICAgIHMgKz0gKHByb2dyZXNzKHRvKSAtIHByb2dyZXNzKGZyb20pKSAqIDAuODtcbiAgICBjb25zdCBkRnJvbSA9IGZyb20gPT09IEUuQkFTRSA/IDAgOiBkYW5nZXIoZywgcC5zZWF0LCBmcm9tKSwgZFRvID0gZGFuZ2VyKGFmdGVyLCBwLnNlYXQsIHRvKTtcbiAgICBjb25zdCB3b3J0aCA9IDEwICsgTWF0aC5tYXgoMCwgdG8pICogMS4yOyAgICAgICAgICAgICAgICAgICAgICAgICAvLyBhIFBhemhhIGthYWkgaXMgd29ydGggbW9yZVxuICAgIHMgKz0gZEZyb20gKiB3b3J0aCAqIDAuOSAtIGRUbyAqIHdvcnRoO1xuICAgIGlmICh0byA+IEUuTEFTVF9MT09QICYmIHRvIDwgRS5ET05FKSBzICs9IDIwOyAgICAgICAgICAgICAgICAgICAgICAvLyBjbGltYmVkIHRoZSBNYWxhaTogc2FmZVxuICAgIGVsc2UgaWYgKG9uTG9vcCh0bykgJiYgRS5pc1NhZmVTdGVwKHAuc2VhdCwgdG8pKSBzICs9IDEyO1xuICAgIHJldHVybiBzO1xuICB9XG5cbiAgLy8gLS0tLS0tLS0tLSBjaG9vc2UgdGhlIG5leHQgYWN0aW9uIGZvciB0aGUgY3VycmVudCAoY29tcHV0ZXIpIHBsYXllciAtLS0tLS0tLS0tXG4gIGZ1bmN0aW9uIGRlY2lkZShnKSB7XG4gICAgaWYgKGcub3ZlcikgcmV0dXJuIG51bGw7XG4gICAgaWYgKGcucGhhc2UgPT09ICdyb2xsJyB8fCBnLnBoYXNlID09PSAncm9sbGluZycpIHJldHVybiB7IGs6ICdyb2xsJyB9O1xuICAgIGlmIChnLnBoYXNlID09PSAnZG9uZScpIHJldHVybiB7IGs6ICduZXh0JyB9O1xuICAgIGlmIChnLnBoYXNlICE9PSAnbW92ZScpIHJldHVybiBudWxsO1xuICAgIGlmIChFLnRhbGx5VG90YWwoZy50YWxseSkgPT09IDApIHJldHVybiBnLmJvbnVzID4gMCA/IHsgazogJ3JvbGwnIH0gOiB7IGs6ICduZXh0JyB9O1xuICAgIGxldCBiZXN0ID0gbnVsbCwgYmVzdFMgPSAtSW5maW5pdHksIGZhbGxiYWNrID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgY2FuZGlkYXRlcyhnKSkge1xuICAgICAgY29uc3QgdCA9IEUuY2xvbmUoZyk7IGNvbnN0IGV2ID0gYXBwbHkodCwgYyk7IGlmICghZXYpIGNvbnRpbnVlO1xuICAgICAgY29uc3Qgb2sgPSBFLnRhbGx5VG90YWwodC50YWxseSkgPT09IDAgfHwgdC5waGFzZSA9PT0gJ2RvbmUnIHx8IEUuZmVhc2libGUodCk7XG4gICAgICBjb25zdCBzYyA9IHNjb3JlKGcsIGMsIHQsIGV2KTtcbiAgICAgIGlmICghZmFsbGJhY2spIGZhbGxiYWNrID0gYztcbiAgICAgIGlmIChvayAmJiBzYyA+IGJlc3RTKSB7IGJlc3RTID0gc2M7IGJlc3QgPSBjOyB9XG4gICAgfVxuICAgIGlmIChiZXN0KSByZXR1cm4gYmVzdDtcbiAgICBpZiAoZy5ib251cyA+IDApIHJldHVybiB7IGs6ICdyb2xsJyB9O1xuICAgIGlmIChnLmhpc3RvcnkubGVuZ3RoKSByZXR1cm4geyBrOiAndW5kbycgfTtcbiAgICByZXR1cm4gZmFsbGJhY2s7XG4gIH1cbiAgcmV0dXJuIHsgcmFuZG9tR2FtZSwgZGVjaWRlLCBkYW5nZXIgfTtcbn0pKHR5cGVvZiBFbmdpbmUgIT09ICd1bmRlZmluZWQnID8gRW5naW5lIDogcmVxdWlyZSgnLi9lbmdpbmUuanMnKSk7XG5pZiAodHlwZW9mIG1vZHVsZSAhPT0gJ3VuZGVmaW5lZCcpIG1vZHVsZS5leHBvcnRzID0gQUk7XG4iLCAiLypcbiAqIERoYXlhbSAzRCBjb250cm9sbGVyLlxuICogVGhlIHJ1bGVzIGFyZSB0aGUgMkQgZ2FtZSdzIGVuZ2luZSAoc3JjL2RoYXlhbTJkL2VuZ2luZS5qcyksIHNvIGV2ZXJ5IHJ1bGUgcGxheXMgZXhhY3RseSBhcyBpbiAyRC5cbiAqIFRoZSBnYW1lIGZsb3cgKHRhcCBhIG51bWJlciB0aGVuIGEgcGF3biwgV2hpY2ggY29pbj8sIEpvZHUgbW92ZSwgYXV0by1tb3ZlLCBtZW51LCBzYXZlL2xvYWQsXG4gKiByZWNvcmQvcmVwbGF5LCBiYWNrLWJ1dHRvbiBleGl0LCBmaW5pc2hpbmcgcGxhY2VzKSBmb2xsb3dzIHRoZSAyRCBnYW1lJ3MgaW5kZXguc3JjLmh0bWwuXG4gKiBUaGUgM0Qgc2NlbmUgb25seSBkcmF3cyB0aGUgZW5naW5lJ3MgZ2FtZS5cbiAqL1xuaW1wb3J0ICogYXMgVEhSRUUgZnJvbSAndGhyZWUnO1xuaW1wb3J0IHsgR2FtZVN0YXRlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQge1xuICBFLFxuICBFbmdpbmVHYW1lLFxuICBFbmdpbmVQbGF5ZXIsXG4gIE5BTUVTLFxuICBUaHJvdyxcbiAgY2xlYW5HYW1lLFxuICBleHBsYWluLFxuICBleHBsYWluTm9uZSxcbiAgbW92YWJsZVN0ZXBzLFxuICBvd25Vbml0c0F0LFxuICBwYXJzZVBpZWNlSWQsXG4gIHRhcFRhcmdldHMsXG4gIHRvVmlldyxcbiAgdmFsaWRHYW1lLFxuICBpc09sZERlZmF1bHROYW1lLFxuICBQSUNLX09SREVSLFxufSBmcm9tICcuL3J1bGVzJztcbmltcG9ydCB7IGRlY2lkZUFJLCByYW5kb21HYW1lIH0gZnJvbSAnLi9haSc7XG5pbXBvcnQgeyBEaGF5YW1TY2VuZTNEIH0gZnJvbSAnLi9zY2VuZTNkJztcbmltcG9ydCB7ICQsIGFzaywgQk9ULCBjb2luU3JjLCBlc2MsIGdlbURvdCwgSEVYMkQsIGhpZGUsIG1hdFNyYywgcmVuZGVySHVkLCByZW5kZXJSYW5rcywgc2hvdywgc2hvd24sIHRvYXN0IH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTZXR0aW5nLCBzYXZlU2V0dGluZyB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBNb3ZlRXZlbnQsIFJvbGwgfSBmcm9tICcuL2RoYXlhbTJkL2VuZ2luZS5qcyc7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gbG9jYWwgc3RvcmFnZSAoa2V5cyBrZXB0IGFwYXJ0IGZyb20gdGhlIDJEIGdhbWUsIHdoaWNoIG1heSBzaGFyZSB0aGUgc2l0ZSkgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgS0VZID0ge1xuICBzYXZlOiAnZGhheWFtM2Rfc2F2ZScsXG4gIGJvYXJkOiAnZGhheWFtM2RfYm9hcmQnLFxuICBzZXR1cDogJ2RoYXlhbTNkX3NldHVwJyxcbiAgYXV0bzogJ2RoYXlhbTNkX2F1dG8nLFxuICBmdWxsOiAnZGhheWFtM2RfZnVsbCcsXG4gIHJlYzogJ2RoYXlhbTNkX3JlYycsXG59O1xuZnVuY3Rpb24gbHNHZXQoazogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgcmV0dXJuIGxvY2FsU3RvcmFnZS5nZXRJdGVtKGspO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbnVsbDtcbiAgfVxufVxuZnVuY3Rpb24gbHNTZXQoazogc3RyaW5nLCB2OiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHYgPT09IG51bGwpIGxvY2FsU3RvcmFnZS5yZW1vdmVJdGVtKGspO1xuICAgIGVsc2UgbG9jYWxTdG9yYWdlLnNldEl0ZW0oaywgdik7XG4gIH0gY2F0Y2gge1xuICAgIC8qIHN0b3JhZ2UgbWF5IGJlIGJsb2NrZWQgKi9cbiAgfVxufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIHN0YXRlIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IGNhbnZhcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuY29uc3QgYXVkaW8gPSBuZXcgQXVkaW9NYW5hZ2VyKCk7XG5jb25zdCBzY2VuZTNkID0gbmV3IERoYXlhbVNjZW5lM0QoY2FudmFzKTtcblxuaW50ZXJmYWNlIFJlY0V2ZW50IHtcbiAgazogJ3JvbGwnIHwgJ21vdmUnIHwgJ2pvZHUnIHwgJ2FsbDYnIHwgJ3VuZG8nIHwgJ3JlZG8nIHwgJ25leHQnO1xuICBhPzogbnVtYmVyO1xuICBiPzogbnVtYmVyO1xuICB2PzogbnVtYmVyO1xuICBmcm9tPzogbnVtYmVyO1xuICB0PzogVGhyb3c7XG4gIGNvbWJvPzogVGhyb3dbXTtcbn1cbmludGVyZmFjZSBSZWNvcmRpbmcge1xuICBzdGFydGVkQXQ6IHN0cmluZztcbiAgc3RhcnQ6IEVuZ2luZUdhbWU7XG4gIGV2ZW50czogUmVjRXZlbnRbXTtcbn1cblxubGV0IGc6IEVuZ2luZUdhbWUgfCBudWxsID0gbnVsbDtcbmNvbnN0IHVpID0ge1xuICBhdXRvOiBsc0dldChLRVkuYXV0bykgIT09ICcwJyxcbiAgc2VsVGhyb3c6IG51bGwgYXMgVGhyb3cgfCBudWxsLFxuICBzZWxGcm9tOiBudWxsIGFzIG51bWJlciB8IG51bGwsXG4gIHNlbEpvZHU6IGZhbHNlLFxuICByb2xsaW5nOiBmYWxzZSxcbiAgZng6IGZhbHNlLCAvLyBhIG1vdmUgaXMgYmVpbmcgc2hvd24gKHBhd24gc2xpZGluZywgc291bmRzLCB0b2FzdHMpXG4gIHJlcGxheTogZmFsc2UsXG4gIGFpQWN0aW5nOiBmYWxzZSxcbiAgbGFzdFJvbGw6IG51bGwgYXMgeyBhOiBudW1iZXI7IGI6IG51bWJlcjsgdjogbnVtYmVyIH0gfCBudWxsLFxuICByZWM6IG51bGwgYXMgUmVjb3JkaW5nIHwgbnVsbCxcbiAgd2FzQnVzeTogZmFsc2UsXG59O1xudHJ5IHtcbiAgdWkucmVjID0gSlNPTi5wYXJzZShsc0dldChLRVkucmVjKSB8fCAnbnVsbCcpO1xufSBjYXRjaCB7XG4gIHVpLnJlYyA9IG51bGw7XG59XG5sZXQgcGF1c2VkID0gZmFsc2U7XG5sZXQgYWlDb29sZG93biA9IDAuNjU7XG5sZXQgdHVybk51bWJlciA9IDE7XG5sZXQgbWF0Y2hLZXkgPSAnJztcbmxldCBmeFBlbmRpbmc6IHsgdDogbnVtYmVyOyBmbjogKCkgPT4gdm9pZCB9IHwgbnVsbCA9IG51bGw7XG5cbi8qKiBEaWNlIHJvbGxpbmcgb3IgYSBtb3ZlIHN0aWxsIGJlaW5nIHNob3duOiB0aGUgcGxheWVyIGhhcyB0byB3YWl0LiAqL1xuY29uc3QgYnVzeUhhcmQgPSAoKTogYm9vbGVhbiA9PiB1aS5yb2xsaW5nIHx8IHVpLmZ4IHx8IHNjZW5lM2QuaXNEaWNlQW5pbWF0aW5nKCk7XG4vKiogQWxzbyB3YWl0cyBmb3IgcGF3bnMgdG8gZmluaXNoIHNsaWRpbmcgKHVzZWQgdG8gcGFjZSB0aGUgY29tcHV0ZXIgYW5kIHJlcGxheXMpLiAqL1xuY29uc3QgYnVzeSA9ICgpOiBib29sZWFuID0+IGJ1c3lIYXJkKCkgfHwgc2NlbmUzZC5pc1Bhd25BbmltYXRpbmcoKTtcbmNvbnN0IGF1dG9UdXJuID0gKCk6IGJvb2xlYW4gPT4gISEoZyAmJiAhZy5vdmVyICYmIEUuY3VyKGcpLmF1dG8gJiYgIXVpLnJlcGxheSk7XG5jb25zdCBPVkVSTEFZUyA9IFtcbiAgJ3BpY2stb3ZlcmxheScsICdwYXduLW92ZXJsYXknLCAndGl0bGUtb3ZlcmxheScsICdtZW51LW92ZXJsYXknLCAncnVsZXMtb3ZlcmxheScsICdoaXN0LW92ZXJsYXknLFxuICAnam9kdS1vdmVybGF5JywgJ2Fzay1vdmVybGF5JywgJ2V4aXQtb3ZlcmxheScsICdieWUtb3ZlcmxheScsICd2aWN0b3J5LW92ZXJsYXknLCAnYm9hcmQtb3ZlcmxheScsICd6b29tLW92ZXJsYXknLFxuXTtcbmNvbnN0IG92ZXJsYXlPcGVuID0gKCk6IGJvb2xlYW4gPT4gT1ZFUkxBWVMuc29tZShzaG93bik7XG5jb25zdCBzY3JlZW4gPSAoKTogR2FtZVN0YXRlWydzY3JlZW4nXSA9PiAoc2hvd24oJ3RpdGxlLW92ZXJsYXknKSB8fCAhZyA/ICd0aXRsZScgOiBnLm92ZXIgPyAnZ2FtZW92ZXInIDogJ3BsYXlpbmcnKTtcblxuZnVuY3Rpb24gc2F2ZSgpOiB2b2lkIHtcbiAgaWYgKGcpIGxzU2V0KEtFWS5zYXZlLCBKU09OLnN0cmluZ2lmeShnKSk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gZHJhd2luZyAtLS0tLS0tLS0tLS0tLS0tXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGJvYXJkIGxvb2s6IGJvYXJkIGNob2ljZSBhbmQgbmFtZSByaWJib25zIChhcyBpbiB0aGUgMkQgZ2FtZSkgLS0tLS0tLS0tLS0tLS0tLVxuY29uc3QgQk9BUkRTID0gW1xuICB7IGlkOiAncm95YWwnLCBuYW1lOiAnUm95YWwgSXZvcnkgKDNEKScsIHNyYzogJ2Fzc2V0cy90ZXh0dXJlcy9ib2FyZF90b3AucG5nJyB9LFxuICB7IGlkOiAnc2lsaycsIG5hbWU6ICdDbG90aCAtIFNhdGluIFNpbGsnLCBzcmM6ICdhc3NldHMvdGV4dHVyZXMvYm9hcmRzL2JvYXJkX3NpbGsud2VicCcgfSxcbiAgeyBpZDogJ2VtcGVyb3JzJywgbmFtZTogJ1dvb2RlbiAtIDQgRW1wZXJvcnMnLCBzcmM6ICdhc3NldHMvdGV4dHVyZXMvYm9hcmRzL2JvYXJkX2VtcGVyb3JzLndlYnAnIH0sXG5dO1xubGV0IGJvYXJkSWQgPSBsc0dldChLRVkuYm9hcmQpIHx8ICdyb3lhbCc7XG5pZiAoIUJPQVJEUy5zb21lKChiKSA9PiBiLmlkID09PSBib2FyZElkKSkgYm9hcmRJZCA9ICdyb3lhbCc7XG5jb25zdCBib2FyZFNyYyA9ICgpOiBzdHJpbmcgPT4gKEJPQVJEUy5maW5kKChiKSA9PiBiLmlkID09PSBib2FyZElkKSB8fCBCT0FSRFNbMF0pLnNyYztcbmZ1bmN0aW9uIGJvYXJkTGFiZWwoKTogdm9pZCB7XG4gIGNvbnN0IGIgPSBCT0FSRFMuZmluZCgoeCkgPT4geC5pZCA9PT0gYm9hcmRJZCkgfHwgQk9BUkRTWzBdO1xuICAkKCdtLWJvYXJkJykudGV4dENvbnRlbnQgPSAnXHVEODNDXHVERkE4IEJvYXJkOiAnICsgYi5uYW1lO1xufVxuZnVuY3Rpb24gcmliYm9uVGV4dChxOiBFbmdpbmVQbGF5ZXIpOiBzdHJpbmcge1xuICBpZiAoIWcpIHJldHVybiAnJztcbiAgY29uc3Qgb3JkZXIgPSBnLnBsYXllcnMuaW5kZXhPZihxKSArIDE7XG4gIGNvbnN0IG5tID0gKHEubmFtZSB8fCAnJykudHJpbSgpO1xuICBjb25zdCBpc0RlZiA9ICFubSB8fCBpc09sZERlZmF1bHROYW1lKG5tKSB8fCAvXlBsYXllciBcXGQkLy50ZXN0KG5tKTtcbiAgcmV0dXJuIGAke2lzRGVmID8gJ1BsYXllciAnICsgb3JkZXIgOiBubX0gXHUwMEI3ICR7TkFNRVNbcS5jb2xvcl0gfHwgcS5jb2xvcn1gO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoKGluc3RhbnQgPSBmYWxzZSk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgYiA9IGJ1c3lIYXJkKCk7XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgY29uc3QgaHVtYW4gPSAhcC5hdXRvICYmICF1aS5yZXBsYXkgJiYgIWcub3ZlcjtcbiAgY29uc3QgY2FuUm9sbE5vdyA9IChFLmNhblJvbGwoZykgfHwgZy5waGFzZSA9PT0gJ3JvbGxpbmcnKSAmJiAhYiAmJiBodW1hbjtcbiAgY29uc3QgdmlldyA9IHRvVmlldyhnLCBzY3JlZW4oKSwgY2FuUm9sbE5vdyk7XG4gIGNvbnN0IGtleSA9IGcucGxheWVycy5tYXAoKHEpID0+IGAke3Euc2VhdH0ke3EuY29sb3J9YCkuam9pbignLCcpO1xuICBpZiAoa2V5ICE9PSBtYXRjaEtleSkge1xuICAgIG1hdGNoS2V5ID0ga2V5O1xuICAgIHNjZW5lM2Quc3luY05ld01hdGNoKHZpZXcpO1xuICAgIGluc3RhbnQgPSB0cnVlO1xuICB9XG4gIGNvbnN0IHRhcmdldHMgPSBodW1hbiAmJiAhYiAmJiBnLnBoYXNlID09PSAnbW92ZScgPyB0YXBUYXJnZXRzKGcsIHVpKSA6IFtdO1xuICBzY2VuZTNkLnN5bmNCb2FyZFN0YXRlKHZpZXcsIHRhcmdldHMsIGluc3RhbnQpO1xuICBzY2VuZTNkLnNldEJvYXJkTG9vayhib2FyZFNyYygpLCBnLnBsYXllcnMubWFwKChxKSA9PiAoeyBzZWF0OiBxLnNlYXQsIGhleDogSEVYMkRbcS5jb2xvcl0gfHwgJyM4YTVhMmEnLCBjb2luU3JjOiBjb2luU3JjKHEuY29sb3IpLCB0ZXh0OiByaWJib25UZXh0KHEpIH0pKSk7XG4gIHNjZW5lM2Quc2V0VHJheU1hdChwLmNvbG9yLCBtYXRTcmMocC5jb2xvcikpO1xuICBzY2VuZTNkLnNldFJvbGxOdWRnZShjYW5Sb2xsTm93ICYmIHNjcmVlbigpID09PSAncGxheWluZycpO1xuICAkKCdidG4tem9vbScpLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHNjZW5lM2QuaXNab29tZWQoKSk7XG4gIHJlbmRlckh1ZChnLCB1aSwgeyBidXN5OiBiLCByZXBsYXk6IHVpLnJlcGxheSwgcmVjb3JkaW5nOiAhIXVpLnJlYywgbGFzdFJvbGw6IHVpLmxhc3RSb2xsIH0sIG9uVGhyb3cpO1xuICBzeW5jV2luZG93R2FtZVN0YXRlKCk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gcm9sbGluZyAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiByb2xsRGljZShyOiBSb2xsLCBkb25lOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXkoJ2RpY2Vfcm9sbCcsIDAuNzgpO1xuICBzY2VuZTNkLmFuaW1hdGVEaWNlUm9sbChcbiAgICB7IGRpZUE6IHIuYSBhcyAwIHwgMSB8IDIgfCAzLCBkaWVCOiByLmIgYXMgMCB8IDEgfCAyIHwgMywgdmFsdWU6IHIudiwgZXh0cmFUaHJvdzogWzEsIDUsIDYsIDEyXS5pbmNsdWRlcyhyLnYpIH0sXG4gICAgZG9uZVxuICApO1xufVxuXG5mdW5jdGlvbiBkb1JvbGwoKTogdm9pZCB7XG4gIGlmICghZyB8fCB1aS5yb2xsaW5nIHx8IGJ1c3lIYXJkKCkpIHJldHVybjtcbiAgaWYgKCEoRS5jYW5Sb2xsKGcpIHx8IGcucGhhc2UgPT09ICdyb2xsaW5nJykpIHJldHVybjtcbiAgdWkucm9sbGluZyA9IHRydWU7XG4gIHVpLnNlbFRocm93ID0gbnVsbDtcbiAgdWkuc2VsRnJvbSA9IG51bGw7XG4gIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgcmVmcmVzaCgpO1xuICBjb25zdCByID0gRS5yb2xsVmFsdWUoKTtcbiAgY29uc3QgZ0F0ID0gZztcbiAgcm9sbERpY2UociwgKCkgPT4ge1xuICAgIGlmIChnICE9PSBnQXQpIHJldHVybjsgLy8gYSBkaWZmZXJlbnQgZ2FtZSB3YXMgc3RhcnRlZCBvciBsb2FkZWQgbWVhbndoaWxlXG4gICAgYWZ0ZXJSb2xsKHIpO1xuICAgIHJlY0V2KHsgazogJ3JvbGwnLCBhOiByLmEsIGI6IHIuYiwgdjogci52IH0pO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gYWZ0ZXJSb2xsKHI6IFJvbGwpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IHAwID0gRS5jdXIoZykubmFtZTtcbiAgY29uc3QgZXYgPSBFLmFwcGx5Um9sbChnLCByKTtcbiAgdWkucm9sbGluZyA9IGZhbHNlO1xuICB1aS5sYXN0Um9sbCA9IHI7XG4gIGFpQ29vbGRvd24gPSAwLjU1O1xuICBpZiAoZXYuaW5jbHVkZXMoJ29wZW5lZCcpKSB0b2FzdChgXHUwQkE0XHUwQkJFXHUwQkFGXHUwQkFFXHUwQkNEISAke3AwfSBpcyBvcGVuIFx1MjAxNCBhbGwgdGhyb3dzIGluIHRoaXMgcm91bmQgY291bnRgKTtcbiAgaWYgKGV2LmluY2x1ZGVzKCdzdHJpa2VSZXZlcnRlZCcpKSB0b2FzdChnLm1zZywgNTAwMCk7XG4gIGVsc2UgaWYgKGV2LmluY2x1ZGVzKCdjYW5jZWxsZWQnKSkgdG9hc3QoZy5tc2csIDQyMDApO1xuICBlbHNlIGlmIChldi5pbmNsdWRlcygnd2FzdGVkJykpIHRvYXN0KGcubXNnLCAzMDAwKTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5cbmZ1bmN0aW9uIGh1bWFuUm9sbCgpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghZyB8fCBzaG93bigndGl0bGUtb3ZlcmxheScpKSByZXR1cm47XG4gIGlmIChhdXRvVHVybigpKSB7XG4gICAgdG9hc3QoJ0NvbXB1dGVyIGlzIHBsYXlpbmcgXHUyMDE0IHdhaXQgZm9yIHlvdXIgdHVybicsIDE1MDAsIHRydWUpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodWkucmVwbGF5KSByZXR1cm47XG4gIGRvUm9sbCgpO1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIG1vdmluZyAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBhZnRlck1vdmUoZXY6IE1vdmVFdmVudCk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3Qgc2VhdCA9IGV2LnNlYXQgYXMgMCB8IDEgfCAyIHwgMztcbiAgdWkuZnggPSB0cnVlO1xuICBhdWRpby5wbGF5KCdwYXduX21vdmUnLCAwLjcyKTtcbiAgcmVmcmVzaCgpO1xuICAvLyB0aGUgc291bmRzLCBzcGFya3MgYW5kIG1lc3NhZ2VzIGZvbGxvdyBvbmNlIHRoZSBwYXduIGhhcyBsYW5kZWQgKHRpbWVkIG9uIHRoZSBnYW1lIGNsb2NrKVxuICBmeFBlbmRpbmcgPSB7IHQ6IDAuMzgsIGZuOiAoKSA9PiB7XG4gICAgdWkuZnggPSBmYWxzZTtcbiAgICBpZiAoIWcpIHJldHVybjtcbiAgICBjb25zdCB0byA9IGV2LnRvID8/IDA7XG4gICAgaWYgKGV2LnN0cnVjayAmJiBldi5zdHJ1Y2subGVuZ3RoKSB7XG4gICAgICBjb25zdCBuID0gZXYuc3RydWNrLmxlbmd0aDtcbiAgICAgIGNvbnN0IHBsID0gZXYuc3RyaWtlUGxheWVycyB8fCAxO1xuICAgICAgYXVkaW8ucGxheSgndmV0dHVkaGFsJywgMC44NSk7XG4gICAgICBzY2VuZTNkLnNwYXduQnVyc3RBdChzZWF0LCB0bywgMHhmZjQyNDIsIDI0KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMzUpO1xuICAgICAgdG9hc3QoYFx1MEJCNVx1MEJDNlx1MEI5Rlx1MEJDRFx1MEI5Rlx1MEJDMSEgJHtufSBjb2luJHtuID4gMSA/ICdzJyA6ICcnfSBzZW50IGJhY2sgdG8gJHtuID4gMSA/ICd0aGVpcicgOiAnaXRzJ30gVmVlZHUgXHUyMDE0ICR7cGx9IGV4dHJhIHRocm93JHtwbCA+IDEgPyAncycgOiAnJ31gKTtcbiAgICB9XG4gICAgaWYgKGV2LmZpbmlzaGVkKSB7XG4gICAgICBhdWRpby5wbGF5KCdwYXpodXRoYWwnLCAwLjg1KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIEUuRE9ORSwgMHhmZmUwNjYsIDI4KTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjUpO1xuICAgICAgdG9hc3QoZXYuam9kdSA/ICdcdTBCQUFcdTBCQjRcdTBCQzFcdTBCQTRcdTBCQ0RcdTBCQTRcdTBCQkVcdTBCOUFcdTBCQ0RcdTBCOUFcdTBCQzEhIFBhemh1dGhhbCBcdTIwMTQgdGhlIEpvZHUgaXMgZG9uZScgOiAnXHUwQkFBXHUwQkI0XHUwQkMxXHUwQkE0XHUwQkNEXHUwQkE0XHUwQkJFXHUwQjlBXHUwQkNEXHUwQjlBXHUwQkMxISBQYXpodXRoYWwgXHUyMDE0IGEgY29pbiBpcyBkb25lJyk7XG4gICAgfSBlbHNlIGlmIChldi5mb3JtZWQpIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ2pvZHVfbWVyZ2UnLCAwLjc4KTtcbiAgICAgIHNjZW5lM2Quc3Bhd25CdXJzdEF0KHNlYXQsIHRvLCAweGZmZDc2NiwgMTgpO1xuICAgICAgdG9hc3QoJ0pvZHUgZm9ybWVkIScpO1xuICAgIH0gZWxzZSBpZiAoZXYuam9kdSkge1xuICAgICAgYXVkaW8ucGxheSgnam9kdV9tZXJnZScsIDAuNSk7XG4gICAgfVxuICAgIGlmIChldi53b24pIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3ZpY3RvcnknLCAwLjkpO1xuICAgICAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgRS5ET05FLCAweGZmZGM2NiwgNDApO1xuICAgICAgaWYgKGcub3Zlcikgd2luZG93LnNldFRpbWVvdXQoc2hvd1dpbiwgOTAwKTtcbiAgICB9XG4gICAgYWlDb29sZG93biA9IDAuNTU7XG4gICAgcmVmcmVzaCgpO1xuICB9IH07XG59XG5cbmZ1bmN0aW9uIGNsZWFyU2VsKCk6IHZvaWQge1xuICB1aS5zZWxUaHJvdyA9IG51bGw7XG4gIHVpLnNlbEZyb20gPSBudWxsO1xuICB1aS5zZWxKb2R1ID0gZmFsc2U7XG59XG5cbmZ1bmN0aW9uIHRyeU1vdmUoZnJvbTogbnVtYmVyLCB0OiBUaHJvdyk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBpZiAoIUUubGVnYWxNb3Zlc0ZvcihwLCB0LCBnLmZvcmJpZGRlbikuc29tZSgobSkgPT4gbS5mcm9tID09PSBmcm9tKSkge1xuICAgIHRvYXN0KGV4cGxhaW4oZywgcCwgZnJvbSwgdCkpO1xuICAgIHJldHVybjtcbiAgfVxuICBjb25zdCBldiA9IEUuZG9Nb3ZlKGcsIGZyb20sIHQpO1xuICBjbGVhclNlbCgpO1xuICBpZiAoIWV2KSByZXR1cm47XG4gIHJlY0V2KHsgazogJ21vdmUnLCBmcm9tLCB0IH0pO1xuICBzYXZlKCk7XG4gIGFmdGVyTW92ZShldik7XG59XG5cbmZ1bmN0aW9uIGRvSm9kdU1vdmUoZnJvbTogbnVtYmVyLCBjb21ibzogVGhyb3dbXSk6IGJvb2xlYW4ge1xuICBpZiAoIWcpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgZXYgPSBFLmRvSm9kdShnLCBmcm9tLCBjb21ibyk7XG4gIGNsZWFyU2VsKCk7XG4gIGlmICghZXYpIHtcbiAgICByZWZyZXNoKCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIHJlY0V2KHsgazogJ2pvZHUnLCBmcm9tLCBjb21ibyB9KTtcbiAgc2F2ZSgpO1xuICBhZnRlck1vdmUoZXYpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gb25UaHJvdyh0OiBUaHJvdyk6IHZvaWQge1xuICBhdWRpby51bmxvY2soKTtcbiAgaWYgKCFnIHx8IGcucGhhc2UgIT09ICdtb3ZlJyB8fCBidXN5SGFyZCgpIHx8IGF1dG9UdXJuKCkgfHwgdWkucmVwbGF5KSByZXR1cm47XG4gIGlmICghZy50YWxseVt0XSkgcmV0dXJuO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNCk7XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsKSB7XG4gICAgdHJ5TW92ZSh1aS5zZWxGcm9tLCB0KTtcbiAgICByZXR1cm47XG4gIH1cbiAgdWkuc2VsVGhyb3cgPSB1aS5zZWxUaHJvdyA9PT0gdCA/IG51bGwgOiB0O1xuICBpZiAodWkuc2VsVGhyb3cgJiYgbW92YWJsZVN0ZXBzKGcsIHVpLnNlbFRocm93KS5zaXplID09PSAwKSB0b2FzdChleHBsYWluTm9uZShnLCB0KSk7XG4gIGVsc2UgaWYgKHVpLnNlbFRocm93ICYmIHVpLmF1dG8gJiYgYXV0b01vdmUodCkpIHJldHVybjtcbiAgcmVmcmVzaCgpO1xufVxuXG4vLyBvbmx5IG9uZSBjb2luIChvciBvbmUgam9kdSBtb3ZlKSBjYW4gdXNlIHRoaXMgdGhyb3cgLT4gbW92ZSBpdCBzdHJhaWdodCBhd2F5XG5mdW5jdGlvbiBhdXRvTW92ZSh0OiBUaHJvdyk6IGJvb2xlYW4ge1xuICBpZiAoIWcpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBzaW5nbGVzID0gRS5sZWdhbE1vdmVzRm9yKHAsIHQsIGcuZm9yYmlkZGVuKTtcbiAgY29uc3Qgam9kdXMgPSBFLmxlZ2FsSm9kdU1vdmVzKHAsIGcudGFsbHksIGcuZm9yYmlkZGVuKS5maWx0ZXIoKG0pID0+IG0uY29tYm8uaW5jbHVkZXModCkpO1xuICBjb25zdCBhbGw2ID0gKHQgPT09IDEgfHwgdCA9PT0gNSkgJiYgRS5jYW5BbGw2KHAsIGcudGFsbHkpID8gMSA6IDA7XG4gIGlmIChzaW5nbGVzLmxlbmd0aCArIGpvZHVzLmxlbmd0aCArIGFsbDYgIT09IDEpIHJldHVybiBmYWxzZTtcbiAgY29uc3Qgbm90ZSA9IGBNb3ZlZCBhdXRvbWF0aWNhbGx5IFx1MjAxNCBvbmx5IG9uZSAke2pvZHVzLmxlbmd0aCA/ICdqb2R1IG1vdmUnIDogJ2NvaW4nfSBjb3VsZCB1c2UgdGhpcyAke3R9LiBUYXAgVW5kbyB0byBjaGFuZ2UgaXQuYDtcbiAgaWYgKHNpbmdsZXMubGVuZ3RoKSB0cnlNb3ZlKHNpbmdsZXNbMF0uZnJvbSwgdCk7XG4gIGVsc2UgaWYgKGpvZHVzLmxlbmd0aCkge1xuICAgIGlmICghZG9Kb2R1TW92ZShqb2R1c1swXS5mcm9tLCBqb2R1c1swXS5jb21ibykpIHJldHVybiBmYWxzZTtcbiAgfSBlbHNlIHJldHVybiBmYWxzZTtcbiAgZy5tc2cgPSBub3RlO1xuICB0b2FzdChub3RlLCAzMjAwKTtcbiAgcmVmcmVzaCgpO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gb25QaWVjZVRhcHBlZChwaWVjZUlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgYXVkaW8udW5sb2NrKCk7XG4gIGlmICghZyB8fCBnLm92ZXIgfHwgYnVzeUhhcmQoKSB8fCB1aS5yZXBsYXkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChjcm93ZFpvb20ocGllY2VJZCkpIHJldHVybjtcbiAgY29uc3QgeyBwaSwgY2kgfSA9IHBhcnNlUGllY2VJZChwaWVjZUlkKTtcbiAgaWYgKHBpICE9PSBnLnR1cm4pIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBzdGVwID0gcC5jb2luc1tjaV07XG4gIGlmIChzdGVwID09PSB1bmRlZmluZWQgfHwgc3RlcCA9PT0gRS5ET05FKSByZXR1cm47XG4gIGNvbnN0IGpvZHUgPSBwLnBhaXJbY2ldID49IDA7XG4gIGNvbnN0IG1pbmUgPSBvd25Vbml0c0F0KGcsIHN0ZXApO1xuICBpZiAobWluZS5zaW5nbGVzICsgbWluZS5qb2R1cyA+PSAyKSB7XG4gICAgb3BlblBpY2soc3RlcCwgbWluZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIG9uQ29pbihzdGVwLCBqb2R1KTtcbn1cblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBjcm93ZGVkIHNxdWFyZSBjbG9zZS11cCAoMkQgXCJ6b29tXCIgY2FyZCkgLS0tLS0tLS0tLS0tLS0tLVxuLyoqIFNhbWUgc3F1YXJlIG9uIHRoZSBib2FyZCBmb3IgZXZlcnkgcGxheWVyIChudWxsIGZvciBWZWVkdSwgTWFsYWksIERva2t1IGFuZCBmaW5pc2hlZCBjb2lucywgYXMgaW4gMkQpLiAqL1xuZnVuY3Rpb24gY2VsbE9mU3RlcChzZWF0OiBudW1iZXIsIHN0ZXA6IG51bWJlcik6IHN0cmluZyB8IG51bGwge1xuICBpZiAoc3RlcCA8IDAgfHwgc3RlcCA+IEUuTEFTVF9MT09QKSByZXR1cm4gbnVsbDtcbiAgcmV0dXJuIEUuY2VsbEtleShzZWF0LCBzdGVwKTtcbn1cbi8qKiBUYXBwaW5nIGEgc3F1YXJlIHdpdGggNSBvciBtb3JlIGNvaW5zIG9wZW5zIHRoZSBjbG9zZS11cCwgYXMgaW4gdGhlIDJEIGdhbWUuICovXG5mdW5jdGlvbiBjcm93ZFpvb20ocGllY2VJZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIGlmICghZykgcmV0dXJuIGZhbHNlO1xuICBjb25zdCB7IHBpLCBjaSB9ID0gcGFyc2VQaWVjZUlkKHBpZWNlSWQpO1xuICBjb25zdCBxID0gZy5wbGF5ZXJzW3BpXTtcbiAgaWYgKCFxKSByZXR1cm4gZmFsc2U7XG4gIGNvbnN0IGNlbGwgPSBjZWxsT2ZTdGVwKHEuc2VhdCwgcS5jb2luc1tjaV0pO1xuICBpZiAoIWNlbGwpIHJldHVybiBmYWxzZTtcbiAgY29uc3QgbGlzdDogQXJyYXk8eyBzZWF0OiBudW1iZXI7IHN0ZXA6IG51bWJlcjsgam9kdTogYm9vbGVhbiB9PiA9IFtdO1xuICBnLnBsYXllcnMuZm9yRWFjaCgocGwpID0+XG4gICAgcGwuY29pbnMuZm9yRWFjaCgoYywgaSkgPT4ge1xuICAgICAgaWYgKGNlbGxPZlN0ZXAocGwuc2VhdCwgYykgPT09IGNlbGwpIGxpc3QucHVzaCh7IHNlYXQ6IHBsLnNlYXQsIHN0ZXA6IGMsIGpvZHU6IHBsLnBhaXJbaV0gPj0gMCB9KTtcbiAgICB9KVxuICApO1xuICBpZiAobGlzdC5sZW5ndGggPCA1KSByZXR1cm4gZmFsc2U7XG4gIG9wZW5ab29tKGNlbGwsIGxpc3QpO1xuICByZXR1cm4gdHJ1ZTtcbn1cbmZ1bmN0aW9uIG9wZW5ab29tKGNlbGw6IHN0cmluZywgbGlzdDogQXJyYXk8eyBzZWF0OiBudW1iZXI7IHN0ZXA6IG51bWJlcjsgam9kdTogYm9vbGVhbiB9Pik6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgY3VyID0gRS5jdXIoZyk7XG4gIGNvbnN0IHNhZmUgPSBFLlNBRkUuaGFzKGNlbGwpO1xuICAkKCd6b29tLXRpdGxlJykudGV4dENvbnRlbnQgPSBgJHtzYWZlID8gJ1NhZmUgc3F1YXJlJyA6ICdTcXVhcmUnfSBcdTAwQjcgJHtsaXN0Lmxlbmd0aH0gY29pbnNgO1xuICBjb25zdCBncmlkID0gJCgnem9vbS1ncmlkJyk7XG4gIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IGNhbkFjdCA9ICFnLm92ZXIgJiYgIWF1dG9UdXJuKCkgJiYgIXVpLnJlcGxheTtcbiAgWzAsIDEsIDIsIDNdLmZvckVhY2goKHMpID0+IHtcbiAgICBjb25zdCBwbCA9IGchLnBsYXllcnMuZmluZCgocSkgPT4gcS5zZWF0ID09PSBzKTtcbiAgICBpZiAoIXBsKSByZXR1cm47XG4gICAgW3RydWUsIGZhbHNlXS5mb3JFYWNoKChqKSA9PiB7XG4gICAgICBjb25zdCBuID0gbGlzdC5maWx0ZXIoKG8pID0+IG8uc2VhdCA9PT0gcyAmJiBvLmpvZHUgPT09IGopO1xuICAgICAgaWYgKCFuLmxlbmd0aCkgcmV0dXJuO1xuICAgICAgY29uc3QgbWluZSA9IHMgPT09IGN1ci5zZWF0ICYmIGNhbkFjdDtcbiAgICAgIGNvbnN0IHJvdyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgcm93LmNsYXNzTmFtZSA9ICd6cm93JyArIChtaW5lID8gJyBtaW5lJyA6ICcnKTtcbiAgICAgIGNvbnN0IGltZyA9IGdlbURvdChwbC5jb2xvcik7XG4gICAgICBjb25zdCBwaWNzID0gaiA/IG4uZmlsdGVyKChfLCBpKSA9PiBpICUgMiA9PT0gMCkubWFwKCgpID0+IGA8c3BhbiBjbGFzcz1cImpvZHUtcGFpclwiPiR7aW1nfSR7aW1nfTwvc3Bhbj5gKS5qb2luKCcnKSA6IG4ubWFwKCgpID0+IGltZykuam9pbignJyk7XG4gICAgICByb3cuaW5uZXJIVE1MID0gYDxiPiR7ZXNjKHBsLm5hbWUpfSR7aiA/ICcgXHUwMEI3IGpvZHUnIDogJyd9JHttaW5lID8gJzxicj48c21hbGw+dGFwIHRvIHNlbGVjdDwvc21hbGw+JyA6ICcnfTwvYj48c3BhbiBjbGFzcz1cInpwaWNzXCI+JHtwaWNzfTwvc3Bhbj5gO1xuICAgICAgaWYgKG1pbmUpXG4gICAgICAgIHJvdy5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgICAgIGhpZGUoJ3pvb20tb3ZlcmxheScpO1xuICAgICAgICAgIG9uQ29pbihuWzBdLnN0ZXAsIGopO1xuICAgICAgICB9O1xuICAgICAgZ3JpZC5hcHBlbmRDaGlsZChyb3cpO1xuICAgIH0pO1xuICB9KTtcbiAgc2hvdygnem9vbS1vdmVybGF5Jyk7XG59XG5cbmZ1bmN0aW9uIG9wZW5QaWNrKHN0ZXA6IG51bWJlciwgbWluZTogeyBzaW5nbGVzOiBudW1iZXI7IGpvZHVzOiBudW1iZXIgfSk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCBvbmUgPSBnZW1Eb3QocC5jb2xvciwgJ3dpZHRoOjIycHg7aGVpZ2h0OjIycHgnKTtcbiAgY29uc3QgdHdvID0gYDxzcGFuIGNsYXNzPVwiam9kdS1wYWlyXCI+JHtvbmV9JHtvbmV9PC9zcGFuPmA7XG4gIGNvbnN0IGJveCA9ICQoJ3BpY2stbGlzdCcpO1xuICBib3guaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IGFkZCA9IChodG1sOiBzdHJpbmcsIGxhYmVsOiBzdHJpbmcsIGZuOiAoKSA9PiB2b2lkKSA9PiB7XG4gICAgY29uc3QgZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGQuY2xhc3NOYW1lID0gJ3BpY2stcm93JztcbiAgICBkLmlubmVySFRNTCA9IGA8c3Bhbj4ke2h0bWx9PC9zcGFuPjxiPiR7bGFiZWx9PC9iPmA7XG4gICAgZC5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgaGlkZSgncGljay1vdmVybGF5Jyk7XG4gICAgICBmbigpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGQpO1xuICB9O1xuICBpZiAobWluZS5qb2R1cykgYWRkKHR3bywgbWluZS5qb2R1cyA+IDEgPyBgSm9kdSAoXHUwMEQ3JHttaW5lLmpvZHVzfSlgIDogJ0pvZHUnLCAoKSA9PiBvbkNvaW4oc3RlcCwgdHJ1ZSkpO1xuICBpZiAobWluZS5zaW5nbGVzKSBhZGQob25lLCBtaW5lLnNpbmdsZXMgPiAxID8gYFNpbmdsZSBjb2luIChcdTAwRDcke21pbmUuc2luZ2xlc30pYCA6ICdTaW5nbGUgY29pbicsICgpID0+IG9uQ29pbihzdGVwLCBmYWxzZSkpO1xuICBpZiAobWluZS5zaW5nbGVzID49IDIgJiYgRS5qb2R1U291cmNlcyhwKS5nZXQoc3RlcCkgPT09ICdmb3JtJykgYWRkKHR3bywgJ0pvaW4gdHdvIGFzIGEgSm9kdScsICgpID0+IG9wZW5Kb2R1KHN0ZXAsIHVpLnNlbFRocm93KSk7XG4gIHNob3coJ3BpY2stb3ZlcmxheScpO1xufVxuXG5mdW5jdGlvbiBvbkNvaW4oc3RlcDogbnVtYmVyLCBqb2R1OiBib29sZWFuKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBpZiAoZy5waGFzZSAhPT0gJ21vdmUnKSB7XG4gICAgaWYgKGcucGhhc2UgPT09ICdyb2xsJyB8fCBnLnBoYXNlID09PSAncm9sbGluZycpIHRvYXN0KCdSb2xsIGZpcnN0Jyk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmIChqb2R1KSB7XG4gICAgb3BlbkpvZHUoc3RlcCwgdWkuc2VsVGhyb3cpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodWkuc2VsVGhyb3cpIHtcbiAgICBjb25zdCBwID0gRS5jdXIoZyk7XG4gICAgaWYgKFxuICAgICAgIUUubGVnYWxNb3Zlc0ZvcihwLCB1aS5zZWxUaHJvdywgZy5mb3JiaWRkZW4pLnNvbWUoKG0pID0+IG0uZnJvbSA9PT0gc3RlcCkgJiZcbiAgICAgIEUuam9kdVNvdXJjZXMocCkuZ2V0KHN0ZXApID09PSAnZm9ybScgJiZcbiAgICAgIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4sIHN0ZXApLnNvbWUoKG0pID0+IG0uY29tYm8uaW5jbHVkZXModWkuc2VsVGhyb3cgYXMgVGhyb3cpKVxuICAgICkge1xuICAgICAgb3BlbkpvZHUoc3RlcCwgdWkuc2VsVGhyb3cpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0cnlNb3ZlKHN0ZXAsIHVpLnNlbFRocm93KTtcbiAgICByZXR1cm47XG4gIH1cbiAgdWkuc2VsRnJvbSA9IHVpLnNlbEZyb20gPT09IHN0ZXAgPyBudWxsIDogc3RlcDtcbiAgdWkuc2VsSm9kdSA9IGZhbHNlO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuMzUpO1xuICByZWZyZXNoKCk7XG59XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gam9kdSBjYXJkIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IEogPSB7XG4gIGZyb206IDAsXG4gIHBpY2tlZDogW10gYXMgbnVtYmVyW10sXG4gIHRocm93czogW10gYXMgVGhyb3dbXSxcbiAgbGVnYWw6IG5ldyBNYXA8c3RyaW5nLCB7IGNvbWJvOiBUaHJvd1tdIH0+KCksXG59O1xuZnVuY3Rpb24gb3BlbkpvZHUoZnJvbTogbnVtYmVyLCBwcmVUaHJvdzogVGhyb3cgfCBudWxsKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGNvbnN0IG1vdmVzID0gRS5sZWdhbEpvZHVNb3ZlcyhwLCBnLnRhbGx5LCBnLmZvcmJpZGRlbiwgZnJvbSk7XG4gIGlmICghbW92ZXMubGVuZ3RoKSB7XG4gICAgdG9hc3QoXG4gICAgICBFLmpvZHVTb3VyY2VzKHApLmhhcyhmcm9tKVxuICAgICAgICA/ICdObyBldmVuIGNvbWJpbmF0aW9uIG9mIHlvdXIgdGhyb3dzIGNhbiBtb3ZlIHRoaXMgam9kdSdcbiAgICAgICAgOiAnQSBqb2R1IGZvcm1zIG9ubHkgZnJvbSB0d28gY29pbnMgb24gdGhlIHNhbWUgc3F1YXJlIG9mIHlvdXIgaG9tZSBjb2x1bW4nXG4gICAgKTtcbiAgICByZXR1cm47XG4gIH1cbiAgSi5mcm9tID0gZnJvbTtcbiAgSi5waWNrZWQgPSBbXTtcbiAgY29uc3QgdGhyb3dzOiBUaHJvd1tdID0gW107XG4gIEUuVEhST1dTLmZvckVhY2goKHYpID0+IHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGchLnRhbGx5W3ZdOyBpKyspIHRocm93cy5wdXNoKHYpO1xuICB9KTtcbiAgaWYgKHByZVRocm93ICYmIHRocm93cy5pbmNsdWRlcyhwcmVUaHJvdykpIEoucGlja2VkLnB1c2godGhyb3dzLmluZGV4T2YocHJlVGhyb3cpKTtcbiAgSi50aHJvd3MgPSB0aHJvd3M7XG4gIEoubGVnYWwgPSBuZXcgTWFwKG1vdmVzLm1hcCgobSkgPT4gW0UuY29tYm9LZXkobS5jb21ibyksIG1dKSk7XG4gICQoJ2pvZHUtaW5mbycpLnRleHRDb250ZW50ID1cbiAgICBFLmpvZHVTb3VyY2VzKHApLmdldChmcm9tKSA9PT0gJ2Zvcm0nXG4gICAgICA/ICdUaGVzZSB0d28gY29pbnMgd2lsbCBqb2luIGFuZCBtb3ZlIHRvZ2V0aGVyIGZyb20gbm93IG9uLidcbiAgICAgIDogJ0JvdGggY29pbnMgbW92ZSB0b2dldGhlci4gVXNlIGFueSB0aHJvd3Mgd2hvc2UgdG90YWwgaXMgZXZlbiBcdTIwMTQgdGhlIGpvZHUgbW92ZXMgaGFsZi4nO1xuICBjb25zdCBxID0gJCgnam9kdS1xdWljaycpO1xuICBxLmlubmVySFRNTCA9ICcnO1xuICBtb3Zlc1xuICAgIC5maWx0ZXIoKG0pID0+IG0uY29tYm8ubGVuZ3RoIDw9IDIgJiYgKCFwcmVUaHJvdyB8fCBtLmNvbWJvLmluY2x1ZGVzKHByZVRocm93KSkpXG4gICAgLnNvcnQoKGEsIGIpID0+IGEudG8gLSBiLnRvIHx8IGEuY29tYm8ubGVuZ3RoIC0gYi5jb21iby5sZW5ndGgpXG4gICAgLnNsaWNlKDAsIDEwKVxuICAgIC5mb3JFYWNoKChtKSA9PiB7XG4gICAgICBjb25zdCBiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBiLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNvbnN0IG4gPSBtLnRvIC0gZnJvbTtcbiAgICAgIGIudGV4dENvbnRlbnQgPSBgJHttLmNvbWJvLmpvaW4oJyArICcpfSBcdTIxOTIgJHtufSBzdGVwJHtuID4gMSA/ICdzJyA6ICcnfWA7XG4gICAgICBiLm9uY2xpY2sgPSAoKSA9PiBnb0pvZHUobS5jb21ibyk7XG4gICAgICBxLmFwcGVuZENoaWxkKGIpO1xuICAgIH0pO1xuICBpZiAoIXEuY2hpbGRyZW4ubGVuZ3RoKSBxLmlubmVySFRNTCA9ICc8c3BhbiBzdHlsZT1cImZvbnQtc2l6ZToxM3B4XCI+Tm8gb25lLSBvciB0d28tdGhyb3cgbW92ZXMgXHUyMDE0IGNvbWJpbmUgYmVsb3cuPC9zcGFuPic7XG4gIGRyYXdKVGhyb3dzKCk7XG4gIHNob3coJ2pvZHUtb3ZlcmxheScpO1xufVxuZnVuY3Rpb24gZHJhd0pUaHJvd3MoKTogdm9pZCB7XG4gIGNvbnN0IGJveCA9ICQoJ2pvZHUtdGhyb3dzJyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgSi50aHJvd3MuZm9yRWFjaCgodiwgaSkgPT4ge1xuICAgIGNvbnN0IGIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBiLnR5cGUgPSAnYnV0dG9uJztcbiAgICBiLnRleHRDb250ZW50ID0gU3RyaW5nKHYpO1xuICAgIGIuY2xhc3NOYW1lID0gSi5waWNrZWQuaW5jbHVkZXMoaSkgPyAnb24nIDogJyc7XG4gICAgYi5vbmNsaWNrID0gKCkgPT4ge1xuICAgICAgY29uc3QgayA9IEoucGlja2VkLmluZGV4T2YoaSk7XG4gICAgICBpZiAoayA+PSAwKSBKLnBpY2tlZC5zcGxpY2UoaywgMSk7XG4gICAgICBlbHNlIEoucGlja2VkLnB1c2goaSk7XG4gICAgICBkcmF3SlRocm93cygpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGIpO1xuICB9KTtcbiAgY29uc3QgY29tYm8gPSBKLnBpY2tlZC5tYXAoKGkpID0+IEoudGhyb3dzW2ldKTtcbiAgY29uc3Qgc3VtID0gY29tYm8ucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gIGNvbnN0IG0gPSBKLmxlZ2FsLmdldChFLmNvbWJvS2V5KGNvbWJvKSk7XG4gICQoJ2pvZHUtc3VtJykudGV4dENvbnRlbnQgPSAhY29tYm8ubGVuZ3RoXG4gICAgPyAnVGFwIHRocm93cyB0byBjb21iaW5lJ1xuICAgIDogYCR7Y29tYm8uam9pbignICsgJyl9ID0gJHtzdW19YCArIChzdW0gJSAyID8gJyBcdTIwMTQgdG90YWwgbXVzdCBiZSBldmVuJyA6IG0gPyBgIFx1MjE5MiBqb2R1IG1vdmVzICR7c3VtIC8gMn1gIDogJyBcdTIxOTIgbm90IGFsbG93ZWQgZnJvbSBoZXJlJyk7XG4gICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdqb2R1LWdvJykuZGlzYWJsZWQgPSAhbTtcbn1cbmZ1bmN0aW9uIGdvSm9kdShjb21ibzogVGhyb3dbXSk6IHZvaWQge1xuICBoaWRlKCdqb2R1LW92ZXJsYXknKTtcbiAgZG9Kb2R1TW92ZShKLmZyb20sIGNvbWJvKTtcbn1cbiQoJ2pvZHUtZ28nKS5vbmNsaWNrID0gKCkgPT4gZ29Kb2R1KEoucGlja2VkLm1hcCgoaSkgPT4gSi50aHJvd3NbaV0pKTtcbiQoJ2pvZHUtY2FuY2VsJykub25jbGljayA9ICgpID0+IGhpZGUoJ2pvZHUtb3ZlcmxheScpO1xuJCgncGljay1jYW5jZWwnKS5vbmNsaWNrID0gKCkgPT4gaGlkZSgncGljay1vdmVybGF5Jyk7XG4kKCdidG4tam9kdScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsKSBvcGVuSm9kdSh1aS5zZWxGcm9tLCBudWxsKTtcbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gdW5kbyAvIHJlZG8gLyBuZXh0IC8gYWxsIHNpeCAtLS0tLS0tLS0tLS0tLS0tXG5mdW5jdGlvbiBkb1VuZG8oKTogdm9pZCB7XG4gIGlmICghZyB8fCAhRS51bmRvKGcpKSByZXR1cm47XG4gIHJlY0V2KHsgazogJ3VuZG8nIH0pO1xuICBjbGVhclNlbCgpO1xuICBhdWRpby5wbGF5KCd1aV9jbGljaycsIDAuNSk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xufVxuZnVuY3Rpb24gZG9SZWRvKCk6IHZvaWQge1xuICBpZiAoIWcgfHwgIUUucmVkbyhnKSkgcmV0dXJuO1xuICByZWNFdih7IGs6ICdyZWRvJyB9KTtcbiAgY2xlYXJTZWwoKTtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjUpO1xuICBzYXZlKCk7XG4gIHJlZnJlc2goKTtcbn1cbmZ1bmN0aW9uIGRvTmV4dCgpOiB2b2lkIHtcbiAgaWYgKCFnIHx8ICFFLm5leHQoZykpIHJldHVybjtcbiAgcmVjRXYoeyBrOiAnbmV4dCcgfSk7XG4gIGNsZWFyU2VsKCk7XG4gIHVpLmxhc3RSb2xsID0gbnVsbDtcbiAgdHVybk51bWJlcisrO1xuICBhaUNvb2xkb3duID0gMC41NTtcbiAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjU1KTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG59XG5mdW5jdGlvbiBkb0FsbDYoKTogdm9pZCB7XG4gIGlmICghZykgcmV0dXJuO1xuICBjb25zdCBzZWF0ID0gRS5jdXIoZykuc2VhdDtcbiAgY29uc3QgZXYgPSBFLmRvQWxsNihnKTtcbiAgaWYgKCFldikgcmV0dXJuO1xuICByZWNFdih7IGs6ICdhbGw2JyB9KTtcbiAgY2xlYXJTZWwoKTtcbiAgYXVkaW8ucGxheSgncGF6aHV0aGFsJywgMC44KTtcbiAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgMCwgMHhmZmUwNjYsIDI4KTtcbiAgdG9hc3QoJ0FsbCA2IGNvaW5zIGFyZSBvdXQhJyk7XG4gIHNhdmUoKTtcbiAgcmVmcmVzaCgpO1xufVxuY29uc3QgaHVtYW5Pbmx5ID0gKGZuOiAoKSA9PiB2b2lkKSA9PiAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBpZiAoIWcgfHwgdWkucmVwbGF5IHx8IGJ1c3lIYXJkKCkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGZuKCk7XG59O1xuJCgnYnRuLXVuZG8nKS5vbmNsaWNrID0gaHVtYW5Pbmx5KGRvVW5kbyk7XG4kKCdidG4tcmVkbycpLm9uY2xpY2sgPSBodW1hbk9ubHkoZG9SZWRvKTtcbiQoJ2J0bi1uZXh0Jykub25jbGljayA9IGh1bWFuT25seShkb05leHQpO1xuJCgnYnRuLWFsbDYnKS5vbmNsaWNrID0gaHVtYW5Pbmx5KGRvQWxsNik7XG4kKCdyb2xsLXRyYXknKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgaWYgKCEkKCdyb2xsLXRyYXknKS5jbGFzc0xpc3QuY29udGFpbnMoJ2Rpc2FibGVkJykpIGh1bWFuUm9sbCgpO1xuICBlbHNlIGlmIChhdXRvVHVybigpKSB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG59KTtcbiQoJ3JvbGwtdHJheScpLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmICEkKCdyb2xsLXRyYXknKS5jbGFzc0xpc3QuY29udGFpbnMoJ2Rpc2FibGVkJykpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgaHVtYW5Sb2xsKCk7XG4gIH1cbn0pO1xuXG5zY2VuZTNkLm9uUGllY2VDbGlja2VkID0gKGlkKSA9PiBvblBpZWNlVGFwcGVkKGlkKTtcbnNjZW5lM2Qub25PdGhlclBpZWNlQ2xpY2tlZCA9IChpZCkgPT4ge1xuICBpZiAoIWcgfHwgZy5vdmVyIHx8IGJ1c3lIYXJkKCkgfHwgdWkucmVwbGF5KSByZXR1cm47XG4gIGlmIChjcm93ZFpvb20oaWQpKSByZXR1cm47XG4gIC8vIG93biBjb2luIHdoaWxlIGl0IGlzIHRpbWUgdG8gcm9sbDogc2FtZSBhbnN3ZXIgYXMgdGhlIDJEIGdhbWUgKFwiUm9sbCBmaXJzdFwiKVxuICBpZiAocGFyc2VQaWVjZUlkKGlkKS5waSA9PT0gZy50dXJuICYmICFhdXRvVHVybigpKSB7XG4gICAgb25QaWVjZVRhcHBlZChpZCk7XG4gICAgcmV0dXJuO1xuICB9XG4gIHNjZW5lM2Qub25FbXB0eUNsaWNrZWQ/LigpO1xufTtcbnNjZW5lM2Qub25EaWNlVHJheUNsaWNrZWQgPSAoKSA9PiBodW1hblJvbGwoKTtcbnNjZW5lM2Qub25FbXB0eUNsaWNrZWQgPSAoKSA9PiB7XG4gIGlmICghZyB8fCB1aS5yZXBsYXkpIHJldHVybjtcbiAgaWYgKGF1dG9UdXJuKCkpIHtcbiAgICB0b2FzdCgnQ29tcHV0ZXIgaXMgcGxheWluZyBcdTIwMTQgd2FpdCBmb3IgeW91ciB0dXJuJywgMTUwMCwgdHJ1ZSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGlmICh1aS5zZWxGcm9tICE9PSBudWxsIHx8IHVpLnNlbFRocm93KSB7XG4gICAgY2xlYXJTZWwoKTtcbiAgICByZWZyZXNoKCk7XG4gIH1cbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gY29tcHV0ZXIgcGxheWVycyAodGhlIDJEIGdhbWUncyBBSSkgLS0tLS0tLS0tLS0tLS0tLVxuZnVuY3Rpb24gc3RlcEFJKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgaWYgKCFnIHx8ICFhdXRvVHVybigpIHx8IGJ1c3koKSB8fCBvdmVybGF5T3BlbigpKSByZXR1cm47XG4gIGFpQ29vbGRvd24gLT0gZHQ7XG4gIGlmIChhaUNvb2xkb3duID4gMCkgcmV0dXJuO1xuICBhaUNvb2xkb3duID0gMC42NTtcbiAgY29uc3QgYSA9IGRlY2lkZUFJKGcpO1xuICBpZiAoIWEpIHJldHVybjtcbiAgdWkuYWlBY3RpbmcgPSB0cnVlO1xuICB0cnkge1xuICAgIGlmIChhLmsgPT09ICdyb2xsJykgZG9Sb2xsKCk7XG4gICAgZWxzZSBpZiAoYS5rID09PSAnbmV4dCcpIGRvTmV4dCgpO1xuICAgIGVsc2UgaWYgKGEuayA9PT0gJ3VuZG8nKSBkb1VuZG8oKTtcbiAgICBlbHNlIGlmIChhLmsgPT09ICdhbGw2JykgZG9BbGw2KCk7XG4gICAgZWxzZSBpZiAoYS5rID09PSAnbW92ZScpIHtcbiAgICAgIHVpLnNlbFRocm93ID0gYS50O1xuICAgICAgdHJ5TW92ZShhLmZyb20sIGEudCk7XG4gICAgfSBlbHNlIGlmIChhLmsgPT09ICdqb2R1Jykge1xuICAgICAgaWYgKGRvSm9kdU1vdmUoYS5mcm9tLCBhLmNvbWJvKSkgdG9hc3QoYEpvZHU6ICR7YS5jb21iby5qb2luKCcgKyAnKX1gLCAxMjAwLCB0cnVlKTtcbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgdWkuYWlBY3RpbmcgPSBmYWxzZTtcbiAgfVxufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGZpbmlzaGluZyBwbGFjZXMgLS0tLS0tLS0tLS0tLS0tLVxuZnVuY3Rpb24gc2hvd1dpbigpOiB2b2lkIHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIHJlbmRlclJhbmtzKGcpO1xuICBzaG93KCd2aWN0b3J5LW92ZXJsYXknKTtcbn1cbiQoJ2J0bi1yZW1hdGNoJykub25jbGljayA9ICgpID0+IHtcbiAgaGlkZSgndmljdG9yeS1vdmVybGF5Jyk7XG4gIHNlYXRzU3QgPSBsb2FkU2VhdHMoKTtcbiAgc3RhcnRHYW1lKGZhbHNlKTtcbn07XG4kKCdidG4tc2V0dXAnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgb3BlblNldHVwKCk7XG59O1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIG1lbnUgLS0tLS0tLS0tLS0tLS0tLVxuJCgnYnRuLW1lbnUnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBhdWRpby51bmxvY2soKTtcbiAgZnVsbExhYmVsKCk7XG4gIGF1dG9MYWJlbCgpO1xuICByZWNMYWJlbCgpO1xuICBzaG93KCdtZW51LW92ZXJsYXknKTtcbn07XG4kKCdtLWNsb3NlJykub25jbGljayA9ICgpID0+IGhpZGUoJ21lbnUtb3ZlcmxheScpO1xuZnVuY3Rpb24gYXV0b0xhYmVsKCk6IHZvaWQge1xuICAkKCdtLWF1dG8nKS50ZXh0Q29udGVudCA9ICdcdUQ4M0VcdUREMTYgQXV0by1tb3ZlOiAnICsgKHVpLmF1dG8gPyAnT24nIDogJ09mZicpO1xufVxuJCgnbS1hdXRvJykub25jbGljayA9ICgpID0+IHtcbiAgdWkuYXV0byA9ICF1aS5hdXRvO1xuICBsc1NldChLRVkuYXV0bywgdWkuYXV0byA/ICcxJyA6ICcwJyk7XG4gIGF1dG9MYWJlbCgpO1xuICB0b2FzdCgnQXV0by1tb3ZlICcgKyAodWkuYXV0byA/ICdvbicgOiAnb2ZmJykpO1xufTtcbmxldCBpbmZvRnJvbTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG5mdW5jdGlvbiBvcGVuSW5mbyhpZDogc3RyaW5nLCBmcm9tOiBzdHJpbmcpOiB2b2lkIHtcbiAgaW5mb0Zyb20gPSBmcm9tO1xuICBpZiAoZnJvbSA9PT0gJ21lbnUnKSBoaWRlKCdtZW51LW92ZXJsYXknKTtcbiAgc2hvdyhpZCk7XG59XG5mdW5jdGlvbiBjbG9zZUluZm8oaWQ6IHN0cmluZyk6IHZvaWQge1xuICBoaWRlKGlkKTtcbiAgaWYgKGluZm9Gcm9tID09PSAnbWVudScpIHNob3coJ21lbnUtb3ZlcmxheScpO1xuICBpbmZvRnJvbSA9IG51bGw7XG59XG4kKCdtLXJ1bGVzJykub25jbGljayA9ICgpID0+IG9wZW5JbmZvKCdydWxlcy1vdmVybGF5JywgJ21lbnUnKTtcbiQoJ20taGlzdCcpLm9uY2xpY2sgPSAoKSA9PiBvcGVuSW5mbygnaGlzdC1vdmVybGF5JywgJ21lbnUnKTtcbiQoJ2J0bi1ydWxlczInKS5vbmNsaWNrID0gKCkgPT4gb3BlbkluZm8oJ3J1bGVzLW92ZXJsYXknLCAnc2V0dXAnKTtcbiQoJ2J0bi1jbG9zZS1ydWxlcycpLm9uY2xpY2sgPSAoKSA9PiBjbG9zZUluZm8oJ3J1bGVzLW92ZXJsYXknKTtcbiQoJ2hpc3QtY2xvc2UnKS5vbmNsaWNrID0gKCkgPT4gY2xvc2VJbmZvKCdoaXN0LW92ZXJsYXknKTtcbiQoJ20tbmV3Jykub25jbGljayA9ICgpID0+IHtcbiAgaGlkZSgnbWVudS1vdmVybGF5Jyk7XG4gIG9wZW5TZXR1cCgpO1xufTtcbiQoJ20tYm9hcmQnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBjb25zdCBib3ggPSAkKCdib2FyZC1saXN0Jyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgQk9BUkRTLmZvckVhY2goKGIpID0+IHtcbiAgICBjb25zdCBkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgZC5jbGFzc05hbWUgPSAnYm9hcmQtb3B0JyArIChiLmlkID09PSBib2FyZElkID8gJyBzZWwnIDogJycpO1xuICAgIGQuaW5uZXJIVE1MID0gYDxpbWcgc3JjPVwiJHtiLnNyY31cIiBhbHQ9XCJcIj48Yj4ke2IubmFtZX08L2I+JHtiLmlkID09PSBib2FyZElkID8gJzxzcGFuIGNsYXNzPVwidGlja1wiPlx1MjcxNDwvc3Bhbj4nIDogJyd9YDtcbiAgICBkLm9uY2xpY2sgPSAoKSA9PiB7XG4gICAgICBib2FyZElkID0gYi5pZDtcbiAgICAgIGxzU2V0KEtFWS5ib2FyZCwgYi5pZCk7XG4gICAgICBib2FyZExhYmVsKCk7XG4gICAgICBoaWRlKCdib2FyZC1vdmVybGF5Jyk7XG4gICAgICBoaWRlKCdtZW51LW92ZXJsYXknKTtcbiAgICAgIHJlZnJlc2goKTtcbiAgICAgIHRvYXN0KGIubmFtZSk7XG4gICAgfTtcbiAgICBib3guYXBwZW5kQ2hpbGQoZCk7XG4gIH0pO1xuICBzaG93KCdib2FyZC1vdmVybGF5Jyk7XG59O1xuJCgnYm9hcmQtY2xvc2UnKS5vbmNsaWNrID0gKCkgPT4gaGlkZSgnYm9hcmQtb3ZlcmxheScpO1xuJCgnem9vbS1jbG9zZScpLm9uY2xpY2sgPSAoKSA9PiBoaWRlKCd6b29tLW92ZXJsYXknKTtcbiQoJ2J0bi16b29tJykub25jbGljayA9ICgpID0+IHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGNvbnN0IG9uID0gc2NlbmUzZC50b2dnbGVab29tKEUuY3VyKGcpLnNlYXQgYXMgMCB8IDEgfCAyIHwgMyk7XG4gICQoJ2J0bi16b29tJykuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgb24pO1xufTtcbiQoJ20tdmlldycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGhpZGUoJ21lbnUtb3ZlcmxheScpO1xuICBzY2VuZTNkLnJlc2V0Q2FtZXJhKGZhbHNlKTtcbiAgJCgnYnRuLXpvb20nKS5jbGFzc0xpc3QucmVtb3ZlKCdhY3RpdmUnKTtcbn07XG4kKCdidG4tcmVzZXQtdmlldycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGF1ZGlvLnBsYXkoJ3VpX2NsaWNrJywgMC40NSk7XG4gIHNjZW5lM2QucmVzZXRDYW1lcmEoZmFsc2UpO1xuICAkKCdidG4tem9vbScpLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xufTtcbiQoJ2J0bi1hdWRpbycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBjb25zdCBuZXh0ID0gIWF1ZGlvLm11dGVkO1xuICBhdWRpby5zZXRNdXRlZChuZXh0KTtcbiAgc2F2ZVNldHRpbmcoJ2RoYXlhbV9tdXRlZCcsIG5leHQgPyAnMScgOiAnMCcpLmNhdGNoKCgpID0+IHt9KTtcbiAgJCgnYnRuLWF1ZGlvJykudGV4dENvbnRlbnQgPSBuZXh0ID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJztcbn07XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gZnVsbCBzY3JlZW4gKyBrZWVwIHNjcmVlbiBhd2FrZSAoYXMgaW4gdGhlIDJEIGdhbWUpIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IGRvY0FueSA9IGRvY3VtZW50IGFzIGFueTtcbmNvbnN0IGZzRWwgPSAoKTogRWxlbWVudCB8IG51bGwgPT4gZG9jdW1lbnQuZnVsbHNjcmVlbkVsZW1lbnQgfHwgZG9jQW55LndlYmtpdEZ1bGxzY3JlZW5FbGVtZW50IHx8IG51bGw7XG5jb25zdCBmc0F2YWlsID0gKCk6IGJvb2xlYW4gPT4gISEoZG9jdW1lbnQuZG9jdW1lbnRFbGVtZW50LnJlcXVlc3RGdWxsc2NyZWVuIHx8IChkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQgYXMgYW55KS53ZWJraXRSZXF1ZXN0RnVsbHNjcmVlbik7XG5jb25zdCBhcHBGdWxsID0gKCk6IGJvb2xlYW4gPT4gbWF0Y2hNZWRpYSgnKGRpc3BsYXktbW9kZTogZnVsbHNjcmVlbiknKS5tYXRjaGVzO1xubGV0IGZ1bGxQcmVmID0gbHNHZXQoS0VZLmZ1bGwpICE9PSAnMCc7IC8vIGZ1bGwgc2NyZWVuIG9uIGJ5IGRlZmF1bHQsIGFzIGluIHRoZSAyRCBnYW1lXG5mdW5jdGlvbiBmdWxsTGFiZWwoKTogdm9pZCB7XG4gICQoJ20tZnVsbCcpLnRleHRDb250ZW50ID0gJ1x1MjZGNiBGdWxsIHNjcmVlbjogJyArIChmdWxsUHJlZiA/ICdPbicgOiAnT2ZmJyk7XG59XG5mdW5jdGlvbiBlbnRlckZ1bGwoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGQgPSBkb2N1bWVudC5kb2N1bWVudEVsZW1lbnQgYXMgYW55O1xuICBjb25zdCBmID0gZC5yZXF1ZXN0RnVsbHNjcmVlbiB8fCBkLndlYmtpdFJlcXVlc3RGdWxsc2NyZWVuO1xuICBpZiAoIWYpIHJldHVybiBQcm9taXNlLnJlamVjdCgpO1xuICB0cnkge1xuICAgIHJldHVybiBQcm9taXNlLnJlc29sdmUoZi5jYWxsKGQsIHsgbmF2aWdhdGlvblVJOiAnaGlkZScgfSkpLnRoZW4oKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgKHNjcmVlbiBhcyBhbnkpLm9yaWVudGF0aW9uPy5sb2NrPy4oJ2FueScpPy5jYXRjaD8uKCgpID0+IHt9KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvKiBpZ25vcmUgKi9cbiAgICAgIH1cbiAgICB9KTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChlKTtcbiAgfVxufVxuZnVuY3Rpb24gZXhpdEZ1bGwoKTogdm9pZCB7XG4gIGNvbnN0IGYgPSBkb2N1bWVudC5leGl0RnVsbHNjcmVlbiB8fCBkb2NBbnkud2Via2l0RXhpdEZ1bGxzY3JlZW47XG4gIGlmIChmICYmIGZzRWwoKSkgZi5jYWxsKGRvY3VtZW50KTtcbn1cbiQoJ20tZnVsbCcpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGZ1bGxQcmVmID0gIWZ1bGxQcmVmO1xuICBpZiAoZnVsbFByZWYpIHtcbiAgICBpZiAoIWZzQXZhaWwoKSkgdG9hc3QoJ1RoaXMgYnJvd3NlciBjYW5ub3QgZ28gZnVsbCBzY3JlZW4nKTtcbiAgICBlbHNlIGVudGVyRnVsbCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSBlbHNlIHtcbiAgICBleGl0RnVsbCgpO1xuICAgIHRvYXN0KGFwcEZ1bGwoKSA/ICdGdWxsIHNjcmVlbiBvZmYgKHRoZSBpbnN0YWxsZWQgYXBwIG1heSBzdGlsbCBoaWRlIHRoZSBzdGF0dXMgYmFyKScgOiAnRnVsbCBzY3JlZW4gb2ZmJyk7XG4gIH1cbiAgbHNTZXQoS0VZLmZ1bGwsIGZ1bGxQcmVmID8gJzEnIDogJzAnKTtcbiAgZnVsbExhYmVsKCk7XG59O1xuWydmdWxsc2NyZWVuY2hhbmdlJywgJ3dlYmtpdGZ1bGxzY3JlZW5jaGFuZ2UnXS5mb3JFYWNoKChldikgPT5cbiAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihldiwgKCkgPT4ge1xuICAgIGZ1bGxMYWJlbCgpO1xuICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHNjZW5lM2QuaGFuZGxlUmVzaXplKCksIDEyMCk7XG4gIH0pXG4pO1xuY29uc3QgdGFsbGVzdDogUmVjb3JkPHN0cmluZywgbnVtYmVyPiA9IHt9O1xuY29uc3Qgb3JpZW50S2V5ID0gKCkgPT4gKGlubmVyV2lkdGggPiBpbm5lckhlaWdodCA/ICdMJyA6ICdQJyk7XG5mdW5jdGlvbiBub3RlSGVpZ2h0KCk6IHZvaWQge1xuICBjb25zdCBrID0gb3JpZW50S2V5KCk7XG4gIHRhbGxlc3Rba10gPSBNYXRoLm1heCh0YWxsZXN0W2tdIHx8IDAsIGlubmVySGVpZ2h0KTtcbn1cbm5vdGVIZWlnaHQoKTtcbmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIG5vdGVIZWlnaHQpO1xuY29uc3QgYmFyc1Nob3dpbmcgPSAoKSA9PiBpbm5lckhlaWdodCA8ICh0YWxsZXN0W29yaWVudEtleSgpXSB8fCAwKSAtIDEyO1xuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihcbiAgJ3BvaW50ZXJkb3duJyxcbiAgKGUpID0+IHtcbiAgICBjb25zdCB0ID0gZS50YXJnZXQgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmICh0ICYmIHQuY2xvc2VzdCAmJiB0LmNsb3Nlc3QoJ1tkYXRhLW5vZnNdJykpIHJldHVybjtcbiAgICBpZiAoIWZ1bGxQcmVmIHx8IGZzRWwoKSB8fCAhZnNBdmFpbCgpKSByZXR1cm47XG4gICAgaWYgKGFwcEZ1bGwoKSAmJiAhYmFyc1Nob3dpbmcoKSkgcmV0dXJuO1xuICAgIGVudGVyRnVsbCgpLmNhdGNoKCgpID0+IHt9KTtcbiAgfSxcbiAgdHJ1ZVxuKTtcbmxldCB3YWtlOiBhbnkgPSBudWxsO1xuZnVuY3Rpb24ga2VlcEF3YWtlKCk6IHZvaWQge1xuICB0cnkge1xuICAgIGNvbnN0IG5hdiA9IG5hdmlnYXRvciBhcyBhbnk7XG4gICAgaWYgKCd3YWtlTG9jaycgaW4gbmF2ICYmIGRvY3VtZW50LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ3Zpc2libGUnICYmICF3YWtlKVxuICAgICAgbmF2Lndha2VMb2NrXG4gICAgICAgIC5yZXF1ZXN0KCdzY3JlZW4nKVxuICAgICAgICAudGhlbigodzogYW55KSA9PiB7XG4gICAgICAgICAgd2FrZSA9IHc7XG4gICAgICAgICAgdy5hZGRFdmVudExpc3RlbmVyKCdyZWxlYXNlJywgKCkgPT4gKHdha2UgPSBudWxsKSk7XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7fSk7XG4gIH0gY2F0Y2gge1xuICAgIC8qIGlnbm9yZSAqL1xuICB9XG59XG5kb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd2aXNpYmlsaXR5Y2hhbmdlJywga2VlcEF3YWtlKTtcbmRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywga2VlcEF3YWtlLCB7IG9uY2U6IHRydWUgfSk7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gc2F2ZSAvIGxvYWQgLyByZWNvcmQgLyByZXBsYXkgKHNhbWUgZmlsZXMgYXMgdGhlIDJEIGdhbWUpIC0tLS0tLS0tLS0tLS0tLS1cbmNvbnN0IHN0YW1wID0gKCkgPT4ge1xuICBjb25zdCBkID0gbmV3IERhdGUoKTtcbiAgY29uc3QgeiA9IChuOiBudW1iZXIpID0+IFN0cmluZyhuKS5wYWRTdGFydCgyLCAnMCcpO1xuICByZXR1cm4gYCR7ZC5nZXRGdWxsWWVhcigpfS0ke3ooZC5nZXRNb250aCgpICsgMSl9LSR7eihkLmdldERhdGUoKSl9LSR7eihkLmdldEhvdXJzKCkpfSR7eihkLmdldE1pbnV0ZXMoKSl9YDtcbn07XG5mdW5jdGlvbiBkb3dubG9hZEpTT04ob2JqOiB1bmtub3duLCBuYW1lOiBzdHJpbmcpOiB2b2lkIHtcbiAgY29uc3QgYmxvYiA9IG5ldyBCbG9iKFtKU09OLnN0cmluZ2lmeShvYmosIG51bGwsIDEpXSwgeyB0eXBlOiAnYXBwbGljYXRpb24vanNvbicgfSk7XG4gIGNvbnN0IGEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdhJyk7XG4gIGEuaHJlZiA9IFVSTC5jcmVhdGVPYmplY3RVUkwoYmxvYik7XG4gIGEuZG93bmxvYWQgPSBuYW1lO1xuICBkb2N1bWVudC5ib2R5LmFwcGVuZENoaWxkKGEpO1xuICBhLmNsaWNrKCk7XG4gIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICBVUkwucmV2b2tlT2JqZWN0VVJMKGEuaHJlZik7XG4gICAgYS5yZW1vdmUoKTtcbiAgfSwgMTUwMCk7XG59XG5sZXQgcGlja0ZpbGU6ICgoZDogYW55KSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuJDxIVE1MSW5wdXRFbGVtZW50PignZmlsZS1pbicpLm9uY2hhbmdlID0gKGUpID0+IHtcbiAgY29uc3QgaW5wdXQgPSBlLnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBmID0gaW5wdXQuZmlsZXMgJiYgaW5wdXQuZmlsZXNbMF07XG4gIGlucHV0LnZhbHVlID0gJyc7XG4gIGlmICghZiB8fCAhcGlja0ZpbGUpIHJldHVybjtcbiAgY29uc3QgY2IgPSBwaWNrRmlsZTtcbiAgY29uc3QgciA9IG5ldyBGaWxlUmVhZGVyKCk7XG4gIHIub25sb2FkID0gKCkgPT4ge1xuICAgIGxldCBkID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgZCA9IEpTT04ucGFyc2UoU3RyaW5nKHIucmVzdWx0KSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICBkID0gbnVsbDtcbiAgICB9XG4gICAgY2IoZCk7XG4gIH07XG4gIHIucmVhZEFzVGV4dChmKTtcbn07XG5mdW5jdGlvbiBjaG9vc2VGaWxlKGNiOiAoZDogYW55KSA9PiB2b2lkKTogdm9pZCB7XG4gIHBpY2tGaWxlID0gY2I7XG4gICQoJ2ZpbGUtaW4nKS5jbGljaygpO1xufVxuY29uc3QgaW5Qcm9ncmVzcyA9ICgpID0+ICEhKGcgJiYgIWcub3ZlciAmJiBnLnBsYXllcnMuc29tZSgocCkgPT4gcC5vcGVuZWQpKTtcbmZ1bmN0aW9uIGNsb3NlT3ZlcmxheXMoKTogdm9pZCB7XG4gIFsndGl0bGUtb3ZlcmxheScsICdtZW51LW92ZXJsYXknXS5mb3JFYWNoKGhpZGUpO1xuICBzY2VuZTNkLnNldFRpdGxlTW9kZShmYWxzZSk7XG4gICQoJ2h1ZC1yb290Jykuc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgJCgnaW4tZ2FtZS1kb2NrJykuc3R5bGUuZGlzcGxheSA9ICdmbGV4Jztcbn1cblxuJCgnbS1zYXZlJykub25jbGljayA9ICgpID0+IHtcbiAgaWYgKCFnKSByZXR1cm47XG4gIGRvd25sb2FkSlNPTih7IGFwcDogJ2RoYXlhbScsIHR5cGU6ICdzYXZlJywgdmVyc2lvbjogMSwgc2F2ZWRBdDogbmV3IERhdGUoKS50b0lTT1N0cmluZygpLCBnYW1lOiBjbGVhbkdhbWUoZykgfSwgYGRoYXlhbS0zZC0ke3N0YW1wKCl9Lmpzb25gKTtcbiAgdG9hc3QoJ0dhbWUgc2F2ZWQgdG8geW91ciBEb3dubG9hZHMnKTtcbn07XG5mdW5jdGlvbiBzZXRHYW1lKHg6IEVuZ2luZUdhbWUpOiB2b2lkIHtcbiAgZyA9IHg7XG4gIGNsZWFyU2VsKCk7XG4gIHVpLmZ4ID0gZmFsc2U7XG4gIHVpLnJvbGxpbmcgPSBmYWxzZTtcbiAgZnhQZW5kaW5nID0gbnVsbDtcbiAgdWkubGFzdFJvbGwgPSBudWxsO1xuICB0dXJuTnVtYmVyID0gMTtcbiAgYWlDb29sZG93biA9IDAuNjU7XG59XG5mdW5jdGlvbiBsb2FkRmxvdygpOiB2b2lkIHtcbiAgY2hvb3NlRmlsZShhc3luYyAoZCkgPT4ge1xuICAgIGlmICghZCB8fCBkLmFwcCAhPT0gJ2RoYXlhbScpIHtcbiAgICAgIHRvYXN0KCdUaGF0IGlzIG5vdCBhIERoYXlhbSBmaWxlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChkLnR5cGUgPT09ICdyZWNvcmRpbmcnKSB7XG4gICAgICB0b2FzdCgnVGhhdCBmaWxlIGlzIGEgcmVjb3JkaW5nIFx1MjAxNCB1c2UgXCJQbGF5IGEgcmVjb3JkaW5nXCInKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgeCA9IGQuZ2FtZTtcbiAgICBjb25zdCBlcnIgPSB2YWxpZEdhbWUoeCk7XG4gICAgaWYgKGVycikge1xuICAgICAgdG9hc3QoJ0Nhbm5vdCBsb2FkOiAnICsgZXJyLCA0MDAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGluUHJvZ3Jlc3MoKSAmJiAhc2hvd24oJ3RpdGxlLW92ZXJsYXknKSAmJiAhKGF3YWl0IGFzaygnUmVwbGFjZSB0aGUgY3VycmVudCBnYW1lIHdpdGggdGhlIHNhdmVkIG9uZT8nLCAnTG9hZCBzYXZlZCBnYW1lJykpKSByZXR1cm47XG4gICAgc3RvcFJlY29yZGluZyh0cnVlKTtcbiAgICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgICBzZXRHYW1lKHgpO1xuICAgIGNsb3NlT3ZlcmxheXMoKTtcbiAgICBzYXZlKCk7XG4gICAgcmVmcmVzaCh0cnVlKTtcbiAgICB0b2FzdCgnU2F2ZWQgZ2FtZSBsb2FkZWQgXHUyMDE0IGNhcnJ5IG9uIScpO1xuICAgIGlmIChkLnRlc3QgJiYgZC50ZXN0LmV4cGVjdCkgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gYXNrKGAke2QudGVzdC50aXRsZX1cXG5cXG5FeHBlY3RlZDogJHtkLnRlc3QuZXhwZWN0fWAsICdTdGFydCB0ZXN0JyksIDMwMCk7XG4gIH0pO1xufVxuJCgnbS1sb2FkJykub25jbGljayA9IGxvYWRGbG93O1xuJCgnYnRuLWxvYWQyJykub25jbGljayA9IGxvYWRGbG93O1xuXG5mdW5jdGlvbiBwZXJzaXN0UmVjKCk6IHZvaWQge1xuICBsc1NldChLRVkucmVjLCB1aS5yZWMgPyBKU09OLnN0cmluZ2lmeSh1aS5yZWMpIDogbnVsbCk7XG59XG5mdW5jdGlvbiByZWNMYWJlbCgpOiB2b2lkIHtcbiAgJCgnbS1yZWMnKS50ZXh0Q29udGVudCA9IHVpLnJlYyA/IGBcdTIzRjkgU3RvcCByZWNvcmRpbmcgJiBzYXZlICgke3VpLnJlYy5ldmVudHMubGVuZ3RofSBzdGVwcylgIDogJ1x1MjNGQSBTdGFydCByZWNvcmRpbmcnO1xuICAkKCdyZWMtZG90JykuY2xhc3NMaXN0LnRvZ2dsZSgnb24nLCAhIXVpLnJlYyAmJiAhdWkucmVwbGF5KTtcbn1cbmZ1bmN0aW9uIHN0YXJ0UmVjb3JkaW5nKCk6IHZvaWQge1xuICBpZiAoIWcpIHJldHVybjtcbiAgdWkucmVjID0geyBzdGFydGVkQXQ6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKSwgc3RhcnQ6IEUuY2xvbmUoZyksIGV2ZW50czogW10gfTtcbiAgcGVyc2lzdFJlYygpO1xuICByZWNMYWJlbCgpO1xuICB0b2FzdCgnXHUyM0ZBIFJlY29yZGluZyBzdGFydGVkJyk7XG59XG5mdW5jdGlvbiBzdG9wUmVjb3JkaW5nKHNpbGVudCA9IGZhbHNlKTogdm9pZCB7XG4gIGlmICghdWkucmVjKSByZXR1cm47XG4gIGNvbnN0IHIgPSB1aS5yZWM7XG4gIHVpLnJlYyA9IG51bGw7XG4gIHBlcnNpc3RSZWMoKTtcbiAgcmVjTGFiZWwoKTtcbiAgaWYgKCFyLmV2ZW50cy5sZW5ndGgpIHtcbiAgICBpZiAoIXNpbGVudCkgdG9hc3QoJ05vdGhpbmcgd2FzIHJlY29yZGVkJyk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGRvd25sb2FkSlNPTihcbiAgICB7IGFwcDogJ2RoYXlhbScsIHR5cGU6ICdyZWNvcmRpbmcnLCB2ZXJzaW9uOiAxLCByZWNvcmRlZEF0OiByLnN0YXJ0ZWRBdCwgc3RlcHM6IHIuZXZlbnRzLmxlbmd0aCwgc3RhcnQ6IHIuc3RhcnQsIGV2ZW50czogci5ldmVudHMgfSxcbiAgICBgZGhheWFtLTNkLXJlY29yZGluZy0ke3N0YW1wKCl9Lmpzb25gXG4gICk7XG4gIHRvYXN0KGBSZWNvcmRpbmcgc2F2ZWQgdG8gRG93bmxvYWRzICgke3IuZXZlbnRzLmxlbmd0aH0gc3RlcHMpYCk7XG59XG5mdW5jdGlvbiByZWNFdihlOiBSZWNFdmVudCk6IHZvaWQge1xuICBpZiAoIXVpLnJlYyB8fCB1aS5yZXBsYXkgfHwgIWcpIHJldHVybjtcbiAgdWkucmVjLmV2ZW50cy5wdXNoKGUpO1xuICBwZXJzaXN0UmVjKCk7XG4gIHJlY0xhYmVsKCk7XG4gIGlmIChnLm92ZXIpIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHN0b3BSZWNvcmRpbmcoKSwgMTUwMCk7XG59XG4kKCdtLXJlYycpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGlmICh1aS5yZWMpIHN0b3BSZWNvcmRpbmcoKTtcbiAgZWxzZSBpZiAoZykgc3RhcnRSZWNvcmRpbmcoKTtcbiAgaGlkZSgnbWVudS1vdmVybGF5Jyk7XG59O1xuXG5jb25zdCBzbGVlcCA9IChtczogbnVtYmVyKSA9PiBuZXcgUHJvbWlzZTx2b2lkPigocikgPT4gd2luZG93LnNldFRpbWVvdXQociwgbXMpKTtcbmNvbnN0IGlkbGUgPSBhc3luYyAoKSA9PiB7XG4gIHdoaWxlIChidXN5KCkpIGF3YWl0IHNsZWVwKDQwKTtcbn07XG5mdW5jdGlvbiBwbGF5RmxvdygpOiB2b2lkIHtcbiAgY2hvb3NlRmlsZShhc3luYyAoZCkgPT4ge1xuICAgIGlmICghZCB8fCBkLmFwcCAhPT0gJ2RoYXlhbScpIHtcbiAgICAgIHRvYXN0KCdUaGF0IGlzIG5vdCBhIERoYXlhbSBmaWxlJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChkLnR5cGUgIT09ICdyZWNvcmRpbmcnIHx8ICFBcnJheS5pc0FycmF5KGQuZXZlbnRzKSkge1xuICAgICAgdG9hc3QoJ1RoYXQgZmlsZSBpcyBhIHNhdmVkIGdhbWUgXHUyMDE0IHVzZSBcIkxvYWQgc2F2ZWQgZ2FtZVwiJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IGVyciA9IHZhbGlkR2FtZShkLnN0YXJ0KTtcbiAgICBpZiAoZXJyKSB7XG4gICAgICB0b2FzdCgnQ2Fubm90IHBsYXk6ICcgKyBlcnIsIDQwMDApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoaW5Qcm9ncmVzcygpICYmICFzaG93bigndGl0bGUtb3ZlcmxheScpICYmICEoYXdhaXQgYXNrKCdQbGF5aW5nIHRoZSByZWNvcmRpbmcgd2lsbCByZXBsYWNlIHRoZSBjdXJyZW50IGdhbWUuJywgJ1BsYXkgcmVjb3JkaW5nJykpKSByZXR1cm47XG4gICAgc3RvcFJlY29yZGluZyh0cnVlKTtcbiAgICBoaWRlKCd2aWN0b3J5LW92ZXJsYXknKTtcbiAgICBjbG9zZU92ZXJsYXlzKCk7XG4gICAgcGxheVJlY29yZGluZyhkKTtcbiAgfSk7XG59XG4kKCdtLXBsYXknKS5vbmNsaWNrID0gcGxheUZsb3c7XG4kKCdidG4tcGxheTInKS5vbmNsaWNrID0gcGxheUZsb3c7XG5jb25zdCBSID0geyBwYXVzZWQ6IGZhbHNlLCBzdG9wOiBmYWxzZSB9O1xuZnVuY3Rpb24gc2V0UGF1c2VJY29uKCk6IHZvaWQge1xuICAkKCdyLXBhdXNlJykudGV4dENvbnRlbnQgPSBSLnBhdXNlZCA/ICdcdTI1QjYnIDogJ1x1Mjc1QVx1Mjc1QSc7XG4gICQoJ3ItcGF1c2UnKS5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBSLnBhdXNlZCA/ICdQbGF5JyA6ICdQYXVzZScpO1xufVxuJCgnci1wYXVzZScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIFIucGF1c2VkID0gIVIucGF1c2VkO1xuICBzZXRQYXVzZUljb24oKTtcbn07XG4kKCdyLXN0b3AnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBSLnN0b3AgPSB0cnVlO1xuICBSLnBhdXNlZCA9IGZhbHNlO1xuICB0b2FzdCgnUmVwbGF5IHN0b3BwZWQgXHUyMDE0IHRoZSBnYW1lIHN0YXlzIGF0IHRoaXMgcG9pbnQnKTtcbn07XG5hc3luYyBmdW5jdGlvbiBwbGF5UmVjb3JkaW5nKGQ6IHsgc3RhcnQ6IEVuZ2luZUdhbWU7IGV2ZW50czogUmVjRXZlbnRbXSB9KTogUHJvbWlzZTx2b2lkPiB7XG4gIHNldEdhbWUoZC5zdGFydCk7XG4gIHVpLnJlcGxheSA9IHRydWU7XG4gIFIucGF1c2VkID0gZmFsc2U7XG4gIFIuc3RvcCA9IGZhbHNlO1xuICAkKCdzaGllbGQnKS5jbGFzc0xpc3QuYWRkKCdvbicpO1xuICAkKCdyYmFyJykuY2xhc3NMaXN0LmFkZCgnb24nKTtcbiAgc2V0UGF1c2VJY29uKCk7XG4gIHJlY0xhYmVsKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG4gIGF3YWl0IHNsZWVwKDkwMCk7XG4gIGNvbnN0IG4gPSBkLmV2ZW50cy5sZW5ndGg7XG4gIGxldCBvayA9IHRydWU7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgd2hpbGUgKFIucGF1c2VkICYmICFSLnN0b3ApIGF3YWl0IHNsZWVwKDEwMCk7XG4gICAgaWYgKFIuc3RvcCkgYnJlYWs7XG4gICAgJCgnci1pbmZvJykudGV4dENvbnRlbnQgPSBgXHUyNUI2IFJlcGxheSAke2kgKyAxfSAvICR7bn1gO1xuICAgIGlmICghKGF3YWl0IHJlcGxheVN0ZXAoZC5ldmVudHNbaV0pKSkge1xuICAgICAgb2sgPSBmYWxzZTtcbiAgICAgIHRvYXN0KGBSZWNvcmRpbmcgc3RvcHBlZCBhdCBzdGVwICR7aSArIDF9OiBpdCBkb2VzIG5vdCBtYXRjaCB0aGUgZ2FtZWAsIDUwMDApO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGF3YWl0IGlkbGUoKTtcbiAgICBhd2FpdCBzbGVlcCg1MDApO1xuICB9XG4gIHVpLnJlcGxheSA9IGZhbHNlO1xuICAkKCdzaGllbGQnKS5jbGFzc0xpc3QucmVtb3ZlKCdvbicpO1xuICAkKCdyYmFyJykuY2xhc3NMaXN0LnJlbW92ZSgnb24nKTtcbiAgcmVjTGFiZWwoKTtcbiAgc2F2ZSgpO1xuICByZWZyZXNoKCk7XG4gIGlmIChvayAmJiAhUi5zdG9wKSB7XG4gICAgdG9hc3QoJ1JlcGxheSBmaW5pc2hlZCBcdTIwMTQgeW91IGNhbiBjYXJyeSBvbiBwbGF5aW5nIGZyb20gaGVyZScpO1xuICAgIGlmIChnICYmIGcub3Zlcikgd2luZG93LnNldFRpbWVvdXQoc2hvd1dpbiwgNjAwKTtcbiAgfVxufVxuZnVuY3Rpb24gcmVwbGF5U3RlcChlOiBSZWNFdmVudCk6IFByb21pc2U8Ym9vbGVhbj4ge1xuICByZXR1cm4gbmV3IFByb21pc2UoKHJlcykgPT4ge1xuICAgIGNvbnN0IGdnID0gZztcbiAgICBpZiAoIWdnKSByZXR1cm4gcmVzKGZhbHNlKTtcbiAgICBpZiAoZS5rID09PSAncm9sbCcpIHtcbiAgICAgIGlmICghKEUuY2FuUm9sbChnZykgfHwgZ2cucGhhc2UgPT09ICdyb2xsaW5nJykpIHJldHVybiByZXMoZmFsc2UpO1xuICAgICAgY29uc3QgciA9IHsgYTogZS5hID8/IDAsIGI6IGUuYiA/PyAwLCB2OiAoZS52ID8/IDEyKSBhcyBUaHJvdyB9O1xuICAgICAgdWkucm9sbGluZyA9IHRydWU7XG4gICAgICBjbGVhclNlbCgpO1xuICAgICAgdWkubGFzdFJvbGwgPSBudWxsO1xuICAgICAgcmVmcmVzaCgpO1xuICAgICAgcm9sbERpY2UociwgKCkgPT4ge1xuICAgICAgICBhZnRlclJvbGwocik7XG4gICAgICAgIHJlcyh0cnVlKTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAnbW92ZScpIHtcbiAgICAgIHVpLnNlbFRocm93ID0gZS50ID8/IG51bGw7XG4gICAgICByZWZyZXNoKCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGNvbnN0IGV2ID0gRS5kb01vdmUoZ2csIGUuZnJvbSA/PyAwLCBlLnQgYXMgVGhyb3cpO1xuICAgICAgICB1aS5zZWxUaHJvdyA9IG51bGw7XG4gICAgICAgIGlmICghZXYpIHJldHVybiByZXMoZmFsc2UpO1xuICAgICAgICBhZnRlck1vdmUoZXYpO1xuICAgICAgICByZXModHJ1ZSk7XG4gICAgICB9LCA0NTApO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAnam9kdScpIHtcbiAgICAgIGNvbnN0IGNvbWJvID0gZS5jb21ibyB8fCBbXTtcbiAgICAgIHRvYXN0KGBKb2R1OiAke2NvbWJvLmpvaW4oJyArICcpfSBcdTIxOTIgJHtjb21iby5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKSAvIDJ9IHN0ZXBzYCwgMTQwMCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGNvbnN0IGV2ID0gRS5kb0pvZHUoZ2csIGUuZnJvbSA/PyAwLCBjb21ibyk7XG4gICAgICAgIGlmICghZXYpIHJldHVybiByZXMoZmFsc2UpO1xuICAgICAgICBhZnRlck1vdmUoZXYpO1xuICAgICAgICByZXModHJ1ZSk7XG4gICAgICB9LCA0NTApO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAnYWxsNicpIHtcbiAgICAgIGNvbnN0IHNlYXQgPSBFLmN1cihnZykuc2VhdDtcbiAgICAgIGNvbnN0IGV2ID0gRS5kb0FsbDYoZ2cpO1xuICAgICAgaWYgKCFldikgcmV0dXJuIHJlcyhmYWxzZSk7XG4gICAgICBhdWRpby5wbGF5KCdwYXpodXRoYWwnLCAwLjgpO1xuICAgICAgc2NlbmUzZC5zcGF3bkJ1cnN0QXQoc2VhdCwgMCwgMHhmZmUwNjYsIDI4KTtcbiAgICAgIHRvYXN0KCdBbGwgNiBjb2lucyBhcmUgb3V0IScpO1xuICAgICAgcmVmcmVzaCgpO1xuICAgICAgcmVzKHRydWUpO1xuICAgIH0gZWxzZSBpZiAoZS5rID09PSAndW5kbycpIHtcbiAgICAgIHRvYXN0KCdcdTIxQjYgVW5kbycsIDkwMCk7XG4gICAgICByZXMoRS51bmRvKGdnKSk7XG4gICAgICByZWZyZXNoKCk7XG4gICAgfSBlbHNlIGlmIChlLmsgPT09ICdyZWRvJykge1xuICAgICAgdG9hc3QoJ1JlZG8gXHUyMUI3JywgOTAwKTtcbiAgICAgIHJlcyhFLnJlZG8oZ2cpKTtcbiAgICAgIHJlZnJlc2goKTtcbiAgICB9IGVsc2UgaWYgKGUuayA9PT0gJ25leHQnKSB7XG4gICAgICBjb25zdCBva2sgPSBFLm5leHQoZ2cpO1xuICAgICAgdWkubGFzdFJvbGwgPSBudWxsO1xuICAgICAgdHVybk51bWJlcisrO1xuICAgICAgcmVmcmVzaCgpO1xuICAgICAgcmVzKG9rayk7XG4gICAgfSBlbHNlIHJlcyhmYWxzZSk7XG4gIH0pO1xufVxuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIHBob25lIGJhY2sgYnV0dG9uOiBjb25maXJtIGJlZm9yZSBsZWF2aW5nIC0tLS0tLS0tLS0tLS0tLS1cbmxldCBiYWNrQXJtZWQgPSBmYWxzZTtcbmxldCBsZWF2aW5nID0gZmFsc2U7XG5mdW5jdGlvbiBhcm1CYWNrKCk6IHZvaWQge1xuICBpZiAoIWJhY2tBcm1lZCAmJiAhbGVhdmluZyAmJiAhc2hvd24oJ2V4aXQtb3ZlcmxheScpKSB7XG4gICAgdHJ5IHtcbiAgICAgIGhpc3RvcnkucHVzaFN0YXRlKHsgZGhheWFtM2Q6IDEgfSwgJycpO1xuICAgICAgYmFja0FybWVkID0gdHJ1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8qIGlnbm9yZSAqL1xuICAgIH1cbiAgfVxufVxuZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBhcm1CYWNrLCB0cnVlKTtcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb3BzdGF0ZScsICgpID0+IHtcbiAgYmFja0FybWVkID0gZmFsc2U7XG4gIGlmIChsZWF2aW5nKSByZXR1cm47XG4gIGNvbnN0IHRvcCA9IFsnYXNrLW92ZXJsYXknLCAncGF3bi1vdmVybGF5JywgJ3BpY2stb3ZlcmxheScsICdqb2R1LW92ZXJsYXknLCAnaGlzdC1vdmVybGF5JywgJ3J1bGVzLW92ZXJsYXknLCAnbWVudS1vdmVybGF5J10uZmluZChzaG93bik7XG4gIGlmICh0b3AgPT09ICdhc2stb3ZlcmxheScpIHtcbiAgICAkKCdhc2stbm8nKS5jbGljaygpO1xuICAgIGFybUJhY2soKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHNob3duKCdleGl0LW92ZXJsYXknKSkgcmV0dXJuOyAvLyBzZWNvbmQgYmFjayB3aGlsZSBhc2tpbmc6IGxldCB0aGUgYXBwIGNsb3NlXG4gIGlmICh0b3AgPT09ICdydWxlcy1vdmVybGF5JyB8fCB0b3AgPT09ICdoaXN0LW92ZXJsYXknKSB7XG4gICAgY2xvc2VJbmZvKHRvcCk7XG4gICAgYXJtQmFjaygpO1xuICAgIHJldHVybjtcbiAgfVxuICBpZiAodG9wKSB7XG4gICAgaGlkZSh0b3ApO1xuICAgIGFybUJhY2soKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHVpLnJlcGxheSAmJiAhUi5wYXVzZWQpIHtcbiAgICBSLnBhdXNlZCA9IHRydWU7XG4gICAgc2V0UGF1c2VJY29uKCk7XG4gIH1cbiAgc2hvdygnZXhpdC1vdmVybGF5Jyk7IC8vIG5vdCByZS1hcm1lZDogcHJlc3NpbmcgYmFjayBhZ2FpbiBsZWF2ZXNcbn0pO1xuJCgnZXgtc3RheScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGhpZGUoJ2V4aXQtb3ZlcmxheScpO1xuICBhcm1CYWNrKCk7XG59O1xuJCgnZXgtbGVhdmUnKS5vbmNsaWNrID0gKCkgPT4ge1xuICBzYXZlKCk7XG4gIGxlYXZpbmcgPSB0cnVlO1xuICBoaWRlKCdleGl0LW92ZXJsYXknKTtcbiAgaWYgKGZzRWwoKSkgZXhpdEZ1bGwoKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cuY2xvc2UoKTtcbiAgfSBjYXRjaCB7XG4gICAgLyogaWdub3JlICovXG4gIH1cbiAgc2hvdygnYnllLW92ZXJsYXknKTtcbn07XG4kKCdieWUtb3ZlcmxheScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGxlYXZpbmcgPSBmYWxzZTtcbiAgaGlkZSgnYnllLW92ZXJsYXknKTtcbiAgYXJtQmFjaygpO1xufTtcblxuLy8gLS0tLS0tLS0tLS0tLS0tLSBzZXR1cCAtLS0tLS0tLS0tLS0tLS0tXG4vLyAyXHUyMDEzNCBwbGF5ZXJzOyBQbGF5ZXIgMSBib3R0b20sIHRoZW4gY2xvY2t3aXNlOyBlYWNoIHBpY2tzIG9uZSBvZiB0aGUgMTAgcGF3bnMgKG5vIHR3byB0aGUgc2FtZSlcbmNvbnN0IFNFQVRNQVA6IFJlY29yZDxudW1iZXIsIG51bWJlcltdPiA9IHsgMjogWzAsIDJdLCAzOiBbMCwgMSwgMl0sIDQ6IFswLCAxLCAyLCAzXSB9O1xuY29uc3QgU0lERSA9IFsnYm90dG9tJywgJ2xlZnQnLCAndG9wJywgJ3JpZ2h0J107XG5pbnRlcmZhY2UgU2VhdFN0IHtcbiAgY29sb3I6IHN0cmluZztcbiAgbmFtZTogc3RyaW5nO1xuICBhdXRvOiBib29sZWFuO1xufVxubGV0IHNlYXRzU3Q6IHsgY291bnQ6IG51bWJlcjsgc2VhdHM6IFNlYXRTdFtdIH0gPSBsb2FkU2VhdHMoKTtcbmZ1bmN0aW9uIGxvYWRTZWF0cygpOiB7IGNvdW50OiBudW1iZXI7IHNlYXRzOiBTZWF0U3RbXSB9IHtcbiAgbGV0IHM6IHsgY291bnQ6IG51bWJlcjsgc2VhdHM6IFNlYXRTdFtdIH0gfCBudWxsID0gbnVsbDtcbiAgdHJ5IHtcbiAgICBzID0gSlNPTi5wYXJzZShsc0dldChLRVkuc2V0dXApIHx8ICdudWxsJyk7XG4gIH0gY2F0Y2gge1xuICAgIHMgPSBudWxsO1xuICB9XG4gIGlmICghcyB8fCAhQXJyYXkuaXNBcnJheShzLnNlYXRzKSB8fCBzLnNlYXRzLmxlbmd0aCAhPT0gNClcbiAgICBzID0geyBjb3VudDogNCwgc2VhdHM6IEUuQ09MT1JTLm1hcCgoYykgPT4gKHsgY29sb3I6IGMsIG5hbWU6IE5BTUVTW2NdLCBhdXRvOiBmYWxzZSB9KSkgfTtcbiAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBzdCA9IHM7XG4gIHN0LnNlYXRzLmZvckVhY2goKHgpID0+IHtcbiAgICBpZiAoIUUuQUxMX0NPTE9SUy5pbmNsdWRlcyh4LmNvbG9yKSB8fCBzZWVuLmhhcyh4LmNvbG9yKSlcbiAgICAgIHguY29sb3IgPSBFLkFMTF9DT0xPUlMuZmluZCgoYykgPT4gIXNlZW4uaGFzKGMpICYmICFzdC5zZWF0cy5zb21lKCh5KSA9PiB5ICE9PSB4ICYmIHkuY29sb3IgPT09IGMpKSB8fCAnYW1iZXInO1xuICAgIHNlZW4uYWRkKHguY29sb3IpO1xuICAgIHgubmFtZSA9IFN0cmluZyh4Lm5hbWUgPz8gJycpO1xuICAgIHguYXV0byA9ICEheC5hdXRvO1xuICB9KTtcbiAgc3QuY291bnQgPSBNYXRoLm1pbig0LCBNYXRoLm1heCgyLCArc3QuY291bnQgfHwgNCkpO1xuICByZXR1cm4gc3Q7XG59XG5mdW5jdGlvbiBzYXZlU2VhdHMoKTogdm9pZCB7XG4gIGxzU2V0KEtFWS5zZXR1cCwgSlNPTi5zdHJpbmdpZnkoc2VhdHNTdCkpO1xufVxuY29uc3QgaXNEZWZhdWx0TmFtZSA9IChuOiBzdHJpbmcpID0+ICFuIHx8IGlzT2xkRGVmYXVsdE5hbWUobik7XG5mdW5jdGlvbiBkcmF3U2VhdHMoKTogdm9pZCB7XG4gICQoJ3BsYXllci1jb3VudC1yb3cnKVxuICAgIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNvdW50LWJ0bicpXG4gICAgLmZvckVhY2goKGIpID0+IGIuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgTnVtYmVyKGIuZGF0YXNldC5jb3VudCkgPT09IHNlYXRzU3QuY291bnQpKTtcbiAgY29uc3QgYm94ID0gJCgnc2VhdC1saXN0Jyk7XG4gIGJveC5pbm5lckhUTUwgPSAnJztcbiAgc2VhdHNTdC5zZWF0cy5zbGljZSgwLCBzZWF0c1N0LmNvdW50KS5mb3JFYWNoKChzdCwgaykgPT4ge1xuICAgIGNvbnN0IGQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBkLmNsYXNzTmFtZSA9ICdzZWF0LXJvdyc7XG4gICAgZC5zdHlsZS5nYXAgPSAnOHB4JztcbiAgICBkLmlubmVySFRNTCA9XG4gICAgICBgPHNwYW4gY2xhc3M9XCJzZWF0LW5vXCI+UGxheWVyICR7ayArIDF9PGJyPjxzbWFsbD4ke1NJREVbU0VBVE1BUFtzZWF0c1N0LmNvdW50XVtrXV19PC9zbWFsbD48L3NwYW4+YCArXG4gICAgICBgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJnZW0tYnRuXCIgdGl0bGU9XCJDaGFuZ2UgcGF3biAoJHtOQU1FU1tzdC5jb2xvcl19KVwiPjxpbWcgc3JjPVwiJHtjb2luU3JjKHN0LmNvbG9yKX1cIiBhbHQ9XCIke05BTUVTW3N0LmNvbG9yXX1cIj48L2J1dHRvbj5gICtcbiAgICAgIGA8aW5wdXQgdHlwZT1cInRleHRcIiBtYXhsZW5ndGg9XCIxNFwiIHZhbHVlPVwiJHtlc2Moc3QubmFtZSl9XCIgYXJpYS1sYWJlbD1cIk5hbWUgb2YgcGxheWVyICR7ayArIDF9XCI+YCArXG4gICAgICBgPGxhYmVsIGNsYXNzPVwiYm90LWJveFwiIHRpdGxlPVwiQ29tcHV0ZXIgcGxheWVyXCI+JHtCT1R9PGlucHV0IHR5cGU9XCJjaGVja2JveFwiICR7c3QuYXV0byA/ICdjaGVja2VkJyA6ICcnfT48L2xhYmVsPmA7XG4gICAgKGQucXVlcnlTZWxlY3RvcignLmdlbS1idG4nKSBhcyBIVE1MRWxlbWVudCkub25jbGljayA9ICgpID0+IG9wZW5QYXduUGlja2VyKGspO1xuICAgIChkLnF1ZXJ5U2VsZWN0b3IoJ2lucHV0W3R5cGU9dGV4dF0nKSBhcyBIVE1MSW5wdXRFbGVtZW50KS5vbmlucHV0ID0gKGV2KSA9PiB7XG4gICAgICBzdC5uYW1lID0gKGV2LnRhcmdldCBhcyBIVE1MSW5wdXRFbGVtZW50KS52YWx1ZTtcbiAgICAgIHNhdmVTZWF0cygpO1xuICAgIH07XG4gICAgKGQucXVlcnlTZWxlY3RvcignaW5wdXRbdHlwZT1jaGVja2JveF0nKSBhcyBIVE1MSW5wdXRFbGVtZW50KS5vbmNoYW5nZSA9IChldikgPT4ge1xuICAgICAgc3QuYXV0byA9IChldi50YXJnZXQgYXMgSFRNTElucHV0RWxlbWVudCkuY2hlY2tlZDtcbiAgICAgIHNhdmVTZWF0cygpO1xuICAgIH07XG4gICAgYm94LmFwcGVuZENoaWxkKGQpO1xuICB9KTtcbn1cbmZ1bmN0aW9uIG9wZW5QYXduUGlja2VyKGs6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBncmlkID0gJCgncGF3bi1ncmlkJyk7XG4gIGdyaWQuaW5uZXJIVE1MID0gJyc7XG4gIGNvbnN0IHVzZWQgPSBzZWF0c1N0LnNlYXRzLnNsaWNlKDAsIHNlYXRzU3QuY291bnQpLm1hcCgocywgaSkgPT4gKGkgPT09IGsgPyBudWxsIDogcy5jb2xvcikpO1xuICBQSUNLX09SREVSLmZvckVhY2goKGMpID0+IHtcbiAgICBjb25zdCBvd25lciA9IHVzZWQuaW5kZXhPZihjKTtcbiAgICBjb25zdCBvID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgby5jbGFzc05hbWUgPSAncGF3bi1vcHQnICsgKHNlYXRzU3Quc2VhdHNba10uY29sb3IgPT09IGMgPyAnIHNlbCcgOiAnJykgKyAob3duZXIgPj0gMCA/ICcgdGFrZW4nIDogJycpO1xuICAgIG8uaW5uZXJIVE1MID1cbiAgICAgIGA8aW1nIGNsYXNzPVwiZ2VtLWJpZ1wiIHNyYz1cIiR7Y29pblNyYyhjKX1cIiBhbHQ9XCJcIj48c3Bhbj4ke05BTUVTW2NdfTwvc3Bhbj5gICtcbiAgICAgIChvd25lciA+PSAwID8gYDxzbWFsbD4ke2VzYyhzZWF0c1N0LnNlYXRzW293bmVyXS5uYW1lIHx8IE5BTUVTW2NdKX08L3NtYWxsPmAgOiAnJyk7XG4gICAgaWYgKG93bmVyIDwgMClcbiAgICAgIG8ub25jbGljayA9ICgpID0+IHtcbiAgICAgICAgY29uc3Qgc3QgPSBzZWF0c1N0LnNlYXRzW2tdO1xuICAgICAgICBjb25zdCBoaWRkZW5TZWF0ID0gc2VhdHNTdC5zZWF0cy5maW5kSW5kZXgoKHMsIGkpID0+IGkgPj0gc2VhdHNTdC5jb3VudCAmJiBzLmNvbG9yID09PSBjKTtcbiAgICAgICAgaWYgKGhpZGRlblNlYXQgPj0gMCkge1xuICAgICAgICAgIHNlYXRzU3Quc2VhdHNbaGlkZGVuU2VhdF0uY29sb3IgPSBzdC5jb2xvcjtcbiAgICAgICAgICBpZiAoaXNEZWZhdWx0TmFtZShzZWF0c1N0LnNlYXRzW2hpZGRlblNlYXRdLm5hbWUpKSBzZWF0c1N0LnNlYXRzW2hpZGRlblNlYXRdLm5hbWUgPSBOQU1FU1tzdC5jb2xvcl07XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGlzRGVmYXVsdE5hbWUoc3QubmFtZSkpIHN0Lm5hbWUgPSBOQU1FU1tjXTtcbiAgICAgICAgc3QuY29sb3IgPSBjO1xuICAgICAgICBzYXZlU2VhdHMoKTtcbiAgICAgICAgZHJhd1NlYXRzKCk7XG4gICAgICAgIGhpZGUoJ3Bhd24tb3ZlcmxheScpO1xuICAgICAgfTtcbiAgICBncmlkLmFwcGVuZENoaWxkKG8pO1xuICB9KTtcbiAgc2hvdygncGF3bi1vdmVybGF5Jyk7XG59XG4kKCdwYXduLWNsb3NlJykub25jbGljayA9ICgpID0+IGhpZGUoJ3Bhd24tb3ZlcmxheScpO1xuJCgncGxheWVyLWNvdW50LXJvdycpXG4gIC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxCdXR0b25FbGVtZW50PignLmNvdW50LWJ0bicpXG4gIC5mb3JFYWNoKChidG4pID0+XG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgYXVkaW8ucGxheSgndWlfY2xpY2snLCAwLjQ1KTtcbiAgICAgIHNlYXRzU3QuY291bnQgPSBOdW1iZXIoYnRuLmRhdGFzZXQuY291bnQpO1xuICAgICAgc2F2ZVNlYXRzKCk7XG4gICAgICBkcmF3U2VhdHMoKTtcbiAgICB9KVxuICApO1xuZnVuY3Rpb24gb3BlblNldHVwKCk6IHZvaWQge1xuICBzZWF0c1N0ID0gbG9hZFNlYXRzKCk7XG4gIGRyYXdTZWF0cygpO1xuICBsZXQgaGFzU2F2ZSA9IGZhbHNlO1xuICB0cnkge1xuICAgIGNvbnN0IHMgPSBKU09OLnBhcnNlKGxzR2V0KEtFWS5zYXZlKSB8fCAnbnVsbCcpO1xuICAgIGhhc1NhdmUgPSAhIShzICYmICFzLm92ZXIpO1xuICB9IGNhdGNoIHtcbiAgICBoYXNTYXZlID0gZmFsc2U7XG4gIH1cbiAgJCgnYnRuLXJlc3VtZScpLnN0eWxlLmRpc3BsYXkgPSBoYXNTYXZlID8gJ2Jsb2NrJyA6ICdub25lJztcbiAgJCgnaHVkLXJvb3QnKS5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICBzY2VuZTNkLnNldFRpdGxlTW9kZSh0cnVlKTtcbiAgc2hvdygndGl0bGUtb3ZlcmxheScpO1xuICByZWZyZXNoKCk7XG59XG5mdW5jdGlvbiBzdGFydEdhbWUocmFuZG9tOiBib29sZWFuKTogdm9pZCB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBzYXZlU2VhdHMoKTtcbiAgaWYgKHVpLnJlYykgc3RvcFJlY29yZGluZygpO1xuICBjb25zdCBtYXAgPSBTRUFUTUFQW3NlYXRzU3QuY291bnRdO1xuICBjb25zdCBzZWF0c0luID0gc2VhdHNTdC5zZWF0cy5zbGljZSgwLCBzZWF0c1N0LmNvdW50KS5tYXAoKHN0LCBrKSA9PiAoe1xuICAgIHNlYXQ6IG1hcFtrXSxcbiAgICBuYW1lOiAoc3QubmFtZSB8fCAnJykudHJpbSgpIHx8IE5BTUVTW3N0LmNvbG9yXSxcbiAgICBjb2xvcjogc3QuY29sb3IsXG4gICAgYXV0bzogISFzdC5hdXRvLFxuICB9KSk7XG4gIGNvbnN0IG5nID0gcmFuZG9tID8gcmFuZG9tR2FtZShzZWF0c0luKSA6IEUubmV3R2FtZShzZWF0c0luKTtcbiAgbmcucGxheWVycy5mb3JFYWNoKChwKSA9PiB7XG4gICAgY29uc3Qgc3QgPSBzZWF0c0luLmZpbmQoKHgpID0+IHguc2VhdCA9PT0gcC5zZWF0KSE7XG4gICAgcC5hdXRvID0gc3QuYXV0bztcbiAgICBwLmNvbG9yID0gc3QuY29sb3I7XG4gIH0pO1xuICBzZXRHYW1lKG5nKTtcbiAgaWYgKHJhbmRvbSkgdG9hc3QoJ1x1RDgzQ1x1REZCMiBSYW5kb20gYm9hcmQgXHUyMDE0IG5vYm9keSBoYXMgZG9uZSBhIFZldHR1ZGhhbCB5ZXQnKTtcbiAgY2xvc2VPdmVybGF5cygpO1xuICBzYXZlKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG4gIGlmICgkPEhUTUxJbnB1dEVsZW1lbnQ+KCdyZWMtbmV3JykuY2hlY2tlZCkgc3RhcnRSZWNvcmRpbmcoKTtcbn1cbiQoJ2J0bi1zdGFydC1nYW1lJykub25jbGljayA9ICgpID0+IHN0YXJ0R2FtZShmYWxzZSk7XG4kKCdidG4tcmFuZG9tLWdhbWUnKS5vbmNsaWNrID0gKCkgPT4gc3RhcnRHYW1lKHRydWUpO1xuJCgnYnRuLXJlc3VtZScpLm9uY2xpY2sgPSAoKSA9PiB7XG4gIGxldCB4OiBFbmdpbmVHYW1lIHwgbnVsbCA9IG51bGw7XG4gIHRyeSB7XG4gICAgeCA9IEpTT04ucGFyc2UobHNHZXQoS0VZLnNhdmUpIHx8ICdudWxsJyk7XG4gIH0gY2F0Y2gge1xuICAgIHggPSBudWxsO1xuICB9XG4gIGlmICgheCB8fCB2YWxpZEdhbWUoeCkpIHtcbiAgICB0b2FzdCgnVGhlIHNhdmVkIGdhbWUgY291bGQgbm90IGJlIHJlYWQnKTtcbiAgICByZXR1cm47XG4gIH1cbiAgaWYgKHgucGhhc2UgPT09ICdyb2xsaW5nJykgeC5waGFzZSA9IHgucm91bmQubGVuZ3RoID8gJ3JvbGxpbmcnIDogJ3JvbGwnO1xuICBzZXRHYW1lKHgpO1xuICBjbG9zZU92ZXJsYXlzKCk7XG4gIHJlZnJlc2godHJ1ZSk7XG59O1xuXG4vLyAtLS0tLS0tLS0tLS0tLS0tIGtleWJvYXJkIChkZXNrdG9wKSAtLS0tLS0tLS0tLS0tLS0tXG53aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gIGlmICghZyB8fCBvdmVybGF5T3BlbigpIHx8IHVpLnJlcGxheSB8fCBhdXRvVHVybigpKSByZXR1cm47XG4gIGNvbnN0IHQgPSBlLnRhcmdldCBhcyBIVE1MRWxlbWVudDtcbiAgaWYgKHQgJiYgKHQudGFnTmFtZSA9PT0gJ0lOUFVUJyB8fCB0LnRhZ05hbWUgPT09ICdURVhUQVJFQScpKSByZXR1cm47XG4gIGlmIChlLmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgaHVtYW5Sb2xsKCk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInICYmIEUuY2FuTmV4dChnKSAmJiAhYnVzeUhhcmQoKSkge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBkb05leHQoKTtcbiAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdLZXlaJyAmJiAoZS5jdHJsS2V5IHx8IGUubWV0YUtleSkgJiYgIWJ1c3lIYXJkKCkpIHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgaWYgKGUuc2hpZnRLZXkpIGRvUmVkbygpO1xuICAgIGVsc2UgZG9VbmRvKCk7XG4gIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5WScgJiYgKGUuY3RybEtleSB8fCBlLm1ldGFLZXkpICYmICFidXN5SGFyZCgpKSB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIGRvUmVkbygpO1xuICB9XG59KTtcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsICgpID0+IGF1ZGlvLnVubG9jaygpLCB7IG9uY2U6IHRydWUgfSk7XG5cbi8vIC0tLS0tLS0tLS0tLS0tLS0gdGVzdCAvIGF1dG9tYXRpb24gaGFuZGxlIC0tLS0tLS0tLS0tLS0tLS1cbmZ1bmN0aW9uIHN5bmNXaW5kb3dHYW1lU3RhdGUoKTogdm9pZCB7XG4gIGlmICghd2luZG93LmdhbWUgfHwgIWcpIHJldHVybjtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCB3aW5uZXIgPSBnLm92ZXIgJiYgZy5yYW5rcy5sZW5ndGggPyBnLnBsYXllcnMuZmluZEluZGV4KChxKSA9PiBxLnNlYXQgPT09IGchLnJhbmtzWzBdKSA6IC0xO1xuICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICBzY3JlZW46IHNjcmVlbigpLFxuICAgIHNjb3JlOiBnLnBsYXllcnNbMF0uY29pbnMuZmlsdGVyKChjKSA9PiBjID09PSBFLkRPTkUpLmxlbmd0aCxcbiAgICBsaXZlczogNixcbiAgICBwbGF5ZXI6IHtcbiAgICAgIGluZGV4OiBnLnR1cm4sXG4gICAgICBuYW1lOiBwLm5hbWUsXG4gICAgICBwaGFzZTogZy5vdmVyID8gJ2dhbWVvdmVyJyA6IChFLmNhblJvbGwoZykgfHwgZy5waGFzZSA9PT0gJ3JvbGxpbmcnKSA/ICdyb2xsaW5nJyA6ICdtb3ZpbmcnLFxuICAgICAgZmluaXNoZWQ6IHAuY29pbnMuZmlsdGVyKChjKSA9PiBjID09PSBFLkRPTkUpLmxlbmd0aCxcbiAgICAgIHRocm93c1JlbWFpbmluZzogRS50YWxseVRvdGFsKGcudGFsbHkpLFxuICAgIH0sXG4gICAgdHVybk51bWJlcixcbiAgICB3aW5uZXJJbmRleDogd2lubmVyID49IDAgPyB3aW5uZXIgOiBudWxsLFxuICB9O1xufVxuXG5mdW5jdGlvbiBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gIGlmIChwYXVzZWQpIHJldHVybjtcbiAgaWYgKGZ4UGVuZGluZykge1xuICAgIGZ4UGVuZGluZy50IC09IGR0O1xuICAgIGlmIChmeFBlbmRpbmcudCA8PSAwKSB7XG4gICAgICBjb25zdCBmID0gZnhQZW5kaW5nLmZuO1xuICAgICAgZnhQZW5kaW5nID0gbnVsbDtcbiAgICAgIGYoKTtcbiAgICB9XG4gIH1cbiAgc3RlcEFJKGR0KTtcbiAgc2NlbmUzZC51cGRhdGUoZHQpO1xuICBjb25zdCBiID0gYnVzeUhhcmQoKTtcbiAgaWYgKHVpLndhc0J1c3kgJiYgIWIpIHJlZnJlc2goKTsgLy8gcGF3bnMgZmluaXNoZWQgc2xpZGluZzogc2hvdyB0aGUgbmV4dCBjaG9pY2VzXG4gIHVpLndhc0J1c3kgPSBiO1xufVxuXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDYsXG4gICAgcGxheWVyOiB7IGluZGV4OiAwLCBuYW1lOiAnJywgcGhhc2U6ICdyb2xsaW5nJywgZmluaXNoZWQ6IDAsIHRocm93c1JlbWFpbmluZzogMCB9LFxuICAgIHR1cm5OdW1iZXI6IDEsXG4gICAgd2lubmVySW5kZXg6IG51bGwsXG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW0gPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtID4gMWUtNikge1xuICAgICAgY29uc3QgZHQgPSBNYXRoLm1pbihzdGVwLCByZW0pO1xuICAgICAgc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtIC09IGR0O1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgcGF1c2VkID0gdHJ1ZTtcbiAgfSxcbiAgcmVzdW1lKCkge1xuICAgIHBhdXNlZCA9IGZhbHNlO1xuICB9LFxuICByb2xsRGljZSgpIHtcbiAgICBodW1hblJvbGwoKTtcbiAgfSxcbiAgc3RhcnRNYXRjaCgpIHtcbiAgICBzZWF0c1N0ID0gbG9hZFNlYXRzKCk7XG4gICAgc3RhcnRHYW1lKGZhbHNlKTtcbiAgfSxcbn07XG4od2luZG93IGFzIGFueSkuX19kaGF5YW0zZCA9IHtcbiAgZ2V0IGcoKSB7XG4gICAgcmV0dXJuIGc7XG4gIH0sXG4gIHNldCBnKHY6IEVuZ2luZUdhbWUgfCBudWxsKSB7XG4gICAgaWYgKCF2KSByZXR1cm47XG4gICAgc2V0R2FtZSh2KTtcbiAgICByZWZyZXNoKHRydWUpO1xuICB9LFxuICBFLFxuICB1aSxcbiAgcmVmcmVzaCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGxvYWRTZXR0aW5nKCdkaGF5YW1fbXV0ZWQnKS50aGVuKCh2YWwpID0+IHtcbiAgICBpZiAodmFsID09PSAnMScpIHtcbiAgICAgIGF1ZGlvLnNldE11dGVkKHRydWUpO1xuICAgICAgJCgnYnRuLWF1ZGlvJykudGV4dENvbnRlbnQgPSAnXHVEODNEXHVERDA3JztcbiAgICB9XG4gIH0pO1xuICByZWNMYWJlbCgpO1xuICBib2FyZExhYmVsKCk7XG4gIGF3YWl0IHNjZW5lM2QubG9hZE1vZGVscygpO1xuICBnID0gZyB8fCBFLm5ld0dhbWUoWzAsIDEsIDIsIDNdLm1hcCgoaykgPT4gKHsgc2VhdDogaywgbmFtZTogTkFNRVNbRS5DT0xPUlNba11dIH0pKSk7XG4gIG9wZW5TZXR1cCgpO1xuICByZWZyZXNoKHRydWUpO1xuXG4gIGNvbnN0IHRpbWVyID0gbmV3IFRIUkVFLlRpbWVyKCk7XG4gIGZ1bmN0aW9uIGFuaW1hdGUodGltZTogbnVtYmVyKSB7XG4gICAgcmVxdWVzdEFuaW1hdGlvbkZyYW1lKGFuaW1hdGUpO1xuICAgIHRpbWVyLnVwZGF0ZSh0aW1lKTtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKHRpbWVyLmdldERlbHRhKCksIDAuMDUpO1xuICAgIHN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICBzY2VuZTNkLnJlbmRlcigpO1xuICB9XG4gIHJlcXVlc3RBbmltYXRpb25GcmFtZShhbmltYXRlKTtcbn1cblxuYm9vdCgpLmNhdGNoKChlcnIpID0+IHtcbiAgY29uc29sZS5lcnJvcignRmFpbGVkIHRvIGJvb3QgRGhheWFtIDNEOicsIGVycik7XG59KTtcbiIsICIvKlxuICogRGhheWFtIDNEIHJ1bGVzID0gdGhlIDJEIGdhbWUncyBydWxlcyBlbmdpbmUgKHNyYy9kaGF5YW0yZC9lbmdpbmUuanMsIGNvcGllZCB1bmNoYW5nZWRcbiAqIGZyb20gZ2l0aHViLmNvbS9ia2FyODEvRGhheWFtKS4gVGhpcyBmaWxlIG9ubHkgdHVybnMgdGhlIGVuZ2luZSdzIGdhbWUgaW50byB0aGUgdmlldyB0aGVcbiAqIDNEIHNjZW5lIGRyYXdzLCBhbmQgd29ya3Mgb3V0IHdoaWNoIHBhd25zIHRoZSBwbGF5ZXIgbWF5IHRhcC5cbiAqL1xuaW1wb3J0IEUsIHsgRW5naW5lR2FtZSwgRW5naW5lUGxheWVyLCBUaHJvdyB9IGZyb20gJy4vZGhheWFtMmQvZW5naW5lLmpzJztcbmltcG9ydCB7IEdhbWVTdGF0ZSwgR2VtQ29sb3JJZCwgR0VNX1BBTEVUVEVTLCBNb3ZlT3B0aW9uLCBQaWVjZSwgUGxheWVyU3RhdGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IHsgRSB9O1xuZXhwb3J0IHR5cGUgeyBFbmdpbmVHYW1lLCBFbmdpbmVQbGF5ZXIsIFRocm93IH07XG5cbmV4cG9ydCBjb25zdCBOQU1FUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgLy8gaWRzIHN0YXkgdGhlIHNhbWUgYXMgdGhlIDJEIGdhbWUgc28gb2xkIHNhdmUgZmlsZXMgc3RpbGwgbG9hZDsgb25seSB0aGUgbmFtZXMgY2hhbmdlZFxuICBkaWFtb25kOiAnVG9wYXonLCBhbWJlcjogJ0FtYmVyJywgYmx1ZTogJ1NhcHBoaXJlJywgdmlvbGV0OiAnVGFuemFuaXRlJywgbGF2ZW5kZXI6ICdBbWV0aHlzdCcsXG4gIHBpbms6ICdQaW5rJywgcmVkOiAnUnVieScsIGdyZWVuOiAnRW1lcmFsZCcsIGJsYWNrOiAnQmxhY2snLCBwZWFybDogJ0RpYW1vbmQnLFxufTtcblxuLyoqIENvbG91ciBuYW1lcyB1c2VkIGJlZm9yZSB0aGUgZ2VtIGNvaW5zLiBBIHBsYXllciBzdGlsbCBjYWxsZWQgYnkgb25lIG9mIHRoZXNlIGdldHMgdGhlIG5ldyBuYW1lLiAqL1xuZXhwb3J0IGNvbnN0IE9MRF9OQU1FUyA9IFsnQmx1ZScsICdSZWQnLCAnR3JlZW4nLCAnTGF2ZW5kZXInLCAnUGVhcmwnLCAnVmlvbGV0JywgJ0RpYW1vbmQnLCAnR29sZCcsICdUb3BheicsICdBbWJlcicsICdQaW5rJywgJ0JsYWNrJyxcbiAgJ1NhcHBoaXJlJywgJ1J1YnknLCAnRW1lcmFsZCcsICdBbWV0aHlzdCcsICdUYW56YW5pdGUnXTtcbi8qKiBUaGUgb3JkZXIgdGhlIGNvaW5zIGFyZSBzaG93biBpbiB0aGUgY29sb3VyIHBpY2tlci4gKi9cbmV4cG9ydCBjb25zdCBQSUNLX09SREVSID0gWydkaWFtb25kJywgJ2FtYmVyJywgJ2JsdWUnLCAndmlvbGV0JywgJ2xhdmVuZGVyJywgJ3BpbmsnLCAncmVkJywgJ2dyZWVuJywgJ2JsYWNrJywgJ3BlYXJsJ107XG5leHBvcnQgY29uc3QgaXNPbGREZWZhdWx0TmFtZSA9IChuOiBzdHJpbmcpOiBib29sZWFuID0+IE9MRF9OQU1FUy5pbmNsdWRlcyhuKSB8fCBPYmplY3QudmFsdWVzKE5BTUVTKS5pbmNsdWRlcyhuKTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdlbU9mKGNvbG9yOiBzdHJpbmcpOiBHZW1Db2xvcklkIHtcbiAgcmV0dXJuIChjb2xvciBpbiBHRU1fUEFMRVRURVMgPyBjb2xvciA6ICdhbWJlcicpIGFzIEdlbUNvbG9ySWQ7XG59XG5cbmV4cG9ydCBjb25zdCBwaWVjZUlkID0gKHBpOiBudW1iZXIsIGNpOiBudW1iZXIpOiBzdHJpbmcgPT4gYHAke3BpfV9jJHtjaX1gO1xuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VQaWVjZUlkKGlkOiBzdHJpbmcpOiB7IHBpOiBudW1iZXI7IGNpOiBudW1iZXIgfSB7XG4gIGNvbnN0IG0gPSAvXnAoXFxkKylfYyhcXGQrKSQvLmV4ZWMoaWQpO1xuICByZXR1cm4gbSA/IHsgcGk6ICttWzFdLCBjaTogK21bMl0gfSA6IHsgcGk6IC0xLCBjaTogLTEgfTtcbn1cblxuLyoqIFRoZSBwaWVjZXMgZHJhd24gZm9yIG9uZSBlbmdpbmUgZ2FtZS4gQSBKb2R1IGlzIGRyYXduIG9uY2UsIG9uIGl0cyBsb3dlci1udW1iZXJlZCBjb2luLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHRvVmlldyhnOiBFbmdpbmVHYW1lLCBzY3JlZW46IEdhbWVTdGF0ZVsnc2NyZWVuJ10sIGNhblJvbGxOb3c6IGJvb2xlYW4pOiBHYW1lU3RhdGUge1xuICBjb25zdCBwbGF5ZXJzOiBQbGF5ZXJTdGF0ZVtdID0gZy5wbGF5ZXJzLm1hcCgocCwgaSkgPT4gKHtcbiAgICBpbmRleDogaSxcbiAgICBzaWRlOiBwLnNlYXQsXG4gICAgbmFtZTogcC5uYW1lLFxuICAgIGdlbTogZ2VtT2YocC5jb2xvciksXG4gICAgaXNBSTogISFwLmF1dG8sXG4gIH0pKTtcbiAgY29uc3QgcGllY2VzOiBQaWVjZVtdID0gW107XG4gIGcucGxheWVycy5mb3JFYWNoKChwLCBwaSkgPT4ge1xuICAgIHAuY29pbnMuZm9yRWFjaCgoYywgY2kpID0+IHtcbiAgICAgIGNvbnN0IHBhcnRuZXIgPSBwLnBhaXIgPyBwLnBhaXJbY2ldIDogLTE7XG4gICAgICBjb25zdCBqb2luZWQgPSBwYXJ0bmVyID49IDAgJiYgYyAhPT0gRS5ET05FO1xuICAgICAgcGllY2VzLnB1c2goe1xuICAgICAgICBpZDogcGllY2VJZChwaSwgY2kpLFxuICAgICAgICBwbGF5ZXJJbmRleDogcGksXG4gICAgICAgIHN0ZXA6IGMsXG4gICAgICAgIGNvaW46IGNpLFxuICAgICAgICBpc0pvZHU6IGpvaW5lZCAmJiBwYXJ0bmVyID4gY2ksXG4gICAgICAgIG1lcmdlZDogam9pbmVkICYmIHBhcnRuZXIgPCBjaSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9KTtcbiAgcmV0dXJuIHtcbiAgICBzY3JlZW4sXG4gICAgcGxheWVycyxcbiAgICBwaWVjZXMsXG4gICAgY3VycmVudFBsYXllckluZGV4OiBnLnR1cm4sXG4gICAgcGhhc2U6IGcub3ZlciA/ICdnYW1lb3ZlcicgOiBjYW5Sb2xsTm93ID8gJ3JvbGxpbmcnIDogJ21vdmluZycsXG4gIH07XG59XG5cbi8qKiBUaGUgY3VycmVudCBwbGF5ZXIncyB1bml0cyBvbiBhIHNxdWFyZTogaG93IG1hbnkgc2luZ2xlIGNvaW5zIGFuZCBKb2R1cy4gKi9cbmV4cG9ydCBmdW5jdGlvbiBvd25Vbml0c0F0KGc6IEVuZ2luZUdhbWUsIHN0ZXA6IG51bWJlcik6IHsgc2luZ2xlczogbnVtYmVyOyBqb2R1czogbnVtYmVyIH0ge1xuICBjb25zdCBwID0gRS5jdXIoZyk7XG4gIGxldCBzaW5nbGVzID0gMDtcbiAgbGV0IGpvZHVzID0gMDtcbiAgcC5jb2lucy5mb3JFYWNoKChjLCBpKSA9PiB7XG4gICAgaWYgKGMgIT09IHN0ZXAgfHwgYyA9PT0gRS5CQVNFIHx8IGMgPT09IEUuRE9ORSkgcmV0dXJuO1xuICAgIGlmIChFLmlzU2luZ2xlKHAsIGkpKSBzaW5nbGVzKys7XG4gICAgZWxzZSBpZiAocC5wYWlyW2ldID4gaSkgam9kdXMrKztcbiAgfSk7XG4gIHJldHVybiB7IHNpbmdsZXMsIGpvZHVzIH07XG59XG5cbi8qKiBTdGVwcyB3aG9zZSB1bml0cyBjYW4gdXNlIHRoZSBzZWxlY3RlZCB0aHJvdyAoc2FtZSBhcyB0aGUgMkQgZ2FtZSdzIG1vdmFibGVTdGVwcykuICovXG5leHBvcnQgZnVuY3Rpb24gbW92YWJsZVN0ZXBzKGc6IEVuZ2luZUdhbWUsIHNlbFRocm93OiBUaHJvdyB8IG51bGwpOiBTZXQ8c3RyaW5nPiB7XG4gIGNvbnN0IHNldCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBpZiAoZy5waGFzZSAhPT0gJ21vdmUnIHx8ICFzZWxUaHJvdykgcmV0dXJuIHNldDtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBFLmxlZ2FsTW92ZXNGb3IocCwgc2VsVGhyb3csIGcuZm9yYmlkZGVuKS5mb3JFYWNoKChtKSA9PiBzZXQuYWRkKCcnICsgbS5mcm9tKSk7XG4gIEUubGVnYWxKb2R1TW92ZXMocCwgZy50YWxseSwgZy5mb3JiaWRkZW4pLmZvckVhY2goKG0pID0+IHtcbiAgICBpZiAobS5jb21iby5pbmNsdWRlcyhzZWxUaHJvdykpIHtcbiAgICAgIHNldC5hZGQoJ0onICsgbS5mcm9tKTtcbiAgICAgIGlmIChtLmZvcm0pIHNldC5hZGQoJycgKyBtLmZyb20pO1xuICAgIH1cbiAgfSk7XG4gIHJldHVybiBzZXQ7XG59XG5cbi8qKlxuICogUGF3bnMgdGhlIGh1bWFuIHBsYXllciBtYXkgdGFwIG5vdywgd2l0aCBhIGdvbGQgcmluZyBvbiB0aG9zZSB0aGF0IGNhbiB1c2UgdGhlXG4gKiBzZWxlY3RlZCB0aHJvdyAob3Igb24gdGhlIHNlbGVjdGVkIGNvaW4pLlxuICovXG5leHBvcnQgZnVuY3Rpb24gdGFwVGFyZ2V0cyhcbiAgZzogRW5naW5lR2FtZSxcbiAgc2VsOiB7IHNlbFRocm93OiBUaHJvdyB8IG51bGw7IHNlbEZyb206IG51bWJlciB8IG51bGw7IHNlbEpvZHU6IGJvb2xlYW4gfVxuKTogTW92ZU9wdGlvbltdIHtcbiAgaWYgKGcub3ZlciB8fCBnLnBoYXNlICE9PSAnbW92ZScpIHJldHVybiBbXTtcbiAgY29uc3QgcGkgPSBnLnR1cm47XG4gIGNvbnN0IHAgPSBFLmN1cihnKTtcbiAgY29uc3QgbW92YWJsZSA9IG1vdmFibGVTdGVwcyhnLCBzZWwuc2VsVGhyb3cpO1xuICBjb25zdCBvdXQ6IE1vdmVPcHRpb25bXSA9IFtdO1xuICBwLmNvaW5zLmZvckVhY2goKGMsIGNpKSA9PiB7XG4gICAgaWYgKGMgPT09IEUuRE9ORSkgcmV0dXJuO1xuICAgIGNvbnN0IHBhcnRuZXIgPSBwLnBhaXJbY2ldO1xuICAgIGlmIChwYXJ0bmVyID49IDAgJiYgcGFydG5lciA8IGNpKSByZXR1cm47IC8vIGEgam9kdSBpcyBkcmF3biBvbiBpdHMgZmlyc3QgY29pblxuICAgIGNvbnN0IGlzSiA9IHBhcnRuZXIgPj0gMDtcbiAgICBsZXQgaGlnaGxpZ2h0ID0gZmFsc2U7XG4gICAgbGV0IHRvU3RlcDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IHdpbGxDdXQgPSBmYWxzZTtcbiAgICBpZiAoc2VsLnNlbFRocm93KSB7XG4gICAgICBoaWdobGlnaHQgPSBtb3ZhYmxlLmhhcygoaXNKID8gJ0onIDogJycpICsgYyk7XG4gICAgICBpZiAoaGlnaGxpZ2h0ICYmICFpc0opIHtcbiAgICAgICAgY29uc3QgbSA9IEUubGVnYWxNb3Zlc0ZvcihwLCBzZWwuc2VsVGhyb3csIGcuZm9yYmlkZGVuKS5maW5kKCh4KSA9PiB4LmZyb20gPT09IGMpO1xuICAgICAgICBpZiAobSkge1xuICAgICAgICAgIHRvU3RlcCA9IG0udG87XG4gICAgICAgICAgd2lsbEN1dCA9IEUuc3RyaWtlVmljdGltcyhnLCBwLCBtLnRvLCBmYWxzZSkubGVuZ3RoID4gMDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc2VsLnNlbEZyb20gIT09IG51bGwpIHtcbiAgICAgIGhpZ2hsaWdodCA9IGMgPT09IHNlbC5zZWxGcm9tICYmIGlzSiA9PT0gc2VsLnNlbEpvZHU7XG4gICAgfVxuICAgIG91dC5wdXNoKHsgcGllY2VJZDogcGllY2VJZChwaSwgY2kpLCBoaWdobGlnaHQsIHRvU3RlcCwgd2lsbEN1dCwgaXNGaW5pc2g6IHRvU3RlcCA9PT0gRS5ET05FIH0pO1xuICB9KTtcbiAgcmV0dXJuIG91dDtcbn1cblxuLyoqIFdoeSBhIHNpbmdsZSBjb2luIGNhbm5vdCB1c2UgYSB0aHJvdyAoc2FtZSB3b3JkcyBhcyB0aGUgMkQgZ2FtZSkuICovXG5leHBvcnQgZnVuY3Rpb24gZXhwbGFpbihnOiBFbmdpbmVHYW1lLCBwOiBFbmdpbmVQbGF5ZXIsIGZyb206IG51bWJlciwgdDogVGhyb3cpOiBzdHJpbmcge1xuICBjb25zdCBpbkJhc2UgPSBwLmNvaW5zLmluY2x1ZGVzKEUuQkFTRSk7XG4gIGlmIChnLmZvcmJpZGRlbi5pbmNsdWRlcyhgJHtmcm9tfToke3R9YCkpIHJldHVybiAnVGhhdCBWZXR0dWRoYWwgd2FzIHVuZG9uZSBcdTIwMTQgY2hvb3NlIGEgZGlmZmVyZW50IG1vdmUnO1xuICBpZiAoZnJvbSA9PT0gRS5CQVNFKSByZXR1cm4gJ09ubHkgYSBEaGF5YW0gb3IgYSA1IGNhbiBicmluZyBhIGNvaW4gb3V0IG9mIHRoZSBWZWVkdSc7XG4gIGlmICh0ID09PSAxICYmIGluQmFzZSkgcmV0dXJuICdEaGF5YW0gbXVzdCBmaXJzdCBicmluZyBhIGNvaW4gb3V0IG9mIHRoZSBWZWVkdSAoVGhveWFyZGh1KSc7XG4gIGlmIChmcm9tID09PSBFLlBPSU5UOSAmJiB0ICE9PSAxKSByZXR1cm4gJ0Zyb20gRG9ra3UsIG9ubHkgYSBEaGF5YW0gZ2l2ZXMgUGF6aHV0aGFsJztcbiAgaWYgKGZyb20gKyB0ID4gRS5ET05FKSByZXR1cm4gJ1RvbyBmYXIgXHUyMDE0IGEgY29pbiBtdXN0IGZpbmlzaCB3aXRoIGFuIGV4YWN0IGNvdW50JztcbiAgaWYgKCFwLnN0cnVjayAmJiBmcm9tICsgdCA+IEUuTEFTVF9MT09QKSByZXR1cm4gJ0RvIGF0IGxlYXN0IG9uZSBWZXR0dWRoYWwgYmVmb3JlIGNsaW1iaW5nIHRoZSBNYWxhaSc7XG4gIHJldHVybiAnVGhhdCBtb3ZlIGlzIG5vdCBhbGxvd2VkJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4cGxhaW5Ob25lKGc6IEVuZ2luZUdhbWUsIHQ6IFRocm93KTogc3RyaW5nIHtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBpZiAodCA9PT0gMSAmJiBwLmNvaW5zLmluY2x1ZGVzKEUuQkFTRSkpIHJldHVybiAnTm8gY29pbiBjYW4gdXNlIHRoaXMgMSByaWdodCBub3cnO1xuICByZXR1cm4gYE5vIGNvaW4gY2FuIG1vdmUgJHt0fSByaWdodCBub3dgO1xufVxuXG4vKiogQ2hlY2tzIGEgc2F2ZWQgZ2FtZSBmcm9tIGEgZmlsZSAoc2FtZSBjaGVja3MgYXMgdGhlIDJEIGdhbWUsIHNvIDJEIGZpbGVzIGxvYWQgaGVyZSB0b28pLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHZhbGlkR2FtZSh4OiBhbnkpOiBzdHJpbmcgfCBudWxsIHtcbiAgdHJ5IHtcbiAgICBpZiAoIXggfHwgIUFycmF5LmlzQXJyYXkoeC5wbGF5ZXJzKSB8fCB4LnBsYXllcnMubGVuZ3RoIDwgMiB8fCB4LnBsYXllcnMubGVuZ3RoID4gNCkgcmV0dXJuICdwbGF5ZXJzIG1pc3NpbmcnO1xuICAgIGZvciAoY29uc3QgcCBvZiB4LnBsYXllcnMpIHtcbiAgICAgIGlmICghWzAsIDEsIDIsIDNdLmluY2x1ZGVzKHAuc2VhdCkpIHJldHVybiAnYmFkIHNlYXQnO1xuICAgICAgaWYgKCFBcnJheS5pc0FycmF5KHAuY29pbnMpIHx8IHAuY29pbnMubGVuZ3RoICE9PSA2IHx8IHAuY29pbnMuc29tZSgoYzogbnVtYmVyKSA9PiAhTnVtYmVyLmlzSW50ZWdlcihjKSB8fCBjIDwgLTEgfHwgYyA+IDU4KSkgcmV0dXJuICdiYWQgY29pbiBwb3NpdGlvbnMgZm9yICcgKyBwLm5hbWU7XG4gICAgICBpZiAocC5wYWlyICYmIChwLnBhaXIubGVuZ3RoICE9PSA2IHx8IHAucGFpci5zb21lKChxOiBudW1iZXIsIGk6IG51bWJlcikgPT4gcSAhPT0gLTEgJiYgKHAucGFpcltxXSAhPT0gaSB8fCBwLmNvaW5zW3FdICE9PSBwLmNvaW5zW2ldKSkpKSByZXR1cm4gJ2JhZCBqb2R1IHBhaXJzIGZvciAnICsgcC5uYW1lO1xuICAgICAgaWYgKHAuY29sb3IgPT09ICdnb2xkJykgcC5jb2xvciA9ICdhbWJlcic7XG4gICAgICBpZiAoIUUuQUxMX0NPTE9SUy5pbmNsdWRlcyhwLmNvbG9yKSB8fCB4LnBsYXllcnMuc29tZSgocTogYW55KSA9PiBxICE9PSBwICYmIHEuY29sb3IgPT09IHAuY29sb3IpKSBwLmNvbG9yID0gRS5DT0xPUlNbcC5zZWF0XTtcbiAgICAgIHAubmFtZSA9IFN0cmluZyhwLm5hbWUgfHwgTkFNRVNbcC5jb2xvcl0pLnNsaWNlKDAsIDE0KTtcbiAgICAgIGlmIChpc09sZERlZmF1bHROYW1lKHAubmFtZSkpIHAubmFtZSA9IE5BTUVTW3AuY29sb3JdO1xuICAgIH1cbiAgICBpZiAoIU51bWJlci5pc0ludGVnZXIoeC50dXJuKSB8fCB4LnR1cm4gPCAwIHx8IHgudHVybiA+PSB4LnBsYXllcnMubGVuZ3RoKSByZXR1cm4gJ2JhZCB0dXJuJztcbiAgICBpZiAoIVsncm9sbCcsICdyb2xsaW5nJywgJ21vdmUnLCAnZG9uZSddLmluY2x1ZGVzKHgucGhhc2UpKSByZXR1cm4gJ2JhZCBwaGFzZSc7XG4gICAgeC50YWxseSA9IE9iamVjdC5hc3NpZ24oeyAxOiAwLCAyOiAwLCAzOiAwLCA0OiAwLCA1OiAwLCA2OiAwLCAxMjogMCB9LCB4LnRhbGx5IHx8IHt9KTtcbiAgICBpZiAoRS5USFJPV1Muc29tZSgodCkgPT4gIU51bWJlci5pc0ludGVnZXIoeC50YWxseVt0XSkgfHwgeC50YWxseVt0XSA8IDApKSByZXR1cm4gJ2JhZCB0aHJvd3MnO1xuICAgIFsncm91bmQnLCAnZm9yYmlkZGVuJywgJ3JhbmtzJywgJ2hpc3RvcnknLCAncmVkbycsICdzdHJpa2VzJ10uZm9yRWFjaCgoaykgPT4geyBpZiAoIUFycmF5LmlzQXJyYXkoeFtrXSkpIHhba10gPSBbXTsgfSk7XG4gICAgeC5ib251cyA9IE51bWJlci5pc0ludGVnZXIoeC5ib251cykgJiYgeC5ib251cyA+PSAwID8geC5ib251cyA6IDA7XG4gICAgeC5vdmVyID0gISF4Lm92ZXI7XG4gICAgeC5tc2cgPSB4Lm1zZyB8fCAnJztcbiAgICBFLm1pZ3JhdGUoeCk7XG4gICAgcmV0dXJuIG51bGw7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiAndW5yZWFkYWJsZSc7XG4gIH1cbn1cblxuLyoqIEEgY29weSBvZiB0aGUgZ2FtZSBmb3Igc2F2aW5nIHRvIGEgZmlsZSAoc2FtZSBhcyB0aGUgMkQgZ2FtZSkuICovXG5leHBvcnQgZnVuY3Rpb24gY2xlYW5HYW1lKHNyYzogRW5naW5lR2FtZSk6IEVuZ2luZUdhbWUge1xuICBjb25zdCBjID0gRS5jbG9uZShzcmMpO1xuICBjLmhpc3RvcnkgPSBbXTtcbiAgYy5yZWRvID0gW107XG4gIGMuc3RyaWtlcyA9IFtdO1xuICBkZWxldGUgYy5pc0JvbnVzUm91bmQ7XG4gIHJldHVybiBjO1xufVxuIiwgImV4cG9ydCB0eXBlIFRocm93VmFsdWUgPSAxIHwgMiB8IDMgfCA0IHwgNSB8IDYgfCAxMjtcblxuZXhwb3J0IGNvbnN0IFRIUk9XX1ZBTFVFUzogcmVhZG9ubHkgVGhyb3dWYWx1ZVtdID0gWzEsIDIsIDMsIDQsIDUsIDYsIDEyXTtcblxuZXhwb3J0IHR5cGUgVGFsbHkgPSBSZWNvcmQ8VGhyb3dWYWx1ZSwgbnVtYmVyPjtcblxuZXhwb3J0IHR5cGUgR2VtQ29sb3JJZCA9XG4gIHwgJ2FtYmVyJ1xuICB8ICdibHVlJ1xuICB8ICdyZWQnXG4gIHwgJ2dyZWVuJ1xuICB8ICdkaWFtb25kJ1xuICB8ICdwZWFybCdcbiAgfCAnYmxhY2snXG4gIHwgJ3Zpb2xldCdcbiAgfCAncGluaydcbiAgfCAnbGF2ZW5kZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdlbVBhbGV0dGUge1xuICBpZDogR2VtQ29sb3JJZDtcbiAgbGFiZWw6IHN0cmluZztcbiAgaGV4OiBzdHJpbmc7XG4gIGVtaXNzaXZlOiBzdHJpbmc7XG4gIHJvdWdobmVzczogbnVtYmVyO1xuICBtZXRhbG5lc3M6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IEdFTV9QQUxFVFRFUzogUmVjb3JkPEdlbUNvbG9ySWQsIEdlbVBhbGV0dGU+ID0ge1xuICBibHVlOiAgICAgeyBpZDogJ2JsdWUnLCAgICAgbGFiZWw6ICdTYXBwaGlyZScsIGhleDogJyMxMjM2YTgnLCBlbWlzc2l2ZTogJyMwNDBjM2EnLCByb3VnaG5lc3M6IDAuMTIsIG1ldGFsbmVzczogMC4wOCB9LFxuICBhbWJlcjogICAgeyBpZDogJ2FtYmVyJywgICAgbGFiZWw6ICdBbWJlcicsIGhleDogJyNlMDdhMDgnLCBlbWlzc2l2ZTogJyM0ZDI3MDQnLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4xMCB9LFxuICByZWQ6ICAgICAgeyBpZDogJ3JlZCcsICAgICAgbGFiZWw6ICdSdWJ5JywgaGV4OiAnI2IwMTAxZScsIGVtaXNzaXZlOiAnIzNhMDQwOCcsIHJvdWdobmVzczogMC4xMiwgbWV0YWxuZXNzOiAwLjA4IH0sXG4gIGdyZWVuOiAgICB7IGlkOiAnZ3JlZW4nLCAgICBsYWJlbDogJ0VtZXJhbGQnLCBoZXg6ICcjMGY4YTQwJywgZW1pc3NpdmU6ICcjMDMyYTEyJywgcm91Z2huZXNzOiAwLjEyLCBtZXRhbG5lc3M6IDAuMDggfSxcbiAgbGF2ZW5kZXI6IHsgaWQ6ICdsYXZlbmRlcicsIGxhYmVsOiAnQW1ldGh5c3QnLCBoZXg6ICcjN2ExZmE4JywgZW1pc3NpdmU6ICcjMjYwOTM4Jywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMDggfSxcbiAgZGlhbW9uZDogIHsgaWQ6ICdkaWFtb25kJywgIGxhYmVsOiAnVG9wYXonLCBoZXg6ICcjMTM5ZmUwJywgZW1pc3NpdmU6ICcjMDYzYTU0Jywgcm91Z2huZXNzOiAwLjA2LCBtZXRhbG5lc3M6IDAuMTggfSxcbiAgcGVhcmw6ICAgIHsgaWQ6ICdwZWFybCcsICAgIGxhYmVsOiAnRGlhbW9uZCcsIGhleDogJyM4Zjk4YjgnLCBlbWlzc2l2ZTogJyMyYTJlM2MnLCByb3VnaG5lc3M6IDAuMjIsIG1ldGFsbmVzczogMC4xMiB9LFxuICBibGFjazogICAgeyBpZDogJ2JsYWNrJywgICAgbGFiZWw6ICdCbGFjaycsIGhleDogJyMyYjJkMzMnLCBlbWlzc2l2ZTogJyMwYzBkMTInLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4yNSB9LFxuICB2aW9sZXQ6ICAgeyBpZDogJ3Zpb2xldCcsICAgbGFiZWw6ICdUYW56YW5pdGUnLCBoZXg6ICcjNGEyZWM4JywgZW1pc3NpdmU6ICcjMTYwYzQ0Jywgcm91Z2huZXNzOiAwLjE0LCBtZXRhbG5lc3M6IDAuMTAgfSxcbiAgcGluazogICAgIHsgaWQ6ICdwaW5rJywgICAgIGxhYmVsOiAnUGluaycsIGhleDogJyNkODYwOWUnLCBlbWlzc2l2ZTogJyM0ZDEzMmQnLCByb3VnaG5lc3M6IDAuMTQsIG1ldGFsbmVzczogMC4wOCB9LFxufTtcblxuZXhwb3J0IGNvbnN0IEdFTV9DT0xPUl9MSVNUOiBHZW1Db2xvcklkW10gPSBbXG4gICdkaWFtb25kJywgJ2FtYmVyJywgJ2JsdWUnLCAndmlvbGV0JywgJ2xhdmVuZGVyJywgJ3BpbmsnLCAncmVkJywgJ2dyZWVuJywgJ2JsYWNrJywgJ3BlYXJsJ1xuXTtcblxuZXhwb3J0IHR5cGUgU2VhdFNpZGUgPSAwIHwgMSB8IDIgfCAzOyAvLyAwPVNvdXRoLCAxPVdlc3QsIDI9Tm9ydGgsIDM9RWFzdFxuXG5leHBvcnQgaW50ZXJmYWNlIFBsYXllclNldHVwIHtcbiAgc2lkZTogU2VhdFNpZGU7XG4gIG5hbWU6IHN0cmluZztcbiAgZ2VtOiBHZW1Db2xvcklkO1xuICBpc0FJOiBib29sZWFuO1xufVxuXG4vKipcbiAqIFRoZSAzRCBzY2VuZSBkcmF3cyBhICp2aWV3KiBvZiB0aGUgMkQgcnVsZXMgZW5naW5lJ3MgZ2FtZSAoc3JjL2VuZ2luZS5qcykuXG4gKiBFYWNoIGVuZ2luZSBjb2luIGJlY29tZXMgb25lIFBpZWNlOyBhIEpvZHUgaXMgZHJhd24gb24gaXRzIGxvd2VyLW51bWJlcmVkIGNvaW5cbiAqIChpc0pvZHUpIHdoaWxlIGl0cyBwYXJ0bmVyIGlzIGhpZGRlbiAobWVyZ2VkKS5cbiAqL1xuZXhwb3J0IGludGVyZmFjZSBQbGF5ZXJTdGF0ZSB7XG4gIGluZGV4OiBudW1iZXI7XG4gIHNpZGU6IFNlYXRTaWRlO1xuICBuYW1lOiBzdHJpbmc7XG4gIGdlbTogR2VtQ29sb3JJZDtcbiAgaXNBSTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQaWVjZSB7XG4gIGlkOiBzdHJpbmc7XG4gIHBsYXllckluZGV4OiBudW1iZXI7XG4gIC8qKlxuICAgKiBTYW1lIG51bWJlcmluZyBhcyB0aGUgMkQgZ2FtZTpcbiAgICogLTEgPSBpbiBWZWVkdSAoaG9tZSlcbiAgICogMC4uNCA9IG93biBzdGFydGluZyBjZW50cmUgY29sdW1uXG4gICAqIDUuLjUxID0gcm91bmQgdGhlIGJvYXJkICg1MSA9IGZvb3Qgb2YgdGhlIE1hbGFpKVxuICAgKiA1Mi4uNTYgPSBwcml2YXRlIHNhZmUgTWFsYWkgY2xpbWJcbiAgICogNTcgPSBEb2trdSAoc2hhcmVkIGJ5IGV2ZXJ5b25lKVxuICAgKiA1OCA9IFBhemh1dGhhbCAoZmluaXNoZWQpXG4gICAqL1xuICBzdGVwOiBudW1iZXI7XG4gIGlzSm9kdTogYm9vbGVhbjtcbiAgbWVyZ2VkOiBib29sZWFuO1xuICAvKiogZW5naW5lIGNvaW4gaW5kZXggKDAuLjUpICovXG4gIGNvaW46IG51bWJlcjtcbn1cblxuZXhwb3J0IHR5cGUgVHVyblBoYXNlID0gJ3JvbGxpbmcnIHwgJ21vdmluZycgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIERpY2VSb2xsUmVzdWx0IHtcbiAgZGllQTogMCB8IDEgfCAyIHwgMztcbiAgZGllQjogMCB8IDEgfCAyIHwgMztcbiAgdmFsdWU6IFRocm93VmFsdWU7XG4gIGV4dHJhVGhyb3c6IGJvb2xlYW47XG59XG5cbi8qKiBBIHBhd24gdGhlIHBsYXllciBtYXkgdGFwLiBgaGlnaGxpZ2h0YCBzaG93cyB0aGUgZ29sZCByaW5nOyBgdG9TdGVwYCAoaWYga25vd24pIHNob3dzIHRoZSBsYW5kaW5nIG1hcmtlci4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgTW92ZU9wdGlvbiB7XG4gIHBpZWNlSWQ6IHN0cmluZztcbiAgaGlnaGxpZ2h0OiBib29sZWFuO1xuICB0b1N0ZXA6IG51bWJlciB8IG51bGw7XG4gIHdpbGxDdXQ6IGJvb2xlYW47XG4gIGlzRmluaXNoOiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZSB7XG4gIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3Zlcic7XG4gIHBsYXllcnM6IFBsYXllclN0YXRlW107XG4gIHBpZWNlczogUGllY2VbXTtcbiAgY3VycmVudFBsYXllckluZGV4OiBudW1iZXI7XG4gIHBoYXNlOiBUdXJuUGhhc2U7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJztcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGxpdmVzOiBudW1iZXI7XG4gICAgcGxheWVyOiB7XG4gICAgICBpbmRleDogbnVtYmVyO1xuICAgICAgbmFtZTogc3RyaW5nO1xuICAgICAgcGhhc2U6IFR1cm5QaGFzZTtcbiAgICAgIGZpbmlzaGVkOiBudW1iZXI7XG4gICAgICB0aHJvd3NSZW1haW5pbmc6IG51bWJlcjtcbiAgICB9O1xuICAgIHR1cm5OdW1iZXI6IG51bWJlcjtcbiAgICB3aW5uZXJJbmRleDogbnVtYmVyIHwgbnVsbDtcbiAgfTtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICByb2xsRGljZSgpOiB2b2lkO1xuICBzdGFydE1hdGNoKCk6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gICAgcGlsbG93Zm9ydD86IHtcbiAgICAgIHN0b3JhZ2U/OiB7XG4gICAgICAgIGdldEl0ZW0oa2V5OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+O1xuICAgICAgICBzZXRJdGVtKGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgICAgIH07XG4gICAgICBnYW1lcGFkPzoge1xuICAgICAgICBzZXRDb250cm9scyhjb25maWc6IHVua25vd24pOiB2b2lkO1xuICAgICAgICBoaWRlPygpOiB2b2lkO1xuICAgICAgfTtcbiAgICB9O1xuICB9XG59XG4iLCAiLypcbiAqIENvbXB1dGVyIHBsYXllciBhbmQgcmFuZG9tIGJvYXJkOiB0aGUgMkQgZ2FtZSdzIHNyYy9haS5qcyAoaW4gc3JjL2RoYXlhbTJkLyksXG4gKiBjb3BpZWQgdW5jaGFuZ2VkLCBzbyB0aGUgY29tcHV0ZXIgcGxheXMgZXhhY3RseSBhcyBpdCBkb2VzIGluIDJELlxuICovXG5pbXBvcnQgQUksIHsgQUlBY3Rpb24gfSBmcm9tICcuL2RoYXlhbTJkL2FpLmpzJztcblxuZXhwb3J0IHR5cGUgeyBBSUFjdGlvbiB9O1xuZXhwb3J0IGNvbnN0IGRlY2lkZUFJID0gQUkuZGVjaWRlO1xuZXhwb3J0IGNvbnN0IHJhbmRvbUdhbWUgPSBBSS5yYW5kb21HYW1lO1xuIiwgImltcG9ydCAqIGFzIFRIUkVFIGZyb20gJ3RocmVlJztcbmltcG9ydCB7IE9yYml0Q29udHJvbHMgfSBmcm9tICd0aHJlZS9hZGRvbnMvY29udHJvbHMvT3JiaXRDb250cm9scy5qcyc7XG5pbXBvcnQgeyBHTFRGTG9hZGVyIH0gZnJvbSAndGhyZWUvYWRkb25zL2xvYWRlcnMvR0xURkxvYWRlci5qcyc7XG5pbXBvcnQgeyBSb29tRW52aXJvbm1lbnQgfSBmcm9tICd0aHJlZS9hZGRvbnMvZW52aXJvbm1lbnRzL1Jvb21FbnZpcm9ubWVudC5qcyc7XG5pbXBvcnQgeyBidWlsZEdlbUNvaW4sIGdlbU1hdGVyaWFsIH0gZnJvbSAnLi9nZW1jb2luJztcbmltcG9ydCB7XG4gIERpY2VSb2xsUmVzdWx0LFxuICBHYW1lU3RhdGUsXG4gIE1vdmVPcHRpb24sXG4gIFBpZWNlLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7XG4gIEJPQVJEX1NJWkUsXG4gIEJPQVJEX1NVUkZBQ0VfWSxcbiAgZ2V0U3F1YXJlS2V5LFxuICBnZXRTdGVwV29ybGRQb3MsXG4gIFNURVBfRE9LS1UsXG4gIFNURVBfTUFMQUlfU1RBUlQsXG4gIG1hbGFpV29ybGRQb3MsXG4gIGNyb3dkTGF5b3V0LFxuICBTUVVBUkVfV09STEQsXG4gIFNURVBfUEFaSEFfS0FBSSxcbiAgU1RFUF9QQVpIVVRIQUwsXG4gIFNURVBfVkVFRFUsXG59IGZyb20gJy4vYm9hcmQnO1xuXG5pbnRlcmZhY2UgUGF3blZpc3VhbCB7XG4gIHBpZWNlSWQ6IHN0cmluZztcbiAgcGxheWVySW5kZXg6IG51bWJlcjtcbiAgcm9vdDogVEhSRUUuR3JvdXA7XG4gIHByaW1hcnlNZXNoOiBUSFJFRS5Hcm91cDtcbiAgam9kdVR3aW46IFRIUkVFLkdyb3VwO1xuICBqb2R1UmluZzogVEhSRUUuTWVzaDtcbiAgcGF6aGFCYWRnZTogVEhSRUUuTWVzaDtcbiAgc2VsZWN0UmluZzogVEhSRUUuTWVzaDtcbiAgZ2VtTWF0OiBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbDtcbiAgY3VycmVudFBvczogVEhSRUUuVmVjdG9yMztcbiAgc3RhcnRQb3M6IFRIUkVFLlZlY3RvcjM7XG4gIHRhcmdldFBvczogVEhSRUUuVmVjdG9yMztcbiAgYW5pbVRpbWU6IG51bWJlcjtcbiAgYW5pbUR1cmF0aW9uOiBudW1iZXI7XG4gIGFuaW1BcmNIZWlnaHQ6IG51bWJlcjtcbiAgaXNWYWxpZFRhcmdldDogYm9vbGVhbjtcbiAgc2NhbGVUYXJnZXQ6IG51bWJlcjtcbiAgY291bnRCYWRnZTogVEhSRUUuU3ByaXRlIHwgbnVsbDtcbn1cblxuaW50ZXJmYWNlIEJ1cnN0UGFydGljbGUge1xuICBtZXNoOiBUSFJFRS5NZXNoO1xuICB2ZWw6IFRIUkVFLlZlY3RvcjM7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRGljZUFuaW1TdGF0ZSB7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgZWxhcHNlZDogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICByZXN1bHQ6IERpY2VSb2xsUmVzdWx0IHwgbnVsbDtcbiAgc3RhcnRQb3NBOiBUSFJFRS5WZWN0b3IzO1xuICBlbmRQb3NBOiBUSFJFRS5WZWN0b3IzO1xuICBzdGFydFBvc0I6IFRIUkVFLlZlY3RvcjM7XG4gIGVuZFBvc0I6IFRIUkVFLlZlY3RvcjM7XG4gIHRhcmdldFJvdFhBOiBudW1iZXI7XG4gIHRhcmdldFJvdFhCOiBudW1iZXI7XG4gIHRhcmdldFJvdFlBOiBudW1iZXI7XG4gIHRhcmdldFJvdFlCOiBudW1iZXI7XG4gIG9uQ29tcGxldGU6ICgoKSA9PiB2b2lkKSB8IG51bGw7XG59XG5cbmNvbnN0IFRSQVlfQ0VOVEVSID0gbmV3IFRIUkVFLlZlY3RvcjMoOC40NSwgMC4yNCwgMS4zNSk7XG5cbmV4cG9ydCBjbGFzcyBEaGF5YW1TY2VuZTNEIHtcbiAgcHVibGljIHJlbmRlcmVyOiBUSFJFRS5XZWJHTFJlbmRlcmVyO1xuICBwdWJsaWMgc2NlbmU6IFRIUkVFLlNjZW5lO1xuICBwdWJsaWMgY2FtZXJhOiBUSFJFRS5QZXJzcGVjdGl2ZUNhbWVyYTtcbiAgcHVibGljIGNvbnRyb2xzOiBPcmJpdENvbnRyb2xzO1xuXG4gIHByaXZhdGUgZGllVGVtcGxhdGU6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGF3bnMgPSBuZXcgTWFwPHN0cmluZywgUGF3blZpc3VhbD4oKTtcbiAgcHJpdmF0ZSBwYXduR3JvdXAgPSBuZXcgVEhSRUUuR3JvdXAoKTtcbiAgcHJpdmF0ZSBkZXN0TWFya2VyOiBUSFJFRS5NZXNoO1xuICBwcml2YXRlIGRlc3RNYXJrZXJNYXQ6IFRIUkVFLk1lc2hCYXNpY01hdGVyaWFsO1xuICBwcml2YXRlIHBhcnRpY2xlczogQnVyc3RQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuXG4gIHByaXZhdGUgZGllTWVzaEE6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGllTWVzaEI6IFRIUkVFLkdyb3VwIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZGljZUFuaW06IERpY2VBbmltU3RhdGUgPSB7XG4gICAgYWN0aXZlOiBmYWxzZSxcbiAgICBlbGFwc2VkOiAwLFxuICAgIGR1cmF0aW9uOiAwLjc4LFxuICAgIHJlc3VsdDogbnVsbCxcbiAgICBzdGFydFBvc0E6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgZW5kUG9zQTogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICBzdGFydFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKCksXG4gICAgZW5kUG9zQjogbmV3IFRIUkVFLlZlY3RvcjMoKSxcbiAgICB0YXJnZXRSb3RYQTogMCxcbiAgICB0YXJnZXRSb3RYQjogMCxcbiAgICB0YXJnZXRSb3RZQTogMCxcbiAgICB0YXJnZXRSb3RZQjogMCxcbiAgICBvbkNvbXBsZXRlOiBudWxsLFxuICB9O1xuXG4gIHByaXZhdGUgcmF5Y2FzdGVyID0gbmV3IFRIUkVFLlJheWNhc3RlcigpO1xuICBwcml2YXRlIHBvaW50ZXIgPSBuZXcgVEhSRUUuVmVjdG9yMigpO1xuICBwcml2YXRlIHBvaW50ZXJEb3duUG9zID0gbmV3IFRIUkVFLlZlY3RvcjIoKTtcbiAgcHJpdmF0ZSBob3ZlcmVkUGllY2VJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdmFsaWRNb3Zlc0J5UGllY2UgPSBuZXcgTWFwPHN0cmluZywgTW92ZU9wdGlvbj4oKTtcbiAgcHJpdmF0ZSBjdXJyZW50U3RhdGU6IEdhbWVTdGF0ZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRpbWVBY2N1bSA9IDA7XG4gIHByaXZhdGUgaXNUaXRsZU9yYml0ID0gdHJ1ZTtcblxuICBwdWJsaWMgb25QaWVjZUNsaWNrZWQ6ICgocGllY2VJZDogc3RyaW5nKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgb25EaWNlVHJheUNsaWNrZWQ6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwdWJsaWMgb25FbXB0eUNsaWNrZWQ6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgdHJheUhpdGJveDogVEhSRUUuTWVzaCB8IG51bGwgPSBudWxsO1xuICAvKiogQW5vdGhlciBwbGF5ZXIncyBwYXduIChvciBvbmUgdGhhdCBpcyBub3QgYSB0YXJnZXQpIHdhcyB0YXBwZWQ6IHVzZWQgZm9yIHRoZSBjcm93ZGVkLXNxdWFyZSBjbG9zZS11cC4gKi9cbiAgcHVibGljIG9uT3RoZXJQaWVjZUNsaWNrZWQ6ICgocGllY2VJZDogc3RyaW5nKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEJvYXJkIGxvb2s6IHRoZSBib2FyZCBwaWN0dXJlIHBsdXMgYSBuYW1lIHJpYmJvbiBpbiBlYWNoIHBsYXllcidzIGNvbG91ciAoYXMgaW4gdGhlIDJEIGdhbWUpXG4gIHByaXZhdGUgYm9hcmRNYXQ6IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYm9hcmRUZXg6IFRIUkVFLlRleHR1cmUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBib2FyZExvb2tLZXkgPSAnJztcbiAgcHJpdmF0ZSBpbWdDYWNoZSA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEhUTUxJbWFnZUVsZW1lbnQ+PigpO1xuICAvLyBEaWNlIHRyYXkgdmVsdmV0OiB0aGUgY3VycmVudCBwbGF5ZXIncyBtYXQsIGZhZGluZyBvdmVyIG9uIHR1cm4gY2hhbmdlXG4gIHByaXZhdGUgbWF0TGF5ZXJzOiBBcnJheTx7IG1lc2g6IFRIUkVFLk1lc2g7IG1hdDogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWw7IHRhcmdldDogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgbWF0Tm93ID0gJyc7XG4gIHByaXZhdGUgdGV4Q2FjaGUgPSBuZXcgTWFwPHN0cmluZywgVEhSRUUuVGV4dHVyZT4oKTtcbiAgLy8gR2VudGxlIGRpY2UgbnVkZ2UgYW5kIHRyYXkgZ2xvdyB3aGlsZSBhIGh1bWFuIHBsYXllciBjYW4gcm9sbFxuICBwcml2YXRlIG51ZGdlT24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBudWRnZU9mZnNldCA9IDA7XG4gIHByaXZhdGUgem9vbWVkID0gZmFsc2U7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQpIHtcbiAgICB0aGlzLnJlbmRlcmVyID0gbmV3IFRIUkVFLldlYkdMUmVuZGVyZXIoeyBjYW52YXMsIGFudGlhbGlhczogdHJ1ZSwgcG93ZXJQcmVmZXJlbmNlOiAnaGlnaC1wZXJmb3JtYW5jZScgfSk7XG4gICAgdGhpcy5yZW5kZXJlci5zZXRQaXhlbFJhdGlvKE1hdGgubWluKHdpbmRvdy5kZXZpY2VQaXhlbFJhdGlvIHx8IDEsIDIpKTtcbiAgICB0aGlzLnJlbmRlcmVyLm91dHB1dENvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICB0aGlzLnJlbmRlcmVyLnRvbmVNYXBwaW5nID0gVEhSRUUuQUNFU0ZpbG1pY1RvbmVNYXBwaW5nO1xuICAgIHRoaXMucmVuZGVyZXIudG9uZU1hcHBpbmdFeHBvc3VyZSA9IDEuMDg7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAuZW5hYmxlZCA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJlci5zaGFkb3dNYXAudHlwZSA9IFRIUkVFLlBDRlNoYWRvd01hcDtcblxuICAgIHRoaXMuc2NlbmUgPSBuZXcgVEhSRUUuU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLmJhY2tncm91bmQgPSBuZXcgVEhSRUUuQ29sb3IoMHgxZjEwMDgpO1xuICAgIHRoaXMuc2NlbmUuZm9nID0gbmV3IFRIUkVFLkZvZ0V4cDIoMHgxZjEwMDgsIDAuMDE1KTtcblxuICAgIGNvbnN0IHBtcmVtID0gbmV3IFRIUkVFLlBNUkVNR2VuZXJhdG9yKHRoaXMucmVuZGVyZXIpO1xuICAgIHRoaXMuc2NlbmUuZW52aXJvbm1lbnQgPSBwbXJlbS5mcm9tU2NlbmUobmV3IFJvb21FbnZpcm9ubWVudCgpLCAwLjA0KS50ZXh0dXJlO1xuICAgIHRoaXMuc2NlbmUuZW52aXJvbm1lbnRJbnRlbnNpdHkgPSAwLjU1O1xuICAgIHBtcmVtLmRpc3Bvc2UoKTtcblxuICAgIHRoaXMuY2FtZXJhID0gbmV3IFRIUkVFLlBlcnNwZWN0aXZlQ2FtZXJhKDQyLCB3aW5kb3cuaW5uZXJXaWR0aCAvIHdpbmRvdy5pbm5lckhlaWdodCwgMC4xLCAxMDApO1xuICAgIHRoaXMucmVzZXRDYW1lcmEodHJ1ZSk7XG5cbiAgICB0aGlzLmNvbnRyb2xzID0gbmV3IE9yYml0Q29udHJvbHModGhpcy5jYW1lcmEsIGNhbnZhcyk7XG4gICAgdGhpcy5jb250cm9scy5lbmFibGVEYW1waW5nID0gdHJ1ZTtcbiAgICB0aGlzLmNvbnRyb2xzLmRhbXBpbmdGYWN0b3IgPSAwLjA3O1xuICAgIHRoaXMuY29udHJvbHMubWluRGlzdGFuY2UgPSA4LjU7XG4gICAgdGhpcy5jb250cm9scy5tYXhEaXN0YW5jZSA9IDI2LjA7XG4gICAgdGhpcy5jb250cm9scy5taW5Qb2xhckFuZ2xlID0gMC4xNDtcbiAgICB0aGlzLmNvbnRyb2xzLm1heFBvbGFyQW5nbGUgPSAxLjI4O1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCgxLjIsIDAuMzUsIDAuMjUpO1xuXG4gICAgdGhpcy5zZXR1cExpZ2h0aW5nKCk7XG4gICAgdGhpcy5idWlsZFRhYmxlQW5kQm9hcmQoKTtcbiAgICB0aGlzLmJ1aWxkRGljZVRyYXkoKTtcblxuICAgIHRoaXMuc2NlbmUuYWRkKHRoaXMucGF3bkdyb3VwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLnBhcnRpY2xlR3JvdXApO1xuXG4gICAgLy8gRGVzdGluYXRpb24gc3F1YXJlIGdsb3dpbmcgcmluZ1xuICAgIGNvbnN0IGRlc3RHZW8gPSBuZXcgVEhSRUUuUmluZ0dlb21ldHJ5KDAuMjgsIDAuNDIsIDMyKTtcbiAgICBkZXN0R2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICB0aGlzLmRlc3RNYXJrZXJNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4NTJlMDdhLFxuICAgICAgdHJhbnNwYXJlbnQ6IHRydWUsXG4gICAgICBvcGFjaXR5OiAwLjksXG4gICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgIH0pO1xuICAgIHRoaXMuZGVzdE1hcmtlciA9IG5ldyBUSFJFRS5NZXNoKGRlc3RHZW8sIHRoaXMuZGVzdE1hcmtlck1hdCk7XG4gICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLmRlc3RNYXJrZXIucG9zaXRpb24ueSA9IEJPQVJEX1NVUkZBQ0VfWSArIDAuMDM7XG4gICAgdGhpcy5zY2VuZS5hZGQodGhpcy5kZXN0TWFya2VyKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMuaGFuZGxlUmVzaXplKCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcblxuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcblxuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLnBvaW50ZXJEb3duUG9zLnNldChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcm1vdmUnLCAoZSkgPT4ge1xuICAgICAgdGhpcy51cGRhdGVIb3ZlcihlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfSk7XG5cbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGUpID0+IHtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGUuY2xpZW50WCAtIHRoaXMucG9pbnRlckRvd25Qb3MueCwgZS5jbGllbnRZIC0gdGhpcy5wb2ludGVyRG93blBvcy55KTtcbiAgICAgIGlmIChkaXN0IDwgOCkge1xuICAgICAgICB0aGlzLmhhbmRsZUNsaWNrKGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBsb2FkTW9kZWxzKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGNvbnN0IGxvYWRlciA9IG5ldyBHTFRGTG9hZGVyKCk7XG4gICAgY29uc3QgW2RpZUdsdGYsIGZyYW1lR2x0Zl0gPSBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBsb2FkZXIubG9hZEFzeW5jKCdhc3NldHMvbW9kZWxzL2RoYXlha2F0dGFpLmdsYicpLFxuICAgICAgbG9hZGVyLmxvYWRBc3luYygnYXNzZXRzL21vZGVscy9ib2FyZF9mcmFtZS5nbGInKSxcbiAgICBdKTtcblxuICAgIHRoaXMuZGllVGVtcGxhdGUgPSBkaWVHbHRmLnNjZW5lO1xuXG4gICAgLy8gQWRkIGNhcnZlZCB3b29kZW4gYm9hcmQgZnJhbWVcbiAgICBjb25zdCBmcmFtZSA9IGZyYW1lR2x0Zi5zY2VuZTtcbiAgICBmcmFtZS50cmF2ZXJzZSgoY2hpbGQpID0+IHtcbiAgICAgIGlmICgoY2hpbGQgYXMgVEhSRUUuTWVzaCkuaXNNZXNoKSB7XG4gICAgICAgIGNvbnN0IG0gPSBjaGlsZCBhcyBUSFJFRS5NZXNoO1xuICAgICAgICBtLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgICAgICBtLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgICBpZiAobS5uYW1lLmluY2x1ZGVzKCdCb2FyZFBsaW50aCcpKSB7XG4gICAgICAgICAgbS5tYXRlcmlhbCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgICAgICBjb2xvcjogMHgzYTE4MGEsXG4gICAgICAgICAgICByb3VnaG5lc3M6IDAuNDYsXG4gICAgICAgICAgICBtZXRhbG5lc3M6IDAuMDYsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLnNjZW5lLmFkZChmcmFtZSk7XG5cbiAgICAvLyBTcGF3biB0aGUgMiBwaHlzaWNhbCAzRCBicmFzcyBkaGF5YWthdHRhaSBkaWNlIGluIHRoZSB2ZWx2ZXQgdHJheVxuICAgIHRoaXMuZGllTWVzaEEgPSB0aGlzLmNsb25lRGllKCk7XG4gICAgdGhpcy5kaWVNZXNoQiA9IHRoaXMuY2xvbmVEaWUoKTtcbiAgICB0aGlzLmRpZU1lc2hBLnBvc2l0aW9uLnNldChUUkFZX0NFTlRFUi54LCBUUkFZX0NFTlRFUi55ICsgMC4yOCwgVFJBWV9DRU5URVIueiAtIDAuNTUpO1xuICAgIHRoaXMuZGllTWVzaEEucm90YXRpb24uc2V0KE1hdGguUEkgLyAyLCAwLjE0LCAwKTtcbiAgICB0aGlzLmRpZU1lc2hCLnBvc2l0aW9uLnNldChUUkFZX0NFTlRFUi54LCBUUkFZX0NFTlRFUi55ICsgMC4yOCwgVFJBWV9DRU5URVIueiArIDAuNTUpO1xuICAgIHRoaXMuZGllTWVzaEIucm90YXRpb24uc2V0KE1hdGguUEksIC0wLjE4LCAwKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRpZU1lc2hBKTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0aGlzLmRpZU1lc2hCKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xvbmVEaWUoKTogVEhSRUUuR3JvdXAge1xuICAgIGNvbnN0IGNsb25lID0gdGhpcy5kaWVUZW1wbGF0ZSEuY2xvbmUodHJ1ZSk7XG4gICAgY2xvbmUuc2NhbGUuc2V0U2NhbGFyKDEuMDIpO1xuICAgIGNsb25lLnRyYXZlcnNlKChjaGlsZCkgPT4ge1xuICAgICAgaWYgKChjaGlsZCBhcyBUSFJFRS5NZXNoKS5pc01lc2gpIHtcbiAgICAgICAgY2hpbGQuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICAgIGNoaWxkLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHJldHVybiBjbG9uZTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBMaWdodGluZygpOiB2b2lkIHtcbiAgICBjb25zdCBoZW1pID0gbmV3IFRIUkVFLkhlbWlzcGhlcmVMaWdodCgweGZmZjFkNiwgMHgzYjIwMTAsIDEuMzUpO1xuICAgIHRoaXMuc2NlbmUuYWRkKGhlbWkpO1xuXG4gICAgY29uc3Qga2V5ID0gbmV3IFRIUkVFLkRpcmVjdGlvbmFsTGlnaHQoMHhmZmUxYWQsIDIuNzUpO1xuICAgIGtleS5wb3NpdGlvbi5zZXQoNy41LCAxNi41LCA5LjUpO1xuICAgIGtleS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBrZXkuc2hhZG93Lm1hcFNpemUuc2V0KDIwNDgsIDIwNDgpO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLm5lYXIgPSAyO1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLmZhciA9IDM2O1xuICAgIGNvbnN0IGQgPSAxMy41O1xuICAgIGtleS5zaGFkb3cuY2FtZXJhLmxlZnQgPSAtZDtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5yaWdodCA9IGQ7XG4gICAga2V5LnNoYWRvdy5jYW1lcmEudG9wID0gZDtcbiAgICBrZXkuc2hhZG93LmNhbWVyYS5ib3R0b20gPSAtZDtcbiAgICBrZXkuc2hhZG93LmJpYXMgPSAtMC4wMDA1O1xuICAgIHRoaXMuc2NlbmUuYWRkKGtleSk7XG5cbiAgICBjb25zdCByaW0gPSBuZXcgVEhSRUUuRGlyZWN0aW9uYWxMaWdodCgweGZmYjg2NiwgMC45NSk7XG4gICAgcmltLnBvc2l0aW9uLnNldCgtMTAsIDksIC04KTtcbiAgICB0aGlzLnNjZW5lLmFkZChyaW0pO1xuXG4gICAgLy8gU3VidGxlIHdhcm0gcG9vbCBsaWdodCBvdmVyIHRoZSB2ZWx2ZXQgZGljZSB0cmF5XG4gICAgY29uc3QgdHJheUxpZ2h0ID0gbmV3IFRIUkVFLlBvaW50TGlnaHQoMHhmZmQ3OGEsIDE0LCAxMCwgMik7XG4gICAgdHJheUxpZ2h0LnBvc2l0aW9uLnNldChUUkFZX0NFTlRFUi54LCAzLjYsIFRSQVlfQ0VOVEVSLnopO1xuICAgIHRoaXMuc2NlbmUuYWRkKHRyYXlMaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGFibGVBbmRCb2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCB0ZXhMb2FkZXIgPSBuZXcgVEhSRUUuVGV4dHVyZUxvYWRlcigpO1xuXG4gICAgLy8gUmljaCBjYXJ2ZWQgcm9zZXdvb2QgdGFibGV0b3BcbiAgICBjb25zdCB0YWJsZVRleCA9IHRleExvYWRlci5sb2FkKCdhc3NldHMvdGV4dHVyZXMvdGFibGVfd29vZC5wbmcnKTtcbiAgICB0YWJsZVRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdGFibGVUZXgud3JhcFMgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICB0YWJsZVRleC53cmFwVCA9IFRIUkVFLlJlcGVhdFdyYXBwaW5nO1xuICAgIHRhYmxlVGV4LnJlcGVhdC5zZXQoMywgMyk7XG4gICAgdGFibGVUZXguYW5pc290cm9weSA9IDg7XG5cbiAgICBjb25zdCB0YWJsZUdlbyA9IG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KDQ2LCA0Nik7XG4gICAgdGFibGVHZW8ucm90YXRlWCgtTWF0aC5QSSAvIDIpO1xuICAgIGNvbnN0IHRhYmxlTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIG1hcDogdGFibGVUZXgsXG4gICAgICByb3VnaG5lc3M6IDAuNTIsXG4gICAgICBtZXRhbG5lc3M6IDAuMDUsXG4gICAgfSk7XG4gICAgY29uc3QgdGFibGVNZXNoID0gbmV3IFRIUkVFLk1lc2godGFibGVHZW8sIHRhYmxlTWF0KTtcbiAgICB0YWJsZU1lc2gucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGFibGVNZXNoLnBvc2l0aW9uLnkgPSAtMC4wMTtcbiAgICB0aGlzLnNjZW5lLmFkZCh0YWJsZU1lc2gpO1xuXG4gICAgLy8gUm95YWwgSXZvcnkgJiBHb2xkIEJvYXJkIHRvcCB0ZXh0dXJlXG4gICAgY29uc3QgYm9hcmRUZXggPSB0ZXhMb2FkZXIubG9hZCgnYXNzZXRzL3RleHR1cmVzL2JvYXJkX3RvcC5wbmcnKTtcbiAgICBib2FyZFRleC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgYm9hcmRUZXguYW5pc290cm9weSA9IDg7XG5cbiAgICBjb25zdCBib2FyZEdlbyA9IG5ldyBUSFJFRS5QbGFuZUdlb21ldHJ5KEJPQVJEX1NJWkUsIEJPQVJEX1NJWkUpO1xuICAgIGJvYXJkR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICBjb25zdCBib2FyZE1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICBtYXA6IGJvYXJkVGV4LFxuICAgICAgcm91Z2huZXNzOiAwLjQ0LFxuICAgICAgbWV0YWxuZXNzOiAwLjA4LFxuICAgIH0pO1xuICAgIHRoaXMuYm9hcmRNYXQgPSBib2FyZE1hdDtcbiAgICB0aGlzLmJvYXJkVGV4ID0gYm9hcmRUZXg7XG4gICAgY29uc3QgYm9hcmRNZXNoID0gbmV3IFRIUkVFLk1lc2goYm9hcmRHZW8sIGJvYXJkTWF0KTtcbiAgICBib2FyZE1lc2gucG9zaXRpb24ueSA9IEJPQVJEX1NVUkZBQ0VfWTtcbiAgICBib2FyZE1lc2gucmVjZWl2ZVNoYWRvdyA9IHRydWU7XG4gICAgdGhpcy5zY2VuZS5hZGQoYm9hcmRNZXNoKTtcblxuICAgIC8vIFJhaXNlZCAzRCBnb2xkZW4gY2VudGVyIGRvbWUgc3R1ZCBpbiB0aGUgbWlkZGxlIG9mIHRoZSBWZWVkdVxuICAgIGNvbnN0IHN0dWRHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC4yNCwgMjQsIDE2LCAwLCBNYXRoLlBJICogMiwgMCwgTWF0aC5QSSAqIDAuNTUpO1xuICAgIGNvbnN0IHN0dWRNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4ZThiOTQ4LFxuICAgICAgbWV0YWxuZXNzOiAwLjkyLFxuICAgICAgcm91Z2huZXNzOiAwLjE4LFxuICAgIH0pO1xuICAgIGNvbnN0IHN0dWQgPSBuZXcgVEhSRUUuTWVzaChzdHVkR2VvLCBzdHVkTWF0KTtcbiAgICBzdHVkLnBvc2l0aW9uLnNldCgwLCBCT0FSRF9TVVJGQUNFX1kgLSAwLjAyLCAwKTtcbiAgICBzdHVkLmNhc3RTaGFkb3cgPSB0cnVlO1xuICAgIHRoaXMuc2NlbmUuYWRkKHN0dWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERpY2VUcmF5KCk6IHZvaWQge1xuICAgIGNvbnN0IHRyYXlHcm91cCA9IG5ldyBUSFJFRS5Hcm91cCgpO1xuICAgIHRyYXlHcm91cC5wb3NpdGlvbi5zZXQoVFJBWV9DRU5URVIueCwgMCwgVFJBWV9DRU5URVIueik7XG5cbiAgICBjb25zdCB3b29kTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweDNiMWIwZCxcbiAgICAgIHJvdWdobmVzczogMC4zOCxcbiAgICAgIG1ldGFsbmVzczogMC4wOCxcbiAgICB9KTtcbiAgICBjb25zdCB2ZWx2ZXRNYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4MTAyOTY2LFxuICAgICAgcm91Z2huZXNzOiAwLjkyLFxuICAgICAgbWV0YWxuZXNzOiAwLjAyLFxuICAgIH0pO1xuICAgIGNvbnN0IGJyYXNzTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgIGNvbG9yOiAweGUzYjQ0YyxcbiAgICAgIG1ldGFsbmVzczogMC45MixcbiAgICAgIHJvdWdobmVzczogMC4yMixcbiAgICB9KTtcblxuICAgIC8vIEJhc2UgYm94XG4gICAgY29uc3QgYmFzZSA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgyLjksIDAuMjIsIDMuMyksIHdvb2RNYXQpO1xuICAgIGJhc2UucG9zaXRpb24ueSA9IDAuMTE7XG4gICAgYmFzZS5jYXN0U2hhZG93ID0gdHJ1ZTtcbiAgICBiYXNlLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRyYXlHcm91cC5hZGQoYmFzZSk7XG5cbiAgICAvLyBWZWx2ZXQgY3VzaGlvbiBmbG9vclxuICAgIGNvbnN0IHZlbHZldCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeSgyLjQ1LCAwLjA2LCAyLjg1KSwgdmVsdmV0TWF0KTtcbiAgICB2ZWx2ZXQucG9zaXRpb24ueSA9IDAuMjM7XG4gICAgdmVsdmV0LnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgIHRyYXlHcm91cC5hZGQodmVsdmV0KTtcbiAgICB0aGlzLnRyYXlIaXRib3ggPSB2ZWx2ZXQ7XG5cbiAgICAvLyBUd28gdmVsdmV0IG1hdCBwaWN0dXJlcyBvbiB0b3Agb2YgdGhlIGN1c2hpb24sIHNvIHRoZSBjdXJyZW50IHBsYXllcidzIG1hdCBjYW4gZmFkZSBpblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCBnZW8gPSBuZXcgVEhSRUUuUGxhbmVHZW9tZXRyeSgyLjQ1LCAyLjg1KTtcbiAgICAgIGdlby5yb3RhdGVYKC1NYXRoLlBJIC8gMik7XG4gICAgICBjb25zdCBtYXQgPSBuZXcgVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwoeyByb3VnaG5lc3M6IDAuOSwgbWV0YWxuZXNzOiAwLjAyLCB0cmFuc3BhcmVudDogdHJ1ZSwgb3BhY2l0eTogMCwgZGVwdGhXcml0ZTogZmFsc2UgfSk7XG4gICAgICBjb25zdCBtZXNoID0gbmV3IFRIUkVFLk1lc2goZ2VvLCBtYXQpO1xuICAgICAgbWVzaC5wb3NpdGlvbi55ID0gMC4yNjIgKyBpICogMC4wMDI7XG4gICAgICBtZXNoLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgbWVzaC52aXNpYmxlID0gZmFsc2U7XG4gICAgICBtZXNoLnJheWNhc3QgPSAoKSA9PiB7fTtcbiAgICAgIHRyYXlHcm91cC5hZGQobWVzaCk7XG4gICAgICB0aGlzLm1hdExheWVycy5wdXNoKHsgbWVzaCwgbWF0LCB0YXJnZXQ6IDAgfSk7XG4gICAgfVxuXG4gICAgLy8gUmFpc2VkIHdvb2QgcmltIHJhaWxzXG4gICAgY29uc3QgcmFpbEggPSAwLjM2O1xuICAgIGNvbnN0IHJhaWxUID0gMC4yMjtcbiAgICBjb25zdCByYWlsczogQXJyYXk8W251bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgICAgWzAsIC0xLjU0LCAyLjksIHJhaWxUXSxcbiAgICAgIFswLCAxLjU0LCAyLjksIHJhaWxUXSxcbiAgICAgIFstMS4zNCwgMCwgcmFpbFQsIDIuODZdLFxuICAgICAgWzEuMzQsIDAsIHJhaWxULCAyLjg2XSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgW3J4LCByeiwgcncsIHJkXSBvZiByYWlscykge1xuICAgICAgY29uc3QgcmFpbCA9IG5ldyBUSFJFRS5NZXNoKG5ldyBUSFJFRS5Cb3hHZW9tZXRyeShydywgcmFpbEgsIHJkKSwgd29vZE1hdCk7XG4gICAgICByYWlsLnBvc2l0aW9uLnNldChyeCwgcmFpbEggKiAwLjUsIHJ6KTtcbiAgICAgIHJhaWwuY2FzdFNoYWRvdyA9IHRydWU7XG4gICAgICByYWlsLnJlY2VpdmVTaGFkb3cgPSB0cnVlO1xuICAgICAgdHJheUdyb3VwLmFkZChyYWlsKTtcbiAgICB9XG5cbiAgICAvLyA0IEJyYXNzIGNvcm5lciBzdHVkcyBvbiB0cmF5XG4gICAgZm9yIChjb25zdCBzeCBvZiBbLTEuMzQsIDEuMzRdKSB7XG4gICAgICBmb3IgKGNvbnN0IHN6IG9mIFstMS41NCwgMS41NF0pIHtcbiAgICAgICAgY29uc3QgcGluID0gbmV3IFRIUkVFLk1lc2gobmV3IFRIUkVFLlNwaGVyZUdlb21ldHJ5KDAuMDksIDEyLCAxMCksIGJyYXNzTWF0KTtcbiAgICAgICAgcGluLnBvc2l0aW9uLnNldChzeCwgcmFpbEggKyAwLjAyLCBzeik7XG4gICAgICAgIHRyYXlHcm91cC5hZGQocGluKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnNjZW5lLmFkZCh0cmF5R3JvdXApO1xuICB9XG5cbiAgcHVibGljIHNldFRpdGxlTW9kZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmlzVGl0bGVPcmJpdCA9IGFjdGl2ZTtcbiAgICBpZiAoIWFjdGl2ZSkge1xuICAgICAgdGhpcy5yZXNldENhbWVyYShmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlc2V0Q2FtZXJhKGluc3RhbnQgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMuem9vbWVkID0gZmFsc2U7XG4gICAgY29uc3QgYXNwZWN0ID0gd2luZG93LmlubmVyV2lkdGggLyBNYXRoLm1heCh3aW5kb3cuaW5uZXJIZWlnaHQsIDEpO1xuICAgIGNvbnN0IGlzTmFycm93ID0gYXNwZWN0IDwgMS4xNTtcbiAgICBjb25zdCB0YXJnZXRYID0gaXNOYXJyb3cgPyAwLjUgOiAxLjU1O1xuICAgIGNvbnN0IGNhbVBvcyA9IGlzTmFycm93XG4gICAgICA/IG5ldyBUSFJFRS5WZWN0b3IzKDAuNSwgMTkuNSwgMTUuMilcbiAgICAgIDogbmV3IFRIUkVFLlZlY3RvcjMoMi40LCAxNS44LCAxMy4wKTtcblxuICAgIGlmIChpbnN0YW50IHx8ICF0aGlzLmNvbnRyb2xzKSB7XG4gICAgICB0aGlzLmNhbWVyYS5wb3NpdGlvbi5jb3B5KGNhbVBvcyk7XG4gICAgICBpZiAodGhpcy5jb250cm9scykge1xuICAgICAgICB0aGlzLmNvbnRyb2xzLnRhcmdldC5zZXQodGFyZ2V0WCwgMC4zNSwgMC4zNSk7XG4gICAgICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLmNvcHkoY2FtUG9zKTtcbiAgICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCh0YXJnZXRYLCAwLjM1LCAwLjM1KTtcbiAgICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gd2luZG93LmlubmVyV2lkdGg7XG4gICAgY29uc3QgaCA9IE1hdGgubWF4KHdpbmRvdy5pbm5lckhlaWdodCwgMSk7XG4gICAgdGhpcy5jYW1lcmEuYXNwZWN0ID0gdyAvIGg7XG4gICAgdGhpcy5jYW1lcmEudXBkYXRlUHJvamVjdGlvbk1hdHJpeCgpO1xuICAgIHRoaXMucmVuZGVyZXIuc2V0U2l6ZSh3LCBoLCBmYWxzZSk7XG4gIH1cblxuICAvKipcbiAgICogUmVidWlsZHMgYWxsIDNEIGdlbXN0b25lIHBhd25zIGZvciBhIG5ldyBtYXRjaC5cbiAgICovXG4gIHB1YmxpYyBzeW5jTmV3TWF0Y2goc3RhdGU6IEdhbWVTdGF0ZSk6IHZvaWQge1xuICAgIC8vIENsZWFyIHByZXZpb3VzIHBhd25zXG4gICAgZm9yIChjb25zdCBwdiBvZiB0aGlzLnBhd25zLnZhbHVlcygpKSB7XG4gICAgICB0aGlzLnBhd25Hcm91cC5yZW1vdmUocHYucm9vdCk7XG4gICAgfVxuICAgIHRoaXMucGF3bnMuY2xlYXIoKTtcblxuICAgIGZvciAoY29uc3QgcGllY2Ugb2Ygc3RhdGUucGllY2VzKSB7XG4gICAgICBjb25zdCBwbGF5ZXIgPSBzdGF0ZS5wbGF5ZXJzW3BpZWNlLnBsYXllckluZGV4XTtcbiAgICAgIGNvbnN0IGdlbU1hdCA9IGdlbU1hdGVyaWFsKHBsYXllci5nZW0pO1xuXG4gICAgICBjb25zdCByb290ID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gICAgICByb290LnVzZXJEYXRhLnBpZWNlSWQgPSBwaWVjZS5pZDtcblxuICAgICAgY29uc3QgbWFrZVN1YlBhd24gPSAoc2NhbGU6IG51bWJlcik6IFRIUkVFLkdyb3VwID0+IHtcbiAgICAgICAgY29uc3QgY29pbiA9IGJ1aWxkR2VtQ29pbihwbGF5ZXIuZ2VtKTtcbiAgICAgICAgY29pbi5zY2FsZS5zZXRTY2FsYXIoc2NhbGUpO1xuICAgICAgICBjb2luLnRyYXZlcnNlKChjaGlsZCkgPT4ge1xuICAgICAgICAgIGlmICgoY2hpbGQgYXMgVEhSRUUuTWVzaCkuaXNNZXNoKSBjaGlsZC51c2VyRGF0YS5waWVjZUlkID0gcGllY2UuaWQ7XG4gICAgICAgIH0pO1xuICAgICAgICByZXR1cm4gY29pbjtcbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IHByaW1hcnlNZXNoID0gbWFrZVN1YlBhd24oMC43Nik7XG4gICAgICByb290LmFkZChwcmltYXJ5TWVzaCk7XG5cbiAgICAgIC8vIEpvZHUgdHdpbiAoaGlkZGVuIHVubGVzcyBwaWVjZS5pc0pvZHUpXG4gICAgICBjb25zdCBqb2R1VHdpbiA9IG1ha2VTdWJQYXduKDAuNjgpO1xuICAgICAgam9kdVR3aW4ucG9zaXRpb24uc2V0KDAuMjQsIDAsIDAuMDQpO1xuICAgICAgam9kdVR3aW4udmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQoam9kdVR3aW4pO1xuXG4gICAgICAvLyBHb2xkZW4gSm9kdSBsaW5rIHBlZGVzdGFsIHJpbmdcbiAgICAgIGNvbnN0IGpvZHVSaW5nR2VvID0gbmV3IFRIUkVFLlRvcnVzR2VvbWV0cnkoMC4zMiwgMC4wMzgsIDEyLCAyOCk7XG4gICAgICBqb2R1UmluZ0dlby5yb3RhdGVYKE1hdGguUEkgLyAyKTtcbiAgICAgIGNvbnN0IGpvZHVSaW5nTWF0ID0gbmV3IFRIUkVFLk1lc2hTdGFuZGFyZE1hdGVyaWFsKHtcbiAgICAgICAgY29sb3I6IDB4ZmZkMjYyLFxuICAgICAgICBtZXRhbG5lc3M6IDAuOTIsXG4gICAgICAgIHJvdWdobmVzczogMC4xOCxcbiAgICAgIH0pO1xuICAgICAgY29uc3Qgam9kdVJpbmcgPSBuZXcgVEhSRUUuTWVzaChqb2R1UmluZ0dlbywgam9kdVJpbmdNYXQpO1xuICAgICAgam9kdVJpbmcucG9zaXRpb24uc2V0KDAuMDUsIDAuMDQsIDApO1xuICAgICAgam9kdVJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQoam9kdVJpbmcpO1xuXG4gICAgICAvLyBQYXpoYSBrYWFpIHJpcGUgZ29sZGVuIGNoYXJtIG9yYlxuICAgICAgY29uc3QgcGF6aGFHZW8gPSBuZXcgVEhSRUUuU3BoZXJlR2VvbWV0cnkoMC4wODUsIDE0LCAxMik7XG4gICAgICBjb25zdCBwYXpoYU1hdCA9IG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgICAgIGNvbG9yOiAweGZmYzgzMCxcbiAgICAgICAgZW1pc3NpdmU6IDB4ZmY5OTAwLFxuICAgICAgICBlbWlzc2l2ZUludGVuc2l0eTogMC44NSxcbiAgICAgICAgcm91Z2huZXNzOiAwLjIsXG4gICAgICAgIG1ldGFsbmVzczogMC40LFxuICAgICAgfSk7XG4gICAgICBjb25zdCBwYXpoYUJhZGdlID0gbmV3IFRIUkVFLk1lc2gocGF6aGFHZW8sIHBhemhhTWF0KTtcbiAgICAgIHBhemhhQmFkZ2UucG9zaXRpb24uc2V0KDAuMjIsIDAuOTIsIDApO1xuICAgICAgcGF6aGFCYWRnZS52aXNpYmxlID0gZmFsc2U7XG4gICAgICByb290LmFkZChwYXpoYUJhZGdlKTtcblxuICAgICAgLy8gQ2xpY2thYmxlIGhpZ2hsaWdodCByaW5nXG4gICAgICBjb25zdCByaW5nR2VvID0gbmV3IFRIUkVFLlJpbmdHZW9tZXRyeSgwLjI4LCAwLjM5LCAyOCk7XG4gICAgICByaW5nR2VvLnJvdGF0ZVgoLU1hdGguUEkgLyAyKTtcbiAgICAgIGNvbnN0IHJpbmdNYXQgPSBuZXcgVEhSRUUuTWVzaEJhc2ljTWF0ZXJpYWwoe1xuICAgICAgICBjb2xvcjogMHhmZmUwNzQsXG4gICAgICAgIHRyYW5zcGFyZW50OiB0cnVlLFxuICAgICAgICBvcGFjaXR5OiAwLjkyLFxuICAgICAgICBzaWRlOiBUSFJFRS5Eb3VibGVTaWRlLFxuICAgICAgfSk7XG4gICAgICBjb25zdCBzZWxlY3RSaW5nID0gbmV3IFRIUkVFLk1lc2gocmluZ0dlbywgcmluZ01hdCk7XG4gICAgICBzZWxlY3RSaW5nLnBvc2l0aW9uLnkgPSAwLjAyNTtcbiAgICAgIHNlbGVjdFJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgcm9vdC5hZGQoc2VsZWN0UmluZyk7XG5cbiAgICAgIHRoaXMucGF3bkdyb3VwLmFkZChyb290KTtcblxuICAgICAgY29uc3QgcG9zID0gbmV3IFRIUkVFLlZlY3RvcjMoMCwgQk9BUkRfU1VSRkFDRV9ZLCAwKTtcbiAgICAgIHRoaXMucGF3bnMuc2V0KHBpZWNlLmlkLCB7XG4gICAgICAgIHBpZWNlSWQ6IHBpZWNlLmlkLFxuICAgICAgICBwbGF5ZXJJbmRleDogcGllY2UucGxheWVySW5kZXgsXG4gICAgICAgIHJvb3QsXG4gICAgICAgIHByaW1hcnlNZXNoLFxuICAgICAgICBqb2R1VHdpbixcbiAgICAgICAgam9kdVJpbmcsXG4gICAgICAgIHBhemhhQmFkZ2UsXG4gICAgICAgIHNlbGVjdFJpbmcsXG4gICAgICAgIGdlbU1hdCxcbiAgICAgICAgY3VycmVudFBvczogcG9zLmNsb25lKCksXG4gICAgICAgIHN0YXJ0UG9zOiBwb3MuY2xvbmUoKSxcbiAgICAgICAgdGFyZ2V0UG9zOiBwb3MuY2xvbmUoKSxcbiAgICAgICAgYW5pbVRpbWU6IDEsXG4gICAgICAgIGFuaW1EdXJhdGlvbjogMC4zNSxcbiAgICAgICAgYW5pbUFyY0hlaWdodDogMC43LFxuICAgICAgICBpc1ZhbGlkVGFyZ2V0OiBmYWxzZSxcbiAgICAgICAgc2NhbGVUYXJnZXQ6IDEsXG4gICAgICAgIGNvdW50QmFkZ2U6IG51bGwsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnN5bmNCb2FyZFN0YXRlKHN0YXRlLCBbXSwgdHJ1ZSk7XG4gIH1cblxuICAvKipcbiAgICogU3luY2hyb25pemVzIGFsbCBwYXduIHBvc2l0aW9ucywgSm9kdSB2aXN1YWxzLCBQYXpoYSBrYWFpIGJhZGdlcywgYW5kIHZhbGlkIG1vdmUgcmluZ3MuXG4gICAqL1xuICBwdWJsaWMgc3luY0JvYXJkU3RhdGUoc3RhdGU6IEdhbWVTdGF0ZSwgdmFsaWRNb3ZlczogTW92ZU9wdGlvbltdLCBpbnN0YW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTdGF0ZSA9IHN0YXRlO1xuICAgIHRoaXMudmFsaWRNb3Zlc0J5UGllY2UuY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdmFsaWRNb3Zlcykge1xuICAgICAgdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5zZXQobS5waWVjZUlkLCBtKTtcbiAgICB9XG5cbiAgICAvLyBHcm91cCB2aXNpYmxlIHBpZWNlcyBieSB2aXN1YWwgY2VsbCBrZXkgc28gY28tbG9jYXRlZCBwYXducyBmYW4gb3V0IG5lYXRseVxuICAgIGNvbnN0IGNlbGxHcm91cHMgPSBuZXcgTWFwPHN0cmluZywgUGllY2VbXT4oKTtcbiAgICBjb25zdCB2ZWVkdUNvdW50cyA9IG5ldyBNYXA8bnVtYmVyLCBudW1iZXI+KCk7XG4gICAgY29uc3QgZmluaXNoQ291bnRzID0gbmV3IE1hcDxudW1iZXIsIG51bWJlcj4oKTtcblxuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYXducy52YWx1ZXMoKSkgaWYgKHB2LmNvdW50QmFkZ2UpIHB2LmNvdW50QmFkZ2UudmlzaWJsZSA9IGZhbHNlO1xuXG4gICAgZm9yIChjb25zdCBwYyBvZiBzdGF0ZS5waWVjZXMpIHtcbiAgICAgIGNvbnN0IHB2ID0gdGhpcy5wYXducy5nZXQocGMuaWQpO1xuICAgICAgaWYgKCFwdikgY29udGludWU7XG5cbiAgICAgIGlmIChwYy5tZXJnZWQpIHtcbiAgICAgICAgcHYucm9vdC52aXNpYmxlID0gZmFsc2U7XG4gICAgICAgIHB2LmlzVmFsaWRUYXJnZXQgPSBmYWxzZTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwdi5yb290LnZpc2libGUgPSB0cnVlO1xuXG4gICAgICAvLyBVcGRhdGUgSm9kdSBhcHBlYXJhbmNlXG4gICAgICBpZiAocGMuaXNKb2R1KSB7XG4gICAgICAgIHB2LnByaW1hcnlNZXNoLnNjYWxlLnNldFNjYWxhcigwLjY4KTtcbiAgICAgICAgcHYucHJpbWFyeU1lc2gucG9zaXRpb24uc2V0KC0wLjE2LCAwLCAtMC4wMyk7XG4gICAgICAgIHB2LmpvZHVUd2luLnBvc2l0aW9uLnNldCgwLjE2LCAwLCAwLjAzKTtcbiAgICAgICAgcHYuam9kdVR3aW4udmlzaWJsZSA9IHRydWU7XG4gICAgICAgIHB2LmpvZHVSaW5nLnZpc2libGUgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcHYucHJpbWFyeU1lc2guc2NhbGUuc2V0U2NhbGFyKDAuNzYpO1xuICAgICAgICBwdi5wcmltYXJ5TWVzaC5wb3NpdGlvbi5zZXQoMCwgMCwgMCk7XG4gICAgICAgIHB2LmpvZHVUd2luLnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgcHYuam9kdVJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBQYXpoYSBrYWFpIGJhZGdlIChuZWFyaW5nIHZpY3RvcnkpXG4gICAgICBwdi5wYXpoYUJhZGdlLnZpc2libGUgPSBwYy5zdGVwID49IFNURVBfUEFaSEFfS0FBSSAmJiBwYy5zdGVwIDwgU1RFUF9QQVpIVVRIQUw7XG5cbiAgICAgIC8vIFZhbGlkIG1vdmUgcmluZ1xuICAgICAgY29uc3QgdGFyZ2V0ID0gdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5nZXQocGMuaWQpO1xuICAgICAgcHYuaXNWYWxpZFRhcmdldCA9ICEhdGFyZ2V0O1xuICAgICAgcHYuc2VsZWN0UmluZy52aXNpYmxlID0gISF0YXJnZXQgJiYgdGFyZ2V0LmhpZ2hsaWdodDtcblxuICAgICAgaWYgKHBjLnN0ZXAgPT09IFNURVBfVkVFRFUpIHtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHZlZWR1Q291bnRzLmdldChwYy5wbGF5ZXJJbmRleCkgPz8gMDtcbiAgICAgICAgdmVlZHVDb3VudHMuc2V0KHBjLnBsYXllckluZGV4LCBzbG90ICsgMSk7XG4gICAgICAgIGNvbnN0IHNpZGUgPSBzdGF0ZS5wbGF5ZXJzW3BjLnBsYXllckluZGV4XS5zaWRlO1xuICAgICAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhzaWRlLCBTVEVQX1ZFRURVLCBzbG90KTtcbiAgICAgICAgdGhpcy5zZXRQYXduVGFyZ2V0KHB2LCB3cC54LCBCT0FSRF9TVVJGQUNFX1ksIHdwLnosIGluc3RhbnQsIDEuMywgMC42Mik7XG4gICAgICB9IGVsc2UgaWYgKHBjLnN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSB7XG4gICAgICAgIGNvbnN0IHNsb3QgPSBmaW5pc2hDb3VudHMuZ2V0KHBjLnBsYXllckluZGV4KSA/PyAwO1xuICAgICAgICBmaW5pc2hDb3VudHMuc2V0KHBjLnBsYXllckluZGV4LCBzbG90ICsgKHBjLmlzSm9kdSA/IDIgOiAxKSk7XG4gICAgICAgIGNvbnN0IHNpZGUgPSBzdGF0ZS5wbGF5ZXJzW3BjLnBsYXllckluZGV4XS5zaWRlO1xuICAgICAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhzaWRlLCBTVEVQX1BBWkhVVEhBTCwgc2xvdCk7XG4gICAgICAgIHRoaXMuc2V0UGF3blRhcmdldChwdiwgd3AueCwgQk9BUkRfU1VSRkFDRV9ZLCB3cC56LCBpbnN0YW50LCAxLjUsIDAuNjIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc2lkZSA9IHN0YXRlLnBsYXllcnNbcGMucGxheWVySW5kZXhdLnNpZGU7XG4gICAgICAgIC8vIERva2t1IGlzIHZpc3VhbGx5IHBlci1wbGF5ZXIgY29ybmVyIGV2ZW4gdGhvdWdoIGxvZ2ljYWxseSBzaGFyZWRcbiAgICAgICAgY29uc3QgdmlzS2V5ID0gcGMuc3RlcCA9PT0gU1RFUF9ET0tLVSA/IGBET0tLVV9WSVNfJHtzaWRlfWAgOiBnZXRTcXVhcmVLZXkoc2lkZSwgcGMuc3RlcCk7XG4gICAgICAgIGNvbnN0IGxpc3QgPSBjZWxsR3JvdXBzLmdldCh2aXNLZXkpID8/IFtdO1xuICAgICAgICBsaXN0LnB1c2gocGMpO1xuICAgICAgICBjZWxsR3JvdXBzLnNldCh2aXNLZXksIGxpc3QpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENvaW5zIHNoYXJpbmcgYSBzcG90IHNocmluayBhbmQgc3ByZWFkIG91dCBpbnNpZGUgaXQsIHRoZSB3YXkgdGhlIDJEIGdhbWUgbGF5cyB0aGVtIG91dFxuICAgIGZvciAoY29uc3QgbGlzdCBvZiBjZWxsR3JvdXBzLnZhbHVlcygpKSB7XG4gICAgICBjb25zdCBzaWRlT2YgPSAocGM6IFBpZWNlKSA9PiBzdGF0ZS5wbGF5ZXJzW3BjLnBsYXllckluZGV4XS5zaWRlO1xuICAgICAgbGlzdC5zb3J0KChhLCBiKSA9PiBzaWRlT2YoYSkgLSBzaWRlT2YoYikgfHwgTnVtYmVyKGIuaXNKb2R1KSAtIE51bWJlcihhLmlzSm9kdSkpO1xuICAgICAgY29uc3QgZmlyc3QgPSBsaXN0WzBdO1xuICAgICAgaWYgKGZpcnN0LnN0ZXAgPj0gU1RFUF9NQUxBSV9TVEFSVCAmJiBmaXJzdC5zdGVwIDw9IFNURVBfRE9LS1UpIHtcbiAgICAgICAgLy8gTWFsYWkgYW5kIERva2t1OiBleHRyYSBjb2lucyBsaW5lIHVwIGJlc2lkZSB0aGUgc3BvdCwgYXdheSBmcm9tIHRoZSBhcm0gKDJEIGhvbWVYWSlcbiAgICAgICAgY29uc3QgZiA9IGxpc3QubGVuZ3RoID09PSAxID8gMC43OCA6IDAuNTc7XG4gICAgICAgIGxldCB1bml0cyA9IDA7XG4gICAgICAgIGZvciAoY29uc3QgcGMgb2YgbGlzdCkge1xuICAgICAgICAgIGNvbnN0IHB2ID0gdGhpcy5wYXducy5nZXQocGMuaWQpITtcbiAgICAgICAgICBjb25zdCB3ID0gcGMuaXNKb2R1ID8gMS40NSA6IDE7XG4gICAgICAgICAgY29uc3Qgd3AgPSBtYWxhaVdvcmxkUG9zKHNpZGVPZihwYyksIHBjLnN0ZXAsIHVuaXRzICsgKHcgLSAxKSAvIDIpO1xuICAgICAgICAgIHVuaXRzICs9IHc7XG4gICAgICAgICAgdGhpcy5zZXRQYXduVGFyZ2V0KHB2LCB3cC54LCBCT0FSRF9TVVJGQUNFX1ksIHdwLnosIGluc3RhbnQsIDAuNzIsIGYpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgYmFzZSA9IGdldFN0ZXBXb3JsZFBvcyhzaWRlT2YoZmlyc3QpLCBmaXJzdC5zdGVwLCAwKTtcbiAgICAgIGNvbnN0IGNvaW5zID0gbGlzdC5yZWR1Y2UoKG4sIHBjKSA9PiBuICsgKHBjLmlzSm9kdSA/IDIgOiAxKSwgMCk7XG4gICAgICAvLyBVbml0cyBkcmF3biBvbiB0aGUgc3F1YXJlOiBldmVyeSBjb2luIG9yIEpvZHUsIG9yIChvdmVyIDYgY29pbnMpIG9uZSBjb2luIHBlciBwbGF5ZXIgd2l0aCBhIGNvdW50LCBhcyBpbiAyRFxuICAgICAgdHlwZSBVbml0ID0geyBwY3M6IFBpZWNlW107IGpvZHU6IGJvb2xlYW47IGNvdW50OiBudW1iZXIgfTtcbiAgICAgIGxldCB1bml0czogVW5pdFtdO1xuICAgICAgaWYgKGNvaW5zIDw9IDYpIHtcbiAgICAgICAgdW5pdHMgPSBsaXN0Lm1hcCgocGMpID0+ICh7IHBjczogW3BjXSwgam9kdTogcGMuaXNKb2R1LCBjb3VudDogMCB9KSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB1bml0cyA9IGxpc3QuZmlsdGVyKChwYykgPT4gcGMuaXNKb2R1KS5tYXAoKHBjKSA9PiAoeyBwY3M6IFtwY10sIGpvZHU6IHRydWUsIGNvdW50OiAwIH0pKTtcbiAgICAgICAgZm9yIChjb25zdCBzaWRlIG9mIFswLCAxLCAyLCAzXSkge1xuICAgICAgICAgIGNvbnN0IHNpbmdsZXMgPSBsaXN0LmZpbHRlcigocGMpID0+ICFwYy5pc0pvZHUgJiYgc2lkZU9mKHBjKSA9PT0gc2lkZSk7XG4gICAgICAgICAgaWYgKHNpbmdsZXMubGVuZ3RoKSB1bml0cy5wdXNoKHsgcGNzOiBzaW5nbGVzLCBqb2R1OiBmYWxzZSwgY291bnQ6IHNpbmdsZXMubGVuZ3RoIH0pO1xuICAgICAgICB9XG4gICAgICAgIHVuaXRzLnNvcnQoKGEsIGIpID0+IHNpZGVPZihhLnBjc1swXSkgLSBzaWRlT2YoYi5wY3NbMF0pKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IFtwdHMsIGZdID0gY3Jvd2RMYXlvdXQodW5pdHMubGVuZ3RoKTtcbiAgICAgIHVuaXRzLmZvckVhY2goKHUsIGkpID0+IHtcbiAgICAgICAgY29uc3QgZnUgPSB1bml0cy5sZW5ndGggPiAxICYmIHUuam9kdSA/IGYgKiAwLjggOiBmO1xuICAgICAgICBjb25zdCB4ID0gYmFzZS54ICsgcHRzW2ldWzBdICogU1FVQVJFX1dPUkxEO1xuICAgICAgICBjb25zdCB6ID0gYmFzZS56ICsgcHRzW2ldWzFdICogU1FVQVJFX1dPUkxEO1xuICAgICAgICB1LnBjcy5mb3JFYWNoKChwYywgaykgPT4ge1xuICAgICAgICAgIGNvbnN0IHB2ID0gdGhpcy5wYXducy5nZXQocGMuaWQpITtcbiAgICAgICAgICB0aGlzLnNldFBhd25UYXJnZXQocHYsIHgsIEJPQVJEX1NVUkZBQ0VfWSwgeiwgaW5zdGFudCwgMC43MiwgZnUpO1xuICAgICAgICAgIGlmIChrID4gMCkge1xuICAgICAgICAgICAgLy8gdGhlIHJlc3Qgb2YgYSBwbGF5ZXIncyBjb2lucyBhcmUgc2hvd24gYnkgdGhlIG51bWJlciBvbiB0aGUgZmlyc3Qgb25lXG4gICAgICAgICAgICBwdi5yb290LnZpc2libGUgPSBmYWxzZTtcbiAgICAgICAgICAgIHB2LnNlbGVjdFJpbmcudmlzaWJsZSA9IGZhbHNlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICAgIGlmICh1LmNvdW50ID4gMCkge1xuICAgICAgICAgIGNvbnN0IGhlYWQgPSB0aGlzLnBhd25zLmdldCh1LnBjc1swXS5pZCkhO1xuICAgICAgICAgIGhlYWQuc2VsZWN0UmluZy52aXNpYmxlID0gdS5wY3Muc29tZSgocGMpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IHQgPSB0aGlzLnZhbGlkTW92ZXNCeVBpZWNlLmdldChwYy5pZCk7XG4gICAgICAgICAgICByZXR1cm4gISF0ICYmIHQuaGlnaGxpZ2h0O1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuc2hvd0NvdW50QmFkZ2UoaGVhZCwgdS5jb3VudCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIGJhZGdlVGV4ID0gbmV3IE1hcDxudW1iZXIsIFRIUkVFLkNhbnZhc1RleHR1cmU+KCk7XG4gIC8qKiBTbWFsbCByZWQgZGlzYyB3aXRoIHRoZSBudW1iZXIgb2YgY29pbnMgYSBwbGF5ZXIgaGFzIG9uIGEgY3Jvd2RlZCBzcXVhcmUgKGFzIGluIDJEKS4gKi9cbiAgcHJpdmF0ZSBzaG93Q291bnRCYWRnZShwdjogUGF3blZpc3VhbCwgbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHRleCA9IHRoaXMuYmFkZ2VUZXguZ2V0KG4pO1xuICAgIGlmICghdGV4KSB7XG4gICAgICBjb25zdCBjdiA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgICAgY3Yud2lkdGggPSBjdi5oZWlnaHQgPSA2NDtcbiAgICAgIGNvbnN0IHggPSBjdi5nZXRDb250ZXh0KCcyZCcpO1xuICAgICAgaWYgKHgpIHtcbiAgICAgICAgeC5iZWdpblBhdGgoKTtcbiAgICAgICAgeC5hcmMoMzIsIDMyLCAyOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICB4LmZpbGxTdHlsZSA9ICcjN2ExNDBhJztcbiAgICAgICAgeC5maWxsKCk7XG4gICAgICAgIHgubGluZVdpZHRoID0gNDtcbiAgICAgICAgeC5zdHJva2VTdHlsZSA9ICcjZmZkNzc4JztcbiAgICAgICAgeC5zdHJva2UoKTtcbiAgICAgICAgeC5maWxsU3R5bGUgPSAnI2ZmZic7XG4gICAgICAgIHguZm9udCA9ICdib2xkIDM2cHggc2Fucy1zZXJpZic7XG4gICAgICAgIHgudGV4dEFsaWduID0gJ2NlbnRlcic7XG4gICAgICAgIHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgIHguZmlsbFRleHQoU3RyaW5nKG4pLCAzMiwgMzQpO1xuICAgICAgfVxuICAgICAgdGV4ID0gbmV3IFRIUkVFLkNhbnZhc1RleHR1cmUoY3YpO1xuICAgICAgdGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICAgIHRoaXMuYmFkZ2VUZXguc2V0KG4sIHRleCk7XG4gICAgfVxuICAgIGlmICghcHYuY291bnRCYWRnZSkge1xuICAgICAgY29uc3Qgc3AgPSBuZXcgVEhSRUUuU3ByaXRlKG5ldyBUSFJFRS5TcHJpdGVNYXRlcmlhbCh7IG1hcDogdGV4LCBkZXB0aFRlc3Q6IGZhbHNlLCB0cmFuc3BhcmVudDogdHJ1ZSB9KSk7XG4gICAgICBzcC5yYXljYXN0ID0gKCkgPT4ge307XG4gICAgICBzcC5yZW5kZXJPcmRlciA9IDU7XG4gICAgICBzcC5zY2FsZS5zZXRTY2FsYXIoMC40KTtcbiAgICAgIHNwLnBvc2l0aW9uLnNldCgwLjMsIDAuMzIsIDAuMyk7XG4gICAgICBwdi5yb290LmFkZChzcCk7XG4gICAgICBwdi5jb3VudEJhZGdlID0gc3A7XG4gICAgfVxuICAgIChwdi5jb3VudEJhZGdlLm1hdGVyaWFsIGFzIFRIUkVFLlNwcml0ZU1hdGVyaWFsKS5tYXAgPSB0ZXg7XG4gICAgcHYuY291bnRCYWRnZS52aXNpYmxlID0gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0UGF3blRhcmdldChcbiAgICBwdjogUGF3blZpc3VhbCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHo6IG51bWJlcixcbiAgICBpbnN0YW50OiBib29sZWFuLFxuICAgIGFyY0hlaWdodDogbnVtYmVyLFxuICAgIHNjYWxlID0gMVxuICApOiB2b2lkIHtcbiAgICBwdi5zY2FsZVRhcmdldCA9IHNjYWxlO1xuICAgIGlmIChpbnN0YW50KSBwdi5yb290LnNjYWxlLnNldFNjYWxhcihzY2FsZSk7XG4gICAgY29uc3QgbmV4dCA9IG5ldyBUSFJFRS5WZWN0b3IzKHgsIHksIHopO1xuICAgIGlmIChpbnN0YW50KSB7XG4gICAgICBwdi5jdXJyZW50UG9zLmNvcHkobmV4dCk7XG4gICAgICBwdi5zdGFydFBvcy5jb3B5KG5leHQpO1xuICAgICAgcHYudGFyZ2V0UG9zLmNvcHkobmV4dCk7XG4gICAgICBwdi5hbmltVGltZSA9IDE7XG4gICAgICBwdi5yb290LnBvc2l0aW9uLmNvcHkobmV4dCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChwdi50YXJnZXRQb3MuZGlzdGFuY2VUb1NxdWFyZWQobmV4dCkgPiAwLjAwMikge1xuICAgICAgcHYuc3RhcnRQb3MuY29weShwdi5jdXJyZW50UG9zKTtcbiAgICAgIHB2LnRhcmdldFBvcy5jb3B5KG5leHQpO1xuICAgICAgcHYuYW5pbVRpbWUgPSAwO1xuICAgICAgcHYuYW5pbUR1cmF0aW9uID0gMC4zNDtcbiAgICAgIHB2LmFuaW1BcmNIZWlnaHQgPSBhcmNIZWlnaHQ7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFBsYXlzIGEgcGh5c2ljYWwgM0QgYnJhc3MgZGhheWFrYXR0YWkgdHVtYmxlIGFuaW1hdGlvbiBsYW5kaW5nIG9uIGV4YWN0IHBpcCBmYWNlcyFcbiAgICovXG4gIHB1YmxpYyBhbmltYXRlRGljZVJvbGwocmVzdWx0OiBEaWNlUm9sbFJlc3VsdCwgb25Db21wbGV0ZTogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm51ZGdlT2Zmc2V0ICYmIHRoaXMuZGllTWVzaEEgJiYgdGhpcy5kaWVNZXNoQikge1xuICAgICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi55IC09IHRoaXMubnVkZ2VPZmZzZXQ7XG4gICAgICB0aGlzLmRpZU1lc2hCLnBvc2l0aW9uLnkgLT0gdGhpcy5udWRnZU9mZnNldDtcbiAgICAgIHRoaXMubnVkZ2VPZmZzZXQgPSAwO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuZGllTWVzaEEgfHwgIXRoaXMuZGllTWVzaEIpIHtcbiAgICAgIG9uQ29tcGxldGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBmYWNlVG9Sb3RYID0gKHBpcHM6IDAgfCAxIHwgMiB8IDMpOiBudW1iZXIgPT4ge1xuICAgICAgc3dpdGNoIChwaXBzKSB7XG4gICAgICAgIGNhc2UgMDogcmV0dXJuIDA7XG4gICAgICAgIGNhc2UgMTogcmV0dXJuIE1hdGguUEkgLyAyO1xuICAgICAgICBjYXNlIDI6IHJldHVybiBNYXRoLlBJO1xuICAgICAgICBjYXNlIDM6IHJldHVybiAtTWF0aC5QSSAvIDI7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGNvbnN0IHNwaW5zID0gTWF0aC5QSSAqIDY7XG4gICAgdGhpcy5kaWNlQW5pbSA9IHtcbiAgICAgIGFjdGl2ZTogdHJ1ZSxcbiAgICAgIGVsYXBzZWQ6IDAsXG4gICAgICBkdXJhdGlvbjogMC43MixcbiAgICAgIHJlc3VsdCxcbiAgICAgIHN0YXJ0UG9zQTogbmV3IFRIUkVFLlZlY3RvcjMoVFJBWV9DRU5URVIueCAtIDAuMywgVFJBWV9DRU5URVIueSArIDIuNSwgVFJBWV9DRU5URVIueiAtIDAuNzUpLFxuICAgICAgZW5kUG9zQTogbmV3IFRIUkVFLlZlY3RvcjMoVFJBWV9DRU5URVIueCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjIsIFRSQVlfQ0VOVEVSLnkgKyAwLjI3LCBUUkFZX0NFTlRFUi56IC0gMC41MiksXG4gICAgICBzdGFydFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKFRSQVlfQ0VOVEVSLnggKyAwLjMsIFRSQVlfQ0VOVEVSLnkgKyAyLjcsIFRSQVlfQ0VOVEVSLnogKyAwLjc1KSxcbiAgICAgIGVuZFBvc0I6IG5ldyBUSFJFRS5WZWN0b3IzKFRSQVlfQ0VOVEVSLnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjIyLCBUUkFZX0NFTlRFUi55ICsgMC4yNywgVFJBWV9DRU5URVIueiArIDAuNTIpLFxuICAgICAgdGFyZ2V0Um90WEE6IHNwaW5zICsgZmFjZVRvUm90WChyZXN1bHQuZGllQSksXG4gICAgICB0YXJnZXRSb3RYQjogc3BpbnMgKyBmYWNlVG9Sb3RYKHJlc3VsdC5kaWVCKSxcbiAgICAgIHRhcmdldFJvdFlBOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjQ1LFxuICAgICAgdGFyZ2V0Um90WUI6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDUsXG4gICAgICBvbkNvbXBsZXRlLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgaXNEaWNlQW5pbWF0aW5nKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmRpY2VBbmltLmFjdGl2ZTtcbiAgfVxuXG4gIC8qKiBUcnVlIHdoaWxlIGFueSBwYXduIGlzIHN0aWxsIHNsaWRpbmcgdG8gaXRzIG5ldyBzcXVhcmUuICovXG4gIHB1YmxpYyBpc1Bhd25BbmltYXRpbmcoKTogYm9vbGVhbiB7XG4gICAgZm9yIChjb25zdCBwdiBvZiB0aGlzLnBhd25zLnZhbHVlcygpKSB7XG4gICAgICBpZiAocHYucm9vdC52aXNpYmxlICYmIHB2LmFuaW1UaW1lIDwgMSkgcmV0dXJuIHRydWU7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIC8qKlxuICAgKiBTcGF3bnMgYSBnb2xkZW4vcnVieSBjZWxlYnJhdGlvbiBwYXJ0aWNsZSBidXJzdCBhdCBhIGJvYXJkIHNxdWFyZSFcbiAgICovXG4gIHB1YmxpYyBzcGF3bkJ1cnN0QXQoc2lkZTogMCB8IDEgfCAyIHwgMywgc3RlcDogbnVtYmVyLCBjb2xvckhleDogbnVtYmVyLCBjb3VudCA9IDE4KTogdm9pZCB7XG4gICAgY29uc3Qgd3AgPSBnZXRTdGVwV29ybGRQb3Moc2lkZSwgc3RlcCwgMCk7XG4gICAgY29uc3QgZ2VvID0gbmV3IFRIUkVFLk9jdGFoZWRyb25HZW9tZXRyeSgwLjA5LCAwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IG1hdCA9IG5ldyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCh7IGNvbG9yOiBjb2xvckhleCwgdHJhbnNwYXJlbnQ6IHRydWUsIG9wYWNpdHk6IDEgfSk7XG4gICAgICBjb25zdCBtZXNoID0gbmV3IFRIUkVFLk1lc2goZ2VvLCBtYXQpO1xuICAgICAgbWVzaC5wb3NpdGlvbi5zZXQod3AueCwgQk9BUkRfU1VSRkFDRV9ZICsgMC40NSwgd3Aueik7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSAxLjQgKyBNYXRoLnJhbmRvbSgpICogMi40O1xuICAgICAgY29uc3QgdmVsID0gbmV3IFRIUkVFLlZlY3RvcjMoTWF0aC5jb3MoYW5nKSAqIHNwZCwgMi41ICsgTWF0aC5yYW5kb20oKSAqIDIuNCwgTWF0aC5zaW4oYW5nKSAqIHNwZCk7XG4gICAgICB0aGlzLnBhcnRpY2xlR3JvdXAuYWRkKG1lc2gpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7IG1lc2gsIHZlbCwgbGlmZTogMCwgbWF4TGlmZTogMC43NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0UG9pbnRlck5EQyhjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLnBvaW50ZXIueCA9ICgoY2xpZW50WCAtIHJlY3QubGVmdCkgLyByZWN0LndpZHRoKSAqIDIgLSAxO1xuICAgIHRoaXMucG9pbnRlci55ID0gLSgoY2xpZW50WSAtIHJlY3QudG9wKSAvIHJlY3QuaGVpZ2h0KSAqIDIgKyAxO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIb3ZlcihjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50U3RhdGUgfHwgdGhpcy5jdXJyZW50U3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuaG92ZXJlZFBpZWNlSWQgPSBudWxsO1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdncmFiJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmdldFBvaW50ZXJOREMoY2xpZW50WCwgY2xpZW50WSk7XG4gICAgdGhpcy5yYXljYXN0ZXIuc2V0RnJvbUNhbWVyYSh0aGlzLnBvaW50ZXIsIHRoaXMuY2FtZXJhKTtcblxuICAgIGNvbnN0IGhpdHMgPSB0aGlzLnJheWNhc3Rlci5pbnRlcnNlY3RPYmplY3RzKHRoaXMucGF3bkdyb3VwLmNoaWxkcmVuLCB0cnVlKTtcbiAgICBsZXQgZm91bmRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBoIG9mIGhpdHMpIHtcbiAgICAgIGNvbnN0IHBpZCA9IGgub2JqZWN0LnVzZXJEYXRhPy5waWVjZUlkIGFzIHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChwaWQgJiYgdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5oYXMocGlkKSkge1xuICAgICAgICBmb3VuZElkID0gcGlkO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmhvdmVyZWRQaWVjZUlkID0gZm91bmRJZDtcblxuICAgIGNvbnN0IG1vdmUgPSBmb3VuZElkID8gdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5nZXQoZm91bmRJZCkhIDogbnVsbDtcbiAgICBpZiAoZm91bmRJZCkgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIGlmIChtb3ZlICYmIG1vdmUuaGlnaGxpZ2h0ICYmIG1vdmUudG9TdGVwICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBwbGF5ZXIgPSB0aGlzLmN1cnJlbnRTdGF0ZS5wbGF5ZXJzW3RoaXMuY3VycmVudFN0YXRlLmN1cnJlbnRQbGF5ZXJJbmRleF07XG4gICAgICBjb25zdCB3cCA9IGdldFN0ZXBXb3JsZFBvcyhwbGF5ZXIuc2lkZSwgbW92ZS50b1N0ZXAsIDApO1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnBvc2l0aW9uLnNldCh3cC54LCBCT0FSRF9TVVJGQUNFX1kgKyAwLjAzLCB3cC56KTtcbiAgICAgIGlmIChtb3ZlLndpbGxDdXQpIHtcbiAgICAgICAgdGhpcy5kZXN0TWFya2VyTWF0LmNvbG9yLnNldEhleCgweGZmNGM0Yyk7XG4gICAgICB9IGVsc2UgaWYgKG1vdmUuaXNGaW5pc2gpIHtcbiAgICAgICAgdGhpcy5kZXN0TWFya2VyTWF0LmNvbG9yLnNldEhleCgweGZmZDY1Yyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRlc3RNYXJrZXJNYXQuY29sb3Iuc2V0SGV4KDB4NTJlMDdhKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZGVzdE1hcmtlci52aXNpYmxlID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kZXN0TWFya2VyLnZpc2libGUgPSBmYWxzZTtcbiAgICAgIGlmIChmb3VuZElkKSByZXR1cm47XG4gICAgICAvLyBDaGVjayBkaWNlIHRyYXkgaG92ZXJcbiAgICAgIGlmICh0aGlzLnRyYXlIaXRib3ggJiYgdGhpcy5jdXJyZW50U3RhdGUucGhhc2UgPT09ICdyb2xsaW5nJykge1xuICAgICAgICBjb25zdCB0cmF5SGl0cyA9IHRoaXMucmF5Y2FzdGVyLmludGVyc2VjdE9iamVjdCh0aGlzLnRyYXlIaXRib3gsIGZhbHNlKTtcbiAgICAgICAgdGhpcy5jYW52YXMuc3R5bGUuY3Vyc29yID0gdHJheUhpdHMubGVuZ3RoID4gMCA/ICdwb2ludGVyJyA6ICdncmFiJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9ICdncmFiJztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNsaWNrKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRTdGF0ZSB8fCB0aGlzLmN1cnJlbnRTdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgdGhpcy5nZXRQb2ludGVyTkRDKGNsaWVudFgsIGNsaWVudFkpO1xuICAgIHRoaXMucmF5Y2FzdGVyLnNldEZyb21DYW1lcmEodGhpcy5wb2ludGVyLCB0aGlzLmNhbWVyYSk7XG5cbiAgICAvLyAxLiBDaGVjayB2YWxpZCBwYXduc1xuICAgIGNvbnN0IHBhd25IaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0cyh0aGlzLnBhd25Hcm91cC5jaGlsZHJlbiwgdHJ1ZSk7XG4gICAgbGV0IG90aGVyUGlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGggb2YgcGF3bkhpdHMpIHtcbiAgICAgIGNvbnN0IHBpZCA9IGgub2JqZWN0LnVzZXJEYXRhPy5waWVjZUlkIGFzIHN0cmluZyB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChwaWQgJiYgdGhpcy52YWxpZE1vdmVzQnlQaWVjZS5oYXMocGlkKSkge1xuICAgICAgICB0aGlzLm9uUGllY2VDbGlja2VkPy4ocGlkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHBpZCAmJiAhb3RoZXJQaWQpIG90aGVyUGlkID0gcGlkO1xuICAgIH1cbiAgICBpZiAob3RoZXJQaWQgJiYgdGhpcy5vbk90aGVyUGllY2VDbGlja2VkKSB7XG4gICAgICB0aGlzLm9uT3RoZXJQaWVjZUNsaWNrZWQob3RoZXJQaWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIENoZWNrIDNEIGRpY2UgdHJheSBjbGljayB3aGVuIGluIHJvbGxpbmcgcGhhc2VcbiAgICBpZiAodGhpcy50cmF5SGl0Ym94ICYmIHRoaXMuY3VycmVudFN0YXRlLnBoYXNlID09PSAncm9sbGluZycpIHtcbiAgICAgIGNvbnN0IHRyYXlIaXRzID0gdGhpcy5yYXljYXN0ZXIuaW50ZXJzZWN0T2JqZWN0KHRoaXMudHJheUhpdGJveCwgZmFsc2UpO1xuICAgICAgaWYgKHRyYXlIaXRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5vbkRpY2VUcmF5Q2xpY2tlZD8uKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBUYXAgb24gYW4gZW1wdHkgc3BvdDogbGV0cyB0aGUgZ2FtZSBjbGVhciBhIHNlbGVjdGlvbiAoYXMgaW4gdGhlIDJEIGdhbWUpXG4gICAgdGhpcy5vbkVtcHR5Q2xpY2tlZD8uKCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpbWVBY2N1bSArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBzY2VuaWMgY2FtZXJhIGRyaWZ0IG9uIHRpdGxlIHNjcmVlblxuICAgIGlmICh0aGlzLmlzVGl0bGVPcmJpdCkge1xuICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLnRpbWVBY2N1bSAqIDAuMTQ7XG4gICAgICBjb25zdCByYWRpdXMgPSAxOC4wO1xuICAgICAgdGhpcy5jYW1lcmEucG9zaXRpb24uc2V0KE1hdGguc2luKGFuZ2xlKSAqIHJhZGl1cywgMTMuOCwgTWF0aC5jb3MoYW5nbGUpICogcmFkaXVzKTtcbiAgICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCgwLjQsIDAuMzUsIDApO1xuICAgIH1cblxuICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG5cbiAgICAvLyBVcGRhdGUgcGF3biBob3AgYW5pbWF0aW9ucyAmIHZhbGlkIGhpZ2hsaWdodCBwdWxzZXNcbiAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnRpbWVBY2N1bSAqIDYuMCkgKiAwLjE7XG4gICAgZm9yIChjb25zdCBwdiBvZiB0aGlzLnBhd25zLnZhbHVlcygpKSB7XG4gICAgICBpZiAocHYuYW5pbVRpbWUgPCAxKSB7XG4gICAgICAgIHB2LmFuaW1UaW1lID0gTWF0aC5taW4oMSwgcHYuYW5pbVRpbWUgKyBkdCAvIHB2LmFuaW1EdXJhdGlvbik7XG4gICAgICAgIGNvbnN0IHQgPSBwdi5hbmltVGltZTtcbiAgICAgICAgY29uc3QgZWFzZSA9IHQgPCAwLjUgPyAyICogdCAqIHQgOiAxIC0gTWF0aC5wb3coLTIgKiB0ICsgMiwgMikgLyAyO1xuICAgICAgICBwdi5jdXJyZW50UG9zLmxlcnBWZWN0b3JzKHB2LnN0YXJ0UG9zLCBwdi50YXJnZXRQb3MsIGVhc2UpO1xuICAgICAgICBjb25zdCBhcmMgPSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiBwdi5hbmltQXJjSGVpZ2h0O1xuICAgICAgICBwdi5yb290LnBvc2l0aW9uLnNldChwdi5jdXJyZW50UG9zLngsIHB2LmN1cnJlbnRQb3MueSArIGFyYywgcHYuY3VycmVudFBvcy56KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGhvdmVyTGlmdCA9IHB2LnBpZWNlSWQgPT09IHRoaXMuaG92ZXJlZFBpZWNlSWQgPyAwLjE0IDogMDtcbiAgICAgICAgcHYucm9vdC5wb3NpdGlvbi5zZXQocHYuY3VycmVudFBvcy54LCBwdi5jdXJyZW50UG9zLnkgKyBob3ZlckxpZnQsIHB2LmN1cnJlbnRQb3Mueik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNjID0gcHYucm9vdC5zY2FsZS54O1xuICAgICAgaWYgKE1hdGguYWJzKHNjIC0gcHYuc2NhbGVUYXJnZXQpID4gMC4wMDEpIHtcbiAgICAgICAgcHYucm9vdC5zY2FsZS5zZXRTY2FsYXIoc2MgKyAocHYuc2NhbGVUYXJnZXQgLSBzYykgKiBNYXRoLm1pbigxLCBkdCAqIDEwKSk7XG4gICAgICB9XG4gICAgICBpZiAocHYuc2VsZWN0UmluZy52aXNpYmxlKSB7XG4gICAgICAgIHB2LnNlbGVjdFJpbmcuc2NhbGUuc2V0U2NhbGFyKHB1bHNlKTtcbiAgICAgIH1cbiAgICAgIGlmIChwdi5wYXpoYUJhZGdlLnZpc2libGUpIHtcbiAgICAgICAgcHYucGF6aGFCYWRnZS5wb3NpdGlvbi55ID0gMC45MCArIE1hdGguc2luKHRoaXMudGltZUFjY3VtICogNC4wKSAqIDAuMDY7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGVzdE1hcmtlci52aXNpYmxlKSB7XG4gICAgICB0aGlzLmRlc3RNYXJrZXIuc2NhbGUuc2V0U2NhbGFyKDEgKyBNYXRoLnNpbih0aGlzLnRpbWVBY2N1bSAqIDcuNSkgKiAwLjEyKTtcbiAgICB9XG5cbiAgICAvLyBGYWRlIHRoZSBkaWNlIHRyYXkgbWF0c1xuICAgIGZvciAoY29uc3QgbCBvZiB0aGlzLm1hdExheWVycykge1xuICAgICAgY29uc3QgbyA9IGwubWF0Lm9wYWNpdHk7XG4gICAgICBpZiAobyAhPT0gbC50YXJnZXQpIHtcbiAgICAgICAgY29uc3Qgc3RlcCA9IGR0IC8gMC40NTtcbiAgICAgICAgbC5tYXQub3BhY2l0eSA9IGwudGFyZ2V0ID4gbyA/IE1hdGgubWluKGwudGFyZ2V0LCBvICsgc3RlcCkgOiBNYXRoLm1heChsLnRhcmdldCwgbyAtIHN0ZXApO1xuICAgICAgICBsLm1lc2gudmlzaWJsZSA9IGwubWF0Lm9wYWNpdHkgPiAwLjAwMTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHZW50bGUgaG9wIG9mIHRoZSBkaWNlIGV2ZXJ5IGZldyBzZWNvbmRzIHdoaWxlIGEgaHVtYW4gcGxheWVyIGNhbiByb2xsICgyRCBcImRpY2UgbnVkZ2VcIilcbiAgICBpZiAodGhpcy5kaWVNZXNoQSAmJiB0aGlzLmRpZU1lc2hCICYmICF0aGlzLmRpY2VBbmltLmFjdGl2ZSkge1xuICAgICAgbGV0IG9mZiA9IDA7XG4gICAgICBpZiAodGhpcy5udWRnZU9uKSB7XG4gICAgICAgIGNvbnN0IHBoID0gKHRoaXMudGltZUFjY3VtICUgMykgLyAzO1xuICAgICAgICBpZiAocGggPiAwLjc4ICYmIHBoIDwgMC45KSBvZmYgPSBNYXRoLnNpbigoKHBoIC0gMC43OCkgLyAwLjEyKSAqIE1hdGguUEkpICogMC4xNjtcbiAgICAgICAgZWxzZSBpZiAocGggPj0gMC45ICYmIHBoIDwgMC45Nykgb2ZmID0gTWF0aC5zaW4oKChwaCAtIDAuOSkgLyAwLjA3KSAqIE1hdGguUEkpICogMC4wNjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGQgPSBvZmYgLSB0aGlzLm51ZGdlT2Zmc2V0O1xuICAgICAgaWYgKGQgIT09IDApIHtcbiAgICAgICAgdGhpcy5kaWVNZXNoQS5wb3NpdGlvbi55ICs9IGQ7XG4gICAgICAgIHRoaXMuZGllTWVzaEIucG9zaXRpb24ueSArPSBkO1xuICAgICAgICB0aGlzLm51ZGdlT2Zmc2V0ID0gb2ZmO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSAzRCBicmFzcyBkaWNlIHJvbGwgYW5pbWF0aW9uXG4gICAgaWYgKHRoaXMuZGljZUFuaW0uYWN0aXZlICYmIHRoaXMuZGllTWVzaEEgJiYgdGhpcy5kaWVNZXNoQikge1xuICAgICAgdGhpcy5kaWNlQW5pbS5lbGFwc2VkICs9IGR0O1xuICAgICAgY29uc3QgdSA9IE1hdGgubWluKDEsIHRoaXMuZGljZUFuaW0uZWxhcHNlZCAvIHRoaXMuZGljZUFuaW0uZHVyYXRpb24pO1xuICAgICAgY29uc3QgZWFzZU91dCA9IDEgLSBNYXRoLnBvdygxIC0gdSwgMyk7XG4gICAgICBjb25zdCBib3VuY2UgPSBNYXRoLmFicyhNYXRoLnNpbih1ICogTWF0aC5QSSAqIDIuNSkpICogKDEgLSB1KSAqIDEuMTU7XG5cbiAgICAgIHRoaXMuZGllTWVzaEEucG9zaXRpb24ubGVycFZlY3RvcnModGhpcy5kaWNlQW5pbS5zdGFydFBvc0EsIHRoaXMuZGljZUFuaW0uZW5kUG9zQSwgZWFzZU91dCk7XG4gICAgICB0aGlzLmRpZU1lc2hBLnBvc2l0aW9uLnkgKz0gYm91bmNlO1xuICAgICAgdGhpcy5kaWVNZXNoQS5yb3RhdGlvbi5zZXQoXG4gICAgICAgIHRoaXMuZGljZUFuaW0udGFyZ2V0Um90WEEgKiBlYXNlT3V0LFxuICAgICAgICB0aGlzLmRpY2VBbmltLnRhcmdldFJvdFlBICogZWFzZU91dCArICgxIC0gZWFzZU91dCkgKiA0LjIsXG4gICAgICAgICgxIC0gZWFzZU91dCkgKiAyLjRcbiAgICAgICk7XG5cbiAgICAgIHRoaXMuZGllTWVzaEIucG9zaXRpb24ubGVycFZlY3RvcnModGhpcy5kaWNlQW5pbS5zdGFydFBvc0IsIHRoaXMuZGljZUFuaW0uZW5kUG9zQiwgZWFzZU91dCk7XG4gICAgICB0aGlzLmRpZU1lc2hCLnBvc2l0aW9uLnkgKz0gYm91bmNlICogMS4xO1xuICAgICAgdGhpcy5kaWVNZXNoQi5yb3RhdGlvbi5zZXQoXG4gICAgICAgIHRoaXMuZGljZUFuaW0udGFyZ2V0Um90WEIgKiBlYXNlT3V0LFxuICAgICAgICB0aGlzLmRpY2VBbmltLnRhcmdldFJvdFlCICogZWFzZU91dCAtICgxIC0gZWFzZU91dCkgKiAzLjgsXG4gICAgICAgIC0oMSAtIGVhc2VPdXQpICogMi4xXG4gICAgICApO1xuXG4gICAgICBpZiAodSA+PSAxKSB7XG4gICAgICAgIHRoaXMuZGljZUFuaW0uYWN0aXZlID0gZmFsc2U7XG4gICAgICAgIGNvbnN0IGNiID0gdGhpcy5kaWNlQW5pbS5vbkNvbXBsZXRlO1xuICAgICAgICB0aGlzLmRpY2VBbmltLm9uQ29tcGxldGUgPSBudWxsO1xuICAgICAgICBjYj8uKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGJ1cnN0IHBhcnRpY2xlc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMucGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZUdyb3VwLnJlbW92ZShwLm1lc2gpO1xuICAgICAgICAocC5tZXNoLm1hdGVyaWFsIGFzIFRIUkVFLk1hdGVyaWFsKS5kaXNwb3NlKCk7XG4gICAgICAgIHRoaXMucGFydGljbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwLnZlbC55IC09IDcuOCAqIGR0O1xuICAgICAgcC5tZXNoLnBvc2l0aW9uLmFkZFNjYWxlZFZlY3RvcihwLnZlbCwgZHQpO1xuICAgICAgcC5tZXNoLnJvdGF0aW9uLnggKz0gNSAqIGR0O1xuICAgICAgcC5tZXNoLnJvdGF0aW9uLnkgKz0gNCAqIGR0O1xuICAgICAgKHAubWVzaC5tYXRlcmlhbCBhcyBUSFJFRS5NZXNoQmFzaWNNYXRlcmlhbCkub3BhY2l0eSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgfVxuICB9XG5cbiAgLyoqIERpY2UgaG9wIGdlbnRseSB3aGlsZSBhIGh1bWFuIHBsYXllciBjYW4gcm9sbCAoMkQgdHJheSBnbG93IC8gZGljZSBudWRnZSkuICovXG4gIHB1YmxpYyBzZXRSb2xsTnVkZ2Uob246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm51ZGdlT24gPSBvbjtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltYWdlKHNyYzogc3RyaW5nKTogUHJvbWlzZTxIVE1MSW1hZ2VFbGVtZW50PiB7XG4gICAgbGV0IHByID0gdGhpcy5pbWdDYWNoZS5nZXQoc3JjKTtcbiAgICBpZiAoIXByKSB7XG4gICAgICBwciA9IG5ldyBQcm9taXNlKChyZXMsIHJlaikgPT4ge1xuICAgICAgICBjb25zdCBpbSA9IG5ldyBJbWFnZSgpO1xuICAgICAgICBpbS5vbmxvYWQgPSAoKSA9PiByZXMoaW0pO1xuICAgICAgICBpbS5vbmVycm9yID0gKCkgPT4gcmVqKG5ldyBFcnJvcignaW1hZ2UgJyArIHNyYykpO1xuICAgICAgICBpbS5zcmMgPSBzcmM7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuaW1nQ2FjaGUuc2V0KHNyYywgcHIpO1xuICAgIH1cbiAgICByZXR1cm4gcHI7XG4gIH1cblxuICAvKipcbiAgICogQm9hcmQgbG9vaywgYXMgaW4gdGhlIDJEIGdhbWU6IHRoZSBjaG9zZW4gYm9hcmQgcGljdHVyZSB3aXRoIGEgbmFtZSByaWJib24gaW4gZWFjaFxuICAgKiBwbGF5ZXIncyBjb2xvdXIgYXQgdGhlIGVuZCBvZiB0aGVpciBhcm0sIGZhY2luZyB0aGVtIChzZWF0IDAgYm90dG9tLCB0aGVuIGNsb2Nrd2lzZSkuXG4gICAqL1xuICBwdWJsaWMgc2V0Qm9hcmRMb29rKGJvYXJkU3JjOiBzdHJpbmcsIHJpYmJvbnM6IEFycmF5PHsgc2VhdDogbnVtYmVyOyBoZXg6IHN0cmluZzsgY29pblNyYzogc3RyaW5nOyB0ZXh0OiBzdHJpbmcgfT4pOiB2b2lkIHtcbiAgICBjb25zdCBrZXkgPSBib2FyZFNyYyArICd8JyArIHJpYmJvbnMubWFwKChyKSA9PiBgJHtyLnNlYXR9JHtyLmhleH0ke3IudGV4dH1gKS5qb2luKCcsJyk7XG4gICAgaWYgKGtleSA9PT0gdGhpcy5ib2FyZExvb2tLZXkpIHJldHVybjtcbiAgICB0aGlzLmJvYXJkTG9va0tleSA9IGtleTtcbiAgICBQcm9taXNlLmFsbChbdGhpcy5sb2FkSW1hZ2UoYm9hcmRTcmMpLCAuLi5yaWJib25zLm1hcCgocikgPT4gdGhpcy5sb2FkSW1hZ2Uoci5jb2luU3JjKS5jYXRjaCgoKSA9PiBudWxsKSldKVxuICAgICAgLnRoZW4oKFtib2FyZCwgLi4uY29pbnNdKSA9PiB7XG4gICAgICAgIGlmIChrZXkgIT09IHRoaXMuYm9hcmRMb29rS2V5IHx8ICF0aGlzLmJvYXJkTWF0KSByZXR1cm47XG4gICAgICAgIGNvbnN0IEJXID0gMTI1NDtcbiAgICAgICAgY29uc3QgUyA9IDIwNDg7XG4gICAgICAgIGNvbnN0IGN2ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnY2FudmFzJyk7XG4gICAgICAgIGN2LndpZHRoID0gY3YuaGVpZ2h0ID0gUztcbiAgICAgICAgY29uc3QgeCA9IGN2LmdldENvbnRleHQoJzJkJyk7XG4gICAgICAgIGlmICgheCkgcmV0dXJuO1xuICAgICAgICB4LmRyYXdJbWFnZShib2FyZCBhcyBIVE1MSW1hZ2VFbGVtZW50LCAwLCAwLCBTLCBTKTtcbiAgICAgICAgeC5zY2FsZShTIC8gQlcsIFMgLyBCVyk7XG4gICAgICAgIGNvbnN0IFJJQjogUmVjb3JkPG51bWJlciwgW251bWJlciwgbnVtYmVyLCBudW1iZXJdPiA9IHtcbiAgICAgICAgICAwOiBbNjI3LCAxMjI3LCAwXSxcbiAgICAgICAgICAxOiBbMjYsIDYyNywgLU1hdGguUEkgLyAyXSxcbiAgICAgICAgICAyOiBbNjI3LCAyNiwgTWF0aC5QSV0sXG4gICAgICAgICAgMzogWzEyMjgsIDYyNywgTWF0aC5QSSAvIDJdLFxuICAgICAgICB9O1xuICAgICAgICB4LnRleHRBbGlnbiA9ICdsZWZ0JztcbiAgICAgICAgcmliYm9ucy5mb3JFYWNoKChyLCBpKSA9PiB7XG4gICAgICAgICAgY29uc3QgW2N4LCBjeSwgYW5nXSA9IFJJQltyLnNlYXRdO1xuICAgICAgICAgIGxldCBmcyA9IDI4O1xuICAgICAgICAgIGNvbnN0IGZvbnQgPSAoKSA9PiBgYm9sZCAke2ZzfXB4IFwiU2Vnb2UgVUlcIixSb2JvdG8sc2Fucy1zZXJpZmA7XG4gICAgICAgICAgeC5mb250ID0gZm9udCgpO1xuICAgICAgICAgIHdoaWxlICh4Lm1lYXN1cmVUZXh0KHIudGV4dCkud2lkdGggPiA0NDAgJiYgZnMgPiAxNikge1xuICAgICAgICAgICAgZnMtLTtcbiAgICAgICAgICAgIHguZm9udCA9IGZvbnQoKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgdyA9IHgubWVhc3VyZVRleHQoci50ZXh0KS53aWR0aCArIDg0O1xuICAgICAgICAgIGNvbnN0IGggPSA0NjtcbiAgICAgICAgICB4LnNhdmUoKTtcbiAgICAgICAgICB4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgICAgIHgucm90YXRlKGFuZyk7XG4gICAgICAgICAgeC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBpZiAoeC5yb3VuZFJlY3QpIHgucm91bmRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAyMSk7XG4gICAgICAgICAgZWxzZSB4LnJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgpO1xuICAgICAgICAgIHguZmlsbFN0eWxlID0gci5oZXg7XG4gICAgICAgICAgeC5maWxsKCk7XG4gICAgICAgICAgeC5saW5lV2lkdGggPSAzO1xuICAgICAgICAgIHguc3Ryb2tlU3R5bGUgPSAnI2ZmZTE5Nic7XG4gICAgICAgICAgeC5zdHJva2UoKTtcbiAgICAgICAgICBjb25zdCBjaSA9IGNvaW5zW2ldIGFzIEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsO1xuICAgICAgICAgIGlmIChjaSAmJiBjaS5uYXR1cmFsV2lkdGgpIHtcbiAgICAgICAgICAgIGNvbnN0IGNoID0gMzg7XG4gICAgICAgICAgICBjb25zdCBjdyA9IChjaS5uYXR1cmFsV2lkdGggKiBjaCkgLyBjaS5uYXR1cmFsSGVpZ2h0O1xuICAgICAgICAgICAgeC5kcmF3SW1hZ2UoY2ksIC13IC8gMiArIDEyLCAtY2ggLyAyLCBjdywgY2gpO1xuICAgICAgICAgIH1cbiAgICAgICAgICB4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgICAgIHgubGluZUpvaW4gPSAncm91bmQnO1xuICAgICAgICAgIHgubGluZVdpZHRoID0gNDtcbiAgICAgICAgICB4LnN0cm9rZVN0eWxlID0gJyMyYTEwMDAnO1xuICAgICAgICAgIHguc3Ryb2tlVGV4dChyLnRleHQsIC13IC8gMiArIDU2LCAxKTtcbiAgICAgICAgICB4LmZpbGxTdHlsZSA9ICcjZmZmJztcbiAgICAgICAgICB4LmZpbGxUZXh0KHIudGV4dCwgLXcgLyAyICsgNTYsIDEpO1xuICAgICAgICAgIHgucmVzdG9yZSgpO1xuICAgICAgICB9KTtcbiAgICAgICAgLy8gQnVpbGQgdGhlIHNtYWxsZXIgY29waWVzIChtaXBtYXBzKSBvdXJzZWx2ZXMuIFNvbWUgZ3JhcGhpY3MgZHJpdmVycyBmaWxsIEdQVS1tYWRlXG4gICAgICAgIC8vIG1pcG1hcHMgb2YgYSBjYW52YXMgdGV4dHVyZSB3aXRoIGJsYWNrLCB3aGljaCBibGFja2VkIG91dCB0aGUgZmFyIHBhcnQgb2YgdGhlIGJvYXJkLlxuICAgICAgICBjb25zdCBsZXZlbHM6IEhUTUxDYW52YXNFbGVtZW50W10gPSBbY3ZdO1xuICAgICAgICBmb3IgKGxldCBzaXplID0gUyAvIDI7IHNpemUgPj0gMTsgc2l6ZSAvPSAyKSB7XG4gICAgICAgICAgY29uc3QgcHJldiA9IGxldmVsc1tsZXZlbHMubGVuZ3RoIC0gMV07XG4gICAgICAgICAgY29uc3QgYyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2NhbnZhcycpO1xuICAgICAgICAgIGMud2lkdGggPSBjLmhlaWdodCA9IHNpemU7XG4gICAgICAgICAgY29uc3QgY3gyID0gYy5nZXRDb250ZXh0KCcyZCcpO1xuICAgICAgICAgIGlmIChjeDIpIHtcbiAgICAgICAgICAgIGN4Mi5pbWFnZVNtb290aGluZ0VuYWJsZWQgPSB0cnVlO1xuICAgICAgICAgICAgY3gyLmltYWdlU21vb3RoaW5nUXVhbGl0eSA9ICdoaWdoJztcbiAgICAgICAgICAgIGN4Mi5kcmF3SW1hZ2UocHJldiwgMCwgMCwgc2l6ZSwgc2l6ZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIGxldmVscy5wdXNoKGMpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHRleCA9IG5ldyBUSFJFRS5DYW52YXNUZXh0dXJlKGN2KTtcbiAgICAgICAgdGV4Lm1pcG1hcHMgPSBsZXZlbHMgYXMgdW5rbm93biBhcyBUSFJFRS5UZXh0dXJlWydtaXBtYXBzJ107XG4gICAgICAgIHRleC5nZW5lcmF0ZU1pcG1hcHMgPSBmYWxzZTtcbiAgICAgICAgdGV4Lm1pbkZpbHRlciA9IFRIUkVFLkxpbmVhck1pcG1hcExpbmVhckZpbHRlcjtcbiAgICAgICAgdGV4Lm1hZ0ZpbHRlciA9IFRIUkVFLkxpbmVhckZpbHRlcjtcbiAgICAgICAgdGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICAgICAgdGV4LmFuaXNvdHJvcHkgPSA4O1xuICAgICAgICBjb25zdCBvbGQgPSB0aGlzLmJvYXJkVGV4O1xuICAgICAgICB0aGlzLmJvYXJkTWF0Lm1hcCA9IHRleDtcbiAgICAgICAgdGhpcy5ib2FyZE1hdC5uZWVkc1VwZGF0ZSA9IHRydWU7XG4gICAgICAgIHRoaXMuYm9hcmRUZXggPSB0ZXg7XG4gICAgICAgIGlmIChvbGQgJiYgb2xkICE9PSB0ZXgpIG9sZC5kaXNwb3NlKCk7XG4gICAgICB9KVxuICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgLy8ga2VlcCB0aGUgYm9hcmQgYXMgaXQgaXMgaWYgYSBwaWN0dXJlIGNvdWxkIG5vdCBiZSBsb2FkZWRcbiAgICAgICAgaWYgKGtleSA9PT0gdGhpcy5ib2FyZExvb2tLZXkpIHRoaXMuYm9hcmRMb29rS2V5ID0gJyc7XG4gICAgICB9KTtcbiAgfVxuXG4gIC8qKiBUaGUgZGljZSB0cmF5IHNob3dzIHRoZSBjdXJyZW50IHBsYXllcidzIHZlbHZldCBtYXQsIGZhZGluZyBvbiB0dXJuIGNoYW5nZSAoYXMgaW4gMkQpLiAqL1xuICBwdWJsaWMgc2V0VHJheU1hdChjb2xvcjogc3RyaW5nLCBzcmM6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmIChjb2xvciA9PT0gdGhpcy5tYXROb3cgfHwgdGhpcy5tYXRMYXllcnMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIHRoaXMubWF0Tm93ID0gY29sb3I7XG4gICAgbGV0IHRleCA9IHRoaXMudGV4Q2FjaGUuZ2V0KHNyYyk7XG4gICAgaWYgKCF0ZXgpIHtcbiAgICAgIHRleCA9IG5ldyBUSFJFRS5UZXh0dXJlTG9hZGVyKCkubG9hZChzcmMpO1xuICAgICAgdGV4LmNvbG9yU3BhY2UgPSBUSFJFRS5TUkdCQ29sb3JTcGFjZTtcbiAgICAgIHRleC5jZW50ZXIuc2V0KDAuNSwgMC41KTtcbiAgICAgIHRleC5yb3RhdGlvbiA9IE1hdGguUEkgLyAyOyAvLyB0aGUgbWF0IHBpY3R1cmUgaXMgbGFuZHNjYXBlOyB0aGUgdHJheSBpcyBkZWVwZXIgdGhhbiB3aWRlXG4gICAgICB0ZXguYW5pc290cm9weSA9IDQ7XG4gICAgICB0aGlzLnRleENhY2hlLnNldChzcmMsIHRleCk7XG4gICAgfVxuICAgIC8vIHRoZSBsYXllciB0aGF0IGlzIGxlc3MgdmlzaWJsZSBiZWNvbWVzIHRoZSBuZXcgb25lLCBvbiB0b3BcbiAgICBjb25zdCBbYSwgYl0gPSB0aGlzLm1hdExheWVyc1swXS5tYXQub3BhY2l0eSA8PSB0aGlzLm1hdExheWVyc1sxXS5tYXQub3BhY2l0eSA/IFt0aGlzLm1hdExheWVyc1swXSwgdGhpcy5tYXRMYXllcnNbMV1dIDogW3RoaXMubWF0TGF5ZXJzWzFdLCB0aGlzLm1hdExheWVyc1swXV07XG4gICAgYS5tYXQubWFwID0gdGV4O1xuICAgIGEubWF0Lm5lZWRzVXBkYXRlID0gdHJ1ZTtcbiAgICBhLm1lc2gucmVuZGVyT3JkZXIgPSAyO1xuICAgIGIubWVzaC5yZW5kZXJPcmRlciA9IDE7XG4gICAgYS50YXJnZXQgPSAxO1xuICAgIGIudGFyZ2V0ID0gMDtcbiAgICBhLm1lc2gudmlzaWJsZSA9IHRydWU7XG4gIH1cblxuICAvKiogWm9vbSBidXR0b246IGNsb3NlIHZpZXcgb2YgdGhlIGN1cnJlbnQgcGxheWVyJ3MgY29ybmVyIG9mIHRoZSBib2FyZCwgb3IgYmFjayB0byB0aGUgbm9ybWFsIHZpZXcuICovXG4gIHB1YmxpYyB0b2dnbGVab29tKHNpZGU6IDAgfCAxIHwgMiB8IDMpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy56b29tZWQpIHtcbiAgICAgIHRoaXMuem9vbWVkID0gZmFsc2U7XG4gICAgICB0aGlzLnJlc2V0Q2FtZXJhKGZhbHNlKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgdGhpcy56b29tZWQgPSB0cnVlO1xuICAgIGNvbnN0IGhvbWUgPSBnZXRTdGVwV29ybGRQb3Moc2lkZSwgMiwgMCk7XG4gICAgY29uc3Qgb3V0ID0gbmV3IFRIUkVFLlZlY3RvcjMoaG9tZS54LCAwLCBob21lLnopLm5vcm1hbGl6ZSgpO1xuICAgIGNvbnN0IHR4ID0gaG9tZS54O1xuICAgIGNvbnN0IHR6ID0gaG9tZS56O1xuICAgIHRoaXMuY29udHJvbHMudGFyZ2V0LnNldCh0eCwgMC4zNSwgdHopO1xuICAgIC8vIHNlZW4gZnJvbSB0aGF0IHBsYXllcidzIG93biBzaWRlIG9mIHRoZSB0YWJsZVxuICAgIHRoaXMuY2FtZXJhLnBvc2l0aW9uLnNldCh0eCArIG91dC54ICogNS41LCA5LjIsIHR6ICsgb3V0LnogKiA1LjUpO1xuICAgIHRoaXMuY29udHJvbHMudXBkYXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgaXNab29tZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuem9vbWVkO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih0aGlzLnNjZW5lLCB0aGlzLmNhbWVyYSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmNvbnRyb2xzLmRpc3Bvc2UoKTtcbiAgICB0aGlzLnJlbmRlcmVyLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgIi8qXG4gKiBUaGUgM0QgZ2VtIGNvaW5zOiBhIHR1cm5lZCAobGF0aGUpIHNoYXBlIHRha2VuIGZyb20gdGhlIGNvaW4gcGljdHVyZXMsIHdpdGhcbiAqIHRoZSBwbGF5ZXIncyBnZW0gdGV4dHVyZSBvbiB0aGUgaGVhZCBhbmQgYm9keSwgdGhlIGJlYWRlZCBnb2xkIHN0cmlwIG9uIHRoZVxuICogcmluZyB1bmRlciB0aGUgaGVhZCBhbmQgdGhlIGxvdHVzIGdvbGQgc3RyaXAgb24gdGhlIGJhc2UuXG4gKiBTYW1lIGZvb3RwcmludCBhcyB0aGUgb2xkIHBhd24gbW9kZWw6IHJhZGl1cyAwLjQsIGhlaWdodCBhYm91dCAxLjE0LlxuICovXG5pbXBvcnQgKiBhcyBUSFJFRSBmcm9tICd0aHJlZSc7XG5pbXBvcnQgeyBHZW1Db2xvcklkIH0gZnJvbSAnLi90eXBlcyc7XG5cbi8qKiBPdXRsaW5lIG9mIHRoZSBjb2luOiByYWRpdXMsIGhlaWdodCwgYW5kIHRoZSByb3cgb2YgdGhlIGNvaW4gcGljdHVyZSBpdCBjYW1lIGZyb20gKHJvd3MgcnVuIHRvcCB0byBib3R0b20pLiAqL1xuY29uc3QgUFJPRklMRTogbnVtYmVyW10gPSBbMC4wLDEuMTQyMSwxLDAuMDcxMywxLjEzMTYsMywwLjEwMzIsMS4xMjExLDUsMC4xMjQ3LDEuMTEwNSw3LDAuMTQxOCwxLjEsOSwwLjE1NjEsMS4wODk1LDExLDAuMTY4NCwxLjA3ODksMTMsMC4xNzg5LDEuMDY4NCwxNSwwLjE4OTIsMS4wNTc5LDE3LDAuMTk3NiwxLjA0NzQsMTksMC4yMDUsMS4wMzY4LDIxLDAuMjEyMSwxLjAyNjMsMjMsMC4yMTc2LDEuMDE1OCwyNSwwLjIyMjQsMS4wMDUzLDI3LDAuMjI2OCwwLjk5NDcsMjksMC4yMzA4LDAuOTg0MiwzMSwwLjIzMzksMC45NzM3LDMzLDAuMjM2OCwwLjk2MzIsMzUsMC4yMzg0LDAuOTUyNiwzNywwLjIzOTUsMC45NDIxLDM5LDAuMjM5NSwwLjkzMTYsNDEsMC4yMzk3LDAuOTIxMSw0MywwLjIzOTcsMC45MTA1LDQ1LDAuMjM5MiwwLjksNDcsMC4yMzcxLDAuODg5NSw0OSwwLjIzNDUsMC44Nzg5LDUxLDAuMjMxMywwLjg2ODQsNTMsMC4yMjY4LDAuODU3OSw1NSwwLjIyMTYsMC44NDc0LDU3LDAuMjE1NSwwLjgzNjgsNTksMC4yMDg5LDAuODI2Myw2MSwwLjIwMTEsMC44MTU4LDYzLDAuMTkyNCwwLjgwNTMsNjUsMC4xODQ3LDAuNzk0Nyw2NywwLjE4MTMsMC43ODQyLDY5LDAuMTg0NSwwLjc3MzcsNzEsMC4xODk3LDAuNzYzMiw3MywwLjE5NDIsMC43NTI2LDc1LDAuMTk2OCwwLjc0MjEsNzcsMC4xOTY4LDAuNzMxNiw3OSwwLjE5MjYsMC43MjExLDgxLDAuMTg0NSwwLjcxMDUsODMsMC4xNzgyLDAuNyw4NSwwLjE3NjYsMC42ODk1LDg3LDAuMTc5MiwwLjY3ODksODksMC4xODM3LDAuNjY4NCw5MSwwLjE4ODksMC42NTc5LDkzLDAuMTk0MiwwLjY0NzQsOTUsMC4yLDAuNjM2OCw5NywwLjIwNTgsMC42MjYzLDk5LDAuMjEyMSwwLjYxNTgsMTAxLDAuMjE4MiwwLjYwNTMsMTAzLDAuMjIzOSwwLjU5NDcsMTA1LDAuMjMsMC41ODQyLDEwNywwLjIzNjYsMC41NzM3LDEwOSwwLjI0MzIsMC41NjMyLDExMSwwLjI0OTUsMC41NTI2LDExMywwLjI1NTgsMC41NDIxLDExNSwwLjI2MjQsMC41MzE2LDExNywwLjI2ODQsMC41MjExLDExOSwwLjI3NDUsMC41MTA1LDEyMSwwLjI4MDUsMC41LDEyMywwLjI4NjYsMC40ODk1LDEyNSwwLjI5MjEsMC40Nzg5LDEyNywwLjI5NzQsMC40Njg0LDEyOSwwLjMwMjYsMC40NTc5LDEzMSwwLjMwODIsMC40NDc0LDEzMywwLjMxMzQsMC40MzY4LDEzNSwwLjMxODIsMC40MjYzLDEzNywwLjMyMzIsMC40MTU4LDEzOSwwLjMyNzEsMC40MDUzLDE0MSwwLjMzMDUsMC4zOTQ3LDE0MywwLjMzNDUsMC4zODQyLDE0NSwwLjMzNjgsMC4zNzM3LDE0NywwLjMzOTcsMC4zNjMyLDE0OSwwLjM0MTgsMC4zNTI2LDE1MSwwLjM0MzksMC4zNDIxLDE1MywwLjM0NTUsMC4zMzE2LDE1NSwwLjM0NzYsMC4zMjExLDE1NywwLjM0ODQsMC4zMTA1LDE1OSwwLjM0ODcsMC4zLDE2MSwwLjM0ODksMC4yODk1LDE2MywwLjM1MDUsMC4yNzg5LDE2NSwwLjM1NDcsMC4yNjg0LDE2NywwLjM2MTMsMC4yNTc5LDE2OSwwLjM2ODIsMC4yNDc0LDE3MSwwLjM3MzcsMC4yMzY4LDE3MywwLjM3ODQsMC4yMjYzLDE3NSwwLjM4MTEsMC4yMTU4LDE3NywwLjM4MzcsMC4yMDUzLDE3OSwwLjM4NjEsMC4xOTQ3LDE4MSwwLjM4NzEsMC4xODQyLDE4MywwLjM4NTgsMC4xNzM3LDE4NSwwLjM4NjEsMC4xNjMyLDE4NywwLjM4NzEsMC4xNTI2LDE4OSwwLjM4ODIsMC4xNDIxLDE5MSwwLjM4ODcsMC4xMzE2LDE5MywwLjM4OTcsMC4xMjExLDE5NSwwLjM5MjEsMC4xMTA1LDE5NywwLjM5NDIsMC4xLDE5OSwwLjM5NjYsMC4wODk1LDIwMSwwLjM5ODcsMC4wNzg5LDIwMywwLjQwMDgsMC4wNjg0LDIwNSwwLjQwMTEsMC4wNTc5LDIwNywwLjM5OTcsMC4wNDc0LDIwOSwwLjM5NzEsMC4wMzY4LDIxMSwwLjM5MzcsMC4wMjYzLDIxMywwLjM4ODQsMC4wMTU4LDIxNSwwLjM4MTMsMC4wMDUzLDIxNywwLjAsMC4wLDIxOC41XTtcblxuY29uc3QgUk9XX0NPTExBUiA9IDY5LCBST1dfQk9EWSA9IDkzLCBST1dfQkFTRSA9IDE3MSwgUk9XX0VORCA9IDIxODtcbmNvbnN0IFNFR01FTlRTID0gNjQ7XG5cbnR5cGUgQmFuZCA9ICdoZWFkJyB8ICdjb2xsYXInIHwgJ2JvZHknIHwgJ2Jhc2UnO1xuXG5mdW5jdGlvbiB1dkZvcihiYW5kOiBCYW5kLCB1OiBudW1iZXIsIHJvdzogbnVtYmVyKTogW251bWJlciwgbnVtYmVyXSB7XG4gIGlmIChiYW5kID09PSAnY29sbGFyJykgcmV0dXJuIFt1LCAxIC0gTWF0aC5taW4oTWF0aC5tYXgoKHJvdyAtIFJPV19DT0xMQVIpIC8gKFJPV19CT0RZIC0gUk9XX0NPTExBUiksIDApLCAxKV07XG4gIGlmIChiYW5kID09PSAnYmFzZScpIHJldHVybiBbdSAqIDcsIDEgLSBNYXRoLm1pbihNYXRoLm1heCgocm93IC0gUk9XX0JBU0UpIC8gKFJPV19FTkQgLSBST1dfQkFTRSksIDApLCAxKV07XG4gIHJldHVybiBbdSAqIDIsIDEgLSByb3cgLyAxNTRdO1xufVxuXG5mdW5jdGlvbiBiYW5kR2VvbWV0cnkoYmFuZDogQmFuZCwgZnJvbTogbnVtYmVyLCB0bzogbnVtYmVyKTogVEhSRUUuQnVmZmVyR2VvbWV0cnkge1xuICBjb25zdCBuID0gUFJPRklMRS5sZW5ndGggLyAzO1xuICBjb25zdCBSID0gKGk6IG51bWJlcikgPT4gUFJPRklMRVtpICogM10sIFkgPSAoaTogbnVtYmVyKSA9PiBQUk9GSUxFW2kgKiAzICsgMV0sIFcgPSAoaTogbnVtYmVyKSA9PiBQUk9GSUxFW2kgKiAzICsgMl07XG4gIGNvbnN0IGlkeDogbnVtYmVyW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIGlmIChXKGkpID49IGZyb20gJiYgVyhpKSA8PSB0bykgaWR4LnB1c2goaSk7XG4gIGNvbnN0IHBvczogbnVtYmVyW10gPSBbXSwgbm9yOiBudW1iZXJbXSA9IFtdLCB1djogbnVtYmVyW10gPSBbXSwgdHJpOiBudW1iZXJbXSA9IFtdO1xuICBmb3IgKGNvbnN0IGkgb2YgaWR4KSB7XG4gICAgY29uc3QgYSA9IE1hdGgubWF4KGkgLSAxLCAwKSwgYiA9IE1hdGgubWluKGkgKyAxLCBuIC0gMSk7XG4gICAgbGV0IG5yID0gLShZKGIpIC0gWShhKSksIG55ID0gUihiKSAtIFIoYSk7XG4gICAgY29uc3QgbCA9IE1hdGguaHlwb3QobnIsIG55KSB8fCAxOyBuciAvPSBsOyBueSAvPSBsO1xuICAgIGZvciAobGV0IGogPSAwOyBqIDw9IFNFR01FTlRTOyBqKyspIHtcbiAgICAgIGNvbnN0IHUgPSBqIC8gU0VHTUVOVFMsIHBoID0gdSAqIE1hdGguUEkgKiAyLCBjID0gTWF0aC5jb3MocGgpLCBzID0gTWF0aC5zaW4ocGgpO1xuICAgICAgcG9zLnB1c2goUihpKSAqIHMsIFkoaSksIFIoaSkgKiBjKTtcbiAgICAgIG5vci5wdXNoKG5yICogcywgbnksIG5yICogYyk7XG4gICAgICBjb25zdCB0ID0gdXZGb3IoYmFuZCwgdSwgVyhpKSk7IHV2LnB1c2godFswXSwgdFsxXSk7XG4gICAgfVxuICB9XG4gIGNvbnN0IHcgPSBTRUdNRU5UUyArIDE7XG4gIGZvciAobGV0IGsgPSAwOyBrIDwgaWR4Lmxlbmd0aCAtIDE7IGsrKykgZm9yIChsZXQgaiA9IDA7IGogPCBTRUdNRU5UUzsgaisrKSB7XG4gICAgY29uc3QgcCA9IGsgKiB3ICsgaiwgcSA9IHAgKyB3O1xuICAgIHRyaS5wdXNoKHAsIHEsIHAgKyAxLCBwICsgMSwgcSwgcSArIDEpO1xuICB9XG4gIGNvbnN0IGcgPSBuZXcgVEhSRUUuQnVmZmVyR2VvbWV0cnkoKTtcbiAgZy5zZXRBdHRyaWJ1dGUoJ3Bvc2l0aW9uJywgbmV3IFRIUkVFLkZsb2F0MzJCdWZmZXJBdHRyaWJ1dGUocG9zLCAzKSk7XG4gIGcuc2V0QXR0cmlidXRlKCdub3JtYWwnLCBuZXcgVEhSRUUuRmxvYXQzMkJ1ZmZlckF0dHJpYnV0ZShub3IsIDMpKTtcbiAgZy5zZXRBdHRyaWJ1dGUoJ3V2JywgbmV3IFRIUkVFLkZsb2F0MzJCdWZmZXJBdHRyaWJ1dGUodXYsIDIpKTtcbiAgZy5zZXRJbmRleCh0cmkpO1xuICBnLmNvbXB1dGVCb3VuZGluZ1NwaGVyZSgpO1xuICByZXR1cm4gZztcbn1cblxubGV0IEdFT01TOiBSZWNvcmQ8QmFuZCwgVEhSRUUuQnVmZmVyR2VvbWV0cnk+IHwgbnVsbCA9IG51bGw7XG5mdW5jdGlvbiBnZW9tcygpOiBSZWNvcmQ8QmFuZCwgVEhSRUUuQnVmZmVyR2VvbWV0cnk+IHtcbiAgaWYgKCFHRU9NUykgR0VPTVMgPSB7XG4gICAgaGVhZDogYmFuZEdlb21ldHJ5KCdoZWFkJywgMCwgUk9XX0NPTExBUiksXG4gICAgY29sbGFyOiBiYW5kR2VvbWV0cnkoJ2NvbGxhcicsIFJPV19DT0xMQVIsIFJPV19CT0RZKSxcbiAgICBib2R5OiBiYW5kR2VvbWV0cnkoJ2JvZHknLCBST1dfQk9EWSwgUk9XX0JBU0UpLFxuICAgIGJhc2U6IGJhbmRHZW9tZXRyeSgnYmFzZScsIFJPV19CQVNFLCBST1dfRU5EICsgMSksXG4gIH07XG4gIHJldHVybiBHRU9NUztcbn1cblxuY29uc3QgbG9hZGVyID0gbmV3IFRIUkVFLlRleHR1cmVMb2FkZXIoKTtcbmNvbnN0IHRleENhY2hlID0gbmV3IE1hcDxzdHJpbmcsIFRIUkVFLlRleHR1cmU+KCk7XG5mdW5jdGlvbiB0ZXgodXJsOiBzdHJpbmcpOiBUSFJFRS5UZXh0dXJlIHtcbiAgbGV0IHQgPSB0ZXhDYWNoZS5nZXQodXJsKTtcbiAgaWYgKCF0KSB7XG4gICAgdCA9IGxvYWRlci5sb2FkKHVybCk7XG4gICAgdC5jb2xvclNwYWNlID0gVEhSRUUuU1JHQkNvbG9yU3BhY2U7XG4gICAgdC53cmFwUyA9IHQud3JhcFQgPSBUSFJFRS5SZXBlYXRXcmFwcGluZztcbiAgICB0LmFuaXNvdHJvcHkgPSA0O1xuICAgIHRleENhY2hlLnNldCh1cmwsIHQpO1xuICB9XG4gIHJldHVybiB0O1xufVxuXG5sZXQgZ29sZEJlYWRzOiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCB8IG51bGwgPSBudWxsO1xubGV0IGdvbGRMb3R1czogVEhSRUUuTWVzaFN0YW5kYXJkTWF0ZXJpYWwgfCBudWxsID0gbnVsbDtcbmZ1bmN0aW9uIGdvbGRNYXQodXJsOiBzdHJpbmcpOiBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCB7XG4gIGNvbnN0IHQgPSB0ZXgodXJsKTtcbiAgcmV0dXJuIG5ldyBUSFJFRS5NZXNoU3RhbmRhcmRNYXRlcmlhbCh7XG4gICAgY29sb3I6IDB4ZmZmZmZmLCBtYXA6IHQsIGJ1bXBNYXA6IHQsIGJ1bXBTY2FsZTogMS4yLFxuICAgIGVtaXNzaXZlOiAweGZmZmZmZiwgZW1pc3NpdmVNYXA6IHQsIGVtaXNzaXZlSW50ZW5zaXR5OiAwLjE0LFxuICAgIG1ldGFsbmVzczogMC45LCByb3VnaG5lc3M6IDAuMzIsXG4gIH0pO1xufVxuXG5jb25zdCBnZW1NYXRzID0gbmV3IE1hcDxHZW1Db2xvcklkLCBUSFJFRS5NZXNoUGh5c2ljYWxNYXRlcmlhbD4oKTtcbi8qKiBPbmUgc2hhcmVkIGdlbSBtYXRlcmlhbCBwZXIgY29sb3VyICh0aGUgZ2VtIHRleHR1cmUgaXMgbG9hZGVkIG9uY2UsIHdoZW4gdGhhdCBjb2xvdXIgaXMgZmlyc3QgdXNlZCkuICovXG5leHBvcnQgZnVuY3Rpb24gZ2VtTWF0ZXJpYWwoZ2VtOiBHZW1Db2xvcklkKTogVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwge1xuICBsZXQgbSA9IGdlbU1hdHMuZ2V0KGdlbSk7XG4gIGlmICghbSkge1xuICAgIGNvbnN0IHQgPSB0ZXgoYGFzc2V0cy90ZXh0dXJlcy9nZW1zL2dlbV8ke2dlbX0ud2VicGApO1xuICAgIG0gPSBuZXcgVEhSRUUuTWVzaFBoeXNpY2FsTWF0ZXJpYWwoe1xuICAgICAgY29sb3I6IDB4ZmZmZmZmLCBtYXA6IHQsXG4gICAgICBlbWlzc2l2ZTogMHhmZmZmZmYsIGVtaXNzaXZlTWFwOiB0LCBlbWlzc2l2ZUludGVuc2l0eTogZ2VtID09PSAnYmxhY2snID8gMC4wOCA6IDAuMyxcbiAgICAgIHJvdWdobmVzczogMC4xLCBtZXRhbG5lc3M6IDAuMCxcbiAgICAgIGNsZWFyY29hdDogMS4wLCBjbGVhcmNvYXRSb3VnaG5lc3M6IDAuMDQsXG4gICAgfSk7XG4gICAgZ2VtTWF0cy5zZXQoZ2VtLCBtKTtcbiAgfVxuICByZXR1cm4gbTtcbn1cblxuLyoqIEJ1aWxkcyBvbmUgZ2VtIGNvaW4gKGFsbCBwYXJ0cyBzaGFyZSBnZW9tZXRyeSBhbmQgbWF0ZXJpYWxzIHdpdGggb3RoZXIgY29pbnMgb2YgdGhlIHNhbWUgY29sb3VyKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZEdlbUNvaW4oZ2VtOiBHZW1Db2xvcklkKTogVEhSRUUuR3JvdXAge1xuICBjb25zdCBnID0gZ2VvbXMoKTtcbiAgZ29sZEJlYWRzID0gZ29sZEJlYWRzIHx8IGdvbGRNYXQoJ2Fzc2V0cy90ZXh0dXJlcy9nZW1zL2dvbGRfYmVhZHMud2VicCcpO1xuICBnb2xkTG90dXMgPSBnb2xkTG90dXMgfHwgZ29sZE1hdCgnYXNzZXRzL3RleHR1cmVzL2dlbXMvZ29sZF9sb3R1cy53ZWJwJyk7XG4gIGNvbnN0IGdtID0gZ2VtTWF0ZXJpYWwoZ2VtKTtcbiAgY29uc3QgZ3JwID0gbmV3IFRIUkVFLkdyb3VwKCk7XG4gIGNvbnN0IGFkZCA9IChuYW1lOiBzdHJpbmcsIGdlbzogVEhSRUUuQnVmZmVyR2VvbWV0cnksIG1hdDogVEhSRUUuTWF0ZXJpYWwpID0+IHtcbiAgICBjb25zdCBtID0gbmV3IFRIUkVFLk1lc2goZ2VvLCBtYXQpOyBtLm5hbWUgPSBuYW1lOyBtLmNhc3RTaGFkb3cgPSB0cnVlOyBtLnJlY2VpdmVTaGFkb3cgPSB0cnVlOyBncnAuYWRkKG0pO1xuICB9O1xuICBhZGQoJ0dlbUhlYWQnLCBnLmhlYWQsIGdtKTtcbiAgYWRkKCdHb2xkQ29sbGFyJywgZy5jb2xsYXIsIGdvbGRCZWFkcyk7XG4gIGFkZCgnR2VtQm9keScsIGcuYm9keSwgZ20pO1xuICBhZGQoJ0dvbGRCYXNlJywgZy5iYXNlLCBnb2xkTG90dXMpO1xuICByZXR1cm4gZ3JwO1xufVxuIiwgImltcG9ydCB7IFNlYXRTaWRlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBCT0FSRF9TSVpFID0gMTIuNjsgLy8gV29ybGQgdW5pdHMgYWNyb3NzIHRoZSBpdm9yeSBib2FyZCBzdXJmYWNlXG5leHBvcnQgY29uc3QgQk9BUkRfU1VSRkFDRV9ZID0gMC41NjsgLy8gVG9wIHN1cmZhY2UgaGVpZ2h0IG9mIHRoZSBib2FyZFxuXG5leHBvcnQgY29uc3QgU1RFUF9WRUVEVSA9IC0xO1xuZXhwb3J0IGNvbnN0IFNURVBfT1dOX0NPTF9FTkQgPSA0O1xuZXhwb3J0IGNvbnN0IFNURVBfTUFMQUlfRk9PVCA9IDUxO1xuZXhwb3J0IGNvbnN0IFNURVBfTUFMQUlfU1RBUlQgPSA1MjtcbmV4cG9ydCBjb25zdCBTVEVQX01BTEFJX0VORCA9IDU2O1xuZXhwb3J0IGNvbnN0IFNURVBfRE9LS1UgPSA1NztcbmV4cG9ydCBjb25zdCBTVEVQX1BBWkhVVEhBTCA9IDU4O1xuLyoqIFNhbWUgYXMgdGhlIDJEIGdhbWU6IGEgY29pbiBmcm9tIHN0ZXAgMzkgb24gaXMgYSBQYXpoYSBrYWFpIChcdUQ4M0VcdURENkQpLiAqL1xuZXhwb3J0IGNvbnN0IFNURVBfUEFaSEFfS0FBSSA9IDM5O1xuXG4vKipcbiAqIFN0ZXBzIG9uIHRoZSAwLi41MSB0cmFjayB0aGF0IGNvcnJlc3BvbmQgdG8gdGhlIDggY3Jvc3NlZCAoWCkgc2FmZSBzcXVhcmVzLlxuICogSWRlbnRpY2FsIGZvciBldmVyeSBwbGF5ZXIgZHVlIHRvIDQtd2F5IHJvdGF0aW9uYWwgc3ltbWV0cnkhXG4gKi9cbmV4cG9ydCBjb25zdCBTQUZFX1NURVBTID0gbmV3IFNldDxudW1iZXI+KFs0LCAxMCwgMTYsIDIyLCAyOCwgMzQsIDQwLCA0Nl0pO1xuXG4vKipcbiAqIENhbGlicmF0ZWQgbm9ybWFsaXplZCBbMC4uMV0gZ3JpZCBjZWxsIGNlbnRlcnMgbWVhc3VyZWQgZGlyZWN0bHkgZnJvbVxuICogYXNzZXRzL3RleHR1cmVzL2JvYXJkX3RvcC5wbmcgc28gZXZlcnkgM0QgcGF3biBzaXRzIGRlYWQtY2VudGVyIGluIGl0cyByZWQgc3F1YXJlLlxuICovXG5jb25zdCBYX0VER0VTID0gW1xuICAwLjAzOTksIDAuMTExNiwgMC4xODE4LCAwLjI1MjAsIDAuMzIxNCxcbiAgMC4zODUyLCAwLjQ2MTUsIDAuNTM3OCwgMC42MTQwLFxuICAwLjY3NzgsIDAuNzQ3MiwgMC44MTc0LCAwLjg4ODQsIDAuOTU5Myxcbl07XG5cbmNvbnN0IFlfRURHRVMgPSBbXG4gIDAuMDM2NywgMC4xMTI0LCAwLjE4NTAsIDAuMjU2OCwgMC4zMjcwLFxuICAwLjM5MjMsIDAuNDY0MSwgMC41MzU5LCAwLjYwNzcsXG4gIDAuNjc0NiwgMC43NDQwLCAwLjgxNTgsIDAuODgzNiwgMC45NTUzLFxuXTtcblxuZnVuY3Rpb24gY2VsbENlbnRlck5vcm0oZWRnZXM6IG51bWJlcltdLCBpZHg6IG51bWJlcik6IG51bWJlciB7XG4gIGlmIChpZHggPj0gMCAmJiBpZHggPCAxMykge1xuICAgIHJldHVybiAoZWRnZXNbaWR4XSArIGVkZ2VzW2lkeCArIDFdKSAqIDAuNTtcbiAgfVxuICAvLyBFeHRyYXBvbGF0ZSBzbW9vdGhseSBmb3Igb3V0LW9mLWdyaWQgTWFsYWkvRG9ra3UgcG9zaXRpb25zXG4gIGNvbnN0IGF2ZyA9IDAuMDcwNTtcbiAgaWYgKGlkeCA8IDApIHJldHVybiBlZGdlc1swXSArIChpZHggKyAwLjUpICogYXZnO1xuICByZXR1cm4gZWRnZXNbMTNdICsgKGlkeCAtIDEyLjUpICogYXZnO1xufVxuXG4vKipcbiAqIENvbnZlcnQgZnJhY3Rpb25hbCBncmlkIGNvb3JkaW5hdGUgKGNvbCwgcm93KSB3aGVyZSBjb2wsIHJvdyBpbiBbMC4uMTJdXG4gKiBpbnRvIDNEIHdvcmxkICh4LCB6KSBvbiB0aGUgYm9hcmQgc3VyZmFjZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdyaWRUb1dvcmxkKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHsgeDogbnVtYmVyOyB6OiBudW1iZXIgfSB7XG4gIGNvbnN0IGNGbG9vciA9IE1hdGguZmxvb3IoY29sKTtcbiAgY29uc3QgY0ZyYWMgPSBjb2wgLSBjRmxvb3I7XG4gIGNvbnN0IHJGbG9vciA9IE1hdGguZmxvb3Iocm93KTtcbiAgY29uc3QgckZyYWMgPSByb3cgLSByRmxvb3I7XG5cbiAgY29uc3QgdTAgPSBjZWxsQ2VudGVyTm9ybShYX0VER0VTLCBjRmxvb3IpO1xuICBjb25zdCB1MSA9IGNlbGxDZW50ZXJOb3JtKFhfRURHRVMsIGNGbG9vciArIDEpO1xuICBjb25zdCB1ID0gdTAgKyAodTEgLSB1MCkgKiBjRnJhYztcblxuICBjb25zdCB2MCA9IGNlbGxDZW50ZXJOb3JtKFlfRURHRVMsIHJGbG9vcik7XG4gIGNvbnN0IHYxID0gY2VsbENlbnRlck5vcm0oWV9FREdFUywgckZsb29yICsgMSk7XG4gIGNvbnN0IHYgPSB2MCArICh2MSAtIHYwKSAqIHJGcmFjO1xuXG4gIHJldHVybiB7XG4gICAgeDogKHUgLSAwLjUpICogQk9BUkRfU0laRSxcbiAgICB6OiAodiAtIDAuNSkgKiBCT0FSRF9TSVpFLFxuICB9O1xufVxuXG4vKipcbiAqIFJvdGF0ZSBhIChjb2wsIHJvdykgY29vcmRpbmF0ZSBjbG9ja3dpc2UgYnkgc2lkZSAqIDkwIGRlZ3JlZXMgYXJvdW5kIGNlbnRlciAoNiwgNikuXG4gKiBzaWRlIDAgPSBTb3V0aCAoQm90dG9tKSwgMSA9IFdlc3QgKExlZnQpLCAyID0gTm9ydGggKFRvcCksIDMgPSBFYXN0IChSaWdodClcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJvdGF0ZUdyaWQoY29sOiBudW1iZXIsIHJvdzogbnVtYmVyLCBzaWRlOiBTZWF0U2lkZSk6IFtudW1iZXIsIG51bWJlcl0ge1xuICBjb25zdCBkeCA9IGNvbCAtIDY7XG4gIGNvbnN0IGR5ID0gcm93IC0gNjtcbiAgc3dpdGNoIChzaWRlKSB7XG4gICAgY2FzZSAwOiByZXR1cm4gWzYgKyBkeCwgNiArIGR5XTtcbiAgICBjYXNlIDE6IHJldHVybiBbNiAtIGR5LCA2ICsgZHhdO1xuICAgIGNhc2UgMjogcmV0dXJuIFs2IC0gZHgsIDYgLSBkeV07XG4gICAgY2FzZSAzOiByZXR1cm4gWzYgKyBkeSwgNiAtIGR4XTtcbiAgfVxufVxuXG4vKipcbiAqIEV4YWN0IDUyLXNxdWFyZSBtYWluIHRyYWNrIChzdGVwcyAwLi41MSkgZm9yIFNvdXRoIHBsYXllciAoc2lkZSAwKSxcbiAqIHRyYWNlZCBkaXJlY3RseSBmcm9tIHJlZmVyZW5jZSBpbWFnZSAwMi5wbmc6XG4gKiAtIE93biBjZW50ZXIgY29sdW1uIGdvaW5nIGRvd246ICg2LDgpIC0+ICg2LDEyKSBbc3RlcHMgMC4uNF1cbiAqIC0gQ2xvY2t3aXNlIGFyb3VuZCBvdXRlciBwZXJpbWV0ZXIgb2YgYWxsIDQgYXJtczogKDUsMTIpIC0+IC4uLiAtPiAoNywxMikgW3N0ZXBzIDUuLjUxXVxuICovXG5jb25zdCBTT1VUSF9NQUlOX1RSQUNLOiBBcnJheTxbbnVtYmVyLCBudW1iZXJdPiA9IFtcbiAgLy8gT3duIGNlbnRlciBjb2x1bW4gKHN0ZXBzIDAuLjQpXG4gIFs2LCA4XSwgWzYsIDldLCBbNiwgMTBdLCBbNiwgMTFdLCBbNiwgMTJdLFxuICAvLyBCb3R0b20gYXJtIGxlZnQgY29sIHVwICg1Li45KVxuICBbNSwgMTJdLCBbNSwgMTFdLCBbNSwgMTBdLCBbNSwgOV0sIFs1LCA4XSxcbiAgLy8gQm90dG9tLWxlZnQgY29ybmVyIFggKDEwKVxuICBbNCwgOF0sXG4gIC8vIExlZnQgYXJtIGJvdHRvbSByb3cgbGVmdCAoMTEuLjE1KVxuICBbNCwgN10sIFszLCA3XSwgWzIsIDddLCBbMSwgN10sIFswLCA3XSxcbiAgLy8gTGVmdCBhcm0gdGlwIFggKDE2KVxuICBbMCwgNl0sXG4gIC8vIExlZnQgYXJtIHRvcCByb3cgcmlnaHQgKDE3Li4yMSlcbiAgWzAsIDVdLCBbMSwgNV0sIFsyLCA1XSwgWzMsIDVdLCBbNCwgNV0sXG4gIC8vIFRvcC1sZWZ0IGNvcm5lciBYICgyMilcbiAgWzQsIDRdLFxuICAvLyBUb3AgYXJtIGxlZnQgY29sIHVwICgyMy4uMjcpXG4gIFs1LCA0XSwgWzUsIDNdLCBbNSwgMl0sIFs1LCAxXSwgWzUsIDBdLFxuICAvLyBUb3AgYXJtIHRpcCBYICgyOClcbiAgWzYsIDBdLFxuICAvLyBUb3AgYXJtIHJpZ2h0IGNvbCBkb3duICgyOS4uMzMpXG4gIFs3LCAwXSwgWzcsIDFdLCBbNywgMl0sIFs3LCAzXSwgWzcsIDRdLFxuICAvLyBUb3AtcmlnaHQgY29ybmVyIFggKDM0KVxuICBbOCwgNF0sXG4gIC8vIFJpZ2h0IGFybSB0b3Agcm93IHJpZ2h0ICgzNS4uMzkpXG4gIFs4LCA1XSwgWzksIDVdLCBbMTAsIDVdLCBbMTEsIDVdLCBbMTIsIDVdLFxuICAvLyBSaWdodCBhcm0gdGlwIFggKDQwKVxuICBbMTIsIDZdLFxuICAvLyBSaWdodCBhcm0gYm90dG9tIHJvdyBsZWZ0ICg0MS4uNDUpXG4gIFsxMiwgN10sIFsxMSwgN10sIFsxMCwgN10sIFs5LCA3XSwgWzgsIDddLFxuICAvLyBCb3R0b20tcmlnaHQgY29ybmVyIFggKDQ2KVxuICBbOCwgOF0sXG4gIC8vIEJvdHRvbSBhcm0gcmlnaHQgY29sIGRvd24gdG8gZm9vdCBvZiBNYWxhaSAoNDcuLjUxKVxuICBbNywgOF0sIFs3LCA5XSwgWzcsIDEwXSwgWzcsIDExXSwgWzcsIDEyXSxcbl07XG5cbi8qXG4gKiBNYWxhaSAoNTIuLjU2KSwgRG9ra3UgKDU3KSBhbmQgZmluaXNoZWQgY29pbnMgKDU4KTogdGhlIHNhbWUgcGxhY2VzIGFzIG9uIHRoZSAyRCBib2FyZC5cbiAqIFRoZSAyRCBib2FyZCBpcyAxMjU0IHB4IHdpdGggZ3JpZCBsaW5lcyBhdCBYMiAvIFkyICh0aGUgM0QgYm9hcmQgcGljdHVyZSB1c2VzIHRoZSBzYW1lIGdyaWQpLlxuICogUG9zaXRpb25zIGFyZSBnaXZlbiBmb3IgdGhlIGJvdHRvbSBwbGF5ZXIgKHNpZGUgMCkgaW4gMkQgZ3JpZC1saW5lIHVuaXRzICh1LCB2IGluIDAuLjEzKVxuICogYW5kIHR1cm5lZCBmb3IgdGhlIG90aGVyIHNpZGVzLCBleGFjdGx5IGxpa2UgdGhlIDJEIGdhbWUncyByb3QoKS5cbiAqL1xuY29uc3QgWDIgPSBbNTAsIDE0MCwgMjI4LCAzMTYsIDQwMywgNDgzLCA1NzcsIDY3MywgNzY5LCA4NDgsIDkzNSwgMTAyMywgMTExMiwgMTIwMF07XG5jb25zdCBZMiA9IFs1MCwgMTQ0LCAyMzQsIDMyNCwgNDEzLCA0OTQsIDU4MywgNjczLCA3NjQsIDg0NywgOTM1LCAxMDI0LCAxMTA5LCAxMTk4XTtcbmNvbnN0IEJXMiA9IDEyNTQ7XG5jb25zdCBTMiA9IDg4OyAvLyAyRCBzcXVhcmUgc2l6ZSBpbiBweFxuZnVuY3Rpb24gaW50ZXJwMihhcnI6IG51bWJlcltdLCB1OiBudW1iZXIpOiBudW1iZXIge1xuICBpZiAodSA8PSAwKSByZXR1cm4gYXJyWzBdICsgdSAqIChhcnJbMV0gLSBhcnJbMF0pO1xuICBpZiAodSA+PSAxMykgcmV0dXJuIGFyclsxM10gKyAodSAtIDEzKSAqIChhcnJbMTNdIC0gYXJyWzEyXSk7XG4gIGNvbnN0IGkgPSBNYXRoLmZsb29yKHUpO1xuICBjb25zdCBmID0gdSAtIGk7XG4gIHJldHVybiBhcnJbaV0gKyBmICogKGFycltpICsgMV0gLSBhcnJbaV0pO1xufVxuZnVuY3Rpb24gdW5pbnRlcnAyKGFycjogbnVtYmVyW10sIHA6IG51bWJlcik6IG51bWJlciB7XG4gIGlmIChwIDw9IGFyclswXSkgcmV0dXJuIChwIC0gYXJyWzBdKSAvIChhcnJbMV0gLSBhcnJbMF0pO1xuICBpZiAocCA+PSBhcnJbMTNdKSByZXR1cm4gMTMgKyAocCAtIGFyclsxM10pIC8gKGFyclsxM10gLSBhcnJbMTJdKTtcbiAgbGV0IGkgPSAwO1xuICB3aGlsZSAoaSA8IDEyICYmIHAgPiBhcnJbaSArIDFdKSBpKys7XG4gIHJldHVybiBpICsgKHAgLSBhcnJbaV0pIC8gKGFycltpICsgMV0gLSBhcnJbaV0pO1xufVxuLyoqIDJEIHJvdCgpOiB0dXJuICh1LCB2KSBhIHF1YXJ0ZXIgY2xvY2t3aXNlIHBlciBzaWRlLiAqL1xuZnVuY3Rpb24gcm90Mih1OiBudW1iZXIsIHY6IG51bWJlciwgc2lkZTogU2VhdFNpZGUpOiBbbnVtYmVyLCBudW1iZXJdIHtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzaWRlOyBpKyspIHtcbiAgICBjb25zdCB0ID0gdTtcbiAgICB1ID0gMTMgLSB2O1xuICAgIHYgPSB0O1xuICB9XG4gIHJldHVybiBbdSwgdl07XG59XG5mdW5jdGlvbiByb3R2ZWMyKGR4OiBudW1iZXIsIGR5OiBudW1iZXIsIHNpZGU6IFNlYXRTaWRlKTogW251bWJlciwgbnVtYmVyXSB7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc2lkZTsgaSsrKSB7XG4gICAgY29uc3QgdCA9IGR4O1xuICAgIGR4ID0gLWR5O1xuICAgIGR5ID0gdDtcbiAgfVxuICByZXR1cm4gW2R4LCBkeV07XG59XG5jb25zdCBweFRvV29ybGQgPSAoeDogbnVtYmVyLCB5OiBudW1iZXIpID0+ICh7IHg6ICh4IC8gQlcyIC0gMC41KSAqIEJPQVJEX1NJWkUsIHo6ICh5IC8gQlcyIC0gMC41KSAqIEJPQVJEX1NJWkUgfSk7XG5cbi8qKiBCb3R0b20gcGxheWVyJ3Mgc3BvdHMsIGluIDJEIGJvYXJkIHBpeGVscyAoZnJvbSB0aGUgMkQgZ2FtZSdzIGhvbWVYWTogd2hlcmUgZWFjaCBjb2luIHN0YW5kcykuICovXG5jb25zdCBTT1VUSF9NQUxBSV9ET0tLVV9QWDogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gIFtYMls4XSArIDAuMzIgKiBTMiwgWTJbMTNdXSwgLy8gNTI6IE1hbGFpIDEsIG91dHNpZGUgdGhlIHJpZ2h0IGVkZ2Ugb2YgeW91ciBvd24gYXJtXG4gIFtYMls4XSArIDAuMzIgKiBTMiwgWTJbMTJdXSwgLy8gNTM6IE1hbGFpIDJcbiAgW1gyWzhdICsgMC4zMiAqIFMyLCBZMlsxMV1dLCAvLyA1NDogTWFsYWkgM1xuICBbWDJbOF0gKyAwLjMyICogUzIsIFkyWzEwXV0sIC8vIDU1OiBNYWxhaSA0XG4gIFtYMls5XSArIDEyLCA4NzhdLCAgICAgICAgICAgLy8gNTY6IE1hbGFpIDUsIHR1cm5pbmcgaW50byB0aGUgY29ybmVyXG4gIFtYMls5XSArIDI5LCA4MjBdLCAgICAgICAgICAgLy8gNTc6IERva2t1LCBpbiB0aGUgY29ybmVyIGJlc2lkZSB0aGUgY3Jvc3NlZCBzcXVhcmVcbl07XG4vKiogU3BvdCBpbiAyRCBncmlkLWxpbmUgdW5pdHMgZm9yIGFueSBzaWRlLiAqL1xuZnVuY3Rpb24gbWFsYWlVVihzaWRlOiBTZWF0U2lkZSwgc3RlcDogbnVtYmVyKTogW251bWJlciwgbnVtYmVyXSB7XG4gIGNvbnN0IFt4LCB5XSA9IFNPVVRIX01BTEFJX0RPS0tVX1BYW3N0ZXAgLSBTVEVQX01BTEFJX1NUQVJUXTtcbiAgcmV0dXJuIHJvdDIodW5pbnRlcnAyKFgyLCB4KSwgdW5pbnRlcnAyKFkyLCB5KSwgc2lkZSk7XG59XG4vKiogV29ybGQgcG9zaXRpb24gb2YgYSBNYWxhaSAvIERva2t1IHNwb3Q7IHVuaXQgPiAwIHBsYWNlcyBleHRyYSBjb2lucyBiZXNpZGUgaXQsIGF3YXkgZnJvbSB0aGUgYXJtIChhcyBpbiAyRCkuICovXG5leHBvcnQgZnVuY3Rpb24gbWFsYWlXb3JsZFBvcyhzaWRlOiBTZWF0U2lkZSwgc3RlcDogbnVtYmVyLCB1bml0ID0gMCk6IHsgeDogbnVtYmVyOyB6OiBudW1iZXIgfSB7XG4gIGNvbnN0IFt1LCB2XSA9IG1hbGFpVVYoc2lkZSwgc3RlcCk7XG4gIGNvbnN0IFtkeCwgZHldID0gcm90dmVjMih1bml0ICogMC40ICogUzIsIDAsIHNpZGUpO1xuICByZXR1cm4gcHhUb1dvcmxkKGludGVycDIoWDIsIHUpICsgZHgsIGludGVycDIoWTIsIHYpICsgZHkpO1xufVxuLyoqIENvaW5zIHN0aWxsIGF0IGhvbWUgaW4gdGhlIGNlbnRyZTogdGhlIDJEIGdhbWUncyBzaXggcGxhY2VzIGluIGVhY2ggcGxheWVyJ3MgdHJpYW5nbGUuICovXG5jb25zdCBCQVNFMDogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbWy0wLjU1LCAxLjE1XSwgWzAsIDEuMTVdLCBbMC41NSwgMS4xNV0sIFstMC4yOCwgMC44XSwgWzAuMjgsIDAuOF0sIFswLCAwLjQ3XV07XG5mdW5jdGlvbiB2ZWVkdVdvcmxkUG9zKHNpZGU6IFNlYXRTaWRlLCBzbG90OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH0ge1xuICBjb25zdCBbYnUsIGJ2XSA9IEJBU0UwW3Nsb3QgJSBCQVNFMC5sZW5ndGhdO1xuICBjb25zdCBbZHUsIGR2XSA9IHJvdHZlYzIoYnUsIGJ2LCBzaWRlKTtcbiAgcmV0dXJuIHB4VG9Xb3JsZChpbnRlcnAyKFgyLCA2LjUgKyBkdSksIGludGVycDIoWTIsIDYuNSArIGR2KSk7XG59XG4vKiogT25lIDJEIHNxdWFyZSAoODggcHgpIGluIHdvcmxkIHVuaXRzLiAqL1xuZXhwb3J0IGNvbnN0IFNRVUFSRV9XT1JMRCA9IChTMiAvIEJXMikgKiBCT0FSRF9TSVpFO1xuLyoqIEZpbmlzaGVkIGNvaW5zOiBhIHJvdyBvZiBzaXggaW4gdGhlIGNvcm5lciBiZWxvdyB5b3VyIE1hbGFpICgyRCBGSU4wKS4gKi9cbmZ1bmN0aW9uIGZpbmlzaFdvcmxkUG9zKHNpZGU6IFNlYXRTaWRlLCBzbG90OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH0ge1xuICBjb25zdCBbdSwgdl0gPSByb3QyKDkuMzUgKyAwLjUgKiAoc2xvdCAlIDYpLCAxMi41NSwgc2lkZSk7XG4gIHJldHVybiBweFRvV29ybGQoaW50ZXJwMihYMiwgdSksIGludGVycDIoWTIsIHYpKTtcbn1cblxuLyoqXG4gKiBSZXR1cm5zIGEgY2Fub25pY2FsIGJvYXJkLXNxdWFyZSBrZXkgZm9yIGNvbGxpc2lvbiAvIGN1dHRpbmcgY2hlY2tzIVxuICogLSBTdGVwcyAwLi41MTogcmV0dXJucyBcImMsclwiIG9mIHRoZSBwaHlzaWNhbCBncmlkIHNxdWFyZSAoc2hhcmVkIGFjcm9zcyBhbGwgcGxheWVycylcbiAqIC0gU3RlcHMgNTIuLjU2IChNYWxhaSk6IHByaXZhdGUgdG8gZWFjaCBwbGF5ZXIgKFwibWFsYWlfc2lkZV9zdGVwXCIpXG4gKiAtIFN0ZXAgNTcgKERva2t1KTogT05FIHNoYXJlZCBzcG90IGZvciBhbGwgcGxheWVycyAoXCJET0tLVVwiKVxuICogLSBTdGVwIC0xIC8gNTg6IG5vbi1jb2xsaWRpbmdcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFNxdWFyZUtleShzaWRlOiBTZWF0U2lkZSwgc3RlcDogbnVtYmVyKTogc3RyaW5nIHtcbiAgaWYgKHN0ZXAgPT09IFNURVBfVkVFRFUpIHJldHVybiBgVkVFRFVfJHtzaWRlfWA7XG4gIGlmIChzdGVwID09PSBTVEVQX1BBWkhVVEhBTCkgcmV0dXJuIGBQQVpIVVRIQUxfJHtzaWRlfWA7XG4gIGlmIChzdGVwID09PSBTVEVQX0RPS0tVKSByZXR1cm4gJ0RPS0tVJztcbiAgaWYgKHN0ZXAgPj0gU1RFUF9NQUxBSV9TVEFSVCAmJiBzdGVwIDw9IFNURVBfTUFMQUlfRU5EKSB7XG4gICAgcmV0dXJuIGBNQUxBSV8ke3NpZGV9XyR7c3RlcH1gO1xuICB9XG4gIGNvbnN0IFtjLCByXSA9IHJvdGF0ZUdyaWQoU09VVEhfTUFJTl9UUkFDS1tzdGVwXVswXSwgU09VVEhfTUFJTl9UUkFDS1tzdGVwXVsxXSwgc2lkZSk7XG4gIHJldHVybiBgJHtNYXRoLnJvdW5kKGMpfSwke01hdGgucm91bmQocil9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzU3RlcFNhZmUoc3RlcDogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmIChzdGVwID09PSBTVEVQX1ZFRURVIHx8IHN0ZXAgPT09IFNURVBfUEFaSFVUSEFMKSByZXR1cm4gdHJ1ZTtcbiAgaWYgKHN0ZXAgPj0gU1RFUF9NQUxBSV9TVEFSVCAmJiBzdGVwIDw9IFNURVBfTUFMQUlfRU5EKSByZXR1cm4gdHJ1ZTtcbiAgcmV0dXJuIFNBRkVfU1RFUFMuaGFzKHN0ZXApO1xufVxuXG4vKipcbiAqIFJldHVybnMgdGhlIDNEIHdvcmxkIHBvc2l0aW9uICh4LCB6KSBmb3IgYSBwaWVjZSBhdCAoc2lkZSwgc3RlcCkuXG4gKiBzbG90SW5kZXggKDAuLjUpIGZhbnMgb3V0IG11bHRpcGxlIHBhd25zIG5lYXRseSBpbnNpZGUgVmVlZHUgb3IgUGF6aHV0aGFsLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0U3RlcFdvcmxkUG9zKHNpZGU6IFNlYXRTaWRlLCBzdGVwOiBudW1iZXIsIHNsb3RJbmRleCA9IDApOiB7IHg6IG51bWJlcjsgejogbnVtYmVyIH0ge1xuICBpZiAoc3RlcCA9PT0gU1RFUF9WRUVEVSkgcmV0dXJuIHZlZWR1V29ybGRQb3Moc2lkZSwgc2xvdEluZGV4KTtcblxuICBpZiAoc3RlcCA9PT0gU1RFUF9QQVpIVVRIQUwpIHJldHVybiBmaW5pc2hXb3JsZFBvcyhzaWRlLCBzbG90SW5kZXgpO1xuXG4gIGlmIChzdGVwID49IFNURVBfTUFMQUlfU1RBUlQgJiYgc3RlcCA8PSBTVEVQX0RPS0tVKSByZXR1cm4gbWFsYWlXb3JsZFBvcyhzaWRlLCBzdGVwLCBzbG90SW5kZXgpO1xuXG4gIGNvbnN0IFtzYywgc3JdID0gU09VVEhfTUFJTl9UUkFDS1tzdGVwXTtcbiAgY29uc3QgW3JjLCBycl0gPSByb3RhdGVHcmlkKHNjLCBzciwgc2lkZSk7XG4gIHJldHVybiBncmlkVG9Xb3JsZChyYywgcnIpO1xufVxuXG4vKipcbiAqIFJldHVybnMgdGhlIDQgc3RhbmRhcmQgc2VhdCBzaWRlcyBmb3IgMiwgMywgb3IgNCBwbGF5ZXJzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2lkZXNGb3JQbGF5ZXJDb3VudChjb3VudDogMiB8IDMgfCA0KTogU2VhdFNpZGVbXSB7XG4gIGlmIChjb3VudCA9PT0gMikgcmV0dXJuIFswLCAyXTsgLy8gU291dGggdnMgTm9ydGhcbiAgaWYgKGNvdW50ID09PSAzKSByZXR1cm4gWzAsIDEsIDJdOyAvLyBTb3V0aCwgV2VzdCwgTm9ydGhcbiAgcmV0dXJuIFswLCAxLCAyLCAzXTsgLy8gU291dGgsIFdlc3QsIE5vcnRoLCBFYXN0XG59XG5cbi8qKlxuICogV2hlcmUgY29pbnMgc2l0IGluc2lkZSBvbmUgc3F1YXJlIGFuZCBob3cgYmlnIHRoZXkgYXJlLCBmb3IgMSB0byBtYW55IGNvaW5zXG4gKiAoMkQgbGF5b3V0OiBzaWRlIGJ5IHNpZGUgZm9yIDIsIGEgdHJpYW5nbGUgZm9yIDMsIDIgYnkgMiBmb3IgNCwgdHdvIHJvd3MgZm9yIDUgYW5kIDYpLlxuICogUG9pbnRzIGFyZSBpbiBzcXVhcmVzIGZyb20gdGhlIGNlbnRyZTsgdGhlIHNjYWxlIGlzIGFwcGxpZWQgdG8gdGhlIHdob2xlIDNEIGNvaW4uXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcm93ZExheW91dChuOiBudW1iZXIpOiBbQXJyYXk8W251bWJlciwgbnVtYmVyXT4sIG51bWJlcl0ge1xuICBzd2l0Y2ggKG4pIHtcbiAgICBjYXNlIDE6IHJldHVybiBbW1swLCAwXV0sIDFdO1xuICAgIGNhc2UgMjogcmV0dXJuIFtbWy0wLjI0LCAwXSwgWzAuMjQsIDBdXSwgMC42Nl07XG4gICAgY2FzZSAzOiByZXR1cm4gW1tbMCwgLTAuMl0sIFstMC4yNCwgMC4xN10sIFswLjI0LCAwLjE3XV0sIDAuNjJdO1xuICAgIGNhc2UgNDogcmV0dXJuIFtbWy0wLjIyLCAtMC4xOV0sIFswLjIyLCAtMC4xOV0sIFstMC4yMiwgMC4xOV0sIFswLjIyLCAwLjE5XV0sIDAuNTVdO1xuICAgIGNhc2UgNTogcmV0dXJuIFtbWy0wLjE3LCAtMC4xOV0sIFswLjE3LCAtMC4xOV0sIFstMC4zMSwgMC4xOV0sIFswLCAwLjE5XSwgWzAuMzEsIDAuMTldXSwgMC40NF07XG4gICAgY2FzZSA2OiByZXR1cm4gW1tbLTAuMzEsIC0wLjE5XSwgWzAsIC0wLjE5XSwgWzAuMzEsIC0wLjE5XSwgWy0wLjMxLCAwLjE5XSwgWzAsIDAuMTldLCBbMC4zMSwgMC4xOV1dLCAwLjQ0XTtcbiAgfVxuICBjb25zdCBjb2xzID0gTWF0aC5jZWlsKE1hdGguc3FydChuKSk7XG4gIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwobiAvIGNvbHMpO1xuICBjb25zdCBzdGVwID0gMC44NCAvIGNvbHM7XG4gIGNvbnN0IHB0czogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICBjb25zdCBjID0gaSAlIGNvbHM7XG4gICAgY29uc3QgciA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgIHB0cy5wdXNoKFsoYyAtIChjb2xzIC0gMSkgLyAyKSAqIHN0ZXAsIChyIC0gKHJvd3MgLSAxKSAvIDIpICogc3RlcF0pO1xuICB9XG4gIHJldHVybiBbcHRzLCBNYXRoLm1heCgwLjI0LCAoc3RlcCAqIFNRVUFSRV9XT1JMRCkgLyAwLjYxKV07XG59XG4iLCAiLypcbiAqIERPTSBoZWxwZXJzIGZvciB0aGUgSFVEIGFuZCB0aGUgZGlhbG9ncyB0aGF0IGNhbWUgb3ZlciBmcm9tIHRoZSAyRCBnYW1lXG4gKiAobWVudSwgc2V0dXAsIFwiV2hpY2ggY29pbj9cIiwgSm9kdSBtb3ZlLCBwYXduIHBpY2tlciwgZmluaXNoaW5nIHBsYWNlcywgdG9hc3RzLCBxdWVzdGlvbnMpLlxuICovXG5pbXBvcnQgeyBHRU1fUEFMRVRURVMgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IEUsIEVuZ2luZUdhbWUsIE5BTUVTLCBnZW1PZiwgVGhyb3cgfSBmcm9tICcuL3J1bGVzJztcblxuZXhwb3J0IGNvbnN0ICQgPSA8VCBleHRlbmRzIEhUTUxFbGVtZW50ID0gSFRNTEVsZW1lbnQ+KGlkOiBzdHJpbmcpOiBUID0+IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKSBhcyBUO1xuXG5leHBvcnQgY29uc3QgZXNjID0gKHM6IHVua25vd24pOiBzdHJpbmcgPT5cbiAgU3RyaW5nKHMpLnJlcGxhY2UoL1smPD5cIl0vZywgKGMpID0+ICh7ICcmJzogJyZhbXA7JywgJzwnOiAnJmx0OycsICc+JzogJyZndDsnLCAnXCInOiAnJnF1b3Q7JyB9W2NdIGFzIHN0cmluZykpO1xuXG4vKiogTGl0dGxlIGNvbXB1dGVyLXBsYXllciBpY29uICh0aGUgMkQgZ2FtZSdzIGJvdCBwaWN0dXJlKS4gKi9cbmV4cG9ydCBjb25zdCBCT1QgPSAnPGltZyBjbGFzcz1cImJvdFwiIHNyYz1cImFzc2V0cy9pbWFnZXMvYm90LnN2Z1wiIGFsdD1cImNvbXB1dGVyXCI+JztcblxuLyoqIFRoZSAyRCBnYW1lJ3MgY29sb3VycyBmb3IgZWFjaCBwYXduICh1c2VkIGZvciB0aGUgYm9hcmQncyBuYW1lIHJpYmJvbnMpLiAqL1xuZXhwb3J0IGNvbnN0IEhFWDJEOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBkaWFtb25kOiAnIzEzOWZlMCcsIGFtYmVyOiAnI2UwN2EwOCcsIGJsdWU6ICcjMTIzNmE4JywgdmlvbGV0OiAnIzRhMmVjOCcsIGxhdmVuZGVyOiAnIzdhMWZhOCcsXG4gIHBpbms6ICcjZDg2MDllJywgcmVkOiAnI2IwMTAxZScsIGdyZWVuOiAnIzBmOGE0MCcsIGJsYWNrOiAnIzJiMmQzMycsIHBlYXJsOiAnIzhmOThiOCcsXG59O1xuZXhwb3J0IGNvbnN0IGNvaW5TcmMgPSAoY29sb3I6IHN0cmluZyk6IHN0cmluZyA9PiBgYXNzZXRzL2ltYWdlcy9jb2lucy9jb2luXyR7Z2VtT2YoY29sb3IpfS53ZWJwYDtcbmV4cG9ydCBjb25zdCBtYXRTcmMgPSAoY29sb3I6IHN0cmluZyk6IHN0cmluZyA9PiBgYXNzZXRzL3RleHR1cmVzL21hdHMvbWF0XyR7Z2VtT2YoY29sb3IpfS53ZWJwYDtcblxuZXhwb3J0IGZ1bmN0aW9uIGhleE9mKGNvbG9yOiBzdHJpbmcpOiBzdHJpbmcge1xuICByZXR1cm4gR0VNX1BBTEVUVEVTW2dlbU9mKGNvbG9yKV0uaGV4O1xufVxuXG4vKiogVGhlIHBsYXllcidzIGNvaW4gcGljdHVyZSAoc2FtZSBwaWN0dXJlcyBhcyB0aGUgMkQgZ2FtZSkuICovXG5leHBvcnQgZnVuY3Rpb24gZ2VtRG90KGNvbG9yOiBzdHJpbmcsIGV4dHJhID0gJycpOiBzdHJpbmcge1xuICByZXR1cm4gYDxpbWcgY2xhc3M9XCJjb2luLWltZ1wiIHNyYz1cIiR7Y29pblNyYyhjb2xvcil9XCIgYWx0PVwiJHtOQU1FU1tjb2xvcl0gfHwgY29sb3J9XCIgc3R5bGU9XCIke2V4dHJhfVwiPmA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaG93KGlkOiBzdHJpbmcpOiB2b2lkIHtcbiAgJChpZCkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIGNvbnN0IG0gPSAkKGlkKS5xdWVyeVNlbGVjdG9yKCcucm95YWwtbW9kYWwnKTtcbiAgaWYgKG0pIChtIGFzIEhUTUxFbGVtZW50KS5zY3JvbGxUb3AgPSAwO1xufVxuZXhwb3J0IGZ1bmN0aW9uIGhpZGUoaWQ6IHN0cmluZyk6IHZvaWQge1xuICAkKGlkKS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbn1cbmV4cG9ydCBmdW5jdGlvbiBzaG93bihpZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiAhJChpZCkuY2xhc3NMaXN0LmNvbnRhaW5zKCdoaWRkZW4nKTtcbn1cblxubGV0IHRvYXN0VGltZXIgPSAwO1xuZXhwb3J0IGZ1bmN0aW9uIHRvYXN0KHRleHQ6IHN0cmluZywgbXMgPSAyNjAwLCBib3QgPSBmYWxzZSk6IHZvaWQge1xuICBjb25zdCBlbCA9ICQoJ3RvYXN0Jyk7XG4gIGVsLmlubmVySFRNTCA9IChib3QgPyBCT1QgOiAnJykgKyBlc2ModGV4dCk7XG4gIGVsLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICBjbGVhclRpbWVvdXQodG9hc3RUaW1lcik7XG4gIHRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiAoZWwuc3R5bGUuZGlzcGxheSA9ICdub25lJyksIG1zKTtcbn1cblxuLyoqIEEgeWVzL25vIHF1ZXN0aW9uIChzYW1lIGFzIHRoZSAyRCBnYW1lJ3MgYXNrKCkpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGFzayhtc2c6IHN0cmluZywgb2sgPSAnQ29udGludWUnKTogUHJvbWlzZTxib29sZWFuPiB7XG4gIHJldHVybiBuZXcgUHJvbWlzZSgocmVzKSA9PiB7XG4gICAgJCgnYXNrLW1zZycpLnRleHRDb250ZW50ID0gbXNnO1xuICAgICQoJ2Fzay1vaycpLnRleHRDb250ZW50ID0gb2s7XG4gICAgc2hvdygnYXNrLW92ZXJsYXknKTtcbiAgICBjb25zdCBkb25lID0gKHY6IGJvb2xlYW4pID0+IHtcbiAgICAgIGhpZGUoJ2Fzay1vdmVybGF5Jyk7XG4gICAgICAkKCdhc2stb2snKS5vbmNsaWNrID0gJCgnYXNrLW5vJykub25jbGljayA9IG51bGw7XG4gICAgICByZXModik7XG4gICAgfTtcbiAgICAkKCdhc2stb2snKS5vbmNsaWNrID0gKCkgPT4gZG9uZSh0cnVlKTtcbiAgICAkKCdhc2stbm8nKS5vbmNsaWNrID0gKCkgPT4gZG9uZShmYWxzZSk7XG4gIH0pO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZFNlbCB7XG4gIHNlbFRocm93OiBUaHJvdyB8IG51bGw7XG4gIHNlbEZyb206IG51bWJlciB8IG51bGw7XG4gIHNlbEpvZHU6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkSW5mbyB7XG4gIGJ1c3k6IGJvb2xlYW47IC8vIGRpY2Ugcm9sbGluZyBvciBwYXducyBtb3ZpbmdcbiAgcmVwbGF5OiBib29sZWFuO1xuICByZWNvcmRpbmc6IGJvb2xlYW47XG4gIGxhc3RSb2xsOiB7IGE6IG51bWJlcjsgYjogbnVtYmVyOyB2OiBudW1iZXIgfSB8IG51bGw7XG59XG5cbi8qKiBEcmF3cyB0aGUgcmlnaHQtaGFuZCBwYW5lbCBmcm9tIHRoZSBlbmdpbmUgZ2FtZSAoc2FtZSBjb250ZW50cyBhcyB0aGUgMkQgc2lkZSBwYW5lbCkuICovXG5leHBvcnQgZnVuY3Rpb24gcmVuZGVySHVkKGc6IEVuZ2luZUdhbWUsIHNlbDogSHVkU2VsLCBpbmZvOiBIdWRJbmZvLCBvblRocm93OiAodDogVGhyb3cpID0+IHZvaWQpOiB2b2lkIHtcbiAgY29uc3QgcCA9IEUuY3VyKGcpO1xuICBjb25zdCB0YyA9ICQ8SFRNTEltYWdlRWxlbWVudD4oJ3R1cm4tY29pbicpO1xuICBpZiAodGMuZ2V0QXR0cmlidXRlKCdzcmMnKSAhPT0gY29pblNyYyhwLmNvbG9yKSkgdGMuc3JjID0gY29pblNyYyhwLmNvbG9yKTtcbiAgc2V0TWF0KHAuY29sb3IpO1xuICAkKCd0dXJuLW5hbWUnKS5pbm5lckhUTUwgPSBgJHtwLmF1dG8gPyBCT1QgOiAnJ30ke2VzYyhwLm5hbWUpfSdzIHR1cm5gO1xuICAkKCdyZWMtZG90JykuY2xhc3NMaXN0LnRvZ2dsZSgnb24nLCBpbmZvLnJlY29yZGluZyAmJiAhaW5mby5yZXBsYXkpO1xuICAkKCdzdGF0dXMtYmFubmVyJykudGV4dENvbnRlbnQgPSBnLm1zZyB8fCAnJztcblxuICAvLyBwbGF5ZXJzXG4gIGNvbnN0IHBsID0gJCgncGxheWVyLXNjb3JlcycpO1xuICBwbC5pbm5lckhUTUwgPSAnJztcbiAgZy5wbGF5ZXJzLmZvckVhY2goKHEsIGkpID0+IHtcbiAgICBjb25zdCBmaW4gPSBxLmNvaW5zLmZpbHRlcigoYykgPT4gYyA9PT0gRS5ET05FKS5sZW5ndGg7XG4gICAgY29uc3QgZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGQuY2xhc3NOYW1lID0gJ3BsYXllci1iYWRnZScgKyAoaSA9PT0gZy50dXJuID8gJyBhY3RpdmUnIDogJycpO1xuICAgIGNvbnN0IHN0YXRlID0gcS5yYW5rID8gYFx1RDgzQ1x1REZDNiAke3EucmFua31gIDogYCR7cS5vcGVuZWQgPyAnJyA6ICdcdTIzRjMgJ30ke3Euc3RydWNrID8gJ1x1MjY5NFx1RkUwRiAnIDogJyd9JHtmaW59LzZgO1xuICAgIGQuaW5uZXJIVE1MID0gYDxkaXYgY2xhc3M9XCJiYWRnZS1oZWFkZXJcIj4ke2dlbURvdChxLmNvbG9yKX08c3Bhbj4ke3EuYXV0byA/IEJPVCA6ICcnfSR7ZXNjKHEubmFtZSl9PC9zcGFuPjwvZGl2PjxkaXYgY2xhc3M9XCJiYWRnZS1zY29yZVwiPiR7c3RhdGV9PC9kaXY+YDtcbiAgICBkLnRpdGxlID0gYCR7TkFNRVNbcS5jb2xvcl0gfHwgcS5jb2xvcn0ke3Eub3BlbmVkID8gJycgOiAnIFx1MDBCNyB3YWl0aW5nIGZvciBhIERoYXlhbSd9JHtxLnN0cnVjayA/ICcgXHUwMEI3IGhhcyBkb25lIGEgVmV0dHVkaGFsJyA6ICcnfWA7XG4gICAgcGwuYXBwZW5kQ2hpbGQoZCk7XG4gIH0pO1xuXG4gIC8vIHJvbGwgdHJheVxuICBjb25zdCBodW1hbiA9ICFwLmF1dG8gJiYgIWluZm8ucmVwbGF5ICYmICFnLm92ZXI7XG4gIGNvbnN0IGNhblJvbGxOb3cgPSAoRS5jYW5Sb2xsKGcpIHx8IGcucGhhc2UgPT09ICdyb2xsaW5nJykgJiYgIWluZm8uYnVzeSAmJiBodW1hbjtcbiAgJCgncm9sbC10cmF5JykuY2xhc3NMaXN0LnRvZ2dsZSgnZGlzYWJsZWQnLCAhY2FuUm9sbE5vdyk7XG4gICQoJ3JvbGwtdHJheScpLmNsYXNzTGlzdC50b2dnbGUoJ2NhbnJvbGwnLCBjYW5Sb2xsTm93KTtcbiAgY29uc3QgdGl0bGUgPSAkKCdyb2xsLXRyYXktdGl0bGUnKTtcbiAgaWYgKGcub3ZlcikgdGl0bGUudGV4dENvbnRlbnQgPSAnR2FtZSBvdmVyJztcbiAgZWxzZSBpZiAocC5hdXRvICYmICFpbmZvLnJlcGxheSkgdGl0bGUudGV4dENvbnRlbnQgPSBgJHtwLm5hbWV9IGlzIHBsYXlpbmdcdTIwMjZgO1xuICBlbHNlIGlmIChpbmZvLmJ1c3kpIHRpdGxlLnRleHRDb250ZW50ID0gJ1x1MjAyNic7XG4gIGVsc2UgaWYgKGNhblJvbGxOb3cpIHtcbiAgICB0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICBnLnBoYXNlID09PSAncm9sbGluZydcbiAgICAgICAgPyAnUm9sbCBhZ2FpbiBcdTIwMTQgdGFwIGhlcmUnXG4gICAgICAgIDogZy5waGFzZSA9PT0gJ21vdmUnICYmIGcuYm9udXMgPiAwXG4gICAgICAgICAgPyBgRXh0cmEgcm9sbCAoJHtnLmJvbnVzfSkgXHUyMDE0IHRhcCBoZXJlYFxuICAgICAgICAgIDogJ1RhcCBoZXJlIHRvIHJvbGwgdGhlIGRoYXlha2F0dGFpJztcbiAgfSBlbHNlIGlmIChnLnBoYXNlID09PSAnbW92ZScpIHRpdGxlLnRleHRDb250ZW50ID0gJ1VzZSB5b3VyIHRocm93cyBiZWxvdyc7XG4gIGVsc2UgdGl0bGUudGV4dENvbnRlbnQgPSBnLnBoYXNlID09PSAnZG9uZScgPyAnVGFwIE5leHQgXHUyNzlDJyA6ICcnO1xuXG4gIGNvbnN0IHJvdyA9ICQoJ3JvbGwtcmVzdWx0LXJvdycpO1xuICByb3cuaW5uZXJIVE1MID0gJyc7XG4gIGlmIChpbmZvLmxhc3RSb2xsKSB7XG4gICAgY29uc3Qgcm9kID0gKHBpcHM6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgciA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgci5jbGFzc05hbWUgPSAnYnJhc3Mtcm9kLWNoaXAnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwaXBzOyBpKyspIHtcbiAgICAgICAgY29uc3QgcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgICAgcy5jbGFzc05hbWUgPSAnYnJhc3MtcGlwJztcbiAgICAgICAgci5hcHBlbmRDaGlsZChzKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiByO1xuICAgIH07XG4gICAgY29uc3QgYmFkZ2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgYmFkZ2UuY2xhc3NOYW1lID0gJ3JvbGwtc3VtLWJhZGdlJztcbiAgICBiYWRnZS50ZXh0Q29udGVudCA9IGluZm8ubGFzdFJvbGwudiA9PT0gMSA/ICdEaGF5YW0gKDEpJyA6IGA9ICR7aW5mby5sYXN0Um9sbC52fWA7XG4gICAgcm93LmFwcGVuZChyb2QoaW5mby5sYXN0Um9sbC5hKSwgcm9kKGluZm8ubGFzdFJvbGwuYiksIGJhZGdlKTtcbiAgfVxuXG4gIC8vIHRhbGx5ICgxLCAyLCAzLCA0LCA1LCA2LCAxMilcbiAgY29uc3QgbGVnYWxGcm9tID1cbiAgICBzZWwuc2VsRnJvbSAhPT0gbnVsbFxuICAgICAgPyBuZXcgU2V0KEUuVEhST1dTLmZpbHRlcigodCkgPT4gZy50YWxseVt0XSAmJiBFLmxlZ2FsTW92ZXNGb3IocCwgdCwgZy5mb3JiaWRkZW4pLnNvbWUoKG0pID0+IG0uZnJvbSA9PT0gc2VsLnNlbEZyb20pKSlcbiAgICAgIDogbnVsbDtcbiAgY29uc3QgZ3JpZCA9ICQoJ3RhbGx5LWdyaWQnKTtcbiAgZ3JpZC5pbm5lckhUTUwgPSAnJztcbiAgRS5USFJPV1MuZm9yRWFjaCgodCkgPT4ge1xuICAgIGNvbnN0IG4gPSBnLnRhbGx5W3RdO1xuICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBjaGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICBjaGlwLmNsYXNzTmFtZSA9XG4gICAgICAndGFsbHktY2hpcCcgK1xuICAgICAgKG4gPiAwID8gJyBoYXMtY291bnQnIDogJycpICtcbiAgICAgIChzZWwuc2VsVGhyb3cgPT09IHQgPyAnIHNlbGVjdGVkJyA6ICcnKSArXG4gICAgICAobGVnYWxGcm9tICYmIG4gPiAwICYmICFsZWdhbEZyb20uaGFzKHQpID8gJyBkaW0nIDogJycpO1xuICAgIGNoaXAuZGlzYWJsZWQgPSBuIDw9IDAgfHwgZy5waGFzZSAhPT0gJ21vdmUnIHx8IGluZm8uYnVzeSB8fCAhaHVtYW47XG4gICAgY2hpcC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJ0YWxseS12YWxcIj4ke3R9PC9zcGFuPjxzcGFuIGNsYXNzPVwidGFsbHktY250XCI+XHUwMEQ3JHtufTwvc3Bhbj5gO1xuICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBvblRocm93KHQpKTtcbiAgICBncmlkLmFwcGVuZENoaWxkKGNoaXApO1xuICB9KTtcblxuICAkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXVuZG8nKS5kaXNhYmxlZCA9IGluZm8uYnVzeSB8fCAhaHVtYW4gfHwgIWcuaGlzdG9yeS5sZW5ndGg7XG4gICQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcmVkbycpLmRpc2FibGVkID0gaW5mby5idXN5IHx8ICFodW1hbiB8fCAhZy5yZWRvLmxlbmd0aDtcbiAgJDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1uZXh0JykuZGlzYWJsZWQgPSBpbmZvLmJ1c3kgfHwgIWh1bWFuIHx8ICFFLmNhbk5leHQoZyk7XG4gICQoJ2J0bi1hbGw2JykuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIShodW1hbiAmJiBnLnBoYXNlID09PSAnbW92ZScgJiYgRS5jYW5BbGw2KHAsIGcudGFsbHkpICYmICFpbmZvLmJ1c3kpKTtcbiAgJCgnYnRuLWpvZHUnKS5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICdoaWRkZW4nLFxuICAgICEoXG4gICAgICBodW1hbiAmJlxuICAgICAgZy5waGFzZSA9PT0gJ21vdmUnICYmXG4gICAgICAhaW5mby5idXN5ICYmXG4gICAgICBzZWwuc2VsRnJvbSAhPT0gbnVsbCAmJlxuICAgICAgIXNlbC5zZWxKb2R1ICYmXG4gICAgICBFLmpvZHVTb3VyY2VzKHApLmdldChzZWwuc2VsRnJvbSkgPT09ICdmb3JtJyAmJlxuICAgICAgRS5sZWdhbEpvZHVNb3ZlcyhwLCBnLnRhbGx5LCBnLmZvcmJpZGRlbiwgc2VsLnNlbEZyb20pLmxlbmd0aCA+IDBcbiAgICApXG4gICk7XG59XG5cbi8qKiBUaGUgcm9sbCB0cmF5IHNob3dzIHRoZSBjdXJyZW50IHBsYXllcidzIHZlbHZldCBtYXQsIGZhZGluZyBvbiB0dXJuIGNoYW5nZSAoYXMgaW4gMkQpLiAqL1xubGV0IG1hdE5vdyA9ICcnO1xuZnVuY3Rpb24gc2V0TWF0KGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgaWYgKG1hdE5vdyA9PT0gY29sb3IpIHJldHVybjtcbiAgbWF0Tm93ID0gY29sb3I7XG4gIGNvbnN0IHRyYXkgPSAkKCdyb2xsLXRyYXknKTtcbiAgY29uc3QgZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICBkLmNsYXNzTmFtZSA9ICdtYXQnO1xuICBkLnN0eWxlLmJhY2tncm91bmRJbWFnZSA9IGB1cmwoJHttYXRTcmMoY29sb3IpfSlgO1xuICB0cmF5Lmluc2VydEJlZm9yZShkLCB0cmF5LmZpcnN0Q2hpbGQpO1xuICB2b2lkIGQub2Zmc2V0V2lkdGg7XG4gIGQuY2xhc3NMaXN0LmFkZCgnb24nKTtcbiAgQXJyYXkuZnJvbSh0cmF5LnF1ZXJ5U2VsZWN0b3JBbGwoJy5tYXQnKSkuc2xpY2UoMSkuZm9yRWFjaCgobykgPT4ge1xuICAgIG8uY2xhc3NMaXN0LnJlbW92ZSgnb24nKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IG8ucmVtb3ZlKCksIDUwMCk7XG4gIH0pO1xufVxuXG4vKiogVGhlIGZpbmlzaGluZyBwbGFjZXM6IFx1RDgzRVx1REQ0N1x1RDgzRVx1REQ0OFx1RDgzRVx1REQ0OTRcdUZFMEZcdTIwRTMgKHNhbWUgYXMgdGhlIDJEIGdhbWUpLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlbmRlclJhbmtzKGc6IEVuZ2luZUdhbWUpOiB2b2lkIHtcbiAgY29uc3QgciA9ICQoJ3JhbmtzJyk7XG4gIHIuaW5uZXJIVE1MID0gJyc7XG4gIGcucmFua3MuZm9yRWFjaCgoc2VhdCwgaSkgPT4ge1xuICAgIGNvbnN0IHEgPSBnLnBsYXllcnMuZmluZCgocCkgPT4gcC5zZWF0ID09PSBzZWF0KTtcbiAgICBpZiAoIXEpIHJldHVybjtcbiAgICByLmlubmVySFRNTCArPSBgPGRpdiBjbGFzcz1cInJhbmstcm93XCI+PHNwYW4+JHtbJ1x1RDgzRVx1REQ0NycsICdcdUQ4M0VcdURENDgnLCAnXHVEODNFXHVERDQ5JywgJzRcdUZFMEZcdTIwRTMnXVtpXX08L3NwYW4+JHtnZW1Eb3QocS5jb2xvcil9PHNwYW4+JHtlc2MocS5uYW1lKX08L3NwYW4+PC9kaXY+YDtcbiAgfSk7XG59XG4iLCAiZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2RpY2Vfcm9sbCdcbiAgfCAncGF3bl9tb3ZlJ1xuICB8ICd2ZXR0dWRoYWwnXG4gIHwgJ2pvZHVfbWVyZ2UnXG4gIHwgJ3Bhemh1dGhhbCdcbiAgfCAndWlfY2xpY2snXG4gIHwgJ3ZpY3RvcnknO1xuXG5jb25zdCBTRlhfUEFUSFM6IFJlY29yZDxTZnhOYW1lLCBzdHJpbmc+ID0ge1xuICBkaWNlX3JvbGw6ICdhc3NldHMvYXVkaW8vZGljZV9yb2xsLndhdicsXG4gIHBhd25fbW92ZTogJ2Fzc2V0cy9hdWRpby9wYXduX21vdmUud2F2JyxcbiAgdmV0dHVkaGFsOiAnYXNzZXRzL2F1ZGlvL3ZldHR1ZGhhbC53YXYnLFxuICBqb2R1X21lcmdlOiAnYXNzZXRzL2F1ZGlvL2pvZHVfbWVyZ2Uud2F2JyxcbiAgcGF6aHV0aGFsOiAnYXNzZXRzL2F1ZGlvL3Bhemh1dGhhbC53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICB2aWN0b3J5OiAnYXNzZXRzL2F1ZGlvL3ZpY3Rvcnkud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYnVmZmVycyA9IG5ldyBNYXA8U2Z4TmFtZSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtRWw6IEhUTUxBdWRpb0VsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwdWJsaWMgbXV0ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgdW5sb2NrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICB0cnkge1xuICAgICAgY29uc3QgQXVkaW9DdHggPSB3aW5kb3cuQXVkaW9Db250ZXh0IHx8ICh3aW5kb3cgYXMgdW5rbm93biBhcyB7IHdlYmtpdEF1ZGlvQ29udGV4dDogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdGhpcy5jdHggPSBuZXcgQXVkaW9DdHgoKTtcbiAgICAgICAgaWYgKHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnByZWxvYWRTZngoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBhdWRpbyBjb250ZXh0IGVycm9ycyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgdGhpcy5iZ21FbCA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL2JnbV9yb3lhbC5tcDMnKTtcbiAgICAgIHRoaXMuYmdtRWwubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbUVsLnZvbHVtZSA9IDAuMjQ7XG4gICAgICBpZiAoIXRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBwcmVsb2FkU2Z4KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBlbnRyaWVzID0gT2JqZWN0LmVudHJpZXMoU0ZYX1BBVEhTKSBhcyBBcnJheTxbU2Z4TmFtZSwgc3RyaW5nXT47XG4gICAgZm9yIChjb25zdCBbbmFtZSwgdXJsXSBvZiBlbnRyaWVzKSB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaCh1cmwpO1xuICAgICAgICBpZiAoIXJlcy5vaykgY29udGludWU7XG4gICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCB0aGlzLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyKTtcbiAgICAgICAgdGhpcy5idWZmZXJzLnNldChuYW1lLCBidWYpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZSBkZWNvZGUgZmFpbHVyZXNcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHRoaXMuYmdtRWwpIHtcbiAgICAgIGlmIChtdXRlZCkge1xuICAgICAgICB0aGlzLmJnbUVsLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgdGhpcy5iZ21FbC5wbGF5KCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUsIHZvbHVtZSA9IDAuNyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChuYW1lKTtcbiAgICBpZiAoIWJ1ZikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzcmMgPSB0aGlzLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSB0aGlzLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzcmMuYnVmZmVyID0gYnVmO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdm9sdW1lO1xuICAgICAgc3JjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QodGhpcy5jdHguZGVzdGluYXRpb24pO1xuICAgICAgc3JjLnN0YXJ0KDApO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuICB9XG59XG4iLCAiY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNldHRpbmcoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHN0cmluZyB8IG51bGw+IHtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LmdldEl0ZW0pIHtcbiAgICAgIGNvbnN0IHZhbCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0SXRlbShrZXkpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKHZhbCAhPT0gbnVsbCkgcmV0dXJuIHZhbDtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSBwbGF0Zm9ybSBzdG9yYWdlIGVycm9yc1xuICB9XG4gIHRyeSB7XG4gICAgcmV0dXJuIHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSkgPz8gbnVsbDtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVNldHRpbmcoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIGlmICh3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZT8uc2V0SXRlbSkge1xuICAgICAgYXdhaXQgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXRJdGVtKGtleSwgdmFsdWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gaWdub3JlXG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIHNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2sgYWxyZWFkeSBzdG9yZWQgaW4gbWVtb3J5RmFsbGJhY2tcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFFQSxRQUFNQSxXQUFVLE1BQU07QUFDcEIsWUFBTSxTQUFTLENBQUMsU0FBUyxRQUFRLE9BQU8sT0FBTztBQUMvQyxZQUFNLGFBQWEsQ0FBQyxTQUFTLFFBQVEsT0FBTyxTQUFTLFdBQVcsU0FBUyxTQUFTLFVBQVUsUUFBUSxVQUFVO0FBQzlHLFlBQU0sU0FBUyxDQUFDLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDcEMsWUFBTSxPQUFPLElBQUksWUFBWSxJQUFJLFNBQVMsSUFBSSxPQUFPLElBQUksZUFBZTtBQUN4RSxZQUFNLGFBQWEsb0JBQUksSUFBSSxDQUFDLEdBQUcsR0FBRyxHQUFHLEVBQUUsQ0FBQztBQUd4QyxZQUFNLEtBQUs7QUFBQSxRQUFDLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQ2hGLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUN0RSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFDdEUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLElBQUcsQ0FBQztBQUFBLFFBQUUsQ0FBQyxJQUFHLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FBQUEsUUFBRSxDQUFDLElBQUcsQ0FBQztBQUFBLFFBQUUsQ0FBQyxJQUFHLENBQUM7QUFBQSxRQUFFLENBQUMsSUFBRyxDQUFDO0FBQUEsUUFBRSxDQUFDLElBQUcsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLENBQUM7QUFBQSxRQUFFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQzdFLENBQUMsR0FBRSxDQUFDO0FBQUEsUUFBRSxDQUFDLEdBQUUsQ0FBQztBQUFBLFFBQUUsQ0FBQyxHQUFFLEVBQUU7QUFBQSxRQUFFLENBQUMsR0FBRSxFQUFFO0FBQUEsUUFBRSxDQUFDLEdBQUUsRUFBRTtBQUFBLE1BQUM7QUFDbEMsWUFBTSxPQUFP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RyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLEtBQUksSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxLQUFJLFFBQU8sSUFBRyxRQUFPLFFBQU8sSUFBRyxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxNQUFLLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLEtBQUksS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLEtBQUksS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FBSSxRQUFPLFFBQU8sS0FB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R0FBRyxDQUFDO0FBQUE7QUFBQSxFQUV4QyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFTCxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRXJDLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVMLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFckMsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRUwsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVyQyxDQUFDLEdBQUcsQ0FBQztBQUFBO0FBQUEsRUFFTCxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQSxFQUFHLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxHQUFHLENBQUM7QUFBQTtBQUFBLEVBRXJDLENBQUMsR0FBRyxDQUFDO0FBQUE7QUFBQSxFQUVMLENBQUMsR0FBRyxDQUFDO0FBQUEsRUFBRyxDQUFDLEdBQUcsQ0FBQztBQUFBLEVBQUcsQ0FBQyxJQUFJLENBQUM7QUFBQSxFQUFHLENBQUMsSUFBSSxDQUFDO0FBQUEsRUFBRyxDQUFDLElBQUksQ0FBQztBQUFBO0FBQUEsRUFFeEMsQ0FBQyxJQUFJLENBQUM7QUFBQTtBQUFBLEVBRU4sQ0FBQyxJQUFJLENBQUM7QUFBQSxFQUFHLENBQUMsSUFBSSxDQUFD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Q0Y7QUFBQSxFQUNBLFFBQVE7QUFDTixhQUFTO0FBQUEsRUFDWDtBQUFBLEVBQ0EsU0FBUztBQUNQLGFBQVM7QUFBQSxFQUNYO0FBQUEsRUFDQSxXQUFXO0FBQ1QsY0FBVTtBQUFBLEVBQ1o7QUFBQSxFQUNBLGFBQWE7QUFDWCxjQUFVLFVBQVU7QUFDcEIsY0FBVSxLQUFLO0FBQUEsRUFDakI7QUFDRjtBQUNDLE9BQWUsYUFBYTtBQUFBLEVBQzNCLElBQUksSUFBSTtBQUNOLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFDQSxJQUFJLEVBQUUsR0FBc0I7QUFDMUIsUUFBSSxDQUFDLEVBQUc7QUFDUixZQUFRLENBQUM7QUFDVCxZQUFRLElBQUk7QUFBQSxFQUNkO0FBQUEsRUFDQSxpQkFBQUE7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUNGO0FBRUEsZUFBZSxPQUFzQjtBQUNuQyxjQUFZLGNBQWMsRUFBRSxLQUFLLENBQUMsUUFBUTtBQUN4QyxRQUFJLFFBQVEsS0FBSztBQUNmLFlBQU0sU0FBUyxJQUFJO0FBQ25CLFFBQUUsV0FBVyxFQUFFLGNBQWM7QUFBQSxJQUMvQjtBQUFBLEVBQ0YsQ0FBQztBQUNELFdBQVM7QUFDVCxhQUFXO0FBQ1gsUUFBTSxRQUFRLFdBQVc7QUFDekIsTUFBSSxLQUFLLGNBQUFBLFFBQUUsUUFBUSxDQUFDLEdBQUcsR0FBRyxHQUFHLENBQUMsRUFBRSxJQUFJLENBQUMsT0FBTyxFQUFFLE1BQU0sR0FBRyxNQUFNLE1BQU0sY0FBQUEsUUFBRSxPQUFPLENBQUMsQ0FBQyxFQUFFLEVBQUUsQ0FBQztBQUNuRixZQUFVO0FBQ1YsVUFBUSxJQUFJO0FBRVosUUFBTSxRQUFRLElBQVUsYUFBTTtBQUM5QixXQUFTLFFBQVEsTUFBYztBQUM3QiwwQkFBc0IsT0FBTztBQUM3QixVQUFNLE9BQU8sSUFBSTtBQUNqQixVQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sU0FBUyxHQUFHLElBQUk7QUFDMUMsbUJBQWUsRUFBRTtBQUNqQixZQUFRLE9BQU87QUFBQSxFQUNqQjtBQUNBLHdCQUFzQixPQUFPO0FBQy9CO0FBRUEsS0FBSyxFQUFFLE1BQU0sQ0FBQyxRQUFRO0FBQ3BCLFVBQVEsTUFBTSw2QkFBNkIsR0FBRztBQUNoRCxDQUFDOyIsCiAgIm5hbWVzIjogWyJFbmdpbmUiLCAiZyIsICJvY2MiLCAiZG9BbGw2IiwgImxlZnQiLCAiQUkiLCAiRSIsICJyYW5kb21HYW1lIiwgImciLCAiVEhSRUUiLCAiZyIsICJzY3JlZW4iLCAiRSIsICJBSSIsICJUSFJFRSIsICJSIiwgImciLCAiY2FudmFzIiwgImxvYWRlciIsICJmIiwgInVuaXRzIiwgInRleCIsICJib2FyZFNyYyIsICJnIiwgIm9uVGhyb3ciLCAiRSIsICJFIiwgInBpZWNlSWQiXQp9Cg==
