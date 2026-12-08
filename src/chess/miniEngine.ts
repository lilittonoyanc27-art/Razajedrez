// Small built-in alpha-beta engine (fallback when Stockfish is unavailable, and for quick tactical checks).
import { Chess, type Move, type Square } from 'chess.js';

const VAL: Record<string, number> = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// Piece-square tables (white perspective, a8..h8 first row)
const PST: Record<string, number[]> = {
  p: [0,0,0,0,0,0,0,0,50,50,50,50,50,50,50,50,10,10,20,30,30,20,10,10,5,5,10,25,25,10,5,5,0,0,0,20,20,0,0,0,5,-5,-10,0,0,-10,-5,5,5,10,10,-20,-20,10,10,5,0,0,0,0,0,0,0,0],
  n: [-50,-40,-30,-30,-30,-30,-40,-50,-40,-20,0,0,0,0,-20,-40,-30,0,10,15,15,10,0,-30,-30,5,15,20,20,15,5,-30,-30,0,15,20,20,15,0,-30,-30,5,10,15,15,10,5,-30,-40,-20,0,5,5,0,-20,-40,-50,-40,-30,-30,-30,-30,-40,-50],
  b: [-20,-10,-10,-10,-10,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,10,10,5,0,-10,-10,5,5,10,10,5,5,-10,-10,0,10,10,10,10,0,-10,-10,10,10,10,10,10,10,-10,-10,5,0,0,0,0,5,-10,-20,-10,-10,-10,-10,-10,-10,-20],
  r: [0,0,0,0,0,0,0,0,5,10,10,10,10,10,10,5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,-5,0,0,0,0,0,0,-5,0,0,0,5,5,0,0,0],
  q: [-20,-10,-10,-5,-5,-10,-10,-20,-10,0,0,0,0,0,0,-10,-10,0,5,5,5,5,0,-10,-5,0,5,5,5,5,0,-5,0,0,5,5,5,5,0,-5,-10,5,5,5,5,5,0,-10,-10,0,5,0,0,0,0,-10,-20,-10,-10,-5,-5,-10,-10,-20],
  k: [-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-30,-40,-40,-50,-50,-40,-40,-30,-20,-30,-30,-40,-40,-30,-30,-20,-10,-20,-20,-20,-20,-20,-20,-10,20,20,0,0,0,0,20,20,20,30,10,0,0,10,30,20],
};

export function evaluate(c: Chess): number {
  // positive = good for side to move
  if (c.isCheckmate()) return -100000;
  if (c.isDraw()) return 0;
  let s = 0;
  const b = c.board();
  for (let r = 0; r < 8; r++)
    for (let f = 0; f < 8; f++) {
      const p = b[r][f];
      if (!p) continue;
      const idx = p.color === 'w' ? r * 8 + f : (7 - r) * 8 + f;
      const v = VAL[p.type] + PST[p.type][idx];
      s += p.color === 'w' ? v : -v;
    }
  return c.turn() === 'w' ? s : -s;
}

export function material(c: Chess, color: 'w' | 'b'): number {
  let s = 0;
  for (const row of c.board()) for (const p of row) if (p) s += (p.color === color ? 1 : -1) * VAL[p.type];
  return s;
}

function order(moves: Move[]) {
  return moves.sort((a, b) => {
    const sa = (a.captured ? 10 * VAL[a.captured] - VAL[a.piece] : 0) + (a.promotion ? 800 : 0) + (a.san.includes('+') ? 50 : 0);
    const sb = (b.captured ? 10 * VAL[b.captured] - VAL[b.piece] : 0) + (b.promotion ? 800 : 0) + (b.san.includes('+') ? 50 : 0);
    return sb - sa;
  });
}

let nodes = 0;

function quiesce(c: Chess, alpha: number, beta: number, depth: number): number {
  nodes++;
  const stand = evaluate(c);
  if (depth <= 0) return stand;
  if (stand >= beta) return beta;
  if (alpha < stand) alpha = stand;
  const caps = order(c.moves({ verbose: true }).filter((m) => m.captured || m.promotion));
  for (const m of caps) {
    c.move(m);
    const sc = -quiesce(c, -beta, -alpha, depth - 1);
    c.undo();
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

function search(c: Chess, depth: number, alpha: number, beta: number, ply: number): number {
  nodes++;
  if (c.isCheckmate()) return -100000 + ply;
  if (c.isDraw()) return 0;
  if (depth <= 0) return quiesce(c, alpha, beta, 4);
  const moves = order(c.moves({ verbose: true }));
  for (const m of moves) {
    c.move(m);
    const sc = -search(c, depth - 1, -beta, -alpha, ply + 1);
    c.undo();
    if (sc >= beta) return beta;
    if (sc > alpha) alpha = sc;
  }
  return alpha;
}

export type Scored = { move: Move; score: number };

/** Returns all root moves scored (best first). */
export function analyse(fen: string, depth: number): Scored[] {
  const c = new Chess(fen);
  nodes = 0;
  const moves = order(c.moves({ verbose: true }));
  const out: Scored[] = [];
  for (const m of moves) {
    c.move(m);
    const sc = -search(c, depth - 1, -Infinity, Infinity, 1);
    c.undo();
    out.push({ move: m, score: sc });
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Best move with optional randomness (0 = best, higher = weaker). */
export function bestMove(fen: string, depth: number, blunder = 0): Move | null {
  const c = new Chess(fen);
  const moves = c.moves({ verbose: true });
  if (!moves.length) return null;
  if (blunder >= 1) return moves[Math.floor(Math.random() * moves.length)];
  const scored = analyseFast(fen, depth);
  if (blunder > 0 && Math.random() < blunder && scored.length > 1) {
    const k = Math.min(scored.length - 1, 1 + Math.floor(Math.random() * 3));
    return scored[k].move;
  }
  // choose among equal-best randomly
  const top = scored.filter((s) => s.score >= scored[0].score - 5);
  return top[Math.floor(Math.random() * top.length)].move;
}

/** Root search with alpha-beta window (faster than full analyse). */
export function analyseFast(fen: string, depth: number): Scored[] {
  const c = new Chess(fen);
  const moves = order(c.moves({ verbose: true }));
  const out: Scored[] = [];
  let alpha = -Infinity;
  for (const m of moves) {
    c.move(m);
    const sc = -search(c, depth - 1, -Infinity, -alpha + 1, 1);
    c.undo();
    out.push({ move: m, score: sc });
    if (sc > alpha) alpha = sc;
  }
  return out.sort((a, b) => b.score - a.score);
}

/** Moves that give mate in one. */
export function mateInOne(fen: string): Move[] {
  const c = new Chess(fen);
  return c.moves({ verbose: true }).filter((m) => {
    c.move(m);
    const ok = c.isCheckmate();
    c.undo();
    return ok;
  });
}

export const sq = (s: string) => s as Square;
