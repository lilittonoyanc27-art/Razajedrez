// Lines for the fictional in-game CR7 mentor/rival (spoken with a standard synthetic voice).
import type { Bi } from '../i18n/T';
import type { GameEvent } from '../chess/ChessGame';

export const CR7_LINES = {
  hello: { es: '¡Hola, Raz! ¿Estás preparado para el desafío?', hy: 'Բարև, Ռազ։ Պատրա՞ստ ես մարտահրավերին։' },
  best: { es: 'Hoy vamos a descubrir quién es el mejor estratega.', hy: 'Այսօր կպարզենք, թե ով է լավագույն ռազմավարը։' },
  strategy: { es: 'El fútbol y el ajedrez tienen algo en común: la estrategia.', hy: 'Ֆուտբոլն ու շախմատն ունեն ընդհանուր բան՝ ռազմավարությունը։' },
  dontGiveUp: { es: 'No te rindas, campeón.', hy: 'Մի՛ հանձնվիր, չեմպիոն։' },
  decision: { es: 'Una buena decisión puede cambiar toda la partida.', hy: 'Մեկ լավ որոշումը կարող է փոխել ամբողջ պարտիան։' },
  vamos: { es: '¡Vamos, número siete!', hy: 'Առաջ, համար յոթ։' },
  congrats: { es: '¡Enhorabuena, Raz! Has jugado como un verdadero campeón.', hy: 'Շնորհավորում եմ, Ռազ։ Դու խաղացիր իսկական չեմպիոնի պես։' },
  niceCapture: { es: '¡Buena captura! Así se juega.', hy: 'Լավ վերցրիր։ Ահա այսպես են խաղում։' },
  myCapture: { es: 'Cuidado con tus piezas, Raz.', hy: 'Զգույշ եղիր քո խաղաքարերի հետ, Ռազ։' },
  youCheck: { es: '¡Uf! Me das jaque. Muy bien.', hy: 'Ուֆ։ Ինձ շախ ես տալիս։ Շատ լավ։' },
  myCheck: { es: '¡Jaque! Protege a tu rey.', hy: 'Շախ։ Պաշտպանիր արքայիդ։' },
  iWin: { es: 'He ganado esta vez, pero aprendes muy rápido. ¡Otra partida!', hy: 'Այս անգամ ես հաղթեցի, բայց դու շատ արագ ես սովորում։ Եվս մեկ պարտիա։' },
  draw: { es: 'Tablas. Eres un rival muy fuerte.', hy: 'Ոչ-ոքի։ Դու շատ ուժեղ մրցակից ես։' },
};

const rnd = <X,>(a: X[]) => a[Math.floor(Math.random() * a.length)];

export function cr7Reply(e: GameEvent): Bi | null {
  switch (e) {
    case 'start':
      return rnd([CR7_LINES.hello, CR7_LINES.best, CR7_LINES.strategy]);
    case 'player-capture':
      return rnd([CR7_LINES.niceCapture, CR7_LINES.vamos, CR7_LINES.decision]);
    case 'ai-capture':
      return rnd([CR7_LINES.myCapture, CR7_LINES.dontGiveUp]);
    case 'player-check':
      return CR7_LINES.youCheck;
    case 'ai-check':
      return CR7_LINES.myCheck;
    case 'win':
      return CR7_LINES.congrats;
    case 'lose':
      return CR7_LINES.iWin;
    case 'draw':
      return CR7_LINES.draw;
    default:
      return null;
  }
}
