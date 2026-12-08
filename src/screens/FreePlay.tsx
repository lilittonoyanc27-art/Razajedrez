import { useState } from 'react';
import { T } from '../i18n/T';
import { TopBar } from '../components/ui';
import ChessGame from '../chess/ChessGame';
import { LEVEL_NAMES, type Level } from '../chess/ai';
import { store } from '../lib/storage';
import type { ScreenProps } from './types';

export default function FreePlay({ onBack }: ScreenProps) {
  const [cfg, setCfg] = useState<{ mode: 'ai' | 'pvp'; level: Level; color: 'w' | 'b'; clock: number | null } | null>(null);
  const [draft, setDraft] = useState({ mode: 'ai' as 'ai' | 'pvp', level: 2 as Level, color: 'w' as 'w' | 'b', clock: null as number | null });
  const [key, setKey] = useState(0);

  if (!cfg)
    return (
      <div className="screen">
        <TopBar title={{ es: 'Partida libre', hy: 'Ազատ պարտիա' }} onBack={onBack} />
        <div className="panel setup">
          <h3><T es="Modo de juego" hy="Խաղի ռեժիմ" /></h3>
          <div className="seg">
            <button className={'chip' + (draft.mode === 'ai' ? ' on' : '')} onClick={() => setDraft({ ...draft, mode: 'ai' })}><T es="Contra el ordenador" hy="Համակարգչի դեմ" /></button>
            <button className={'chip' + (draft.mode === 'pvp' ? ' on' : '')} onClick={() => setDraft({ ...draft, mode: 'pvp' })}><T es="Dos jugadores" hy="Երկու խաղացող" /></button>
          </div>
          {draft.mode === 'ai' && (
            <>
              <h3><T es="Nivel de dificultad" hy="Բարդության մակարդակ" /></h3>
              <div className="seg wrap">
                {([1, 2, 3, 4, 5, 6, 7, 8] as Level[]).map((l) => (
                  <button key={l} className={'chip' + (draft.level === l ? ' on' : '')} onClick={() => setDraft({ ...draft, level: l })}>
                    {l}. <T t={LEVEL_NAMES[l]} />
                  </button>
                ))}
              </div>
              <h3><T es="Tu color" hy="Քո գույնը" /></h3>
              <div className="seg">
                <button className={'chip' + (draft.color === 'w' ? ' on' : '')} onClick={() => setDraft({ ...draft, color: 'w' })}>♔ <T es="Blancas" hy="Սպիտակներ" /></button>
                <button className={'chip' + (draft.color === 'b' ? ' on' : '')} onClick={() => setDraft({ ...draft, color: 'b' })}>♚ <T es="Negras" hy="Սևեր" /></button>
              </div>
            </>
          )}
          <h3><T es="Reloj de ajedrez" hy="Շախմատի ժամացույց" /></h3>
          <div className="seg wrap">
            {[null, 180, 300, 600, 900].map((c) => (
              <button key={String(c)} className={'chip' + (draft.clock === c ? ' on' : '')} onClick={() => setDraft({ ...draft, clock: c })}>
                {c ? c / 60 + ' min' : <T es="Sin reloj" hy="Առանց ժամացույցի" />}
              </button>
            ))}
          </div>
          <button className="btn primary big" onClick={() => setCfg(draft)}>▶ <T es="Empezar" hy="Սկսել" /></button>
        </div>
      </div>
    );

  return (
    <div className="screen">
      <TopBar title={{ es: 'Partida libre', hy: 'Ազատ պարտիա' }} onBack={() => setCfg(null)} />
      <ChessGame
        key={key}
        id={'free-' + cfg.mode}
        mode={cfg.mode}
        level={cfg.level}
        playerColor={cfg.color}
        clockSeconds={cfg.clock}
        increment={cfg.clock ? 2 : 0}
        allowUndo
        opponent={{ name: 'CPU ' + cfg.level, hy: 'Համակարգիչը' }}
        onEnd={(r) => {
          if (cfg.mode === 'ai' && r === 'W') store.win('chess', 40 + cfg.level * 15, 10 + cfg.level * 5);
          else store.played('chess');
          setTimeout(() => setKey((k) => k), 0);
        }}
      />
    </div>
  );
}
