import { lazy, Suspense, useEffect, useState } from 'react';
import { TranslateProvider } from './i18n/T';
import { Toasts } from './components/ui';
import Home from './screens/Home';
import Menu from './screens/Menu';

const screens = {
  academy: lazy(() => import('./screens/Academy')),
  training: lazy(() => import('./screens/Training')),
  tournament: lazy(() => import('./screens/Tournament')),
  cristiano: lazy(() => import('./screens/VsCristiano')),
  freeplay: lazy(() => import('./screens/FreePlay')),
  laser: lazy(() => import('./games/Laser')),
  parchis: lazy(() => import('./games/Parchis')),
  ludo: lazy(() => import('./games/Ludo')),
  damas: lazy(() => import('./games/Damas')),
  domino: lazy(() => import('./games/Domino')),
  oca: lazy(() => import('./games/Oca')),
  desafio: lazy(() => import('./brain/Desafio')),
  pasapalabra: lazy(() => import('./brain/Pasapalabra')),
  millonario: lazy(() => import('./brain/Millonario')),
  espanol: lazy(() => import('./brain/Espanol')),
  trofeos: lazy(() => import('./screens/Trophies')),
  progreso: lazy(() => import('./screens/Progress')),
} as const;

export type ScreenId = 'home' | 'menu' | keyof typeof screens;

function readHash(): ScreenId {
  const h = location.hash.replace('#/', '').replace('#', '') as ScreenId;
  return h === 'home' || h === 'menu' || h in screens ? h : 'home';
}

export default function App() {
  const [screen, setScreen] = useState<ScreenId>(readHash);
  useEffect(() => {
    const on = () => setScreen(readHash());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const go = (s: ScreenId) => {
    location.hash = '#/' + s;
    window.scrollTo(0, 0);
  };
  const back = () => go('menu');

  let content;
  if (screen === 'home') content = <Home onStart={() => go('menu')} />;
  else if (screen === 'menu') content = <Menu go={go} onHome={() => go('home')} />;
  else {
    const S = screens[screen];
    content = <S onBack={back} go={go} />;
  }
  return (
    <TranslateProvider>
      <Suspense fallback={<div className="loading-screen"><div className="spinner" />RAZ 7</div>}>{content}</Suspense>
      <Toasts />
    </TranslateProvider>
  );
}
