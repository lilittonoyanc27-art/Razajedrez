// Procedural music & sound effects with Web Audio (no audio files to download).
import { store } from './storage';

let ctx: AudioContext | null = null;
let musicGain: GainNode | null = null;
let musicTimer: number | undefined;

function ac() {
  if (!ctx) {
    const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.15, when = 0, dest?: AudioNode) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = c.currentTime + when;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(dest || c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
}

export const sfx = {
  move() {
    if (!store.get().settings.sfx) return;
    tone(220, 0.08, 'triangle', 0.2);
    tone(330, 0.06, 'sine', 0.08, 0.02);
  },
  capture() {
    if (!store.get().settings.sfx) return;
    tone(160, 0.12, 'square', 0.12);
    tone(110, 0.15, 'triangle', 0.15, 0.04);
  },
  good() {
    if (!store.get().settings.sfx) return;
    [523, 659, 784].forEach((f, i) => tone(f, 0.18, 'triangle', 0.15, i * 0.08));
  },
  bad() {
    if (!store.get().settings.sfx) return;
    tone(200, 0.2, 'sawtooth', 0.08);
    tone(150, 0.25, 'sawtooth', 0.08, 0.1);
  },
  check() {
    if (!store.get().settings.sfx) return;
    tone(880, 0.1, 'square', 0.08);
    tone(880, 0.1, 'square', 0.08, 0.15);
  },
  fanfare() {
    if (!store.get().settings.sfx) return;
    const n = [523, 523, 523, 659, 784, 659, 784, 1047];
    n.forEach((f, i) => tone(f, i === n.length - 1 ? 0.8 : 0.16, 'square', 0.1, i * 0.14));
    n.forEach((f, i) => tone(f / 2, i === n.length - 1 ? 0.8 : 0.16, 'triangle', 0.12, i * 0.14));
  },
  click() {
    if (!store.get().settings.sfx) return;
    tone(600, 0.04, 'sine', 0.08);
  },
  dice() {
    if (!store.get().settings.sfx) return;
    for (let i = 0; i < 5; i++) tone(300 + Math.random() * 400, 0.04, 'square', 0.05, i * 0.05);
  },
};

// Epic sports-anthem style loop: bass + pad + arpeggio.
const PROG = [
  [110, 220, 261.6, 329.6], // Am
  [87.3, 174.6, 261.6, 349.2], // F
  [130.8, 261.6, 329.6, 392], // C
  [98, 196, 293.7, 392], // G
];

export function startMusic() {
  if (musicTimer) return;
  const c = ac();
  musicGain = c.createGain();
  musicGain.gain.value = 0.35;
  musicGain.connect(c.destination);
  let bar = 0;
  const play = () => {
    if (!musicGain) return;
    const ch = PROG[bar % PROG.length];
    tone(ch[0], 1.9, 'triangle', 0.18, 0, musicGain);
    tone(ch[1], 1.9, 'sine', 0.05, 0, musicGain);
    for (let i = 0; i < 8; i++) {
      const f = ch[1 + (i % 3)] * (i >= 4 ? 2 : 1);
      tone(f, 0.22, 'triangle', 0.045, i * 0.25, musicGain);
    }
    // kick drum feel
    for (let i = 0; i < 4; i++) tone(55, 0.12, 'sine', 0.25, i * 0.5, musicGain);
    bar++;
  };
  play();
  musicTimer = window.setInterval(play, 2000);
}

export function stopMusic() {
  if (musicTimer) window.clearInterval(musicTimer);
  musicTimer = undefined;
  if (musicGain) {
    musicGain.disconnect();
    musicGain = null;
  }
}
