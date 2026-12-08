import { Chess, type Square } from 'chess.js';
import { useEffect, useMemo, useRef, useState } from 'react';
import { T, Say, type Bi } from '../i18n/T';
import { TopBar, Coach, Options, Victory } from '../components/ui';
import ChessBoard, { type MoveReq } from '../chess/ChessBoard';
import { freeApply } from '../chess/freeMove';
import { LESSONS, type Lesson } from '../data/lessons';
import { store, useProfile } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak, say, speakT, speakSeq } from '../lib/speech';
import type { ScreenProps } from './types';

export default function Academy({ onBack }: ScreenProps) {
  const p = useProfile();
  const [open, setOpen] = useState<number | null>(null);
  if (open !== null) return <LessonView lesson={LESSONS[open]} onBack={() => setOpen(null)} onNext={open < LESSONS.length - 1 ? () => setOpen(open + 1) : undefined} />;
  return (
    <div className="screen">
      <TopBar title={{ es: 'Academia de ajedrez', hy: 'Շախմատի ակադեմիա' }} onBack={onBack} />
      <div className="panel">
        <Coach text={{ es: 'Hola, Raz. Vamos a aprender ajedrez desde cero, paso a paso.', hy: 'Բարև, Ռազ։ Եկ սովորենք շախմատ զրոյից՝ քայլ առ քայլ։' }} />
        <div className="progress-line">
          <T es={`Lecciones completadas: ${p.lessonsDone.length} de 15`} hy={`Ավարտված դասեր՝ ${p.lessonsDone.length}-ը 15-ից`} />
          <div className="rank-bar"><i style={{ width: (p.lessonsDone.length / 15) * 100 + '%' }} /></div>
        </div>
      </div>
      <div className="lesson-grid">
        {LESSONS.map((l, i) => {
          const done = p.lessonsDone.includes(l.id);
          const next = !done && (i === 0 || p.lessonsDone.includes(LESSONS[i - 1].id));
          return (
            <button key={l.id} className={'lesson-card' + (done ? ' done' : '') + (next ? ' next' : '')} onClick={() => setOpen(i)}>
              <span className="lesson-icon">{l.icon}</span>
              <span className="lesson-title"><T t={l.title} /></span>
              <span className="lesson-state">{done ? '✅ ' + (p.lessonScores[l.id] ?? 0) + '/3' : next ? '▶' : ''}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

type Tab = 'teoria' | 'demo' | 'practica' | 'examen';

function LessonView({ lesson, onBack, onNext }: { lesson: Lesson; onBack: () => void; onNext?: () => void }) {
  const [tab, setTab] = useState<Tab>('teoria');
  useEffect(() => setTab('teoria'), [lesson.id]);
  const tabs: { k: Tab; es: string; hy: string }[] = [
    { k: 'teoria', es: 'Teoría', hy: 'Տեսություն' },
    { k: 'demo', es: 'Demostración', hy: 'Ցուցադրություն' },
    { k: 'practica', es: 'Práctica', hy: 'Պրակտիկա' },
    { k: 'examen', es: 'Examen', hy: 'Քննություն' },
  ];
  return (
    <div className="screen">
      <TopBar title={lesson.title} onBack={onBack} />
      <div className="tabs">
        {tabs.map((t, i) => (
          <button key={t.k} className={'tab' + (tab === t.k ? ' on' : '')} onClick={() => setTab(t.k)}>
            {i + 1}. <T es={t.es} hy={t.hy} />
          </button>
        ))}
      </div>
      {tab === 'teoria' && <Theory lesson={lesson} onNext={() => setTab('demo')} />}
      {tab === 'demo' && <Demo key={lesson.id} lesson={lesson} onNext={() => setTab('practica')} />}
      {tab === 'practica' && <PracticeView key={lesson.id} lesson={lesson} onNext={() => setTab('examen')} />}
      {tab === 'examen' && <Exam key={lesson.id} lesson={lesson} onRepeat={() => setTab('teoria')} onNext={onNext} />}
    </div>
  );
}

function Theory({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  return (
    <div className="panel theory">
      <button className="btn small" onClick={() => speakSeq(lesson.theory, { force: true })}>🔊 <T es="Escuchar la lección" hy="Լսել դասը" /></button>
      <ul>
        {lesson.theory.map((t, i) => (
          <li key={i}>
            <T t={t} /> <Say text={t.es} hy={t.hy} small />
          </li>
        ))}
      </ul>
      <button className="btn primary" onClick={onNext}>
        <T es="Ver la demostración" hy="Դիտել ցուցադրությունը" /> →
      </button>
    </div>
  );
}

function Demo({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const steps = lesson.demo.steps;
  const fen = useMemo(() => {
    let f = lesson.demo.fen;
    for (let k = 0; k <= i; k++) if (steps[k]?.move) f = freeApply(f, steps[k].move!);
    return f;
  }, [i, lesson, steps]);
  const step = steps[i];
  useEffect(() => {
    speakT(step.say);
  }, [i, step]);
  useEffect(() => {
    if (!auto) return;
    if (i >= steps.length - 1) {
      setAuto(false);
      return;
    }
    const t = setTimeout(() => setI(i + 1), 2600);
    return () => clearTimeout(t);
  }, [auto, i, steps.length]);
  const lm = step.move ? [step.move.slice(0, 2), step.move.slice(2, 4)] as Square[] : undefined;
  return (
    <div className="lesson-layout">
      <div className="board-area">
        <ChessBoard fen={fen} movable={false} hints={step.hint?.map((s) => ({ sq: s as Square, color: '#33d17a' }))} arrows={step.arrow ? [{ from: step.arrow[0] as Square, to: step.arrow[1] as Square }] : undefined} lastMove={lm} />
      </div>
      <div className="panel side">
        <Coach text={step.say} />
        <div className="row-btns">
          <button className="btn small" disabled={i === 0} onClick={() => setI(i - 1)}>←</button>
          <span className="step-count">{i + 1} / {steps.length}</span>
          <button className="btn small" disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>→</button>
          <button className="btn small" onClick={() => { setI(0); setAuto(true); }}>▶ <T es="Animación" hy="Անիմացիա" /></button>
        </div>
        <button className="btn primary" onClick={onNext}><T es="Ir a la práctica" hy="Անցնել պրակտիկային" /> →</button>
      </div>
    </div>
  );
}

function PracticeView({ lesson, onNext }: { lesson: Lesson; onNext: () => void }) {
  const [idx, setIdx] = useState(0);
  const pr = lesson.practice[idx];
  const [fen, setFen] = useState(pr.fen);
  const [msg, setMsg] = useState<{ t: Bi; mood?: 'good' | 'bad' }>({ t: pr.prompt });
  const [solved, setSolved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [last, setLast] = useState<Square[] | undefined>();
  const timer = useRef<number>();

  useEffect(() => {
    setFen(pr.fen);
    setMsg({ t: pr.prompt });
    setSolved(false);
    setShowHint(false);
    setLast(undefined);
    speakT(pr.prompt);
  }, [idx, pr]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onMove = (m: MoveReq) => {
    if (solved) return false;
    const c = new Chess(fen);
    let mv;
    try {
      mv = c.move({ from: m.from, to: m.to, promotion: m.promotion || 'q' });
    } catch {
      sfx.bad();
      setMsg({ t: { es: 'Ese movimiento no es legal. ' + pr.wrong.es, hy: 'Այդ քայլը թույլատրելի չէ։ ' + pr.wrong.hy }, mood: 'bad' });
      return false;
    }
    const u = m.from + m.to;
    const ok = pr.goal === 'mate' ? c.isCheckmate() : (pr.accept || []).includes(u);
    setFen(c.fen());
    setLast([m.from, m.to]);
    if (ok) {
      sfx.good();
      setSolved(true);
      setMsg({ t: pr.success, mood: 'good' });
      speakT(pr.success);
      store.reward(10, 2);
    } else {
      sfx.bad();
      const stale = c.isStalemate();
      const t = stale ? { es: '¡Ahogado! Eso sería tablas. ' + pr.wrong.es, hy: 'Պատ։ Դա ոչ-ոքի կլիներ։ ' + pr.wrong.hy } : pr.wrong;
      setMsg({ t: { es: 'No es correcto. ' + t.es + ' Inténtalo otra vez.', hy: 'Ճիշտ չէ։ ' + t.hy + ' Փորձիր նորից։' }, mood: 'bad' });
      speak('No es correcto. ' + t.es, { hy: 'Ճիշտ չէ։ ' + t.hy });
      timer.current = window.setTimeout(() => { setFen(pr.fen); setLast(undefined); }, 1200);
    }
    return true;
  };

  const turnColor = fen.split(' ')[1] as 'w' | 'b';
  return (
    <div className="lesson-layout">
      <div className="board-area">
        <ChessBoard fen={fen} onMove={onMove} movable={solved ? false : turnColor} lastMove={last} hints={showHint ? pr.hint?.map((s) => ({ sq: s as Square, color: '#ffd166' })) : undefined} />
      </div>
      <div className="panel side">
        <div className="task-count"><T es={`Ejercicio ${idx + 1} de ${lesson.practice.length}`} hy={`Վարժություն ${idx + 1}՝ ${lesson.practice.length}-ից`} /></div>
        <Coach text={pr.prompt} />
        {msg.t !== pr.prompt && <Coach text={msg.t} mood={msg.mood} />}
        <div className="row-btns">
          {!solved && pr.hint && <button className="btn small" onClick={() => setShowHint(true)}>💡 <T es="Pista" hy="Հուշում" /></button>}
          <button className="btn small" onClick={() => { setFen(pr.fen); setLast(undefined); setSolved(false); setMsg({ t: pr.prompt }); }}>↻ <T es="Repetir" hy="Կրկնել" /></button>
          {solved && idx < lesson.practice.length - 1 && <button className="btn primary small" onClick={() => setIdx(idx + 1)}><T es="Siguiente ejercicio" hy="Հաջորդ վարժությունը" /> →</button>}
          {solved && idx === lesson.practice.length - 1 && <button className="btn primary small" onClick={onNext}><T es="Ir al examen" hy="Անցնել քննությանը" /> →</button>}
        </div>
      </div>
    </div>
  );
}

function Exam({ lesson, onRepeat, onNext }: { lesson: Lesson; onRepeat: () => void; onNext?: () => void }) {
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | undefined>();
  const [done, setDone] = useState(false);
  const [celebrate, setCelebrate] = useState(false);
  const q = lesson.quiz[qi];

  useEffect(() => {
    if (!done) speakT(q.q);
  }, [qi, done, q]);

  const pick = (i: number) => {
    if (picked !== undefined) return;
    setPicked(i);
    if (i === q.correct) {
      sfx.good();
      setScore((s) => s + 1);
      speak('¡Correcto!');
    } else {
      sfx.bad();
      speak('No es correcto. ' + q.explain.es, { hy: 'Ճիշտ չէ։ ' + q.explain.hy });
    }
  };
  const next = () => {
    if (qi < lesson.quiz.length - 1) {
      setQi(qi + 1);
      setPicked(undefined);
    } else {
      setDone(true);
      const pass = score >= 2;
      if (pass) {
        const first = !store.get().lessonsDone.includes(lesson.id);
        store.mutate((s) => {
          if (!s.lessonsDone.includes(lesson.id)) s.lessonsDone = [...s.lessonsDone, lesson.id];
          s.lessonScores = { ...s.lessonScores, [lesson.id]: Math.max(s.lessonScores[lesson.id] || 0, score) };
          s.xp += first ? 100 : 20;
          s.coins += first ? 30 : 5;
        });
        setCelebrate(true);
      }
    }
  };

  if (done) {
    const pass = score >= 2;
    return (
      <div className="panel center">
        <h2><T es={`Resultado: ${score} de ${lesson.quiz.length}`} hy={`Արդյունք՝ ${score}-ը ${lesson.quiz.length}-ից`} /></h2>
        <Coach
          mood={pass ? 'good' : 'bad'}
          text={pass ? { es: '¡Lección superada, Raz! Eres cada vez más fuerte.', hy: 'Դասը հաղթահարված է, Ռազ։ Դու գնալով ավելի ուժեղ ես դառնում։' } : { es: 'Casi lo consigues. Repasa la lección e inténtalo otra vez.', hy: 'Քիչ էր մնում։ Կրկնիր դասը և փորձիր նորից։' }}
        />
        <div className="row-btns center">
          <button className="btn" onClick={onRepeat}>↻ <T es="Repetir la lección" hy="Կրկնել դասը" /></button>
          <button className="btn" onClick={() => { setQi(0); setScore(0); setPicked(undefined); setDone(false); }}>↻ <T es="Repetir el examen" hy="Կրկնել քննությունը" /></button>
          {pass && onNext && <button className="btn primary" onClick={onNext}><T es="Siguiente lección" hy="Հաջորդ դասը" /> →</button>}
        </div>
        {celebrate && <Victory title={{ es: '¡Lección completada!', hy: 'Դասն ավարտված է։' }} subtitle={lesson.title} trophy="🎓" onClose={() => setCelebrate(false)} />}
      </div>
    );
  }

  return (
    <div className="panel quiz">
      <div className="task-count"><T es={`Pregunta ${qi + 1} de ${lesson.quiz.length}`} hy={`Հարց ${qi + 1}՝ ${lesson.quiz.length}-ից`} /></div>
      <h3 className="question"><T t={q.q} /> <Say text={q.q.es} hy={q.q.hy} small /></h3>
      <Options options={q.options} onPick={pick} state={{ picked, correct: q.correct }} />
      {picked !== undefined && (
        <>
          <Coach mood={picked === q.correct ? 'good' : 'bad'} text={picked === q.correct ? { es: '¡Correcto! ' + q.explain.es, hy: 'Ճիշտ է։ ' + q.explain.hy } : { es: 'No es correcto. ' + q.explain.es, hy: 'Ճիշտ չէ։ ' + q.explain.hy }} />
          <button className="btn primary" onClick={next}><T es="Siguiente" hy="Հաջորդը" /> →</button>
        </>
      )}
    </div>
  );
}
