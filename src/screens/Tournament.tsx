import { useState } from 'react';
import { T, type Bi } from '../i18n/T';
import { CR7Avatar, RazAvatar, TopBar, Victory, Coach } from '../components/ui';
import ChessGame, { type GameEvent } from '../chess/ChessGame';
import type { Level } from '../chess/ai';
import { store, useProfile } from '../lib/storage';
import { speak } from '../lib/speech';
import { CR7_LINES, cr7Reply } from '../data/cr7';
import type { ScreenProps } from './types';

// Fictional international champions (invented characters).
export const STAGES: { key: string; stage: Bi; opp: string; oppHy: string; flag: string; level: Level; clock: number }[] = [
  { key: 'clasificacion', stage: { es: 'Clasificación', hy: 'Ընտրական փուլ' }, opp: 'Pedro', oppHy: 'Պեդրոն', flag: '🇪🇸', level: 1, clock: 900 },
  { key: 'octavos', stage: { es: 'Octavos de final', hy: 'Ութերորդ եզրափակիչ' }, opp: 'Aiko Tanaka', oppHy: 'Այկո Տանական', flag: '🇯🇵', level: 2, clock: 900 },
  { key: 'cuartos', stage: { es: 'Cuartos de final', hy: 'Քառորդ եզրափակիչ' }, opp: 'Amara Okafor', oppHy: 'Ամարա Օկաֆորը', flag: '🇳🇬', level: 3, clock: 900 },
  { key: 'semifinal', stage: { es: 'Semifinal', hy: 'Կիսաեզրափակիչ' }, opp: 'Mateo Rossi', oppHy: 'Մատեո Ռոսին', flag: '🇮🇹', level: 4, clock: 900 },
  { key: 'final', stage: { es: 'Gran final', hy: 'Մեծ եզրափակիչ' }, opp: 'Nikolai Volkov', oppHy: 'Նիկոլայ Վոլկովը', flag: '🌍', level: 5, clock: 900 },
  { key: 'superfinal', stage: { es: 'Superfinal contra CR7', hy: 'Սուպերեզրափակիչ CR7-ի դեմ' }, opp: 'CR7', oppHy: 'CR7-ը', flag: '⚽', level: 6, clock: 900 },
];

export default function Tournament({ onBack }: ScreenProps) {
  const p = useProfile();
  const stageIdx = Math.min(p.tournament.stage, STAGES.length - 1);
  const [playing, setPlaying] = useState(false);
  const [talk, setTalk] = useState<Bi | null>(null);
  const [celebrate, setCelebrate] = useState<null | 'stage' | 'world'>(null);
  const [lastResult, setLastResult] = useState<'W' | 'D' | 'L' | null>(null);
  const st = STAGES[stageIdx];
  const isCR7 = st.key === 'superfinal';

  const onEvent = (e: GameEvent) => {
    if (!isCR7 && e !== 'start' && e !== 'win' && e !== 'lose') return;
    const line = isCR7 ? cr7Reply(e) : e === 'start' ? { es: `${st.opp}: ¡Buena suerte, Raz!`, hy: `${st.opp}․ Հաջողություն, Ռազ։` } : null;
    if (line) {
      setTalk(line);
      speak(line.es, { pitch: isCR7 ? 0.9 : 1.1, hy: line.hy, queue: true });
    }
  };

  const onEnd = (r: 'W' | 'D' | 'L') => {
    setLastResult(r);
    store.mutate((s) => {
      s.tournament = { ...s.tournament, results: [...s.tournament.results, { stage: stageIdx, opponent: st.opp, result: r }] };
    });
    if (r === 'W') {
      store.win('chess', 80 + stageIdx * 40, 30 + stageIdx * 15);
      store.trophy(st.key);
      store.mutate((s) => {
        s.tournament = { ...s.tournament, stage: Math.max(s.tournament.stage, stageIdx + 1) };
        if (isCR7) s.tournament.champion = true;
      });
      if (isCR7) {
        store.medal('world_champion');
        store.medal('beat_cr7');
      }
      setTimeout(() => setCelebrate(isCR7 ? 'world' : 'stage'), 900);
    } else store.played('chess');
  };

  if (playing)
    return (
      <div className="screen arena">
        <TopBar title={st.stage} onBack={() => setPlaying(false)} />
        <div className="arena-banner">
          <div className="vs">
            <RazAvatar size={44} /> <b>RAZ 7</b> <span className="vs-x">VS</span> <b>{st.flag} {st.opp}</b> {isCR7 ? <CR7Avatar size={44} /> : null}
          </div>
        </div>
        <ChessGame
          id={'tournament-' + stageIdx}
          mode="ai"
          level={st.level}
          playerColor={stageIdx % 2 === 0 ? 'w' : 'b'}
          clockSeconds={st.clock}
          increment={5}
          allowUndo={false}
          opponent={{ name: st.opp, hy: st.oppHy }}
          onEnd={onEnd}
          onEvent={onEvent}
          talk={talk}
          talkWho={isCR7 ? 'cr7' : 'coach'}
        />
        {lastResult && lastResult !== 'W' && (
          <div className="floating-note">
            <Coach
              who={isCR7 ? 'cr7' : 'coach'}
              text={lastResult === 'D' ? { es: 'Empate. Tienes que ganar para pasar a la siguiente ronda. ¡Inténtalo de nuevo!', hy: 'Ոչ-ոքի։ Հաջորդ փուլ անցնելու համար պետք է հաղթես։ Փորձիր նորից։' } : { es: 'No te rindas, campeón. Puedes repetir la partida.', hy: 'Մի՛ հանձնվիր, չեմպիոն։ Կարող ես կրկնել պարտիան։' }}
            />
          </div>
        )}
        {celebrate === 'stage' && (
          <Victory
            title={{ es: '¡Ronda superada!', hy: 'Փուլը հաղթահարված է։' }}
            subtitle={{ es: 'Has ganado: ' + st.stage.es, hy: 'Դու հաղթեցիր՝ ' + st.stage.hy }}
            trophy="🥇"
            onClose={() => {
              setCelebrate(null);
              setPlaying(false);
              setLastResult(null);
            }}
          />
        )}
        {celebrate === 'world' && (
          <Victory
            title={{ es: '¡RAZ 7 — CAMPEÓN DEL MUNDO!', hy: 'RAZ 7 — ԱՇԽԱՐՀԻ ՉԵՄՊԻՈՆ։' }}
            subtitle={CR7_LINES.congrats}
            trophy="🏆"
            onClose={() => {
              setCelebrate(null);
              setPlaying(false);
              setLastResult(null);
            }}
          />
        )}
      </div>
    );

  return (
    <div className="screen arena">
      <TopBar title={{ es: 'Gran Torneo de Campeones', hy: 'Չեմպիոնների մեծ մրցաշար' }} onBack={onBack} />
      <div className="stadium">
        <div className="stadium-lights" />
        <div className="bracket">
          {STAGES.map((s, i) => {
            const done = p.tournament.stage > i;
            const current = i === stageIdx && !p.tournament.champion;
            return (
              <div key={s.key} className={'bracket-step' + (done ? ' done' : '') + (current ? ' current' : '') + (i > stageIdx ? ' locked' : '')}>
                <div className="step-num">{i + 1}</div>
                <div className="step-info">
                  <b><T t={s.stage} /></b>
                  <span>{s.flag} {s.opp} · <T es={'Nivel ' + s.level} hy={'Մակարդակ ' + s.level} /></span>
                </div>
                <div className="step-state">{done ? '🏆' : current ? '⚔️' : '🔒'}</div>
              </div>
            );
          })}
        </div>
        <div className="arena-intro">
          <CR7Avatar size={90} />
          <Coach who="cr7" text={p.tournament.champion ? CR7_LINES.congrats : stageIdx === 0 ? CR7_LINES.hello : CR7_LINES.strategy} />
        </div>
        <div className="row-btns center">
          {!p.tournament.champion || stageIdx < STAGES.length ? (
            <button className="btn primary big" onClick={() => { setLastResult(null); setPlaying(true); }}>
              ⚔️ <T es={p.tournament.champion ? 'Jugar la superfinal otra vez' : 'Jugar: ' + st.stage.es} hy={p.tournament.champion ? 'Կրկին խաղալ սուպերեզրափակիչը' : 'Խաղալ՝ ' + st.stage.hy} />
            </button>
          ) : null}
          {p.tournament.stage > 0 && (
            <button
              className="btn"
              onClick={() =>
                store.mutate((s) => {
                  s.tournament = { stage: 0, results: s.tournament.results, champion: s.tournament.champion };
                })
              }
            >
              ↻ <T es="Reiniciar el torneo" hy="Վերսկսել մրցաշարը" />
            </button>
          )}
        </div>
        <div className="results-table">
          <h3><T es="Tabla de resultados" hy="Արդյունքների աղյուսակ" /></h3>
          <table>
            <thead>
              <tr>
                <th><T es="Etapa" hy="Փուլ" /></th>
                <th><T es="Rival" hy="Մրցակից" /></th>
                <th><T es="Resultado" hy="Արդյունք" /></th>
              </tr>
            </thead>
            <tbody>
              {p.tournament.results.length === 0 && (
                <tr><td colSpan={3}><T es="Todavía no hay partidas." hy="Դեռ պարտիաներ չկան։" /></td></tr>
              )}
              {p.tournament.results.slice(-12).reverse().map((r, i) => (
                <tr key={i}>
                  <td><T t={STAGES[r.stage].stage} /></td>
                  <td>{r.opponent}</td>
                  <td className={'res ' + r.result}>
                    {r.result === 'W' ? <T es="Victoria" hy="Հաղթանակ" /> : r.result === 'D' ? <T es="Tablas" hy="Ոչ-ոքի" /> : <T es="Derrota" hy="Պարտություն" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
