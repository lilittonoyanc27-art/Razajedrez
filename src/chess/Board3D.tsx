// Real 3D chess board with procedural (instant-loading) pieces, 360° orbit camera, zoom, click & drag.
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import type { Square } from 'chess.js';
import { FILES, squareToXZ, xzToSquare, type PieceInfo } from './boardModel';
import type { Quality } from '../lib/storage';
import type { BoardProps } from './types';

// ---------- piece geometry (lathe profiles, cached) ----------
const geoCache: Record<string, THREE.BufferGeometry[]> = {};

function lathe(points: [number, number][], seg: number) {
  return new THREE.LatheGeometry(points.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

function pieceGeometries(type: string, seg: number): THREE.BufferGeometry[] {
  const key = type + seg;
  if (geoCache[key]) return geoCache[key];
  const base: [number, number][] = [
    [0, 0], [0.36, 0], [0.37, 0.05], [0.33, 0.09], [0.28, 0.12], [0.3, 0.15], [0.22, 0.18],
  ];
  let g: THREE.BufferGeometry[] = [];
  switch (type) {
    case 'p':
      g = [lathe([...base, [0.15, 0.3], [0.11, 0.42], [0.18, 0.45], [0.12, 0.48], [0, 0.48]], seg), sphere(0.16, 0.6, seg)];
      break;
    case 'r': {
      const body = lathe([...base, [0.22, 0.25], [0.2, 0.55], [0.27, 0.6], [0.27, 0.72], [0, 0.72]], seg);
      g = [body];
      for (let i = 0; i < 6; i++) {
        const b = new THREE.BoxGeometry(0.09, 0.1, 0.09);
        const a = (i / 6) * Math.PI * 2;
        b.translate(Math.cos(a) * 0.22, 0.77, Math.sin(a) * 0.22);
        g.push(b);
      }
      break;
    }
    case 'b':
      g = [
        lathe([...base, [0.15, 0.35], [0.1, 0.58], [0.2, 0.6], [0.12, 0.64], [0, 0.64]], seg),
        lathe([[0, 0.62], [0.15, 0.7], [0.17, 0.82], [0.12, 0.93], [0.04, 0.99], [0, 1.0]], seg),
        sphere(0.05, 1.03, seg),
      ];
      break;
    case 'q': {
      g = [
        lathe([...base, [0.17, 0.35], [0.11, 0.7], [0.22, 0.74], [0.14, 0.78], [0.18, 0.92], [0.25, 1.02], [0, 0.98]], seg),
        sphere(0.07, 1.06, seg),
      ];
      for (let i = 0; i < 8; i++) {
        const s = new THREE.SphereGeometry(0.04, 8, 8);
        const a = (i / 8) * Math.PI * 2;
        s.translate(Math.cos(a) * 0.23, 1.03, Math.sin(a) * 0.23);
        g.push(s);
      }
      break;
    }
    case 'k': {
      g = [lathe([...base, [0.18, 0.35], [0.12, 0.75], [0.23, 0.79], [0.15, 0.83], [0.2, 1.0], [0.14, 1.04], [0, 1.04]], seg)];
      const v = new THREE.BoxGeometry(0.07, 0.26, 0.07);
      v.translate(0, 1.16, 0);
      const h = new THREE.BoxGeometry(0.2, 0.07, 0.07);
      h.translate(0, 1.19, 0);
      g.push(v, h);
      break;
    }
    case 'n': {
      g = [lathe([...base, [0.2, 0.28], [0.22, 0.32], [0, 0.32]], seg)];
      const shape = new THREE.Shape();
      // horse head profile (side view)
      shape.moveTo(-0.2, 0);
      shape.lineTo(0.18, 0);
      shape.bezierCurveTo(0.22, 0.2, 0.1, 0.32, 0.12, 0.42);
      shape.lineTo(0.3, 0.38);
      shape.bezierCurveTo(0.36, 0.42, 0.34, 0.5, 0.28, 0.54);
      shape.lineTo(0.08, 0.66);
      shape.lineTo(0.06, 0.76);
      shape.lineTo(-0.02, 0.68);
      shape.bezierCurveTo(-0.2, 0.62, -0.24, 0.4, -0.2, 0);
      const ex = new THREE.ExtrudeGeometry(shape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 10 });
      ex.translate(0, 0.3, -0.1);
      ex.rotateY(-Math.PI / 2);
      g.push(ex);
      break;
    }
  }
  geoCache[key] = g;
  return g;
}

function sphere(r: number, y: number, seg: number) {
  const s = new THREE.SphereGeometry(r, seg, Math.max(8, seg / 2));
  s.translate(0, y, 0);
  return s;
}

// ---------- materials ----------
const mats = {
  w: new THREE.MeshStandardMaterial({ color: '#f3e6c8', roughness: 0.35, metalness: 0.15 }),
  b: new THREE.MeshStandardMaterial({ color: '#1b1f2e', roughness: 0.3, metalness: 0.45 }),
  wSel: new THREE.MeshStandardMaterial({ color: '#ffd166', roughness: 0.3, metalness: 0.3, emissive: '#7a5200', emissiveIntensity: 0.4 }),
  bSel: new THREE.MeshStandardMaterial({ color: '#ff8c1a', roughness: 0.3, metalness: 0.4, emissive: '#5a2500', emissiveIntensity: 0.5 }),
};

function Piece({ p, selected, dragging, dragPos, seg, shadows, onDown }: {
  p: PieceInfo; selected: boolean; dragging: boolean; dragPos: React.MutableRefObject<THREE.Vector3>; seg: number; shadows: boolean;
  onDown: (e: ThreeEvent<PointerEvent>, p: PieceInfo) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const [x, z] = squareToXZ(p.square);
  const first = useRef(true);
  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    if (first.current) {
      g.position.set(x, 0, z);
      first.current = false;
    }
    if (dragging) {
      g.position.lerp(new THREE.Vector3(dragPos.current.x, 0.5, dragPos.current.z), Math.min(1, dt * 25));
    } else {
      const target = new THREE.Vector3(x, 0, z);
      const d = g.position.distanceTo(target);
      // arc while travelling
      g.position.x += (x - g.position.x) * Math.min(1, dt * 9);
      g.position.z += (z - g.position.z) * Math.min(1, dt * 9);
      g.position.y = d > 0.05 ? Math.min(0.6, d * 0.25) : g.position.y * 0.8;
    }
    const s = selected ? 1.08 + Math.sin(performance.now() / 200) * 0.03 : 1;
    g.scale.setScalar(s);
  });
  const geos = useMemo(() => pieceGeometries(p.type, seg), [p.type, seg]);
  const mat = selected ? (p.color === 'w' ? mats.wSel : mats.bSel) : mats[p.color];
  return (
    <group ref={ref} rotation={[0, p.color === 'w' ? 0 : Math.PI, 0]} onPointerDown={(e) => onDown(e, p)}>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g} material={mat} castShadow={shadows} />
      ))}
    </group>
  );
}

function labelTexture(text: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f5b942';
  ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 32, 34);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
}

function Labels() {
  const items = useMemo(() => {
    const arr: { t: THREE.Texture; pos: [number, number, number] }[] = [];
    for (let i = 0; i < 8; i++) {
      arr.push({ t: labelTexture(FILES[i]), pos: [i - 3.5, 0.005, 4.3] });
      arr.push({ t: labelTexture(String(i + 1)), pos: [-4.3, 0.005, 3.5 - i] });
    }
    return arr;
  }, []);
  return (
    <>
      {items.map((it, i) => (
        <mesh key={i} position={it.pos} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.45, 0.45]} />
          <meshBasicMaterial map={it.t} transparent />
        </mesh>
      ))}
    </>
  );
}

function CameraRig({ orientation }: { orientation: 'w' | 'b' }) {
  const { camera } = useThree();
  useEffect(() => {
    const z = orientation === 'w' ? 8.5 : -8.5;
    camera.position.set(0, 9.5, z);
    camera.lookAt(0, 0, 0);
  }, [orientation, camera]);
  return null;
}

const QUALITY: Record<Quality, { dpr: [number, number]; seg: number; shadows: boolean; aa: boolean }> = {
  bajo: { dpr: [0.75, 1], seg: 12, shadows: false, aa: false },
  medio: { dpr: [1, 1.25], seg: 20, shadows: false, aa: true },
  alto: { dpr: [1, 1.75], seg: 28, shadows: true, aa: true },
  ultra: { dpr: [1, 2], seg: 40, shadows: true, aa: true },
};

export default function Board3D(props: BoardProps & { quality: Quality; pieces: PieceInfo[]; onContextLost?: () => void }) {
  const { pieces, selected, targets, lastMove, checkSquare, hints, onSquareClick, onDrop, orientation, quality, canDrag, arrows } = props;
  const q = QUALITY[quality];
  const [drag, setDrag] = useState<{ id: string; from: Square } | null>(null);
  const dragPos = useRef(new THREE.Vector3());
  const controls = useRef<any>(null);
  const lostCb = useRef(props.onContextLost);
  lostCb.current = props.onContextLost;
  // Stable Canvas props: new objects on every render (the clock ticks 10×/s) are avoided.
  const glOpts = useMemo(() => ({ antialias: q.aa, powerPreference: 'default' as const }), [q.aa]);
  const camOpts = useMemo(() => ({ fov: 42, position: [0, 9.5, 8.5] as [number, number, number] }), []);

  const squares = useMemo(() => {
    const out: { sq: Square; x: number; z: number; light: boolean }[] = [];
    for (let f = 0; f < 8; f++)
      for (let r = 0; r < 8; r++) {
        const sq = (FILES[f] + (r + 1)) as Square;
        const [x, z] = squareToXZ(sq);
        out.push({ sq, x, z, light: (f + r) % 2 === 1 });
      }
    return out;
  }, []);

  const onPieceDown = (e: ThreeEvent<PointerEvent>, p: PieceInfo) => {
    e.stopPropagation();
    if (canDrag && canDrag(p.square)) {
      setDrag({ id: p.id, from: p.square });
      const [x, z] = squareToXZ(p.square);
      dragPos.current.set(x, 0, z);
      if (controls.current) controls.current.enabled = false;
      onSquareClick(p.square, true);
    } else onSquareClick(p.square);
  };

  const endDrag = (e: ThreeEvent<PointerEvent>) => {
    if (!drag) return;
    e.stopPropagation();
    const sq = xzToSquare(e.point.x, e.point.z);
    setDrag(null);
    if (controls.current) controls.current.enabled = true;
    if (sq && sq !== drag.from) onDrop(drag.from, sq);
  };

  return (
    <Canvas
      shadows={q.shadows}
      dpr={q.dpr}
      gl={glOpts}
      camera={camOpts}
      onCreated={({ gl }) => {
        const el = gl.domElement;
        let t: number | undefined;
        // three.js restores a lost context by itself; only if it doesn't within 2.5 s is the board rebuilt.
        // A detached canvas is the deliberate release on unmount and is ignored.
        el.addEventListener('webglcontextlost', () => {
          if (!el.isConnected) return;
          window.clearTimeout(t);
          t = window.setTimeout(() => el.isConnected && lostCb.current?.(), 2500);
        });
        el.addEventListener('webglcontextrestored', () => window.clearTimeout(t));
      }}
      onPointerMissed={() => drag && setDrag(null)}
      style={{ touchAction: 'none' }}
    >
      <CameraRig orientation={orientation} />
      <color attach="background" args={['#070b18']} />
      <fog attach="fog" args={['#070b18', 18, 40]} />
      <ambientLight intensity={0.55} />
      <hemisphereLight args={['#ffd9a0', '#0b1630', 0.5]} />
      <directionalLight position={[6, 12, 6]} intensity={1.4} castShadow={q.shadows} shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <pointLight position={[-6, 5, -6]} intensity={30} color="#ff8c1a" />
      <pointLight position={[6, 4, -6]} intensity={20} color="#3d7bff" />

      {/* board frame */}
      <mesh position={[0, -0.16, 0]} receiveShadow>
        <boxGeometry args={[9.6, 0.3, 9.6]} />
        <meshStandardMaterial color="#1a1206" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.02, 0]}>
        <boxGeometry args={[8.5, 0.04, 8.5]} />
        <meshStandardMaterial color="#c9962c" metalness={0.9} roughness={0.25} />
      </mesh>
      {/* stadium floor */}
      <mesh position={[0, -0.32, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[22, 48]} />
        <meshStandardMaterial color="#0d2a14" roughness={0.9} />
      </mesh>
      <Labels />

      {squares.map((s) => (
        <mesh
          key={s.sq}
          position={[s.x, 0.01, s.z]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation();
            if (!drag) onSquareClick(s.sq);
          }}
        >
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial color={s.light ? '#e9d3a4' : '#7a4a22'} roughness={0.6} metalness={0.05} />
        </mesh>
      ))}

      {/* highlights */}
      {lastMove?.map((sq) => {
        const [x, z] = squareToXZ(sq);
        return (
          <mesh key={'lm' + sq} position={[x, 0.015, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#ffb703" transparent opacity={0.35} />
          </mesh>
        );
      })}
      {selected && (() => {
        const [x, z] = squareToXZ(selected);
        return (
          <mesh position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.38, 0.48, 32]} />
            <meshBasicMaterial color="#ff8c1a" />
          </mesh>
        );
      })()}
      {targets?.map((t) => {
        const [x, z] = squareToXZ(t.sq);
        return (
          <mesh key={'t' + t.sq} position={[x, 0.025, z]} rotation={[-Math.PI / 2, 0, 0]} onClick={(e) => { e.stopPropagation(); onSquareClick(t.sq); }}>
            {t.capture ? <ringGeometry args={[0.36, 0.47, 32]} /> : <circleGeometry args={[0.15, 24]} />}
            <meshBasicMaterial color={t.capture ? '#ff3b3b' : '#33d17a'} transparent opacity={0.85} />
          </mesh>
        );
      })}
      {hints?.map((h) => {
        const [x, z] = squareToXZ(h.sq);
        return (
          <mesh key={'h' + h.sq} position={[x, 0.018, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.96, 0.96]} />
            <meshBasicMaterial color={h.color || '#3d7bff'} transparent opacity={0.45} />
          </mesh>
        );
      })}
      {checkSquare && (() => {
        const [x, z] = squareToXZ(checkSquare);
        return (
          <mesh position={[x, 0.02, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.5, 32]} />
            <meshBasicMaterial color="#ff2222" transparent opacity={0.55} />
          </mesh>
        );
      })()}
      {arrows?.map((a, i) => <Arrow key={i} from={a.from} to={a.to} color={a.color} />)}

      {pieces.map((p) => (
        <Piece key={p.id} p={p} selected={selected === p.square} dragging={drag?.id === p.id} dragPos={dragPos} seg={q.seg} shadows={q.shadows} onDown={onPieceDown} />
      ))}

      {/* invisible drag plane */}
      <mesh
        position={[0, 0.05, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        onPointerMove={(e) => {
          if (drag) dragPos.current.set(e.point.x, 0, e.point.z);
        }}
        onPointerUp={endDrag}
        raycast={drag ? THREE.Mesh.prototype.raycast : () => null}
      >
        <planeGeometry args={[30, 30]} />
        <meshBasicMaterial />
      </mesh>

      <OrbitControls
        ref={controls}
        enablePan={false}
        minDistance={6}
        maxDistance={22}
        maxPolarAngle={Math.PI / 2.15}
        enableDamping
        target={[0, 0, 0]}
      />
    </Canvas>
  );
}

function Arrow({ from, to, color }: { from: Square; to: Square; color?: string }) {
  const [x1, z1] = squareToXZ(from);
  const [x2, z2] = squareToXZ(to);
  const len = Math.hypot(x2 - x1, z2 - z1);
  const ang = Math.atan2(x2 - x1, z2 - z1);
  return (
    <group position={[x1, 0.06, z1]} rotation={[0, ang, 0]}>
      <mesh position={[0, 0, (len - 0.3) / 2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.07, 0.07, len - 0.3, 8]} />
        <meshBasicMaterial color={color || '#33d17a'} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0, 0, len - 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.2, 0.35, 12]} />
        <meshBasicMaterial color={color || '#33d17a'} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}
