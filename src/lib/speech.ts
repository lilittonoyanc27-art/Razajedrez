// Speech synthesis (standard synthetic Spanish voice) and speech recognition helpers.
import { useEffect } from 'react';
import { store } from './storage';

let esVoice: SpeechSynthesisVoice | null = null;
let hyVoice: SpeechSynthesisVoice | null = null;

function pickVoice() {
  if (typeof speechSynthesis === 'undefined') return;
  const voices = speechSynthesis.getVoices();
  esVoice =
    voices.find((v) => v.lang === 'es-ES') ||
    voices.find((v) => v.lang.startsWith('es')) ||
    null;
  hyVoice = voices.find((v) => v.lang.toLowerCase().replace('_', '-').startsWith('hy')) || null;
  emit();
}

/** True when the device has an Armenian voice (e.g. Microsoft Edge "Anahit"). */
export const hasArmenianVoice = () => !!hyVoice;

/* ---------- Spanish → Armenian dictionary used to translate what is spoken ---------- */
const HY = new Map<string, string>();
const key = (es: string) => es.trim().replace(/\s+/g, ' ');
/** Registered automatically by every <T> on screen, so spoken texts find their translation. */
export function registerHy(es: string, hy: string) {
  if (es && hy) HY.set(key(es), hy);
}
const COMMON: [string, string][] = [
  ['¡Correcto!', 'Ճիշտ է։'],
  ['¡Vamos, Raz!', 'Առա՛ջ, Ռազ։'],
  ['Casi. Inténtalo otra vez.', 'Քիչ էր մնում։ Փորձիր նորից։'],
  ['No es correcto. Inténtalo otra vez.', 'Ճիշտ չէ։ Փորձիր նորից։'],
  ['No es correcto, pero sigues jugando.', 'Ճիշտ չէ, բայց շարունակում ես խաղալ։'],
  ['¡Has salido del laberinto!', 'Դու դուրս եկար լաբիրինթոսից։'],
  ['Pasapalabra', 'Անցնում եմ'],
  ['Ficha capturada.', 'Խաղաքարը կերվեց։'],
  ['¡Capturar es obligatorio!', 'Ուտելը պարտադիր է։'],
  ['Esa ficha no puede moverse.', 'Այդ խաղաքարը չի կարող շարժվել։'],
  ['No es correcto.', 'Ճիշտ չէ։'],
];
COMMON.forEach(([e, h]) => registerHy(e, h));

/** Find the Armenian for a Spanish sentence: exact match, or "known prefix + known rest". */
export function lookupHy(es: string): string | undefined {
  const k = key(es);
  const direct = HY.get(k);
  if (direct) return direct;
  for (const [pre, hpre] of COMMON) {
    if (k.startsWith(pre + ' ')) {
      const rest = k.slice(pre.length + 1);
      const hr = HY.get(rest);
      return hr ? hpre + ' ' + hr : undefined;
    }
  }
  return undefined;
}

/* ---------- Captions (subtitles) of what is being said ---------- */
export type Caption = { es: string; hy?: string; phase: 'es' | 'hy' | 'read'; hyAudio: boolean } | null;
let caption: Caption = null;
const subs = new Set<() => void>();
function emit() {
  subs.forEach((f) => f());
}
function setCaption(c: Caption) {
  caption = c;
  emit();
}
export const captions = {
  get: () => caption,
  subscribe(f: () => void) {
    subs.add(f);
    return () => {
      subs.delete(f);
    };
  },
  close: () => {
    stopSpeaking();
  },
};

if (typeof speechSynthesis !== 'undefined') {
  pickVoice();
  speechSynthesis.onvoiceschanged = pickVoice;
}

let token = 0;
let active: { token: number; list: Seg[]; i: number; idle: boolean; next: () => void } | null = null;
let hideTimer: number | undefined;

export function stopSpeaking() {
  token++;
  window.clearTimeout(hideTimer);
  try {
    speechSynthesis?.cancel();
  } catch {
    /* ignore */
  }
  setCaption(null);
}

type SpeakOpts = { rate?: number; pitch?: number; force?: boolean; hy?: string; queue?: boolean; showHy?: boolean };

/* Quiz games: the Armenian translation must not be given away automatically.
   While a quiz screen is open, speech is Spanish only and no subtitle is shown;
   the translation appears only when the player taps the Spanish text. */
let quizScreens = 0;
export function useQuizMode() {
  useEffect(() => {
    quizScreens++;
    return () => {
      quizScreens--;
    };
  }, []);
}
type Seg = { es: string; hy?: string };

function utter(text: string, lang: 'es' | 'hy', opts: SpeakOpts, onEnd: () => void) {
  const u = new SpeechSynthesisUtterance(lang === 'es' ? text.replace(/RAZ 7/g, 'Raz siete').replace(/CR7/g, 'ce erre siete') : text.replace(/RAZ 7/g, 'Ռազ յոթ'));
  if (lang === 'es') {
    u.lang = 'es-ES';
    if (esVoice) u.voice = esVoice;
    u.rate = opts.rate ?? 0.95;
    u.pitch = opts.pitch ?? 1;
  } else {
    u.lang = hyVoice?.lang || 'hy-AM';
    if (hyVoice) u.voice = hyVoice;
    u.rate = 0.9;
  }
  let fired = false;
  const end = () => {
    if (fired) return;
    fired = true;
    onEnd();
  };
  u.onend = end;
  u.onerror = end;
  // Safety net: some browsers never fire onend.
  window.setTimeout(end, 1500 + text.length * 110);
  speechSynthesis.speak(u);
}

/**
 * Say a sequence of sentences: each one in Spanish, then its Armenian translation
 * (spoken if the device has an Armenian voice, always shown as a subtitle).
 */
export function speakSeq(segs: Seg[], opts: SpeakOpts = {}) {
  if (typeof speechSynthesis === 'undefined') return;
  const st = store.get().settings;
  if (!opts.force && !st.voice) return;
  const quiz = quizScreens > 0 && !opts.showHy;
  const bilingual = st.bilingual !== false && !quiz;
  const show = (c: Caption) => (quiz ? undefined : setCaption(c));
  const mapped = segs.map((s) => ({ es: s.es, hy: s.hy ?? lookupHy(s.es) })).filter((s) => s.es.trim());
  // Queue mode: add to what is being said instead of interrupting it (e.g. move commentary).
  if (opts.queue && active && active.token === token) {
    const waiting = active.list.length - active.i;
    // Don't fall far behind fast play: keep at most 2 sentences waiting.
    if (waiting >= 2) active.list.splice(active.i, waiting - 1);
    active.list.push(...mapped);
    if (active.idle) {
      active.idle = false;
      window.clearTimeout(hideTimer);
      active.next();
    }
    return;
  }
  stopSpeaking();
  const my = token;
  const list = mapped;
  let i = 0;
  const state = { token: my, list, i: 0, idle: false, next: () => {} };
  active = state;
  const next = () => {
    if (my !== token) return;
    state.i = i;
    if (i >= list.length) {
      state.idle = true;
      // Leave the last subtitle on screen long enough to read it.
      const last = list[list.length - 1];
      if (last) show({ ...last, phase: 'read', hyAudio: !!hyVoice });
      hideTimer = window.setTimeout(() => my === token && show(null), last?.hy ? 2500 + last.hy.length * 45 : 1500);
      return;
    }
    const seg = list[i++];
    state.i = i;
    const hy = bilingual ? seg.hy : undefined;
    show({ es: seg.es, hy, phase: 'es', hyAudio: !!hyVoice });
    utter(seg.es, 'es', opts, () => {
      if (my !== token) return;
      if (hy && hyVoice) {
        show({ es: seg.es, hy, phase: 'hy', hyAudio: true });
        window.setTimeout(() => my === token && utter(hy, 'hy', opts, next), 250);
      } else if (hy && i < list.length) {
        // No Armenian voice: pause so the translation can be read before moving on.
        show({ es: seg.es, hy, phase: 'read', hyAudio: false });
        window.setTimeout(next, 900 + hy.length * 40);
      } else next();
    });
  };
  state.next = next;
  try {
    next();
  } catch {
    /* ignore */
  }
}

/** Speak a Spanish sentence followed by its Armenian translation (looked up automatically when not given). */
export function speak(text: string, opts: SpeakOpts = {}) {
  speakSeq([{ es: text, hy: opts.hy }], opts);
}

/** Speak a bilingual text. */
export const speakT = (t: { es: string; hy: string }, opts: SpeakOpts = {}) => speak(t.es, { ...opts, hy: t.hy });

/** Speak even if automatic voice is off (explicit 🔊 presses). */
export const say = (t: string, hy?: string) => speak(t, { force: true, hy });

type SR = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onerror: (e: unknown) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

export function recognitionSupported() {
  const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

/** Listen once in Spanish. Resolves with the list of alternatives heard (may be empty). */
export function listenOnce(): Promise<string[]> {
  return new Promise((resolve) => {
    const w = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const C = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!C) return resolve([]);
    const r = new C();
    r.lang = 'es-ES';
    r.interimResults = false;
    r.maxAlternatives = 5;
    let done = false;
    r.onresult = (e) => {
      done = true;
      const alts: string[] = [];
      const res = e.results[0];
      for (let i = 0; i < res.length; i++) alts.push(res[i].transcript);
      resolve(alts);
    };
    r.onerror = () => {
      if (!done) resolve([]);
      done = true;
    };
    r.onend = () => {
      if (!done) resolve([]);
      done = true;
    };
    try {
      r.start();
    } catch {
      resolve([]);
    }
  });
}

/** Normalise Spanish text for answer comparison (accents, punctuation, case). */
export function norm(s: string) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[¿?¡!.,;:"'()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
