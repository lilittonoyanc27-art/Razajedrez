// Decorative 3D scene for the home page: rotating chessboard, pieces, golden trophies, football.
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { Quality } from '../lib/storage';

function lathe(pts: [number, number][], seg = 32) {
  return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);
}

const gold = new THREE.MeshStandardMaterial({ color: '#f5b942', metalness: 1, roughness: 0.2, emissive: '#3a2600', emissiveIntensity: 0.3 });
const ivory = new THREE.MeshStandardMaterial({ color: '#f3e6c8', roughness: 0.3, metalness: 0.15 });
const ebony = new THREE.MeshStandardMaterial({ color: '#141826', roughness: 0.3, metalness: 0.5 });

function Trophy({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.8;
  });
  const cup = useMemo(() => lathe([[0, 0], [0.5, 0], [0.5, 0.15], [0.2, 0.2], [0.12, 0.6], [0.18, 0.7], [0.45, 0.85], [0.6, 1.4], [0.55, 1.45], [0, 1.0]]), []);
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh geometry={cup} material={gold} />
      <mesh position={[0.62, 1.05, 0]} rotation={[0, 0, Math.PI / 2]} material={gold}>
        <torusGeometry args={[0.2, 0.05, 12, 24, Math.PI]} />
      </mesh>
      <mesh position={[-0.62, 1.05, 0]} rotation={[0, 0, -Math.PI / 2]} material={gold}>
        <torusGeometry args={[0.2, 0.05, 12, 24, Math.PI]} />
      </mesh>
    </group>
  );
}

function Ball() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (!ref.current) return;
    const t = s.clock.elapsedTime;
    ref.current.position.y = 0.45 + Math.abs(Math.sin(t * 2)) * 1.2;
    ref.current.rotation.x = t * 2;
    ref.current.rotation.z = t;
  });
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d')!;
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 256, 128);
    g.fillStyle = '#111';
    for (let i = 0; i < 12; i++) {
      const x = (i % 6) * 44 + (i >= 6 ? 22 : 0) + 10;
      const y = i >= 6 ? 90 : 35;
      g.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
        g.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13);
      }
      g.fill();
    }
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh ref={ref} position={[2.6, 0.5, 2.6]}>
      <sphereGeometry args={[0.45, 32, 32]} />
      <meshStandardMaterial map={tex} roughness={0.5} />
    </mesh>
  );
}

function Board() {
  const ref = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (ref.current) ref.current.rotation.y = s.clock.elapsedTime * 0.15;
  });
  const squares = useMemo(() => {
    const a: { x: number; z: number; l: boolean }[] = [];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) a.push({ x: i - 3.5, z: j - 3.5, l: (i + j) % 2 === 1 });
    return a;
  }, []);
  const king = useMemo(() => lathe([[0, 0], [0.4, 0], [0.4, 0.1], [0.25, 0.2], [0.17, 0.9], [0.3, 1], [0.2, 1.1], [0.25, 1.35], [0, 1.4]]), []);
  const queen = useMemo(() => lathe([[0, 0], [0.4, 0], [0.4, 0.1], [0.25, 0.2], [0.15, 0.85], [0.28, 0.95], [0.18, 1.0], [0.3, 1.25], [0, 1.2]]), []);
  const pawn = useMemo(() => lathe([[0, 0], [0.33, 0], [0.33, 0.08], [0.2, 0.15], [0.12, 0.45], [0.2, 0.5], [0, 0.52]]), []);
  return (
    <group ref={ref}>
      <mesh position={[0, -0.15, 0]}>
        <boxGeometry args={[8.8, 0.3, 8.8]} />
        <meshStandardMaterial color="#1a1206" metalness={0.7} roughness={0.3} />
      </mesh>
      {squares.map((s, i) => (
        <mesh key={i} position={[s.x, 0.01, s.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial color={s.l ? '#e9d3a4' : '#7a4a22'} />
        </mesh>
      ))}
      <mesh geometry={king} material={ivory} position={[0.5, 0, 3.5]} />
      <mesh geometry={queen} material={ivory} position={[-0.5, 0, 3.5]} />
      <mesh geometry={king} material={ebony} position={[0.5, 0, -3.5]} />
      <mesh geometry={queen} material={ebony} position={[-0.5, 0, -3.5]} />
      {Array.from({ length: 8 }, (_, i) => (
        <group key={i}>
          <mesh geometry={pawn} material={ivory} position={[i - 3.5, 0, 2.5]} />
          <mesh geometry={pawn} material={ebony} position={[i - 3.5, 0, -2.5]} />
        </group>
      ))}
      <Trophy position={[-3.2, 0, 0]} scale={0.9} />
      <Trophy position={[3.2, 0, -0.5]} scale={0.7} />
      <Ball />
    </group>
  );
}

export default function HeroScene({ quality }: { quality: Quality }) {
  const dpr: [number, number] = quality === 'bajo' ? [0.6, 0.8] : quality === 'medio' ? [1, 1.2] : [1, 1.8];
  return (
    <Canvas dpr={dpr} camera={{ position: [0, 6.5, 10], fov: 40 }} gl={{ antialias: quality !== 'bajo', alpha: true }}>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 5]} intensity={1.5} />
      <pointLight position={[-6, 4, 2]} intensity={60} color="#ff8c1a" />
      <pointLight position={[6, 4, -2]} intensity={50} color="#3d7bff" />
      <Board />
    </Canvas>
  );
}
