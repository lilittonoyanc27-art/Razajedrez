import type { ScreenId } from '../App';
import { T } from '../i18n/T';
import { TopBar } from '../components/ui';
import { sfx } from '../lib/audio';

const ITEMS: { id: ScreenId; es: string; hy: string; icon: string; desc: { es: string; hy: string }; big?: boolean }[] = [
  { id: 'academy', es: 'Academia de ajedrez', hy: 'Շախմատի ակադեմիա', icon: '🎓', big: true, desc: { es: '15 lecciones desde cero', hy: '15 դաս՝ զրոյից' } },
  { id: 'training', es: 'Entrenamiento', hy: 'Մարզում', icon: '🧩', big: true, desc: { es: 'Más de 100 problemas', hy: 'Ավելի քան 100 խնդիր' } },
  { id: 'tournament', es: 'Gran Torneo de Campeones', hy: 'Չեմպիոնների մեծ մրցաշար', icon: '🏆', big: true, desc: { es: 'Seis etapas hasta CR7', hy: 'Վեց փուլ՝ մինչև CR7' } },
  { id: 'cristiano', es: 'Juega contra Cristiano', hy: 'Խաղա Կրիշտիանուի դեմ', icon: '⚽', big: true, desc: { es: 'Partida contra CR7', hy: 'Պարտիա CR7-ի դեմ' } },
  { id: 'freeplay', es: 'Partida libre', hy: 'Ազատ պարտիա', icon: '♟️', desc: { es: 'Contra la máquina o entre dos', hy: 'Համակարգչի դեմ կամ երկուսով' } },
  { id: 'laser', es: 'Láser 3D', hy: 'Լազեր 3D', icon: '🎯', desc: { es: 'Dispara a la respuesta correcta', hy: 'Կրակիր ճիշտ պատասխանին' } },
  { id: 'parchis', es: 'Parchís', hy: 'Պարչիս', icon: '🎲', desc: { es: 'El clásico español', hy: 'Իսպանական դասական խաղ' } },
  { id: 'ludo', es: 'Ludo', hy: 'Լուդո', icon: '🔴', desc: { es: 'Carrera de fichas', hy: 'Խաղաքարերի մրցավազք' } },
  { id: 'damas', es: 'Las damas', hy: 'Շաշկի', icon: '⚫', desc: { es: 'Damas españolas en 3D', hy: 'Իսպանական շաշկի 3D-ով' } },
  { id: 'domino', es: 'Dominó', hy: 'Դոմինո', icon: '🁫', desc: { es: 'Fichas y puntos', hy: 'Քարեր և միավորներ' } },
  { id: 'oca', es: 'La oca', hy: 'Սագի խաղ', icon: '🪿', desc: { es: 'De oca a oca', hy: 'Սագից սագ' } },
  { id: 'desafio', es: 'Desafío intelectual', hy: 'Ինտելեկտուալ մրցույթ', icon: '🧠', desc: { es: '15 mini-juegos', hy: '15 մինի-խաղ' } },
  { id: 'pasapalabra', es: 'Pasapalabra', hy: 'Պասապալաբրա', icon: '🔤', desc: { es: 'El rosco de letras', hy: 'Տառերի շրջան' } },
  { id: 'millonario', es: 'El millonario', hy: 'Միլիոնատերը', icon: '💰', desc: { es: '15 preguntas', hy: '15 հարց' } },
  { id: 'espanol', es: 'Aula de español', hy: 'Իսպաներենի դասարան', icon: '🇪🇸', desc: { es: 'Gramática y voz', hy: 'Քերականություն և ձայն' } },
  { id: 'trofeos', es: 'Mis trofeos', hy: 'Իմ գավաթները', icon: '🥇', desc: { es: 'Copas y medallas', hy: 'Գավաթներ և մեդալներ' } },
  { id: 'progreso', es: 'Mi progreso', hy: 'Իմ առաջընթացը', icon: '📈', desc: { es: 'Estadísticas', hy: 'Վիճակագրություն' } },
];

export default function Menu({ go, onHome }: { go: (s: ScreenId) => void; onHome: () => void }) {
  return (
    <div className="screen menu">
      <TopBar title={{ es: 'Menú principal', hy: 'Գլխավոր մենյու' }} onBack={onHome} />
      <div className="menu-grid">
        {ITEMS.map((it, i) => (
          <button
            key={it.id}
            className={'menu-card' + (it.big ? ' big' : '')}
            style={{ animationDelay: i * 0.03 + 's' }}
            onClick={() => {
              sfx.click();
              go(it.id);
            }}
          >
            <span className="menu-icon">{it.icon}</span>
            <span className="menu-title"><T es={it.es} hy={it.hy} /></span>
            <span className="menu-desc"><T t={it.desc} /></span>
          </button>
        ))}
      </div>
      <p className="hint-line center">
        <T es="Consejo: mantén pulsado cualquier texto o activa ES→HY para ver la traducción." hy="Խորհուրդ․ երկար սեղմիր ցանկացած տեքստի վրա կամ միացրու ES→HY՝ թարգմանությունը տեսնելու համար։" />
      </p>
    </div>
  );
}
