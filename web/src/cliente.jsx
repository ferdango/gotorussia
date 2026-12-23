import { hydrateRoot, createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import './sitio.css';

const raiz = document.getElementById('raiz'), { ruta, idioma } = raiz.dataset;
if (ruta !== undefined && raiz.firstChild) hydrateRoot(raiz, <App ruta={ruta} idioma={idioma} />);
else createRoot(raiz).render(<App ruta={location.pathname.slice(import.meta.env.BASE_URL.length).replace(/\/$/, '')} idioma="es" />);   // npm run dev
