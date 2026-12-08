import { useState } from 'react';
import { T, type Bi } from '../i18n/T';
import { CR7Avatar, RazAvatar, TopBar, Coach, Victory } from '../components/ui';
import ChessGame, { type GameEvent } from '../chess/ChessGame';
import { LEVEL_NAMES, type Level } from '../chess/ai';
import { store } from '../lib/storage';
import { speak } from '../lib/speech';
import { CR7_LINES, cr7Reply } from '../data/cr7';
import type { ScreenProps } from './types';

export default function VsCristiano({ onBack }: ScreenProps) {
  const [level, setLevel] = useState<Level | null>(null);
  const [talk, setTalk] = useState<Bi | null>(CR7_LINES.hello);
  const [won, setWon] = useState(false);
  const [key, setKey] = useState(0);

  const onEvent = (e: GameEvent) => {
    const l = cr7Reply(e);
    if (l) {
      setTalk(l);
      speak(l.es, { pitch: 0.9, hy: l.hy, queue: true });
    }
  };

  if (!level)
    return (
      <div className="screen arena">
        <TopBar title={{ es: 'Juega contra Cristiano', hy: 'Խաղա Կրիշտիանուի դեմ' }} onBack={onBack} />
        <div className="panel setup center">
          <div className="vs big">
            <RazAvatar size={110} />
            <span className="vs-x">VS</span>
            <CR7Avatar size={110} />
          </div>
          <Coach who="cr7" text={CR7_LINES.hello} />
          <Coach who="cr7" text={CR7_LINES.strategy} />
          <h3><T es="Elige la dificultad" hy="Ընտրիր բարդությունը" /></h3>
          <div className="seg wrap center">
            {([2, 3, 5, 7] as Level[]).map((l, i) => (
              <button key={l} className="btn" onClick={() => setLevel(l)}>
                <T t={[{ es: 'Principiante', hy: 'Սկսնակ' }, { es: 'Intermedio', hy: 'Միջին' }, LEVEL_NAMES[5], LEVEL_NAMES[7]][i]} />
              </button>
            ))}
          </div>
          <p className="note"><T es="CR7 es un personaje del juego con voz sintética." hy="CR7-ը խաղի կերպար է՝ սինթետիկ ձայնով։" /></p>
        </div>
      </div>
    );

  return (
    <div className="screen arena">
      <TopBar title={{ es: 'RAZ 7 contra CR7', hy: 'RAZ 7-ը CR7-ի դեմ' }} onBack={() => setLevel(null)} />
      <ChessGame
        key={key}
        id={'cr7-' + level}
        mode="ai"
        level={level}
        playerColor="w"
        clockSeconds={600}
        increment={3}
        allowUndo={level <= 3}
        opponent={{ name: 'CR7', hy: 'CR7-ը', avatar: <CR7Avatar size={30} /> }}
        onEvent={onEvent}
        talk={talk}
        talkWho="cr7"
        onEnd={(r) => {
          if (r === 'W') {
            store.win('cristiano', 100 + level * 20, 50);
            store.medal('beat_cr7');
            setTimeout(() => setWon(true), 800);
          } else store.played('cristiano');
        }}
      />
      {won && <Victory title={{ es: '¡Has vencido a CR7!', hy: 'Դու հաղթեցիր CR7-ին։' }} subtitle={CR7_LINES.congrats} onClose={() => { setWon(false); setKey((k) => k + 1); }} />}
    </div>
  );
}
