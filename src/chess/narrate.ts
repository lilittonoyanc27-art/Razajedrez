// Spoken/written commentary of a chess move in Spanish and Armenian:
// who moved, which piece, from which square to which square, captures, castling, check.
import type { Move } from 'chess.js';
import type { Bi } from '../i18n/T';

const ES: Record<string, string> = { k: 'el rey', q: 'la dama', r: 'la torre', b: 'el alfil', n: 'el caballo', p: 'el peón' };
/** Armenian, definite (direct object): "վերցրեց զինվորը". */
const HY_OBJ: Record<string, string> = { k: 'արքան', q: 'թագուհին', r: 'նավակը', b: 'փիղը', n: 'ձին', p: 'զինվորը' };
/** Armenian, instrumental ("with the …"): "քայլեց ձիով". */
const HY_WITH: Record<string, string> = { k: 'արքայով', q: 'թագուհով', r: 'նավակով', b: 'փղով', n: 'ձիով', p: 'զինվորով' };
const HY_NEW: Record<string, string> = { q: 'թագուհի', r: 'նավակ', b: 'փիղ', n: 'ձի' };

/** The player who moved: Spanish name and Armenian name with its article (Ռազը, Պեդրոն). */
export type Mover = { es: string; hy: string };

export const RAZ: Mover = { es: 'Raz', hy: 'Ռազը' };

export function narrateMove(m: Move, who: Mover, after: { check: boolean; mate: boolean }): Bi {
  let es: string;
  let hy: string;
  if (m.flags.includes('k') || m.flags.includes('q')) {
    const short = m.flags.includes('k');
    es = `${who.es} hace el enroque ${short ? 'corto' : 'largo'}: el rey de ${m.from} a ${m.to}.`;
    hy = `${who.hy} կատարեց ${short ? 'կարճ' : 'երկար'} փոխատեղում՝ արքան ${m.from}-ից ${m.to}։`;
  } else {
    es = `${who.es} mueve ${ES[m.piece]} de ${m.from} a ${m.to}`;
    hy = `${who.hy} քայլեց ${HY_WITH[m.piece]} ${m.from}-ից ${m.to}`;
    if (m.captured) {
      const ep = m.flags.includes('e');
      es += ` y captura ${ES[m.captured]}${ep ? ' al paso' : ''}`;
      hy += ` և վերցրեց ${HY_OBJ[m.captured]}${ep ? ' անցման ժամանակ' : ''}`;
    }
    if (m.promotion) {
      es += `. ¡Corona y se convierte en ${m.promotion === 'q' ? 'dama' : ES[m.promotion].replace(/^(el|la) /, '')}!`;
      hy += ` և դարձավ ${HY_NEW[m.promotion]}`;
    }
    if (!es.endsWith('!')) es += '.';
    hy += '։';
  }
  if (after.mate) {
    es += ' ¡Jaque mate!';
    hy += ' Մատ։';
  } else if (after.check) {
    es += ' ¡Jaque!';
    hy += ' Շախ։';
  }
  return { es, hy };
}
