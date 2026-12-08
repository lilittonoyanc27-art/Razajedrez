// Dominó (doble seis): 2-4 players, draw from the pool with 2 players, points to 50.
import { useEffect, useMemo, useState } from 'react';
import { T, type Bi } from '../i18n/T';
import { GameFrame, playerName, WinOverlay, type Setup } from './common';
import { Coach } from '../components/ui';
import { store } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak, speakT } from '../lib/speech';
import type { ScreenProps } from '../screens/types';

type Tile = [number, number];
type Placed = { t: Tile; flip: boolean };

const RULES: Bi[] = [
  { es: 'El dominó tiene 28 fichas, del doble cero al doble seis.', hy: 'Դոմինոն ունի 28 քար՝ կրկնակի զրոյից մինչև կրկնակի վեց։' },
  { es: 'Cada jugador recibe siete fichas. Empieza quien tiene el doble más alto.', hy: 'Յուրաքանչյուր խաղացող ստանում է յոթ քար։ Սկսում է նա, ով ունի ամենաբարձր կրկնակին։' },
  { es: 'En tu turno, coloca una ficha que tenga el mismo número que uno de los extremos de la mesa.', hy: 'Քո հերթին դիր այնպիսի քար, որն ունի սեղանի ծայրերից մեկի թիվը։' },
  { es: 'Si no puedes jugar: con dos jugadores robas del montón; con más jugadores pasas.', hy: 'Եթե չես կարող խաղալ․ երկու խաղացողի դեպքում վերցնում ես կույտից, ավելի շատ խաղացողների դեպքում՝ բաց ես թողնում։' },
  { es: 'Gana la ronda quien se queda sin fichas, y suma los puntos de las fichas de los rivales.', hy: 'Ռաունդը հաղթում է նա, ով մնում է առանց քարերի, և գումարում է մրցակիցների քարերի միավորները։' },
  { es: 'Si el juego se cierra y nadie puede jugar, gana quien tiene menos puntos en la mano.', hy: 'Եթե խաղը փակվում է, և ոչ ոք չի կարող խաղալ, հաղթում է նա, ով ձեռքում ամենաքիչ միավորներն ունի։' },
  { es: 'Gana la partida el primero que llega a 50 puntos.', hy: 'Պարտիան հաղթում է նա, ով առաջինն է հասնում 50 միավորի։' },
];

const fullSet = (): Tile[] => {
  const s: Tile[] = [];
  for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) s.push([a, b]);
  return s.sort(() => Math.random() - 0.5);
};
const pips = (t: Tile) => t[0] + t[1];

export default function Domino({ onBack }: ScreenProps) {
  return (
    <GameFrame title={{ es: 'Dominó', hy: 'Դոմինո' }} rules={RULES} onBack={onBack} minPlayers={2} maxPlayers={4} defaultPlayers={2}>
      {(setup, restart, exit) => <DominoGame setup={setup} restart={restart} exit={exit} />}
    </GameFrame>
  );
}

function Pips({ n }: { n: number }) {
  const map: Record<number, number[]> = { 0: [], 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  return (
    <span className="half">
      {Array.from({ length: 9 }, (_, i) => <i key={i} className={map[n].includes(i) ? 'on' : ''} />)}
    </span>
  );
}

function TileView({ t, flip, onClick, glow, vertical }: { t: Tile; flip?: boolean; onClick?: () => void; glow?: boolean; vertical?: boolean }) {
  const [a, b] = flip ? [t[1], t[0]] : t;
  return (
    <button className={'tile' + (glow ? ' glow' : '') + (vertical || a === b ? ' vertical' : '')} onClick={onClick} disabled={!onClick}>
      <Pips n={a} />
      <span className="tile-sep" />
      <Pips n={b} />
    </button>
  );
}

function DominoGame({ setup, restart, exit }: { setup: Setup; restart: () => void; exit: () => void }) {
  const N = setup.players;
  const [scores, setScores] = useState<number[]>(() => Array(N).fill(0));
  const [round, setRound] = useState(0);
  const [winner, setWinner] = useState<number | null>(null);
  return (
    <>
      <DominoRound
        key={round}
        setup={setup}
        scores={scores}
        onRoundEnd={(w, pts) => {
          const ns = [...scores];
          ns[w] += pts;
          setScores(ns);
          if (ns[w] >= 50) {
            setWinner(w);
            if (w === 0) store.win('domino', 70, 25);
            else store.played('domino');
          } else setTimeout(() => setRound((r) => r + 1), 2500);
        }}
        restart={restart}
      />
      {winner !== null && <WinOverlay winner={playerName(winner, setup.humans)} onAgain={restart} onExit={exit} />}
    </>
  );
}

function DominoRound({ setup, scores, onRoundEnd, restart }: { setup: Setup; scores: number[]; onRoundEnd: (w: number, pts: number) => void; restart: () => void }) {
  const N = setup.players;
  const init = useMemo(() => {
    const s = fullSet();
    const hands = Array.from({ length: N }, (_, i) => s.slice(i * 7, i * 7 + 7));
    const pool = N === 2 ? s.slice(14) : [];
    // starter: highest double
    let starter = 0, best = -1;
    hands.forEach((h, i) => h.forEach((t) => { if (t[0] === t[1] && t[0] > best) { best = t[0]; starter = i; } }));
    return { hands, pool, starter };
  }, [N]);
  const [hands, setHands] = useState<Tile[][]>(init.hands);
  const [pool, setPool] = useState<Tile[]>(init.pool);
  const [line, setLine] = useState<Placed[]>([]);
  const [turn, setTurn] = useState(init.starter);
  const [passes, setPasses] = useState(0);
  const [msg, setMsg] = useState<Bi>(init.starter === 0 ? { es: 'Empiezas tú. Elige una ficha.', hy: 'Դու ես սկսում։ Ընտրիր քար։' } : { es: 'Empieza ' + playerName(init.starter, setup.humans).es + '.', hy: 'Սկսում է ' + playerName(init.starter, setup.humans).hy + '-ը։' });
  const [pick, setPick] = useState<number | null>(null);
  const [over, setOver] = useState(false);
  const isHuman = (p: number) => p < setup.humans;
  const name = (p: number) => playerName(p, setup.humans);

  const ends = line.length ? [line[0].flip ? line[0].t[1] : line[0].t[0], line[line.length - 1].flip ? line[line.length - 1].t[0] : line[line.length - 1].t[1]] : null;
  const fits = (t: Tile) => {
    if (!ends) return { left: true, right: true };
    return { left: t[0] === ends[0] || t[1] === ends[0], right: t[0] === ends[1] || t[1] === ends[1] };
  };
  const playable = (h: Tile[]) => h.map((t, i) => ({ i, f: fits(t) })).filter((x) => x.f.left || x.f.right);

  const endRound = (w: number | null, hs: Tile[][]) => {
    setOver(true);
    let winnerIdx = w;
    if (winnerIdx === null) {
      const sums = hs.map((h) => h.reduce((a, t) => a + pips(t), 0));
      winnerIdx = sums.indexOf(Math.min(...sums));
    }
    const pts = hs.reduce((a, h, i) => (i === winnerIdx ? a : a + h.reduce((s, t) => s + pips(t), 0)), 0);
    const m = winnerIdx === 0 ? { es: `¡Has ganado la ronda! Sumas ${pts} puntos.`, hy: `Դու հաղթեցիր ռաունդը։ Ավելացնում ես ${pts} միավոր։` } : { es: `${name(winnerIdx).es} gana la ronda y suma ${pts} puntos.`, hy: `${name(winnerIdx).hy}-ը հաղթում է ռաունդը և ավելացնում ${pts} միավոր։` };
    setMsg(m);
    speakT(m);
    if (winnerIdx === 0) sfx.good();
    onRoundEnd(winnerIdx, pts);
  };

  const place = (p: number, idx: number, side: 'left' | 'right') => {
    const t = hands[p][idx];
    const nl = [...line];
    if (!ends) nl.push({ t, flip: false });
    else if (side === 'left') nl.unshift({ t, flip: t[0] === ends[0] });
    else nl.push({ t, flip: t[1] === ends[1] });
    const hs = hands.map((h) => [...h]);
    hs[p].splice(idx, 1);
    setLine(nl);
    setHands(hs);
    setPick(null);
    setPasses(0);
    sfx.move();
    if (!hs[p].length) return endRound(p, hs);
    setTurn((p + 1) % N);
    const n = (p + 1) % N;
    setMsg(isHuman(n) ? { es: 'Es tu turno. Elige una ficha.', hy: 'Քո հերթն է։ Ընտրիր քար։' } : { es: 'Turno de ' + name(n).es + '.', hy: name(n).hy + '-ի հերթն է։' });
  };

  const pass = (p: number) => {
    const np = passes + 1;
    setPasses(np);
    if (np >= N) return endRound(null, hands);
    setTurn((p + 1) % N);
    setMsg({ es: name(p).es + ' pasa.', hy: name(p).hy + '-ը բաց է թողնում։' });
  };

  const draw = (p: number) => {
    if (!pool.length) return pass(p);
    const np = [...pool];
    const t = np.pop()!;
    const hs = hands.map((h) => [...h]);
    hs[p].push(t);
    setPool(np);
    setHands(hs);
    sfx.click();
    if (isHuman(p)) setMsg({ es: 'Has robado una ficha.', hy: 'Դու վերցրիր մեկ քար։' });
  };

  // CPU
  useEffect(() => {
    if (over || isHuman(turn)) return;
    const t = setTimeout(() => {
      const h = hands[turn];
      const pl = playable(h);
      if (!pl.length) {
        if (N === 2 && pool.length) draw(turn);
        else pass(turn);
        return;
      }
      let ch = pl[Math.floor(Math.random() * pl.length)];
      if (setup.difficulty > 1) ch = [...pl].sort((a, b) => pips(h[b.i]) - pips(h[a.i]) + (h[b.i][0] === h[b.i][1] ? 3 : 0) - (h[a.i][0] === h[a.i][1] ? 3 : 0))[0];
      place(turn, ch.i, ch.f.right ? 'right' : 'left');
    }, 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, hands, over]);

  const myTurn = isHuman(turn) && !over;
  const myHand = hands[isHuman(turn) ? turn : 0];
  const myPlayable = myTurn ? playable(myHand) : [];
  const hint = setup.training && myPlayable.length ? [...myPlayable].sort((a, b) => pips(myHand[b.i]) - pips(myHand[a.i]))[0].i : null;

  const choose = (i: number) => {
    if (!myTurn) return;
    const f = fits(myHand[i]);
    if (!f.left && !f.right) {
      sfx.bad();
      setMsg({ es: 'Esa ficha no encaja. Busca el mismo número que un extremo.', hy: 'Այդ քարը չի համապատասխանում։ Փնտրիր ծայրերից մեկի թիվը։' });
      return;
    }
    if (f.left && f.right && ends && ends[0] !== ends[1]) {
      setPick(i);
      setMsg({ es: '¿Dónde la pones: a la izquierda o a la derecha?', hy: 'Որտե՞ղ ես դնում՝ ձախ, թե աջ։' });
      return;
    }
    place(turn, i, f.right ? 'right' : 'left');
  };

  return (
    <div className="domino-layout">
      <div className="domino-opps">
        {hands.map((h, p) => (p === turn && isHuman(p)) || p === 0 && !isHuman(turn) ? null : (
          <div key={p} className={'opp' + (turn === p ? ' active' : '')}>
            <T t={name(p)} /> · {h.length} 🁢 · <b>{scores[p]}</b>
          </div>
        ))}
        {N === 2 && <div className="opp">🂠 <T es={'Montón: ' + pool.length} hy={'Կույտ՝ ' + pool.length} /></div>}
      </div>
      <div className="domino-table">
        <div className="domino-line">
          {line.map((pl, i) => <TileView key={i} t={pl.t} flip={pl.flip} />)}
          {!line.length && <span className="muted"><T es="La mesa está vacía." hy="Սեղանը դատարկ է։" /></span>}
        </div>
      </div>
      <Coach text={msg} />
      {pick !== null && (
        <div className="row-btns center">
          <button className="btn" onClick={() => place(turn, pick, 'left')}>← <T es="Izquierda" hy="Ձախ" /></button>
          <button className="btn" onClick={() => place(turn, pick, 'right')}><T es="Derecha" hy="Աջ" /> →</button>
        </div>
      )}
      <div className="hand-label">
        <T es={isHuman(turn) ? 'Fichas de ' + name(turn).es : 'Tus fichas'} hy={isHuman(turn) ? name(turn).hy + '-ի քարերը' : 'Քո քարերը'} /> · <b>{scores[isHuman(turn) ? turn : 0]}</b> <T es="puntos" hy="միավոր" />
      </div>
      <div className="hand">
        {myHand.map((t, i) => (
          <TileView key={t.join('-') + i} t={t} vertical onClick={myTurn ? () => choose(i) : undefined} glow={myPlayable.some((x) => x.i === i) && (hint === null || hint === i)} />
        ))}
      </div>
      {myTurn && !myPlayable.length && (
        <div className="row-btns center">
          {N === 2 && pool.length ? (
            <button className="btn primary" onClick={() => draw(turn)}>🂠 <T es="Roba una ficha" hy="Վերցրու մեկ քար" /></button>
          ) : (
            <button className="btn primary" onClick={() => pass(turn)}>⏭ <T es="Pasar" hy="Բաց թողնել" /></button>
          )}
        </div>
      )}
      <div className="row-btns center">
        <button className="btn small" onClick={restart}>↻ <T es="Reiniciar" hy="Վերսկսել" /></button>
      </div>
    </div>
  );
}
