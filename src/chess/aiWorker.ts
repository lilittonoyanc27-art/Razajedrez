// Web Worker running the built-in engine so the UI never freezes.
import { bestMove } from './miniEngine';

self.onmessage = (e: MessageEvent<{ id: number; fen: string; depth: number; blunder: number }>) => {
  const { id, fen, depth, blunder } = e.data;
  const m = bestMove(fen, depth, blunder);
  (self as unknown as Worker).postMessage({ id, uci: m ? m.from + m.to + (m.promotion || '') : null });
};
