// Generates verified chess puzzles (src/data/puzzles.json) with chess.js.
// Every puzzle is checked by brute-force search: mates are proven, material puzzles are evaluated.
import { Chess } from 'chess.js';
import { writeFileSync } from 'node:fs';

let seed = 7777;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const ri = (n) => Math.floor(rnd() * n);
const FILES = 'abcdefgh';
const VAL = { p: 100, n: 300, b: 320, r: 500, q: 900, k: 0 };

function randomFen(white, black, opts = {}) {
  // white/black: arrays of piece letters (without kings)
  const board = Array.from({ length: 8 }, () => Array(8).fill(null));
  const place = (ch, rows) => {
    for (let t = 0; t < 200; t++) {
      const r = rows ? rows[ri(rows.length)] : ri(8);
      const f = ri(8);
      if (board[r][f]) continue;
      if (ch.toLowerCase() === 'p' && (r === 0 || r === 7)) continue;
      board[r][f] = ch;
      return [r, f];
    }
    return null;
  };
  const bk = place('k', opts.bkRows);
  const wk = place('K', opts.wkRows);
  if (!bk || !wk || (Math.abs(bk[0] - wk[0]) <= 1 && Math.abs(bk[1] - wk[1]) <= 1)) return null;
  for (const p of black) if (!place(p, p === 'p' ? opts.bpRows : opts.bRows)) return null;
  for (const p of white) if (!place(p.toUpperCase(), p === 'p' ? opts.wpRows : opts.wRows)) return null;
  const rows = board.map((row) => {
    let s = '', e = 0;
    for (const c of row) {
      if (!c) e++;
      else {
        if (e) s += e;
        e = 0;
        s += c;
      }
    }
    if (e) s += e;
    return s;
  });
  return rows.join('/') + ' w - - 0 1';
}

function legal(fen) {
  try {
    const c = new Chess(fen);
    // black must not be in check with white to move
    const t = new Chess(fen.replace(' w ', ' b '));
    if (t.inCheck()) return null;
    return c;
  } catch {
    return null;
  }
}

const mates1 = (c) => c.moves({ verbose: true }).filter((m) => { c.move(m); const ok = c.isCheckmate(); c.undo(); return ok; });

function mateIn2Moves(c) {
  const out = [];
  for (const m of c.moves({ verbose: true })) {
    c.move(m);
    let ok = !c.isGameOver();
    if (ok) {
      for (const r of c.moves({ verbose: true })) {
        c.move(r);
        const has = mates1(c).length > 0;
        c.undo();
        if (!has) { ok = false; break; }
      }
    }
    c.undo();
    if (ok) out.push(m);
  }
  return out;
}

function evalMat(c) {
  let s = 0;
  for (const row of c.board()) for (const p of row) if (p) s += (p.color === 'w' ? 1 : -1) * VAL[p.type];
  return c.turn() === 'w' ? s : -s;
}
function qs(c, a, b, d) {
  if (c.isCheckmate()) return -99999;
  const st = evalMat(c);
  if (d === 0) return st;
  if (st >= b) return b;
  if (st > a) a = st;
  for (const m of c.moves({ verbose: true }).filter((m) => m.captured)) {
    c.move(m);
    const s = -qs(c, -b, -a, d - 1);
    c.undo();
    if (s >= b) return b;
    if (s > a) a = s;
  }
  return a;
}
function ab(c, depth, a, b) {
  if (c.isCheckmate()) return -99999 - depth;
  if (c.isDraw()) return 0;
  if (depth === 0) return qs(c, a, b, 4);
  for (const m of c.moves({ verbose: true })) {
    c.move(m);
    const s = -ab(c, depth - 1, -b, -a);
    c.undo();
    if (s >= b) return b;
    if (s > a) a = s;
  }
  return a;
}
function scoreMoves(c, depth) {
  return c.moves({ verbose: true }).map((m) => {
    c.move(m);
    const s = -ab(c, depth - 1, -Infinity, Infinity);
    c.undo();
    return { m, s };
  }).sort((x, y) => y.s - x.s);
}
const uci = (m) => m.from + m.to + (m.promotion || '');

const puzzles = [];
const seen = new Set();
function add(p) {
  const key = p.fen.split(' ')[0];
  if (seen.has(key)) return false;
  seen.add(key);
  console.log('+', p.cat, puzzles.length + 1);
  puzzles.push({ id: p.cat + '-' + puzzles.filter((x) => x.cat === p.cat).length, ...p });
  return true;
}

// 1) Mate in one — beginner (Q or R), intermediate (mixed pieces, defenders)
function genMate1(count, level, white, black, opts) {
  let n = 0, tries = 0;
  while (n < count && tries++ < 400000) {
    const fen = randomFen(white, black, opts);
    if (!fen) continue;
    const c = legal(fen);
    if (!c || c.isGameOver() || c.inCheck()) continue;
    const ms = mates1(c);
    if (ms.length < 1 || ms.length > 2) continue;
    // avoid trivial positions where every check mates; require some non-mating checks
    const checks = c.moves({ verbose: true }).filter((m) => m.san.includes('+'));
    if (checks.length < 2) continue;
    if (add({ cat: 'mate1', level, fen, accept: ms.map(uci), goal: 'mate' })) n++;
  }
}
genMate1(14, 1, ['q'], ['p', 'p'], { bkRows: [0], bpRows: [1], wkRows: [2, 3, 4, 5, 6, 7] });
genMate1(10, 1, ['r', 'r'], ['p'], { bkRows: [0, 7], bpRows: [1, 2] });
genMate1(10, 2, ['q', 'n', 'p'], ['r', 'p', 'p', 'p'], { bkRows: [0], bpRows: [1], bRows: [0, 1, 2] });
genMate1(8, 2, ['r', 'b', 'n'], ['p', 'p', 'n'], { bkRows: [0, 1] });

// 2) Mate in two
function genMate2(count, level, white, black, opts) {
  let n = 0, tries = 0;
  while (n < count && tries++ < 200000) {
    const fen = randomFen(white, black, opts);
    if (!fen) continue;
    const c = legal(fen);
    if (!c || c.isGameOver() || c.inCheck()) continue;
    if (mates1(c).length) continue;
    const ms = mateIn2Moves(c);
    if (ms.length < 1 || ms.length > 3) continue;
    if (add({ cat: 'mate2', level, fen, accept: ms.map(uci), goal: 'mate2' })) n++;
  }
}
genMate2(8, 3, ['q'], [], { bkRows: [0, 1], wkRows: [2, 3] });
genMate2(6, 3, ['r', 'r'], [], { bkRows: [0, 1, 2] });
genMate2(6, 4, ['q', 'r'], ['p', 'p', 'r'], { bkRows: [0], bpRows: [1, 2] });

// 3) Capture a hanging piece / find the best move
function genMaterial(count, level, cat, white, black, opts, filter) {
  let n = 0, tries = 0;
  while (n < count && tries++ < 200000) {
    const fen = randomFen(white, black, opts);
    if (!fen) continue;
    const c = legal(fen);
    if (!c || c.isGameOver()) continue;
    if (filter && !filter(c)) continue;
    if (cat === 'capture' && !c.moves({ verbose: true }).some((m) => m.captured && VAL[m.captured] >= 300)) continue;
    const base = evalMat(c);
    const sc = scoreMoves(c, 2);
    if (!sc.length) continue;
    const best = sc[0].s;
    const good = sc.filter((x) => x.s >= best - 60);
    if (cat === 'capture' && (best - base < 280 || good.length > 2 || !good.every((g) => g.m.captured))) continue;
    if (cat === 'savequeen') {
      if (best < base - 120 || good.length > 6 || sc[sc.length - 1].s > base - 500) continue;
    }
    if (cat === 'defend') {
      if (!c.inCheck() || good.length > 4 || sc.length < 3 || sc[sc.length - 1].s > best - 250) continue;
    }
    if (best > 90000) continue; // mate puzzles handled elsewhere
    if (add({ cat, level, fen, accept: good.map((g) => uci(g.m)) })) n++;
  }
}
genMaterial(12, 1, 'capture', ['r', 'n'], ['q', 'p', 'b'], {});
genMaterial(8, 2, 'capture', ['b', 'n', 'p', 'p'], ['r', 'n', 'p', 'p'], {});
const queenAttacked = (c) => {
  // white queen attacked by a cheaper black piece
  const t = new Chess(c.fen().replace(' w ', ' b '));
  return t.moves({ verbose: true }).some((m) => m.captured === 'q' && m.piece !== 'q');
};
genMaterial(12, 2, 'savequeen', ['q', 'p', 'p'], ['n', 'b', 'p', 'r'], {}, queenAttacked);
genMaterial(12, 1, 'defend', ['r', 'n', 'p'], ['q', 'r', 'p'], { wkRows: [6, 7] }, (c) => c.inCheck());

// 4) Knight fork
{
  let n = 0, tries = 0;
  while (n < 10 && tries++ < 300000) {
    const fen = randomFen(['n', 'p'], ['q', 'r', 'p'], {});
    if (!fen) continue;
    const c = legal(fen);
    if (!c || c.isGameOver() || c.inCheck()) continue;
    const forks = c.moves({ verbose: true }).filter((m) => {
      if (m.piece !== 'n' || !m.san.includes('+')) return false;
      c.move(m);
      const t = new Chess(c.fen().replace(' b ', ' w ').replace(/ [a-h][36] /, ' - '));
      c.undo();
      return t.moves({ verbose: true }).some((x) => x.from === m.to && (x.captured === 'q' || x.captured === 'r'));
    });
    if (!forks.length) continue;
    const sc = scoreMoves(c, 3);
    if (!sc.length) continue;
    const best = sc[0];
    if (best.m.piece !== 'n' || !best.m.san.includes('+') || best.s - evalMat(c) < 400) continue;
    const good = sc.filter((x) => x.s >= best.s - 60);
    if (good.length > 2) continue;
    if (add({ cat: 'fork', level: 2, fen, accept: good.map((g) => uci(g.m)) })) n++;
  }
}

// 5) Prevent the opponent's mate threat
{
  let n = 0, tries = 0;
  while (n < 10 && tries++ < 60000) {
    const fen = randomFen(['r', 'p', 'p', 'p'], ['q', 'r'], { wkRows: [7], wpRows: [6], bRows: [0, 1, 2, 3, 4] });
    if (!fen) continue;
    const c = legal(fen);
    if (!c || c.isGameOver() || c.inCheck()) continue;
    const t = new Chess(fen.replace(' w ', ' b '));
    if (!mates1(t).length) continue; // black threatens mate
    const safe = [];
    for (const m of c.moves({ verbose: true })) {
      c.move(m);
      const ok = mates1(c).length === 0;
      c.undo();
      if (ok) safe.push(m);
    }
    if (safe.length < 1 || safe.length > 5) continue;
    if (add({ cat: 'prevent', level: 3, fen, accept: safe.map(uci) })) n++;
  }
}

// 6) Predict the opponent's move (multiple choice): black to move threatens mate or wins the queen
{
  let n = 0, tries = 0;
  while (n < 10 && tries++ < 300000) {
    const fen0 = randomFen(['q', 'p', 'p'], ['q', 'r', 'n'], { wkRows: [7], wpRows: [6] });
    if (!fen0) continue;
    const fen = fen0.replace(' w ', ' b ');
    let c;
    try {
      c = new Chess(fen);
      if (new Chess(fen0).inCheck()) continue;
    } catch {
      continue;
    }
    if (c.isGameOver() || c.inCheck()) continue;
    const ms = mates1(c);
    if (ms.length !== 1) continue;
    const others = c.moves({ verbose: true }).filter((m) => m.san !== ms[0].san);
    if (others.length < 3) continue;
    const opts = [ms[0].san];
    while (opts.length < 4) {
      const o = others[ri(others.length)].san;
      if (!opts.includes(o)) opts.push(o);
    }
    const shuffled = opts.map((o) => [rnd(), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    if (add({ cat: 'predict', level: 4, fen, options: shuffled, correct: shuffled.indexOf(ms[0].san), answer: uci(ms[0]) })) n++;
  }
}

const by = {};
for (const p of puzzles) by[p.cat] = (by[p.cat] || 0) + 1;
console.log('Total puzzles:', puzzles.length, by);
writeFileSync(new URL('../src/data/puzzles.json', import.meta.url), JSON.stringify(puzzles));
