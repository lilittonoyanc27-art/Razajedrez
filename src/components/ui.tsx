// Shared UI pieces: top bar, avatars, confetti, toasts, settings, option cards.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { T, Say, type Bi } from '../i18n/T';
import { rankOf, setToast, store, useProfile, type Quality } from '../lib/storage';
import { startMusic, stopMusic, sfx } from '../lib/audio';

export function TopBar({ title, onBack, right }: { title: Bi; onBack?: () => void; right?: ReactNode }) {
  const p = useProfile();
  const r = rankOf(p.xp);
  return (
    <header className="topbar">
      {onBack ? (
        <button className="btn ghost back" onClick={onBack} aria-label="Volver">
          ←&nbsp;<T es="Volver" hy="Հետ" />
        </button>
      ) : (
        <span />
      )}
      <h1 className="topbar-title">
        <T t={title} />
      </h1>
      <div className="topbar-right">
        {right}
        <span className="pill" title="XP">⭐ {p.xp}</span>
        <span className="pill" title="Monedas">🪙 {p.coins}</span>
        <span className="pill rank"><T es={r.rank.es} hy={r.rank.hy} /></span>
        <SettingsButton />
      </div>
    </header>
  );
}

export function RazAvatar({ size = 120, ring = true }: { size?: number; ring?: boolean }) {
  const [err, setErr] = useState(false);
  return (
    <div className={'avatar' + (ring ? ' ring' : '')} style={{ width: size, height: size }}>
      {!err ? (
        <img src="/raz7.jpg" alt="RAZ 7" onError={() => setErr(true)} />
      ) : (
        <JerseySvg num="7" color="#ff7a00" text="RAZ" />
      )}
    </div>
  );
}

export function JerseySvg({ num, color, text, dark }: { num: string; color: string; text: string; dark?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%">
      <defs>
        <linearGradient id={'jg' + num + color} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor={dark ? '#111' : '#b34700'} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill="#0b1530" />
      <path d="M30 18 L42 12 Q50 20 58 12 L70 18 L88 32 L78 46 L70 40 L70 92 L30 92 L30 40 L22 46 L12 32 Z" fill={`url(#jg${num}${color})`} stroke="#ffd166" strokeWidth="1.5" />
      <text x="50" y="44" textAnchor="middle" fontSize="11" fontWeight="800" fill={dark ? '#ffd166' : '#111'} fontFamily="system-ui">{text}</text>
      <text x="50" y="78" textAnchor="middle" fontSize="32" fontWeight="900" fill={dark ? '#ffd166' : '#111'} fontFamily="system-ui">{num}</text>
    </svg>
  );
}

/** Fictional CR7 coach/rival avatar: a stylised white/red jersey, no likeness of a real person. */
export function CR7Avatar({ size = 110 }: { size?: number }) {
  return (
    <div className="avatar ring cr7" style={{ width: size, height: size }}>
      <JerseySvg num="7" color="#f4f4f4" text="CR7" dark />
    </div>
  );
}

export function Confetti({ count = 140 }: { count?: number }) {
  const pieces = useRef(
    Array.from({ length: count }, () => ({
      left: Math.random() * 100,
      delay: Math.random() * 2.5,
      dur: 2.5 + Math.random() * 2.5,
      color: ['#ffd166', '#ff8c1a', '#3d7bff', '#ffffff', '#33d17a', '#ff4d6d'][Math.floor(Math.random() * 6)],
      rot: Math.random() * 360,
      w: 6 + Math.random() * 8,
    }))
  ).current;
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <i key={i} style={{ left: p.left + '%', animationDelay: p.delay + 's', animationDuration: p.dur + 's', background: p.color, transform: `rotate(${p.rot}deg)`, width: p.w, height: p.w * 0.45 }} />
      ))}
    </div>
  );
}

export function Victory({ title, subtitle, onClose, trophy = '🏆' }: { title: Bi; subtitle?: Bi; onClose: () => void; trophy?: string }) {
  useEffect(() => {
    sfx.fanfare();
  }, []);
  return (
    <div className="victory">
      <Confetti />
      <div className="victory-lights" />
      <div className="victory-box">
        <div className="trophy-big">{trophy}</div>
        <h2 className="gold-text"><T t={title} /></h2>
        {subtitle && <p><T t={subtitle} /></p>}
        <button className="btn primary" onClick={onClose}>
          <T es="Continuar" hy="Շարունակել" />
        </button>
      </div>
    </div>
  );
}

export function Toasts() {
  const [items, setItems] = useState<{ id: number; es: string; hy: string; icon?: string }[]>([]);
  useEffect(() => {
    setToast((t) => {
      const id = Date.now() + Math.random();
      setItems((x) => [...x, { ...t, id }]);
      sfx.good();
      setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4200);
    });
  }, []);
  return (
    <div className="toasts">
      {items.map((t) => (
        <div key={t.id} className="toast">
          <span className="toast-icon">{t.icon || '⭐'}</span>
          <T es={t.es} hy={t.hy} />
        </div>
      ))}
    </div>
  );
}

export function SettingsButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="btn ghost icon" onClick={() => setOpen(true)} aria-label="Ajustes" title="Ajustes">⚙️</button>
      {open && <SettingsModal onClose={() => setOpen(false)} />}
    </>
  );
}

export function SettingsModal({ onClose }: { onClose: () => void }) {
  const p = useProfile();
  const s = p.settings;
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<Bi | null>(null);
  const Q: { k: Quality; es: string; hy: string }[] = [
    { k: 'bajo', es: 'Bajo', hy: 'Ցածր' },
    { k: 'medio', es: 'Medio', hy: 'Միջին' },
    { k: 'alto', es: 'Alto', hy: 'Բարձր' },
    { k: 'ultra', es: 'Ultra', hy: 'Ուլտրա' },
  ];
  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <h2><T es="Ajustes" hy="Կարգավորումներ" /></h2>
        <div className="set-row">
          <T es="Calidad gráfica 3D" hy="3D գրաֆիկայի որակ" />
          <div className="seg">
            {Q.map((q) => (
              <button key={q.k} className={'chip' + (s.quality === q.k ? ' on' : '')} onClick={() => store.settings({ quality: q.k })}>
                <T es={q.es} hy={q.hy} />
              </button>
            ))}
          </div>
        </div>
        <div className="set-row">
          <T es="Vista del tablero" hy="Խաղատախտակի տեսք" />
          <div className="seg">
            <button className={'chip' + (s.view === '3d' && !s.lite ? ' on' : '')} onClick={() => store.settings({ view: '3d', lite: false })}>3D</button>
            <button className={'chip' + (s.view === '2d' ? ' on' : '')} onClick={() => store.settings({ view: '2d' })}>2D</button>
          </div>
        </div>
        <div className="set-row">
          <T es="Modo ligero (dispositivos lentos)" hy="Թեթև ռեժիմ (դանդաղ սարքերի համար)" />
          <Toggle on={s.lite} set={(v) => store.settings({ lite: v, view: v ? '2d' : s.view })} />
        </div>
        <div className="set-row">
          <T es="Música de fondo" hy="Ֆոնային երաժշտություն" />
          <Toggle on={s.music} set={(v) => { store.settings({ music: v }); v ? startMusic() : stopMusic(); }} />
        </div>
        <div className="set-row">
          <T es="Efectos de sonido" hy="Ձայնային էֆեկտներ" />
          <Toggle on={s.sfx} set={(v) => store.settings({ sfx: v })} />
        </div>
        <div className="set-row">
          <T es="Voz automática del entrenador" hy="Մարզչի ավտոմատ ձայն" />
          <Toggle on={s.voice} set={(v) => store.settings({ voice: v })} />
        </div>
        <div className="set-row">
          <T es="Explicar en español y en armenio (con subtítulos)" hy="Բացատրել իսպաներեն և հայերեն (ենթագրերով)" />
          <Toggle on={s.bilingual !== false} set={(v) => store.settings({ bilingual: v })} />
        </div>
        <div className="set-row">
          <T es="Pantalla completa" hy="Լիաէկրան ռեժիմ" />
          <button className="btn small" onClick={toggleFullscreen}>⛶</button>
        </div>
        <div className="set-row wrap">
          <T es="Progreso" hy="Առաջընթաց" />
          <div className="seg">
            <button className="btn small" onClick={() => store.export()}>⬇ <T es="Exportar" hy="Արտահանել" /></button>
            <button className="btn small" onClick={() => fileRef.current?.click()}>⬆ <T es="Importar" hy="Ներմուծել" /></button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                try {
                  await store.import(f);
                  setMsg({ es: 'Progreso importado correctamente.', hy: 'Առաջընթացը հաջողությամբ ներմուծվեց։' });
                } catch {
                  setMsg({ es: 'El archivo no es válido.', hy: 'Ֆայլը վավեր չէ։' });
                }
              }}
            />
          </div>
        </div>
        {msg && <p className="note"><T t={msg} /></p>}
        <button className="btn primary" onClick={onClose}><T es="Cerrar" hy="Փակել" /></button>
      </div>
    </div>
  );
}

export function toggleFullscreen() {
  const d = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
  const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => void };
  if (document.fullscreenElement || d.webkitFullscreenElement) (document.exitFullscreen?.() ?? d.webkitExitFullscreen?.());
  else (el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.());
}

export function Toggle({ on, set }: { on: boolean; set: (v: boolean) => void }) {
  return (
    <button className={'toggle' + (on ? ' on' : '')} onClick={() => set(!on)} aria-pressed={on}>
      <span />
    </button>
  );
}

/** Coach / speaker bubble with avatar, Spanish text (tap → Armenian) and 🔊. */
export function Coach({ text, who = 'coach', mood }: { text: Bi; who?: 'coach' | 'cr7' | 'raz'; mood?: 'good' | 'bad' }) {
  return (
    <div className={'coach ' + (mood || '')}>
      <div className="coach-av">{who === 'cr7' ? <CR7Avatar size={52} /> : who === 'raz' ? <RazAvatar size={52} /> : <div className="avatar ring coach-ico">🧑‍🏫</div>}</div>
      <div className="coach-bubble">
        <small className="coach-name">{who === 'cr7' ? 'CR7' : who === 'raz' ? 'RAZ 7' : 'Entrenador'}</small>
        <T t={text} />
        <Say text={text.es} hy={text.hy} small />
      </div>
    </div>
  );
}

/** Multiple-choice option: tap the letter (or row) to answer, tap the text to translate. */
export function Options({ options, onPick, state }: { options: Bi[]; onPick: (i: number) => void; state?: { picked?: number; correct?: number } }) {
  return (
    <div className="opts">
      {options.map((o, i) => {
        const cls = state?.correct === i && state?.picked !== undefined ? ' right' : state?.picked === i ? ' wrong' : '';
        return (
          <div key={i} className={'opt' + cls} onClick={() => onPick(i)}>
            <button className="opt-letter" onClick={(e) => { e.stopPropagation(); onPick(i); }}>{'ABCD'[i]}</button>
            <span className="opt-text" onClick={(e) => e.stopPropagation()}><T t={o} /></span>
            <button className="opt-pick" onClick={(e) => { e.stopPropagation(); onPick(i); }} aria-label="Elegir">✓</button>
          </div>
        );
      })}
      <p className="hint-line">
        <T es="Toca el texto para traducir; toca la letra o ✓ para responder." hy="Հպիր տեքստին՝ թարգմանելու համար, հպիր տառին կամ ✓-ին՝ պատասխանելու համար։" />
      </p>
    </div>
  );
}

export function shuffle<X>(a: X[]): X[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}
