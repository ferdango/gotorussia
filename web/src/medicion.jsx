import { useEffect, useRef, useState } from 'react';
import { CONFIG } from './catalogo.js';
import { guardar, sacar } from './base.js';
import { useIdioma } from './idioma.jsx';

// Solo con ID configurado y permiso del visitante; nunca se envían nombres ni contactos.
const ID = CONFIG.analitica;
let midiendo = false;
const espera = [];   // lo ocurrido en esta página antes de dar permiso; si no lo da, se pierde
export const medir = (evento, datos = {}) => { if (midiendo) window.gtag('event', evento, datos); else if (ID) espera.push([evento, datos]); };

function activar(idioma) {
  if (midiendo) return; midiendo = true;
  window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('js', new Date()); window.gtag('config', ID, { idioma });
  espera.splice(0).forEach(e => medir(...e));
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID) }));
}
function rechazar() {
  for (const c of document.cookie.split('; ')) if (c.startsWith('_ga')) for (const d of ['', ...location.hostname.split('.').map((_, i, a) => ';domain=.' + a.slice(i).join('.'))]) document.cookie = c.split('=')[0] + '=;max-age=0;path=/' + d;
  if (midiendo) location.reload();
}

export function Permiso() {
  const { L, idioma } = useIdioma(), [abierto, abrir] = useState(false), caja = useRef(null);
  useEffect(() => {
    if (!ID) return;
    const p = sacar('medicion'); if (p === 'si') activar(document.documentElement.lang); else abrir(p !== 'no');
    const f = () => { abrir(true); requestAnimationFrame(() => caja.current?.querySelector('button').focus()); };
    addEventListener('cambiar-permiso', f); return () => removeEventListener('cambiar-permiso', f);
  }, []);
  if (!abierto) return null;
  const elegir = v => { guardar('medicion', v); abrir(false); if (v === 'si') activar(idioma); else rechazar(); };
  return <section className="permiso" aria-label="Cookies" ref={caja}>
    <p>{L('¿Nos dejas medir tus visitas? Usamos Google Analytics para saber qué viajes interesan. No le enviamos tu nombre ni tus datos de contacto.', 'Можно ли измерять посещения сайта? Мы используем Google Analytics, чтобы понять, какие поездки вас интересуют. Имя и контакты туда не передаются.')}</p>
    <div className="acciones"><button className="boton" onClick={() => elegir('no')}>{L('No permitir', 'Не разрешать')}</button><button className="boton" onClick={() => elegir('si')}>{L('Permitir', 'Разрешить')}</button></div>
  </section>;
}
export const CambiarPermiso = () => ID ? <p><button className="boton" onClick={() => dispatchEvent(new Event('cambiar-permiso'))}>Cambiar mi permiso de medición</button></p> : null;
