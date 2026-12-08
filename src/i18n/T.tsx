import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { captions, registerHy, say, speak, stopSpeaking } from '../lib/speech';
import { store } from '../lib/storage';

/** A bilingual string: Spanish (shown) + Armenian (translation shown on tap). */
export type Bi = { es: string; hy: string };
export const bi = (es: string, hy: string): Bi => ({ es, hy });

type Pop = { es: string; hy: string; x: number; y: number } | null;

const Ctx = createContext<{ translateMode: boolean; setTranslateMode: (v: boolean) => void; show: (es: string, hy: string, x: number, y: number) => void }>({
  translateMode: false,
  setTranslateMode: () => {},
  show: () => {},
});

export const useTranslate = () => useContext(Ctx);

/**
 * <T es="El rey" hy="Արքա" /> — Spanish text that reveals its Armenian translation.
 * - Plain text (outside buttons): a tap opens the translation.
 * - Inside a button: a long press (or "modo traducir") opens the translation without pressing the button.
 */
export function T({ es, hy, t, className }: { es?: string; hy?: string; t?: Bi; className?: string }) {
  const s = t ? t.es : es ?? '';
  const h = t ? t.hy : hy ?? '';
  registerHy(s, h);
  return (
    <span className={'t ' + (className ?? '')} data-es={s} data-hy={h}>
      {s}
    </span>
  );
}

/** Speaker button: reads the Spanish text aloud, then its Armenian translation. */
export function Say({ text, hy, small }: { text: string; hy?: string; small?: boolean }) {
  return (
    <button
      className={'say' + (small ? ' small' : '')}
      aria-label="Escuchar"
      title="Escuchar"
      onClick={(e) => {
        e.stopPropagation();
        say(text, hy);
      }}
    >
      🔊
    </button>
  );
}

export function TranslateProvider({ children }: { children: ReactNode }) {
  const [pop, setPop] = useState<Pop>(null);
  const [translateMode, setTranslateMode] = useState(false);
  const modeRef = useRef(false);
  modeRef.current = translateMode;
  const suppressClick = useRef(false);

  const show = useCallback((es: string, hy: string, x: number, y: number) => {
    setPop({ es, hy, x, y });
    store.learnWord(es);
  }, []);

  useEffect(() => {
    let timer: number | undefined;
    let start: { x: number; y: number } | null = null;

    const findT = (el: EventTarget | null) => (el instanceof Element ? (el.closest('.t') as HTMLElement | null) : null);

    const onDown = (e: PointerEvent) => {
      const t = findT(e.target);
      if (!t) return;
      start = { x: e.clientX, y: e.clientY };
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        suppressClick.current = true;
        show(t.dataset.es || '', t.dataset.hy || '', start!.x, start!.y);
      }, 480);
    };
    const cancel = (e: PointerEvent) => {
      if (start && e.type === 'pointermove' && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) return;
      window.clearTimeout(timer);
      start = null;
    };
    const onClick = (e: MouseEvent) => {
      if (suppressClick.current) {
        suppressClick.current = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const t = findT(e.target);
      if (!t) return;
      const inAction = !!t.closest('button, a, [data-action], .opt-pick');
      if (inAction && !modeRef.current) return; // normal button press
      e.preventDefault();
      e.stopPropagation();
      show(t.dataset.es || '', t.dataset.hy || '', e.clientX, e.clientY);
    };
    const onContext = (e: MouseEvent) => {
      const t = findT(e.target);
      if (t) e.preventDefault();
    };
    const onNav = () => { setPop(null); stopSpeaking(); };
    window.addEventListener('hashchange', onNav);
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('pointerup', cancel, true);
    document.addEventListener('pointermove', cancel, true);
    document.addEventListener('pointercancel', cancel, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('contextmenu', onContext, true);
    return () => {
      window.removeEventListener('hashchange', onNav);
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('pointerup', cancel, true);
      document.removeEventListener('pointermove', cancel, true);
      document.removeEventListener('pointercancel', cancel, true);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('contextmenu', onContext, true);
    };
  }, [show]);

  const W = Math.min(340, window.innerWidth - 24);
  const left = pop ? Math.max(12, Math.min(pop.x - W / 2, window.innerWidth - W - 12)) : 0;
  const top = pop ? (pop.y > window.innerHeight * 0.6 ? Math.max(12, pop.y - 190) : pop.y + 18) : 0;

  return (
    <Ctx.Provider value={{ translateMode, setTranslateMode, show }}>
      {children}
      <button
        className={'translate-fab' + (translateMode ? ' on' : '')}
        onClick={() => setTranslateMode(!translateMode)}
        title="Modo traducir / Թարգմանության ռեժիմ"
      >
        <span>ES→HY</span>
        <small>{translateMode ? 'ON' : 'OFF'}</small>
      </button>
      <Captions />
      {pop && (
        <div className="tpop-backdrop" onClick={(e) => { e.stopPropagation(); setPop(null); }}>
          <div className="tpop" style={{ left, top, width: W }} onClick={(e) => e.stopPropagation()} role="dialog">
            <div className="tpop-es">
              <span className="flag">🇪🇸</span> {pop.es}
            </div>
            <div className="tpop-hy">
              <span className="flag">🇦🇲</span> {pop.hy || '—'}
            </div>
            <div className="tpop-actions">
              <button className="btn small" onClick={() => speak(pop.es, { force: true, hy: pop.hy, showHy: true })}>🔊 Escuchar</button>
              <button className="btn small ghost" onClick={() => setPop(null)}>✕</button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

/** Subtitles of what the coach is saying: Spanish line, then the Armenian translation. */
function Captions() {
  const c = useSyncExternalStore(captions.subscribe, captions.get);
  if (!c) return null;
  return (
    <div className="captions" role="status" aria-live="polite">
      <button className="cap-close" onClick={captions.close} aria-label="Cerrar">✕</button>
      <div className={'cap-line cap-es' + (c.phase === 'es' ? ' now' : '')}>
        <span className="flag">🇪🇸</span>
        <span className="cap-text">{c.es}</span>
      </div>
      {c.hy && (
        <div className={'cap-line cap-hy' + (c.phase !== 'es' ? ' now' : '')}>
          <span className="flag">🇦🇲</span>
          <span className="cap-text">
            {c.hy}
            {!c.hyAudio && c.phase !== 'es' && <small className="cap-note">Կարդա թարգմանությունը 👀</small>}
          </span>
        </div>
      )}
    </div>
  );
}
