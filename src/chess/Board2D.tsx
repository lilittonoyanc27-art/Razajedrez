// Functional 2D board (lite mode): click-click or drag & drop with mouse / touch.
import { useRef, useState } from 'react';
import type { Square } from 'chess.js';
import { FILES, GLYPH, type PieceInfo } from './boardModel';
import type { BoardProps } from './types';

export default function Board2D(props: BoardProps & { pieces: PieceInfo[] }) {
  const { pieces, orientation, selected, targets, lastMove, checkSquare, hints, onSquareClick, onDrop, canDrag, arrows } = props;
  const ref = useRef<HTMLDivElement>(null);
  const downSelected = useRef(false);
  const [drag, setDrag] = useState<{ from: Square; x: number; y: number; glyph: string; color: string } | null>(null);
  const files = orientation === 'w' ? FILES.split('') : FILES.split('').reverse();
  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const bySq = new Map(pieces.map((p) => [p.square, p]));
  const tmap = new Map((targets || []).map((t) => [t.sq, t]));
  const hmap = new Map((hints || []).map((h) => [h.sq, h]));

  const sqFromPoint = (x: number, y: number): Square | null => {
    const el = ref.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const fi = Math.floor(((x - r.left) / r.width) * 8);
    const ri = Math.floor(((y - r.top) / r.height) * 8);
    if (fi < 0 || fi > 7 || ri < 0 || ri > 7) return null;
    return (files[fi] + ranks[ri]) as Square;
  };

  const pos = (sq: Square) => {
    const fi = files.indexOf(sq[0]);
    const ri = ranks.indexOf(parseInt(sq[1]));
    return { left: fi * 12.5, top: ri * 12.5 };
  };

  return (
    <div
      className="board2d"
      ref={ref}
      onPointerMove={(e) => drag && setDrag({ ...drag, x: e.clientX, y: e.clientY })}
      onPointerUp={(e) => {
        if (!drag) return;
        const sq = sqFromPoint(e.clientX, e.clientY);
        const from = drag.from;
        setDrag(null);
        if (sq && sq !== from) onDrop(from, sq);
      }}
      onPointerLeave={() => setDrag(null)}
    >
      {ranks.map((r) =>
        files.map((f) => {
          const sq = (f + r) as Square;
          const light = (FILES.indexOf(f) + r) % 2 === 0;
          const t = tmap.get(sq);
          const h = hmap.get(sq);
          return (
            <div
              key={sq}
              className={'sq ' + (light ? 'light' : 'dark') + (lastMove?.includes(sq) ? ' last' : '') + (selected === sq ? ' sel' : '') + (checkSquare === sq ? ' check' : '')}
              style={h ? { boxShadow: `inset 0 0 0 100px ${h.color || '#3d7bff'}66` } : undefined}
              onClick={() => onSquareClick(sq)}
            >
              {f === files[0] && <span className="coord r">{r}</span>}
              {r === ranks[7] && <span className="coord f">{f}</span>}
              {t && <span className={t.capture ? 'cap' : 'dot'} />}
            </div>
          );
        })
      )}
      {pieces.map((p) => {
        const { left, top } = pos(p.square);
        const dragging = drag?.from === p.square;
        return (
          <div
            key={p.id}
            className={'pc2d ' + p.color + (dragging ? ' dragging' : '')}
            style={{ left: left + '%', top: top + '%' }}
            onPointerDown={(e) => {
              if (canDrag && canDrag(p.square)) {
                downSelected.current = true;
                (e.target as HTMLElement).releasePointerCapture?.(e.pointerId);
                setDrag({ from: p.square, x: e.clientX, y: e.clientY, glyph: GLYPH[p.color + p.type], color: p.color });
                onSquareClick(p.square, true);
              }
            }}
            onClick={() => {
              // pointerdown already selected this piece; the click that follows must not unselect it
              if (downSelected.current) {
                downSelected.current = false;
                return;
              }
              if (!drag) onSquareClick(p.square);
            }}
          >
            {GLYPH[p.color + p.type]}
          </div>
        );
      })}
      {arrows && arrows.length > 0 && (
        <svg className="arrows" viewBox="0 0 8 8">
          {arrows.map((a, i) => {
            const A = pos(a.from), B = pos(a.to);
            const x1 = A.left / 12.5 + 0.5, y1 = A.top / 12.5 + 0.5, x2 = B.left / 12.5 + 0.5, y2 = B.top / 12.5 + 0.5;
            return (
              <g key={i} stroke={a.color || '#33d17a'} fill={a.color || '#33d17a'} opacity={0.85}>
                <defs>
                  <marker id={'ah' + i} markerWidth="3" markerHeight="3" refX="1.5" refY="1.5" orient="auto">
                    <path d="M0,0 L3,1.5 L0,3 z" />
                  </marker>
                </defs>
                <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={0.14} markerEnd={`url(#ah${i})`} />
              </g>
            );
          })}
        </svg>
      )}
      {drag && (
        <div className={'pc2d floating ' + drag.color} style={{ position: 'fixed', left: drag.x, top: drag.y }}>
          {drag.glyph}
        </div>
      )}
    </div>
  );
}
