// Las damas (Spanish draughts): mandatory maximum capture, flying kings, men capture forward only.
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { T, type Bi } from '../i18n/T';
import { GameFrame, WinOverlay, type Setup } from './common';
import { Coach } from '../components/ui';
import { store, useProfile } from '../lib/storage';
import { webglOK } from '../chess/ChessBoard';

const DamasBoard3D = lazy(() => import('./DamasBoard3D'));
import { sfx } from '../lib/audio';
import { speak } from '../lib/speech';
import type { ScreenProps } from '../screens/types';

type P = '' | 'w' | 'W' | 'b' | 'B';
type Mv = { from: number; path: number[]; caps: number[] };

const owner = (p: P) => (p === 'w' || p === 'W' ? 'w' : p === 'b' || p === 'B' ? 'b' : '');
const isKing = (p: P) => p === 'W' || p === 'B';
const rc = (i: number) => [Math.floor(i / 8), i % 8];
const ix = (r: number, c: number) => (r < 0 || r > 7 || c < 0 || c > 7 ? -1 : r * 8 + c);
const DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

function initial(): P[] {
  const b: P[] = Array(64).fill('');
  for (let r = 0; r < 8; r++)
    for (let c = 0; c < 8; c++) {
      if ((r + c) % 2 !== 1) continue;
      if (r < 3) b[ix(r, c)] = 'b';
      if (r > 4) b[ix(r, c)] = 'w';
    }
  return b;
}

function captures(b: P[], from: number, piece: P, taken: number[]): Mv[] {
  const side = owner(piece);
  const fwd = side === 'w' ? -1 : 1;
  const [r, c] = rc(from);
  const out: Mv[] = [];
  for (const [dr, dc] of DIRS) {
    if (!isKing(piece)) {
      if (dr !== fwd) continue;
      const mid = ix(r + dr, c + dc), land = ix(r + 2 * dr, c + 2 * dc);
      if (mid < 0 || land < 0) continue;
      if (owner(b[mid]) && owner(b[mid]) !== side && !taken.includes(mid) && b[land] === '') {
        const nb = [...b];
        nb[land] = piece;
        nb[from] = '';
        const more = captures(nb, land, piece, [...taken, mid]);
        if (more.length) more.forEach((m) => out.push({ from, path: [land, ...m.path], caps: [mid, ...m.caps] }));
        else out.push({ from, path: [land], caps: [mid] });
      }
    } else {
      let k = 1;
      let rr = r + dr, cc = c + dc;
      while (ix(rr, cc) >= 0 && b[ix(rr, cc)] === '') { rr += dr; cc += dc; k++; }
      const mid = ix(rr, cc);
      if (mid < 0 || owner(b[mid]) === side || !owner(b[mid]) || taken.includes(mid)) continue;
      let lr = rr + dr, lc = cc + dc;
      while (ix(lr, lc) >= 0 && b[ix(lr, lc)] === '') {
        const land = ix(lr, lc);
        const nb = [...b];
        nb[land] = piece;
        nb[from] = '';
        const more = captures(nb, land, piece, [...taken, mid]);
        if (more.length) more.forEach((m) => out.push({ from, path: [land, ...m.path], caps: [mid, ...m.caps] }));
        else out.push({ from, path: [land], caps: [mid] });
        lr += dr; lc += dc;
      }
    }
  }
  return out;
}

export function legalMoves(b: P[], side: 'w' | 'b'): Mv[] {
  let caps: Mv[] = [];
  const simple: Mv[] = [];
  for (let i = 0; i < 64; i++) {
    if (owner(b[i]) !== side) continue;
    caps = caps.concat(captures(b, i, b[i], []));
    const [r, c] = rc(i);
    const fwd = side === 'w' ? -1 : 1;
    for (const [dr, dc] of DIRS) {
      if (!isKing(b[i])) {
        if (dr !== fwd) continue;
        const t = ix(r + dr, c + dc);
        if (t >= 0 && b[t] === '') simple.push({ from: i, path: [t], caps: [] });
      } else {
        let rr = r + dr, cc = c + dc;
        while (ix(rr, cc) >= 0 && b[ix(rr, cc)] === '') {
          simple.push({ from: i, path: [ix(rr, cc)], caps: [] });
          rr += dr; cc += dc;
        }
      }
    }
  }
  if (caps.length) {
    const max = Math.max(...caps.map((m) => m.caps.length));
    return caps.filter((m) => m.caps.length === max);
  }
  return simple;
}

export function apply(b: P[], m: Mv): P[] {
  const nb = [...b];
  let piece = nb[m.from];
  nb[m.from] = '';
  m.caps.forEach((c) => (nb[c] = ''));
  const to = m.path[m.path.length - 1];
  const [r] = rc(to);
  if (piece === 'w' && r === 0) piece = 'W';
  if (piece === 'b' && r === 7) piece = 'B';
  nb[to] = piece;
  return nb;
}

function evalB(b: P[], side: 'w' | 'b') {
  let s = 0;
  b.forEach((p, i) => {
    if (!p) return;
    const [r] = rc(i);
    const v = isKing(p) ? 320 : 100 + (owner(p) === 'w' ? 7 - r : r) * 4;
    s += owner(p) === side ? v : -v;
  });
  return s;
}

function negamax(b: P[], side: 'w' | 'b', d: number, a: number, bt: number): number {
  const ms = legalMoves(b, side);
  if (!ms.length) return -100000 - d;
  if (d === 0) return evalB(b, side);
  const opp = side === 'w' ? 'b' : 'w';
  for (const m of ms) {
    const s = -negamax(apply(b, m), opp, d - 1, -bt, -a);
    if (s >= bt) return bt;
    if (s > a) a = s;
  }
  return a;
}

export function bestMove(b: P[], side: 'w' | 'b', depth: number, noise = 0): Mv | null {
  const ms = legalMoves(b, side);
  if (!ms.length) return null;
  const opp = side === 'w' ? 'b' : 'w';
  const scored = ms.map((m) => ({ m, s: -negamax(apply(b, m), opp, depth - 1, -Infinity, Infinity) + (Math.random() - 0.5) * noise }));
  scored.sort((x, y) => y.s - x.s);
  return scored[0].m;
}

const RULES: Bi[] = [
  { es: 'Se juega en las casillas oscuras de un tablero de 64 casillas. Cada jugador tiene 12 fichas.', hy: 'Խաղում են 64 վանդակով տախտակի մուգ վանդակներում։ Յուրաքանչյուր խաղացող ունի 12 խաղաքար։' },
  { es: 'Las fichas avanzan en diagonal una casilla hacia adelante.', hy: 'Խաղաքարերը շարժվում են անկյունագծով՝ մեկ վանդակ առաջ։' },
  { es: 'Para capturar, se salta sobre una ficha rival a una casilla vacía. Los peones solo capturan hacia adelante.', hy: 'Վերցնելու համար թռչում են մրցակցի խաղաքարի վրայով դեպի դատարկ վանդակ։ Հասարակ խաղաքարերը վերցնում են միայն առաջ։' },
  { es: 'Capturar es obligatorio, y hay que elegir la jugada que captura más fichas.', hy: 'Վերցնելը պարտադիր է, և պետք է ընտրել այն քայլը, որով ամենաշատ խաղաքարն է վերցվում։' },
  { es: 'Si una ficha llega a la última fila, se convierte en dama y puede moverse varias casillas en diagonal, hacia adelante y hacia atrás.', hy: 'Եթե խաղաքարը հասնում է վերջին շարքին, դառնում է դամկա և կարող է անկյունագծով մի քանի վանդակ շարժվել առաջ և հետ։' },
  { es: 'Gana quien captura todas las fichas del rival o lo deja sin movimientos.', hy: 'Հաղթում է նա, ով վերցնում է մրցակցի բոլոր խաղաքարերը կամ զրկում է նրան քայլերից։' },
];

export default function Damas({ onBack }: ScreenProps) {
  return (
    <GameFrame title={{ es: 'Las damas', hy: 'Շաշկի' }} rules={RULES} onBack={onBack} minPlayers={2} maxPlayers={2}>
      {(setup, restart, exit) => <DamasGame setup={setup} restart={restart} exit={exit} />}
    </GameFrame>
  );
}

function DamasGame({ setup, restart, exit }: { setup: Setup; restart: () => void; exit: () => void }) {
  const [board, setBoard] = useState<P[]>(initial);
  const [turn, setTurn] = useState<'w' | 'b'>('w');
  const [sel, setSel] = useState<number | null>(null);
  const [winner, setWinner] = useState<Bi | null>(null);
  const [msg, setMsg] = useState<Bi>({ es: 'Es tu turno. Mueve una ficha.', hy: 'Քո հերթն է։ Շարժիր խաղաքարը։' });
  const [quiet, setQuiet] = useState(0);
  const profile = useProfile();
  const [is3d, setIs3d] = useState(() => profile.settings.view === '3d' && !profile.settings.lite && webglOK());
  const cpu = setup.humans < 2;
  const moves = useMemo(() => legalMoves(board, turn), [board, turn]);
  const hint = useMemo(() => (setup.training && turn === 'w' && !winner ? bestMove(board, 'w', 4) : null), [board, turn, setup.training, winner]);

  const doMove = (m: Mv) => {
    const nb = apply(board, m);
    m.caps.length ? sfx.capture() : sfx.move();
    setBoard(nb);
    setSel(null);
    const nq = m.caps.length || !isKing(board[m.from]) ? 0 : quiet + 1;
    setQuiet(nq);
    const next = turn === 'w' ? 'b' : 'w';
    if (!legalMoves(nb, next).length) {
      const w: Bi = turn === 'w' ? { es: 'RAZ 7', hy: 'RAZ 7' } : cpu ? { es: 'CPU', hy: 'Համակարգիչ' } : { es: 'Jugador 2', hy: 'Խաղացող 2' };
      setWinner(w);
      if (turn === 'w') store.win('damas', 60 + setup.difficulty * 20, 20);
      else store.played('damas');
      return;
    }
    if (nq >= 50) {
      setWinner({ es: 'Nadie (tablas)', hy: 'Ոչ ոք (ոչ-ոքի)' });
      store.played('damas');
      return;
    }
    setTurn(next);
    setMsg(next === 'w' ? { es: 'Es tu turno.', hy: 'Քո հերթն է։' } : cpu ? { es: 'El rival está pensando…', hy: 'Մրցակիցը մտածում է…' } : { es: 'Turno del jugador 2.', hy: 'Խաղացող 2-ի հերթն է։' });
  };

  useEffect(() => {
    if (!cpu || turn !== 'b' || winner) return;
    const t = setTimeout(() => {
      const depth = setup.difficulty === 1 ? 1 : setup.difficulty === 2 ? 3 : 5;
      const m = bestMove(board, 'b', depth, setup.difficulty === 1 ? 250 : 0);
      if (m) doMove(m);
    }, 600);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, board, winner]);

  const click = (i: number) => {
    if (winner || (cpu && turn === 'b')) return;
    if (owner(board[i]) === turn) {
      if (!moves.some((m) => m.from === i)) {
        const mustCap = moves[0]?.caps.length;
        setMsg(mustCap ? { es: '¡Capturar es obligatorio! Elige una ficha que pueda capturar.', hy: 'Վերցնելը պարտադիր է։ Ընտրիր խաղաքար, որը կարող է վերցնել։' } : { es: 'Esa ficha no puede moverse.', hy: 'Այդ խաղաքարը չի կարող շարժվել։' });
        speak(mustCap ? '¡Capturar es obligatorio!' : 'Esa ficha no puede moverse.');
        sfx.bad();
        return;
      }
      setSel(i);
      return;
    }
    if (sel !== null) {
      const m = moves.find((m) => m.from === sel && m.path[m.path.length - 1] === i);
      if (m) doMove(m);
      else {
        sfx.bad();
        setMsg({ es: 'Movimiento no válido. Las fichas van en diagonal.', hy: 'Անվավեր քայլ։ Խաղաքարերը շարժվում են անկյունագծով։' });
      }
    }
  };

  const targets = sel !== null ? moves.filter((m) => m.from === sel).map((m) => m.path[m.path.length - 1]) : [];
  const count = (s: 'w' | 'b') => board.filter((p) => owner(p) === s).length;

  return (
    <div className="bg-layout">
      {is3d ? (
        <div className="damas3d">
          <Suspense fallback={<div className="board-loading">Cargando 3D…</div>}>
            <DamasBoard3D
              board={board}
              selected={sel}
              targets={targets}
              hint={hint && !winner ? [hint.from, hint.path[hint.path.length - 1]] : []}
              movable={!cpu || turn === 'w' ? moves.map((m) => m.from) : []}
              onSquare={click}
              quality={profile.settings.quality}
            />
          </Suspense>
        </div>
      ) : (
      <div className="board3d-wrap">
        <div className="draughts">
          {board.map((p, i) => {
            const [r, c] = rc(i);
            const dark = (r + c) % 2 === 1;
            const canMove = moves.some((m) => m.from === i) && (!cpu || turn === 'w');
            const isHint = hint && (hint.from === i || hint.path[hint.path.length - 1] === i);
            return (
              <div key={i} className={'dsq ' + (dark ? 'dark' : 'light') + (sel === i ? ' sel' : '') + (targets.includes(i) ? ' target' : '') + (isHint ? ' hint' : '')} onClick={() => click(i)}>
                {p && <span className={'disc ' + owner(p) + (isKing(p) ? ' king' : '') + (canMove ? ' movable' : '')}>{isKing(p) ? '♛' : ''}</span>}
              </div>
            );
          })}
        </div>
      </div>
      )}
      <div className="panel side">
        <div className="score-row">
          <span className="disc-mini w" /> RAZ 7: {count('w')} &nbsp; <span className="disc-mini b" /> {cpu ? 'CPU' : 'J2'}: {count('b')}
        </div>
        <Coach text={msg} />
        {hint && <p className="note">💡 <T es="Pista: la jugada marcada en amarillo es buena." hy="Հուշում․ դեղինով նշված քայլը լավն է։" /></p>}
        <div className="row-btns">
          <button className="btn small" onClick={() => setIs3d(!is3d && webglOK())}>{is3d ? '2D' : '3D'}</button>
          <button className="btn small" onClick={restart}>↻ <T es="Reiniciar" hy="Վերսկսել" /></button>
        </div>
      </div>
      {winner && <WinOverlay winner={winner} onAgain={restart} onExit={exit} />}
    </div>
  );
}
