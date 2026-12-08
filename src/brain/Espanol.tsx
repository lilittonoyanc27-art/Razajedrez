// Aula de español: 15 topics. Answer by tapping, typing or speaking (speech recognition when available).
import { useEffect, useMemo, useState } from 'react';
import { T, Say } from '../i18n/T';
import { TopBar, Coach, Options, shuffle } from '../components/ui';
import { TOPICS, type Topic } from '../data/spanish';
import { store, useProfile } from '../lib/storage';
import { sfx } from '../lib/audio';
import { listenOnce, norm, recognitionSupported, speak, say, useQuizMode } from '../lib/speech';
import type { ScreenProps } from '../screens/types';

export default function Espanol({ onBack }: ScreenProps) {
  useQuizMode();
  const p = useProfile();
  const [t, setT] = useState<Topic | null>(null);
  if (t)
    return (
      <div className="screen">
        <TopBar title={t.title} onBack={() => setT(null)} />
        <TopicView topic={t} />
      </div>
    );
  return (
    <div className="screen">
      <TopBar title={{ es: 'Aula de español', hy: 'Իսպաներենի դասարան' }} onBack={onBack} />
      <div className="panel">
        <Coach text={{ es: 'Elige un tema. Puedes responder tocando, escribiendo o hablando en español.', hy: 'Ընտրիր թեմա։ Կարող ես պատասխանել՝ հպելով, գրելով կամ իսպաներեն խոսելով։' }} />
      </div>
      <div className="menu-grid">
        {TOPICS.map((x, i) => (
          <button key={x.id} className="menu-card" onClick={() => setT(x)}>
            <span className="menu-icon">{i + 1}</span>
            <span className="menu-title"><T t={x.title} /></span>
            <span className="menu-desc">✅ {p.spanish[x.id] || 0}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function TopicView({ topic }: { topic: Topic }) {
  const exs = useMemo(() => shuffle(topic.ex), [topic]);
  const [i, setI] = useState(0);
  const [mode, setMode] = useState<'options' | 'write'>('options');
  const [text, setText] = useState('');
  const [picked, setPicked] = useState<number | undefined>();
  const [result, setResult] = useState<'ok' | 'bad' | null>(null);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState('');
  const ex = exs[i % exs.length];
  const opts = useMemo(() => shuffle([ex.a, ...ex.opts]), [ex]);
  const full = ex.s.es.replace('___', ex.a);

  useEffect(() => {
    setPicked(undefined);
    setResult(null);
    setText('');
    setHeard('');
  }, [i]);

  const check = (ans: string) => {
    const ok = norm(ans) === norm(ex.a) || norm(ans) === norm(full) || norm(ans).split(' ').includes(norm(ex.a));
    setResult(ok ? 'ok' : 'bad');
    if (ok) {
      sfx.good();
      speak('¡Correcto! ' + full, { hy: 'Ճիշտ է։ ' + ex.s.hy });
      store.mutate((s) => {
        s.spanish = { ...s.spanish, [topic.id]: (s.spanish[topic.id] || 0) + 1 };
        s.xp += 8;
        s.coins += 1;
      });
    } else {
      sfx.bad();
      speak('Casi. Inténtalo otra vez.');
    }
  };

  const voice = async () => {
    setListening(true);
    const alts = await listenOnce();
    setListening(false);
    if (!alts.length) {
      setHeard('');
      return;
    }
    const best = alts.find((a) => norm(a).split(' ').includes(norm(ex.a))) || alts[0];
    setHeard(best);
    check(best);
  };

  return (
    <div className="lesson-layout">
      <div className="panel side">
        <h3><T es="Explicación" hy="Բացատրություն" /></h3>
        <ul className="theory-list">
          {topic.explain.map((x, k) => (
            <li key={k}><T t={x} /> <Say text={x.es} hy={x.hy} small /></li>
          ))}
        </ul>
      </div>
      <div className="panel quiz">
        <div className="task-count"><T es={`Ejercicio ${(i % exs.length) + 1} de ${exs.length}`} hy={`Վարժություն ${(i % exs.length) + 1}՝ ${exs.length}-ից`} /></div>
        <h3 className="question big"><T t={ex.s} /> <button className="say small" onClick={() => say(full, ex.s.hy)}>🔊</button></h3>
        <div className="seg">
          <button className={'chip' + (mode === 'options' ? ' on' : '')} onClick={() => setMode('options')}><T es="Elegir" hy="Ընտրել" /></button>
          <button className={'chip' + (mode === 'write' ? ' on' : '')} onClick={() => setMode('write')}><T es="Escribir / Hablar" hy="Գրել / Խոսել" /></button>
        </div>
        {mode === 'options' ? (
          <Options
            options={opts.map((o) => ({ es: o, hy: ex.s.hy }))}
            state={{ picked, correct: result === 'ok' ? opts.indexOf(ex.a) : undefined }}
            onPick={(k) => {
              if (result === 'ok') return;
              setPicked(k);
              check(opts[k]);
            }}
          />
        ) : (
          <>
            <form className="answer-row" onSubmit={(e) => { e.preventDefault(); if (text.trim()) check(text); }}>
              <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe la palabra que falta…" autoCapitalize="off" autoComplete="off" />
              <button className="btn primary" type="submit"><T es="Comprobar" hy="Ստուգել" /></button>
            </form>
            {recognitionSupported() ? (
              <button className={'btn' + (listening ? ' rec' : '')} onClick={voice}>
                🎤 {listening ? <T es="Escuchando… di la frase completa" hy="Լսում եմ… ասա ամբողջ նախադասությունը" /> : <T es="Responder con voz" hy="Պատասխանել ձայնով" />}
              </button>
            ) : (
              <p className="note"><T es="Tu navegador no permite el reconocimiento de voz. Responde escribiendo." hy="Քո դիտարկիչը չի աջակցում ձայնի ճանաչմանը։ Պատասխանիր գրելով։" /></p>
            )}
            {heard && <p className="note">🎧 «{heard}»</p>}
          </>
        )}
        {result === 'ok' && (
          <>
            <Coach mood="good" text={{ es: '¡Correcto! ' + full, hy: 'Ճիշտ է։ ' + ex.s.hy }} />
            <button className="btn primary" onClick={() => setI(i + 1)}><T es="Siguiente" hy="Հաջորդը" /> →</button>
          </>
        )}
        {result === 'bad' && <Coach mood="bad" text={{ es: 'Casi. Inténtalo otra vez.', hy: 'Քիչ էր մնում։ Փորձիր նորից։' }} />}
      </div>
    </div>
  );
}
