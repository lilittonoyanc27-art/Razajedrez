// Question banks for Desafío intelectual, El millonario and Pasapalabra (A1–B1). All Spanish + Armenian.
import type { Bi } from '../i18n/T';

export type Q = { q: Bi; options: Bi[]; correct: number; explain?: Bi; level?: number };
const b = (es: string, hy: string): Bi => ({ es, hy });
const n = (x: string | number): Bi => ({ es: String(x), hy: String(x) });

export const LOGIC: Q[] = [
  { q: b('Si todos los leones son animales y Simba es un león, entonces Simba es…', 'Եթե բոլոր առյուծները կենդանիներ են, և Սիմբան առյուծ է, ապա Սիմբան…'), options: [b('un animal', 'կենդանի է'), b('una planta', 'բույս է'), b('un pájaro', 'թռչուն է'), b('nada', 'ոչինչ')], correct: 0 },
  { q: b('Ana es más alta que Luis. Luis es más alto que Pedro. ¿Quién es el más bajo?', 'Աննան ավելի բարձրահասակ է, քան Լուիսը։ Լուիսը ավելի բարձր է, քան Պեդրոն։ Ո՞վ է ամենացածրը։'), options: [b('Ana', 'Աննան'), b('Luis', 'Լուիսը'), b('Pedro', 'Պեդրոն'), b('Todos iguales', 'Բոլորը հավասար են')], correct: 2 },
  { q: b('Un equipo tiene 11 jugadores. Si se van 2, ¿cuántos quedan?', 'Թիմն ունի 11 խաղացող։ Եթե 2-ը գնան, քանի՞սը կմնան։'), options: [n(8), n(9), n(10), n(13)], correct: 1 },
  { q: b('Hoy es lunes. ¿Qué día será pasado mañana?', 'Այսօր երկուշաբթի է։ Ի՞նչ օր կլինի վաղը չէ մյուս օրը։'), options: [b('martes', 'երեքշաբթի'), b('miércoles', 'չորեքշաբթի'), b('jueves', 'հինգշաբթի'), b('domingo', 'կիրակի')], correct: 1 },
  { q: b('¿Qué pesa más: un kilo de hierro o un kilo de plumas?', 'Ո՞րն է ավելի ծանր՝ մեկ կիլոգրամ երկաթը, թե մեկ կիլոգրամ փետուրը։'), options: [b('El hierro', 'Երկաթը'), b('Las plumas', 'Փետուրները'), b('Pesan lo mismo', 'Նույնն են կշռում'), b('Depende', 'Կախված է')], correct: 2 },
  { q: b('Tengo 3 manzanas y me como una. ¿Cuántas manzanas tengo ahora?', 'Ունեմ 3 խնձոր և մեկը ուտում եմ։ Քանի՞ խնձոր ունեմ հիմա։'), options: [n(1), n(2), n(3), n(4)], correct: 1 },
  { q: b('Si un caballo de ajedrez siempre cambia de color, después de dos saltos está en…', 'Եթե շախմատի ձին միշտ փոխում է գույնը, երկու թռիչքից հետո այն կլինի…'), options: [b('el mismo color', 'նույն գույնի վանդակում'), b('otro color', 'այլ գույնի վանդակում'), b('fuera del tablero', 'տախտակից դուրս'), b('en el centro', 'կենտրոնում')], correct: 0 },
  { q: b('El padre de Raz tiene tres hijos: Uno, Dos y… ¿cómo se llama el tercero?', 'Ռազի հայրն ունի երեք որդի՝ Մեկ, Երկու և… ինչպե՞ս է կոչվում երրորդը։'), options: [b('Tres', 'Երեք'), b('Raz', 'Ռազ'), b('Cuatro', 'Չորս'), b('Cero', 'Զրո')], correct: 1 },
  { q: b('En una carrera adelantas al segundo. ¿En qué posición estás?', 'Մրցավազքում առաջ ես անցնում երկրորդից։ Ո՞ր տեղում ես։'), options: [b('Primero', 'Առաջին'), b('Segundo', 'Երկրորդ'), b('Tercero', 'Երրորդ'), b('Último', 'Վերջին')], correct: 1 },
  { q: b('¿Cuántos meses tienen 28 días?', 'Քանի՞ ամիս ունի 28 օր։'), options: [n(1), n(2), n(6), n(12)], correct: 3, explain: b('¡Todos los meses tienen al menos 28 días!', 'Բոլոր ամիսներն ունեն առնվազն 28 օր։') },
];

export const RIDDLES: Q[] = [
  { q: b('Tengo agujas pero no sé coser, tengo números pero no sé leer. ¿Qué soy?', 'Ասեղներ ունեմ, բայց կարել չգիտեմ, թվեր ունեմ, բայց կարդալ չգիտեմ։ Ի՞նչ եմ ես։'), options: [b('El reloj', 'Ժամացույցը'), b('El libro', 'Գիրքը'), b('La aguja', 'Ասեղը'), b('El teléfono', 'Հեռախոսը')], correct: 0 },
  { q: b('Blanca por dentro, verde por fuera. Si quieres que te lo diga, espera. ¿Qué es?', 'Ներսից սպիտակ է, դրսից՝ կանաչ։ Եթե ուզում ես ասեմ, սպասիր։ Ի՞նչ է դա։'), options: [b('La pera', 'Տանձը'), b('La manzana', 'Խնձորը'), b('El limón', 'Կիտրոնը'), b('La sandía', 'Ձմերուկը')], correct: 0, explain: b('«Pera» suena como «espera».', '«Pera»-ն հնչում է «espera»-ի (սպասիր) պես։') },
  { q: b('Vuelo sin alas, lloro sin ojos. ¿Qué soy?', 'Թռչում եմ առանց թևերի, լալիս եմ առանց աչքերի։ Ի՞նչ եմ ես։'), options: [b('La nube', 'Ամպը'), b('El pájaro', 'Թռչունը'), b('El avión', 'Ինքնաթիռը'), b('El viento', 'Քամին')], correct: 0 },
  { q: b('Tiene dientes y no come, tiene cabeza y no es hombre. ¿Qué es?', 'Ատամներ ունի, բայց չի ուտում, գլուխ ունի, բայց մարդ չէ։ Ի՞նչ է դա։'), options: [b('El ajo', 'Սխտորը'), b('El perro', 'Շունը'), b('El peine', 'Սանրը'), b('La silla', 'Աթոռը')], correct: 0 },
  { q: b('Rueda y rueda, y en la portería se queda. ¿Qué es?', 'Գլորվում է ու գլորվում և մնում է դարպասում։ Ի՞նչ է դա։'), options: [b('El balón', 'Գնդակը'), b('El árbitro', 'Մրցավարը'), b('La bicicleta', 'Հեծանիվը'), b('El coche', 'Մեքենան')], correct: 0 },
  { q: b('Cuanto más le quitas, más grande es. ¿Qué es?', 'Որքան շատ ես հանում, այնքան մեծանում է։ Ի՞նչ է դա։'), options: [b('Un agujero', 'Փոսը'), b('Un pastel', 'Տորթը'), b('Una pelota', 'Գնդակը'), b('Un río', 'Գետը')], correct: 0 },
  { q: b('Tengo un rey, una dama y dos torres, pero no soy un castillo. ¿Qué soy?', 'Ունեմ արքա, թագուհի և երկու նավակ, բայց դղյակ չեմ։ Ի՞նչ եմ ես։'), options: [b('El ajedrez', 'Շախմատը'), b('Un palacio', 'Պալատը'), b('Una baraja', 'Խաղաթղթերի կապուկը'), b('Un cuento', 'Հեքիաթը')], correct: 0 },
  { q: b('Siempre llega pero nunca está aquí. ¿Qué es?', 'Միշտ գալիս է, բայց երբեք այստեղ չէ։ Ի՞նչ է դա։'), options: [b('Mañana', 'Վաղը'), b('Ayer', 'Երեկ'), b('Hoy', 'Այսօր'), b('La noche', 'Գիշերը')], correct: 0 },
];

export const GEO: Q[] = [
  { q: b('¿Cuál es la capital de España?', 'Ո՞րն է Իսպանիայի մայրաքաղաքը։'), options: [b('Barcelona', 'Բարսելոնա'), b('Madrid', 'Մադրիդ'), b('Sevilla', 'Սևիլիա'), b('Valencia', 'Վալենսիա')], correct: 1 },
  { q: b('¿Cuál es la capital de Armenia?', 'Ո՞րն է Հայաստանի մայրաքաղաքը։'), options: [b('Gyumri', 'Գյումրի'), b('Ereván', 'Երևան'), b('Vanadzor', 'Վանաձոր'), b('Dilijan', 'Դիլիջան')], correct: 1 },
  { q: b('¿En qué país está la ciudad de Lisboa?', 'Ո՞ր երկրում է գտնվում Լիսաբոն քաղաքը։'), options: [b('Portugal', 'Պորտուգալիա'), b('Italia', 'Իտալիա'), b('Francia', 'Ֆրանսիա'), b('Brasil', 'Բրազիլիա')], correct: 0 },
  { q: b('¿Cuál es el océano más grande?', 'Ո՞րն է ամենամեծ օվկիանոսը։'), options: [b('Atlántico', 'Ատլանտյան'), b('Índico', 'Հնդկական'), b('Pacífico', 'Խաղաղ'), b('Ártico', 'Հյուսիսային սառուցյալ')], correct: 2 },
  { q: b('¿Qué montaña es símbolo de Armenia?', 'Ո՞ր լեռն է Հայաստանի խորհրդանիշը։'), options: [b('El Everest', 'Էվերեստը'), b('El Ararat', 'Արարատը'), b('El Teide', 'Տեյդեն'), b('Los Alpes', 'Ալպերը')], correct: 1 },
  { q: b('¿En qué continente está México?', 'Ո՞ր մայրցամաքում է գտնվում Մեքսիկան։'), options: [b('Europa', 'Եվրոպա'), b('Asia', 'Ասիա'), b('América', 'Ամերիկա'), b('África', 'Աֆրիկա')], correct: 2 },
  { q: b('¿Qué idioma se habla en Argentina?', 'Ո՞ր լեզվով են խոսում Արգենտինայում։'), options: [b('Portugués', 'Պորտուգալերեն'), b('Español', 'Իսպաներեն'), b('Inglés', 'Անգլերեն'), b('Italiano', 'Իտալերեն')], correct: 1 },
  { q: b('¿Cuál es el río más largo de España?', 'Ո՞րն է Իսպանիայի ամենաերկար գետը։'), options: [b('El Tajo', 'Տախո'), b('El Nilo', 'Նեղոս'), b('El Sena', 'Սենա'), b('El Danubio', 'Դանուբ')], correct: 0 },
  { q: b('¿Cuál es la capital de Francia?', 'Ո՞րն է Ֆրանսիայի մայրաքաղաքը։'), options: [b('Roma', 'Հռոմ'), b('Berlín', 'Բեռլին'), b('París', 'Փարիզ'), b('Londres', 'Լոնդոն')], correct: 2 },
  { q: b('¿Qué lago grande hay en Armenia?', 'Ո՞ր մեծ լիճն է գտնվում Հայաստանում։'), options: [b('El lago Sevan', 'Սևանա լիճը'), b('El lago Titicaca', 'Տիտիկակա լիճը'), b('El lago Victoria', 'Վիկտորիա լիճը'), b('El lago Ness', 'Լոխ Նես լիճը')], correct: 0 },
];

export const FOOTBALL: Q[] = [
  { q: b('¿Cuántos jugadores tiene un equipo de fútbol en el campo?', 'Քանի՞ խաղացող ունի ֆուտբոլային թիմը դաշտում։'), options: [n(9), n(10), n(11), n(12)], correct: 2 },
  { q: b('¿Cuántos minutos dura un partido normal?', 'Քանի՞ րոպե է տևում սովորական խաղը։'), options: [n(60), n(80), n(90), n(120)], correct: 2 },
  { q: b('¿Qué jugador puede tocar el balón con las manos dentro de su área?', 'Ո՞ր խաղացողը կարող է ձեռքերով դիպչել գնդակին իր տուգանային հրապարակում։'), options: [b('El delantero', 'Հարձակվողը'), b('El portero', 'Դարպասապահը'), b('El defensa', 'Պաշտպանը'), b('El árbitro', 'Մրցավարը')], correct: 1 },
  { q: b('¿Qué tarjeta significa expulsión?', 'Ո՞ր քարտն է նշանակում հեռացում։'), options: [b('Amarilla', 'Դեղին'), b('Verde', 'Կանաչ'), b('Roja', 'Կարմիր'), b('Azul', 'Կապույտ')], correct: 2 },
  { q: b('¿Cada cuántos años se juega el Mundial de fútbol?', 'Քանի՞ տարին մեկ է անցկացվում ֆուտբոլի աշխարհի առաջնությունը։'), options: [n(2), n(3), n(4), n(5)], correct: 2 },
  { q: b('¿Cómo se llama el tiro desde el punto de penalti?', 'Ինչպե՞ս է կոչվում հարվածը տասնմեկ մետրանոց կետից։'), options: [b('Córner', 'Անկյունային'), b('Penalti', 'Տասնմեկմետրանոց'), b('Fuera de juego', 'Խաղից դուրս'), b('Saque', 'Խաղի մեջ մտցնել')], correct: 1 },
  { q: b('¿Qué número llevan muchos grandes delanteros, como RAZ?', 'Ո՞ր համարն են կրում շատ մեծ հարձակվողներ, ինչպես RAZ-ը։'), options: [n(1), n(4), n(7), n(13)], correct: 2 },
  { q: b('Si el balón sale por la línea de fondo y lo tocó un defensor, es…', 'Եթե գնդակը դուրս է գալիս դարպասագծից, և վերջինը դիպել է պաշտպանը, դա…'), options: [b('saque de banda', 'կողային նետում'), b('córner', 'անկյունային'), b('penalti', 'տասնմեկմետրանոց'), b('gol', 'գոլ')], correct: 1 },
  { q: b('¿Cómo se llama en español el «offside»?', 'Ինչպե՞ս է կոչվում «օֆսայդը» իսպաներենով։'), options: [b('Fuera de juego', 'Fuera de juego'), b('Mano', 'Mano'), b('Falta', 'Falta'), b('Tiro libre', 'Tiro libre')], correct: 0 },
  { q: b('¿Cuántos árbitros principales hay en el campo?', 'Քանի՞ գլխավոր մրցավար կա դաշտում։'), options: [n(1), n(2), n(3), n(4)], correct: 0 },
];

export const CHESSQ: Q[] = [
  { q: b('¿Qué pieza no puede retroceder nunca?', 'Ո՞ր խաղաքարը երբեք չի կարող ետ գնալ։'), options: [b('El peón', 'Զինվորը'), b('El rey', 'Արքան'), b('La torre', 'Նավակը'), b('El alfil', 'Փիղը')], correct: 0 },
  { q: b('¿Cuántas piezas tiene cada jugador al empezar?', 'Քանի՞ խաղաքար ունի յուրաքանչյուր խաղացող սկզբում։'), options: [n(12), n(14), n(16), n(20)], correct: 2 },
  { q: b('¿Qué color mueve primero?', 'Ո՞ր գույնն է առաջինը քայլում։'), options: [b('Las negras', 'Սևերը'), b('Las blancas', 'Սպիտակները'), b('Se sortea', 'Վիճակահանությամբ'), b('El más joven', 'Ամենաերիտասարդը')], correct: 1 },
  { q: b('¿Cómo se llama el movimiento especial del rey y la torre?', 'Ինչպե՞ս է կոչվում արքայի և նավակի հատուկ քայլը։'), options: [b('Enroque', 'Փոխատեղում'), b('Coronación', 'Վերափոխում'), b('Jaque', 'Շախ'), b('Tablas', 'Ոչ-ոքի')], correct: 0 },
  { q: b('¿Qué pieza vale más?', 'Ո՞ր խաղաքարն է ավելի արժեքավոր։'), options: [b('La torre', 'Նավակը'), b('El alfil', 'Փիղը'), b('La dama', 'Թագուհին'), b('El caballo', 'Ձին')], correct: 2 },
  { q: b('En notación española, ¿qué letra es el caballo?', 'Իսպանական նոտագրությամբ ո՞ր տառն է ձին։'), options: [n('N'), n('C'), n('K'), n('A')], correct: 1 },
  { q: b('¿Qué significa «tablas»?', 'Ի՞նչ է նշանակում «tablas»։'), options: [b('Empate', 'Ոչ-ոքի'), b('Victoria', 'Հաղթանակ'), b('Derrota', 'Պարտություն'), b('Jaque', 'Շախ')], correct: 0 },
  { q: b('¿En qué casilla empieza el rey blanco?', 'Ո՞ր վանդակից է սկսում սպիտակ արքան։'), options: [n('d1'), n('e1'), n('e8'), n('d8')], correct: 1 },
  { q: b('¿Qué apertura empieza con 1.e4 c5?', 'Ո՞ր դեբյուտն է սկսվում 1.e4 c5-ով։'), options: [b('La siciliana', 'Սիցիլիականը'), b('La española', 'Իսպանականը'), b('La italiana', 'Իտալականը'), b('La francesa', 'Ֆրանսիականը')], correct: 0 },
  { q: b('¿Cuántas casillas controla un caballo en una esquina?', 'Քանի՞ վանդակ է վերահսկում անկյունում կանգնած ձին։'), options: [n(2), n(4), n(6), n(8)], correct: 0 },
];

export const DEFINITIONS: Q[] = [
  { q: b('Persona que defiende la portería.', 'Մարդ, ով պաշտպանում է դարպասը։'), options: [b('portero', 'դարպասապահ'), b('delantero', 'հարձակվող'), b('entrenador', 'մարզիչ'), b('árbitro', 'մրցավար')], correct: 0 },
  { q: b('Lugar donde vives con tu familia.', 'Վայր, որտեղ ապրում ես ընտանիքիդ հետ։'), options: [b('escuela', 'դպրոց'), b('casa', 'տուն'), b('estadio', 'մարզադաշտ'), b('tienda', 'խանութ')], correct: 1 },
  { q: b('Lo usas para escribir.', 'Օգտագործում ես գրելու համար։'), options: [b('bolígrafo', 'գրիչ'), b('cuchara', 'գդալ'), b('zapato', 'կոշիկ'), b('balón', 'գնդակ')], correct: 0 },
  { q: b('Animal que dice «miau».', 'Կենդանի, որն ասում է «մյաու»։'), options: [b('perro', 'շուն'), b('gato', 'կատու'), b('vaca', 'կով'), b('pato', 'բադ')], correct: 1 },
  { q: b('Copa dorada que recibe el ganador.', 'Ոսկե գավաթ, որը ստանում է հաղթողը։'), options: [b('trofeo', 'գավաթ'), b('silla', 'աթոռ'), b('mesa', 'սեղան'), b('libro', 'գիրք')], correct: 0 },
  { q: b('Estación del año más caliente.', 'Տարվա ամենաշոգ եղանակը։'), options: [b('invierno', 'ձմեռ'), b('otoño', 'աշուն'), b('verano', 'ամառ'), b('primavera', 'գարուն')], correct: 2 },
  { q: b('Persona que enseña en la escuela.', 'Մարդ, ով դասավանդում է դպրոցում։'), options: [b('profesor', 'ուսուցիչ'), b('médico', 'բժիշկ'), b('cocinero', 'խոհարար'), b('piloto', 'օդաչու')], correct: 0 },
  { q: b('Fruta amarilla y larga.', 'Դեղին և երկար միրգ։'), options: [b('plátano', 'բանան'), b('fresa', 'ելակ'), b('uva', 'խաղող'), b('cereza', 'բալ')], correct: 0 },
  { q: b('Lo necesitas para ver la hora.', 'Պետք է՝ ժամը տեսնելու համար։'), options: [b('reloj', 'ժամացույց'), b('cama', 'մահճակալ'), b('vaso', 'բաժակ'), b('puerta', 'դուռ')], correct: 0 },
];

export const ODD: Q[] = [
  { q: b('¿Qué palabra no pertenece al grupo?', 'Ո՞ր բառը չի պատկանում խմբին։'), options: [b('rey', 'արքա'), b('torre', 'նավակ'), b('alfil', 'փիղ'), b('balón', 'գնդակ')], correct: 3 },
  { q: b('¿Qué palabra no pertenece al grupo?', 'Ո՞ր բառը չի պատկանում խմբին։'), options: [b('rojo', 'կարմիր'), b('azul', 'կապույտ'), b('mesa', 'սեղան'), b('verde', 'կանաչ')], correct: 2 },
  { q: b('¿Qué palabra no pertenece al grupo?', 'Ո՞ր բառը չի պատկանում խմբին։'), options: [b('lunes', 'երկուշաբթի'), b('enero', 'հունվար'), b('martes', 'երեքշաբթի'), b('jueves', 'հինգշաբթի')], correct: 1 },
  { q: b('¿Qué palabra no pertenece al grupo?', 'Ո՞ր բառը չի պատկանում խմբին։'), options: [b('perro', 'շուն'), b('gato', 'կատու'), b('caballo', 'ձի'), b('manzana', 'խնձոր')], correct: 3 },
  { q: b('¿Qué palabra no pertenece al grupo?', 'Ո՞ր բառը չի պատկանում խմբին։'), options: [b('portero', 'դարպասապահ'), b('defensa', 'պաշտպան'), b('peón', 'զինվոր'), b('delantero', 'հարձակվող')], correct: 2 },
  { q: b('¿Qué palabra no pertenece al grupo?', 'Ո՞ր բառը չի պատկանում խմբին։'), options: [b('correr', 'վազել'), b('saltar', 'ցատկել'), b('nadar', 'լողալ'), b('feliz', 'երջանիկ')], correct: 3 },
  { q: b('¿Qué palabra no pertenece al grupo?', 'Ո՞ր բառը չի պատկանում խմբին։'), options: [b('España', 'Իսպանիա'), b('Madrid', 'Մադրիդ'), b('Francia', 'Ֆրանսիա'), b('Armenia', 'Հայաստան')], correct: 1 },
  { q: b('¿Qué palabra no pertenece al grupo?', 'Ո՞ր բառը չի պատկանում խմբին։'), options: [b('uno', 'մեկ'), b('tres', 'երեք'), b('siete', 'յոթ'), b('casa', 'տուն')], correct: 3 },
];

export const SYNANT: Q[] = [
  { q: b('Sinónimo de «rápido»:', '«Արագ» բառի հոմանիշը․'), options: [b('veloz', 'սրընթաց'), b('lento', 'դանդաղ'), b('alto', 'բարձր'), b('frío', 'սառը')], correct: 0 },
  { q: b('Antónimo de «ganar»:', '«Հաղթել» բառի հականիշը․'), options: [b('perder', 'պարտվել'), b('jugar', 'խաղալ'), b('correr', 'վազել'), b('marcar', 'գոլ խփել')], correct: 0 },
  { q: b('Sinónimo de «contento»:', '«Գոհ» բառի հոմանիշը․'), options: [b('triste', 'տխուր'), b('alegre', 'ուրախ'), b('cansado', 'հոգնած'), b('enfadado', 'բարկացած')], correct: 1 },
  { q: b('Antónimo de «grande»:', '«Մեծ» բառի հականիշը․'), options: [b('enorme', 'հսկայական'), b('pequeño', 'փոքր'), b('largo', 'երկար'), b('fuerte', 'ուժեղ')], correct: 1 },
  { q: b('Antónimo de «empezar»:', '«Սկսել» բառի հականիշը․'), options: [b('terminar', 'ավարտել'), b('comenzar', 'սկսել'), b('seguir', 'շարունակել'), b('abrir', 'բացել')], correct: 0 },
  { q: b('Sinónimo de «hablar»:', '«Խոսել» բառի հոմանիշը․'), options: [b('decir', 'ասել'), b('conversar', 'զրուցել'), b('callar', 'լռել'), b('escuchar', 'լսել')], correct: 1 },
  { q: b('Antónimo de «fácil»:', '«Հեշտ» բառի հականիշը․'), options: [b('difícil', 'դժվար'), b('sencillo', 'պարզ'), b('rápido', 'արագ'), b('bonito', 'գեղեցիկ')], correct: 0 },
  { q: b('Sinónimo de «estudiante»:', '«Ուսանող» բառի հոմանիշը․'), options: [b('alumno', 'աշակերտ'), b('maestro', 'ուսուցիչ'), b('jugador', 'խաղացող'), b('amigo', 'ընկեր')], correct: 0 },
  { q: b('Antónimo de «ataque»:', '«Հարձակում» բառի հականիշը․'), options: [b('defensa', 'պաշտպանություն'), b('gol', 'գոլ'), b('victoria', 'հաղթանակ'), b('jugada', 'քայլ')], correct: 0 },
];

export const GRAMMAR: Q[] = [
  { q: b('Yo ___ al fútbol todos los días.', 'Ես ամեն օր ֆուտբոլ եմ խաղում։'), options: [b('juego', 'juego'), b('juegas', 'juegas'), b('jugamos', 'jugamos'), b('juegan', 'juegan')], correct: 0 },
  { q: b('Ayer nosotros ___ una partida de ajedrez.', 'Երեկ մենք շախմատի պարտիա խաղացինք։'), options: [b('jugamos', 'jugamos'), b('jugaremos', 'jugaremos'), b('jugábamos', 'jugábamos'), b('juguemos', 'juguemos')], correct: 0 },
  { q: b('Mañana ___ a llover.', 'Վաղը անձրև է գալու։'), options: [b('va', 'va'), b('voy', 'voy'), b('vas', 'vas'), b('vamos', 'vamos')], correct: 0 },
  { q: b('Raz ___ más rápido que su amigo.', 'Ռազն ավելի արագ է վազում, քան իր ընկերը։'), options: [b('corre', 'corre'), b('corro', 'corro'), b('corremos', 'corremos'), b('corres', 'corres')], correct: 0 },
  { q: b('Ahora mismo ___ estudiando español.', 'Հենց հիմա ես իսպաներեն եմ սովորում։'), options: [b('estoy', 'estoy'), b('soy', 'soy'), b('tengo', 'tengo'), b('voy', 'voy')], correct: 0 },
  { q: b('Cuando era pequeño, ___ mucho con mis primos.', 'Երբ փոքր էի, շատ էի խաղում զարմիկներիս հետ։'), options: [b('jugaba', 'jugaba'), b('jugué', 'jugué'), b('jugaré', 'jugaré'), b('juego', 'juego')], correct: 0 },
  { q: b('Este año ___ ganado tres trofeos.', 'Այս տարի ես երեք գավաթ եմ շահել։'), options: [b('he', 'he'), b('has', 'has'), b('ha', 'ha'), b('hemos', 'hemos')], correct: 0 },
  { q: b('¡Raz, ___ la torre a a8!', 'Ռազ, նավակը տար a8։'), options: [b('mueve', 'mueve'), b('mueves', 'mueves'), b('moviste', 'moviste'), b('moverá', 'moverá')], correct: 0 },
  { q: b('Tú ___ que proteger a tu rey.', 'Դու պետք է պաշտպանես քո արքային։'), options: [b('tienes', 'tienes'), b('tengo', 'tengo'), b('tiene', 'tiene'), b('tenemos', 'tenemos')], correct: 0 },
  { q: b('El año que viene ___ a España.', 'Հաջորդ տարի ես կմեկնեմ Իսպանիա։'), options: [b('viajaré', 'viajaré'), b('viajé', 'viajé'), b('viajaba', 'viajaba'), b('viajo', 'viajo')], correct: 0 },
];

/** Football-themed memory pairs: Spanish word ↔ emoji. */
export const MEMORY_PAIRS: { es: string; hy: string; emoji: string }[] = [
  { es: 'balón', hy: 'գնդակ', emoji: '⚽' },
  { es: 'trofeo', hy: 'գավաթ', emoji: '🏆' },
  { es: 'medalla', hy: 'մեդալ', emoji: '🏅' },
  { es: 'rey', hy: 'արքա', emoji: '♔' },
  { es: 'caballo', hy: 'ձի', emoji: '♘' },
  { es: 'estrella', hy: 'աստղ', emoji: '⭐' },
  { es: 'reloj', hy: 'ժամացույց', emoji: '⏱️' },
  { es: 'zapatilla', hy: 'մարզակոշիկ', emoji: '👟' },
  { es: 'corazón', hy: 'սիրտ', emoji: '❤️' },
  { es: 'sol', hy: 'արև', emoji: '☀️' },
];

/** Word building: unscramble the letters. */
export const WORDS: { word: string; hint: Bi; emoji: string }[] = [
  { word: 'GOL', hint: b('Cuando el balón entra en la portería.', 'Երբ գնդակը մտնում է դարպաս։'), emoji: '⚽' },
  { word: 'REY', hint: b('La pieza más importante del ajedrez.', 'Շախմատի ամենակարևոր խաղաքարը։'), emoji: '♔' },
  { word: 'COPA', hint: b('Trofeo para el campeón.', 'Գավաթ չեմպիոնի համար։'), emoji: '🏆' },
  { word: 'TORRE', hint: b('Pieza que va en línea recta.', 'Խաղաքար, որը գնում է ուղիղ գծով։'), emoji: '♖' },
  { word: 'EQUIPO', hint: b('Grupo de jugadores.', 'Խաղացողների խումբ։'), emoji: '👥' },
  { word: 'CAMPEÓN', hint: b('El que gana el torneo.', 'Նա, ով հաղթում է մրցաշարում։'), emoji: '🥇' },
  { word: 'TABLERO', hint: b('Tiene 64 casillas.', 'Ունի 64 վանդակ։'), emoji: '🏁' },
  { word: 'AMIGO', hint: b('Persona a quien quieres mucho.', 'Մարդ, ում շատ ես սիրում։'), emoji: '🤝' },
  { word: 'ESCUELA', hint: b('Lugar donde aprendes.', 'Վայր, որտեղ սովորում ես։'), emoji: '🏫' },
  { word: 'DAMA', hint: b('La pieza más poderosa.', 'Ամենաուժեղ խաղաքարը։'), emoji: '♕' },
];

/** El millonario: 15 questions in increasing difficulty. */
export const MILLION: Q[] = [
  { q: b('¿De qué color es la nieve?', 'Ի՞նչ գույնի է ձյունը։'), options: [b('Blanca', 'Սպիտակ'), b('Verde', 'Կանաչ'), b('Roja', 'Կարմիր'), b('Negra', 'Սև')], correct: 0 },
  { q: b('¿Cuántas patas tiene un perro?', 'Քանի՞ թաթ ունի շունը։'), options: [n(2), n(4), n(6), n(8)], correct: 1 },
  { q: b('¿Qué número viene después del diecinueve?', 'Ո՞ր թիվն է գալիս տասնինից հետո։'), options: [b('dieciocho', 'տասնութ'), b('veinte', 'քսան'), b('veintiuno', 'քսանմեկ'), b('treinta', 'երեսուն')], correct: 1 },
  { q: b('¿Qué pieza de ajedrez salta sobre las demás?', 'Շախմատի ո՞ր խաղաքարն է թռչում մյուսների վրայով։'), options: [b('La torre', 'Նավակը'), b('El caballo', 'Ձին'), b('El rey', 'Արքան'), b('El peón', 'Զինվորը')], correct: 1 },
  { q: b('¿Cuál es el plural de «el balón»?', 'Ո՞րն է «el balón»-ի հոգնակին։'), options: [b('los balón', 'los balón'), b('los balones', 'los balones'), b('las balones', 'las balones'), b('los balóns', 'los balóns')], correct: 1 },
  { q: b('¿Cuántos días tiene una semana?', 'Քանի՞ օր ունի շաբաթը։'), options: [n(5), n(6), n(7), n(8)], correct: 2 },
  { q: b('¿Qué planeta es conocido como el planeta rojo?', 'Ո՞ր մոլորակն է հայտնի որպես կարմիր մոլորակ։'), options: [b('Venus', 'Վեներա'), b('Marte', 'Մարս'), b('Júpiter', 'Յուպիտեր'), b('Saturno', 'Սատուրն')], correct: 1 },
  { q: b('Completa: «Ayer yo ___ al parque».', 'Լրացրու․ «Երեկ ես ___ այգի»։'), options: [b('voy', 'voy'), b('fui', 'fui'), b('iré', 'iré'), b('vaya', 'vaya')], correct: 1 },
  { q: b('¿Cuál es el resultado de 12 × 12?', 'Ո՞րն է 12 × 12-ի արդյունքը։'), options: [n(124), n(144), n(132), n(154)], correct: 1 },
  { q: b('¿En qué año empezó el siglo XXI?', 'Ո՞ր տարում սկսվեց XXI դարը։'), options: [n(1999), n(2000), n(2001), n(2010)], correct: 2 },
  { q: b('¿Qué significa «estar en las nubes»?', 'Ի՞նչ է նշանակում «estar en las nubes» (ամպերի մեջ լինել)։'), options: [b('Estar distraído', 'Ցրված լինել'), b('Estar muy alto', 'Շատ բարձր լինել'), b('Estar cansado', 'Հոգնած լինել'), b('Estar mojado', 'Թաց լինել')], correct: 0 },
  { q: b('¿Cuál es el gas que respiramos para vivir?', 'Ո՞ր գազն ենք շնչում ապրելու համար։'), options: [b('Oxígeno', 'Թթվածին'), b('Helio', 'Հելիում'), b('Hidrógeno', 'Ջրածին'), b('Nitrógeno', 'Ազոտ')], correct: 0 },
  { q: b('¿Cómo se llama el empate por falta de movimientos sin jaque?', 'Ինչպե՞ս է կոչվում ոչ-ոքին, երբ քայլեր չկան, բայց շախ չկա։'), options: [b('Rey ahogado', 'Պատ'), b('Jaque mate', 'Մատ'), b('Enroque', 'Փոխատեղում'), b('Gambito', 'Գամբիտ')], correct: 0 },
  { q: b('¿Quién escribió «Don Quijote de la Mancha»?', 'Ո՞վ է գրել «Դոն Կիխոտ Լամանչացին»։'), options: [b('Miguel de Cervantes', 'Միգել դե Սերվանտես'), b('Lope de Vega', 'Լոպե դե Վեգա'), b('Federico García Lorca', 'Ֆեդերիկո Գարսիա Լորկա'), b('Pablo Neruda', 'Պաբլո Ներուդա')], correct: 0 },
  { q: b('¿Qué alfabeto creó Mesrop Mashtots en el año 405?', 'Ո՞ր այբուբենն է ստեղծել Մեսրոպ Մաշտոցը 405 թվականին։'), options: [b('El alfabeto armenio', 'Հայոց այբուբենը'), b('El alfabeto griego', 'Հունական այբուբենը'), b('El alfabeto latino', 'Լատինական այբուբենը'), b('El alfabeto cirílico', 'Կիրիլյան այբուբենը')], correct: 0 },
];

/** Pasapalabra rosco: one definition per letter. */
export const ROSCO: { letter: string; mode: 'empieza' | 'contiene'; def: Bi; answer: string }[] = [
  { letter: 'A', mode: 'empieza', def: b('Pieza de ajedrez que se mueve en diagonal.', 'Շախմատի խաղաքար, որը շարժվում է անկյունագծով։'), answer: 'alfil' },
  { letter: 'B', mode: 'empieza', def: b('Objeto redondo con el que se juega al fútbol.', 'Կլոր առարկա, որով ֆուտբոլ են խաղում։'), answer: 'balón' },
  { letter: 'C', mode: 'empieza', def: b('Pieza de ajedrez que salta en forma de L.', 'Շախմատի խաղաքար, որը թռչում է L ձևով։'), answer: 'caballo' },
  { letter: 'D', mode: 'empieza', def: b('La pieza más poderosa del ajedrez.', 'Շախմատի ամենաուժեղ խաղաքարը։'), answer: 'dama' },
  { letter: 'E', mode: 'empieza', def: b('Movimiento especial del rey y la torre.', 'Արքայի և նավակի հատուկ քայլը։'), answer: 'enroque' },
  { letter: 'F', mode: 'empieza', def: b('Deporte con once jugadores y un balón.', 'Մարզաձև՝ տասնմեկ խաղացողով և գնդակով։'), answer: 'fútbol' },
  { letter: 'G', mode: 'empieza', def: b('Lo que marcas cuando el balón entra en la portería.', 'Այն, ինչ խփում ես, երբ գնդակը մտնում է դարպաս։'), answer: 'gol' },
  { letter: 'H', mode: 'empieza', def: b('Ataque doble, típico del caballo.', 'Կրկնակի հարված, բնորոշ ձիուն։'), answer: 'horquilla' },
  { letter: 'I', mode: 'empieza', def: b('Lengua que se habla en Inglaterra.', 'Լեզու, որով խոսում են Անգլիայում։'), answer: 'inglés' },
  { letter: 'J', mode: 'empieza', def: b('Ataque al rey en ajedrez.', 'Հարձակում արքայի վրա շախմատում։'), answer: 'jaque' },
  { letter: 'L', mode: 'empieza', def: b('Lo que haces con un libro.', 'Այն, ինչ անում ես գրքի հետ։'), answer: 'leer' },
  { letter: 'M', mode: 'empieza', def: b('Jaque sin salida que termina la partida.', 'Ելք չունեցող շախ, որն ավարտում է պարտիան։'), answer: 'mate' },
  { letter: 'N', mode: 'empieza', def: b('Color del rey negro… y de la noche.', 'Սև արքայի և գիշերվա գույնը։'), answer: 'negro' },
  { letter: 'Ñ', mode: 'contiene', def: b('Contiene la Ñ: país donde se habla español y cuya capital es Madrid.', 'Պարունակում է Ñ․ երկիր, որտեղ խոսում են իսպաներեն, և որի մայրաքաղաքը Մադրիդն է։'), answer: 'españa' },
  { letter: 'O', mode: 'empieza', def: b('Ave del famoso juego de mesa con 63 casillas.', 'Թռչուն 63 վանդակով հայտնի սեղանի խաղից։'), answer: 'oca' },
  { letter: 'P', mode: 'empieza', def: b('Pieza más pequeña del ajedrez.', 'Շախմատի ամենափոքր խաղաքարը։'), answer: 'peón' },
  { letter: 'Q', mode: 'empieza', def: b('Producto lácteo amarillo, muy rico.', 'Դեղին, շատ համեղ կաթնամթերք։'), answer: 'queso' },
  { letter: 'R', mode: 'empieza', def: b('Pieza que hay que proteger siempre.', 'Խաղաքար, որը միշտ պետք է պաշտպանել։'), answer: 'rey' },
  { letter: 'S', mode: 'empieza', def: b('Defensa de ajedrez que empieza con 1.e4 c5.', 'Շախմատային պաշտպանություն, որը սկսվում է 1.e4 c5-ով։'), answer: 'siciliana' },
  { letter: 'T', mode: 'empieza', def: b('Empate en ajedrez.', 'Ոչ-ոքի շախմատում։'), answer: 'tablas' },
  { letter: 'U', mode: 'empieza', def: b('El número 1 en español.', 'Թիվ 1-ը իսպաներենով։'), answer: 'uno' },
  { letter: 'V', mode: 'empieza', def: b('Lo contrario de derrota.', 'Պարտության հակառակը։'), answer: 'victoria' },
  { letter: 'X', mode: 'contiene', def: b('Contiene la X: prueba en la escuela para ver lo que sabes.', 'Պարունակում է X․ ստուգում դպրոցում՝ տեսնելու, թե ինչ գիտես։'), answer: 'examen' },
  { letter: 'Y', mode: 'contiene', def: b('Contiene la Y: el día anterior a hoy.', 'Պարունակում է Y․ այսօրվան նախորդող օրը։'), answer: 'ayer' },
  { letter: 'Z', mode: 'empieza', def: b('Calzado que usas para correr.', 'Կոշիկ, որը հագնում ես վազելու համար։'), answer: 'zapatilla' },
];
