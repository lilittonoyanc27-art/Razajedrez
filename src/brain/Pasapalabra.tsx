// Pasapalabra: the letter wheel. Answer by typing or by voice; "Pasapalabra" skips.
import { useEffect, useRef, useState } from 'react';
import { T, Say } from '../i18n/T';
import { TopBar, Coach, Victory } from '../components/ui';
import { ROSCO } from '../data/brain';
import { store } from '../lib/storage';
import { sfx } from '../lib/audio';
import { listenOnce, norm, recognitionSupported, speak, useQuizMode } from '../lib/speech';
import type { ScreenProps } from '../screens/types';

type St = 'pending' | 'ok' | 'bad';

export default function Pasapalabra({ onBack }: ScreenProps) {
  useQuizMode();
  const [state, setState] = useState<St[]>(() => ROSCO.map(() => 'pending'));
  const [cur, setCur] = useState(0);
  const [input, setInput] = useState('');
  const [time, setTime] = useState(240);
  const [started, setStarted] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; answer: string } | null>(null);
  const [listening, setListening] = useState(false);
  const [won, setWon] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const finished = time <= 0 || state.every((s) => s !== 'pending');
  const item = ROSCO[cur];

  useEffect(() => {
    if (!started || finished) return;
    const t = setTimeout(() => setTime((x) => x - 1), 1000);
    return () => clearTimeout(t);
  }, [started, time, finished]);

  useEffect(() => {
    if (started && !finished) {
      speak((item.mode === 'empieza' ? 'Empieza por ' : 'Contiene la ') + item.letter + '. ' + item.def.es, { hy: (item.mode === 'empieza' ? 'Սկսվում է ' : 'Պարունակում է ') + item.letter + ' տառով։ ' + item.def.hy });
      inputRef.current?.focus();
    }
  }, [cur, started, finished, item]);

  useEffect(() => {
    if (!finished || !started) return;
    const ok = state.filter((s) => s === 'ok').length;
    store.brainScore('pasapalabra', ok);
    if (ok === ROSCO.length) {
      store.medal('pasapalabra');
      store.win('pasapalabra', 200, 100);
      setWon(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const nextPending = (from: number, st: St[]) => {
    for (let k = 1; k <= ROSCO.length; k++) {
      const j = (from + k) % ROSCO.length;
      if (st[j] === 'pending') return j;
    }
    return from;
  };

  const answer = (text: string) => {
    if (finished) return;
    const ok = norm(text) === norm(item.answer) || norm(text).split(' ').includes(norm(item.answer));
    const ns = [...state];
    ns[cur] = ok ? 'ok' : 'bad';
    setState(ns);
    setFeedback({ ok, answer: item.answer });
    ok ? sfx.good() : sfx.bad();
    speak(ok ? '¡Correcto!' : 'No. La respuesta era ' + item.answer, { hy: ok ? 'Ճիշտ է։' : 'Ոչ։ Պատասխանն էր՝ ' + item.answer });
    setInput('');
    setTimeout(() => {
      setFeedback(null);
      setCur(nextPending(cur, ns));
    }, 1400);
  };
  const pasa = () => {
    sfx.click();
    speak('Pasapalabra');
    setInput('');
    setCur(nextPending(cur, state));
  };
  const voice = async () => {
    setListening(true);
    const alts = await listenOnce();
    setListening(false);
    if (!alts.length) return;
    const hit = alts.find((a) => norm(a).split(' ').includes(norm(item.answer)));
    answer(hit || alts[0]);
  };

  const ok = state.filter((s) => s === 'ok').length;
  const bad = state.filter((s) => s === 'bad').length;

  return (
    <div className="screen">
      <TopBar title={{ es: 'Pasapalabra', hy: 'Պասապալաբրա' }} onBack={onBack} />
      <div className="pasa-layout">
        <div className="rosco">
          {ROSCO.map((r, i) => {
            const a = (i / ROSCO.length) * Math.PI * 2 - Math.PI / 2;
            return (
              <div key={r.letter} className={'rosco-letter ' + state[i] + (i === cur && !finished ? ' current' : '')} style={{ left: 50 + Math.cos(a) * 44 + '%', top: 50 + Math.sin(a) * 44 + '%' }}>
                {r.letter}
              </div>
            );
          })}
          <div className="rosco-center">
            <div className="rosco-time">{time}</div>
            <div className="rosco-score">✅ {ok} · ❌ {bad}</div>
          </div>
        </div>
        <div className="panel side">
          {!started ? (
            <>
              <Coach text={{ es: 'Para cada letra hay una definición. Escribe o di la respuesta. Si no la sabes, di «pasapalabra».', hy: 'Յուրաքանչյուր տառի համար կա սահմանում։ Գրիր կամ ասա պատասխանը։ Եթե չգիտես, ասա «պասապալաբրա»։' }} />
              <button className="btn primary big" onClick={() => setStarted(true)}>▶ <T es="Empezar" hy="Սկսել" /></button>
            </>
          ) : finished ? (
            <>
              <h2 className="gold-text"><T es={`Aciertos: ${ok} de ${ROSCO.length}`} hy={`Ճիշտ պատասխաններ՝ ${ok}-ը ${ROSCO.length}-ից`} /></h2>
              <ul className="rosco-review">
                {ROSCO.map((r, i) => state[i] !== 'ok' && <li key={r.letter}><b>{r.letter}</b>: {r.answer} — <T t={r.def} /></li>)}
              </ul>
              <button className="btn primary" onClick={() => { setState(ROSCO.map(() => 'pending')); setCur(0); setTime(240); setStarted(true); }}>↻ <T es="Jugar otra vez" hy="Կրկին խաղալ" /></button>
            </>
          ) : (
            <>
              <div className="rosco-q">
                <b className="rosco-big">{item.letter}</b>
                <T es={item.mode === 'empieza' ? 'Empieza por ' + item.letter : 'Contiene la ' + item.letter} hy={item.mode === 'empieza' ? 'Սկսվում է ' + item.letter + ' տառով' : 'Պարունակում է ' + item.letter + ' տառը'} />
              </div>
              <h3 className="question"><T t={item.def} /> <Say text={item.def.es} hy={item.def.hy} small /></h3>
              {feedback && <Coach mood={feedback.ok ? 'good' : 'bad'} text={feedback.ok ? { es: '¡Correcto!', hy: 'Ճիշտ է։' } : { es: 'No. La respuesta era: ' + feedback.answer, hy: 'Ոչ։ Պատասխանն էր՝ ' + feedback.answer } } />}
              <form className="answer-row" onSubmit={(e) => { e.preventDefault(); if (input.trim()) answer(input); }}>
                <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Escribe tu respuesta…" autoCapitalize="off" autoComplete="off" />
                <button className="btn primary" type="submit"><T es="Responder" hy="Պատասխանել" /></button>
              </form>
              <div className="row-btns">
                {recognitionSupported() && <button className={'btn' + (listening ? ' rec' : '')} onClick={voice}>🎤 {listening ? <T es="Escuchando…" hy="Լսում եմ…" /> : <T es="Responder con voz" hy="Պատասխանել ձայնով" />}</button>}
                <button className="btn gold" onClick={pasa}>⏭ <T es="Pasapalabra" hy="Պասապալաբրա (բաց թողնել)" /></button>
              </div>
            </>
          )}
        </div>
      </div>
      {won && <Victory title={{ es: '¡Rosco completo!', hy: 'Շրջանն ամբողջական է։' }} onClose={() => setWon(false)} />}
    </div>
  );
}
