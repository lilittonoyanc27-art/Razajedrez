// Board wrapper: legal-move highlighting, selection, drag & drop, promotion, 2D/3D switch.
import { Chess, type Square } from 'chess.js';
import { lazy, memo, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { kingInCheckSquare, trackPieces, type PieceInfo } from './boardModel';
import Board2D from './Board2D';
import type { ArrowT, Hint, Target } from './types';
import { useProfile, store } from '../lib/storage';
import { T } from '../i18n/T';

const Board3D = lazy(() => import('./Board3D'));

export type MoveReq = { from: Square; to: Square; promotion?: 'q' | 'r' | 'b' | 'n' };

type Props = {
  fen: string;
  onMove?: (m: MoveReq) => boolean | void;
  movable?: 'w' | 'b' | 'both' | false;
  orientation?: 'w' | 'b';
  hints?: Hint[];
  arrows?: ArrowT[];
  lastMove?: Square[];
  showTargets?: boolean;
  height?: string;
};

let webglCache: boolean | null = null;
/**
 * Can this device draw the 3D scenes? (three.js needs WebGL 2.)
 * Checked ONCE and the test context is released right away: browsers allow only ~16 live
 * WebGL contexts and drop the oldest one — which used to be the game board itself.
 */
export function webglOK() {
  if (webglCache !== null) return webglCache;
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2');
    webglCache = !!gl;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    webglCache = false;
  }
  return webglCache;
}

function ChessBoardImpl({ fen, onMove, movable = 'w', orientation = 'w', hints, arrows, lastMove, showTargets = true }: Props) {
  const profile = useProfile();
  // The view only changes when the player presses 2D/3D — never automatically.
  const view = profile.settings.view === '3d' && !profile.settings.lite && webglOK() ? '3d' : '2d';
  // If the GPU drops the 3D context and it doesn't come back by itself, rebuild the 3D board (still 3D).
  const [glKey, setGlKey] = useState(0);
  const onContextLost = () => setGlKey((k) => k + 1);
  const [selected, setSelected] = useState<Square | null>(null);
  const [promo, setPromo] = useState<{ from: Square; to: Square; color: 'w' | 'b' } | null>(null);
  const prevPieces = useRef<PieceInfo[]>([]);
  const pieces = useMemo(() => {
    const p = trackPieces(prevPieces.current, fen);
    prevPieces.current = p;
    return p;
  }, [fen]);

  useEffect(() => setSelected(null), [fen]);

  const game = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return null;
    }
  }, [fen]);

  const turn = game?.turn() ?? 'w';
  const mayMove = (color: 'w' | 'b') => movable === 'both' ? color === turn : movable === color && color === turn;

  const targets: Target[] = useMemo(() => {
    if (!selected || !game || !showTargets) return [];
    return game.moves({ square: selected, verbose: true }).map((m) => ({ sq: m.to, capture: !!m.captured }));
  }, [selected, game, showTargets]);

  const pieceAt = (sq: Square) => pieces.find((p) => p.square === sq);

  const attempt = (from: Square, to: Square) => {
    if (!game || !onMove) return;
    const moves = game.moves({ square: from, verbose: true }).filter((m) => m.to === to);
    if (!moves.length) {
      // let the caller react to illegal attempts (e.g. coach explanations)
      onMove({ from, to });
      setSelected(null);
      return;
    }
    if (moves.some((m) => m.promotion)) {
      setPromo({ from, to, color: game.turn() });
      return;
    }
    onMove({ from, to });
    setSelected(null);
  };

  const onSquareClick = (sq: Square, fromDrag?: boolean) => {
    if (!movable || !onMove) return;
    const p = pieceAt(sq);
    if (selected && selected !== sq) {
      if (p && mayMove(p.color) && p.color === pieceAt(selected)?.color) {
        setSelected(sq);
        return;
      }
      attempt(selected, sq);
      return;
    }
    if (p && mayMove(p.color)) setSelected(fromDrag ? sq : selected === sq ? null : sq);
  };

  const onDrop = (from: Square, to: Square) => attempt(from, to);
  const canDrag = (sq: Square) => {
    const p = pieceAt(sq);
    return !!movable && !!onMove && !!p && mayMove(p.color);
  };

  const common = {
    pieces,
    orientation,
    selected,
    targets,
    lastMove,
    checkSquare: kingInCheckSquare(fen),
    hints,
    arrows,
    onSquareClick,
    onDrop,
    canDrag,
  };

  return (
    <div className={'board-wrap ' + view}>
      {view === '3d' ? (
        <Suspense fallback={<div className="board-loading">Cargando 3D…</div>}>
          <Board3D key={glKey} {...common} quality={profile.settings.quality} onContextLost={onContextLost} />
        </Suspense>
      ) : (
        <Board2D {...common} />
      )}
      <div className="board-tools">
        <button
          className="chip"
          onClick={() => {
            store.settings({ view: view === '3d' ? '2d' : '3d', lite: false });
          }}
          title="2D / 3D"
        >
          {view === '3d' ? '2D' : '3D'}
        </button>
      </div>
      {promo && (
        <div className="promo">
          <div className="promo-box">
            <T es="Elige la nueva pieza" hy="Ընտրիր նոր խաղաքարը" />
            <div className="promo-row">
              {(['q', 'r', 'b', 'n'] as const).map((k) => (
                <button
                  key={k}
                  className="promo-btn"
                  onClick={() => {
                    onMove?.({ from: promo.from, to: promo.to, promotion: k });
                    setPromo(null);
                    setSelected(null);
                  }}
                >
                  <span className="glyph">{({ q: '♕', r: '♖', b: '♗', n: '♘' } as const)[k]}</span>
                  <T t={{ q: { es: 'Dama', hy: 'Թագուհի' }, r: { es: 'Torre', hy: 'Նավակ' }, b: { es: 'Alfil', hy: 'Փիղ' }, n: { es: 'Caballo', hy: 'Ձի' } }[k]} />
                </button>
              ))}
            </div>
            <button className="btn small ghost" onClick={() => setPromo(null)}>✕</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Memoised: parents with ticking clocks don't re-render the (heavy) 3D board 10×/s. */
const ChessBoard = memo(ChessBoardImpl);
export default ChessBoard;
