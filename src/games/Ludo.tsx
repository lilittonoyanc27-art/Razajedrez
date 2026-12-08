import { GameFrame } from './common';
import { RaceGame, type RaceRules } from './race';
import type { Bi } from '../i18n/T';
import type { ScreenProps } from '../screens/types';

const RULES: RaceRules = {
  id: 'ludo', trackLen: 52, seatSpacing: 13, travel: 51, corridor: 5, exitRoll: 6,
  safeOffsets: [0, 8], barriers: false, captureBonus: 0, goalBonus: 0, sixAsSeven: false, threeSixPenalty: 'pass', forceExit: false,
};

const TEXT: Bi[] = [
  { es: 'Ludo es un juego de carreras para dos a cuatro jugadores. Cada uno tiene cuatro fichas.', hy: 'Լուդոն մրցավազքի խաղ է երկուսից չորս խաղացողի համար։ Յուրաքանչյուրն ունի չորս խաղաքար։' },
  { es: 'Para sacar una ficha de casa necesitas un seis.', hy: 'Տնից խաղաքար հանելու համար պետք է վեց։' },
  { es: 'Con un seis vuelves a tirar. Con tres seises seguidos pierdes el turno.', hy: 'Վեցով նորից ես նետում։ Երեք վեց անընդմեջ՝ կորցնում ես հերթը։' },
  { es: 'Si caes sobre una ficha rival, la capturas y vuelve a su casa. Las casillas de salida y las estrellas son seguras.', hy: 'Եթե կանգնում ես մրցակցի խաղաքարի վրա, վերցնում ես այն, և այն վերադառնում է տուն։ Ելքի վանդակները և աստղերը ապահով են։' },
  { es: 'Aquí no hay barreras: las fichas pueden pasar por encima de otras.', hy: 'Այստեղ պատնեշներ չկան․ խաղաքարերը կարող են անցնել ուրիշների վրայով։' },
  { es: 'Para entrar en la meta necesitas el número exacto.', hy: 'Եզրագիծ մտնելու համար պետք է ճշգրիտ թիվը։' },
];

export default function Ludo({ onBack }: ScreenProps) {
  return (
    <GameFrame title={{ es: 'Ludo', hy: 'Լուդո' }} rules={TEXT} onBack={onBack} minPlayers={2} maxPlayers={4} defaultPlayers={4}>
      {(setup, restart, exit) => <RaceGame rules={RULES} setup={setup} restart={restart} exit={exit} />}
    </GameFrame>
  );
}
