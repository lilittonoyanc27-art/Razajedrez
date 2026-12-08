import { T } from '../i18n/T';
import { TopBar, RazAvatar } from '../components/ui';
import { ACHIEVEMENTS, TROPHIES, RANKS, rankOf, useProfile } from '../lib/storage';
import type { ScreenProps } from './types';

export default function Trophies({ onBack }: ScreenProps) {
  const p = useProfile();
  const r = rankOf(p.xp);
  return (
    <div className="screen">
      <TopBar title={{ es: 'Mis trofeos', hy: 'Իմ գավաթները' }} onBack={onBack} />
      <div className="panel center">
        <div className="raz-poster">
          <img src="/raz7-full.jpg" alt="RAZ 7" onError={(e) => ((e.currentTarget.parentElement as HTMLElement).style.display = 'none')} />
          <span className="raz-poster-tag">RAZ 7</span>
        </div>
        <RazAvatar size={110} />
        <h2 className="gold-text">RAZ 7 · <T es={r.rank.es} hy={r.rank.hy} /></h2>
        {p.tournament.champion && <p className="champion-badge"><T es="¡RAZ 7 — CAMPEÓN DEL MUNDO!" hy="RAZ 7 — ԱՇԽԱՐՀԻ ՉԵՄՊԻՈՆ։" /></p>}
      </div>
      <h3 className="section-title"><T es="Vitrina de copas" hy="Գավաթների ցուցափեղկ" /></h3>
      <div className="trophy-shelf">
        {Object.entries(TROPHIES).map(([id, t]) => {
          const has = p.trophies.includes(id);
          return (
            <div key={id} className={'trophy' + (has ? ' has' : '')}>
              <span className="trophy-ico">{has ? '🏆' : '🔒'}</span>
              <T t={t} />
            </div>
          );
        })}
      </div>
      <h3 className="section-title"><T es="Medallas" hy="Մեդալներ" /></h3>
      <div className="trophy-shelf">
        {Object.entries(ACHIEVEMENTS).map(([id, a]) => {
          const has = p.medals.includes(id);
          return (
            <div key={id} className={'trophy medal' + (has ? ' has' : '')}>
              <span className="trophy-ico">{has ? a.icon : '🔒'}</span>
              <T es={a.es} hy={a.hy} />
            </div>
          );
        })}
      </div>
      <h3 className="section-title"><T es="Rangos" hy="Կոչումներ" /></h3>
      <div className="ranks">
        {RANKS.map((k, i) => (
          <div key={k.es} className={'rank-step' + (i <= r.index ? ' on' : '')}>
            <b>{i + 1}</b> <T es={k.es} hy={k.hy} /> <small>{k.xp} XP</small>
          </div>
        ))}
      </div>
    </div>
  );
}
