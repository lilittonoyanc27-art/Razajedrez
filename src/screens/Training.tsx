import { Chess, type Square } from 'chess.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { T, Say, type Bi } from '../i18n/T';
import { TopBar, Coach, Options } from '../components/ui';
import ChessBoard, { type MoveReq } from '../chess/ChessBoard';
import PUZZLES_RAW from '../data/puzzles.json';
import { STRATEGY } from '../data/strategy';
import { store, useProfile } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak, speakT } from '../lib/speech';
import type { ScreenProps } from './types';

type RawPuzzle = { id: string; cat: string; level: number; fen: string; accept?: string[]; goal?: string; options?: string[]; correct?: number; answer?: string };
type Puzzle = RawPuzzle | { id: string; cat: 'strategy'; level: number; s: (typeof STRATEGY)[number] };

const ALL: Puzzle[] = [
  ...(PUZZLES_RAW as RawPuzzle[]),
  ...STRATEGY.map((s, i) => ({ id: 'strategy-' + i, cat: 'strategy' as const, level: s.level, s })),
];

const LEVELS: { n: number; es: string; hy: string }[] = [
  { n: 1, es: 'Principiante', hy: 'Սկսնակ' },
  { n: 2, es: 'Intermedio', hy: 'Միջին' },
  { n: 3, es: 'Avanzado', hy: 'Առաջադեմ' },
  { n: 4, es: 'Experto', hy: 'Փորձագետ' },
];

const PROMPT: Record<string, Bi> = {
  mate1: { es: 'Raz, encuentra el mate en un movimiento.', hy: 'Ռազ, գտիր մատը մեկ քայլով։' },
  mate2: { es: 'Raz, encuentra el mate en dos movimientos.', hy: 'Ռազ, գտիր մատը երկու քայլով։' },
  capture: { es: 'Captura la pieza del adversario. Encuentra la mejor jugada.', hy: 'Վերցրու մրցակցի խաղաքարը։ Գտիր լավագույն քայլը։' },
  savequeen: { es: '¡Tu dama está atacada! Salva a la dama.', hy: 'Քո թագուհին հարձակման տակ է։ Փրկիր թագուհուն։' },
  defend: { es: '¡Jaque! Protege a tu rey sin perder material.', hy: 'Շախ։ Պաշտպանիր արքայիդ՝ առանց նյութ կորցնելու։' },
  fork: { es: 'Encuentra el doble ataque con el caballo.', hy: 'Գտիր կրկնակի հարվածը ձիով։' },
  prevent: { es: 'Tu rival amenaza mate. Evita el ataque del adversario.', hy: 'Մրցակիցդ մատ է սպառնում։ Կանխիր մրցակցի հարձակումը։' },
  predict: { es: 'Juegan las negras. Predice la siguiente jugada: ¿qué movimiento da mate?', hy: 'Խաղում են սևերը։ Գուշակիր հաջորդ քայլը․ ո՞ր քայլն է մատ տալիս։' },
  strategy: { es: 'Elige la mejor estrategia.', hy: 'Ընտրիր լավագույն ռազմավարությունը։' },
};

const WRONG: Record<string, Bi> = {
  mate1: { es: 'Eso no es mate: el rey negro todavía puede escapar o defenderse. Busca un jaque que le quite todas las casillas.', hy: 'Դա մատ չէ․ սև արքան դեռ կարող է փախչել կամ պաշտպանվել։ Փնտրիր շախ, որը կխլի բոլոր վանդակները։' },
  mate2: { es: 'Con esa jugada el rival puede defenderse. Busca una jugada que obligue al mate.', hy: 'Այդ քայլից հետո մրցակիցը կարող է պաշտպանվել։ Փնտրիր քայլ, որը անխուսափելիորեն մատի կհանգեցնի։' },
  capture: { es: 'Hay una jugada mejor. Busca una pieza rival sin defensa.', hy: 'Կա ավելի լավ քայլ։ Փնտրիր մրցակցի անպաշտպան խաղաքար։' },
  savequeen: { es: 'Así pierdes la dama. Llévala a una casilla segura o captura al atacante.', hy: 'Այդպես կկորցնես թագուհուն։ Տար այն ապահով վանդակ կամ վերցրու հարձակվողին։' },
  defend: { es: 'Esa defensa pierde material. Recuerda: mover el rey, tapar o capturar.', hy: 'Այդ պաշտպանությունը նյութ է կորցնում։ Հիշիր․ տեղափոխել արքային, փակել կամ վերցնել։' },
  fork: { es: 'Busca una casilla donde el caballo dé jaque y ataque otra pieza a la vez.', hy: 'Փնտրիր վանդակ, որտեղից ձին շախ կտա և միաժամանակ կհարձակվի մեկ այլ խաղաքարի վրա։' },
  prevent: { es: 'Después de esa jugada el rival da mate. Mira qué casilla quiere usar.', hy: 'Այդ քայլից հետո մրցակիցը մատ է տալիս։ Նայիր, թե որ վանդակն է ուզում օգտագործել։' },
};

const COACH_LINES: Bi[] = [
  { es: 'Piensa antes de mover.', hy: 'Մտածիր նախքան քայլելը։' },
  { es: 'Mira todas las piezas del rival.', hy: 'Նայիր մրցակցի բոլոր խաղաքարերին։' },
  { es: 'Busca jaques, capturas y amenazas.', hy: 'Փնտրիր շախեր, վերցնումներ և սպառնալիքներ։' },
];

export default function Training({ onBack }: ScreenProps) {
  const p = useProfile();
  const [level, setLevel] = useState<number | null>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const list = useMemo(() => ALL.filter((x) => x.level === level), [level]);

  if (level !== null && current !== null) {
    const pz = list[current];
    return (
      <div className="screen">
        <TopBar title={{ es: 'Entrenamiento', hy: 'Մարզում' }} onBack={() => setCurrent(null)} />
        <PuzzleView
          key={pz.id}
          pz={pz}
          index={current}
          total={list.length}
          onNext={() => setCurrent((current + 1) % list.length)}
          onPrev={() => setCurrent((current - 1 + list.length) % list.length)}
        />
      </div>
    );
  }

  return (
    <div className="screen">
      <TopBar title={{ es: 'Entrenamiento', hy: 'Մարզում' }} onBack={level ? () => setLevel(null) : onBack} />
      <div className="panel">
        <Coach text={{ es: `Hola, Raz. Tienes ${ALL.length} problemas de ajedrez. ¡Vamos a entrenar!`, hy: `Բարև, Ռազ։ Դու ունես ${ALL.length} շախմատային խնդիր։ Եկ մարզվենք։` }} />
        <div className="progress-line">
          <T es={`Resueltos: ${p.puzzlesSolved.length} de ${ALL.length}`} hy={`Լուծված՝ ${p.puzzlesSolved.length}-ը ${ALL.length}-ից`} />
          <div className="rank-bar"><i style={{ width: (p.puzzlesSolved.length / ALL.length) * 100 + '%' }} /></div>
        </div>
      </div>
      {!level ? (
        <div className="menu-grid">
          {LEVELS.map((l) => {
            const n = ALL.filter((x) => x.level === l.n);
            const s = n.filter((x) => p.puzzlesSolved.includes(x.id)).length;
            return (
              <button key={l.n} className="menu-card big" onClick={() => setLevel(l.n)}>
                <span className="menu-icon">{'⭐'.repeat(l.n)}</span>
                <span className="menu-title"><T es={l.es} hy={l.hy} /></span>
                <span className="menu-desc"><T es={`${s} de ${n.length} resueltos`} hy={`${s}-ը ${n.length}-ից լուծված`} /></span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="puzzle-grid">
          {list.map((pz, i) => (
            <button key={pz.id} className={'puzzle-btn' + (p.puzzlesSolved.includes(pz.id) ? ' solved' : '')} onClick={() => setCurrent(i)} title={pz.cat}>
              <span>{i + 1}</span>
              <small>{({ mate1: '#1', mate2: '#2', capture: 'x', savequeen: '♕', defend: '♔', fork: '♘', prevent: '🛡', predict: '?', strategy: '🧠' } as Record<string, string>)[pz.cat]}</small>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PuzzleView({ pz, index, total, onNext, onPrev }: { pz: Puzzle; index: number; total: number; onNext: () => void; onPrev: () => void }) {
  const solvedBefore = store.get().puzzlesSolved.includes(pz.id);
  const prompt = PROMPT[pz.cat];
  const [msg, setMsg] = useState<{ t: Bi; mood?: 'good' | 'bad' } | null>(null);
  const [solved, setSolved] = useState(false);
  const [wrongs, setWrongs] = useState(0);
  const [hint, setHint] = useState(false);
  const [picked, setPicked] = useState<number | undefined>();
  const raw = pz.cat === 'strategy' ? null : (pz as RawPuzzle);
  const [fen, setFen] = useState(raw?.fen || '');
  const [phase, setPhase] = useState(0); // mate2: 0 first move, 1 waiting reply, 2 final move
  const [last, setLast] = useState<Square[] | undefined>();
  const timer = useRef<number>();
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    speakT(prompt);
  }, [prompt]);

  const win = () => {
    setSolved(true);
    sfx.good();
    const t = { es: '¡Excelente jugada, Raz!', hy: 'Հիանալի քայլ, Ռազ։' };
    setMsg({ t, mood: 'good' });
    speakT(t);
    if (!solvedBefore) {
      store.mutate((s) => {
        if (!s.puzzlesSolved.includes(pz.id)) s.puzzlesSolved = [...s.puzzlesSolved, pz.id];
        s.xp += 15 + pz.level * 10;
        s.coins += 3 + pz.level * 2;
      });
    }
  };
  const fail = (t: Bi) => {
    sfx.bad();
    setWrongs((w) => w + 1);
    setMsg({ t: { es: t.es + ' Inténtalo otra vez.', hy: t.hy + ' Փորձիր նորից։' }, mood: 'bad' });
    speakT(t);
  };

  const onMove = (m: MoveReq) => {
    if (!raw || solved || phase === 1) return false;
    const c = new Chess(fen);
    let mv;
    try {
      mv = c.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' });
    } catch {
      fail(c.inCheck() ? { es: 'Movimiento ilegal: tu rey está en jaque.', hy: 'Անթույլատրելի քայլ․ քո արքան շախի տակ է։' } : { es: 'Ese movimiento no es legal.', hy: 'Այդ քայլը թույլատրելի չէ։' });
      return false;
    }
    const u = m.from + m.to + (mv.promotion || '');
    const accepted = (raw.accept || []).some((a) => a === u || a.slice(0, 4) === u.slice(0, 4));
    setFen(c.fen());
    setLast([m.from, m.to]);

    if (raw.cat === 'mate2') {
      if (phase === 0) {
        if (!accepted) {
          fail(WRONG.mate2);
          timer.current = window.setTimeout(() => { setFen(raw.fen); setLast(undefined); }, 1100);
          return true;
        }
        setPhase(1);
        setMsg({ t: { es: 'Buena jugada. Ahora responde el rival…', hy: 'Լավ քայլ։ Հիմա պատասխանում է մրցակիցը…' } });
        // opponent picks the defence that leaves the fewest mates
        const replies = c.moves({ verbose: true });
        let best = replies[0], bestN = Infinity;
        for (const r of replies) {
          c.move(r);
          const n = c.moves({ verbose: true }).filter((x) => { c.move(x); const k = c.isCheckmate(); c.undo(); return k; }).length;
          c.undo();
          if (n < bestN) { bestN = n; best = r; }
        }
        timer.current = window.setTimeout(() => {
          c.move(best);
          sfx.move();
          setFen(c.fen());
          setLast([best.from, best.to]);
          setPhase(2);
          setMsg({ t: { es: 'Ahora, ¡da jaque mate!', hy: 'Իսկ հիմա՝ մատ տուր։' } });
        }, 700);
        return true;
      }
      if (c.isCheckmate()) win();
      else {
        fail(WRONG.mate1);
        const before = fen;
        timer.current = window.setTimeout(() => { setFen(before); setLast(undefined); }, 1100);
      }
      return true;
    }

    const ok = raw.goal === 'mate' ? c.isCheckmate() : accepted;
    if (ok) win();
    else {
      fail(c.isStalemate() ? { es: '¡Ahogado! Eso sería tablas.', hy: 'Պատ։ Դա ոչ-ոքի կլիներ։' } : WRONG[raw.cat] || WRONG.capture);
      timer.current = window.setTimeout(() => { setFen(raw.fen); setLast(undefined); }, 1100);
    }
    return true;
  };

  const reset = () => {
    if (!raw) return;
    setFen(raw.fen);
    setPhase(0);
    setSolved(false);
    setMsg(null);
    setLast(undefined);
    setPicked(undefined);
  };

  const sol = raw?.accept?.[0] || raw?.answer;
  const levelName = LEVELS[pz.level - 1];

  return (
    <div className="lesson-layout">
      {raw && (
        <div className="board-area">
          <ChessBoard
            fen={fen}
            onMove={onMove}
            movable={raw.cat === 'predict' || solved ? false : 'w'}
            lastMove={last}
            hints={hint && sol ? [{ sq: sol.slice(0, 2) as Square, color: '#ffd166' }] : undefined}
            arrows={wrongs >= 3 && sol && !solved ? [{ from: sol.slice(0, 2) as Square, to: sol.slice(2, 4) as Square, color: '#ffd166' }] : undefined}
          />
        </div>
      )}
      <div className={'panel side' + (raw ? '' : ' wide')}>
        <div className="task-count">
          <T es={`Problema ${index + 1} de ${total}`} hy={`Խնդիր ${index + 1}՝ ${total}-ից`} /> · <T es={levelName.es} hy={levelName.hy} /> {solvedBefore && '✅'}
        </div>
        <Coach text={prompt} />
        {!msg && <Coach text={COACH_LINES[index % COACH_LINES.length]} />}
        {msg && <Coach text={msg.t} mood={msg.mood} />}

        {pz.cat === 'predict' && raw?.options && (
          <Options
            options={raw.options.map((o) => ({ es: o, hy: o }))}
            state={{ picked, correct: raw.correct }}
            onPick={(i) => {
              if (picked !== undefined) return;
              setPicked(i);
              if (i === raw.correct) {
                const c = new Chess(raw.fen);
                const a = raw.answer!;
                c.move({ from: a.slice(0, 2), to: a.slice(2, 4), promotion: 'q' });
                setFen(c.fen());
                setLast([a.slice(0, 2) as Square, a.slice(2, 4) as Square]);
                win();
              } else {
                fail({ es: 'Esa jugada no da mate. Busca el jaque que no tiene defensa.', hy: 'Այդ քայլը մատ չի տալիս։ Փնտրիր այն շախը, որից պաշտպանություն չկա։' });
                timer.current = window.setTimeout(() => setPicked(undefined), 1500);
              }
            }}
          />
        )}
        {pz.cat === 'strategy' && 's' in pz && (
          <>
            <h3 className="question"><T t={pz.s.q} /> <Say text={pz.s.q.es} hy={pz.s.q.hy} small /></h3>
            <Options
              options={pz.s.options}
              state={{ picked, correct: pz.s.correct }}
              onPick={(i) => {
                if (picked !== undefined && picked === pz.s.correct) return;
                setPicked(i);
                if (i === pz.s.correct) {
                  win();
                  setMsg({ t: { es: '¡Correcto! ' + pz.s.explain.es, hy: 'Ճիշտ է։ ' + pz.s.explain.hy }, mood: 'good' });
                } else {
                  fail(pz.s.explain);
                  timer.current = window.setTimeout(() => setPicked(undefined), 1500);
                }
              }}
            />
          </>
        )}

        <div className="row-btns">
          {raw && !solved && raw.cat !== 'predict' && <button className="btn small" onClick={() => setHint(true)}>💡 <T es="Pista" hy="Հուշում" /></button>}
          {raw && <button className="btn small" onClick={reset}>↻ <T es="Reiniciar" hy="Վերսկսել" /></button>}
          <button className="btn small" onClick={onPrev}>← <T es="Anterior" hy="Նախորդը" /></button>
          <button className={'btn small' + (solved ? ' primary' : '')} onClick={onNext}><T es="Siguiente problema" hy="Հաջորդ խնդիրը" /> →</button>
        </div>
        {wrongs >= 3 && !solved && raw && (
          <p className="note"><T es="La flecha amarilla muestra una buena jugada." hy="Դեղին սլաքը ցույց է տալիս լավ քայլ։" /></p>
        )}
      </div>
    </div>
  );
}
