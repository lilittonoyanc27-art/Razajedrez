// Shared frame for the board & card games: rules tab, setup (players / difficulty / training mode), victory.
import { useState, type ReactNode } from 'react';
import { T, Say, type Bi } from '../i18n/T';
import { TopBar, Victory, Coach } from '../components/ui';
import { say, speakSeq } from '../lib/speech';

export type Difficulty = 1 | 2 | 3;
export const DIFF: Record<Difficulty, Bi> = {
  1: { es: 'Fácil', hy: 'Հեշտ' },
  2: { es: 'Normal', hy: 'Միջին' },
  3: { es: 'Difícil', hy: 'Դժվար' },
};

export type Setup = { players: number; humans: number; difficulty: Difficulty; training: boolean };

export const PLAYER_COLORS: { key: string; es: string; hy: string; css: string }[] = [
  { key: 'orange', es: 'Naranja', hy: 'Նարնջագույն', css: '#ff8c1a' },
  { key: 'blue', es: 'Azul', hy: 'Կապույտ', css: '#3d7bff' },
  { key: 'green', es: 'Verde', hy: 'Կանաչ', css: '#33d17a' },
  { key: 'red', es: 'Rojo', hy: 'Կարմիր', css: '#ff4d6d' },
];

export function playerName(i: number, humans: number): Bi {
  if (i === 0) return { es: 'RAZ 7', hy: 'RAZ 7' };
  if (i < humans) return { es: 'Jugador ' + (i + 1), hy: 'Խաղացող ' + (i + 1) };
  return { es: 'CPU ' + i, hy: 'Համակարգիչ ' + i };
}

export function GameFrame({
  title, rules, onBack, minPlayers, maxPlayers, allowHumans = true, defaultPlayers = 2, children,
}: {
  title: Bi; rules: Bi[]; onBack: () => void; minPlayers: number; maxPlayers: number; allowHumans?: boolean; defaultPlayers?: number;
  children: (setup: Setup, restart: () => void, exit: () => void) => ReactNode;
}) {
  const [tab, setTab] = useState<'play' | 'rules'>('rules');
  const [setup, setSetup] = useState<Setup | null>(null);
  const [draft, setDraft] = useState<Setup>({ players: defaultPlayers, humans: 1, difficulty: 2, training: false });
  const [gameKey, setGameKey] = useState(0);

  return (
    <div className="screen">
      <TopBar title={title} onBack={setup ? () => setSetup(null) : onBack} />
      {!setup && (
        <div className="tabs">
          <button className={'tab' + (tab === 'rules' ? ' on' : '')} onClick={() => setTab('rules')}>📖 <T es="Reglas" hy="Կանոններ" /></button>
          <button className={'tab' + (tab === 'play' ? ' on' : '')} onClick={() => setTab('play')}>▶ <T es="Jugar" hy="Խաղալ" /></button>
        </div>
      )}
      {!setup && tab === 'rules' && (
        <div className="panel theory">
          <button className="btn small" onClick={() => speakSeq(rules, { force: true })}>🔊 <T es="Escuchar las reglas" hy="Լսել կանոնները" /></button>
          <ul>
            {rules.map((r, i) => (
              <li key={i}><T t={r} /> <Say text={r.es} hy={r.hy} small /></li>
            ))}
          </ul>
          <button className="btn primary" onClick={() => setTab('play')}>▶ <T es="¡A jugar!" hy="Խաղանք։" /></button>
        </div>
      )}
      {!setup && tab === 'play' && (
        <div className="panel setup">
          {maxPlayers > minPlayers && (
            <>
              <h3><T es="Número de jugadores" hy="Խաղացողների քանակը" /></h3>
              <div className="seg">
                {Array.from({ length: maxPlayers - minPlayers + 1 }, (_, i) => minPlayers + i).map((n) => (
                  <button key={n} className={'chip' + (draft.players === n ? ' on' : '')} onClick={() => setDraft({ ...draft, players: n, humans: Math.min(draft.humans, n) })}>{n}</button>
                ))}
              </div>
            </>
          )}
          {allowHumans && (
            <>
              <h3><T es="Jugadores humanos (en este dispositivo)" hy="Մարդ խաղացողներ (այս սարքում)" /></h3>
              <div className="seg">
                {Array.from({ length: draft.players }, (_, i) => i + 1).map((n) => (
                  <button key={n} className={'chip' + (draft.humans === n ? ' on' : '')} onClick={() => setDraft({ ...draft, humans: n })}>{n}</button>
                ))}
              </div>
            </>
          )}
          {draft.humans < draft.players && (
            <>
              <h3><T es="Dificultad de los rivales" hy="Մրցակիցների բարդությունը" /></h3>
              <div className="seg">
                {([1, 2, 3] as Difficulty[]).map((d) => (
                  <button key={d} className={'chip' + (draft.difficulty === d ? ' on' : '')} onClick={() => setDraft({ ...draft, difficulty: d })}><T t={DIFF[d]} /></button>
                ))}
              </div>
            </>
          )}
          <h3><T es="Modo entrenamiento (con pistas)" hy="Մարզման ռեժիմ (հուշումներով)" /></h3>
          <div className="seg">
            <button className={'chip' + (!draft.training ? ' on' : '')} onClick={() => setDraft({ ...draft, training: false })}><T es="No" hy="Ոչ" /></button>
            <button className={'chip' + (draft.training ? ' on' : '')} onClick={() => setDraft({ ...draft, training: true })}><T es="Sí" hy="Այո" /></button>
          </div>
          <button className="btn primary big" onClick={() => { setSetup(draft); setGameKey((k) => k + 1); }}>▶ <T es="Empezar" hy="Սկսել" /></button>
        </div>
      )}
      {setup && <div key={gameKey}>{children(setup, () => setGameKey((k) => k + 1), () => setSetup(null))}</div>}
    </div>
  );
}

export function WinOverlay({ winner, onAgain, onExit }: { winner: Bi; onAgain: () => void; onExit: () => void }) {
  const isRaz = winner.es === 'RAZ 7';
  const [shown, setShown] = useState(true);
  if (!shown) return null;
  return isRaz ? (
    <Victory title={{ es: '¡Has ganado, Raz!', hy: 'Դու հաղթեցիր, Ռազ։' }} subtitle={{ es: '¡Eres un campeón!', hy: 'Դու չեմպիոն ես։' }} onClose={() => { setShown(false); onAgain(); }} />
  ) : (
    <div className="modal">
      <div className="modal-box center">
        <h2><T es={'Gana: ' + winner.es} hy={'Հաղթում է՝ ' + winner.hy} /></h2>
        <Coach text={{ es: 'No te rindas, campeón. ¡Otra partida!', hy: 'Մի՛ հանձնվիր, չեմպիոն։ Եվս մեկ խաղ։' }} />
        <div className="row-btns center">
          <button className="btn primary" onClick={onAgain}>↻ <T es="Jugar otra vez" hy="Կրկին խաղալ" /></button>
          <button className="btn" onClick={onExit}><T es="Salir" hy="Դուրս գալ" /></button>
        </div>
      </div>
    </div>
  );
}

export function Die({ value, rolling, onClick, disabled }: { value: number | null; rolling?: boolean; onClick?: () => void; disabled?: boolean }) {
  const pips: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return (
    <button className={'die' + (rolling ? ' rolling' : '')} onClick={onClick} disabled={disabled} aria-label="Dado">
      {Array.from({ length: 9 }, (_, i) => (
        <i key={i} className={value && pips[value]?.includes(i) ? 'on' : ''} />
      ))}
    </button>
  );
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
