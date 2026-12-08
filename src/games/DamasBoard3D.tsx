// Real 3D draughts board (three.js): wooden board, glossy pieces, crowned kings, highlighted moves.
// Tap/click a piece and then a square. Drag to rotate the camera, pinch/scroll to zoom.
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Quality } from '../lib/storage';

type P = '' | 'w' | 'W' | 'b' | 'B';

const xz = (i: number): [number, number] => [(i % 8) - 3.5, Math.floor(i / 8) - 3.5];

function Disc({ p, i, movable, selected, onPick }: { p: P; i: number; movable: boolean; selected: boolean; onPick: (i: number) => void }) {
  const g = useRef<THREE.Group>(null);
  const white = p === 'w' || p === 'W';
  const king = p === 'W' || p === 'B';
  const [x, z] = xz(i);
  const born = useRef(0);
  useFrame(({ clock }, dt) => {
    if (!g.current) return;
    born.current = Math.min(1, born.current + dt * 5);
    const lift = selected ? 0.35 + Math.sin(clock.elapsedTime * 6) * 0.05 : 0;
    g.current.position.y += (lift - g.current.position.y) * Math.min(1, dt * 12);
    g.current.scale.setScalar(0.6 + 0.4 * born.current);
  });
  const color = white ? '#f3e6c8' : '#1a1a1f';
  const rim = white ? '#c9a86a' : '#444';
  return (
    <group position={[x, 0, z]}>
      <group ref={g} onPointerDown={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); onPick(i); }}>
        <mesh position={[0, 0.12, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.42, 0.2, 32]} />
          <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} />
        </mesh>
        <mesh position={[0, 0.225, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.28, 0.03, 8, 32]} />
          <meshStandardMaterial color={rim} roughness={0.4} metalness={0.4} />
        </mesh>
        {king && (
          <>
            <mesh position={[0, 0.33, 0]} castShadow>
              <cylinderGeometry args={[0.36, 0.38, 0.18, 32]} />
              <meshStandardMaterial color={color} roughness={0.35} metalness={0.15} />
            </mesh>
            <mesh position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.2, 0.16, 0.16, 6, 1, true]} />
              <meshStandardMaterial color="#ffd166" metalness={0.9} roughness={0.2} side={THREE.DoubleSide} />
            </mesh>
          </>
        )}
        {movable && (
          <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.43, 0.48, 32]} />
            <meshBasicMaterial color="#ff8c1a" />
          </mesh>
        )}
      </group>
    </group>
  );
}

function Marker({ i, color, pulse }: { i: number; color: string; pulse?: boolean }) {
  const m = useRef<THREE.Mesh>(null);
  const [x, z] = xz(i);
  useFrame(({ clock }) => {
    if (m.current && pulse) m.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 5) * 0.12);
  });
  return (
    <mesh ref={m} position={[x, 0.015, z]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[0.22, 24]} />
      <meshBasicMaterial color={color} transparent opacity={0.85} />
    </mesh>
  );
}

function Rig() {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.position.set(0, 11, 9.6);
    camera.lookAt(0, 0, 0.4);
  }, [camera]);
  return null;
}

const QUAL: Record<Quality, { dpr: number; shadows: boolean }> = {
  bajo: { dpr: 0.85, shadows: false },
  medio: { dpr: 1.1, shadows: false },
  alto: { dpr: 1.6, shadows: true },
  ultra: { dpr: 2, shadows: true },
};

export default function DamasBoard3D({ board, selected, targets, hint, movable, onSquare, quality }: {
  board: P[]; selected: number | null; targets: number[]; hint: number[]; movable: number[]; onSquare: (i: number) => void; quality: Quality;
}) {
  const q = QUAL[quality];
  const squares = useMemo(() => Array.from({ length: 64 }, (_, i) => i), []);
  const gl = useMemo(() => ({ antialias: quality !== 'bajo', powerPreference: 'default' as const }), [quality]);
  return (
    <Canvas shadows={q.shadows} dpr={[0.75, q.dpr]} gl={gl} camera={{ fov: 42 }} style={{ touchAction: 'none' }}>
      <Rig />
      <color attach="background" args={['#070b18']} />
      <ambientLight intensity={0.6} />
      <hemisphereLight args={['#ffd9a0', '#0b1630', 0.45]} />
      <directionalLight position={[5, 10, 6]} intensity={1.5} castShadow={q.shadows} shadow-mapSize={[1024, 1024]} shadow-camera-left={-6} shadow-camera-right={6} shadow-camera-top={6} shadow-camera-bottom={-6} />
      <pointLight position={[-6, 4, -5]} intensity={25} color="#ff8c1a" />
      <pointLight position={[6, 4, -5]} intensity={18} color="#3d7bff" />
      {/* frame */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <boxGeometry args={[9.4, 0.3, 9.4]} />
        <meshStandardMaterial color="#3a2210" roughness={0.6} />
      </mesh>
      <mesh position={[0, -0.04, 0]}>
        <boxGeometry args={[8.4, 0.06, 8.4]} />
        <meshStandardMaterial color="#c9962c" metalness={0.8} roughness={0.3} />
      </mesh>
      {squares.map((i) => {
        const [x, z] = xz(i);
        const dark = (Math.floor(i / 8) + (i % 8)) % 2 === 1;
        return (
          <mesh key={i} position={[x, 0, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow onPointerDown={(e) => { e.stopPropagation(); onSquare(i); }}>
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial color={i === selected ? '#ffb347' : dark ? '#6b3f1d' : '#ecd9b0'} roughness={0.7} />
          </mesh>
        );
      })}
      {targets.map((i) => <Marker key={'t' + i} i={i} color="#33d17a" pulse />)}
      {hint.map((i) => <Marker key={'h' + i} i={i} color="#ffd166" pulse />)}
      {board.map((p, i) => (p ? <Disc key={i + p} p={p} i={i} movable={movable.includes(i)} selected={selected === i} onPick={onSquare} /> : null))}
      <OrbitControls enablePan={false} minDistance={8} maxDistance={20} maxPolarAngle={Math.PI / 2.3} target={[0, 0, 0.4]} />
    </Canvas>
  );
}
