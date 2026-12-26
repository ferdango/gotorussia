import { useEffect, useRef, useState } from 'react';
import { PAQUETES, TIPOS, cotizar, fechaMaxima, fechaMinima, paquete, problemaFecha } from '../catalogo.js';
import { portada } from '../tejido.js';
import { base, borrar, guardar, parametro, sacarJson } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { medir } from '../medicion.jsx';
import { leerBorrador, quitarBorrador } from '../formulario.jsx';
import { Campo, Fichas, Viajeros, nViajeros } from '../piezas.jsx';
import { CiudadPeru, CiudadRusa } from './Vuelos.jsx';
import { vueloMinimo } from '../vuelos.js';
import { Beneficios, Cuando, Destinos, Vistos } from '../secciones.jsx';
import { InicioTextos } from './InicioTextos.jsx';

function Portada({ tipo }) {
  const ref = useRef(null), dibujo = useRef(null);
  useEffect(() => { dibujo.current = portada(ref.current); return () => dibujo.current.parar(); }, []);
  useEffect(() => { dibujo.current.volarA(tipo); }, [tipo]);
  return <div className="lana"><canvas ref={ref} role="img" aria-label="Ilustración tejida: Machu Picchu y una llama a la izquierda, la catedral de San Basilio a la derecha y un avión entre ambos." /></div>;
}

function Pendiente() {
  const { L, T } = useIdioma(), [b, poner] = useState(null);
  useEffect(() => { const d = leerBorrador('reserva'), p = d && paquete(d.id); if (p && d.f && (d.gente?.some(v => v.nombre) || d.extras?.length)) poner({ p }); }, []);
  if (!b) return <Seguir />;
  return <div className="seguir"><p><strong>{L('Tienes una reserva sin terminar:', 'Незавершённая заявка:')}</strong> {T(b.p.nombre)}</p><a className="boton" href={base + 'reservar/'}>{L('Continuar', 'Продолжить')}</a><button className="quitar" onClick={() => { quitarBorrador('reserva'); poner(null); }}>{L('Descartar', 'Удалить')}</button></div>;
}
function Seguir() {
  const { L, T, fechaLarga, personas } = useIdioma(), [u, poner] = useState(null);
  useEffect(() => { const x = sacarJson('ultimo'), p = x && paquete(x.id); if (p) poner({ p, f: problemaFecha(p, x.fecha) ? '' : x.fecha, n: nViajeros(x.viajeros) }); }, []);
  if (!u) return null;
  return <div className="seguir"><p><strong>{L('Sigue donde quedaste:', 'Вы смотрели:')}</strong> {T(u.p.nombre)}{u.f && ', ' + fechaLarga(u.f)}, {personas(u.n)}</p>
    <a className="boton" href={`${base}paquete/${u.p.id}/?viajeros=${u.n}${u.f ? '&fecha=' + u.f : ''}`}>{L('Ver el viaje', 'Открыть')}</a>
    <button className="quitar" onClick={() => { borrar('ultimo'); poner(null); }}>{L('Quitar', 'Убрать')}</button></div>;
}

function BuscarVuelo() {
  const { L, listo } = useIdioma(), [tipo, ponerTipo] = useState('idavuelta'), [ida, ponerIda] = useState('');
  return <form className="buscador vuelo" action={base + 'vuelos/'}>
    <fieldset className="tipos"><legend className="oculto">{L('Tipo de vuelo', 'Тип перелёта')}</legend>
      {[['idavuelta', L('Ida y vuelta', 'Туда и обратно')], ['ida', L('Solo ida', 'В одну сторону')]].map(([k, t]) => <label key={k}><input type="radio" name="tipo" value={k} checked={tipo === k} onChange={() => ponerTipo(k)} /><span>{t}</span></label>)}</fieldset>
    <Campo texto={L('Sales desde', 'Вылет из')}><CiudadPeru name="desde" /></Campo>
    <Campo texto={L('Vuelas a', 'Куда')}><CiudadRusa name="destino" /></Campo>
    <Campo texto={L('Fecha de ida', 'Дата вылета')}><input type="date" name="ida" value={ida} min={listo ? vueloMinimo() : undefined} max={listo ? fechaMaxima() : undefined} onChange={e => ponerIda(e.target.value)} /></Campo>
    {tipo === 'idavuelta' && <Campo texto={L('Fecha de regreso', 'Дата возвращения')}><input type="date" name="regreso" min={ida || (listo ? vueloMinimo() : undefined)} max={listo ? fechaMaxima() : undefined} /></Campo>}
    <button className="boton">{L('Cotizar vuelo', 'Узнать цену')}</button></form>;
}

export function Inicio() {
  const { L, listo, fechaLarga, motivo, tipo: nombreTipo } = useIdioma();
  const [tipo, ponerTipo] = useState('idavuelta'), [desde, ponerDesde] = useState('LIM'), [f, ponerFecha] = useState(''), [n, ponerN] = useState(2), [orden, ponerOrden] = useState('precio'), [solo, ponerSolo] = useState(false);
  // Se recuerda la última búsqueda; lo que pida la dirección manda.
  useEffect(() => {
    const b = sacarJson('busqueda') || {}, t = parametro('tipo') || b.tipo; if (TIPOS[t]) ponerTipo(t);
    if ((parametro('origen') || b.desde) === 'MOW') ponerDesde('MOW'); if (b.f >= fechaMinima() && b.f <= fechaMaxima()) ponerFecha(b.f); if (b.n) ponerN(nViajeros(b.n));
  }, []);
  const origen = tipo === 'ida' ? 'LIM' : tipo === 'vuelta' ? 'MOW' : desde;
  const todos = PAQUETES.filter(p => p.tipo === tipo && p.origen === origen);
  const libres = f ? todos.filter(p => !problemaFecha(p, f)) : [...todos];
  const val = p => cotizar(p, { fecha: f, viajeros: n }).porPersona;
  libres.sort((a, b) => (orden === 'precio' ? val(a) - val(b) : (a.noches - b.noches) * (orden === 'corto' ? 1 : -1)));
  const fuera = f && todos.find(p => problemaFecha(p, f));
  const titulo = tipo === 'ida' ? L('Paquetes de ida a Rusia', 'Пакеты в Россию, в одну сторону') : tipo === 'vuelta' ? L('Paquetes de vuelta al Perú', 'Пакеты в Перу, в одну сторону')
    : origen === 'LIM' ? L('Ida y vuelta desde Lima', 'Туда и обратно из Лимы') : L('Ida y vuelta desde Moscú', 'Туда и обратно из Москвы');
  const nota = [!f ? L('Precio por persona en habitación doble, con vuelo.', 'Цена за человека в двухместном номере, с перелётом.')
    : libres.length > 0 && L(`Precio por persona para salir el ${fechaLarga(f)}, con vuelo.`, `Цена за человека с перелётом, вылет ${fechaLarga(f)}.`), fuera && motivo(fuera, f)].filter(Boolean).join(' ');
  const bajar = () => document.getElementById('paquetes').scrollIntoView();
  const buscar = e => { e.preventDefault(); guardar('busqueda', JSON.stringify({ tipo, desde: origen, f, n })); bajar(); medir('buscar_viaje', { tipo, origen, mes_salida: f.slice(0, 7) || 'sin fecha', viajeros: n }); };
  return <>
    <section className="portada">
      <div className="intro"><h1>{L('Viaja entre Perú y Rusia', 'Путешествия между Перу и Россией')}</h1>
        <p>{L('Paquetes con vuelo, hotel y traslados, o solo el vuelo del Perú a cualquier ciudad de Rusia.', 'Пакеты с перелётом, отелем и трансферами или только авиабилет из Перу в любой город России.')}</p></div>
      <div className="modo" role="group" aria-label={L('Qué buscas', 'Что вы ищете')}>{[[false, L('Paquetes con hotel', 'Пакеты с отелем')], [true, L('Solo vuelo', 'Только перелёт')]].map(([k, t]) => <button key={t} aria-pressed={solo === k} onClick={() => ponerSolo(k)}>{t}</button>)}</div>
      {solo ? <BuscarVuelo /> : <form className="buscador" onSubmit={buscar}>
        <fieldset className="tipos"><legend className="oculto">{L('Tipo de viaje', 'Тип поездки')}</legend>
          {Object.keys(TIPOS).map(t => <label key={t}><input type="radio" name="tipo" checked={tipo === t} onChange={() => ponerTipo(t)} /><span>{nombreTipo(t)}</span></label>)}</fieldset>
        <Campo texto={L('Sales desde', 'Вылет из')}><select value={origen} disabled={tipo !== 'idavuelta'} onChange={e => ponerDesde(e.target.value)}><option value="LIM">{L('Lima', 'Лима')}</option><option value="MOW">{L('Moscú', 'Москва')}</option></select></Campo>
        <Campo texto={L('Fecha de salida', 'Дата вылета')}><input type="date" value={f} min={listo ? fechaMinima() : undefined} max={listo ? fechaMaxima() : undefined} onChange={e => ponerFecha(e.target.value)} /></Campo>
        <Campo grupo texto={L('Viajeros', 'Путешественники')} className="corto"><Viajeros valor={n} alCambiar={ponerN} /></Campo>
        <button className="boton">{L('Ver paquetes', 'Показать пакеты')}</button>
      </form>}
      <Portada tipo={tipo} />
    </section>
    <Beneficios />
    <section className="banda" id="paquetes">
      <Pendiente />
      <div className="titulo"><h2 aria-live="polite">{titulo}</h2>
        <Campo texto={L('Ordenar', 'Сортировка')} className="orden"><select value={orden} onChange={e => ponerOrden(e.target.value)}><option value="precio">{L('Menor precio', 'Сначала дешевле')}</option><option value="corto">{L('Más cortos', 'Сначала короче')}</option><option value="largo">{L('Más largos', 'Сначала длиннее')}</option></select></Campo></div>
      <p className="suave">{nota}</p>
      {f && !libres.length && <p><button className="boton claro" onClick={() => ponerFecha('')}>{L('Ver los paquetes sin fecha', 'Показать без даты')}</button></p>}
      <Fichas n={n} lista={libres} fecha={libres.length ? f : ''} extra={`?viajeros=${n}${f && libres.length ? '&fecha=' + f : ''}`} />
    </section>
    <Vistos />
    <Destinos />
    <Cuando lista={todos} ruta={tipo === 'idavuelta' ? (origen === 'LIM' ? 'lima' : 'moscu') : tipo} titulo={titulo} />
    <InicioTextos ir={t => { ponerTipo(t); bajar(); }} />
  </>;
}
