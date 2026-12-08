// El juego de la oca: 63-square spiral with the classic special squares.
import { useEffect, useMemo, useRef, useState } from 'react';
import { T, type Bi } from '../i18n/T';
import { Die, GameFrame, PLAYER_COLORS, playerName, WinOverlay, type Setup } from './common';
import { Coach } from '../components/ui';
import { store } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak, speakT } from '../lib/speech';
import type { ScreenProps } from '../screens/types';

const OCAS = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59];
const SPECIAL: Record<number, { icon: string; name: Bi }> = {
  6: { icon: '🌉', name: { es: 'Puente', hy: 'Կամուրջ' } },
  12: { icon: '🌉', name: { es: 'Puente', hy: 'Կամուրջ' } },
  19: { icon: '🏨', name: { es: 'Posada', hy: 'Իջևանատուն' } },
  26: { icon: '🎲', name: { es: 'Dados', hy: 'Զառեր' } },
  31: { icon: '🕳️', name: { es: 'Pozo', hy: 'Ջրհոր' } },
  42: { icon: '🌀', name: { es: 'Laberinto', hy: 'Լաբիրինթոս' } },
  53: { icon: '🎲', name: { es: 'Dados', hy: 'Զառեր' } },
  56: { icon: '⛓️', name: { es: 'Cárcel', hy: 'Բանտ' } },
  58: { icon: '💀', name: { es: 'Calavera', hy: 'Գանգ' } },
  63: { icon: '🏆', name: { es: 'Jardín de la oca', hy: 'Սագի այգի' } },
};

const RULES: Bi[] = [
  { es: 'Cada jugador tira el dado y avanza su ficha. Gana quien llega primero a la casilla 63.', hy: 'Յուրաքանչյուր խաղացող նետում է զառը և առաջ է տանում իր խաղաքարը։ Հաղթում է նա, ով առաջինը հասնում է 63-րդ վանդակ։' },
  { es: 'De oca a oca y tiro porque me toca: si caes en una oca, saltas a la siguiente oca y vuelves a tirar.', hy: 'Սագից սագ, և նետում եմ, որովհետև իմ հերթն է․ եթե ընկնում ես սագի վրա, թռչում ես հաջորդ սագին և նորից նետում։' },
  { es: 'De puente a puente y tiro porque me lleva la corriente: el puente 6 te lleva al 12 y vuelves a tirar.', hy: 'Կամրջից կամուրջ, և նետում եմ, որովհետև հոսանքն է ինձ տանում․ 6-րդ կամուրջը քեզ տանում է 12, և նորից ես նետում։' },
  { es: 'De dado a dado: en el 26 y el 53 avanzas otra vez el número que sacaste.', hy: 'Զառից զառ․ 26-ում և 53-ում նորից առաջ ես գնում գցածդ թվով։' },
  { es: 'Posada (19): pierdes un turno. Pozo (31): pierdes dos turnos. Cárcel (56): pierdes dos turnos.', hy: 'Իջևանատուն (19)․ բաց ես թողնում մեկ հերթ։ Ջրհոր (31)․ բաց ես թողնում երկու հերթ։ Բանտ (56)․ բաց ես թողնում երկու հերթ։' },
  { es: 'Laberinto (42): vuelves a la casilla 30. Calavera (58): vuelves a empezar desde la casilla 1.', hy: 'Լաբիրինթոս (42)․ վերադառնում ես 30-րդ վանդակ։ Գանգ (58)․ նորից սկսում ես 1-ին վանդակից։' },
  { es: 'Para entrar en el jardín de la oca (63) necesitas el número exacto. Si te pasas, retrocedes.', hy: 'Սագի այգի (63) մտնելու համար պետք է ճշգրիտ թիվը։ Եթե ավելի ես գցում, ետ ես գնում։' },
];

function spiral(): [number, number][] {
  // 63 cells in a 9x7 grid, clockwise spiral from the bottom-left corner inward
  const W = 9, H = 7;
  const seen = new Set<string>();
  const out: [number, number][] = [];
  let x = 0, y = H - 1, dx = 1, dy = 0;
  for (let i = 0; i < W * H; i++) {
    out.push([x, y]);
    seen.add(x + ',' + y);
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || nx >= W || ny < 0 || ny >= H || seen.has(nx + ',' + ny)) {
      [dx, dy] = [dy, -dx]; // turn left (counter-clockwise in screen coords => up first)
    }
    x += dx;
    y += dy;
  }
  return out;
}

export default function Oca({ onBack }: ScreenProps) {
  return (
    <GameFrame title={{ es: 'La oca', hy: 'Սագի խաղ' }} rules={RULES} onBack={onBack} minPlayers={2} maxPlayers={4} defaultPlayers={2}>
      {(setup, restart, exit) => <OcaGame setup={setup} restart={restart} exit={exit} />}
    </GameFrame>
  );
}

function OcaGame({ setup, restart, exit }: { setup: Setup; restart: () => void; exit: () => void }) {
  const N = setup.players;
  const cells = useMemo(spiral, []);
  const [pos, setPos] = useState<number[]>(() => Array(N).fill(0));
  const [skip, setSkip] = useState<number[]>(() => Array(N).fill(0));
  const [turn, setTurn] = useState(0);
  const [roll, setRoll] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [msg, setMsg] = useState<Bi>({ es: 'Es tu turno. Tira el dado.', hy: 'Քո հերթն է։ Նետիր զառը։' });
  const [winner, setWinner] = useState<number | null>(null);
  const [tilt, setTilt] = useState(true);
  const busy = useRef(false);
  const isHuman = (p: number) => p < setup.humans;
  const name = (p: number) => playerName(p, setup.humans);

  const say = (b: Bi) => {
    setMsg(b);
    speakT(b);
  };

  const next = (p: number, again: boolean, sk: number[]) => {
    setRoll(null);
    busy.current = false;
    if (again) return;
    let n = (p + 1) % N;
    const s = [...sk];
    for (let k = 0; k < N && s[n] > 0; k++) {
      s[n]--;
      n = (n + 1) % N;
    }
    setSkip(s);
    setTurn(n);
  };

  const doRoll = async () => {
    if (busy.current || winner !== null) return;
    busy.current = true;
    setRolling(true);
    sfx.dice();
    await new Promise((r) => setTimeout(r, 550));
    setRolling(false);
    const d = 1 + Math.floor(Math.random() * 6);
    setRoll(d);
    const p = turn;
    const ps = [...pos];
    const sk = [...skip];
    let target = ps[p] + d;
    if (target > 63) target = 63 - (target - 63);
    // animate step
    ps[p] = target;
    setPos([...ps]);
    sfx.move();
    await new Promise((r) => setTimeout(r, 650));
    let again = false;
    const who = name(p);
    if (target === 63) {
      setWinner(p);
      if (p === 0) store.win('oca', 50, 20);
      else store.played('oca');
      return;
    }
    if (OCAS.includes(target)) {
      const nx = OCAS.find((o) => o > target) ?? 63;
      ps[p] = nx;
      again = nx !== 63;
      say({ es: `${who.es}: ¡De oca a oca y tiro porque me toca!`, hy: `${who.hy}․ Սագից սագ, և նետում եմ, որովհետև իմ հերթն է։` });
      if (nx === 63) {
        setPos([...ps]);
        setWinner(p);
        if (p === 0) store.win('oca', 50, 20);
        return;
      }
    } else if (target === 6 || target === 12) {
      ps[p] = target === 6 ? 12 : 6;
      if (target === 12) ps[p] = 12;
      again = true;
      say({ es: `${who.es}: ¡De puente a puente y tiro porque me lleva la corriente!`, hy: `${who.hy}․ Կամրջից կամուրջ, և նետում եմ, որովհետև հոսանքն է ինձ տանում։` });
    } else if (target === 26 || target === 53) {
      ps[p] = Math.min(63, target + d);
      say({ es: `${who.es}: ¡De dado a dado! Avanzas ${d} más.`, hy: `${who.hy}․ Զառից զառ։ Առաջ ես գնում ևս ${d}։` });
      if (ps[p] === 63) {
        setPos([...ps]);
        setWinner(p);
        if (p === 0) store.win('oca', 50, 20);
        return;
      }
    } else if (target === 19) {
      sk[p] = 1;
      say({ es: `${who.es}: Posada. Pierdes un turno.`, hy: `${who.hy}․ Իջևանատուն։ Բաց ես թողնում մեկ հերթ։` });
    } else if (target === 31) {
      sk[p] = 2;
      say({ es: `${who.es}: ¡Has caído en el pozo! Pierdes dos turnos.`, hy: `${who.hy}․ Ընկար ջրհորը։ Բաց ես թողնում երկու հերթ։` });
    } else if (target === 42) {
      ps[p] = 30;
      say({ es: `${who.es}: Laberinto. Vuelves a la casilla 30.`, hy: `${who.hy}․ Լաբիրինթոս։ Վերադառնում ես 30-րդ վանդակ։` });
    } else if (target === 56) {
      sk[p] = 2;
      say({ es: `${who.es}: Cárcel. Pierdes dos turnos.`, hy: `${who.hy}․ Բանտ։ Բաց ես թողնում երկու հերթ։` });
    } else if (target === 58) {
      ps[p] = 1;
      say({ es: `${who.es}: ¡La calavera! Vuelves a la casilla 1.`, hy: `${who.hy}․ Գանգ։ Վերադառնում ես 1-ին վանդակ։` });
      sfx.bad();
    } else {
      setMsg({ es: `${who.es} avanza a la casilla ${target}.`, hy: `${who.hy}-ը առաջ է գնում ${target}-րդ վանդակ։` });
    }
    setPos([...ps]);
    setSkip(sk);
    await new Promise((r) => setTimeout(r, again ? 700 : 900));
    next(p, again, sk);
  };

  useEffect(() => {
    if (winner !== null || isHuman(turn)) return;
    const t = setTimeout(doRoll, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, winner, roll]);

  return (
    <div className="bg-layout">
      <div className={'board3d-wrap' + (tilt ? ' tilt' : '')}>
        <div className="oca-board">
          {cells.map(([x, y], i) => {
            const n = i + 1;
            const sp = OCAS.includes(n) ? { icon: '🪿', name: { es: 'Oca', hy: 'Սագ' } } : SPECIAL[n];
            return (
              <div key={n} className={'oca-cell' + (sp ? ' special' : '') + (OCAS.includes(n) ? ' goose' : '')} style={{ gridColumn: x + 1, gridRow: y + 1 }} title={sp?.name.es}>
                <small>{n}</small>
                {sp && <span className="oca-ico">{sp.icon}</span>}
                <div className="oca-tokens">
                  {pos.map((p, k) => (p === n ? <i key={k} style={{ background: PLAYER_COLORS[k].css }} /> : null))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="panel side">
        <div className="turn-tag" style={{ borderColor: PLAYER_COLORS[turn].css }}>
          <span className="dot" style={{ background: PLAYER_COLORS[turn].css }} /> <T t={name(turn)} />
        </div>
        <div className="dice-row">
          <Die value={roll} rolling={rolling} onClick={doRoll} disabled={!isHuman(turn) || busy.current || winner !== null} />
          {isHuman(turn) && winner === null && !busy.current && <button className="btn primary" onClick={doRoll}>🎲 <T es="Tira el dado" hy="Նետիր զառը" /></button>}
        </div>
        <Coach text={msg} />
        <div className="scores">
          {pos.map((p, k) => (
            <div key={k} className="score-row">
              <span className="dot" style={{ background: PLAYER_COLORS[k].css }} /> <T t={name(k)} />: <T es={'casilla ' + p} hy={p + '-րդ վանդակ'} /> {skip[k] > 0 && '⏸'}
            </div>
          ))}
        </div>
        {setup.training && (
          <p className="note">💡 <T es="Fíjate en las ocas 🪿: te hacen avanzar. Evita la calavera 💀 (58)." hy="Ուշադրություն դարձրու սագերին 🪿․ դրանք առաջ են տանում։ Խուսափիր գանգից 💀 (58)։" /></p>
        )}
        <div className="row-btns">
          <button className="btn small" onClick={() => setTilt(!tilt)}>{tilt ? '2D' : '3D'}</button>
          <button className="btn small" onClick={restart}>↻ <T es="Reiniciar" hy="Վերսկսել" /></button>
        </div>
      </div>
      {winner !== null && <WinOverlay winner={name(winner)} onAgain={restart} onExit={exit} />}
    </div>
  );
}
