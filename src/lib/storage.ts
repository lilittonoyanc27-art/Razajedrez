// Persistent progress store (LocalStorage) with export / import.
import { useSyncExternalStore } from 'react';

export type Quality = 'bajo' | 'medio' | 'alto' | 'ultra';

export type Profile = {
  version: 1;
  name: string;
  xp: number;
  coins: number;
  medals: string[]; // achievement ids
  trophies: string[]; // trophy ids
  lessonsDone: number[];
  lessonScores: Record<number, number>;
  puzzlesSolved: string[];
  wordsLearned: string[];
  wins: Record<string, number>;
  played: Record<string, number>;
  tournament: { stage: number; results: { stage: number; opponent: string; result: 'W' | 'D' | 'L' }[]; champion: boolean };
  brain: Record<string, number>; // best scores per mini-game
  spanish: Record<string, number>; // correct answers per grammar topic
  settings: { quality: Quality; view: '3d' | '2d'; music: boolean; sfx: boolean; voice: boolean; bilingual: boolean; lite: boolean };
  savedChess: Record<string, { fen: string; pgn: string; meta?: unknown } | undefined>;
  log: { t: number; text: string }[];
};

const KEY = 'raz7-progress-v1';

const fresh = (): Profile => ({
  version: 1,
  name: 'RAZ 7',
  xp: 0,
  coins: 50,
  medals: [],
  trophies: [],
  lessonsDone: [],
  lessonScores: {},
  puzzlesSolved: [],
  wordsLearned: [],
  wins: {},
  played: {},
  tournament: { stage: 0, results: [], champion: false },
  brain: {},
  spanish: {},
  settings: { quality: autoQuality(), view: '3d', music: false, sfx: true, voice: true, bilingual: true, lite: false },
  savedChess: {},
  log: [],
});

/** Default graphics quality for this device: phones/tablets and weak machines get lighter 3D. */
export function autoQuality(): Quality {
  try {
    const n = navigator as Navigator & { deviceMemory?: number };
    const mem = n.deviceMemory ?? 8;
    const cores = n.hardwareConcurrency ?? 8;
    const touch = matchMedia('(pointer: coarse)').matches;
    if (mem <= 2 || cores <= 2) return 'bajo';
    if (touch || mem <= 4 || cores <= 4) return 'medio';
    return 'alto';
  } catch {
    return 'medio';
  }
}

function load(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const p = JSON.parse(raw);
    const f = fresh();
    // One-time fix: an earlier version could switch the board to 2D by itself after a GPU hiccup.
    if (p.settings && !localStorage.getItem('raz7-fix-3d')) {
      p.settings.view = '3d';
      localStorage.setItem('raz7-fix-3d', '1');
    }
    return { ...f, ...p, settings: { ...f.settings, ...(p.settings || {}) }, tournament: { ...f.tournament, ...(p.tournament || {}) } };
  } catch {
    return fresh();
  }
}

let state: Profile = load();
const listeners = new Set<() => void>();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode */
  }
  listeners.forEach((l) => l());
}

export const RANKS = [
  { es: 'Principiante', hy: 'Սկսնակ', xp: 0 },
  { es: 'Aprendiz', hy: 'Աշակերտ', xp: 250 },
  { es: 'Estratega', hy: 'Ռազմավար', xp: 800 },
  { es: 'Maestro', hy: 'Վարպետ', xp: 1800 },
  { es: 'Gran Maestro', hy: 'Գրոսմայստեր', xp: 3500 },
  { es: 'Campeón', hy: 'Չեմպիոն', xp: 6000 },
  { es: 'Leyenda RAZ 7', hy: 'RAZ 7 լեգենդ', xp: 10000 },
];

export function rankOf(xp: number) {
  let i = 0;
  RANKS.forEach((r, k) => {
    if (xp >= r.xp) i = k;
  });
  const next = RANKS[i + 1];
  return { index: i, rank: RANKS[i], next, progress: next ? (xp - RANKS[i].xp) / (next.xp - RANKS[i].xp) : 1 };
}

export const ACHIEVEMENTS: Record<string, { es: string; hy: string; icon: string }> = {
  first_lesson: { es: 'Primera lección', hy: 'Առաջին դասը', icon: '📘' },
  academy_5: { es: 'Cinco lecciones', hy: 'Հինգ դաս', icon: '📚' },
  academy_all: { es: 'Graduado de la Academia', hy: 'Ակադեմիայի շրջանավարտ', icon: '🎓' },
  puzzle_10: { es: 'Diez problemas resueltos', hy: 'Տասը լուծված խնդիր', icon: '🧩' },
  puzzle_50: { es: 'Cincuenta problemas', hy: 'Հիսուն խնդիր', icon: '🧠' },
  puzzle_100: { es: 'Cien problemas', hy: 'Հարյուր խնդիր', icon: '💯' },
  first_win: { es: 'Primera victoria', hy: 'Առաջին հաղթանակը', icon: '🏅' },
  beat_cr7: { es: 'Venciste a Cristiano', hy: 'Հաղթեցիր Կրիշտիանուին', icon: '⚽' },
  world_champion: { es: 'Campeón del mundo', hy: 'Աշխարհի չեմպիոն', icon: '🏆' },
  words_50: { es: 'Cincuenta palabras', hy: 'Հիսուն բառ', icon: '🗣️' },
  words_200: { es: 'Doscientas palabras', hy: 'Երկու հարյուր բառ', icon: '📖' },
  laser_master: { es: 'Francotirador del saber', hy: 'Գիտելիքի դիպուկահար', icon: '🎯' },
  board_master: { es: 'Rey de los tableros', hy: 'Խաղատախտակների արքա', icon: '🎲' },
  brain_10: { es: 'Mente brillante', hy: 'Փայլուն միտք', icon: '💡' },
  millionaire: { es: 'Millonario', hy: 'Միլիոնատեր', icon: '💰' },
  pasapalabra: { es: 'Rosco completo', hy: 'Ամբողջական շրջան', icon: '🔤' },
};

export const TROPHIES: Record<string, { es: string; hy: string }> = {
  clasificacion: { es: 'Trofeo de Clasificación', hy: 'Ընտրական փուլի գավաթ' },
  octavos: { es: 'Trofeo de Octavos', hy: 'Ութերորդ եզրափակչի գավաթ' },
  cuartos: { es: 'Trofeo de Cuartos', hy: 'Քառորդ եզրափակչի գավաթ' },
  semifinal: { es: 'Trofeo de Semifinal', hy: 'Կիսաեզրափակչի գավաթ' },
  final: { es: 'Copa de la Gran Final', hy: 'Մեծ եզրափակչի գավաթ' },
  superfinal: { es: 'Copa del Mundo RAZ 7', hy: 'RAZ 7 աշխարհի գավաթ' },
  cristiano: { es: 'Trofeo CR7', hy: 'CR7 գավաթ' },
  laser: { es: 'Copa Láser 3D', hy: 'Լազեր 3D-ի գավաթ' },
  parchis: { es: 'Copa Parchís', hy: 'Պարչիսի գավաթ' },
  ludo: { es: 'Copa Ludo', hy: 'Լուդոյի գավաթ' },
  damas: { es: 'Copa de Damas', hy: 'Շաշկիների գավաթ' },
  domino: { es: 'Copa Dominó', hy: 'Դոմինոյի գավաթ' },
  oca: { es: 'Copa de la Oca', hy: 'Սագի խաղի գավաթ' },
  millonario: { es: 'Copa del Millonario', hy: 'Միլիոնատիրոջ գավաթ' },
  pasapalabra: { es: 'Copa Pasapalabra', hy: 'Պասապալաբրայի գավաթ' },
};

type ToastFn = (t: { es: string; hy: string; icon?: string }) => void;
let toast: ToastFn = () => {};
export const setToast = (f: ToastFn) => (toast = f);

function checkAchievements() {
  const s = state;
  const give = (id: string, cond: boolean) => {
    if (cond && !s.medals.includes(id)) {
      s.medals = [...s.medals, id];
      s.coins += 25;
      const a = ACHIEVEMENTS[id];
      toast({ es: '¡Nueva medalla! ' + a.es, hy: 'Նոր մեդալ։ ' + a.hy, icon: a.icon });
    }
  };
  give('first_lesson', s.lessonsDone.length >= 1);
  give('academy_5', s.lessonsDone.length >= 5);
  give('academy_all', s.lessonsDone.length >= 15);
  give('puzzle_10', s.puzzlesSolved.length >= 10);
  give('puzzle_50', s.puzzlesSolved.length >= 50);
  give('puzzle_100', s.puzzlesSolved.length >= 100);
  give('first_win', Object.values(s.wins).some((n) => n > 0));
  give('words_50', s.wordsLearned.length >= 50);
  give('words_200', s.wordsLearned.length >= 200);
  give('brain_10', Object.values(s.brain).filter((n) => n > 0).length >= 10);
  const boards = ['parchis', 'ludo', 'damas', 'domino', 'oca'].filter((g) => (s.wins[g] || 0) > 0).length;
  give('board_master', boards >= 5);
  give('laser_master', (s.wins.laser || 0) >= 3);
}

function mutate(fn: (s: Profile) => void) {
  const prevRank = rankOf(state.xp).index;
  state = { ...state };
  fn(state);
  checkAchievements();
  const r = rankOf(state.xp);
  if (r.index > prevRank) toast({ es: '¡Nuevo rango: ' + r.rank.es + '!', hy: 'Նոր կոչում՝ ' + r.rank.hy + '։', icon: '⭐' });
  save();
}

export const store = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  mutate,
  reward(xp: number, coins = 0, text?: string) {
    mutate((s) => {
      s.xp += xp;
      s.coins += coins;
      if (text) s.log = [{ t: Date.now(), text }, ...s.log].slice(0, 60);
    });
  },
  win(game: string, xp = 50, coins = 20) {
    mutate((s) => {
      s.wins = { ...s.wins, [game]: (s.wins[game] || 0) + 1 };
      s.played = { ...s.played, [game]: (s.played[game] || 0) + 1 };
      s.xp += xp;
      s.coins += coins;
      s.log = [{ t: Date.now(), text: 'Victoria: ' + game }, ...s.log].slice(0, 60);
      if (TROPHIES[game] && !s.trophies.includes(game)) s.trophies = [...s.trophies, game];
    });
  },
  played(game: string) {
    mutate((s) => {
      s.played = { ...s.played, [game]: (s.played[game] || 0) + 1 };
    });
  },
  trophy(id: string) {
    mutate((s) => {
      if (!s.trophies.includes(id)) s.trophies = [...s.trophies, id];
    });
  },
  medal(id: string) {
    mutate((s) => {
      if (!s.medals.includes(id)) {
        s.medals = [...s.medals, id];
        s.coins += 25;
        const a = ACHIEVEMENTS[id];
        if (a) toast({ es: '¡Nueva medalla! ' + a.es, hy: 'Նոր մեդալ։ ' + a.hy, icon: a.icon });
      }
    });
  },
  learnWord(es: string) {
    if (!es || state.wordsLearned.includes(es)) return;
    mutate((s) => {
      s.wordsLearned = [...s.wordsLearned, es];
      s.xp += 1;
    });
  },
  settings(patch: Partial<Profile['settings']>) {
    mutate((s) => {
      s.settings = { ...s.settings, ...patch };
    });
  },
  brainScore(id: string, score: number) {
    mutate((s) => {
      s.brain = { ...s.brain, [id]: Math.max(s.brain[id] || 0, score) };
      s.xp += score * 2;
      s.coins += Math.floor(score / 2);
    });
  },
  export() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'raz7-progreso.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },
  async import(file: File) {
    const txt = await file.text();
    const p = JSON.parse(txt);
    if (!p || p.version !== 1 || typeof p.xp !== 'number') throw new Error('invalid');
    const f = fresh();
    state = { ...f, ...p, settings: { ...f.settings, ...p.settings } };
    save();
  },
  reset() {
    state = fresh();
    save();
  },
};

export function useProfile() {
  return useSyncExternalStore(store.subscribe, store.get);
}
