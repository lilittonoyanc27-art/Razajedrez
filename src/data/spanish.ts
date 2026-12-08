// Aula de español: grammar & vocabulary topics (A1–B1). Sentences with a blank; Armenian translation of the full sentence.
import type { Bi } from '../i18n/T';

export type Ex = { s: Bi; a: string; opts: string[] };
export type Topic = { id: string; title: Bi; explain: Bi[]; ex: Ex[] };
const b = (es: string, hy: string): Bi => ({ es, hy });
const e = (es: string, hy: string, a: string, opts: string[]): Ex => ({ s: b(es, hy), a, opts });

export const TOPICS: Topic[] = [
  {
    id: 'presente', title: b('Presente de indicativo', 'Սահմանական եղանակի ներկա'),
    explain: [b('Se usa para acciones habituales y verdades: Yo juego al fútbol.', 'Օգտագործվում է սովորական գործողությունների և ճշմարտությունների համար․ Ես ֆուտբոլ եմ խաղում։'), b('Terminaciones -ar: o, as, a, amos, áis, an. -er: o, es, e, emos, éis, en.', '-ar վերջավորություններ՝ o, as, a, amos, áis, an։ -er՝ o, es, e, emos, éis, en։')],
    ex: [
      e('Yo ___ al ajedrez con mi padre.', 'Ես հորս հետ շախմատ եմ խաղում։', 'juego', ['juegas', 'jugamos', 'juegan']),
      e('Nosotros ___ en Ereván.', 'Մենք ապրում ենք Երևանում։', 'vivimos', ['vivo', 'viven', 'vives']),
      e('¿Tú ___ español?', 'Դու իսպաներեն խոսու՞մ ես։', 'hablas', ['hablo', 'habla', 'hablan']),
      e('Raz ___ mucho agua después del partido.', 'Ռազը խաղից հետո շատ ջուր է խմում։', 'bebe', ['bebo', 'beben', 'bebemos']),
      e('Ellos ___ el autobús a las ocho.', 'Նրանք ավտոբուսը նստում են ժամը ութին։', 'toman', ['toma', 'tomo', 'tomamos']),
    ],
  },
  {
    id: 'perfecto', title: b('Pretérito perfecto', 'Վաղակատար անցյալ (Pretérito perfecto)'),
    explain: [b('Haber + participio: he jugado, has ganado. Para acciones de hoy, esta semana, este año o «alguna vez».', 'Haber + դերբայ՝ he jugado, has ganado։ Այսօրվա, այս շաբաթվա, այս տարվա կամ «երբևէ» գործողությունների համար։'), b('Participios: -ar → -ado, -er/-ir → -ido. Irregulares: hecho, visto, dicho.', 'Դերբայներ՝ -ar → -ado, -er/-ir → -ido։ Անկանոններ՝ hecho, visto, dicho։')],
    ex: [
      e('Hoy ___ ganado dos partidas.', 'Այսօր ես երկու պարտիա եմ հաղթել։', 'he', ['has', 'ha', 'han']),
      e('¿___ visto el partido, Raz?', 'Ռազ, խաղը տեսե՞լ ես։', 'Has', ['He', 'Hemos', 'Han']),
      e('Este año hemos ___ mucho.', 'Այս տարի մենք շատ ենք սովորել։', 'aprendido', ['aprendemos', 'aprendimos', 'aprender']),
      e('Mi madre ha ___ una tarta.', 'Մայրս տորթ է պատրաստել։', 'hecho', ['hacido', 'hace', 'hizo']),
      e('Ellos nunca han ___ en España.', 'Նրանք երբեք Իսպանիայում չեն եղել։', 'estado', ['estando', 'están', 'estuvieron']),
    ],
  },
  {
    id: 'indefinido', title: b('Pretérito indefinido', 'Անորոշ անցյալ (Pretérito indefinido)'),
    explain: [b('Para acciones terminadas en el pasado: ayer, el año pasado, en 2020.', 'Անցյալում ավարտված գործողությունների համար՝ երեկ, անցյալ տարի, 2020-ին։'), b('-ar: é, aste, ó, amos, asteis, aron. -er/-ir: í, iste, ió, imos, isteis, ieron.', '-ar՝ é, aste, ó, amos, asteis, aron։ -er/-ir՝ í, iste, ió, imos, isteis, ieron։')],
    ex: [
      e('Ayer yo ___ un gol.', 'Երեկ ես գոլ խփեցի։', 'marqué', ['marco', 'marcaba', 'marcaré']),
      e('El año pasado nosotros ___ a Madrid.', 'Անցյալ տարի մենք գնացինք Մադրիդ։', 'fuimos', ['vamos', 'íbamos', 'iremos']),
      e('¿Qué ___ tú el domingo?', 'Ի՞նչ արեցիր կիրակի օրը։', 'hiciste', ['haces', 'hacías', 'harás']),
      e('Raz ___ el torneo en 2025.', 'Ռազը հաղթեց մրցաշարը 2025-ին։', 'ganó', ['gana', 'ganaba', 'ganará']),
      e('Ellos ___ la película anoche.', 'Նրանք երեկ երեկոյան դիտեցին ֆիլմը։', 'vieron', ['ven', 'veían', 'verán']),
    ],
  },
  {
    id: 'imperfecto', title: b('Pretérito imperfecto', 'Անկատար անցյալ (Pretérito imperfecto)'),
    explain: [b('Para describir el pasado y acciones habituales: Cuando era pequeño, jugaba en el parque.', 'Անցյալը նկարագրելու և սովորական գործողությունների համար․ Երբ փոքր էի, խաղում էի այգում։'), b('-ar: aba, abas, aba… -er/-ir: ía, ías, ía… Irregulares: era, iba, veía.', '-ar՝ aba, abas, aba… -er/-ir՝ ía, ías, ía… Անկանոններ՝ era, iba, veía։')],
    ex: [
      e('Cuando ___ pequeño, me gustaba dibujar.', 'Երբ փոքր էի, սիրում էի նկարել։', 'era', ['fui', 'soy', 'seré']),
      e('Antes nosotros ___ al colegio en bicicleta.', 'Առաջ մենք դպրոց էինք գնում հեծանիվով։', 'íbamos', ['fuimos', 'vamos', 'iremos']),
      e('Mi abuelo siempre ___ historias.', 'Պապիկս միշտ պատմություններ էր պատմում։', 'contaba', ['contó', 'cuenta', 'contará']),
      e('Hacía sol y los niños ___ en la calle.', 'Արևոտ էր, և երեխաները խաղում էին փողոցում։', 'jugaban', ['jugaron', 'juegan', 'jugarán']),
      e('¿Qué ___ tú de niño?', 'Ի՞նչ էիր անում երեխա ժամանակ։', 'hacías', ['hiciste', 'haces', 'harás']),
    ],
  },
  {
    id: 'futuro', title: b('Futuro simple', 'Պարզ ապառնի'),
    explain: [b('Infinitivo + é, ás, á, emos, éis, án: jugaré, ganarás.', 'Անորոշ դերբայ + é, ás, á, emos, éis, án՝ jugaré, ganarás։'), b('Irregulares: tendré, haré, podré, saldré, vendré.', 'Անկանոններ՝ tendré, haré, podré, saldré, vendré։')],
    ex: [
      e('Mañana ___ contra CR7.', 'Վաղը ես կխաղամ CR7-ի դեմ։', 'jugaré', ['jugué', 'juego', 'jugaba']),
      e('El año que viene ___ doce años.', 'Հաջորդ տարի ես տասներկու տարեկան կլինեմ։', 'tendré', ['teneré', 'tengo', 'tuve']),
      e('Nosotros ___ los deberes después.', 'Մենք տնային աշխատանքը կանենք հետո։', 'haremos', ['haceremos', 'hicimos', 'hacemos']),
      e('¿___ tú al partido?', 'Դու կգա՞ս խաղին։', 'Vendrás', ['Vienes', 'Viniste', 'Venías']),
      e('Raz ___ campeón del mundo.', 'Ռազը կդառնա աշխարհի չեմպիոն։', 'será', ['es', 'fue', 'era']),
    ],
  },
  {
    id: 'imperativo', title: b('Imperativo', 'Հրամայական եղանակ'),
    explain: [b('Para dar órdenes e instrucciones: ¡Mueve el caballo! ¡Piensa antes de mover!', 'Հրամաններ և ցուցումներ տալու համար․ Շարժիր ձին։ Մտածիր նախքան քայլելը։'), b('Tú: habla, come, escribe. Irregulares: ten, haz, ven, pon, sal, di.', 'Դու՝ habla, come, escribe։ Անկանոններ՝ ten, haz, ven, pon, sal, di։')],
    ex: [
      e('¡Raz, ___ el caballo a f3!', 'Ռազ, ձին տար f3։', 'mueve', ['mueves', 'movió', 'moverá']),
      e('¡___ a tu rey!', 'Պաշտպանիր արքայիդ։', 'Protege', ['Proteges', 'Protegió', 'Protegerá']),
      e('¡___ aquí, por favor!', 'Արի այստեղ, խնդրում եմ։', 'Ven', ['Vienes', 'Vino', 'Vendrá']),
      e('¡___ los deberes ahora!', 'Արա տնային աշխատանքը հիմա։', 'Haz', ['Haces', 'Hizo', 'Hará']),
      e('¡___ antes de mover!', 'Մտածիր նախքան քայլելը։', 'Piensa', ['Piensas', 'Pensó', 'Pensará']),
    ],
  },
  {
    id: 'tenerque', title: b('Tener que + infinitivo', 'Tener que + անորոշ դերբայ (պետք է)'),
    explain: [b('Expresa obligación: Tengo que estudiar. Tienes que proteger al rey.', 'Արտահայտում է պարտավորություն․ Պետք է սովորեմ։ Պետք է պաշտպանես արքային։')],
    ex: [
      e('Yo ___ que entrenar hoy.', 'Ես այսօր պետք է մարզվեմ։', 'tengo', ['tienes', 'tiene', 'tenemos']),
      e('Tú tienes que ___ a tu rey.', 'Դու պետք է պաշտպանես քո արքային։', 'proteger', ['protege', 'protegido', 'protegiendo']),
      e('Nosotros ___ que llegar a las cinco.', 'Մենք պետք է հասնենք ժամը հինգին։', 'tenemos', ['tengo', 'tienen', 'tiene']),
      e('Raz ___ que hacer los deberes.', 'Ռազը պետք է անի տնային աշխատանքը։', 'tiene', ['tengo', 'tienes', 'tienen']),
      e('Ellos tienen que ___ más agua.', 'Նրանք պետք է ավելի շատ ջուր խմեն։', 'beber', ['beben', 'bebido', 'bebiendo']),
    ],
  },
  {
    id: 'ira', title: b('Ir a + infinitivo', 'Ir a + անորոշ դերբայ (մոտ ապառնի)'),
    explain: [b('Expresa planes e intenciones: Voy a jugar. Vamos a ganar.', 'Արտահայտում է ծրագրեր և մտադրություններ․ Խաղալու եմ։ Հաղթելու ենք։')],
    ex: [
      e('Esta tarde ___ a jugar al fútbol.', 'Այսօր կեսօրից հետո ֆուտբոլ եմ խաղալու։', 'voy', ['vas', 'va', 'vamos']),
      e('¿Qué ___ a hacer mañana?', 'Ի՞նչ ես անելու վաղը։', 'vas', ['voy', 'van', 'vamos']),
      e('Nosotros vamos a ___ el torneo.', 'Մենք հաղթելու ենք մրցաշարում։', 'ganar', ['ganamos', 'ganado', 'ganando']),
      e('Mi hermana ___ a estudiar en Madrid.', 'Քույրս սովորելու է Մադրիդում։', 'va', ['voy', 'vas', 'van']),
      e('Ellos ___ a ver la final.', 'Նրանք դիտելու են եզրափակիչը։', 'van', ['va', 'vamos', 'voy']),
    ],
  },
  {
    id: 'gerundio', title: b('Estar + gerundio', 'Estar + դերբայ (շարունակական գործողություն)'),
    explain: [b('Acción en progreso ahora: Estoy jugando. Están pensando.', 'Հենց հիմա ընթացող գործողություն․ Խաղում եմ։ Մտածում են։'), b('-ar → -ando, -er/-ir → -iendo. Irregulares: leyendo, durmiendo, diciendo.', '-ar → -ando, -er/-ir → -iendo։ Անկանոններ՝ leyendo, durmiendo, diciendo։')],
    ex: [
      e('Ahora ___ estudiando español.', 'Հիմա ես իսպաներեն եմ սովորում։', 'estoy', ['soy', 'tengo', 'voy']),
      e('CR7 está ___ su jugada.', 'CR7-ը մտածում է իր քայլի մասին։', 'pensando', ['piensa', 'pensado', 'pensar']),
      e('Los niños están ___ un libro.', 'Երեխաները գիրք են կարդում։', 'leyendo', ['leiendo', 'leen', 'leído']),
      e('¿Qué ___ haciendo tú?', 'Ի՞նչ ես անում դու։', 'estás', ['eres', 'tienes', 'vas']),
      e('Mi perro está ___ en el sofá.', 'Շունս քնած է բազմոցին։', 'durmiendo', ['dormiendo', 'duerme', 'dormido']),
    ],
  },
  {
    id: 'comparativos', title: b('Comparativos', 'Համեմատական աստիճան'),
    explain: [b('más … que, menos … que, tan … como. Irregulares: mejor, peor, mayor, menor.', 'más … que (ավելի … քան), menos … que (պակաս … քան), tan … como (նույնքան … որքան)։ Անկանոններ՝ mejor, peor, mayor, menor։')],
    ex: [
      e('La dama es ___ fuerte que la torre.', 'Թագուհին ավելի ուժեղ է, քան նավակը։', 'más', ['menos', 'tan', 'muy']),
      e('El peón vale ___ que el caballo.', 'Զինվորն ավելի քիչ արժե, քան ձին։', 'menos', ['más', 'tan', 'mejor']),
      e('Raz es tan rápido ___ su amigo.', 'Ռազը նույնքան արագ է, որքան իր ընկերը։', 'como', ['que', 'de', 'más']),
      e('Este jugador es ___ que aquel.', 'Այս խաղացողն ավելի լավն է, քան այն մեկը։', 'mejor', ['más bueno', 'bien', 'mejoro']),
      e('Mi hermano es ___ que yo: tiene quince años.', 'Եղբայրս ինձնից մեծ է․ տասնհինգ տարեկան է։', 'mayor', ['menor', 'más viejo de', 'grande']),
    ],
  },
  {
    id: 'numeros', title: b('Los números y la hora', 'Թվեր և ժամ'),
    explain: [b('¿Qué hora es? Es la una. Son las dos y media. Son las cinco menos cuarto.', 'Ժամը քանի՞սն է։ Ժամը մեկն է։ Ժամը երկուսն անց կես է։ Ժամը հինգին տասնհինգ է պակաս։'), b('Números: diez, veinte, treinta, cien, mil.', 'Թվեր՝ տասը, քսան, երեսուն, հարյուր, հազար։')],
    ex: [
      e('Son las tres y ___ (3:30).', 'Ժամը երեքն անց կես է (3:30)։', 'media', ['cuarto', 'mitad', 'medio']),
      e('Es ___ una (1:00).', 'Ժամը մեկն է (1:00)։', 'la', ['las', 'el', 'una']),
      e('Siete más tres son ___.', 'Յոթ գումարած երեք հավասար է տասի։', 'diez', ['nueve', 'once', 'doce']),
      e('El tablero tiene ___ y cuatro casillas.', 'Տախտակն ունի վաթսունչորս վանդակ։', 'sesenta', ['seis', 'setenta', 'dieciséis']),
      e('Son las cinco menos ___ (4:45).', 'Ժամը հինգին տասնհինգ է պակաս (4:45)։', 'cuarto', ['media', 'quince minutos de', 'tres']),
    ],
  },
  {
    id: 'direcciones', title: b('Direcciones en el espacio', 'Ուղղություններ տարածության մեջ'),
    explain: [b('arriba, abajo, a la izquierda, a la derecha, delante de, detrás de, al lado de, entre.', 'վերևում, ներքևում, ձախ, աջ, առջևում, հետևում, կողքին, միջև։')],
    ex: [
      e('El rey está al ___ de la dama.', 'Արքան թագուհու կողքին է։', 'lado', ['lugar', 'medio', 'centro']),
      e('Gira a la ___ y sigue recto.', 'Թեքվիր աջ և շարունակիր ուղիղ։', 'derecha', ['derecho', 'arriba', 'delante']),
      e('El portero está ___ de la portería.', 'Դարպասապահը դարպասի առջև է։', 'delante', ['encima', 'entre', 'sobre']),
      e('El alfil está ___ los dos caballos.', 'Փիղը երկու ձիերի միջև է։', 'entre', ['detrás', 'lado', 'encima']),
      e('Los peones blancos avanzan hacia ___.', 'Սպիտակ զինվորները շարժվում են դեպի վեր։', 'arriba', ['abajo', 'atrás', 'izquierda']),
    ],
  },
  {
    id: 'deporte', title: b('Vocabulario deportivo', 'Սպորտային բառապաշար'),
    explain: [b('el partido, el equipo, el entrenador, marcar un gol, ganar, perder, empatar, el campeonato.', 'խաղ, թիմ, մարզիչ, գոլ խփել, հաղթել, պարտվել, ոչ-ոքի խաղալ, առաջնություն։')],
    ex: [
      e('Raz ___ un gol en el último minuto.', 'Ռազը վերջին րոպեին գոլ խփեց։', 'marcó', ['jugó', 'paró', 'perdió']),
      e('Nuestro ___ tiene once jugadores.', 'Մեր թիմն ունի տասնմեկ խաղացող։', 'equipo', ['partido', 'balón', 'árbitro']),
      e('El ___ pitó el final del partido.', 'Մրցավարը սուլեց խաղի ավարտը։', 'árbitro', ['portero', 'público', 'entrenador']),
      e('Si nadie gana, los equipos ___.', 'Եթե ոչ ոք չի հաղթում, թիմերը ոչ-ոքի են խաղում։', 'empatan', ['ganan', 'pierden', 'marcan']),
      e('El ___ nos enseña tácticas nuevas.', 'Մարզիչը մեզ նոր մարտավարություն է սովորեցնում։', 'entrenador', ['jugador', 'aficionado', 'estadio']),
    ],
  },
  {
    id: 'ajedrez', title: b('Terminología de ajedrez', 'Շախմատային տերմինաբանություն'),
    explain: [b('el tablero, la casilla, la jugada, el jaque, el jaque mate, las tablas, el enroque, la apertura, el final.', 'տախտակ, վանդակ, քայլ, շախ, մատ, ոչ-ոքի, փոխատեղում, դեբյուտ, վերջնախաղ։')],
    ex: [
      e('El rey está atacado: es ___.', 'Արքան հարձակման տակ է․ դա շախ է։', 'jaque', ['tablas', 'enroque', 'apertura']),
      e('La partida terminó en ___: nadie ganó.', 'Պարտիան ավարտվեց ոչ-ոքի․ ոչ ոք չհաղթեց։', 'tablas', ['mate', 'jaque', 'torre']),
      e('El tablero tiene 64 ___.', 'Տախտակն ունի 64 վանդակ։', 'casillas', ['piezas', 'jugadas', 'filas']),
      e('El principio de la partida se llama la ___.', 'Պարտիայի սկիզբը կոչվում է դեբյուտ։', 'apertura', ['final', 'jugada', 'casilla']),
      e('El rey y la torre hacen el ___.', 'Արքան և նավակը կատարում են փոխատեղում։', 'enroque', ['jaque', 'peón', 'mate']),
    ],
  },
  {
    id: 'coloquial', title: b('Expresiones coloquiales', 'Խոսակցական արտահայտություններ'),
    explain: [b('¡Vale! (de acuerdo), ¡Qué guay! (qué bien), ¡Venga! (vamos), estar en las nubes (estar distraído), costar un ojo de la cara (ser muy caro).', 'Vale (համաձայն եմ), ¡Qué guay! (ինչ լավ է), ¡Venga! (առաջ), ամպերում լինել (ցրված լինել), աչքի արժեք ունենալ (շատ թանկ լինել)։')],
    ex: [
      e('—¿Jugamos al ajedrez? —¡___!', '—Շախմատ խաղա՞նք։ —Համաձայն եմ։', 'Vale', ['Nunca', 'Adiós', 'Quizás no']),
      e('¡Qué ___! Has ganado el torneo.', 'Ինչ լավ է։ Դու հաղթեցիր մրցաշարում։', 'guay', ['mal', 'pena', 'aburrido']),
      e('Raz, estás en las ___: ¡presta atención!', 'Ռազ, ցրված ես․ ուշադիր եղիր։', 'nubes', ['estrellas', 'casas', 'mesas']),
      e('Esas zapatillas cuestan un ojo de la ___.', 'Այդ մարզակոշիկները շատ թանկ են։', 'cara', ['mano', 'cabeza', 'boca']),
      e('¡___, que tú puedes!', 'Առաջ, դու կարող ես։', 'Venga', ['Basta', 'Nada', 'Nunca']),
    ],
  },
];
