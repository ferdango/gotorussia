import { useEffect, useRef, useState } from 'react';
import { PAQUETES, cotizar, diasDe, fechaMaxima, fechaMinima, paquete, preciosPorMes, sumarDias } from '../catalogo.js';
import { base, guardar, pagoAlReservar, parametro, sacarJson } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { useCuenta } from '../cuenta.js';
import { avisar } from '../aviso.jsx';
import { Lista, destacadas } from '../preguntas.jsx';
import { medir } from '../medicion.jsx';
import { Campo, Desglose, Duracion, Escena, Favorito, Fichas, Partes, Viajeros, nViajeros } from '../piezas.jsx';

function Meses({ p, fecha, elegir }) {
  const { L, mes, usd, listo } = useIdioma();
  if (!listo) return <div className="meses">{Array.from({ length: 12 }, (_, i) => <button key={i} disabled>&nbsp;</button>)}</div>;
  return <div className="meses">{preciosPorMes(p).map(x => <button type="button" key={x.mes} className={x.alta ? 'alta' : ''} disabled={!x.fecha} aria-pressed={fecha.startsWith(x.mes)} onClick={() => elegir(x)}>
    <span>{mes(+x.mes.slice(5))} {x.mes.slice(0, 4)}</span><b>{x.fecha ? usd(x.precio) : L('Sin salidas', 'Нет выездов')}</b></button>)}</div>;
}

export function Paquete({ id }) {
  const cuenta = useCuenta();
  const p = paquete(id), t = useIdioma(), { L, T, usd, listo, noches, fechaLarga } = t;
  const [f, ponerFecha] = useState(''), [n, ponerN] = useState(2), [insiste, insistir] = useState(false), caja = useRef(null), campo = useRef(null), [lejos, alejar] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([e]) => alejar(!e.isIntersecting)); o.observe(caja.current); return () => o.disconnect(); }, []);
  useEffect(() => { ponerFecha(parametro('fecha') || ''); ponerN(nViajeros(parametro('viajeros'))); medir('ver_paquete', { paquete: id, tipo: p.tipo }); const v = sacarJson('vistos'); guardar('vistos', JSON.stringify([id, ...(Array.isArray(v) ? v : []).filter(x => x !== id)].slice(0, 6))); }, []);
  const error = f || insiste ? t.motivo(p, f) : '', buena = f && !error ? f : '';
  useEffect(() => { if (listo) guardar('ultimo', JSON.stringify({ id, fecha: buena, viajeros: n })); }, [listo, buena, n]);
  useEffect(() => { document.title = `${T(p.nombre)} | Go to Russia`; }, [t.idioma]);
  const c = cotizar(p, { fecha: buena, viajeros: n }), redondo = p.tipo === 'idavuelta';
  const si = [
    redondo ? L('Vuelo de ida y vuelta con escala', 'Перелёт туда и обратно с пересадкой') : L('Vuelo de un tramo con escala', 'Перелёт в одну сторону с пересадкой'),
    p.maletas ? L('Dos maletas de 23 kg y equipaje de mano', 'Два места багажа по 23 кг и ручная кладь') : L('Una maleta de 23 kg y equipaje de mano', 'Одно место багажа 23 кг и ручная кладь'),
    p.noches > 0 && L(`${noches(p.noches)} de hotel con desayuno`, `${noches(p.noches)} в отеле с завтраком`),
    redondo ? L('Traslados de aeropuerto en el destino', 'Трансферы из аэропорта и в аэропорт') : p.noches ? L('Traslado del aeropuerto al hotel', 'Трансфер из аэропорта в отель') : L('Traslados en Moscú y en Lima', 'Трансферы в Москве и в Лиме'),
    p.id === 'ida-estudiante' ? L('Chip local y un día de orientación en español', 'SIM-карта и ознакомительный день на испанском') : p.noches > 0 && L('Las visitas y los transportes del programa', 'Экскурсии и переезды по программе'),
    L('Ayuda en español y ruso durante el viaje', 'Поддержка на испанском и русском языках'),
  ].filter(Boolean);
  const no = [
    !redondo && L('Vuelo de regreso', 'Обратный перелёт'), L('Seguro de viaje', 'Туристическая страховка'),
    p.noches > 0 && L('Almuerzos y cenas que no estén en el programa', 'Обеды и ужины вне программы'), L('Visas de tránsito, si tu escala las pide', 'Транзитные визы, если они нужны'),
  ].filter(Boolean);
  const reservar = () => { if (t.motivo(p, f)) { insistir(true); campo.current.focus({ preventScroll: true }); caja.current.scrollIntoView({ block: 'start' }); return; } location.href = `${base}reservar/?paquete=${id}&fecha=${f}&viajeros=${n}`; };
  const compartir = async () => {
    const url = location.origin + location.pathname + (buena ? `?fecha=${buena}&viajeros=${n}` : '');
    if (navigator.share) return navigator.share({ title: T(p.nombre), url }).catch(() => {});
    try { await navigator.clipboard.writeText(url); avisar({ texto: L('Enlace copiado. Pégalo en tu chat o correo.', 'Ссылка скопирована. Вставьте её в чат или письмо.') }); } catch { avisar({ texto: L('No se pudo copiar. Copia la dirección desde el navegador.', 'Не удалось скопировать. Скопируйте адрес из браузера.') }); }
  };
  const parecidos = PAQUETES.filter(x => x.id !== id && x.tipo === p.tipo && x.origen === p.origen).sort((a, b) => Math.abs(a.precio - p.precio) - Math.abs(b.precio - p.precio)).slice(0, 3);
  return <>
    <p className="volver"><a href={base + 'paquetes/'}>{L('Todos los paquetes', 'Все пакеты')}</a></p>
    <section className="cartel"><Escena nombre={p.escena} /><div>
      <h1>{T(p.nombre)}</h1><p>{T(p.corto)}</p><p>{t.tipo(p.tipo)} · {t.ruta(p)} · <Duracion p={p} /></p>
      <p className="precio"><b>{usd(cotizar(p, { viajeros: 2 }).porPersona)}</b><span>{L('por persona, desde', 'за человека, от')}</span></p>
      <div className="acciones"><a className="boton claro" href="#cotiza">{L('Calcular mi viaje', 'Рассчитать поездку')}</a><Favorito p={p} cuenta={cuenta} conTexto /><button type="button" className="favorito texto" onClick={compartir}>{L('Compartir', 'Поделиться')}</button></div></div></section>
    <nav className="saltos" aria-label={L('En esta página', 'На этой странице')}>{[['precios', L('Precios por mes', 'Цены')], ['programa', L('Día por día', 'По дням')], ['incluye', L('Qué incluye', 'Что входит')], ['dudas', L('Preguntas', 'Вопросы')]].map(([a, x]) => <a key={a} href={'#' + a}>{x}</a>)}</nav>
    <div className="banda dos detalle"><div>
      <h2 id="precios">{L('Cuánto cuesta cada mes', 'Цены по месяцам')}</h2>
      <Meses p={p} fecha={buena} elegir={x => { ponerFecha(x.fecha); caja.current.scrollIntoView({ block: innerWidth > 800 ? 'nearest' : 'start' }); medir('elegir_mes', { paquete: id, mes_salida: x.mes }); }} />
      <p className="suave">{L('Por persona, en habitación doble. En amarillo, temporada alta. Elige un mes y ajusta el día en el cálculo.', 'За человека в двухместном номере. Жёлтым отмечен высокий сезон. Выберите месяц и уточните день в расчёте.')}</p>
      <h2 className="aire" id="programa">{L('Día por día', 'По дням')}</h2>
      {p.dias.map(d => <div className="dia" key={d.dia}><b>{d.dia.includes('–') ? L('Días', 'Дни') : L('Día', 'День')} {d.dia}</b><p>{T(d)}</p></div>)}
      {p.nota && <p className="nota" style={{ marginTop: 18 }}>{T(p.nota)}</p>}
      <h2 className="aire" id="incluye">{L('Qué incluye', 'Что входит')}</h2><ul className="incluye">{si.map(x => <li key={x}>{x}</li>)}</ul>
      <h2>{L('Qué no incluye', 'Что не входит')}</h2><ul className="incluye no">{no.map(x => <li key={x}>{x}</li>)}</ul>
      <h2 id="dudas">{L('Preguntas frecuentes', 'Частые вопросы')}</h2><Lista L={L} l={destacadas} />
    </div>
    <aside className="resumen" id="cotiza" ref={caja}><h2>{L('Calcula tu viaje', 'Рассчитайте поездку')}</h2>
      <Campo texto={L('Fecha de salida', 'Дата вылета')} falta={error}><input ref={campo} type="date" value={f} min={listo ? fechaMinima() : undefined} max={listo ? fechaMaxima() : undefined} onChange={e => ponerFecha(e.target.value)} /></Campo>
      <Campo grupo texto={L('Viajeros', 'Путешественники')}><Viajeros valor={n} alCambiar={ponerN} /></Campo>
      <div aria-live="polite"><Desglose c={c} /><Partes c={c} fecha={buena} />
        {buena && <p>{redondo ? L('Regresas el', 'Возвращение:') : L('Termina el', 'Окончание:')} {fechaLarga(sumarDias(buena, diasDe(p) - 1))}. {c.alta && L('Es temporada alta (+12 %).', 'Высокий сезон (+12 %).')}</p>}</div>
      <button className="boton" onClick={reservar}>{L('Reservar', 'Забронировать')}</button>
      {!pagoAlReservar && <p className="suave" style={{ margin: '12px 0 0' }}>{L('No pagas hasta que confirmemos vuelo y hotel.', 'Оплата только после подтверждения рейса и отеля.')}</p>}
    </aside></div>
    {parecidos.length > 0 && <section className="banda parecidos"><h2>{L('Viajes parecidos', 'Похожие поездки')}</h2><Fichas lista={parecidos} /></section>}
    <div className={lejos ? 'barra visible' : 'barra'} aria-hidden={!lejos} inert={!lejos}><p><b>{usd(buena ? c.total : c.porPersona)}</b><span>{buena ? `${t.personas(n)}, ${fechaLarga(buena)}` : L('por persona, desde', 'за человека, от')}</span></p><button className="boton" onClick={reservar}>{buena ? L('Reservar', 'Забронировать') : L('Elegir fecha', 'Выбрать дату')}</button></div>
  </>;
}
