import { useEffect, useMemo, useState } from 'react';
import { DESTINOS, PAQUETES, cotizar, diasDe, fechaMinima, problemaFecha, sumarDias } from '../catalogo.js';
import { parametro } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { Campo, Fichas, Viajeros, nViajeros } from '../piezas.jsx';

const LARGOS = { corto: [0, 8], medio: [9, 12], largo: [13, 99] };
/** Primera fecha que se vende en ese mes para ese paquete, o ''. */
const enMes = (p, mes) => { const min = fechaMinima(), f = min.startsWith(mes) ? min : mes + '-01'; return problemaFecha(p, f) ? '' : f; };

const TOPES = ['2000', '3000', '4000', '5000'];

export function Paquetes() {
  const { L, T, usd, listo, mes: nombreMes, idioma } = useIdioma(), [q, poner] = useState({ ruta: '', mes: '', largo: '', orden: 'precio', destino: '', hasta: '', viajeros: 2 }), [abierto, abrir] = useState(false);
  const rutas = { '': L('Todos', 'Все'), lima: L('Ida y vuelta desde Lima', 'Туда и обратно из Лимы'), moscu: L('Ida y vuelta desde Moscú', 'Туда и обратно из Москвы'), ida: L('Solo ida a Rusia', 'Только в Россию'), vuelta: L('Solo vuelta al Perú', 'Только в Перу') };
  const deRuta = p => (p.tipo !== 'idavuelta' ? p.tipo : p.origen === 'LIM' ? 'lima' : 'moscu');
  useEffect(() => { const x = {}, h = location.hash.slice(1); for (const k of ['ruta', 'mes', 'largo', 'orden', 'destino', 'hasta', 'viajeros']) if (parametro(k)) x[k] = parametro(k); if (h && rutas[h]) x.ruta = h; if (!rutas[x.ruta]) delete x.ruta; if (!/^\d{4}-\d\d$/.test(x.mes)) delete x.mes; if (!LARGOS[x.largo]) delete x.largo; if (!['precio', 'corto', 'largo'].includes(x.orden)) delete x.orden; if (!DESTINOS.some(d => d.id === x.destino)) delete x.destino; if (!TOPES.includes(x.hasta)) delete x.hasta; if (x.viajeros) x.viajeros = nViajeros(x.viajeros); poner(o => ({ ...o, ...x })); }, []);
  const cambiar = x => { const n = { ...q, ...x }; poner(n); const s = new URLSearchParams(Object.entries(n).filter(([k, v]) => v && !(k === 'orden' && v === 'precio') && !(k === 'viajeros' && v === 2))).toString(); history.replaceState(history.state, '', s ? '?' + s : location.pathname); };
  const meses = useMemo(() => (listo ? Array.from({ length: 12 }, (_, i) => { const m = fechaMinima(); return new Date(Date.UTC(+m.slice(0, 4), +m.slice(5, 7) - 1 + i, 1)).toISOString().slice(0, 7); }) : []), [listo]);
  const precio = p => cotizar(p, { fecha: q.mes && listo ? enMes(p, q.mes) : '', viajeros: 2 }).porPersona, [min, max] = LARGOS[q.largo] || [0, 99];
  const lista = PAQUETES.filter(p => (!q.ruta || deRuta(p) === q.ruta) && diasDe(p) >= min && diasDe(p) <= max && (!q.mes || !listo || enMes(p, q.mes)) && (!q.destino || DESTINOS.find(d => d.id === q.destino).en.includes(p.id)) && (!q.hasta || precio(p) <= +q.hasta))
    .sort((a, b) => (q.orden === 'precio' ? precio(a) - precio(b) : (a.noches - b.noches) * (q.orden === 'corto' ? 1 : -1)));
  const n = lista.length, a = n % 10, cuantos = idioma === 'ru' ? `${n} ${a === 1 && n !== 11 ? 'пакет' : a > 1 && a < 5 && (n < 12 || n > 14) ? 'пакета' : 'пакетов'}` : `${n} ${n === 1 ? 'paquete' : 'paquetes'}`;
  const puestos = ['mes', 'largo', 'destino', 'hasta'].filter(k => q[k]).length;
  return <div className="banda"><h1>{L('Todos los paquetes', 'Все пакеты')}</h1>
    <p>{L('Precio por persona en habitación doble, con vuelo.', 'Цена за человека в двухместном номере, с перелётом.')}</p>
    <div className="chips" role="group" aria-label={L('Tipo de viaje', 'Тип поездки')}>{Object.entries(rutas).map(([k, t]) => <button key={k} aria-pressed={q.ruta === k} onClick={() => cambiar({ ruta: k })}>{t}</button>)}</div>
    <button type="button" className="boton claro verFiltros" aria-expanded={abierto} aria-controls="filtros" onClick={() => abrir(!abierto)}>{L('Filtrar y ordenar', 'Фильтры и сортировка')}{puestos > 0 && ` (${puestos})`}</button>
    <div className={abierto ? 'filtros abierto' : 'filtros'} id="filtros"><Campo texto={L('Destino', 'Направление')}><select value={q.destino} onChange={e => cambiar({ destino: e.target.value })}><option value="">{L('Todos', 'Все')}</option>{DESTINOS.map(d => <option key={d.id} value={d.id}>{T(d)}</option>)}</select></Campo>
      <Campo texto={L('Mes de salida', 'Месяц вылета')}><select value={q.mes} onChange={e => cambiar({ mes: e.target.value })}><option value="">{L('Cualquiera', 'Любой')}</option>{meses.map(m => <option key={m} value={m}>{nombreMes(+m.slice(5))} {m.slice(0, 4)}</option>)}</select></Campo>
      <Campo texto={L('Duración', 'Длительность')}><select value={q.largo} onChange={e => cambiar({ largo: e.target.value })}><option value="">{L('Cualquiera', 'Любая')}</option><option value="corto">{L('Hasta 8 días', 'До 8 дней')}</option><option value="medio">{L('De 9 a 12 días', '9–12 дней')}</option><option value="largo">{L('13 días o más', 'От 13 дней')}</option></select></Campo>
      <Campo texto={L('Precio por persona', 'Цена за человека')}><select value={q.hasta} onChange={e => cambiar({ hasta: e.target.value })}><option value="">{L('Cualquiera', 'Любая')}</option>{TOPES.map(t => <option key={t} value={t}>{L('Hasta', 'До')} {usd(t)}</option>)}</select></Campo>
      <Campo grupo texto={L('Viajeros', 'Путешественники')}><Viajeros valor={q.viajeros} alCambiar={viajeros => cambiar({ viajeros })} /></Campo>
      <Campo texto={L('Ordenar', 'Сортировка')}><select value={q.orden} onChange={e => cambiar({ orden: e.target.value })}><option value="precio">{L('Menor precio', 'Сначала дешевле')}</option><option value="corto">{L('Más cortos', 'Сначала короче')}</option><option value="largo">{L('Más largos', 'Сначала длиннее')}</option></select></Campo></div>
    <p className="cuantos" role="status"><strong>{cuantos}</strong>{(q.ruta || puestos > 0) && <button className="quitar" onClick={() => cambiar({ ruta: '', mes: '', largo: '', destino: '', hasta: '' })}>{L('Quitar filtros', 'Сбросить фильтры')}</button>}</p>
    {n ? <Fichas n={q.viajeros} lista={lista} extra={'?viajeros=' + q.viajeros} fechaDe={q.mes && listo ? p => enMes(p, q.mes) : undefined} /> : <p>{L('Ningún paquete cumple todo eso. Quita algún filtro para ver más.', 'Таких пакетов нет. Уберите один из фильтров.')}</p>}</div>;
}
