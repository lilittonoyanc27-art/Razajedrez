// Race board engine shared by Parchís and Ludo (each with its own rules config).
import { useEffect, useMemo, useRef, useState } from 'react';
import { T, type Bi } from '../i18n/T';
import { Die, PLAYER_COLORS, playerName, WinOverlay, type Setup } from './common';
import { Coach } from '../components/ui';
import { store } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak } from '../lib/speech';

export type RaceRules = {
  id: 'parchis' | 'ludo';
  trackLen: number;
  seatSpacing: number; // squares between seats' starts
  travel: number; // track squares a token walks before entering its corridor
  corridor: number; // corridor squares (goal is the last+1)
  exitRoll: number;
  safeOffsets: number[]; // safe squares relative to each seat start
  barriers: boolean;
  captureBonus: number;
  goalBonus: number;
  sixAsSeven: boolean;
  threeSixPenalty: 'home' | 'pass';
  forceExit: boolean;
};

type Tok = number; // -1 base, 0..goal
type Move = { token: number; to: Tok; capture?: { p: number; t: number }; exit?: boolean; goal?: boolean };

const bi = (es: string, hy: string): Bi => ({ es, hy });

export function RaceGame({ rules, setup, restart, exit }: { rules: RaceRules; setup: Setup; restart: () => void; exit: () => void }) {
  const N = setup.players;
  const seats = N === 2 ? [0, 2] : N === 3 ? [0, 1, 2] : [0, 1, 2, 3];
  const goal = rules.travel + rules.corridor;
  const [toks, setToks] = useState<Tok[][]>(() => seats.map(() => [-1, -1, -1, -1]));
  const [turn, setTurn] = useState(0);
  const [roll, setRoll] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [bonus, setBonus] = useState(0);
  const [sixes, setSixes] = useState(0);
  const [lastMoved, setLastMoved] = useState<number | null>(null);
  const [msg, setMsg] = useState<Bi>(bi('Es tu turno. Tira el dado.', 'Քո հերթն է։ Նետիր զառը։'));
  const [winner, setWinner] = useState<number | null>(null);
  const [tilt, setTilt] = useState(true);
  const busy = useRef(false);
  const pendingAgain = useRef(false);

  const isHuman = (p: number) => p < setup.humans;
  const start = (p: number) => seats[p] * rules.seatSpacing;
  const absPos = (p: number, rel: number) => (start(p) + rel) % rules.trackLen;
  const safeSet = useMemo(() => {
    const s = new Set<number>();
    for (let k = 0; k < 4; k++) rules.safeOffsets.forEach((o) => s.add((k * rules.seatSpacing + o) % rules.trackLen));
    return s;
  }, [rules]);

  const occupants = (state: Tok[][], abs: number) => {
    const out: { p: number; t: number }[] = [];
    state.forEach((arr, p) => arr.forEach((rel, t) => { if (rel >= 0 && rel < rules.travel && absPos(p, rel) === abs) out.push({ p, t }); }));
    return out;
  };

  const legal = (state: Tok[][], p: number, d: number, isBonus = false): Move[] => {
    const out: Move[] = [];
    state[p].forEach((rel, t) => {
      if (rel === goal) return;
      if (rel === -1) {
        if (isBonus || d !== rules.exitRoll) return;
        const occ = occupants(state, absPos(p, 0));
        const own = occ.filter((o) => o.p === p).length;
        if (rules.barriers && own >= 2) return;
        const enemy = occ.find((o) => o.p !== p);
        out.push({ token: t, to: 0, exit: true, capture: enemy });
        return;
      }
      const to = rel + d;
      if (to > goal) return;
      // barriers block passing
      if (rules.barriers) {
        for (let k = rel + 1; k <= Math.min(to, rules.travel - 1); k++) {
          const occ = occupants(state, absPos(p, k));
          if (occ.length >= 2 && occ[0].p === occ[1].p && occ[0].p !== p) return;
        }
      }
      if (to < rules.travel) {
        const abs = absPos(p, to);
        const occ = occupants(state, abs);
        if (rules.barriers && occ.length >= 2) return;
        const enemy = occ.find((o) => o.p !== p);
        const capture = enemy && !safeSet.has(abs) ? enemy : undefined;
        out.push({ token: t, to, capture });
      } else out.push({ token: t, to, goal: to === goal });
    });
    if (rules.forceExit && !isBonus) {
      const ex = out.filter((m) => m.exit);
      if (ex.length) return ex;
    }
    return out;
  };

  const danger = (state: Tok[][], p: number, rel: number) => {
    if (rel < 0 || rel >= rules.travel) return 0;
    const abs = absPos(p, rel);
    if (safeSet.has(abs)) return 0;
    let n = 0;
    state.forEach((arr, q) => {
      if (q === p) return;
      arr.forEach((r) => {
        if (r < 0 || r >= rules.travel) return;
        const qa = absPos(q, r);
        const dist = (abs - qa + rules.trackLen) % rules.trackLen;
        if (dist >= 1 && dist <= 6) n++;
      });
    });
    return n;
  };

  const scoreMove = (state: Tok[][], p: number, m: Move) => {
    let s = 0;
    if (m.capture) s += 60;
    if (m.goal) s += 45;
    if (m.exit) s += 35;
    if (m.to >= rules.travel) s += 20;
    if (m.to < rules.travel && safeSet.has(absPos(p, m.to))) s += 12;
    const from = state[p][m.token];
    s += danger(state, p, from) * 10 - danger(state, p, m.to) * 14;
    s += m.to / 10;
    return s;
  };

  const choose = (state: Tok[][], p: number, ms: Move[]) => {
    if (setup.difficulty === 1) return ms[Math.floor(Math.random() * ms.length)];
    const sc = ms.map((m) => ({ m, s: scoreMove(state, p, m) + (setup.difficulty === 2 ? Math.random() * 15 : 0) }));
    sc.sort((a, b) => b.s - a.s);
    return sc[0].m;
  };

  const name = (p: number) => playerName(p, setup.humans);
  const colorName = (p: number) => PLAYER_COLORS[seats[p]];

  const endTurn = (p: number, again: boolean) => {
    setRoll(null);
    if (again) {
      setMsg(isHuman(p) ? bi('Has sacado un seis: vuelves a tirar.', 'Վեց գցեցիր․ նորից ես նետում։') : bi(name(p).es + ' vuelve a tirar.', name(p).hy + '-ը նորից է նետում։'));
      return;
    }
    const n = (p + 1) % N;
    setTurn(n);
    setSixes(0);
    setMsg(isHuman(n) ? bi(`${name(n).es}: es tu turno. Tira el dado.`, `${name(n).hy}․ քո հերթն է։ Նետիր զառը։`) : bi('Turno de ' + name(n).es + '.', name(n).hy + '-ի հերթն է։'));
  };

  const applyMove = (state: Tok[][], p: number, m: Move, d: number, wasBonus: boolean) => {
    const ns = state.map((a) => [...a]);
    ns[p][m.token] = m.to;
    let newBonus = 0;
    if (m.capture) {
      ns[m.capture.p][m.capture.t] = -1;
      sfx.capture();
      newBonus = rules.captureBonus;
      const t = rules.captureBonus ? bi(`¡Has comido una ficha! Cuentas ${rules.captureBonus}.`, `Դու կերար խաղաքար։ Հաշվում ես ${rules.captureBonus}։`) : bi('¡Has capturado una ficha! Vuelve a su casa.', 'Դու վերցրիր խաղաքար։ Այն վերադառնում է տուն։');
      setMsg(isHuman(p) ? t : bi(name(p).es + ' ha capturado una ficha.', name(p).hy + '-ը վերցրեց խաղաքար։'));
      isHuman(p) ? speak(t.es, { hy: t.hy }) : speak('Ficha capturada.');
    } else if (m.goal) {
      sfx.good();
      newBonus = rules.goalBonus;
      setMsg(bi('¡Ficha en la meta!' + (rules.goalBonus ? ` Cuentas ${rules.goalBonus}.` : ''), 'Խաղաքարը եզրագծում է։' + (rules.goalBonus ? ` Հաշվում ես ${rules.goalBonus}։` : '')));
    } else sfx.move();
    setToks(ns);
    setLastMoved(m.token);
    if (ns[p].every((r) => r === goal)) {
      setWinner(p);
      if (p === 0) store.win(rules.id, 70 + setup.difficulty * 15, 25);
      else store.played(rules.id);
      return;
    }
    if (newBonus) {
      const bm = legal(ns, p, newBonus, true);
      if (bm.length) {
        setBonus(newBonus);
        setRoll(newBonus);
        if (!isHuman(p)) {
          setTimeout(() => {
            const c = choose(ns, p, bm);
            setBonus(0);
            applyMove(ns, p, c, newBonus, true);
          }, 700);
        }
        return;
      }
    }
    setBonus(0);
    endTurn(p, pendingAgain.current);
  };

  const doRoll = async () => {
    if (busy.current || winner !== null || roll !== null) return;
    busy.current = true;
    setRolling(true);
    sfx.dice();
    await new Promise((r) => setTimeout(r, 550));
    setRolling(false);
    let d = 1 + Math.floor(Math.random() * 6);
    const p = turn;
    const ns = sixes + (d === 6 ? 1 : 0);
    if (d === 6 && rules.sixAsSeven && toks[p].every((r) => r !== -1)) d = 7;
    setRoll(d);
    busy.current = false;
    if (ns === 3) {
      sfx.bad();
      if (rules.threeSixPenalty === 'home' && lastMoved !== null && toks[p][lastMoved] >= 0 && toks[p][lastMoved] < rules.travel) {
        const st = toks.map((a) => [...a]);
        st[p][lastMoved] = -1;
        setToks(st);
        setMsg(bi('¡Tres seises! Tu última ficha vuelve a casa.', 'Երեք վեց։ Քո վերջին խաղաքարը վերադառնում է տուն։'));
      } else setMsg(bi('¡Tres seises! Pierdes el turno.', 'Երեք վեց։ Բաց ես թողնում հերթը։'));
      setTimeout(() => { setSixes(0); endTurn(p, false); }, 1400);
      return;
    }
    setSixes(ns);
    pendingAgain.current = d === 6 || d === 7;
    const ms = legal(toks, p, d);
    if (!ms.length) {
      const has = toks[p].some((r) => r === -1);
      setMsg(has && d !== rules.exitRoll ? bi(`No puedes mover. Necesitas un ${rules.exitRoll === 5 ? 'cinco' : 'seis'} para salir.`, `Չես կարող շարժվել։ Դուրս գալու համար պետք է ${rules.exitRoll}։`) : bi('No puedes mover. Pasa el turno.', 'Չես կարող շարժվել։ Հերթը անցնում է։'));
      setTimeout(() => endTurn(p, pendingAgain.current), 1200);
      return;
    }
    if (!isHuman(p)) {
      setTimeout(() => applyMove(toks, p, choose(toks, p, ms), d, false), 650);
    } else setMsg(bi(`Has sacado un ${d}. Elige una ficha.`, `Գցեցիր ${d}։ Ընտրիր խաղաքարը։`));
  };

  // CPU auto-roll
  useEffect(() => {
    if (winner !== null || isHuman(turn) || roll !== null || bonus) return;
    const t = setTimeout(doRoll, 750);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, roll, winner, bonus, sixes]);

  const humanMoves = roll !== null && isHuman(turn) ? legal(toks, turn, roll, bonus > 0) : [];
  const suggestion = setup.training && humanMoves.length ? [...humanMoves].sort((a, b) => scoreMove(toks, turn, b) - scoreMove(toks, turn, a))[0] : null;

  const clickToken = (p: number, t: number) => {
    if (p !== turn || !isHuman(p) || roll === null) return;
    const m = humanMoves.find((m) => m.token === t);
    if (!m) {
      sfx.bad();
      setMsg(bi('Esa ficha no puede moverse con este número.', 'Այդ խաղաքարը չի կարող շարժվել այս թվով։'));
      return;
    }
    const wasBonus = bonus > 0;
    setBonus(0);
    applyMove(toks, p, m, roll, wasBonus);
  };

  // ---------- geometry ----------
  const R = 41;
  const angleOf = (abs: number) => (abs / rules.trackLen) * Math.PI * 2 + Math.PI / 2 + (Math.PI * 2 * 0.5) / rules.trackLen;
  const cellXY = (abs: number) => {
    const a = angleOf(abs);
    return [50 + Math.cos(a) * R, 50 + Math.sin(a) * R];
  };
  const corridorXY = (p: number, k: number) => {
    const entryAbs = absPos(p, rules.travel - 1);
    const a = angleOf(entryAbs) + (Math.PI * 2 * 0.5) / rules.trackLen;
    const rr = R - ((k + 1) / (rules.corridor + 1)) * (R - 6);
    return [50 + Math.cos(a) * rr, 50 + Math.sin(a) * rr];
  };
  const baseXY = (p: number, t: number) => {
    const a = angleOf(start(p));
    const cx = 50 + Math.cos(a) * 56 * 0.86, cy = 50 + Math.sin(a) * 56 * 0.86;
    const off = [[-3, -3], [3, -3], [-3, 3], [3, 3]][t];
    return [Math.max(4, Math.min(96, cx + off[0])), Math.max(4, Math.min(96, cy + off[1]))];
  };
  const tokXY = (p: number, t: number, rel: number) => {
    if (rel === -1) return baseXY(p, t);
    if (rel === goal) {
      const a = angleOf(start(p));
      return [50 + Math.cos(a) * 4 + (t - 1.5) * 1.6, 50 + Math.sin(a) * 4];
    }
    if (rel >= rules.travel) return corridorXY(p, rel - rules.travel);
    return cellXY(absPos(p, rel));
  };

  const stackOffset = (p: number, t: number) => {
    const rel = toks[p][t];
    if (rel < 0 || rel === goal) return [0, 0];
    let idx = 0;
    toks.forEach((arr, q) => arr.forEach((r, s) => {
      if ((q < p || (q === p && s < t)) && r >= 0 && r !== goal && tokXY(q, s, r).join() === tokXY(p, t, rel).join()) idx++;
    }));
    return [idx * 1.6, -idx * 1.6];
  };

  return (
    <div className="bg-layout">
      <div className={'board3d-wrap' + (tilt ? ' tilt' : '')}>
        <div className={'race-board ' + rules.id}>
          <div className="race-center">{rules.id === 'parchis' ? '🏁' : '🏠'}</div>
          {Array.from({ length: rules.trackLen }, (_, abs) => {
            const [x, y] = cellXY(abs);
            const seat = [0, 1, 2, 3].find((k) => k * rules.seatSpacing === abs);
            return (
              <div key={abs} className={'race-cell' + (safeSet.has(abs) ? ' safe' : '')} style={{ left: x + '%', top: y + '%', background: seat !== undefined ? PLAYER_COLORS[seat].css : undefined }}>
                {safeSet.has(abs) && seat === undefined ? '★' : ''}
              </div>
            );
          })}
          {seats.map((s, p) =>
            Array.from({ length: rules.corridor }, (_, k) => {
              const [x, y] = corridorXY(p, k);
              return <div key={'c' + p + k} className="race-cell corridor" style={{ left: x + '%', top: y + '%', background: PLAYER_COLORS[s].css + '88' }} />;
            })
          )}
          {seats.map((s, p) => {
            const [x, y] = baseXY(p, 0);
            return <div key={'b' + p} className="race-base" style={{ left: x + 3 + '%', top: y + 3 + '%', borderColor: PLAYER_COLORS[s].css }} />;
          })}
          {toks.map((arr, p) =>
            arr.map((rel, t) => {
              const [x, y] = tokXY(p, t, rel);
              const [ox, oy] = stackOffset(p, t);
              const movable = humanMoves.some((m) => m.token === t) && p === turn;
              const sug = suggestion && suggestion.token === t && p === turn;
              return (
                <button
                  key={p + '-' + t}
                  className={'token' + (movable ? ' movable' : '') + (sug ? ' suggest' : '')}
                  style={{ left: x + ox + '%', top: y + oy + '%', background: PLAYER_COLORS[seats[p]].css }}
                  onClick={() => clickToken(p, t)}
                  aria-label={'Ficha ' + (t + 1)}
                />
              );
            })
          )}
        </div>
      </div>
      <div className="panel side">
        <div className="turn-tag" style={{ borderColor: colorName(turn).css }}>
          <span className="dot" style={{ background: colorName(turn).css }} /> <T t={name(turn)} /> · <T es={colorName(turn).es} hy={colorName(turn).hy} />
        </div>
        <div className="dice-row">
          <Die value={roll && roll <= 6 ? roll : roll === 7 ? 6 : null} rolling={rolling} onClick={doRoll} disabled={!isHuman(turn) || roll !== null || winner !== null} />
          {roll !== null && roll > 6 && <b className="big-num">{roll}</b>}
          {isHuman(turn) && roll === null && winner === null && (
            <button className="btn primary" onClick={doRoll}>🎲 <T es="Tira el dado" hy="Նետիր զառը" /></button>
          )}
        </div>
        <Coach text={msg} />
        {suggestion && <p className="note">💡 <T es="Pista: mueve la ficha que brilla." hy="Հուշում․ շարժիր փայլող խաղաքարը։" /></p>}
        <div className="scores">
          {seats.map((s, p) => (
            <div key={p} className="score-row">
              <span className="dot" style={{ background: PLAYER_COLORS[s].css }} /> <T t={name(p)} />: {toks[p].filter((r) => r === goal).length}/4 🏁
            </div>
          ))}
        </div>
        <div className="row-btns">
          <button className="btn small" onClick={() => setTilt(!tilt)}>{tilt ? '2D' : '3D'}</button>
          <button className="btn small" onClick={restart}>↻ <T es="Reiniciar" hy="Վերսկսել" /></button>
        </div>
      </div>
      {winner !== null && <WinOverlay winner={name(winner)} onAgain={restart} onExit={exit} />}
    </div>
  );
}
