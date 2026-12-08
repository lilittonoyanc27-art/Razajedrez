// Full chess game: vs computer or 2 players, clocks, move history, undo, save/resume, post-game analysis.
import { Chess, type Square } from 'chess.js';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import ChessBoard, { type MoveReq } from './ChessBoard';
import { getComputerMove, evaluateFen, engineName, type Level } from './ai';
import { T, type Bi } from '../i18n/T';
import { store } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak, speakT } from '../lib/speech';
import { Coach } from '../components/ui';
import { narrateMove, RAZ, type Mover } from './narrate';
import type { Move } from 'chess.js';

export type GameResult = 'W' | 'L' | 'D';
export type GameEvent = 'start' | 'player-capture' | 'ai-capture' | 'player-check' | 'ai-check' | 'win' | 'lose' | 'draw' | 'thinking' | 'blunder';

type Props = {
  id: string;
  mode: 'ai' | 'pvp';
  level?: Level;
  playerColor?: 'w' | 'b';
  clockSeconds?: number | null;
  increment?: number;
  allowUndo?: boolean;
  opponent?: { name: string; hy?: string; avatar?: ReactNode };
  onEnd?: (r: GameResult, pgn: string) => void;
  onEvent?: (e: GameEvent) => void;
  talk?: Bi | null;
  talkWho?: 'coach' | 'cr7';
};

const fmt = (s: number) => {
  s = Math.max(0, Math.ceil(s));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
};

function endReason(c: Chess): Bi {
  if (c.isCheckmate()) return { es: '¡Jaque mate!', hy: 'Շախ և մատ։' };
  if (c.isStalemate()) return { es: 'Tablas por rey ahogado (pat).', hy: 'Ոչ-ոքի՝ պատի պատճառով։' };
  if (c.isThreefoldRepetition()) return { es: 'Tablas por repetición de la posición.', hy: 'Ոչ-ոքի՝ դիրքի կրկնության պատճառով։' };
  if (c.isInsufficientMaterial()) return { es: 'Tablas por material insuficiente.', hy: 'Ոչ-ոքի՝ անբավարար նյութի պատճառով։' };
  if (c.isDraw()) return { es: 'Tablas por la regla de los cincuenta movimientos.', hy: 'Ոչ-ոքի՝ հիսուն քայլի կանոնով։' };
  return { es: 'Fin de la partida.', hy: 'Պարտիայի ավարտ։' };
}

export default function ChessGame({ id, mode, level = 3, playerColor = 'w', clockSeconds = null, increment = 0, allowUndo = true, opponent, onEnd, onEvent, talk, talkWho = 'coach' }: Props) {
  const saved = store.get().savedChess[id];
  const [askResume, setAskResume] = useState(!!saved);
  const gameRef = useRef(new Chess());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [history, setHistory] = useState<string[]>([]);
  const [lastMove, setLastMove] = useState<Square[] | undefined>();
  const [thinking, setThinking] = useState(false);
  const [over, setOver] = useState<{ result: GameResult; reason: Bi } | null>(null);
  const [clocks, setClocks] = useState({ w: clockSeconds ?? 0, b: clockSeconds ?? 0 });
  const [msg, setMsg] = useState<Bi | null>(null);
  const [analysis, setAnalysis] = useState<{ san: string; ply: number; drop: number; best?: string }[] | null>(null);
  const [analysing, setAnalysing] = useState(false);
  const [orientation, setOrientation] = useState<'w' | 'b'>(playerColor);
  const ended = useRef(false);
  const [narr, setNarr] = useState<Bi | null>(null);

  // Commentary of every move (who, piece, from → to) in Spanish + Armenian, spoken in a queue.
  const comment = (mv: Move, c: Chess) => {
    const who: Mover =
      mode === 'pvp'
        ? mv.color === 'w'
          ? { es: 'El jugador de blancas', hy: 'Սպիտակներով խաղացողը' }
          : { es: 'El jugador de negras', hy: 'Սևերով խաղացողը' }
        : mv.color === playerColor
          ? RAZ
          : { es: !opponent?.name || opponent.name.startsWith('CPU') ? 'El ordenador' : opponent.name, hy: opponent?.hy || (opponent?.name ? opponent.name + '-ը' : 'Համակարգիչը') };
    const b = narrateMove(mv, who, { check: c.inCheck(), mate: c.isCheckmate() });
    setNarr(b);
    speak(b.es, { hy: b.hy, queue: true });
  };
  const onMoveRef = useRef<(m: MoveReq) => boolean | void>(() => false);
  const stableOnMove = useCallback((m: MoveReq) => onMoveRef.current(m), []);

  const g = gameRef.current;
  const turn = g.turn();

  const sync = useCallback(() => {
    const c = gameRef.current;
    setFen(c.fen());
    setHistory(c.history());
    const h = c.history({ verbose: true });
    const lm = h[h.length - 1];
    setLastMove(lm ? [lm.from, lm.to] : undefined);
  }, []);

  const save = useCallback(() => {
    const c = gameRef.current;
    store.mutate((s) => {
      s.savedChess = { ...s.savedChess, [id]: c.isGameOver() ? undefined : { fen: c.fen(), pgn: c.pgn(), meta: { clocks: clocksRef.current } } };
    });
  }, [id]);

  const clocksRef = useRef(clocks);
  clocksRef.current = clocks;

  const finish = useCallback(
    (result: GameResult, reason: Bi) => {
      if (ended.current) return;
      ended.current = true;
      setOver({ result, reason });
      store.mutate((s) => {
        s.savedChess = { ...s.savedChess, [id]: undefined };
      });
      if (result === 'W') sfx.fanfare();
      else if (result === 'L') sfx.bad();
      onEvent?.(result === 'W' ? 'win' : result === 'L' ? 'lose' : 'draw');
      onEnd?.(result, gameRef.current.pgn());
    },
    [id, onEnd, onEvent]
  );

  const checkEnd = useCallback(() => {
    const c = gameRef.current;
    if (!c.isGameOver()) return false;
    const reason = endReason(c);
    if (c.isCheckmate()) {
      const loser = c.turn();
      const result: GameResult = mode === 'pvp' ? (loser === 'b' ? 'W' : 'L') : loser === playerColor ? 'L' : 'W';
      finish(result, reason);
    } else finish('D', reason);
    return true;
  }, [finish, mode, playerColor]);

  // resume / new game
  const startNew = () => {
    gameRef.current = new Chess();
    ended.current = false;
    setOver(null);
    setAnalysis(null);
    setNarr(null);
    setClocks({ w: clockSeconds ?? 0, b: clockSeconds ?? 0 });
    setAskResume(false);
    store.mutate((s) => {
      s.savedChess = { ...s.savedChess, [id]: undefined };
    });
    sync();
    onEvent?.('start');
  };
  const resume = () => {
    try {
      const c = new Chess();
      c.loadPgn(saved!.pgn);
      gameRef.current = c;
      const m = saved!.meta as { clocks?: { w: number; b: number } } | undefined;
      if (m?.clocks && clockSeconds) setClocks(m.clocks);
      sync();
    } catch {
      startNew();
    }
    setAskResume(false);
  };

  useEffect(() => {
    if (!saved) onEvent?.('start');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // computer move
  useEffect(() => {
    if (askResume || over || mode !== 'ai' || turn === playerColor || g.isGameOver()) return;
    let cancelled = false;
    setThinking(true);
    const startFen = g.fen();
    const t0 = performance.now();
    getComputerMove(startFen, level).then((uci) => {
      if (cancelled || gameRef.current.fen() !== startFen) return;
      const wait = Math.max(0, 450 - (performance.now() - t0));
      setTimeout(() => {
        if (cancelled || gameRef.current.fen() !== startFen) return;
        setThinking(false);
        if (!uci) return;
        const c = gameRef.current;
        const mv = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: (uci[4] as 'q') || undefined });
        comment(mv, c);
        if (mv.captured) { sfx.capture(); onEvent?.('ai-capture'); } else sfx.move();
        if (clockSeconds) setClocks((k) => ({ ...k, [mv.color]: k[mv.color as 'w' | 'b'] + increment }));
        if (c.inCheck()) {
          sfx.check();
          onEvent?.('ai-check');
          setMsg({ es: '¡Jaque! Protege a tu rey.', hy: 'Շախ։ Պաշտպանիր արքայիդ։' });
        } else setMsg(null);
        sync();
        if (!checkEnd()) save();
      }, wait);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fen, askResume, over]);

  // clocks
  useEffect(() => {
    if (!clockSeconds || over || askResume || history.length === 0) return;
    const iv = setInterval(() => {
      setClocks((k) => {
        const side = gameRef.current.turn();
        const nk = { ...k, [side]: k[side] - 0.1 };
        if (nk[side] <= 0 && !ended.current) {
          const loser = side;
          const res: GameResult = mode === 'pvp' ? (loser === 'b' ? 'W' : 'L') : loser === playerColor ? 'L' : 'W';
          setTimeout(() => finish(res, { es: 'Se acabó el tiempo.', hy: 'Ժամանակը սպառվեց։' }), 0);
        }
        return nk;
      });
    }, 100);
    return () => clearInterval(iv);
  }, [clockSeconds, over, askResume, history.length, finish, mode, playerColor]);

  const onMove = (m: MoveReq) => {
    if (over || thinking) return false;
    const c = gameRef.current;
    if (mode === 'ai' && c.turn() !== playerColor) return false;
    let mv;
    try {
      mv = c.move({ from: m.from, to: m.to, promotion: m.promotion });
    } catch {
      sfx.bad();
      const inCheck = c.inCheck();
      setMsg(
        inCheck
          ? { es: 'Movimiento ilegal: tu rey está en jaque. Debes protegerlo.', hy: 'Անթույլատրելի քայլ․ արքադ շախի տակ է։ Պետք է պաշտպանես նրան։' }
          : { es: 'Ese movimiento no es legal. Inténtalo otra vez.', hy: 'Այդ քայլը թույլատրելի չէ։ Փորձիր նորից։' }
      );
      return false;
    }
    comment(mv, c);
    if (mv.captured) { sfx.capture(); onEvent?.('player-capture'); } else sfx.move();
    if (clockSeconds) setClocks((k) => ({ ...k, [mv.color]: k[mv.color as 'w' | 'b'] + increment }));
    if (c.inCheck()) {
      sfx.check();
      onEvent?.('player-check');
      setMsg({ es: '¡Jaque!', hy: 'Շախ։' });
    } else setMsg(mode === 'pvp' ? (c.turn() === 'w' ? { es: 'Turno de las blancas.', hy: 'Սպիտակների հերթն է։' } : { es: 'Turno de las negras.', hy: 'Սևերի հերթն է։' }) : null);
    sync();
    if (mode === 'pvp') setOrientation((o) => o); // keep orientation (players can flip manually)
    if (!checkEnd()) save();
    return true;
  };
  onMoveRef.current = onMove;

  const undo = () => {
    const c = gameRef.current;
    if (thinking) return;
    c.undo();
    if (mode === 'ai' && c.turn() !== playerColor) c.undo();
    ended.current = false;
    setOver(null);
    setMsg({ es: 'Movimiento deshecho. Piensa antes de mover.', hy: 'Քայլը չեղարկվեց։ Մտածիր նախքան քայլելը։' });
    sync();
    save();
  };

  const resign = () => {
    if (over) return;
    finish(mode === 'pvp' ? (gameRef.current.turn() === 'w' ? 'L' : 'W') : 'L', { es: 'Abandono.', hy: 'Հանձնվել։' });
  };

  const analyse = async () => {
    setAnalysing(true);
    const moves = gameRef.current.history({ verbose: true });
    const c = new Chess();
    const out: { san: string; ply: number; drop: number; best?: string }[] = [];
    let prev = await evaluateFen(c.fen());
    for (let i = 0; i < moves.length; i++) {
      const mover = c.turn();
      const before = prev;
      c.move(moves[i]);
      const after = await evaluateFen(c.fen());
      const toCp = (e: { cp: number; mate?: number }) => (e.mate !== undefined ? (e.mate > 0 ? 3000 : -3000) : e.cp);
      const drop = (toCp(before) - toCp(after)) * (mover === 'w' ? 1 : -1);
      if (mode === 'pvp' || mover === playerColor) out.push({ san: moves[i].san, ply: i, drop, best: before.best });
      prev = after;
    }
    setAnalysis(out);
    setAnalysing(false);
  };

  const status: Bi = over
    ? over.result === 'W'
      ? { es: '¡Has ganado la partida!', hy: 'Դու հաղթել ես պարտիայում։' }
      : over.result === 'L'
        ? { es: 'Has perdido esta partida. ¡No te rindas!', hy: 'Դու պարտվեցիր այս պարտիայում։ Մի՛ հանձնվիր։' }
        : { es: 'La partida termina en tablas.', hy: 'Պարտիան ավարտվեց ոչ-ոքի։' }
    : thinking
      ? { es: (opponent?.name || 'El ordenador') + ' está pensando…', hy: (opponent?.name || 'Համակարգիչը') + ' մտածում է…' }
      : mode === 'ai'
        ? turn === playerColor
          ? { es: 'Es tu turno.', hy: 'Քո հերթն է։' }
          : { es: 'Turno del rival.', hy: 'Մրցակցի հերթն է։' }
        : turn === 'w'
          ? { es: 'Juegan las blancas.', hy: 'Խաղում են սպիտակները։' }
          : { es: 'Juegan las negras.', hy: 'Խաղում են սևերը։' };

  useEffect(() => {
    if (over) speakT(status, { queue: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over]);

  const movePairs = useMemo(() => {
    const p: [string, string?][] = [];
    for (let i = 0; i < history.length; i += 2) p.push([history[i], history[i + 1]]);
    return p;
  }, [history]);

  const topColor = orientation === 'w' ? 'b' : 'w';

  return (
    <div className="game-layout">
      <div className="game-board-col">
        <div className="player-strip">
          <span className="who">{mode === 'ai' ? opponent?.avatar : null}{mode === 'ai' ? opponent?.name || 'CPU' : topColor === 'w' ? 'Blancas' : 'Negras'}</span>
          {clockSeconds ? <span className={'clock' + (turn === topColor && !over ? ' running' : '') + (clocks[topColor] < 30 ? ' low' : '')}>{fmt(clocks[topColor])}</span> : null}
        </div>
        <div className="board-area">
          <ChessBoard fen={fen} onMove={stableOnMove} movable={over || askResume ? false : mode === 'pvp' ? 'both' : playerColor} orientation={orientation} lastMove={lastMove} />
        </div>
        <div className="player-strip">
          <span className="who">{mode === 'ai' ? 'RAZ 7' : orientation === 'w' ? 'Blancas' : 'Negras'}</span>
          {clockSeconds ? <span className={'clock' + (turn === orientation && !over ? ' running' : '') + (clocks[orientation] < 30 ? ' low' : '')}>{fmt(clocks[orientation])}</span> : null}
        </div>
      </div>
      <aside className="game-side">
        <div className={'status' + (over ? ' over ' + over.result : '')}>
          <T t={status} />
          {over && <div className="reason"><T t={over.reason} /></div>}
        </div>
        {narr && (
          <div className="move-comment" key={narr.es}>
            <span className="mc-ico">🎙️</span>
            <div>
              <div className="mc-es"><T t={narr} /></div>
              <div className="mc-hy">{narr.hy}</div>
            </div>
          </div>
        )}
        {talk && <Coach text={talk} who={talkWho} />}
        {msg && !over && <Coach text={msg} who="coach" mood={msg.es.includes('ilegal') || msg.es.includes('legal') ? 'bad' : undefined} />}
        <div className="row-btns">
          {allowUndo && <button className="btn small" onClick={undo} disabled={history.length === 0 || thinking}>↶ <T es="Deshacer" hy="Չեղարկել" /></button>}
          <button className="btn small" onClick={() => setOrientation((o) => (o === 'w' ? 'b' : 'w'))}>⇅ <T es="Girar" hy="Շրջել" /></button>
          {!over && <button className="btn small danger" onClick={resign}>🏳 <T es="Abandonar" hy="Հանձնվել" /></button>}
          {over && <button className="btn small primary" onClick={startNew}>↻ <T es="Nueva partida" hy="Նոր պարտիա" /></button>}
        </div>
        <div className="history">
          <h4><T es="Historial de movimientos" hy="Քայլերի պատմություն" /></h4>
          <ol>
            {movePairs.map((p, i) => (
              <li key={i}>
                <span>{p[0]}</span>
                <span>{p[1] || ''}</span>
              </li>
            ))}
          </ol>
        </div>
        {over && history.length > 1 && !analysis && (
          <button className="btn small" onClick={analyse} disabled={analysing}>
            🔍 {analysing ? <T es="Analizando…" hy="Վերլուծում եմ…" /> : <T es="Analizar la partida" hy="Վերլուծել պարտիան" />}
          </button>
        )}
        {analysis && (
          <div className="analysis">
            <h4><T es="Análisis de la partida" hy="Պարտիայի վերլուծություն" /></h4>
            {analysis.filter((a) => a.drop > 120).length === 0 && <p><T es="¡Muy bien! No hay errores graves." hy="Շատ լավ։ Լուրջ սխալներ չկան։" /></p>}
            <ul>
              {analysis.map((a) =>
                a.drop > 120 ? (
                  <li key={a.ply} className={a.drop > 300 ? 'blunder' : 'mistake'}>
                    <b>{Math.floor(a.ply / 2) + 1}{a.ply % 2 ? '…' : '.'} {a.san}</b>{' '}
                    {a.drop > 300 ? <T es="Error grave" hy="Կոպիտ սխալ" /> : <T es="Imprecisión" hy="Անճշտություն" />}
                    {a.best && <> · <T es="Mejor jugada:" hy="Լավագույն քայլը՝" /> {a.best}</>}
                  </li>
                ) : null
              )}
            </ul>
            <small>{engineName()}</small>
          </div>
        )}
      </aside>
      {askResume && (
        <div className="modal">
          <div className="modal-box">
            <h3><T es="Tienes una partida sin terminar." hy="Դու ունես չավարտված պարտիա։" /></h3>
            <div className="row-btns">
              <button className="btn primary" onClick={resume}><T es="Continuar partida" hy="Շարունակել պարտիան" /></button>
              <button className="btn" onClick={startNew}><T es="Nueva partida" hy="Նոր պարտիա" /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
