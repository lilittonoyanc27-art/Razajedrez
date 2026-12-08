// El millonario: 15 questions, three lifelines. A wrong answer drops you to the last safe level but the game goes on.
import { useEffect, useState } from 'react';
import { T, Say } from '../i18n/T';
import { TopBar, Coach, Options, Victory } from '../components/ui';
import { MILLION } from '../data/brain';
import { store } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak, speakT, useQuizMode } from '../lib/speech';
import type { ScreenProps } from '../screens/types';

const PRIZES = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
const SAFE = [4, 9];
const fmt = (n: number) => n.toLocaleString('es-ES') + ' €';

export default function Millonario({ onBack }: ScreenProps) {
  useQuizMode();
  const [level, setLevel] = useState(0);
  const [picked, setPicked] = useState<number | undefined>();
  const [hidden, setHidden] = useState<number[]>([]);
  const [used, setUsed] = useState({ fifty: false, public: false, call: false });
  const [publicVotes, setPublicVotes] = useState<number[] | null>(null);
  const [call, setCall] = useState<{ es: string; hy: string } | null>(null);
  const [msg, setMsg] = useState<{ es: string; hy: string } | null>(null);
  const [won, setWon] = useState(false);
  const q = MILLION[level];

  useEffect(() => {
    speakT(q.q);
  }, [level, q]);

  const pick = (i: number) => {
    if (picked !== undefined || hidden.includes(i)) return;
    setPicked(i);
    if (i === q.correct) {
      sfx.good();
      setMsg({ es: `¡Correcto! Ganas ${fmt(PRIZES[level])}.`, hy: `Ճիշտ է։ Շահում ես ${fmt(PRIZES[level])}։` });
      speak('¡Correcto!');
      if (level === 14) {
        store.win('millonario', 300, 150);
        store.medal('millionaire');
        setTimeout(() => setWon(true), 900);
      }
    } else {
      sfx.bad();
      const safe = [...SAFE].reverse().find((s) => s < level);
      setMsg({ es: `No es correcto. Vuelves al seguro de ${safe !== undefined ? fmt(PRIZES[safe]) : '0 €'}, pero sigues jugando.`, hy: `Ճիշտ չէ։ Վերադառնում ես ${safe !== undefined ? fmt(PRIZES[safe]) : '0 €'} երաշխավորված մակարդակին, բայց շարունակում ես խաղալ։` });
      speak('No es correcto, pero sigues jugando.');
    }
  };
  const next = () => {
    const correct = picked === q.correct;
    const safe = [...SAFE].reverse().find((s) => s < level);
    const nl = correct ? Math.min(14, level + 1) : safe !== undefined ? safe + 1 : 0;
    if (correct) store.reward(10 + level * 3, 2);
    setLevel(nl);
    setPicked(undefined);
    setHidden([]);
    setPublicVotes(null);
    setCall(null);
    setMsg(null);
  };
  const fifty = () => {
    if (used.fifty) return;
    const wrong = [0, 1, 2, 3].filter((k) => k !== q.correct).sort(() => Math.random() - 0.5).slice(0, 2);
    setHidden(wrong);
    setUsed({ ...used, fifty: true });
  };
  const pub = () => {
    if (used.public) return;
    const v = [0, 0, 0, 0].map((_, k) => (hidden.includes(k) ? 0 : 5 + Math.random() * 20));
    v[q.correct] += 45;
    const s = v.reduce((a, b) => a + b, 0);
    setPublicVotes(v.map((x) => Math.round((x / s) * 100)));
    setUsed({ ...used, public: true });
  };
  const doCall = () => {
    if (used.call) return;
    const sure = Math.random() < 0.8;
    const ans = sure ? q.correct : [0, 1, 2, 3].filter((k) => !hidden.includes(k))[Math.floor(Math.random() * (4 - hidden.length))];
    const text = { es: `Creo que es la ${'ABCD'[ans]}: ${q.options[ans].es}.`, hy: `Կարծում եմ՝ ${'ABCD'[ans]} տարբերակն է․ ${q.options[ans].hy}։` };
    setCall(text);
    speakT(text);
    setUsed({ ...used, call: true });
  };

  return (
    <div className="screen">
      <TopBar title={{ es: 'El millonario', hy: 'Միլիոնատերը' }} onBack={onBack} />
      <div className="million-layout">
        <div className="panel quiz million">
          <div className="lifelines">
            <button className="btn small" disabled={used.fifty || picked !== undefined} onClick={fifty}>50:50</button>
            <button className="btn small" disabled={used.public || picked !== undefined} onClick={pub}>👥 <T es="Público" hy="Հանդիսատես" /></button>
            <button className="btn small" disabled={used.call || picked !== undefined} onClick={doCall}>📞 <T es="Llamada" hy="Զանգ" /></button>
          </div>
          <div className="task-count"><T es={`Pregunta ${level + 1} · ${fmt(PRIZES[level])}`} hy={`Հարց ${level + 1} · ${fmt(PRIZES[level])}`} /></div>
          <h3 className="question"><T t={q.q} /> <Say text={q.q.es} hy={q.q.hy} small /></h3>
          <Options options={q.options.map((o, k) => (hidden.includes(k) ? { es: '—', hy: '—' } : o))} onPick={pick} state={{ picked, correct: q.correct }} />
          {publicVotes && (
            <div className="votes">
              {publicVotes.map((v, k) => (
                <div key={k} className="vote"><i style={{ height: v + '%' }} /><span>{'ABCD'[k]} {v}%</span></div>
              ))}
            </div>
          )}
          {call && <Coach text={{ es: 'Tu amigo dice: ' + call.es, hy: 'Ընկերդ ասում է․ ' + call.hy }} />}
          {msg && <Coach mood={picked === q.correct ? 'good' : 'bad'} text={msg} />}
          {picked !== undefined && !(level === 14 && picked === q.correct) && <button className="btn primary" onClick={next}><T es="Siguiente pregunta" hy="Հաջորդ հարցը" /> →</button>}
        </div>
        <div className="ladder">
          {PRIZES.map((p, i) => (
            <div key={i} className={'rung' + (i === level ? ' current' : '') + (i < level ? ' done' : '') + (SAFE.includes(i) ? ' safe' : '')}>
              <span>{i + 1}</span> {fmt(p)}
            </div>
          )).reverse()}
        </div>
      </div>
      {won && <Victory title={{ es: '¡Eres millonario, Raz!', hy: 'Դու միլիոնատեր ես, Ռազ։' }} subtitle={{ es: 'Has respondido las 15 preguntas.', hy: 'Դու պատասխանեցիր բոլոր 15 հարցերին։' }} trophy="💰" onClose={() => { setWon(false); setLevel(0); setUsed({ fifty: false, public: false, call: false }); setPicked(undefined); setMsg(null); }} />}
    </div>
  );
}
