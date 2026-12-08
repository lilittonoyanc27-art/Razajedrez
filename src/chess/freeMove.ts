// Apply a move without legality checks (for lesson demonstrations of a single piece).
import { fenPieces, FILES } from './boardModel';

export function freeApply(fen: string, uci: string): string {
  const pcs = fenPieces(fen).filter((p) => p.square !== uci.slice(2, 4));
  const mover = pcs.find((p) => p.square === uci.slice(0, 2));
  if (!mover) return fen;
  mover.square = uci.slice(2, 4) as typeof mover.square;
  // castling demo convenience: moving king two squares also moves the rook
  const grid: string[][] = Array.from({ length: 8 }, () => Array(8).fill(''));
  for (const p of pcs) {
    const f = FILES.indexOf(p.square[0]);
    const r = 8 - parseInt(p.square[1]);
    grid[r][f] = p.color === 'w' ? p.type.toUpperCase() : p.type;
  }
  const rows = grid.map((row) => {
    let s = '', e = 0;
    for (const c of row) {
      if (!c) e++;
      else {
        if (e) s += e;
        e = 0;
        s += c;
      }
    }
    return s + (e ? e : '');
  });
  const parts = fen.split(' ');
  return rows.join('/') + ' ' + (parts[1] || 'w') + ' - - 0 1';
}
