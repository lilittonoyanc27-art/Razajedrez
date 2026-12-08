import { T } from '../i18n/T';
import { TopBar } from '../components/ui';
import { rankOf, store, useProfile } from '../lib/storage';
import type { ScreenProps } from './types';

const GAME_NAMES: Record<string, { es: string; hy: string }> = {
  chess: { es: 'Ajedrez', hy: 'Շախմատ' },
  cristiano: { es: 'Contra CR7', hy: 'CR7-ի դեմ' },
  laser: { es: 'Láser 3D', hy: 'Լազեր 3D' },
  parchis: { es: 'Parchís', hy: 'Պարչիս' },
  ludo: { es: 'Ludo', hy: 'Լուդո' },
  damas: { es: 'Damas', hy: 'Շաշկի' },
  domino: { es: 'Dominó', hy: 'Դոմինո' },
  oca: { es: 'La oca', hy: 'Սագի խաղ' },
  millonario: { es: 'El millonario', hy: 'Միլիոնատերը' },
  pasapalabra: { es: 'Pasapalabra', hy: 'Պասապալաբրա' },
};

export default function Progress({ onBack }: ScreenProps) {
  const p = useProfile();
  const r = rankOf(p.xp);
  const wins = Object.values(p.wins).reduce((a, b) => a + b, 0);
  const played = Object.values(p.played).reduce((a, b) => a + b, 0);
  const stats = [
    { es: 'Puntos de experiencia', hy: 'Փորձի միավորներ', v: p.xp, icon: '⭐' },
    { es: 'Monedas', hy: 'Մետաղադրամներ', v: p.coins, icon: '🪙' },
    { es: 'Lecciones completadas', hy: 'Ավարտված դասեր', v: p.lessonsDone.length + ' / 15', icon: '🎓' },
    { es: 'Problemas resueltos', hy: 'Լուծված խնդիրներ', v: p.puzzlesSolved.length, icon: '🧩' },
    { es: 'Palabras estudiadas', hy: 'Ուսումնասիրված բառեր', v: p.wordsLearned.length, icon: '🗣️' },
    { es: 'Partidas ganadas', hy: 'Հաղթած պարտիաներ', v: wins, icon: '🏅' },
    { es: 'Partidas jugadas', hy: 'Խաղացած պարտիաներ', v: played, icon: '🎮' },
    { es: 'Medallas', hy: 'Մեդալներ', v: p.medals.length, icon: '🥇' },
    { es: 'Trofeos', hy: 'Գավաթներ', v: p.trophies.length, icon: '🏆' },
  ];
  return (
    <div className="screen">
      <TopBar title={{ es: 'Mi progreso', hy: 'Իմ առաջընթացը' }} onBack={onBack} />
      <div className="panel">
        <h2><T es={'Rango actual: ' + r.rank.es} hy={'Ներկա կոչումը՝ ' + r.rank.hy} /></h2>
        {r.next && <T es={`Siguiente rango: ${r.next.es} (${r.next.xp} XP)`} hy={`Հաջորդ կոչումը՝ ${r.next.hy} (${r.next.xp} XP)`} />}
        <div className="rank-bar big"><i style={{ width: Math.round(r.progress * 100) + '%' }} /></div>
      </div>
      <div className="stats-grid">
        {stats.map((s) => (
          <div key={s.es} className="stat">
            <span className="stat-ico">{s.icon}</span>
            <b>{s.v}</b>
            <T es={s.es} hy={s.hy} />
          </div>
        ))}
      </div>
      <div className="panel">
        <h3><T es="Victorias por juego" hy="Հաղթանակներ ըստ խաղերի" /></h3>
        <div className="bars">
          {Object.keys(GAME_NAMES).map((g) => (
            <div key={g} className="bar-row">
              <span><T t={GAME_NAMES[g]} /></span>
              <div className="bar"><i style={{ width: Math.min(100, (p.wins[g] || 0) * 10) + '%' }} /></div>
              <b>{p.wins[g] || 0}</b>
            </div>
          ))}
        </div>
      </div>
      <div className="panel">
        <h3><T es="Palabras estudiadas recientemente" hy="Վերջերս ուսումնասիրված բառեր" /></h3>
        <div className="word-cloud">
          {p.wordsLearned.slice(-40).reverse().map((w) => (
            <span key={w} className="word">{w}</span>
          ))}
          {p.wordsLearned.length === 0 && <T es="Toca cualquier texto en español para aprender su traducción." hy="Հպիր իսպաներեն ցանկացած տեքստի՝ թարգմանությունը սովորելու համար։" />}
        </div>
      </div>
      <div className="panel">
        <h3><T es="Actividad reciente" hy="Վերջին գործողություններ" /></h3>
        <ul className="log">
          {p.log.slice(0, 12).map((l, i) => (
            <li key={i}>{new Date(l.t).toLocaleString()} — {l.text}</li>
          ))}
        </ul>
        <div className="row-btns">
          <button className="btn small" onClick={() => store.export()}>⬇ <T es="Exportar progreso" hy="Արտահանել առաջընթացը" /></button>
          <button className="btn small danger" onClick={() => { if (confirm('¿Borrar todo el progreso? / Ջնջե՞լ ամբողջ առաջընթացը։')) store.reset(); }}>🗑 <T es="Reiniciar progreso" hy="Զրոյացնել առաջընթացը" /></button>
        </div>
      </div>
    </div>
  );
}
