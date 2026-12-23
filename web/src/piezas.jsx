import { useEffect, useRef } from 'react';
import { CONFIG, cotizar, diasDe, sumarDias } from './catalogo.js';
import { escena } from './tejido.js';
import { base } from './base.js';
import { useIdioma } from './idioma.jsx';

export function Escena({ nombre }) {
  const ref = useRef(null);
  useEffect(() => { escena(ref.current, nombre); }, [nombre]);
  return <canvas ref={ref} width="400" height="336" aria-hidden="true" />;
}

export function Duracion({ p }) {
  const { dias, noches } = useIdioma();
  return <>{dias(diasDe(p))}{p.noches ? ' · ' + noches(p.noches) : ''}</>;
}

export function Fichas({ lista, fecha = '', extra = '' }) {
  const { L, T, usd, ruta } = useIdioma();
  return <div className="rejilla">{lista.map(p => {
    const v = cotizar(p, { fecha, viajeros: 2 }).porPersona;
    return <a className="ficha" key={p.id} href={`${base}paquete/${p.id}/${extra}`}><Escena nombre={p.escena} /><div>
      <h3>{T(p.nombre)}</h3>
      <p className="meta">{ruta(p)} · <Duracion p={p} /></p>
      <p>{T(p.corto)}</p>
      <p className="precio"><b>{usd(v)}</b><span>{fecha ? L('por persona', 'за человека') : L('por persona, desde', 'за человека, от')}</span></p>
      <p className="separa">{L(`Separas con ${usd(v * CONFIG.anticipo)} (${CONFIG.anticipo * 100} %) y pagas el resto ${CONFIG.saldoDias} días antes de salir.`, `Бронь — ${usd(v * CONFIG.anticipo)} (${CONFIG.anticipo * 100} %), остаток за ${CONFIG.saldoDias} дней до вылета.`)}</p>
    </div></a>;
  })}</div>;
}

export const Linea = ({ a, b, total }) => <div className={total ? 'linea total' : 'linea'}><span>{a}</span><span>{b}</span></div>;

export function Desglose({ c }) {
  const { L, usd, linea } = useIdioma();
  return <>{c.lineas.map(l => <Linea key={l.clave} a={linea(l)} b={usd(l.total)} />)}<Linea total a={L('Total', 'Итого')} b={usd(c.total)} /></>;
}

export function Partes({ c, fecha }) {
  const { L, usd, fechaLarga } = useIdioma(), d = CONFIG.saldoDias;
  return <div className="partes"><p>{L('Puedes pagarlo en dos partes', 'Можно оплатить в два этапа')}</p>
    <Linea a={`${L('Al confirmar', 'После подтверждения')} (${CONFIG.anticipo * 100} %)`} b={usd(c.anticipo)} />
    <Linea a={fecha ? `${L('Hasta el', 'До')} ${fechaLarga(sumarDias(fecha, -d))}` : L(`${d} días antes de salir`, `За ${d} дней до вылета`)} b={usd(c.total - c.anticipo)} />
  </div>;
}

export const Campo = ({ texto, className = '', children }) => <label className={'campo ' + className}><span>{texto}</span>{children}</label>;
export const Viajeros = ({ valor, alCambiar, ...r }) => <select value={valor} onChange={e => alCambiar(+e.target.value)} {...r}>{Array.from({ length: CONFIG.maxViajeros }, (_, i) => <option key={i}>{i + 1}</option>)}</select>;
export const nViajeros = v => Math.min(Math.max(parseInt(v) || 2, 1), CONFIG.maxViajeros);
