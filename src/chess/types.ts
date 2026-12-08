import type { Square } from 'chess.js';

export type Target = { sq: Square; capture?: boolean };
export type Hint = { sq: Square; color?: string };
export type ArrowT = { from: Square; to: Square; color?: string };

export type BoardProps = {
  orientation: 'w' | 'b';
  selected?: Square | null;
  targets?: Target[];
  lastMove?: Square[];
  checkSquare?: Square | null;
  hints?: Hint[];
  arrows?: ArrowT[];
  onSquareClick: (sq: Square, fromDrag?: boolean) => void;
  onDrop: (from: Square, to: Square) => void;
  canDrag?: (sq: Square) => boolean;
};
