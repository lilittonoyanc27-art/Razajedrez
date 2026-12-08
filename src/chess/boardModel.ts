// Shared board model: pieces with stable ids so moves can be animated in 2D and 3D.
import { Chess, type Square } from 'chess.js';

export type PieceInfo = { id: string; type: 'p' | 'n' | 'b' | 'r' | 'q' | 'k'; color: 'w' | 'b'; square: Square };

export const FILES = 'abcdefgh';

export function fenPieces(fen: string): Omit<PieceInfo, 'id'>[] {
  const out: Omit<PieceInfo, 'id'>[] = [];
  const rows = fen.split(' ')[0].split('/');
  rows.forEach((row, ri) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += parseInt(ch);
      else {
        const color = ch === ch.toUpperCase() ? 'w' : 'b';
        out.push({ type: ch.toLowerCase() as PieceInfo['type'], color, square: (FILES[f] + (8 - ri)) as Square });
        f++;
      }
    }
  });
  return out;
}

let counter = 0;

/** Match new FEN pieces to previous pieces to keep ids (for smooth animation). */
export function trackPieces(prev: PieceInfo[], fen: string): PieceInfo[] {
  const next = fenPieces(fen);
  const used = new Set<string>();
  const result: (PieceInfo | null)[] = next.map(() => null);
  // 1) same square, same piece
  next.forEach((n, i) => {
    const p = prev.find((p) => !used.has(p.id) && p.square === n.square && p.type === n.type && p.color === n.color);
    if (p) {
      used.add(p.id);
      result[i] = { ...n, id: p.id };
    }
  });
  // 2) moved pieces: nearest unused of same kind
  const dist = (a: Square, b: Square) => Math.abs(FILES.indexOf(a[0]) - FILES.indexOf(b[0])) + Math.abs(+a[1] - +b[1]);
  next.forEach((n, i) => {
    if (result[i]) return;
    let best: PieceInfo | null = null;
    for (const p of prev) {
      if (used.has(p.id) || p.type !== n.type || p.color !== n.color) continue;
      if (!best || dist(p.square, n.square) < dist(best.square, n.square)) best = p;
    }
    if (best) {
      used.add(best.id);
      result[i] = { ...n, id: best.id };
    } else result[i] = { ...n, id: 'p' + ++counter };
  });
  return result as PieceInfo[];
}

export function squareToXZ(sq: Square): [number, number] {
  const f = FILES.indexOf(sq[0]);
  const r = parseInt(sq[1]) - 1;
  return [f - 3.5, 3.5 - r];
}

export function xzToSquare(x: number, z: number): Square | null {
  const f = Math.round(x + 3.5);
  const r = Math.round(3.5 - z);
  if (f < 0 || f > 7 || r < 0 || r > 7) return null;
  return (FILES[f] + (r + 1)) as Square;
}

export function isLight(sq: Square) {
  const f = FILES.indexOf(sq[0]);
  const r = parseInt(sq[1]) - 1;
  return (f + r) % 2 === 1;
}

export function kingInCheckSquare(fen: string): Square | null {
  try {
    const c = new Chess(fen);
    if (!c.inCheck()) return null;
    const t = c.turn();
    for (const row of c.board()) for (const p of row) if (p && p.type === 'k' && p.color === t) return p.square;
  } catch {
    /* custom positions may be invalid for chess.js; ignore */
  }
  return null;
}

export const GLYPH: Record<string, string> = {
  wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙',
  bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟',
};

export const PIECE_NAMES: Record<string, { es: string; hy: string }> = {
  k: { es: 'el rey', hy: 'արքան' },
  q: { es: 'la dama', hy: 'թագուհին' },
  r: { es: 'la torre', hy: 'նավակը' },
  b: { es: 'el alfil', hy: 'փիղը' },
  n: { es: 'el caballo', hy: 'ձին' },
  p: { es: 'el peón', hy: 'զինվորը' },
};
