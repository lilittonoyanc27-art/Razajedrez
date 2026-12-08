import { lazy, Suspense, useEffect, useState } from 'react';
import { T, Say } from '../i18n/T';
import { RazAvatar, SettingsButton, toggleFullscreen } from '../components/ui';
import { rankOf, store, useProfile } from '../lib/storage';
import { speak } from '../lib/speech';
import { startMusic, stopMusic } from '../lib/audio';
import { webglOK } from '../chess/ChessBoard';

const HeroScene = lazy(() => import('./HeroScene'));

const WELCOME = { es: '¡Bienvenido, Raz! ¡Los grandes campeones también son grandes estrategas!', hy: 'Բարի գալուստ, Ռազ։ Մեծ չեմպիոնները նաև մեծ ռազմավարներ են։' };

export default function Home({ onStart }: { onStart: () => void }) {
  const p = useProfile();
  const r = rankOf(p.xp);
  const [intro, setIntro] = useState(() => !sessionStorage.getItem('raz7-intro'));
  useEffect(() => {
    if (!intro) return;
    const t = setTimeout(() => {
      setIntro(false);
      sessionStorage.setItem('raz7-intro', '1');
    }, 3200);
    return () => clearTimeout(t);
  }, [intro]);

  const wins = Object.values(p.wins).reduce((a, b) => a + b, 0);
  const show3d = webglOK() && !p.settings.lite;

  return (
    <div className="home">
      {intro && (
        <div className="intro" onClick={() => setIntro(false)}>
          <div className="intro-ball">⚽</div>
          <div className="intro-pieces">♔ ♕ ♖ ♗ ♘ ♙</div>
          <div className="intro-logo">
            <span className="logo-raz">RAZ</span>
            <span className="logo-7">7</span>
          </div>
          <div className="intro-sub">GRAND MASTERS 3D</div>
        </div>
      )}
      <div className="home-bg">
        {show3d && (
          <Suspense fallback={null}>
            <HeroScene quality={p.settings.quality} />
          </Suspense>
        )}
      </div>
      <div className="home-top">
        <button
          className="btn ghost icon"
          onClick={() => {
            const v = !p.settings.music;
            store.settings({ music: v });
            v ? startMusic() : stopMusic();
          }}
          title="Música"
        >
          {p.settings.music ? '🔊' : '🔇'}
        </button>
        <button className="btn ghost icon" onClick={toggleFullscreen} title="Pantalla completa">⛶</button>
        <SettingsButton />
      </div>

      <div className="home-content">
        <h1 className="logo">
          <span className="logo-raz">RAZ</span>
          <span className="logo-7">7</span>
          <span className="logo-dash">—</span>
          <span className="logo-gm">GRAND MASTERS <b>3D</b></span>
        </h1>

        <div className="hero-center">
          <div className="medal-orbit">
            <span>🏆</span>
            <span>🥇</span>
            <span>♛</span>
            <span>⚽</span>
            <span>♞</span>
            <span>🏅</span>
          </div>
          <RazAvatar size={230} />
          <div className="jersey-num">7</div>
        </div>

        <div className="welcome">
          <T t={WELCOME} />
          <Say text={WELCOME.es} hy={WELCOME.hy} />
        </div>

        <div className="profile-card">
          <div>
            <small><T es="Jugador" hy="Խաղացող" /></small>
            <b>RAZ 7</b>
          </div>
          <div>
            <small><T es="Rango" hy="Կոչում" /></small>
            <b><T es={r.rank.es} hy={r.rank.hy} /></b>
          </div>
          <div>
            <small>XP</small>
            <b>{p.xp}</b>
          </div>
          <div>
            <small><T es="Victorias" hy="Հաղթանակներ" /></small>
            <b>{wins}</b>
          </div>
          <div>
            <small><T es="Trofeos" hy="Գավաթներ" /></small>
            <b>{p.trophies.length} 🏆</b>
          </div>
          <div className="rank-bar"><i style={{ width: Math.round(r.progress * 100) + '%' }} /></div>
        </div>

        <button
          className="btn primary huge"
          onClick={() => {
            speak('¡Vamos, Raz!');
            if (p.settings.music) startMusic();
            onStart();
          }}
        >
          ▶ <T es="JUGAR" hy="ԽԱՂԱԼ" />
        </button>

        <p className="motto">
          <T es="PIENSA COMO UN MAESTRO. JUEGA COMO UN CAMPEÓN. RAZ 7" hy="Մտածիր վարպետի պես։ Խաղա չեմպիոնի պես։ RAZ 7" />
        </p>
        <p className="motto-hy">Մտածիր վարպետի պես։ Խաղա չեմպիոնի պես։</p>
      </div>
    </div>
  );
}
