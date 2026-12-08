// Computer opponent: Stockfish (WASM, in a Web Worker) with a built-in fallback engine.
import MiniWorker from './aiWorker?worker';

export type Level = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

/** Level → Stockfish settings. 1-2 are gentle beginner levels. */
const SF: Record<Level, { skill: number; depth: number; movetime: number }> = {
  1: { skill: 0, depth: 1, movetime: 100 },
  2: { skill: 2, depth: 2, movetime: 150 },
  3: { skill: 5, depth: 4, movetime: 250 },
  4: { skill: 8, depth: 6, movetime: 400 },
  5: { skill: 11, depth: 8, movetime: 600 },
  6: { skill: 14, depth: 10, movetime: 800 },
  7: { skill: 17, depth: 12, movetime: 1000 },
  8: { skill: 20, depth: 15, movetime: 1500 },
};
const MINI: Record<Level, { depth: number; blunder: number }> = {
  1: { depth: 1, blunder: 0.6 },
  2: { depth: 2, blunder: 0.35 },
  3: { depth: 2, blunder: 0.15 },
  4: { depth: 3, blunder: 0.05 },
  5: { depth: 3, blunder: 0 },
  6: { depth: 3, blunder: 0 },
  7: { depth: 4, blunder: 0 },
  8: { depth: 4, blunder: 0 },
};

export const LEVEL_NAMES: Record<Level, { es: string; hy: string }> = {
  1: { es: 'Principiante', hy: 'Սկսնակ' },
  2: { es: 'Principiante +', hy: 'Սկսնակ +' },
  3: { es: 'Intermedio', hy: 'Միջին' },
  4: { es: 'Intermedio +', hy: 'Միջին +' },
  5: { es: 'Avanzado', hy: 'Առաջադեմ' },
  6: { es: 'Avanzado +', hy: 'Առաջադեմ +' },
  7: { es: 'Experto', hy: 'Փորձագետ' },
  8: { es: 'Campeón', hy: 'Չեմպիոն' },
};

let sf: Worker | null = null;
let sfReady: Promise<boolean> | null = null;
let sfFailed = false;
let mini: Worker | null = null;
let reqId = 0;

function initStockfish(): Promise<boolean> {
  if (sfFailed) return Promise.resolve(false);
  if (sfReady) return sfReady;
  sfReady = new Promise<boolean>((resolve) => {
    try {
      // stockfish.js picks stockfish.wasm automatically when WebAssembly is supported (asm.js otherwise)
      sf = new Worker('/engine/stockfish.js');
      const t = setTimeout(() => {
        sfFailed = true;
        resolve(false);
      }, 8000);
      sf.onmessage = (e) => {
        if (String(e.data).includes('uciok')) {
          clearTimeout(t);
          resolve(true);
        }
      };
      sf.onerror = () => {
        clearTimeout(t);
        sfFailed = true;
        resolve(false);
      };
      sf.postMessage('uci');
    } catch {
      sfFailed = true;
      resolve(false);
    }
  });
  return sfReady;
}

export function engineName() {
  return sfFailed ? 'Motor RAZ (integrado)' : 'Stockfish';
}

function miniMove(fen: string, level: Level): Promise<string | null> {
  if (!mini) mini = new MiniWorker();
  const id = ++reqId;
  const { depth, blunder } = MINI[level];
  return new Promise((resolve) => {
    const h = (e: MessageEvent) => {
      if (e.data.id !== id) return;
      mini!.removeEventListener('message', h);
      resolve(e.data.uci);
    };
    mini!.addEventListener('message', h);
    mini!.postMessage({ id, fen, depth, blunder });
  });
}

let busy: Promise<unknown> = Promise.resolve();

/** Returns the computer's move in UCI notation (e.g. "e2e4", "e7e8q"). */
export function getComputerMove(fen: string, level: Level): Promise<string | null> {
  const job = busy.then(async () => {
    const ok = await initStockfish();
    if (!ok || !sf) return miniMove(fen, level);
    const cfg = SF[level];
    // Beginner levels: sometimes play a random-ish move for a human feel
    return new Promise<string | null>((resolve) => {
      const w = sf!;
      const t = setTimeout(() => {
        w.removeEventListener('message', h);
        miniMove(fen, level).then(resolve);
      }, cfg.movetime + 6000);
      const h = (e: MessageEvent) => {
        const line = String(e.data);
        if (line.startsWith('bestmove')) {
          clearTimeout(t);
          w.removeEventListener('message', h);
          const mv = line.split(' ')[1];
          resolve(mv && mv !== '(none)' ? mv : null);
        }
      };
      w.addEventListener('message', h);
      w.postMessage('ucinewgame');
      w.postMessage('setoption name Skill Level value ' + cfg.skill);
      w.postMessage('position fen ' + fen);
      w.postMessage(`go depth ${cfg.depth} movetime ${cfg.movetime}`);
    });
  });
  busy = job.catch(() => null);
  return job;
}

/** Evaluation (centipawns, from White's view) via Stockfish if available, else mini engine score. */
export function evaluateFen(fen: string): Promise<{ cp: number; mate?: number; best?: string }> {
  const job = busy.then(async () => {
    const ok = await initStockfish();
    if (!ok || !sf) {
      const { analyseFast } = await import('./miniEngine');
      const r = analyseFast(fen, 2);
      const side = fen.split(' ')[1] === 'w' ? 1 : -1;
      return { cp: r.length ? r[0].score * side : 0, best: r[0] ? r[0].move.from + r[0].move.to : undefined };
    }
    return new Promise<{ cp: number; mate?: number; best?: string }>((resolve) => {
      const w = sf!;
      let cp = 0;
      let mate: number | undefined;
      const side = fen.split(' ')[1] === 'w' ? 1 : -1;
      const h = (e: MessageEvent) => {
        const line = String(e.data);
        const m = line.match(/score (cp|mate) (-?\d+)/);
        if (m) {
          if (m[1] === 'cp') {
            cp = parseInt(m[2]) * side;
            mate = undefined;
          } else mate = parseInt(m[2]) * side;
        }
        if (line.startsWith('bestmove')) {
          w.removeEventListener('message', h);
          resolve({ cp, mate, best: line.split(' ')[1] });
        }
      };
      w.addEventListener('message', h);
      w.postMessage('setoption name Skill Level value 20');
      w.postMessage('position fen ' + fen);
      w.postMessage('go depth 10 movetime 400');
    });
  });
  busy = job.catch(() => null);
  return job;
}
