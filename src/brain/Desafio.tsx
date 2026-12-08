// Desafío intelectual: 15 mini-games. A wrong answer never ends the game.
import { useEffect, useMemo, useState } from 'react';
import { T, Say, type Bi } from '../i18n/T';
import { TopBar, Coach, Options, shuffle } from '../components/ui';
import { CHESSQ, DEFINITIONS, FOOTBALL, GEO, GRAMMAR, LOGIC, MEMORY_PAIRS, ODD, RIDDLES, SYNANT, WORDS, type Q } from '../data/brain';
import { store, useProfile } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak, speakT, useQuizMode } from '../lib/speech';
import type { ScreenProps } from '../screens/types';

const NUM_ES = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
const NUM_HY = ['զրո', 'մեկ', 'երկու', 'երեք', 'չորս', 'հինգ', 'վեց', 'յոթ', 'ութ', 'ինը', 'տասը', 'տասնմեկ', 'տասներկու'];

function mathQs(): Q[] {
  const out: Q[] = [];
  for (let i = 0; i < 10; i++) {
    const kind = i % 4;
    let a = 2 + Math.floor(Math.random() * 11), c = 2 + Math.floor(Math.random() * 11);
    let ans: number, es: string, hy: string;
    if (kind === 0) { ans = a + c; es = `¿Cuánto es ${NUM_ES[a] ?? a} más ${NUM_ES[c] ?? c}?`; hy = `Որքա՞ն է ${NUM_HY[a] ?? a} գումարած ${NUM_HY[c] ?? c}։`; }
    else if (kind === 1) { if (c > a) [a, c] = [c, a]; ans = a - c; es = `¿Cuánto es ${NUM_ES[a] ?? a} menos ${NUM_ES[c] ?? c}?`; hy = `Որքա՞ն է ${NUM_HY[a] ?? a} հանած ${NUM_HY[c] ?? c}։`; }
    else if (kind === 2) { ans = a * c; es = `¿Cuánto es ${NUM_ES[a] ?? a} por ${NUM_ES[c] ?? c}?`; hy = `Որքա՞ն է ${NUM_HY[a] ?? a} բազմապատկած ${NUM_HY[c] ?? c}-ով։`; }
    else { ans = a; const p = a * c; es = `¿Cuánto es ${p} entre ${NUM_ES[c] ?? c}?`; hy = `Որքա՞ն է ${p} բաժանած ${NUM_HY[c] ?? c}-ի։`; }
    const opts = new Set([ans]);
    while (opts.size < 4) opts.add(Math.max(0, ans + Math.floor(Math.random() * 11) - 5));
    const list = shuffle([...opts]);
    out.push({ q: { es, hy }, options: list.map((x) => ({ es: String(x), hy: String(x) })), correct: list.indexOf(ans) });
  }
  return out;
}

function patternQs(): Q[] {
  const out: Q[] = [];
  for (let i = 0; i < 8; i++) {
    const start = 1 + Math.floor(Math.random() * 9);
    const step = 2 + Math.floor(Math.random() * 6);
    const geo = i % 3 === 2;
    const seq = Array.from({ length: 5 }, (_, k) => (geo ? start * Math.pow(2, k) : start + step * k));
    const ans = seq[4];
    const opts = new Set([ans]);
    while (opts.size < 4) opts.add(ans + (Math.floor(Math.random() * 7) - 3) * (geo ? start : 1) || ans + 1);
    const list = shuffle([...opts]);
    out.push({
      q: { es: `¿Qué número sigue? ${seq.slice(0, 4).join(', ')}, …`, hy: `Ո՞ր թիվն է հաջորդում։ ${seq.slice(0, 4).join(', ')}, …` },
      options: list.map((x) => ({ es: String(x), hy: String(x) })),
      correct: list.indexOf(ans),
      explain: geo ? { es: 'Cada número es el doble del anterior.', hy: 'Յուրաքանչյուր թիվ նախորդի կրկնապատիկն է։' } : { es: `Se suma ${step} cada vez.`, hy: `Ամեն անգամ ավելացվում է ${step}։` },
    });
  }
  return out;
}

type Game = { id: string; icon: string; title: Bi; kind: 'quiz' | 'memory' | 'maze' | 'words' | 'speed'; bank?: () => Q[] };

const GAMES: Game[] = [
  { id: 'logica', icon: '🧩', title: { es: 'Problemas de lógica', hy: 'Տրամաբանական խնդիրներ' }, kind: 'quiz', bank: () => shuffle(LOGIC) },
  { id: 'mates', icon: '➗', title: { es: 'Competición de matemáticas', hy: 'Մաթեմատիկական մրցույթ' }, kind: 'quiz', bank: mathQs },
  { id: 'adivinanzas', icon: '❓', title: { es: 'Adivinanzas españolas', hy: 'Իսպանական հանելուկներ' }, kind: 'quiz', bank: () => shuffle(RIDDLES) },
  { id: 'patrones', icon: '🔢', title: { es: 'Encuentra el patrón', hy: 'Գտիր օրինաչափությունը' }, kind: 'quiz', bank: patternQs },
  { id: 'memoria', icon: '🃏', title: { es: 'Juego de memoria', hy: 'Հիշողության խաղ' }, kind: 'memory' },
  { id: 'geografia', icon: '🌍', title: { es: 'Concurso de geografía', hy: 'Աշխարհագրական վիկտորինա' }, kind: 'quiz', bank: () => shuffle(GEO) },
  { id: 'futbol', icon: '⚽', title: { es: 'Concurso de fútbol', hy: 'Ֆուտբոլային վիկտորինա' }, kind: 'quiz', bank: () => shuffle(FOOTBALL) },
  { id: 'ajedrez', icon: '♞', title: { es: 'Concurso de ajedrez', hy: 'Շախմատային վիկտորինա' }, kind: 'quiz', bank: () => shuffle(CHESSQ) },
  { id: 'laberinto', icon: '🌀', title: { es: 'Laberintos', hy: 'Լաբիրինթոսներ' }, kind: 'maze' },
  { id: 'palabras', icon: '🔤', title: { es: 'Forma palabras en español', hy: 'Կազմիր իսպաներեն բառեր' }, kind: 'words' },
  { id: 'definicion', icon: '💬', title: { es: 'Adivina la palabra', hy: 'Գուշակիր բառը' }, kind: 'quiz', bank: () => shuffle(DEFINITIONS) },
  { id: 'intruso', icon: '🕵️', title: { es: 'Encuentra el intruso', hy: 'Գտիր ավելորդը' }, kind: 'quiz', bank: () => shuffle(ODD) },
  { id: 'sinonimos', icon: '↔️', title: { es: 'Sinónimos y antónimos', hy: 'Հոմանիշներ և հականիշներ' }, kind: 'quiz', bank: () => shuffle(SYNANT) },
  { id: 'gramatica', icon: '📝', title: { es: 'Competición de gramática', hy: 'Քերականական մրցույթ' }, kind: 'quiz', bank: () => shuffle(GRAMMAR) },
  { id: 'rapido', icon: '⚡', title: { es: 'Preguntas rápidas', hy: 'Արագ հարցեր' }, kind: 'speed' },
];

export default function Desafio({ onBack }: ScreenProps) {
  useQuizMode();
  const p = useProfile();
  const [g, setG] = useState<Game | null>(null);
  if (g)
    return (
      <div className="screen">
        <TopBar title={g.title} onBack={() => setG(null)} />
        {g.kind === 'quiz' && <QuizGame id={g.id} questions={g.bank!()} />}
        {g.kind === 'speed' && <SpeedGame />}
        {g.kind === 'memory' && <MemoryGame />}
        {g.kind === 'maze' && <MazeGame />}
        {g.kind === 'words' && <WordsGame />}
      </div>
    );
  return (
    <div className="screen">
      <TopBar title={{ es: 'Desafío intelectual', hy: 'Ինտելեկտուալ մրցույթ' }} onBack={onBack} />
      <div className="menu-grid">
        {GAMES.map((x) => (
          <button key={x.id} className="menu-card" onClick={() => setG(x)}>
            <span className="menu-icon">{x.icon}</span>
            <span className="menu-title"><T t={x.title} /></span>
            <span className="menu-desc"><T es={'Récord: ' + (p.brain[x.id] || 0)} hy={'Ռեկորդ՝ ' + (p.brain[x.id] || 0)} /></span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function QuizGame({ id, questions, onDone }: { id: string; questions: Q[]; onDone?: (score: number) => void }) {
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<number | undefined>();
  const [done, setDone] = useState(false);
  const [firstTry, setFirstTry] = useState(true);
  const q = questions[i];
  useEffect(() => {
    if (q && !done) speakT(q.q);
  }, [i, done, q]);

  const pick = (k: number) => {
    if (picked === q.correct) return;
    setPicked(k);
    if (k === q.correct) {
      sfx.good();
      if (firstTry) setScore((s) => s + 1);
      speak('¡Correcto!');
    } else {
      sfx.bad();
      setFirstTry(false);
      speak('No es correcto. Inténtalo otra vez.');
    }
  };
  const next = () => {
    if (i < questions.length - 1) {
      setI(i + 1);
      setPicked(undefined);
      setFirstTry(true);
    } else {
      setDone(true);
      store.brainScore(id, score);
      onDone?.(score);
    }
  };
  if (done)
    return (
      <div className="panel center">
        <h2 className="gold-text"><T es={`Puntuación: ${score} de ${questions.length}`} hy={`Միավորներ՝ ${score}-ը ${questions.length}-ից`} /></h2>
        <Coach mood="good" text={score >= questions.length * 0.7 ? { es: '¡Mente de campeón, Raz!', hy: 'Չեմպիոնի միտք, Ռազ։' } : { es: '¡Bien hecho! Practica otra vez para mejorar.', hy: 'Լավ է։ Կրկին պարապիր՝ ավելի լավ արդյունքի համար։' }} />
        <button className="btn primary" onClick={() => { setI(0); setScore(0); setPicked(undefined); setDone(false); setFirstTry(true); }}>↻ <T es="Jugar otra vez" hy="Կրկին խաղալ" /></button>
      </div>
    );
  return (
    <div className="panel quiz">
      <div className="task-count"><T es={`Pregunta ${i + 1} de ${questions.length}`} hy={`Հարց ${i + 1}՝ ${questions.length}-ից`} /> · ⭐ {score}</div>
      <h3 className="question"><T t={q.q} /> <Say text={q.q.es} hy={q.q.hy} small /></h3>
      <Options options={q.options} onPick={pick} state={{ picked, correct: q.correct }} />
      {picked !== undefined && picked !== q.correct && (
        <Coach mood="bad" text={{ es: 'No es correcto. ' + (q.explain?.es ?? '') + ' Inténtalo otra vez.', hy: 'Ճիշտ չէ։ ' + (q.explain?.hy ?? '') + ' Փորձիր նորից։' }} />
      )}
      {picked === q.correct && (
        <>
          <Coach mood="good" text={{ es: '¡Correcto! ' + (q.explain?.es ?? ''), hy: 'Ճիշտ է։ ' + (q.explain?.hy ?? '') }} />
          <button className="btn primary" onClick={next}><T es="Siguiente" hy="Հաջորդը" /> →</button>
        </>
      )}
    </div>
  );
}

function SpeedGame() {
  const pool = useMemo(() => shuffle([...LOGIC, ...GEO, ...FOOTBALL, ...CHESSQ, ...DEFINITIONS, ...SYNANT, ...mathQs()]), []);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(60);
  const [started, setStarted] = useState(false);
  const [flash, setFlash] = useState<'good' | 'bad' | null>(null);
  useEffect(() => {
    if (!started || time <= 0) return;
    const t = setTimeout(() => setTime((x) => x - 1), 1000);
    if (time === 1) store.brainScore('rapido', score);
    return () => clearTimeout(t);
  }, [started, time, score]);
  if (!started)
    return (
      <div className="panel center">
        <Coach text={{ es: 'Tienes 60 segundos. Responde todas las preguntas que puedas. ¡Rápido!', hy: 'Ունես 60 վայրկյան։ Պատասխանիր որքան հնարավոր է շատ հարցերի։ Արագ։' }} />
        <button className="btn primary big" onClick={() => setStarted(true)}>⚡ <T es="Empezar" hy="Սկսել" /></button>
      </div>
    );
  if (time <= 0)
    return (
      <div className="panel center">
        <h2 className="gold-text"><T es={`¡Tiempo! Respuestas correctas: ${score}`} hy={`Ժամանակն ավարտվեց։ Ճիշտ պատասխաններ՝ ${score}`} /></h2>
        <button className="btn primary" onClick={() => { setI(0); setScore(0); setTime(60); }}>↻ <T es="Otra vez" hy="Կրկին" /></button>
      </div>
    );
  const q = pool[i % pool.length];
  return (
    <div className={'panel quiz' + (flash ? ' flash-' + flash : '')}>
      <div className="task-count">⏱ {time}s · ⭐ {score}</div>
      <h3 className="question"><T t={q.q} /></h3>
      <Options
        options={q.options}
        onPick={(k) => {
          if (k === q.correct) { sfx.good(); setScore((s) => s + 1); setFlash('good'); }
          else { sfx.bad(); setFlash('bad'); }
          setTimeout(() => setFlash(null), 300);
          setI((x) => x + 1);
        }}
      />
    </div>
  );
}

function MemoryGame() {
  const make = () => shuffle(MEMORY_PAIRS.slice(0, 8).flatMap((p, k) => [{ k, face: p.emoji, word: false, p }, { k, face: p.es, word: true, p }])).map((c, i) => ({ ...c, id: i }));
  const [cards, setCards] = useState(make);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const flip = (id: number) => {
    if (open.length === 2 || open.includes(id) || found.includes(cards[id].k)) return;
    const no = [...open, id];
    setOpen(no);
    sfx.click();
    if (cards[id].word) speakT(cards[id].p);
    if (no.length === 2) {
      setMoves((m) => m + 1);
      const [a, b2] = no.map((x) => cards[x]);
      if (a.k === b2.k) {
        sfx.good();
        const nf = [...found, a.k];
        setFound(nf);
        setOpen([]);
        if (nf.length === 8) store.brainScore('memoria', Math.max(1, 20 - Math.max(0, moves + 1 - 8)));
      } else setTimeout(() => setOpen([]), 900);
    }
  };
  return (
    <div className="panel center">
      <Coach text={{ es: 'Encuentra las parejas: la imagen y su palabra en español.', hy: 'Գտիր զույգերը՝ նկարը և նրա իսպաներեն բառը։' }} />
      <div className="memory-grid">
        {cards.map((c) => {
          const shown = open.includes(c.id) || found.includes(c.k);
          return (
            <button key={c.id} className={'mem-card' + (shown ? ' shown' : '') + (found.includes(c.k) ? ' found' : '')} onClick={() => flip(c.id)}>
              {shown ? (c.word ? <T es={c.p.es} hy={c.p.hy} /> : <span className="mem-emoji">{c.face}</span>) : '?'}
            </button>
          );
        })}
      </div>
      <p><T es={`Intentos: ${moves} · Parejas: ${found.length} de 8`} hy={`Փորձեր՝ ${moves} · Զույգեր՝ ${found.length}-ը 8-ից`} /></p>
      {found.length === 8 && <button className="btn primary" onClick={() => { setCards(make()); setFound([]); setMoves(0); }}>↻ <T es="Jugar otra vez" hy="Կրկին խաղալ" /></button>}
    </div>
  );
}

function genMaze(w: number, h: number) {
  // walls[y][x] = {n,e,s,w}
  const cells = Array.from({ length: h }, () => Array.from({ length: w }, () => ({ n: true, e: true, s: true, w: true, v: false })));
  const stack: [number, number][] = [[0, 0]];
  cells[0][0].v = true;
  while (stack.length) {
    const [x, y] = stack[stack.length - 1];
    const nb = ([[0, -1, 'n', 's'], [1, 0, 'e', 'w'], [0, 1, 's', 'n'], [-1, 0, 'w', 'e']] as const).filter(([dx, dy]) => cells[y + dy]?.[x + dx] && !cells[y + dy][x + dx].v);
    if (!nb.length) { stack.pop(); continue; }
    const [dx, dy, a, b2] = nb[Math.floor(Math.random() * nb.length)];
    cells[y][x][a] = false;
    cells[y + dy][x + dx][b2] = false;
    cells[y + dy][x + dx].v = true;
    stack.push([x + dx, y + dy]);
  }
  return cells;
}

function MazeGame() {
  const [size, setSize] = useState(7);
  const [maze, setMaze] = useState(() => genMaze(7, 7));
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [steps, setSteps] = useState(0);
  const [won, setWon] = useState(false);
  const DIRS: Record<string, { d: [number, number]; wall: 'n' | 'e' | 's' | 'w'; es: string; hy: string }> = {
    up: { d: [0, -1], wall: 'n', es: 'arriba', hy: 'վերև' },
    right: { d: [1, 0], wall: 'e', es: 'derecha', hy: 'աջ' },
    down: { d: [0, 1], wall: 's', es: 'abajo', hy: 'ներքև' },
    left: { d: [-1, 0], wall: 'w', es: 'izquierda', hy: 'ձախ' },
  };
  const move = (k: string) => {
    if (won) return;
    const { d, wall } = DIRS[k];
    const [x, y] = pos;
    if (maze[y][x][wall]) { sfx.bad(); return; }
    const np: [number, number] = [x + d[0], y + d[1]];
    setPos(np);
    setSteps((s) => s + 1);
    sfx.click();
    if (np[0] === size - 1 && np[1] === size - 1) {
      setWon(true);
      sfx.good();
      speak('¡Has salido del laberinto!');
      store.brainScore('laberinto', size);
    }
  };
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const m: Record<string, string> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
      if (m[e.key]) { e.preventDefault(); move(m[e.key]); }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  });
  const next = (s: number) => { setSize(s); setMaze(genMaze(s, s)); setPos([0, 0]); setSteps(0); setWon(false); };
  return (
    <div className="panel center">
      <Coach text={{ es: 'Lleva el balón ⚽ hasta la portería 🥅. Usa las flechas: arriba, abajo, izquierda, derecha.', hy: 'Գնդակը ⚽ հասցրու դարպաս 🥅։ Օգտագործիր սլաքները՝ վերև, ներքև, ձախ, աջ։' }} />
      <div className="maze" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {maze.map((row, y) =>
          row.map((c, x) => (
            <div key={x + '-' + y} className="maze-cell" style={{ borderTop: c.n ? '3px solid var(--gold)' : '3px solid transparent', borderRight: c.e ? '3px solid var(--gold)' : '3px solid transparent', borderBottom: c.s ? '3px solid var(--gold)' : '3px solid transparent', borderLeft: c.w ? '3px solid var(--gold)' : '3px solid transparent' }}>
              {pos[0] === x && pos[1] === y ? '⚽' : x === size - 1 && y === size - 1 ? '🥅' : ''}
            </div>
          ))
        )}
      </div>
      <div className="dpad">
        <span />
        <button className="btn" onClick={() => move('up')}>↑ <T es="Arriba" hy="Վերև" /></button>
        <span />
        <button className="btn" onClick={() => move('left')}>← <T es="Izquierda" hy="Ձախ" /></button>
        <button className="btn" onClick={() => move('down')}>↓ <T es="Abajo" hy="Ներքև" /></button>
        <button className="btn" onClick={() => move('right')}><T es="Derecha" hy="Աջ" /> →</button>
      </div>
      <p><T es={`Pasos: ${steps}`} hy={`Քայլեր՝ ${steps}`} /></p>
      {won && (
        <>
          <Coach mood="good" text={{ es: '¡Gol! Has salido del laberinto.', hy: 'Գոլ։ Դու դուրս եկար լաբիրինթոսից։' }} />
          <button className="btn primary" onClick={() => next(Math.min(14, size + 2))}><T es="Laberinto más grande" hy="Ավելի մեծ լաբիրինթոս" /> →</button>
        </>
      )}
    </div>
  );
}

function WordsGame() {
  const list = useMemo(() => shuffle(WORDS), []);
  const [i, setI] = useState(0);
  const w = list[i % list.length];
  const [letters, setLetters] = useState<{ ch: string; id: number; used: boolean }[]>([]);
  const [built, setBuilt] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [state, setState] = useState<'play' | 'ok' | 'bad'>('play');
  useEffect(() => {
    let sh = shuffle(w.word.split(''));
    if (sh.join('') === w.word && w.word.length > 1) sh = sh.reverse();
    setLetters(sh.map((ch, id) => ({ ch, id, used: false })));
    setBuilt([]);
    setState('play');
  }, [w]);
  const tap = (id: number) => {
    if (state === 'ok') return;
    const nb = [...built, id];
    setBuilt(nb);
    sfx.click();
    if (nb.length === w.word.length) {
      const word = nb.map((k) => letters[k].ch).join('');
      if (word === w.word) {
        setState('ok');
        sfx.good();
        speak(w.word.toLowerCase());
        setScore((s) => s + 1);
        store.brainScore('palabras', score + 1);
      } else {
        setState('bad');
        sfx.bad();
        setTimeout(() => { setBuilt([]); setState('play'); }, 900);
      }
    }
  };
  return (
    <div className="panel center">
      <div className="task-count">⭐ {score}</div>
      <div className="word-emoji">{w.emoji}</div>
      <Coach text={w.hint} />
      <div className="word-slots">
        {w.word.split('').map((_, k) => (
          <span key={k} className={'slot ' + state}>{built[k] !== undefined ? letters[built[k]].ch : ''}</span>
        ))}
      </div>
      <div className="letters">
        {letters.map((l) => (
          <button key={l.id} className="letter" disabled={built.includes(l.id)} onClick={() => tap(l.id)}>{l.ch}</button>
        ))}
      </div>
      <div className="row-btns center">
        <button className="btn small" onClick={() => setBuilt(built.slice(0, -1))}>⌫</button>
        {state === 'ok' && <button className="btn primary" onClick={() => setI(i + 1)}><T es="Siguiente palabra" hy="Հաջորդ բառը" /> →</button>}
        {state !== 'ok' && <button className="btn small" onClick={() => setI(i + 1)}><T es="Saltar" hy="Բաց թողնել" /></button>}
      </div>
    </div>
  );
}
