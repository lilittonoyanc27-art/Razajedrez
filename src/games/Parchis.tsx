import { GameFrame } from './common';
import { RaceGame, type RaceRules } from './race';
import type { Bi } from '../i18n/T';
import type { ScreenProps } from '../screens/types';

const RULES: RaceRules = {
  id: 'parchis', trackLen: 68, seatSpacing: 17, travel: 64, corridor: 7, exitRoll: 5,
  safeOffsets: [0, 7, 12], barriers: true, captureBonus: 20, goalBonus: 10, sixAsSeven: true, threeSixPenalty: 'home', forceExit: true,
};

const TEXT: Bi[] = [
  { es: 'Cada jugador tiene cuatro fichas en su casa. El objetivo es llevarlas todas a la meta.', hy: 'Յուրաքանչյուր խաղացող տանն ունի չորս խաղաքար։ Նպատակն է բոլորին հասցնել եզրագիծ։' },
  { es: 'Para sacar una ficha de casa necesitas un cinco. Si sacas un cinco y tienes fichas en casa, es obligatorio salir.', hy: 'Տնից խաղաքար հանելու համար պետք է հինգ։ Եթե գցում ես հինգ և տանը խաղաքարեր ունես, դուրս գալը պարտադիր է։' },
  { es: 'Las fichas dan una vuelta al tablero y después entran por su pasillo de color hasta la meta.', hy: 'Խաղաքարերը պտտվում են տախտակով, հետո իրենց գույնի միջանցքով հասնում եզրագիծ։' },
  { es: 'Si caes en una casilla con una ficha rival (que no sea un seguro), te la comes: vuelve a su casa y tú cuentas veinte.', hy: 'Եթե կանգնում ես մրցակցի խաղաքարի վանդակում (որը ապահով չէ), ուտում ես այն․ այն վերադառնում է տուն, իսկ դու հաշվում ես քսան։' },
  { es: 'Las casillas con estrella son seguros: allí no se puede comer.', hy: 'Աստղով վանդակները ապահով են․ այնտեղ ուտել չի կարելի։' },
  { es: 'Dos fichas del mismo color en una casilla forman una barrera: las fichas rivales no pueden pasar.', hy: 'Նույն գույնի երկու խաղաքարը մեկ վանդակում կազմում են պատնեշ․ մրցակցի խաղաքարերը չեն կարող անցնել։' },
  { es: 'Con un seis vuelves a tirar. Si tienes todas las fichas fuera, el seis vale siete. ¡Tres seises seguidos y tu última ficha vuelve a casa!', hy: 'Վեցով նորից ես նետում։ Եթե բոլոր խաղաքարերը դրսում են, վեցը արժե յոթ։ Երեք վեց անընդմեջ, և քո վերջին խաղաքարը վերադառնում է տուն։' },
  { es: 'Cuando una ficha llega a la meta, cuentas diez con otra ficha.', hy: 'Երբ խաղաքարը հասնում է եզրագիծ, մեկ այլ խաղաքարով հաշվում ես տասը։' },
];

export default function Parchis({ onBack }: ScreenProps) {
  return (
    <GameFrame title={{ es: 'Parchís', hy: 'Պարչիս' }} rules={TEXT} onBack={onBack} minPlayers={2} maxPlayers={4} defaultPlayers={4}>
      {(setup, restart, exit) => <RaceGame rules={RULES} setup={setup} restart={restart} exit={exit} />}
    </GameFrame>
  );
}
