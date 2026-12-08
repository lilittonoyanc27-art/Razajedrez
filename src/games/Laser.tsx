// Láser 3D: a neon shooting gallery. A question appears; shoot the floating target with the right answer.
// Mouse: aim + click. Touch: tap the target. Keyboard: keys 1–4. A wrong shot never ends the game.
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { T, type Bi } from '../i18n/T';
import { TopBar, Victory, Coach, shuffle } from '../components/ui';
import { store, useProfile } from '../lib/storage';
import { sfx } from '../lib/audio';
import { speak, useQuizMode } from '../lib/speech';
import { TOPICS } from '../data/spanish';
import { MEMORY_PAIRS, CHESSQ, LOGIC, GEO, FOOTBALL, RIDDLES, type Q } from '../data/brain';
import type { ScreenProps } from '../screens/types';

type Mode = 'espanol' | 'vocab' | 'ajedrez' | 'saber';
type Diff = 1 | 2 | 3;
type Question = { prompt: Bi; options: Bi[]; correct: number; explain?: Bi };

const MODES: { id: Mode; icon: string; t: Bi }[] = [
  { id: 'espanol', icon: '🇪🇸', t: { es: 'Gramática española', hy: 'Իսպաներենի քերականություն' } },
  { id: 'vocab', icon: '📚', t: { es: 'Vocabulario', hy: 'Բառապաշար' } },
  { id: 'ajedrez', icon: '♞', t: { es: 'Ajedrez', hy: 'Շախմատ' } },
  { id: 'saber', icon: '🧠', t: { es: 'Lógica y cultura', hy: 'Տրամաբանություն և գիտելիք' } },
];
const DIFFS: Record<Diff, { t: Bi; amp: number; speed: number }> = {
  1: { t: { es: 'Fácil', hy: 'Հեշտ' }, amp: 0.5, speed: 0.5 },
  2: { t: { es: 'Normal', hy: 'Միջին' }, amp: 1.3, speed: 0.9 },
  3: { t: { es: 'Difícil', hy: 'Դժվար' }, amp: 2.1, speed: 1.5 },
};
const ROUND = 10;
const COLORS = ['#ff8c1a', '#3d7bff', '#33d17a', '#ff4d6d'];

function fromQ(q: Q): Question {
  return { prompt: q.q, options: q.options.slice(0, 4), correct: q.correct, explain: q.explain };
}

function buildRound(mode: Mode): Question[] {
  if (mode === 'espanol') {
    return shuffle(TOPICS.flatMap((t) => t.ex))
      .slice(0, ROUND)
      .map((ex) => {
        const opts = shuffle([ex.a, ...ex.opts.slice(0, 3)]);
        return { prompt: ex.s, options: opts.map((o) => ({ es: o, hy: ex.s.hy })), correct: opts.indexOf(ex.a), explain: { es: ex.s.es.replace('___', ex.a), hy: ex.s.hy } };
      });
  }
  if (mode === 'vocab') {
    return shuffle(MEMORY_PAIRS)
      .slice(0, ROUND)
      .map((p) => {
        const others = shuffle(MEMORY_PAIRS.filter((x) => x.es !== p.es)).slice(0, 3);
        const opts = shuffle([p, ...others]);
        return {
          prompt: { es: `${p.emoji} ¿Cómo se dice «${p.hy}» en español?`, hy: `${p.emoji} Ինչպե՞ս է «${p.hy}» իսպաներեն։` },
          options: opts.map((o) => ({ es: o.es, hy: o.hy })),
          correct: opts.indexOf(p),
          explain: { es: `«${p.hy}» en español es «${p.es}».`, hy: `«${p.hy}»-ն իսպաներեն «${p.es}» է։` },
        };
      });
  }
  const bank = mode === 'ajedrez' ? CHESSQ : [...LOGIC, ...GEO, ...FOOTBALL, ...RIDDLES];
  return shuffle(bank).slice(0, ROUND).map(fromQ);
}

// ---------- 3D pieces of the scene ----------

function labelTexture(text: string, num: number, color: string) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 200;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgba(5,10,30,0.88)';
  g.strokeStyle = color;
  g.lineWidth = 10;
  const r = 40;
  g.beginPath();
  g.moveTo(r, 5);
  g.arcTo(507, 5, 507, 195, r);
  g.arcTo(507, 195, 5, 195, r);
  g.arcTo(5, 195, 5, 5, r);
  g.arcTo(5, 5, 507, 5, r);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = color;
  g.font = 'bold 44px system-ui, sans-serif';
  g.textAlign = 'left';
  g.textBaseline = 'top';
  g.fillText(String(num), 24, 16);
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  let size = 72;
  g.font = `800 ${size}px system-ui, sans-serif`;
  while (g.measureText(text).width > 440 && size > 26) {
    size -= 4;
    g.font = `800 ${size}px system-ui, sans-serif`;
  }
  g.fillText(text, 256, 112);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

type TargetState = { i: number; slot: number; dy: number; dz: number; phase: number; alive: boolean; hit: null | 'ok' | 'bad' };
type Layout = { pos: (slot: number) => [number, number, number]; scale: number; maxAmp: number };

function Target({ st, label, color, amp, speed, hint, layout, posOut, onShoot }: {
  st: TargetState; label: string; color: string; amp: number; speed: number; hint: boolean; layout: Layout;
  posOut: (i: number, v: THREE.Vector3) => void; onShoot: (i: number, p: THREE.Vector3) => void;
}) {
  const g = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const tex = useMemo(() => labelTexture(label, st.i + 1, color), [label, st.i, color]);
  useEffect(() => () => tex.dispose(), [tex]);
  const scale = useRef(1);
  useFrame(({ clock }, dt) => {
    if (!g.current) return;
    const t = clock.elapsedTime * speed + st.phase;
    const [bx, by, bz] = layout.pos(st.slot);
    const a = Math.min(amp, layout.maxAmp);
    g.current.position.set(bx + Math.sin(t) * a, by + st.dy + Math.sin(t * 1.7) * 0.3, bz + st.dz);
    if (ring.current) ring.current.rotation.z += dt * (hint ? 4 : 1.2);
    const goal = st.alive ? 1 : 0;
    scale.current += (goal - scale.current) * Math.min(1, dt * 10);
    g.current.scale.setScalar(Math.max(0.001, scale.current * layout.scale));
    posOut(st.i, g.current.position);
  });
  return (
    <group
      ref={g}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        if (!st.alive) return;
        e.stopPropagation();
        onShoot(st.i, e.point.clone());
      }}
    >
      <mesh ref={ring}>
        <torusGeometry args={[1.25, 0.07, 10, 48]} />
        <meshBasicMaterial color={hint ? '#ffd166' : color} />
      </mesh>
      <mesh>
        <circleGeometry args={[1.2, 40]} />
        <meshBasicMaterial color={color} transparent opacity={0.12} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <planeGeometry args={[2.2, 0.86]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}

const GUN = new THREE.Vector3(0, -0.6, 3.6);

function Beam({ to, color, born }: { to: THREE.Vector3; color: string; born: number }) {
  const m = useRef<THREE.Mesh>(null);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const { pos, quat, len } = useMemo(() => {
    const dir = to.clone().sub(GUN);
    const len = dir.length();
    const pos = GUN.clone().add(dir.clone().multiplyScalar(0.5));
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return { pos, quat, len };
  }, [to]);
  useFrame(() => {
    const age = (performance.now() - born) / 260;
    if (mat.current) mat.current.opacity = Math.max(0, 1 - age);
  });
  return (
    <mesh ref={m} position={pos} quaternion={quat}>
      <cylinderGeometry args={[0.04, 0.04, len, 8]} />
      <meshBasicMaterial ref={mat} color={color} transparent blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  );
}

function Burst({ at, color, born }: { at: THREE.Vector3; color: string; born: number }) {
  const parts = useMemo(
    () => Array.from({ length: 26 }, () => new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.3, Math.random() - 0.5).normalize().multiplyScalar(2 + Math.random() * 3)),
    []
  );
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(() => {
    const age = (performance.now() - born) / 1000;
    parts.forEach((v, k) => {
      const m = refs.current[k];
      if (!m) return;
      m.position.set(at.x + v.x * age, at.y + v.y * age - 2 * age * age, at.z + v.z * age);
      const s = Math.max(0.001, 1 - age / 0.9);
      m.scale.setScalar(s);
    });
  });
  return (
    <>
      {parts.map((_, k) => (
        <mesh key={k} ref={(r) => (refs.current[k] = r)} position={at}>
          <sphereGeometry args={[0.08, 6, 6]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </>
  );
}

function Blaster() {
  const g = useRef<THREE.Group>(null);
  useFrame(({ pointer }) => {
    if (!g.current) return;
    g.current.rotation.y = -pointer.x * 0.35;
    g.current.rotation.x = pointer.y * 0.25;
  });
  return (
    <group ref={g} position={GUN}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.09, 0.14, 0.8, 16]} />
        <meshStandardMaterial color="#ff8c1a" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.08, 0.15]}>
        <boxGeometry args={[0.32, 0.22, 0.45]} />
        <meshStandardMaterial color="#0b1530" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.62]}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial color="#ffd166" toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Point the camera straight at the targets (R3F otherwise looks at the origin, tilting the view down). */
function CameraAim() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.lookAt(0, 1.2, -5.5);
  }, [camera]);
  return null;
}

type Fx = { id: number; kind: 'beam' | 'burst'; at: THREE.Vector3; color: string; born: number };

function Arena({ q, targets, diff, hintOn, onShoot, onMiss, fx, posOut }: {
  q: Question; targets: TargetState[]; diff: Diff; hintOn: boolean; fx: Fx[];
  onShoot: (i: number, p: THREE.Vector3) => void; onMiss: (p: THREE.Vector3) => void; posOut: (i: number, v: THREE.Vector3) => void;
}) {
  const d = DIFFS[diff];
  const { width, height } = useThree((s) => s.size);
  // Keep all four targets on screen: a row on wide screens, a 2×2 grid on portrait phones.
  const layout = useMemo<Layout>(() => {
    const aspect = width / Math.max(1, height);
    const dist = 10.5; // camera z 5 → targets around z -5.5
    const halfH = dist * Math.tan((55 / 2) * (Math.PI / 180));
    const halfW = halfH * aspect;
    if (aspect < 1.1) {
      const x = Math.min(halfW * 0.5, 2.6);
      const sc = Math.min(1, (halfW * 0.95) / 2.6);
      return { pos: (k) => [k % 2 === 0 ? -x : x, k < 2 ? 2.9 : -0.3, -5.5], scale: sc, maxAmp: Math.max(0.1, (2 * x - 2.6 * sc) / 2) };
    }
    const span = Math.min(halfW * 0.78, 6);
    const gap = (span * 2) / 3;
    const sc = Math.min(1, gap / 2.7);
    return { pos: (k) => [-span + k * gap, 1.2, -5.5], scale: sc, maxAmp: Math.max(0.1, (gap - 2.6 * sc) / 2) };
  }, [width, height]);
  return (
    <>
      <CameraAim />
      <color attach="background" args={['#050914']} />
      <fog attach="fog" args={['#050914', 12, 30]} />
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 4, 4]} intensity={40} color="#ffd9a0" />
      <Stars radius={60} depth={30} count={1500} factor={3} fade speed={0.6} />
      <gridHelper args={[60, 40, '#ff8c1a', '#1b2a55']} position={[0, -2, -6]} />
      {/* backdrop catches missed shots */}
      <mesh position={[0, 1, -14]} onPointerDown={(e) => onMiss(e.point.clone())}>
        <planeGeometry args={[80, 40]} />
        <meshBasicMaterial color="#050914" transparent opacity={0} />
      </mesh>
      {targets.map((t) => (
        <Target
          key={t.i}
          st={t}
          label={q.options[t.i].es}
          color={COLORS[t.i]}
          amp={d.amp}
          speed={d.speed}
          hint={hintOn && t.i === q.correct}
          layout={layout}
          posOut={posOut}
          onShoot={onShoot}
        />
      ))}
      <Blaster />
      {fx.map((f) => (f.kind === 'beam' ? <Beam key={f.id} to={f.at} color={f.color} born={f.born} /> : <Burst key={f.id} at={f.at} color={f.color} born={f.born} />))}
    </>
  );
}

// ---------- screen ----------

export default function Laser({ onBack }: ScreenProps) {
  useQuizMode();
  const [mode, setMode] = useState<Mode>('espanol');
  const [diff, setDiff] = useState<Diff>(1);
  const [training, setTraining] = useState(true);
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(false);

  if (playing)
    return (
      <div className="screen laser-screen">
        <TopBar title={{ es: 'Láser 3D', hy: 'Լազեր 3D' }} onBack={() => setPlaying(false)} />
        <LaserGame key={run} mode={mode} diff={diff} training={training} onAgain={() => setRun((r) => r + 1)} onExit={() => setPlaying(false)} />
      </div>
    );

  return (
    <div className="screen">
      <TopBar title={{ es: 'Láser 3D', hy: 'Լազեր 3D' }} onBack={onBack} />
      <div className="panel">
        <Coach text={{ es: 'Raz, lee la pregunta y dispara el láser a la respuesta correcta. Si fallas, ¡sigue intentándolo!', hy: 'Ռազ, կարդա հարցը և լազերով կրակիր ճիշտ պատասխանին։ Եթե վրիպես, շարունակիր փորձել։' }} />
        <ul className="theory-list">
          <li><T es="Ordenador: apunta con el ratón y haz clic. También puedes usar las teclas 1, 2, 3 y 4." hy="Համակարգիչ՝ նշան բռնիր մկնիկով և սեղմիր։ Կարող ես օգտագործել նաև 1, 2, 3 և 4 ստեղները։" /></li>
          <li><T es="Teléfono o tableta: toca la diana." hy="Հեռախոս կամ պլանշետ՝ հպիր թիրախին։" /></li>
          <li><T es="Diez preguntas por partida. Con 7 aciertos ganas la copa." hy="Յուրաքանչյուր խաղում տասը հարց։ 7 ճիշտ պատասխանով կշահես գավաթը։" /></li>
        </ul>
      </div>
      <div className="panel setup">
        <h3><T es="Tema" hy="Թեմա" /></h3>
        <div className="seg">
          {MODES.map((m) => (
            <button key={m.id} className={'chip' + (mode === m.id ? ' on' : '')} onClick={() => setMode(m.id)}>{m.icon} <T t={m.t} /></button>
          ))}
        </div>
        <h3><T es="Velocidad de las dianas" hy="Թիրախների արագությունը" /></h3>
        <div className="seg">
          {([1, 2, 3] as Diff[]).map((d) => (
            <button key={d} className={'chip' + (diff === d ? ' on' : '')} onClick={() => setDiff(d)}><T t={DIFFS[d].t} /></button>
          ))}
        </div>
        <h3><T es="Modo entrenamiento (con pistas)" hy="Մարզման ռեժիմ (հուշումներով)" /></h3>
        <div className="seg">
          <button className={'chip' + (training ? ' on' : '')} onClick={() => setTraining(true)}><T es="Sí" hy="Այո" /></button>
          <button className={'chip' + (!training ? ' on' : '')} onClick={() => setTraining(false)}><T es="No" hy="Ոչ" /></button>
        </div>
        <button className="btn primary big" onClick={() => { setRun((r) => r + 1); setPlaying(true); }}>🔫 <T es="¡A disparar!" hy="Կրակե՛նք։" /></button>
      </div>
    </div>
  );
}

function LaserGame({ mode, diff, training, onAgain, onExit }: { mode: Mode; diff: Diff; training: boolean; onAgain: () => void; onExit: () => void }) {
  const profile = useProfile();
  const questions = useMemo(() => buildRound(mode), [mode]);
  const [qi, setQi] = useState(0);
  const [targets, setTargets] = useState<TargetState[]>([]);
  const [fx, setFx] = useState<Fx[]>([]);
  const [score, setScore] = useState(0);
  const [right, setRight] = useState(0);
  const [streak, setStreak] = useState(0);
  const [msg, setMsg] = useState<{ t: Bi; mood: 'good' | 'bad' } | null>(null);
  const [hintOn, setHintOn] = useState(false);
  const [done, setDone] = useState(false);
  const [locked, setLocked] = useState(false);
  const missed = useRef(false);
  const msgTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(msgTimer.current), []);
  const t0 = useRef(performance.now());
  const fxId = useRef(0);
  const pos = useRef<THREE.Vector3[]>([0, 1, 2, 3].map(() => new THREE.Vector3()));
  const q = questions[qi];

  // new question: place the four targets and read it aloud (Spanish + Armenian)
  useEffect(() => {
    if (!q) return;
    const slots = shuffle([0, 1, 2, 3]);
    setTargets(q.options.map((_, i) => ({ i, slot: slots[i], dy: (Math.random() - 0.5) * 0.8, dz: -Math.random() * 1.5, phase: Math.random() * 6, alive: true, hit: null })));
    setHintOn(false);
    setLocked(false);
    missed.current = false;
    t0.current = performance.now();
    speak(q.prompt.es, { hy: q.prompt.hy });
    if (!training) return;
    const h = window.setTimeout(() => setHintOn(true), 6000);
    return () => window.clearTimeout(h);
  }, [qi, q, training]);

  const addFx = (kind: Fx['kind'], at: THREE.Vector3, color: string) => {
    const id = ++fxId.current;
    setFx((f) => [...f.slice(-12), { id, kind, at, color, born: performance.now() }]);
    window.setTimeout(() => setFx((f) => f.filter((x) => x.id !== id)), kind === 'beam' ? 300 : 1000);
  };

  const shoot = (i: number, p: THREE.Vector3) => {
    if (locked || done || !q) return;
    const t = targets[i];
    if (!t || !t.alive) return;
    sfx.click();
    if (i === q.correct) {
      addFx('beam', p, '#7CFF6B');
      addFx('burst', p, COLORS[i]);
      sfx.good();
      const secs = (performance.now() - t0.current) / 1000;
      const pts = (missed.current ? 50 : 100 + Math.max(0, Math.round(50 - secs * 5))) * (1 + Math.min(streak, 4) * 0.25);
      setScore((s) => s + Math.round(pts));
      if (!missed.current) setRight((r) => r + 1);
      setStreak((s) => (missed.current ? 0 : s + 1));
      setTargets((ts) => ts.map((x) => ({ ...x, alive: false, hit: x.i === i ? 'ok' : x.hit })));
      const ok: Bi = q.explain
        ? { es: '¡Diana, Raz! ' + q.explain.es, hy: 'Կպավ, Ռազ։ ' + q.explain.hy }
        : { es: `¡Diana, Raz! La respuesta es «${q.options[i].es}».`, hy: `Կպավ, Ռազ։ Պատասխանն է՝ «${q.options[i].hy}»։` };
      setMsg({ t: ok, mood: 'good' });
      speak(ok.es, { hy: ok.hy, queue: true });
      setLocked(true);
      window.setTimeout(() => {
        setMsg(null);
        if (qi + 1 >= questions.length) setDone(true);
        else setQi(qi + 1);
      }, 2600);
    } else {
      addFx('beam', p, '#ff4d6d');
      addFx('burst', p, '#ff4d6d');
      sfx.bad();
      missed.current = true;
      setStreak(0);
      setTargets((ts) => ts.map((x) => (x.i === i ? { ...x, alive: false, hit: 'bad' } : x)));
      const bad: Bi = { es: `No es «${q.options[i].es}». ¡Busca otra diana!`, hy: `«${q.options[i].hy}» չէ։ Փնտրիր մեկ այլ թիրախ։` };
      setMsg({ t: bad, mood: 'bad' });
      speak(bad.es, { hy: bad.hy });
      window.clearTimeout(msgTimer.current);
      msgTimer.current = window.setTimeout(() => setMsg((m) => (m?.mood === 'bad' ? null : m)), 3500);
      if (training) setHintOn(true);
    }
  };

  const miss = (p: THREE.Vector3) => {
    if (locked || done) return;
    addFx('beam', p, '#9bb3ff');
  };

  // keyboard: 1–4 shoot that target
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) shoot(n - 1, pos.current[n - 1].clone());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // result
  useEffect(() => {
    if (!done) return;
    if (right >= 7) store.win('laser', 60 + diff * 20, 20 + diff * 10);
    else store.played('laser');
  }, [done, right, diff]);

  const dpr = profile.settings.quality === 'bajo' ? 0.8 : profile.settings.quality === 'medio' ? 1 : 1.5;

  return (
    <div className="laser-wrap">
      <div className="laser-hud">
        <div className="laser-stats">
          <span>🎯 {Math.min(qi + 1, questions.length)}/{questions.length}</span>
          <span>⭐ {score}</span>
          <span>✅ {right}</span>
          {streak >= 2 && <span className="laser-streak">🔥 x{streak}</span>}
        </div>
        {q && !done && (
          <>
            <div className="laser-q"><T t={q.prompt} /></div>
            <div className="laser-opts">
              {q.options.map((o, i) => (
                <span key={i} className={'laser-opt' + (targets[i] && !targets[i].alive ? ' gone' : '')} style={{ borderColor: COLORS[i] }}>
                  <b style={{ color: COLORS[i] }}>{i + 1}</b> <T t={o} />
                </span>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="laser-canvas">
        <Canvas dpr={[0.75, dpr]} camera={{ position: [0, 1.2, 5], fov: 55 }} gl={{ antialias: profile.settings.quality !== 'bajo', powerPreference: 'default' }} style={{ touchAction: 'none' }}>
          {q && (
            <Arena
              q={q}
              targets={targets}
              diff={diff}
              hintOn={hintOn}
              fx={fx}
              onShoot={shoot}
              onMiss={miss}
              posOut={(i, v) => pos.current[i].copy(v)}
            />
          )}
        </Canvas>
        {msg && (
          <div className="laser-msg">
            <Coach text={msg.t} mood={msg.mood} />
          </div>
        )}
      </div>
      {done && right >= 7 && (
        <Victory
          title={{ es: '¡Puntería de campeón!', hy: 'Չեմպիոնի դիպուկություն։' }}
          subtitle={{ es: `${right} de ${questions.length} aciertos · ${score} puntos`, hy: `${right} ճիշտ ${questions.length}-ից · ${score} միավոր` }}
          trophy="🎯"
          onClose={onAgain}
        />
      )}
      {done && right < 7 && (
        <div className="modal">
          <div className="modal-box center">
            <h2><T es={`${right} de ${questions.length} aciertos`} hy={`${right} ճիշտ ${questions.length}-ից`} /></h2>
            <p className="gold-text">⭐ {score}</p>
            <Coach text={{ es: '¡Buen trabajo, Raz! Con 7 aciertos ganas la copa. ¡Otra vez!', hy: 'Լավ աշխատանք, Ռազ։ 7 ճիշտ պատասխանով կշահես գավաթը։ Եվս մեկ անգամ։' }} />
            <div className="row-btns center">
              <button className="btn primary" onClick={onAgain}>↻ <T es="Jugar otra vez" hy="Կրկին խաղալ" /></button>
              <button className="btn" onClick={onExit}><T es="Salir" hy="Դուրս գալ" /></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
