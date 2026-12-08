// Academia de ajedrez: 15 lessons from zero. All texts Spanish + Armenian (prepared offline).
import type { Bi } from '../i18n/T';

export type DemoStep = { move?: string; hint?: string[]; arrow?: [string, string]; say: Bi };
export type Practice = { prompt: Bi; fen: string; accept?: string[]; goal?: 'mate'; success: Bi; wrong: Bi; hint?: string[] };
export type Quiz = { q: Bi; options: Bi[]; correct: number; explain: Bi };
export type Lesson = { id: number; icon: string; title: Bi; theory: Bi[]; demo: { fen: string; steps: DemoStep[] }; practice: Practice[]; quiz: Quiz[] };

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const b = (es: string, hy: string): Bi => ({ es, hy });
const GOOD = b('¡Excelente jugada, Raz!', 'Հիանալի քայլ, Ռազ։');

export const LESSONS: Lesson[] = [
  {
    id: 1,
    icon: '♟',
    title: b('Lección 1. El tablero de ajedrez', 'Դաս 1. Շախմատի տախտակը'),
    theory: [
      b('El tablero de ajedrez tiene 64 casillas: 32 claras y 32 oscuras.', 'Շախմատի տախտակն ունի 64 վանդակ՝ 32 բաց և 32 մուգ։'),
      b('Las filas horizontales se llaman filas y van del 1 al 8.', 'Հորիզոնական շարքերը կոչվում են հորիզոնականներ և համարակալված են 1-ից 8։'),
      b('Las filas verticales se llaman columnas y van de la a a la h.', 'Ուղղահայաց շարքերը կոչվում են ուղղահայացներ և նշվում են a-ից h տառերով։'),
      b('Las líneas inclinadas de casillas del mismo color se llaman diagonales.', 'Նույն գույնի վանդակների թեք գծերը կոչվում են անկյունագծեր։'),
      b('Cada casilla tiene un nombre: primero la letra y después el número, por ejemplo e4.', 'Յուրաքանչյուր վանդակ ունի անուն՝ նախ տառը, հետո թիվը, օրինակ՝ e4։'),
      b('La casilla de la esquina derecha, cerca de ti, siempre es clara.', 'Քեզ մոտ աջ անկյունի վանդակը միշտ բաց գույնի է։'),
      b('Las torres van en las esquinas, después los caballos, luego los alfiles. La dama va en su color y el rey a su lado.', 'Նավակները դրվում են անկյուններում, հետո ձիերը, ապա փղերը։ Թագուհին կանգնում է իր գույնի վանդակում, իսկ արքան՝ նրա կողքին։'),
    ],
    demo: {
      fen: START,
      steps: [
        { hint: ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1'], say: b('Esta es la fila 1.', 'Սա առաջին հորիզոնականն է։') },
        { hint: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7', 'e8'], say: b('Esta es la columna e.', 'Սա e ուղղահայացն է։') },
        { hint: ['a1', 'b2', 'c3', 'd4', 'e5', 'f6', 'g7', 'h8'], say: b('Esta es la gran diagonal de a1 a h8.', 'Սա a1-ից h8 մեծ անկյունագիծն է։') },
        { hint: ['d1'], say: b('La dama blanca empieza en d1, en una casilla clara.', 'Սպիտակ թագուհին սկսում է d1-ից՝ բաց վանդակից։') },
        { hint: ['e1', 'e8'], say: b('Los reyes empiezan en e1 y e8.', 'Արքաները սկսում են e1 և e8 վանդակներից։') },
        { hint: ['e4'], say: b('Esta casilla se llama e4.', 'Այս վանդակը կոչվում է e4։') },
      ],
    },
    practice: [
      { prompt: b('Raz, mueve el peón de e2 a la casilla e4.', 'Ռազ, տեղափոխիր զինվորը e2-ից e4 վանդակ։'), fen: START, accept: ['e2e4'], success: GOOD, wrong: b('Busca la columna e y la fila 4.', 'Գտիր e ուղղահայացը և 4-րդ հորիզոնականը։'), hint: ['e4'] },
      { prompt: b('Mueve el caballo de g1 a la casilla f3.', 'Տեղափոխիր ձին g1-ից f3 վանդակ։'), fen: START, accept: ['g1f3'], success: GOOD, wrong: b('La casilla f3 está en la columna f y la fila 3.', 'f3 վանդակը գտնվում է f ուղղահայացում և 3-րդ հորիզոնականում։'), hint: ['f3'] },
    ],
    quiz: [
      { q: b('¿Cuántas casillas tiene el tablero?', 'Քանի՞ վանդակ ունի տախտակը։'), options: [b('32', '32'), b('64', '64'), b('48', '48'), b('100', '100')], correct: 1, explain: b('El tablero tiene 8 por 8 casillas: 64.', 'Տախտակն ունի 8 անգամ 8 վանդակ՝ 64։') },
      { q: b('¿Cómo se llaman las líneas verticales?', 'Ինչպե՞ս են կոչվում ուղղահայաց գծերը։'), options: [b('Filas', 'Հորիզոնականներ'), b('Diagonales', 'Անկյունագծեր'), b('Columnas', 'Ուղղահայացներ'), b('Esquinas', 'Անկյուններ')], correct: 2, explain: b('Las columnas van de la a a la h.', 'Ուղղահայացները a-ից h են։') },
      { q: b('¿De qué color es la casilla h1?', 'Ի՞նչ գույնի է h1 վանդակը։'), options: [b('Clara', 'Բաց'), b('Oscura', 'Մուգ'), b('Roja', 'Կարմիր'), b('Depende de la partida', 'Կախված է պարտիայից')], correct: 0, explain: b('La esquina derecha cerca de ti siempre es clara.', 'Քեզ մոտ աջ անկյունը միշտ բաց է։') },
    ],
  },
  {
    id: 2,
    icon: '♙',
    title: b('Lección 2. El peón', 'Դաս 2. Զինվորը'),
    theory: [
      b('El peón avanza siempre hacia adelante, una casilla.', 'Զինվորը միշտ առաջ է շարժվում՝ մեկ վանդակով։'),
      b('En su primer movimiento, el peón puede avanzar una o dos casillas.', 'Իր առաջին քայլում զինվորը կարող է առաջ գնալ մեկ կամ երկու վանդակով։'),
      b('El peón captura en diagonal, una casilla hacia adelante.', 'Զինվորը վերցնում է անկյունագծով՝ մեկ վանդակ առաջ։'),
      b('El peón nunca retrocede.', 'Զինվորը երբեք հետ չի գնում։'),
      b('Captura al paso: si un peón rival avanza dos casillas y se pone a tu lado, puedes capturarlo como si hubiera avanzado una sola. Solo en el movimiento siguiente.', 'Անցողիկ վերցնում․ եթե մրցակցի զինվորը երկու վանդակ առաջ է գնում և կանգնում քո զինվորի կողքին, կարող ես վերցնել այն այնպես, կարծես այն մեկ վանդակ էր անցել։ Միայն անմիջապես հաջորդ քայլում։'),
      b('Coronación: cuando el peón llega a la última fila, se convierte en dama, torre, alfil o caballo.', 'Վերափոխում․ երբ զինվորը հասնում է վերջին հորիզոնականին, դառնում է թագուհի, նավակ, փիղ կամ ձի։'),
    ],
    demo: {
      fen: '4k3/8/8/3p4/8/8/4P3/4K3 w - - 0 1',
      steps: [
        { hint: ['e3', 'e4'], say: b('Desde e2, el peón puede ir a e3 o a e4.', 'e2-ից զինվորը կարող է գնալ e3 կամ e4։') },
        { move: 'e2e4', say: b('El peón avanza dos casillas.', 'Զինվորը առաջ է գնում երկու վանդակով։') },
        { hint: ['d5'], arrow: ['e4', 'd5'], say: b('El peón ataca en diagonal: puede capturar en d5.', 'Զինվորը հարձակվում է անկյունագծով․ կարող է վերցնել d5-ում։') },
        { move: 'e4d5', say: b('¡Captura! El peón ahora está en d5.', 'Վերցրեց։ Զինվորն այժմ d5-ում է։') },
        { move: 'd5d6', say: b('Sigue avanzando hacia la última fila…', 'Շարունակում է առաջ գնալ դեպի վերջին հորիզոնական…') },
        { move: 'd6d7', say: b('Una casilla más y se coronará.', 'Եվս մեկ վանդակ, և այն կվերափոխվի։') },
      ],
    },
    practice: [
      { prompt: b('Avanza el peón dos casillas.', 'Զինվորը առաջ տար երկու վանդակով։'), fen: '4k3/8/8/8/8/8/4P3/4K3 w - - 0 1', accept: ['e2e4'], success: GOOD, wrong: b('En su primer movimiento el peón puede avanzar dos casillas: de e2 a e4.', 'Առաջին քայլում զինվորը կարող է երկու վանդակ գնալ՝ e2-ից e4։'), hint: ['e4'] },
      { prompt: b('Captura la pieza del adversario con el peón.', 'Զինվորով վերցրու մրցակցի խաղաքարը։'), fen: '4k3/8/8/3p4/4P3/8/8/4K3 w - - 0 1', accept: ['e4d5'], success: GOOD, wrong: b('El peón captura en diagonal, no hacia adelante.', 'Զինվորը վերցնում է անկյունագծով, ոչ թե ուղիղ առաջ։'), hint: ['d5'] },
      { prompt: b('El peón negro acaba de avanzar de d7 a d5. ¡Captúralo al paso!', 'Սև զինվորը հենց նոր d7-ից գնաց d5։ Վերցրու այն անցողիկ։'), fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', accept: ['e5d6'], success: GOOD, wrong: b('Mueve tu peón de e5 a d6: así capturas al paso.', 'Քո զինվորը e5-ից տար d6․ այդպես կվերցնես անցողիկ։'), hint: ['d6'] },
      { prompt: b('Lleva el peón a la última fila y corónalo.', 'Զինվորը հասցրու վերջին հորիզոնական և վերափոխիր։'), fen: '4k3/P7/8/8/8/8/8/4K3 w - - 0 1', accept: ['a7a8'], success: b('¡Coronación! Tu peón es ahora una pieza nueva.', 'Վերափոխում։ Քո զինվորն այժմ նոր խաղաքար է։'), wrong: b('Avanza el peón de a7 a a8.', 'Զինվորը a7-ից տար a8։'), hint: ['a8'] },
    ],
    quiz: [
      { q: b('¿Cómo captura el peón?', 'Ինչպե՞ս է վերցնում զինվորը։'), options: [b('Hacia adelante', 'Ուղիղ առաջ'), b('En diagonal', 'Անկյունագծով'), b('Hacia atrás', 'Ետ'), b('Hacia los lados', 'Կողքերով')], correct: 1, explain: b('El peón captura en diagonal, una casilla hacia adelante.', 'Զինվորը վերցնում է անկյունագծով՝ մեկ վանդակ առաջ։') },
      { q: b('¿En qué puede convertirse un peón al coronar?', 'Ինչի՞ կարող է վերափոխվել զինվորը։'), options: [b('Solo en dama', 'Միայն թագուհու'), b('En rey', 'Արքայի'), b('En dama, torre, alfil o caballo', 'Թագուհու, նավակի, փղի կամ ձիու'), b('En nada', 'Ոչնչի')], correct: 2, explain: b('Nunca se puede coronar un rey.', 'Արքա երբեք չի կարելի ստանալ։') },
      { q: b('¿Cuándo se puede capturar al paso?', 'Ե՞րբ կարելի է վերցնել անցողիկ։'), options: [b('Siempre', 'Միշտ'), b('Justo después de que el peón rival avance dos casillas', 'Անմիջապես այն բանից հետո, երբ մրցակցի զինվորը երկու վանդակ է անցել'), b('Solo con el rey', 'Միայն արքայով'), b('Al final de la partida', 'Պարտիայի վերջում')], correct: 1, explain: b('Hay que hacerlo en el movimiento siguiente; después ya no se puede.', 'Պետք է անել անմիջապես հաջորդ քայլում, հետո արդեն չի կարելի։') },
    ],
  },
  {
    id: 3,
    icon: '♖',
    title: b('Lección 3. La torre', 'Դաս 3. Նավակը'),
    theory: [
      b('La torre se mueve en línea recta: por filas y por columnas.', 'Նավակը շարժվում է ուղիղ գծով՝ հորիզոնականներով և ուղղահայացներով։'),
      b('Puede moverse tantas casillas como quiera, si el camino está libre.', 'Կարող է գնալ որքան ուզում է վանդակ, եթե ճանապարհն ազատ է։'),
      b('La torre captura la primera pieza rival que encuentra en su camino.', 'Նավակը վերցնում է իր ճանապարհին հանդիպած մրցակցի առաջին խաղաքարը։'),
      b('No puede saltar piezas: una pieza en el camino es un obstáculo.', 'Չի կարող թռչել խաղաքարերի վրայով․ ճանապարհին կանգնած խաղաքարը խոչընդոտ է։'),
      b('La torre vale unos cinco peones.', 'Նավակն արժե մոտավորապես հինգ զինվոր։'),
    ],
    demo: {
      fen: '4k3/8/8/8/3R4/8/8/4K3 w - - 0 1',
      steps: [
        { hint: ['d1', 'd2', 'd3', 'd5', 'd6', 'd7', 'd8', 'a4', 'b4', 'c4', 'e4', 'f4', 'g4', 'h4'], say: b('Desde d4, la torre controla toda la columna d y toda la fila 4.', 'd4-ից նավակը վերահսկում է ամբողջ d ուղղահայացը և ամբողջ 4-րդ հորիզոնականը։') },
        { move: 'd4h4', say: b('La torre se mueve a h4.', 'Նավակը գնում է h4։') },
        { move: 'h4h7', say: b('Ahora sube a h7.', 'Այժմ բարձրանում է h7։') },
        { move: 'h7a7', say: b('Y cruza todo el tablero hasta a7.', 'Եվ անցնում է ամբողջ տախտակով մինչև a7։') },
      ],
    },
    practice: [
      { prompt: b('Raz, mueve la torre a la casilla a8.', 'Ռազ, նավակը տար a8 վանդակ։'), fen: '4k3/8/8/8/8/8/8/R3K3 w Q - 0 1', accept: ['a1a8'], success: GOOD, wrong: b('La torre sube por la columna a hasta a8.', 'Նավակը բարձրանում է a ուղղահայացով մինչև a8։'), hint: ['a8'] },
      { prompt: b('Captura el caballo negro con la torre.', 'Նավակով վերցրու սև ձին։'), fen: '4k3/8/8/8/R5n1/8/8/4K3 w - - 0 1', accept: ['a4g4'], success: GOOD, wrong: b('El caballo está en g4, en la misma fila que tu torre.', 'Ձին g4-ում է՝ քո նավակի հետ նույն հորիզոնականում։'), hint: ['g4'] },
      { prompt: b('Un peón bloquea la columna. Mueve la torre por la fila 1.', 'Զինվորը փակում է ուղղահայացը։ Նավակը տար 1-ին հորիզոնականով։'), fen: '4k3/8/8/8/8/8/P7/R3K3 w - - 0 1', accept: ['a1b1', 'a1c1', 'a1d1'], success: GOOD, wrong: b('La torre no puede saltar el peón de a2. Muévela hacia la derecha.', 'Նավակը չի կարող թռչել a2-ի զինվորի վրայով։ Տար այն դեպի աջ։'), hint: ['b1', 'c1', 'd1'] },
    ],
    quiz: [
      { q: b('¿Cómo se mueve la torre?', 'Ինչպե՞ս է շարժվում նավակը։'), options: [b('En diagonal', 'Անկյունագծով'), b('En forma de L', 'L տառի ձևով'), b('En línea recta, por filas y columnas', 'Ուղիղ գծով՝ հորիզոնականներով և ուղղահայացներով'), b('Solo una casilla', 'Միայն մեկ վանդակ')], correct: 2, explain: b('La torre va en línea recta.', 'Նավակը գնում է ուղիղ գծով։') },
      { q: b('¿Puede la torre saltar sobre otras piezas?', 'Կարո՞ղ է նավակը թռչել այլ խաղաքարերի վրայով։'), options: [b('Sí, siempre', 'Այո, միշտ'), b('No, nunca', 'Ոչ, երբեք'), b('Solo las suyas', 'Միայն իրենց'), b('Solo al principio', 'Միայն սկզբում')], correct: 1, explain: b('Solo el caballo puede saltar.', 'Միայն ձին կարող է թռչել։') },
      { q: b('¿Cuánto vale más o menos una torre?', 'Մոտավորապես որքա՞ն արժե նավակը։'), options: [b('Un peón', 'Մեկ զինվոր'), b('Tres peones', 'Երեք զինվոր'), b('Cinco peones', 'Հինգ զինվոր'), b('Nueve peones', 'Ինը զինվոր')], correct: 2, explain: b('La torre vale unos cinco peones.', 'Նավակն արժե մոտ հինգ զինվոր։') },
    ],
  },
  {
    id: 4,
    icon: '♘',
    title: b('Lección 4. El caballo', 'Դաս 4. Ձին'),
    theory: [
      b('El caballo se mueve en forma de L: dos casillas en una dirección y una casilla al lado.', 'Ձին շարժվում է L տառի ձևով՝ երկու վանդակ մի ուղղությամբ և մեկ վանդակ կողքի։'),
      b('Es la única pieza que puede saltar sobre las demás.', 'Այն միակ խաղաքարն է, որը կարող է թռչել մյուսների վրայով։'),
      b('El caballo siempre cambia de color de casilla en cada salto.', 'Ձին ամեն թռիչքով փոխում է վանդակի գույնը։'),
      b('En el centro del tablero, el caballo controla hasta ocho casillas.', 'Տախտակի կենտրոնում ձին վերահսկում է մինչև ութ վանդակ։'),
    ],
    demo: {
      fen: '4k3/8/8/8/3N4/8/8/4K3 w - - 0 1',
      steps: [
        { hint: ['b3', 'b5', 'c2', 'c6', 'e2', 'e6', 'f3', 'f5'], say: b('Desde d4, el caballo puede saltar a ocho casillas.', 'd4-ից ձին կարող է թռչել ութ վանդակ։') },
        { move: 'd4f5', arrow: ['d4', 'f5'], say: b('Dos a la derecha y una arriba: f5.', 'Երկու աջ և մեկ վեր՝ f5։') },
        { move: 'f5e7', say: b('Otro salto en L: e7.', 'Եվս մեկ L թռիչք՝ e7։') },
      ],
    },
    practice: [
      { prompt: b('Lleva el caballo a f5.', 'Ձին տար f5։'), fen: '4k3/8/8/8/3N4/8/8/4K3 w - - 0 1', accept: ['d4f5'], success: GOOD, wrong: b('Recuerda la L: dos casillas y una al lado.', 'Հիշիր L-ը՝ երկու վանդակ և մեկ կողքի։'), hint: ['f5'] },
      { prompt: b('¿Qué pieza puede saltar sobre las demás? Salta con el caballo de b1 a c3.', 'Ո՞ր խաղաքարը կարող է թռչել մյուսների վրայով։ Ձիով թռիր b1-ից c3։'), fen: START, accept: ['b1c3'], success: GOOD, wrong: b('El caballo salta por encima de los peones: de b1 a c3.', 'Ձին թռչում է զինվորների վրայով՝ b1-ից c3։'), hint: ['c3'] },
      { prompt: b('Captura la torre negra con el caballo.', 'Ձիով վերցրու սև նավակը։'), fen: '4k3/8/8/2r5/8/1N6/8/4K3 w - - 0 1', accept: ['b3c5'], success: GOOD, wrong: b('La torre está en c5; el caballo de b3 llega con un salto en L.', 'Նավակը c5-ում է․ b3-ի ձին այնտեղ կհասնի L թռիչքով։'), hint: ['c5'] },
    ],
    quiz: [
      { q: b('¿Qué pieza puede saltar sobre las demás?', 'Ո՞ր խաղաքարը կարող է թռչել մյուսների վրայով։'), options: [b('La torre', 'Նավակը'), b('El caballo', 'Ձին'), b('El alfil', 'Փիղը'), b('La dama', 'Թագուհին')], correct: 1, explain: b('Solo el caballo salta.', 'Միայն ձին է թռչում։') },
      { q: b('¿Qué forma tiene el movimiento del caballo?', 'Ի՞նչ ձև ունի ձիու քայլը։'), options: [b('Una L', 'L տառ'), b('Una línea recta', 'Ուղիղ գիծ'), b('Un círculo', 'Շրջան'), b('Una diagonal larga', 'Երկար անկյունագիծ')], correct: 0, explain: b('Dos casillas y una al lado: una L.', 'Երկու վանդակ և մեկ կողքի՝ L։') },
      { q: b('Si el caballo está en una casilla clara, ¿dónde estará después de saltar?', 'Եթե ձին բաց վանդակում է, որտե՞ղ կլինի թռիչքից հետո։'), options: [b('En una casilla clara', 'Բաց վանդակում'), b('En una casilla oscura', 'Մուգ վանդակում'), b('En la misma casilla', 'Նույն վանդակում'), b('Fuera del tablero', 'Տախտակից դուրս')], correct: 1, explain: b('El caballo siempre cambia de color.', 'Ձին միշտ փոխում է գույնը։') },
    ],
  },
  {
    id: 5,
    icon: '♗',
    title: b('Lección 5. El alfil', 'Դաս 5. Փիղը'),
    theory: [
      b('El alfil se mueve en diagonal, tantas casillas como quiera.', 'Փիղը շարժվում է անկյունագծով՝ որքան ուզում է վանդակ։'),
      b('Un alfil siempre se queda en casillas del mismo color.', 'Փիղը միշտ մնում է նույն գույնի վանդակներում։'),
      b('Cada jugador tiene un alfil de casillas claras y otro de casillas oscuras.', 'Յուրաքանչյուր խաղացող ունի մեկ բաց վանդակների փիղ և մեկ մուգ վանդակների փիղ։'),
      b('El alfil no puede saltar piezas. Vale unos tres peones.', 'Փիղը չի կարող թռչել խաղաքարերի վրայով։ Այն արժե մոտ երեք զինվոր։'),
    ],
    demo: {
      fen: '4k3/8/8/8/8/8/8/2B1K3 w - - 0 1',
      steps: [
        { hint: ['b2', 'a3', 'd2', 'e3', 'f4', 'g5', 'h6'], say: b('Desde c1, el alfil va por las diagonales.', 'c1-ից փիղը գնում է անկյունագծերով։') },
        { move: 'c1g5', say: b('El alfil va a g5.', 'Փիղը գնում է g5։') },
        { move: 'g5d8', say: b('Ahora a d8. Siempre en casillas oscuras.', 'Այժմ d8։ Միշտ մուգ վանդակներում։') },
      ],
    },
    practice: [
      { prompt: b('Mueve el alfil a h6.', 'Փիղը տար h6։'), fen: '4k3/8/8/8/8/8/8/2B1K3 w - - 0 1', accept: ['c1h6'], success: GOOD, wrong: b('Sigue la diagonal c1, d2, e3, f4, g5, h6.', 'Հետևիր c1, d2, e3, f4, g5, h6 անկյունագծին։'), hint: ['h6'] },
      { prompt: b('Captura la dama negra con el alfil.', 'Փղով վերցրու սև թագուհուն։'), fen: '4k3/8/8/6q1/8/8/8/2B1K3 w - - 0 1', accept: ['c1g5'], success: b('¡Has capturado la dama! Es la pieza más valiosa.', 'Դու վերցրիր թագուհուն։ Դա ամենաթանկ խաղաքարն է։'), wrong: b('La dama está en g5, en la diagonal de tu alfil.', 'Թագուհին g5-ում է՝ քո փղի անկյունագծի վրա։'), hint: ['g5'] },
    ],
    quiz: [
      { q: b('¿Cómo se mueve el alfil?', 'Ինչպե՞ս է շարժվում փիղը։'), options: [b('En diagonal', 'Անկյունագծով'), b('En línea recta', 'Ուղիղ գծով'), b('En L', 'L-ով'), b('Una casilla', 'Մեկ վանդակ')], correct: 0, explain: b('El alfil siempre va en diagonal.', 'Փիղը միշտ գնում է անկյունագծով։') },
      { q: b('Un alfil de casillas oscuras…', 'Մուգ վանդակների փիղը…'), options: [b('puede ir a casillas claras', 'կարող է գնալ բաց վանդակներ'), b('siempre está en casillas oscuras', 'միշտ մուգ վանդակներում է'), b('salta como el caballo', 'թռչում է ձիու պես'), b('no se puede mover', 'չի կարող շարժվել')], correct: 1, explain: b('El alfil nunca cambia de color.', 'Փիղը երբեք չի փոխում գույնը։') },
      { q: b('¿Cuántos alfiles tiene cada jugador al empezar?', 'Քանի՞ փիղ ունի յուրաքանչյուր խաղացող սկզբում։'), options: [b('Uno', 'Մեկ'), b('Dos', 'Երկու'), b('Tres', 'Երեք'), b('Cuatro', 'Չորս')], correct: 1, explain: b('Uno de casillas claras y otro de casillas oscuras.', 'Մեկը բաց վանդակների, մյուսը՝ մուգ։') },
    ],
  },
  {
    id: 6,
    icon: '♕',
    title: b('Lección 6. La dama', 'Դաս 6. Թագուհին'),
    theory: [
      b('La dama es la pieza más poderosa del ajedrez.', 'Թագուհին շախմատի ամենաուժեղ խաղաքարն է։'),
      b('Se mueve como la torre y como el alfil: en línea recta y en diagonal.', 'Այն շարժվում է նավակի և փղի պես՝ ուղիղ գծով և անկյունագծով։'),
      b('Puede atacar muchas piezas a la vez, pero también hay que protegerla.', 'Կարող է միաժամանակ հարձակվել շատ խաղաքարերի վրա, բայց նրան էլ պետք է պաշտպանել։'),
      b('La dama vale unos nueve peones. ¡No la pierdas!', 'Թագուհին արժե մոտ ինը զինվոր։ Մի՛ կորցրու նրան։'),
    ],
    demo: {
      fen: '4k3/8/8/8/3Q4/8/8/4K3 w - - 0 1',
      steps: [
        { hint: ['d1', 'd2', 'd3', 'd5', 'd6', 'd7', 'd8', 'a4', 'b4', 'c4', 'e4', 'f4', 'g4', 'h4', 'a1', 'b2', 'c3', 'e5', 'f6', 'g7', 'h8', 'a7', 'b6', 'c5', 'e3', 'f2', 'g1'], say: b('Desde el centro, la dama controla 27 casillas.', 'Կենտրոնից թագուհին վերահսկում է 27 վանդակ։') },
        { move: 'd4h8', say: b('Puede ir en diagonal hasta h8…', 'Կարող է անկյունագծով գնալ մինչև h8…') },
        { move: 'h8h1', say: b('…y en línea recta hasta h1.', '…և ուղիղ գծով՝ մինչև h1։') },
      ],
    },
    practice: [
      { prompt: b('Mueve la dama a h5 y da jaque.', 'Թագուհուն տար h5 և շախ տուր։'), fen: '4k3/8/8/8/8/8/8/3QK3 w - - 0 1', accept: ['d1h5'], success: GOOD, wrong: b('Busca la diagonal d1, e2, f3, g4, h5.', 'Գտիր d1, e2, f3, g4, h5 անկյունագիծը։'), hint: ['h5'] },
      { prompt: b('Captura la torre negra con la dama.', 'Թագուհով վերցրու սև նավակը։'), fen: '4k3/8/8/8/r7/8/8/3QK3 w - - 0 1', accept: ['d1a4'], success: GOOD, wrong: b('La torre está en a4, en la diagonal de tu dama.', 'Նավակը a4-ում է՝ քո թագուհու անկյունագծի վրա։'), hint: ['a4'] },
      { prompt: b('¡Un peón ataca a tu dama! Captúralo con la dama.', 'Զինվորը հարձակվում է քո թագուհու վրա։ Վերցրու այն թագուհով։'), fen: '4k3/8/8/4p3/3Q4/8/8/4K3 w - - 0 1', accept: ['d4e5'], success: b('¡Bien! Has salvado a la dama y ganado un peón.', 'Լավ է։ Փրկեցիր թագուհուն և շահեցիր զինվոր։'), wrong: b('El peón de e5 ataca d4. La dama puede capturarlo.', 'e5-ի զինվորը հարձակվում է d4-ի վրա։ Թագուհին կարող է վերցնել այն։'), hint: ['e5'] },
    ],
    quiz: [
      { q: b('¿Cuál es la pieza más poderosa?', 'Ո՞րն է ամենաուժեղ խաղաքարը։'), options: [b('El rey', 'Արքան'), b('La torre', 'Նավակը'), b('La dama', 'Թագուհին'), b('El caballo', 'Ձին')], correct: 2, explain: b('La dama combina la torre y el alfil.', 'Թագուհին միավորում է նավակն ու փիղը։') },
      { q: b('La dama se mueve como…', 'Թագուհին շարժվում է ինչպես…'), options: [b('el caballo', 'ձին'), b('la torre y el alfil juntos', 'նավակն ու փիղը միասին'), b('el peón', 'զինվորը'), b('el rey', 'արքան')], correct: 1, explain: b('En línea recta y en diagonal.', 'Ուղիղ գծով և անկյունագծով։') },
      { q: b('¿Cuánto vale la dama?', 'Որքա՞ն արժե թագուհին։'), options: [b('Tres peones', 'Երեք զինվոր'), b('Cinco peones', 'Հինգ զինվոր'), b('Nueve peones', 'Ինը զինվոր'), b('Un peón', 'Մեկ զինվոր')], correct: 2, explain: b('Unos nueve peones.', 'Մոտ ինը զինվոր։') },
    ],
  },
  {
    id: 7,
    icon: '♔',
    title: b('Lección 7. El rey', 'Դաս 7. Արքան'),
    theory: [
      b('El rey es la pieza más importante: si lo pierdes, pierdes la partida.', 'Արքան ամենակարևոր խաղաքարն է․ եթե կորցնես նրան, կպարտվես։'),
      b('El rey se mueve una casilla en cualquier dirección.', 'Արքան շարժվում է մեկ վանդակով ցանկացած ուղղությամբ։'),
      b('El rey nunca puede ir a una casilla atacada por el rival.', 'Արքան երբեք չի կարող գնալ մրցակցի կողմից հարձակման տակ գտնվող վանդակ։'),
      b('Los dos reyes nunca pueden estar en casillas vecinas.', 'Երկու արքաները երբեք չեն կարող լինել հարևան վանդակներում։'),
      b('Protege a tu rey con peones y piezas.', 'Պաշտպանիր արքայիդ զինվորներով և խաղաքարերով։'),
    ],
    demo: {
      fen: '4k3/8/8/8/3K4/8/8/8 w - - 0 1',
      steps: [
        { hint: ['c3', 'c4', 'c5', 'd3', 'd5', 'e3', 'e4', 'e5'], say: b('El rey puede ir a cualquiera de las ocho casillas vecinas.', 'Արքան կարող է գնալ ութ հարևան վանդակներից ցանկացածը։') },
        { move: 'd4d5', say: b('Una casilla hacia adelante.', 'Մեկ վանդակ առաջ։') },
        { move: 'd5d6', hint: ['d7', 'e7'], say: b('No puede ir a d7 ni a e7: el rey negro las controla.', 'Չի կարող գնալ d7 կամ e7․ սև արքան է դրանք վերահսկում։') },
      ],
    },
    practice: [
      { prompt: b('Mueve el rey una casilla hacia adelante.', 'Արքային տար մեկ վանդակ առաջ։'), fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1', accept: ['e1e2'], success: GOOD, wrong: b('Hacia adelante es de e1 a e2.', 'Առաջ նշանակում է e1-ից e2։'), hint: ['e2'] },
      { prompt: b('La torre negra controla la fila 2. Mueve el rey a un lado.', 'Սև նավակը վերահսկում է 2-րդ հորիզոնականը։ Արքային տար կողքի։'), fen: '4k3/8/8/8/8/8/r7/4K3 w - - 0 1', accept: ['e1d1', 'e1f1'], success: GOOD, wrong: b('Las casillas de la fila 2 están atacadas: ve a d1 o f1.', '2-րդ հորիզոնականի վանդակները հարձակման տակ են․ գնա d1 կամ f1։'), hint: ['d1', 'f1'] },
    ],
    quiz: [
      { q: b('¿Cuántas casillas puede moverse el rey?', 'Քանի՞ վանդակ կարող է անցնել արքան։'), options: [b('Una', 'Մեկ'), b('Dos', 'Երկու'), b('Las que quiera', 'Որքան ուզի'), b('Tres', 'Երեք')], correct: 0, explain: b('Una casilla en cualquier dirección (excepto el enroque).', 'Մեկ վանդակ ցանկացած ուղղությամբ (բացի փոխատեղումից)։') },
      { q: b('¿Puede el rey ir a una casilla atacada?', 'Կարո՞ղ է արքան գնալ հարձակման տակ գտնվող վանդակ։'), options: [b('Sí', 'Այո'), b('No', 'Ոչ'), b('Solo si captura', 'Միայն եթե վերցնում է'), b('Solo al final', 'Միայն վերջում')], correct: 1, explain: b('Sería un movimiento ilegal.', 'Դա անթույլատրելի քայլ կլիներ։') },
      { q: b('¿Pueden estar los dos reyes juntos?', 'Կարո՞ղ են երկու արքաները կողք կողքի լինել։'), options: [b('Sí', 'Այո'), b('No, nunca', 'Ոչ, երբեք'), b('Solo en diagonal', 'Միայն անկյունագծով'), b('Solo en el centro', 'Միայն կենտրոնում')], correct: 1, explain: b('Siempre debe haber al menos una casilla entre ellos.', 'Նրանց միջև միշտ պետք է լինի առնվազն մեկ վանդակ։') },
    ],
  },
  {
    id: 8,
    icon: '⚠️',
    title: b('Lección 8. El jaque', 'Դաս 8. Շախը'),
    theory: [
      b('Jaque significa que el rey está atacado.', 'Շախը նշանակում է, որ արքան հարձակման տակ է։'),
      b('Cuando estás en jaque, tienes que salir del jaque inmediatamente.', 'Երբ շախի տակ ես, պետք է անմիջապես դուրս գաս շախից։'),
      b('Hay tres maneras: mover el rey, tapar el jaque con otra pieza o capturar la pieza que da jaque.', 'Կա երեք եղանակ՝ տեղափոխել արքային, փակել շախը այլ խաղաքարով կամ վերցնել շախ տվող խաղաքարը։'),
      b('Recuerda: mover, tapar o capturar.', 'Հիշիր՝ տեղափոխել, փակել կամ վերցնել։'),
    ],
    demo: {
      fen: '4k3/8/8/8/8/8/3B4/r3K3 w - - 0 1',
      steps: [
        { arrow: ['a1', 'e1'], hint: ['e1'], say: b('La torre negra da jaque al rey blanco.', 'Սև նավակը շախ է տալիս սպիտակ արքային։') },
        { hint: ['e2', 'f2'], say: b('Opción 1: mover el rey a e2 o f2.', 'Տարբերակ 1․ արքային տեղափոխել e2 կամ f2։') },
        { hint: ['c1'], say: b('Opción 2: tapar el jaque con el alfil en c1.', 'Տարբերակ 2․ փակել շախը փղով՝ c1-ում։') },
        { move: 'd2c1', say: b('¡Hecho! El alfil tapa el jaque.', 'Պատրաստ է։ Փիղը փակում է շախը։') },
      ],
    },
    practice: [
      { prompt: b('¡Jaque! Protege a tu rey moviéndolo.', 'Շախ։ Պաշտպանիր արքայիդ՝ տեղափոխելով նրան։'), fen: '4k3/8/8/8/8/8/8/r3K3 w - - 0 1', accept: ['e1d2', 'e1e2', 'e1f2'], success: GOOD, wrong: b('Sal de la fila 1: la torre la controla.', 'Դուրս եկ 1-ին հորիզոնականից․ նավակը վերահսկում է այն։'), hint: ['d2', 'e2', 'f2'] },
      { prompt: b('Tapa el jaque con el alfil.', 'Փակիր շախը փղով։'), fen: '4k3/8/8/8/8/8/3B4/r3K3 w - - 0 1', accept: ['d2c1'], success: GOOD, wrong: b('Pon el alfil entre la torre y el rey: en c1.', 'Փիղը դիր նավակի և արքայի միջև՝ c1-ում։'), hint: ['c1'] },
      { prompt: b('Captura la pieza que da jaque.', 'Վերցրու շախ տվող խաղաքարը։'), fen: '4k3/8/8/8/8/8/Q7/r3K3 w - - 0 1', accept: ['a2a1'], success: GOOD, wrong: b('Tu dama en a2 puede capturar la torre en a1.', 'a2-ի թագուհիդ կարող է վերցնել a1-ի նավակը։'), hint: ['a1'] },
      { prompt: b('Ahora tú: da jaque con la torre.', 'Հիմա դու․ նավակով շախ տուր։'), fen: '4k3/8/8/8/8/8/8/4K2R w K - 0 1', accept: ['h1h8'], success: GOOD, wrong: b('Lleva la torre a la fila 8 para atacar al rey.', 'Նավակը տար 8-րդ հորիզոնական՝ արքայի վրա հարձակվելու համար։'), hint: ['h8'] },
    ],
    quiz: [
      { q: b('¿Qué significa jaque?', 'Ի՞նչ է նշանակում շախ։'), options: [b('Que el rey está atacado', 'Որ արքան հարձակման տակ է'), b('Que la partida terminó', 'Որ պարտիան ավարտվեց'), b('Que es tablas', 'Որ ոչ-ոքի է'), b('Que el peón corona', 'Որ զինվորը վերափոխվում է')], correct: 0, explain: b('El rey está amenazado.', 'Արքան սպառնալիքի տակ է։') },
      { q: b('¿Cuáles son las tres formas de salir del jaque?', 'Որո՞նք են շախից դուրս գալու երեք եղանակները։'), options: [b('Mover, tapar o capturar', 'Տեղափոխել, փակել կամ վերցնել'), b('Saltar, enrocar o coronar', 'Թռչել, փոխատեղել կամ վերափոխել'), b('Esperar, pasar o rendirse', 'Սպասել, բաց թողնել կամ հանձնվել'), b('Solo mover el rey', 'Միայն արքային տեղափոխել')], correct: 0, explain: b('Mover el rey, tapar o capturar al atacante.', 'Տեղափոխել արքային, փակել կամ վերցնել հարձակվողին։') },
      { q: b('¿Puedes ignorar un jaque?', 'Կարո՞ղ ես անտեսել շախը։'), options: [b('Sí', 'Այո'), b('No', 'Ոչ'), b('Solo una vez', 'Միայն մեկ անգամ'), b('Si tienes la dama', 'Եթե ունես թագուհի')], correct: 1, explain: b('Siempre hay que responder al jaque.', 'Շախին միշտ պետք է պատասխանել։') },
    ],
  },
  {
    id: 9,
    icon: '👑',
    title: b('Lección 9. El jaque mate', 'Դաս 9. Մատը'),
    theory: [
      b('Jaque mate es un jaque del que no se puede salir.', 'Մատը այնպիսի շախ է, որից հնարավոր չէ դուրս գալ։'),
      b('Si das jaque mate, ganas la partida.', 'Եթե մատ ես տալիս, հաղթում ես պարտիայում։'),
      b('El mate del pasillo: una torre o dama ataca al rey en la última fila y sus propios peones lo bloquean.', 'Միջանցքային մատ․ նավակը կամ թագուհին հարձակվում է վերջին հորիզոնականում գտնվող արքայի վրա, իսկ նրա սեփական զինվորները փակում են ճանապարհը։'),
      b('Para dar mate, ataca al rey y controla todas sus casillas de escape.', 'Մատ տալու համար հարձակվիր արքայի վրա և վերահսկիր նրա փախուստի բոլոր վանդակները։'),
    ],
    demo: {
      fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1',
      steps: [
        { hint: ['f8', 'g8', 'h8'], say: b('El rey negro está encerrado por sus propios peones.', 'Սև արքան փակված է իր սեփական զինվորներով։') },
        { move: 'a1a8', say: b('¡Torre a a8: jaque mate del pasillo!', 'Նավակը a8․ միջանցքային մատ։') },
      ],
    },
    practice: [
      { prompt: b('Encuentra el mate en un movimiento.', 'Գտիր մատը մեկ քայլով։'), fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1', goal: 'mate', success: b('¡Jaque mate! Has ganado la partida.', 'Մատ։ Դու հաղթեցիր պարտիայում։'), wrong: b('Ataca al rey en la última fila.', 'Հարձակվիր արքայի վրա վերջին հորիզոնականում։') },
      { prompt: b('Intenta dar jaque mate con la dama.', 'Փորձիր թագուհով մատ տալ։'), fen: '7k/8/6K1/8/8/8/8/1Q6 w - - 0 1', goal: 'mate', success: b('¡Jaque mate!', 'Մատ։'), wrong: b('Tu rey controla g7 y h7. Ataca por la fila 8.', 'Քո արքան վերահսկում է g7-ը և h7-ը։ Հարձակվիր 8-րդ հորիզոնականով։') },
      { prompt: b('Da mate con la torre.', 'Նավակով մատ տուր։'), fen: 'k7/8/1K6/8/8/8/8/7R w - - 0 1', goal: 'mate', success: b('¡Jaque mate!', 'Մատ։'), wrong: b('El rey negro está en a8. Usa la fila 8.', 'Սև արքան a8-ում է։ Օգտագործիր 8-րդ հորիզոնականը։') },
    ],
    quiz: [
      { q: b('¿Qué es el jaque mate?', 'Ի՞նչ է մատը։'), options: [b('Un jaque sin salida', 'Շախ, որից ելք չկա'), b('Un empate', 'Ոչ-ոքի'), b('Capturar la dama', 'Թագուհուն վերցնելը'), b('Mover el rey dos veces', 'Արքային երկու անգամ տեղափոխելը')], correct: 0, explain: b('El rey no puede escapar: fin de la partida.', 'Արքան չի կարող փախչել․ պարտիայի ավարտ։') },
      { q: b('¿Qué pasa si das jaque mate?', 'Ի՞նչ է լինում, եթե մատ ես տալիս։'), options: [b('Pierdes', 'Պարտվում ես'), b('Ganas la partida', 'Հաղթում ես պարտիայում'), b('Es tablas', 'Ոչ-ոքի է'), b('Juegas otra vez', 'Նորից ես խաղում')], correct: 1, explain: b('El jaque mate gana la partida.', 'Մատը հաղթում է պարտիան։') },
      { q: b('En el mate del pasillo, ¿qué bloquea al rey?', 'Միջանցքային մատում ի՞նչն է փակում արքային։'), options: [b('Sus propios peones', 'Իր սեփական զինվորները'), b('El borde del tablero solamente', 'Միայն տախտակի եզրը'), b('El caballo rival', 'Մրցակցի ձին'), b('Nada', 'Ոչինչ')], correct: 0, explain: b('Sus peones le quitan las casillas de escape.', 'Նրա զինվորները խլում են փախուստի վանդակները։') },
    ],
  },
  {
    id: 10,
    icon: '🏰',
    title: b('Lección 10. El enroque', 'Դաս 10. Փոխատեղումը'),
    theory: [
      b('El enroque es un movimiento especial del rey y la torre.', 'Փոխատեղումը արքայի և նավակի հատուկ քայլ է։'),
      b('El rey se mueve dos casillas hacia la torre, y la torre salta al otro lado del rey.', 'Արքան երկու վանդակ է շարժվում դեպի նավակը, իսկ նավակը անցնում է արքայի մյուս կողմը։'),
      b('Enroque corto: hacia el lado del rey (O-O). Enroque largo: hacia el lado de la dama (O-O-O).', 'Կարճ փոխատեղում՝ դեպի արքայի կողմը (O-O)։ Երկար փոխատեղում՝ դեպի թագուհու կողմը (O-O-O)։'),
      b('Condiciones: el rey y la torre no se han movido, no hay piezas entre ellos, el rey no está en jaque y no pasa por casillas atacadas.', 'Պայմաններ․ արքան և նավակը չեն շարժվել, նրանց միջև խաղաքարեր չկան, արքան շախի տակ չէ և չի անցնում հարձակման տակ գտնվող վանդակներով։'),
      b('El enroque protege al rey y activa la torre.', 'Փոխատեղումը պաշտպանում է արքային և ակտիվացնում նավակը։'),
    ],
    demo: {
      fen: '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1',
      steps: [
        { hint: ['f1', 'g1'], say: b('Para el enroque corto, f1 y g1 deben estar libres.', 'Կարճ փոխատեղման համար f1-ը և g1-ը պետք է ազատ լինեն։') },
        { move: 'e1g1', say: b('El rey va a g1…', 'Արքան գնում է g1…') },
        { move: 'h1f1', say: b('…y la torre a f1. ¡Enroque corto!', '…և նավակը՝ f1։ Կարճ փոխատեղում։') },
      ],
    },
    practice: [
      { prompt: b('Haz el enroque corto: mueve el rey dos casillas hacia la derecha.', 'Կատարիր կարճ փոխատեղում․ արքային տար երկու վանդակ դեպի աջ։'), fen: '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1', accept: ['e1g1'], success: GOOD, wrong: b('Mueve el rey de e1 a g1; la torre se moverá sola.', 'Արքային e1-ից տար g1․ նավակն ինքը կտեղափոխվի։'), hint: ['g1'] },
      { prompt: b('Ahora haz el enroque largo.', 'Հիմա կատարիր երկար փոխատեղում։'), fen: '4k3/8/8/8/8/8/8/R3K2R w KQ - 0 1', accept: ['e1c1'], success: GOOD, wrong: b('Mueve el rey de e1 a c1.', 'Արքային e1-ից տար c1։'), hint: ['c1'] },
    ],
    quiz: [
      { q: b('¿Qué piezas participan en el enroque?', 'Ո՞ր խաղաքարերն են մասնակցում փոխատեղմանը։'), options: [b('El rey y la torre', 'Արքան և նավակը'), b('El rey y la dama', 'Արքան և թագուհին'), b('La torre y el caballo', 'Նավակը և ձին'), b('Dos peones', 'Երկու զինվոր')], correct: 0, explain: b('Solo el rey y una torre.', 'Միայն արքան և մեկ նավակ։') },
      { q: b('¿Se puede enrocar estando en jaque?', 'Կարելի՞ է փոխատեղում անել շախի տակ։'), options: [b('Sí', 'Այո'), b('No', 'Ոչ'), b('Solo el enroque largo', 'Միայն երկարը'), b('Solo el corto', 'Միայն կարճը')], correct: 1, explain: b('Nunca se enroca para salir del jaque.', 'Շախից դուրս գալու համար երբեք փոխատեղում չեն անում։') },
      { q: b('¿Cómo se escribe el enroque corto?', 'Ինչպե՞ս է գրվում կարճ փոխատեղումը։'), options: [b('O-O', 'O-O'), b('O-O-O', 'O-O-O'), b('R-T', 'R-T'), b('E1', 'E1')], correct: 0, explain: b('O-O es corto, O-O-O es largo.', 'O-O-ն կարճն է, O-O-O-ն՝ երկարը։') },
    ],
  },
  {
    id: 11,
    icon: '🤝',
    title: b('Lección 11. Las tablas', 'Դաս 11. Ոչ-ոքին'),
    theory: [
      b('Tablas significa empate: nadie gana.', 'Ոչ-ոքին նշանակում է հավասար արդյունք․ ոչ ոք չի հաղթում։'),
      b('Rey ahogado: el jugador no está en jaque pero no tiene ningún movimiento legal. Es tablas.', 'Պատ․ խաղացողը շախի տակ չէ, բայց չունի ոչ մի թույլատրելի քայլ։ Դա ոչ-ոքի է։'),
      b('Repetición: si la misma posición se repite tres veces, es tablas.', 'Կրկնություն․ եթե նույն դիրքը կրկնվում է երեք անգամ, ոչ-ոքի է։'),
      b('Material insuficiente: por ejemplo, rey contra rey. Nadie puede dar mate.', 'Անբավարար նյութ․ օրինակ՝ արքա արքայի դեմ։ Ոչ ոք չի կարող մատ տալ։'),
      b('Cuando vas ganando, ¡cuidado con ahogar al rey rival!', 'Երբ հաղթում ես, զգույշ եղիր, որ մրցակցի արքային պատի մեջ չգցես։'),
    ],
    demo: {
      fen: 'k7/2K5/8/8/8/8/8/1Q6 w - - 0 1',
      steps: [
        { hint: ['b6'], say: b('Si la dama va a b6, el rey negro no puede moverse y no está en jaque: ¡ahogado!', 'Եթե թագուհին գնա b6, սև արքան չի կարող շարժվել և շախի տակ չէ․ պատ։') },
        { hint: ['b7'], say: b('Pero si la dama va a b7, protegida por el rey, es jaque mate.', 'Բայց եթե թագուհին գնա b7՝ արքայի պաշտպանությամբ, դա մատ է։') },
        { move: 'b1b7', say: b('¡Mate! Evitamos el ahogado.', 'Մատ։ Մենք խուսափեցինք պատից։') },
      ],
    },
    practice: [
      { prompt: b('Da jaque mate. ¡Cuidado con el ahogado!', 'Մատ տուր։ Զգույշ եղիր պատից։'), fen: 'k7/2K5/8/8/8/8/8/1Q6 w - - 0 1', goal: 'mate', success: b('¡Mate sin ahogado! Muy bien pensado.', 'Մատ՝ առանց պատի։ Շատ լավ մտածված է։'), wrong: b('Busca un jaque que no deje escapar al rey.', 'Փնտրիր այնպիսի շախ, որը արքային փախչելու հնարավորություն չի տա։') },
    ],
    quiz: [
      { q: b('¿Qué es el rey ahogado?', 'Ի՞նչ է պատը։'), options: [b('No hay jaque y no hay movimientos legales', 'Շախ չկա և թույլատրելի քայլեր չկան'), b('Un jaque mate', 'Մատ'), b('Un enroque', 'Փոխատեղում'), b('Una captura', 'Վերցնում')], correct: 0, explain: b('Es una forma de tablas.', 'Դա ոչ-ոքիի ձև է։') },
      { q: b('¿Cuántas repeticiones de la posición dan tablas?', 'Դիրքի քանի՞ կրկնությունն է ոչ-ոքի տալիս։'), options: [b('Dos', 'Երկու'), b('Tres', 'Երեք'), b('Cinco', 'Հինգ'), b('Diez', 'Տասը')], correct: 1, explain: b('Tres veces la misma posición.', 'Նույն դիրքը երեք անգամ։') },
      { q: b('Rey contra rey es…', 'Արքան արքայի դեմ…'), options: [b('Victoria blanca', 'Սպիտակների հաղթանակ'), b('Victoria negra', 'Սևերի հաղթանակ'), b('Tablas', 'Ոչ-ոքի'), b('Jaque', 'Շախ')], correct: 2, explain: b('No hay material suficiente para dar mate.', 'Մատ տալու համար բավարար նյութ չկա։') },
    ],
  },
  {
    id: 12,
    icon: '✍️',
    title: b('Lección 12. La notación algebraica', 'Դաս 12. Հանրահաշվական նոտագրություն'),
    theory: [
      b('La notación sirve para escribir y leer partidas.', 'Նոտագրությունը ծառայում է պարտիաները գրելու և կարդալու համար։'),
      b('En español: R = rey, D = dama, T = torre, A = alfil, C = caballo. El peón no tiene letra.', 'Իսպաներենում․ R = արքա, D = թագուհի, T = նավակ, A = փիղ, C = ձի։ Զինվորը տառ չունի։'),
      b('Se escribe la letra de la pieza y la casilla de llegada: Cf3 significa caballo a f3.', 'Գրվում է խաղաքարի տառը և ժամանման վանդակը․ Cf3 նշանակում է ձին f3։'),
      b('La x indica captura: Axe5. El signo + es jaque y # es jaque mate.', 'x-ը նշանակում է վերցնում՝ Axe5։ + նշանը շախ է, իսկ #-ը՝ մատ։'),
      b('En inglés las letras son K, Q, R, B, N. El juego muestra la notación inglesa en el historial.', 'Անգլերենում տառերն են K, Q, R, B, N։ Խաղը պատմության մեջ ցույց է տալիս անգլիական նոտագրությունը։'),
    ],
    demo: {
      fen: START,
      steps: [
        { move: 'e2e4', say: b('1. e4: el peón va a e4.', '1. e4․ զինվորը գնում է e4։') },
        { move: 'e7e5', say: b('1… e5: el peón negro va a e5.', '1… e5․ սև զինվորը գնում է e5։') },
        { move: 'g1f3', say: b('2. Cf3: caballo a f3.', '2. Cf3․ ձին f3։') },
        { move: 'b8c6', say: b('2… Cc6: caballo negro a c6.', '2… Cc6․ սև ձին c6։') },
      ],
    },
    practice: [
      { prompt: b('Juega Cf3.', 'Խաղա Cf3։'), fen: START, accept: ['g1f3'], success: GOOD, wrong: b('C es caballo. Lleva el caballo a f3.', 'C-ն ձին է։ Ձին տար f3։'), hint: ['f3'] },
      { prompt: b('Juega e4.', 'Խաղա e4։'), fen: START, accept: ['e2e4'], success: GOOD, wrong: b('Sin letra significa peón: el peón va a e4.', 'Առանց տառի՝ նշանակում է զինվոր․ զինվորը գնում է e4։'), hint: ['e4'] },
      { prompt: b('Juega Ab5.', 'Խաղա Ab5։'), fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', accept: ['f1b5'], success: GOOD, wrong: b('A es alfil. Lleva el alfil de f1 a b5.', 'A-ն փիղն է։ Փիղը f1-ից տար b5։'), hint: ['b5'] },
    ],
    quiz: [
      { q: b('¿Qué letra tiene la torre en español?', 'Ո՞ր տառն ունի նավակը իսպաներենում։'), options: [b('R', 'R'), b('T', 'T'), b('A', 'A'), b('C', 'C')], correct: 1, explain: b('T de torre.', 'T՝ torre (նավակ) բառից։') },
      { q: b('¿Qué significa #?', 'Ի՞նչ է նշանակում #։'), options: [b('Jaque', 'Շախ'), b('Captura', 'Վերցնում'), b('Jaque mate', 'Մատ'), b('Enroque', 'Փոխատեղում')], correct: 2, explain: b('# es jaque mate.', '#-ը մատ է։') },
      { q: b('¿Qué significa Dxd7?', 'Ի՞նչ է նշանակում Dxd7։'), options: [b('La dama captura en d7', 'Թագուհին վերցնում է d7-ում'), b('El rey va a d7', 'Արքան գնում է d7'), b('El peón corona', 'Զինվորը վերափոխվում է'), b('La dama va a d1', 'Թագուհին գնում է d1')], correct: 0, explain: b('D = dama, x = captura.', 'D = թագուհի, x = վերցնում։') },
    ],
  },
  {
    id: 13,
    icon: '🚀',
    title: b('Lección 13. Las aperturas', 'Դաս 13. Դեբյուտները'),
    theory: [
      b('La apertura es el principio de la partida.', 'Դեբյուտը պարտիայի սկիզբն է։'),
      b('Tres reglas de oro: controla el centro, desarrolla tus piezas y enroca pronto.', 'Երեք ոսկե կանոն․ վերահսկիր կենտրոնը, զարգացրու խաղաքարերդ և շուտ փոխատեղում արա։'),
      b('Las casillas centrales son e4, d4, e5 y d5.', 'Կենտրոնական վանդակներն են e4, d4, e5 և d5։'),
      b('Partida española: 1.e4 e5 2.Cf3 Cc6 3.Ab5.', 'Իսպանական պարտիա․ 1.e4 e5 2.Cf3 Cc6 3.Ab5։'),
      b('Partida italiana: 1.e4 e5 2.Cf3 Cc6 3.Ac4.', 'Իտալական պարտիա․ 1.e4 e5 2.Cf3 Cc6 3.Ac4։'),
      b('Defensa siciliana: 1.e4 c5. Las negras luchan por el centro desde el lado.', 'Սիցիլիական պաշտպանություն․ 1.e4 c5։ Սևերը պայքարում են կենտրոնի համար կողքից։'),
      b('No saques la dama demasiado pronto.', 'Թագուհուն շատ շուտ մի՛ հանիր։'),
    ],
    demo: {
      fen: START,
      steps: [
        { move: 'e2e4', say: b('1.e4: controlamos el centro.', '1.e4․ վերահսկում ենք կենտրոնը։') },
        { move: 'e7e5', say: b('1…e5: las negras también.', '1…e5․ սևերը նույնպես։') },
        { move: 'g1f3', say: b('2.Cf3: desarrollo y ataque al peón e5.', '2.Cf3․ զարգացում և հարձակում e5 զինվորի վրա։') },
        { move: 'b8c6', say: b('2…Cc6: defiende el peón.', '2…Cc6․ պաշտպանում է զինվորը։') },
        { move: 'f1b5', say: b('3.Ab5: ¡la partida española!', '3.Ab5․ իսպանական պարտիա։') },
      ],
    },
    practice: [
      { prompt: b('Controla el centro con un peón.', 'Վերահսկիր կենտրոնը զինվորով։'), fen: START, accept: ['e2e4', 'd2d4'], success: GOOD, wrong: b('Juega e4 o d4 para controlar el centro.', 'Խաղա e4 կամ d4՝ կենտրոնը վերահսկելու համար։'), hint: ['e4', 'd4'] },
      { prompt: b('Juega la partida italiana: lleva el alfil a c4.', 'Խաղա իտալական պարտիան․ փիղը տար c4։'), fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3', accept: ['f1c4'], success: GOOD, wrong: b('El alfil de f1 va a c4.', 'f1-ի փիղը գնում է c4։'), hint: ['c4'] },
      { prompt: b('Desarrolla un caballo hacia el centro.', 'Ձիերից մեկին զարգացրու դեպի կենտրոն։'), fen: 'rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2', accept: ['g1f3', 'b1c3'], success: GOOD, wrong: b('Juega Cf3 o Cc3.', 'Խաղա Cf3 կամ Cc3։'), hint: ['f3', 'c3'] },
    ],
    quiz: [
      { q: b('¿Cuál es una regla de la apertura?', 'Ո՞րն է դեբյուտի կանոններից մեկը։'), options: [b('Mover solo el rey', 'Շարժել միայն արքային'), b('Controlar el centro', 'Վերահսկել կենտրոնը'), b('Sacar la dama primero', 'Առաջինը հանել թագուհուն'), b('Mover solo peones de los lados', 'Շարժել միայն եզրային զինվորները')], correct: 1, explain: b('Centro, desarrollo y enroque.', 'Կենտրոն, զարգացում և փոխատեղում։') },
      { q: b('¿Qué jugada caracteriza la defensa siciliana?', 'Ո՞ր քայլն է բնորոշ սիցիլիական պաշտպանությանը։'), options: [b('1…e5', '1…e5'), b('1…c5', '1…c5'), b('1…d5', '1…d5'), b('1…Cf6', '1…Cf6')], correct: 1, explain: b('1.e4 c5 es la siciliana.', '1.e4 c5-ը սիցիլիականն է։') },
      { q: b('En la partida española, el alfil blanco va a…', 'Իսպանական պարտիայում սպիտակ փիղը գնում է…'), options: [b('c4', 'c4'), b('b5', 'b5'), b('e2', 'e2'), b('g5', 'g5')], correct: 1, explain: b('3.Ab5 es la española; 3.Ac4 es la italiana.', '3.Ab5-ը իսպանականն է, 3.Ac4-ը՝ իտալականը։') },
    ],
  },
  {
    id: 14,
    icon: '⚔️',
    title: b('Lección 14. Las tácticas', 'Դաս 14. Մարտավարություն'),
    theory: [
      b('Doble ataque: una pieza ataca dos piezas rivales a la vez.', 'Կրկնակի հարված․ մեկ խաղաքարը միաժամանակ հարձակվում է մրցակցի երկու խաղաքարի վրա։'),
      b('La horquilla es un doble ataque, muchas veces con el caballo.', 'Պատառաքաղը կրկնակի հարված է, հաճախ՝ ձիով։'),
      b('Clavada: una pieza no puede moverse porque dejaría al rey (o una pieza valiosa) atacado.', 'Կապ․ խաղաքարը չի կարող շարժվել, քանի որ արքան (կամ արժեքավոր խաղաքարը) կմնա հարձակման տակ։'),
      b('Ataque descubierto: mueves una pieza y otra pieza detrás de ella ataca.', 'Բացված հարձակում․ շարժում ես մի խաղաքար, և նրա հետևի խաղաքարն է հարձակվում։'),
      b('Protege tus piezas: una pieza sin defensa puede perderse.', 'Պաշտպանիր քո խաղաքարերը․ անպաշտպան խաղաքարը կարող է կորչել։'),
    ],
    demo: {
      fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
      steps: [
        { hint: ['c7'], say: b('El caballo puede saltar a c7.', 'Ձին կարող է թռչել c7։') },
        { move: 'd5c7', arrow: ['c7', 'e8'], say: b('¡Horquilla! Ataca al rey y a la torre a la vez.', 'Պատառաքաղ։ Հարձակվում է միաժամանակ արքայի և նավակի վրա։') },
        { arrow: ['c7', 'a8'], say: b('El rey se mueve y el caballo captura la torre.', 'Արքան կշարժվի, և ձին կվերցնի նավակը։') },
      ],
    },
    practice: [
      { prompt: b('Encuentra la horquilla del caballo.', 'Գտիր ձիու պատառաքաղը։'), fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1', accept: ['d5c7'], success: b('¡Horquilla! Rey y torre atacados.', 'Պատառաքաղ։ Արքան և նավակը հարձակման տակ են։'), wrong: b('Busca una casilla que ataque al rey y a la torre.', 'Փնտրիր վանդակ, որից կարելի է հարձակվել և՛ արքայի, և՛ նավակի վրա։'), hint: ['c7'] },
      { prompt: b('Clava el caballo negro contra su rey con la torre.', 'Նավակով կապիր սև ձին նրա արքային։'), fen: '4k3/8/8/4n3/8/8/8/R5K1 w - - 0 1', accept: ['a1e1'], success: b('¡Clavada! El caballo no puede moverse.', 'Կապ։ Ձին չի կարող շարժվել։'), wrong: b('Pon la torre en la columna e.', 'Նավակը դիր e ուղղահայացում։'), hint: ['e1'] },
      { prompt: b('Ataque descubierto: mueve el caballo, captura la dama y da jaque con la torre.', 'Բացված հարձակում․ շարժիր ձին, վերցրու թագուհուն և նավակով շախ տուր։'), fen: '4k3/8/3q4/8/4N3/8/8/4RK2 w - - 0 1', accept: ['e4d6'], success: b('¡Ataque descubierto! Ganas la dama con jaque.', 'Բացված հարձակում։ Շախով շահում ես թագուհուն։'), wrong: b('El caballo puede capturar en d6 y abrir la columna e.', 'Ձին կարող է վերցնել d6-ում և բացել e ուղղահայացը։'), hint: ['d6'] },
      { prompt: b('El alfil negro ataca tu torre. ¡Protégela moviéndola!', 'Սև փիղը հարձակվում է քո նավակի վրա։ Պաշտպանիր այն՝ տեղափոխելով։'), fen: '4k3/8/8/8/8/2b5/8/R5K1 w - - 0 1', accept: ['a1a2', 'a1a3', 'a1a4', 'a1a5', 'a1a6', 'a1a7', 'a1a8', 'a1b1', 'a1c1', 'a1d1', 'a1f1'], success: GOOD, wrong: b('Saca la torre de la diagonal del alfil.', 'Նավակը հանիր փղի անկյունագծից։') },
    ],
    quiz: [
      { q: b('¿Qué es una horquilla?', 'Ի՞նչ է պատառաքաղը։'), options: [b('Atacar dos piezas a la vez', 'Միաժամանակ երկու խաղաքարի վրա հարձակվելը'), b('Un enroque', 'Փոխատեղում'), b('Un tipo de tablas', 'Ոչ-ոքիի տեսակ'), b('Coronar un peón', 'Զինվորի վերափոխում')], correct: 0, explain: b('Es un doble ataque.', 'Դա կրկնակի հարված է։') },
      { q: b('¿Qué es una clavada?', 'Ի՞նչ է կապը։'), options: [b('Una pieza que no puede moverse sin exponer otra más valiosa', 'Խաղաքար, որը չի կարող շարժվել՝ առանց ավելի արժեքավորը վտանգելու'), b('Una pieza capturada', 'Վերցված խաղաքար'), b('Un peón doblado', 'Կրկնակի զինվոր'), b('Un jaque mate', 'Մատ')], correct: 0, explain: b('La pieza clavada está atrapada.', 'Կապված խաղաքարը թակարդում է։') },
      { q: b('¿Qué pieza hace muchas horquillas?', 'Ո՞ր խաղաքարն է հաճախ պատառաքաղ անում։'), options: [b('El caballo', 'Ձին'), b('El rey', 'Արքան'), b('La torre', 'Նավակը'), b('Ninguna', 'Ոչ մեկը')], correct: 0, explain: b('El caballo ataca en varias direcciones.', 'Ձին հարձակվում է տարբեր ուղղություններով։') },
    ],
  },
  {
    id: 15,
    icon: '🏁',
    title: b('Lección 15. El final de la partida', 'Դաս 15. Պարտիայի վերջնախաղը'),
    theory: [
      b('En el final quedan pocas piezas. ¡El rey se vuelve una pieza de ataque!', 'Վերջնախաղում քիչ խաղաքարեր են մնում։ Արքան դառնում է հարձակվող խաղաքար։'),
      b('Mate con dama y rey: empuja al rey rival hacia el borde con la dama y acerca tu rey.', 'Մատ թագուհով և արքայով․ թագուհով մրցակցի արքային հրիր դեպի եզր և մոտեցրու քո արքային։'),
      b('Mate con torre y rey: la torre corta al rey por filas y tu rey lo ayuda.', 'Մատ նավակով և արքայով․ նավակը կտրում է արքային հորիզոնականներով, իսկ քո արքան օգնում է։'),
      b('Los peones pasados deben avanzar: ¡cada peón puede ser una nueva dama!', 'Անցած զինվորները պետք է առաջ գնան․ յուրաքանչյուր զինվոր կարող է նոր թագուհի դառնալ։'),
    ],
    demo: {
      fen: '6k1/8/6K1/8/8/8/8/R7 w - - 0 1',
      steps: [
        { hint: ['f8', 'g8', 'h8'], say: b('El rey negro está en el borde. Tu rey controla f7, g7 y h7.', 'Սև արքան եզրին է։ Քո արքան վերահսկում է f7, g7 և h7։') },
        { move: 'a1a8', say: b('¡Torre a a8: jaque mate!', 'Նավակը a8․ մատ։') },
      ],
    },
    practice: [
      { prompt: b('Mate con dama y rey en un movimiento.', 'Մատ թագուհով և արքայով՝ մեկ քայլով։'), fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1', goal: 'mate', success: b('¡Jaque mate con la dama!', 'Մատ թագուհով։'), wrong: b('Busca una casilla donde la dama dé jaque y esté protegida o controle todo.', 'Փնտրիր վանդակ, որտեղից թագուհին շախ կտա և պաշտպանված կլինի կամ կվերահսկի ամեն ինչ։') },
      { prompt: b('Mate con torre y rey.', 'Մատ նավակով և արքայով։'), fen: '6k1/8/6K1/8/8/8/8/R7 w - - 0 1', goal: 'mate', success: b('¡Jaque mate con la torre!', 'Մատ նավակով։'), wrong: b('Ataca por la fila 8.', 'Հարձակվիր 8-րդ հորիզոնականով։') },
      { prompt: b('Avanza el peón y corónalo.', 'Զինվորը առաջ տար և վերափոխիր։'), fen: '8/4P3/8/8/8/8/k7/4K3 w - - 0 1', accept: ['e7e8'], success: b('¡Nueva dama! Ahora es fácil ganar.', 'Նոր թագուհի։ Հիմա հեշտ է հաղթել։'), wrong: b('El peón de e7 va a e8.', 'e7-ի զինվորը գնում է e8։'), hint: ['e8'] },
    ],
    quiz: [
      { q: b('En el final, el rey debe…', 'Վերջնախաղում արքան պետք է…'), options: [b('esconderse siempre', 'միշտ թաքնվի'), b('participar activamente', 'ակտիվորեն մասնակցի'), b('quedarse en la esquina', 'մնա անկյունում'), b('no moverse', 'չշարժվի')], correct: 1, explain: b('Con pocas piezas, el rey es fuerte.', 'Քիչ խաղաքարերի դեպքում արքան ուժեղ է։') },
      { q: b('Para dar mate con torre y rey, el rey rival debe estar…', 'Նավակով և արքայով մատ տալու համար մրցակցի արքան պետք է լինի…'), options: [b('en el centro', 'կենտրոնում'), b('en el borde del tablero', 'տախտակի եզրին'), b('junto a su dama', 'իր թագուհու կողքին'), b('en jaque doble', 'կրկնակի շախի տակ')], correct: 1, explain: b('Se empuja al rey al borde.', 'Արքային հրում են դեպի եզր։') },
      { q: b('¿Qué es un peón pasado?', 'Ի՞նչ է անցած զինվորը։'), options: [b('Un peón sin peones rivales delante', 'Զինվոր, որի դիմաց մրցակցի զինվորներ չկան'), b('Un peón capturado', 'Վերցված զինվոր'), b('Un peón que retrocede', 'Ետ գնացող զինվոր'), b('Un peón en a1', 'Զինվոր a1-ում')], correct: 0, explain: b('Nada lo detiene en su camino a coronar.', 'Ոչինչ չի խանգարում նրան՝ հասնել վերափոխման։') },
    ],
  },
];
