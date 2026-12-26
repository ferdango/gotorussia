import { cloneElement, useEffect, useId, useRef } from 'react';
import { CONFIG, cotizar, diasDe, sumarDias } from './catalogo.js';
import { escena } from './tejido.js';
import { base } from './base.js';
import { useIdioma } from './idioma.jsx';
import { alternarFavorito, useCuenta } from './cuenta.js';
import { medir } from './medicion.jsx';
import { avisar } from './aviso.jsx';

export function Escena({ nombre }) {
  const ref = useRef(null);
  useEffect(() => { escena(ref.current, nombre); }, [nombre]);
  return <canvas ref={ref} width="400" height="336" aria-hidden="true" />;
}

export function Duracion({ p }) {
  const { dias, noches } = useIdioma();
  return <>{dias(diasDe(p))}{p.noches ? ' · ' + noches(p.noches) : ''}</>;
}

export function Favorito({ p, cuenta, conTexto }) {
  const { L, T } = useIdioma(), si = !!cuenta?.favoritos.includes(p.id);
  const alternar = () => alternarFavorito(p.id).catch(() => {});
  const pulsar = () => {
    alternar(); if (!si) medir('guardar_favorito', { paquete: p.id });
    avisar(si ? { texto: L('Quitado de favoritos.', 'Удалено из избранного.'), accion: L('Deshacer', 'Вернуть'), alPulsar: alternar } : { texto: L('Guardado en favoritos.', 'Добавлено в избранное.'), accion: L('Ver favoritos', 'Открыть'), href: base + 'mi-cuenta/#favoritos' });
  };
  return <button type="button" className={conTexto ? 'favorito texto' : 'favorito'} aria-pressed={si} aria-label={conTexto ? undefined : `${L('Guardar en favoritos', 'В избранное')}: ${T(p.nombre)}`} onClick={pulsar}>
    <svg viewBox="0 0 11 10" aria-hidden="true"><path d="M1 1h1V0h2v1h1v1h1V1h1V0h2v1h1v1h1v3h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V2h1z" /></svg>{conTexto && (si ? L('Guardado en favoritos', 'В избранном') : L('Guardar en favoritos', 'В избранное'))}</button>;
}

export function Fichas({ lista, fecha: fija = '', fechaDe, extra = '' }) {
  const { L, T, usd, ruta } = useIdioma(), cuenta = useCuenta();
  return <div className="rejilla">{lista.map(p => {
    const fecha = fechaDe ? fechaDe(p) : fija, cola = fechaDe && fecha ? '?fecha=' + fecha : extra, v = cotizar(p, { fecha, viajeros: 2 }).porPersona;
    return <div className="caja" key={p.id}><a className="ficha" href={`${base}paquete/${p.id}/${cola}`}><Escena nombre={p.escena} /><div>
      <h3>{T(p.nombre)}</h3>
      <p className="meta">{ruta(p)} · <Duracion p={p} /></p>
      <p>{T(p.corto)}</p>
      <p className="precio"><b>{usd(v)}</b><span>{fecha ? L('por persona', 'за человека') : L('por persona, desde', 'за человека, от')}</span></p>
      <p className="separa">{L(`Separas con ${usd(v * CONFIG.anticipo)} (${CONFIG.anticipo * 100} %) y pagas el resto ${CONFIG.saldoDias} días antes de salir.`, `Бронь — ${usd(v * CONFIG.anticipo)} (${CONFIG.anticipo * 100} %), остаток за ${CONFIG.saldoDias} дней до вылета.`)}</p>
    </div></a><Favorito p={p} cuenta={cuenta} /></div>;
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

/** Con falta, el mensaje queda junto al campo y unido a él para lectores de pantalla. */
export function Campo({ texto, className = '', falta, children }) {
  const id = useId();
  return <div className={'campo ' + className}><label><span>{texto}</span>{falta ? cloneElement(children, { 'aria-invalid': true, 'aria-describedby': id }) : children}</label>{falta && <p className="falta" id={id}>{falta}</p>}</div>;
}
export const Viajeros = ({ valor, alCambiar, ...r }) => <select value={valor} onChange={e => alCambiar(+e.target.value)} {...r}>{Array.from({ length: CONFIG.maxViajeros }, (_, i) => <option key={i}>{i + 1}</option>)}</select>;
export const nViajeros = v => Math.min(Math.max(parseInt(v) || 2, 1), CONFIG.maxViajeros);
