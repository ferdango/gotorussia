// Secciones para descubrir viajes. Todo sale del catálogo: sin urgencias, opiniones ni rebajas que no existan.
import { useEffect, useMemo, useState } from 'react';
import { CONFIG, DESTINOS, PAQUETES, cotizar, paquete, preciosPorMes } from './catalogo.js';
import { base, borrar, sacarJson } from './base.js';
import { useIdioma } from './idioma.jsx';
import { Escena, Fichas } from './piezas.jsx';

const desde = l => Math.min(...l.map(p => cotizar(p, { viajeros: 2 }).porPersona));

export function Beneficios() {
  const { L } = useIdioma(), s = CONFIG.anticipo * 100;
  return <ul className="beneficios">{[
    [L('Reserva sin pagar', 'Бронь без оплаты'), L('Pagas cuando confirmamos vuelo y hotel', 'Оплата после подтверждения рейса и отеля')],
    [L(`Separa con el ${s} %`, `Предоплата ${s} %`), L(`El resto, ${CONFIG.saldoDias} días antes de salir`, `Остаток — за ${CONFIG.saldoDias} дней до вылета`)],
    [L('Precio con vuelo', 'Цена с перелётом'), L('Ves el total antes de dejar tus datos', 'Полная сумма видна до ввода данных')],
    [L('Español y ruso', 'Испанский и русский'), L('Te ayudamos antes y durante el viaje', 'Помогаем до поездки и в пути')],
  ].map(([a, b]) => <li key={a}><b>{a}</b><span>{b}</span></li>)}</ul>;
}

export function Vistos() {
  const { L } = useIdioma(), [l, poner] = useState([]);
  useEffect(() => { const v = sacarJson('vistos'); if (Array.isArray(v)) poner(v.map(paquete).filter(Boolean)); }, []);
  if (l.length < 2) return null;
  return <section className="banda corta"><div className="titulo"><h2>{L('Vistos recientemente', 'Вы недавно смотрели')}</h2><button className="quitar" onClick={() => { borrar('vistos'); poner([]); }}>{L('Borrar la lista', 'Очистить список')}</button></div><Fichas lista={l} tira /></section>;
}

export function Destinos() {
  const { L, T, usd } = useIdioma();
  return <section className="banda"><h2>{L('Explora por destino', 'Выберите направление')}</h2>
    <div className="tira destinos">{DESTINOS.map(d => { const l = PAQUETES.filter(p => d.en.includes(p.id)); return <a key={d.id} href={`${base}paquetes/?destino=${d.id}`}><Escena nombre={d.escena} /><b>{T(d)}</b><span>{L('desde', 'от')} {usd(desde(l))}</span></a>; })}</div></section>;
}

/** El mes más barato entre los paquetes del tipo elegido arriba. */
export function Cuando({ lista, ruta, titulo }) {
  const { L, usd, mes, listo } = useIdioma();
  const meses = useMemo(() => {
    if (!listo) return Array.from({ length: 12 }, (_, i) => ({ mes: String(i) }));
    const t = lista.map(preciosPorMes); return t[0].map((x, i) => ({ mes: x.mes, precio: Math.min(...t.map(m => m[i].precio || Infinity)) }));
  }, [listo, ruta]);
  const min = Math.min(...meses.map(m => m.precio || Infinity)), topes = [2000, 3000, 4000, 5000];
  return <section className="banda cuando"><h2>{L('Cuándo sale más barato', 'Когда дешевле')}</h2>
    <p className="suave">{titulo}. {L('Precio más bajo por persona cada mes. En amarillo, los meses más caros.', 'Минимальная цена за человека по месяцам. Жёлтым отмечены более дорогие.')}</p>
    <div className="meses">{meses.map(m => (listo ? <a key={m.mes} className={m.precio > min ? 'alta' : ''} href={`${base}paquetes/?ruta=${ruta}&mes=${m.mes}`}><span>{mes(+m.mes.slice(5))} {m.mes.slice(0, 4)}</span><b>{usd(m.precio)}</b></a> : <a key={m.mes}>&nbsp;</a>))}</div>
    <h3 className="aire1">{L('O busca según tu presupuesto por persona', 'Или по бюджету на человека')}</h3>
    <div className="chips">{topes.map(t => <a key={t} href={`${base}paquetes/?hasta=${t}`}>{L('Hasta', 'До')} {usd(t)} ({PAQUETES.filter(p => desde([p]) <= t).length})</a>)}</div></section>;
}
