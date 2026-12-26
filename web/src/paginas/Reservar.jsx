import { useEffect, useRef, useState } from 'react';
import { CONFIG, EXTRAS, PAQUETES, TIPOS, cotizar, diasDe, extrasDe, fechaMaxima, fechaMinima, paquete, sumarDias } from '../catalogo.js';
import { base, pagoAlReservar, parametro } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { Campo, Desglose, Duracion, Viajeros, nViajeros } from '../piezas.jsx';
import { Acepta, Avance, Comentario, DatosContacto, HayFaltas, Nacionalidades, Opcion, Repaso, Situacion, faltasContacto, guardarBorrador, leerBorrador, noGuardo, quitarBorrador, textoAcepta, usePasos } from '../formulario.jsx';
import { InvitaIngresar } from './Acceso.jsx';
import { sumarViajeros, useCuenta } from '../cuenta.js';
import { crearReserva, guardadas } from '../reservas.js';

const VACIA = { id: 'dos-capitales', f: '', n: 2, extras: [], situacion: '', gente: Array.from({ length: CONFIG.maxViajeros }, () => ({ nombre: '', nacionalidad: '' })), soyYo: true, guardarGente: false, nombre: '', correo: '', telefono: '', comentario: '', pago: 'anticipo', acepta: false, ahora: pagoAlReservar };
const deReserva = r => ({ id: r.paquete, f: r.fecha, n: r.viajeros.length, extras: r.extras || [], situacion: r.situacion || '', gente: VACIA.gente.map((v, i) => r.viajeros[i] || v), soyYo: r.contacto.nombre === r.viajeros[0].nombre,
  nombre: r.contacto.nombre, correo: r.contacto.correo, telefono: r.contacto.telefono, comentario: r.comentario || '', pago: r.pago });

export function Reservar() {
  const t = useIdioma(), { L, T, usd, listo, fechaLarga } = t, [d, poner] = useState(VACIA), [cargado, cargar] = useState(false), [error, ponerError] = useState(''), enviado = useRef(false);
  const cuenta = useCuenta(), p = paquete(d.id) || paquete(VACIA.id), sola = p.tipo !== 'idavuelta', extras = d.extras.filter(e => extrasDe(p).includes(e)), gente = d.gente.slice(0, d.n);
  const revisar = i => {
    const f = {};
    if (i === 0) { const m = t.motivo(p, d.f); if (m) f.f = m; if (sola && !d.situacion) f.situacion = L('Elige una opción.', 'Выберите вариант.'); }
    if (i === 1) {
      gente.forEach((v, k) => { if (v.nombre.trim().length < 3) f['n' + k] = L('Escribe el nombre completo.', 'Введите полное имя.'); if (v.nacionalidad.trim().length < 2) f['p' + k] = L('Escribe la nacionalidad.', 'Укажите гражданство.'); });
      Object.assign(f, faltasContacto(d, L, !d.soyYo));
    }
    if (i === 2 && !d.acepta) f.acepta = textoAcepta(L);
    return f;
  };
  const { paso, ir, faltas, limpiar, form, titulo, valido, seguir } = usePasos(cargado, revisar);
  useEffect(() => {
    const otra = guardadas().find(r => r.codigo === new URLSearchParams(location.hash.slice(1)).get('como') && r.viajeros), b = leerBorrador('reserva'), x = { ...VACIA, ...(otra ? deReserva(otra) : b), acepta: false };
    if (!otra) { if (paquete(parametro('paquete'))) x.id = parametro('paquete'); if (parametro('fecha') !== null) x.f = parametro('fecha'); if (parametro('viajeros')) x.n = nViajeros(parametro('viajeros')); }
    poner(x); cargar(true);
  }, []);
  const cambiar = x => { poner(o => ({ ...o, ...x })); limpiar(...Object.keys(x)); };
  const persona = (i, x) => { poner(o => ({ ...o, gente: o.gente.map((v, k) => (k === i ? { ...v, ...x } : v)) })); limpiar(...Object.keys(x).map(k => k[1] === 'o' ? 'n' + i : 'p' + i)); };
  // Con cuenta o datos guardados, los campos vacíos se completan solos.
  useEffect(() => {
    if (!cuenta || !cargado) return; const q = cuenta.perfil;
    poner(o => ({ ...o, nombre: o.nombre || q.nombre || '', correo: o.correo || cuenta.correo || q.correo || '', telefono: o.telefono || q.telefono || '', gente: q.nombre && !o.gente.some(v => v.nombre) ? o.gente.map((v, i) => (i ? v : { nombre: q.nombre, nacionalidad: q.nacionalidad || '' })) : o.gente }));
  }, [!cuenta, cargado]);
  useEffect(() => {
    if (!cargado || enviado.current) return; guardarBorrador('reserva', d);
    history.replaceState(history.state, '', `?${new URLSearchParams({ paquete: d.id, ...(d.f && { fecha: d.f }), viajeros: d.n, ...(parametro('lang') && { lang: parametro('lang') }) })}`);
  }, [d, cargado]);
  const malaFecha = faltas.f || (d.f && listo ? t.motivo(p, d.f) : ''), fecha = malaFecha ? '' : d.f, c = cotizar(p, { fecha, viajeros: d.n, extras });
  const guardados = cuenta ? [...(cuenta.perfil.nombre ? [cuenta.perfil] : []), ...cuenta.viajeros].filter(v => !gente.some(g => g.nombre.trim() === v.nombre)) : [];
  const usar = v => { const i = gente.findIndex(g => !g.nombre.trim()); if (i >= 0) persona(i, { nombre: v.nombre, nacionalidad: v.nacionalidad || '' }); };
  const enviar = ev => {
    ev.preventDefault(); ponerError(''); if (paso < 2) return seguir(); if (!valido()) return;
    try {
      const r = crearReserva({ paquete: p.id, fecha: d.f, viajeros: gente.map(v => ({ nombre: v.nombre.trim(), nacionalidad: v.nacionalidad.trim() })), extras, situacion: sola ? d.situacion : null,
        contacto: { nombre: (d.soyYo ? gente[0].nombre : d.nombre).trim(), correo: d.correo, telefono: d.telefono.trim() }, comentario: d.comentario.trim(), pago: d.pago, acepta: true, idioma: t.idioma });
      if (d.guardarGente) sumarViajeros(r.viajeros).catch(() => {});
      enviado.current = true; quitarBorrador('reserva');
      try { sessionStorage.setItem('recien', r.codigo); } catch {}
      location.href = d.ahora ? `${base}pagar/#r=${r.codigo}` : `${base}mi-viaje/`;
    } catch { ponerError(noGuardo(L)); }
  };
  const fechas = fecha ? `${fechaLarga(fecha)} – ${fechaLarga(sumarDias(fecha, diasDe(p) - 1))}` : <Duracion p={p} />;
  const pasos = [L('Viaje', 'Поездка'), L('Viajeros', 'Люди'), L('Revisar', 'Проверка')], ahora = d.ahora;
  const detalle = <><p>{t.tipo(p.tipo)} · {t.ruta(p)}<br />{fechas}</p><Desglose c={c} />{c.alta && <p className="suave">{L('Incluye recargo de temporada alta.', 'С учётом высокого сезона.')}</p>}</>;
  return <div className="banda reserva"><h1>{L('Reserva tu viaje', 'Оформление заявки')}</h1><Avance pasos={pasos} paso={paso} ir={ir} />{paso < 2 && <InvitaIngresar pagina="reservar" />}
    <details className="resumen-chico"><summary><span>{T(p.nombre)}</span><b>{usd(c.total)}</b></summary>{detalle}</details>
    <div className="dos"><form ref={form} noValidate onSubmit={enviar}><h2 className="paso" ref={titulo} tabIndex="-1">{[L('Tu viaje', 'Ваша поездка'), L('Quiénes viajan', 'Путешественники'), L('Revisa y envía', 'Проверьте и отправьте')][paso]}</h2>
      {paso === 0 && <><fieldset><legend className="oculto">{L('Tu viaje', 'Поездка')}</legend>
        <Campo texto={L('Paquete', 'Пакет')}><select value={p.id} onChange={e => cambiar({ id: e.target.value, f: d.f })}>{Object.keys(TIPOS).map(k => <optgroup key={k} label={t.tipo(k)}>{PAQUETES.filter(x => x.tipo === k).map(x => <option key={x.id} value={x.id}>{`${T(x.nombre)} (${t.ruta(x)})`}</option>)}</optgroup>)}</select></Campo>
        <div className="par alto"><Campo texto={L('Fecha de salida', 'Дата вылета')} falta={malaFecha}><input type="date" value={d.f} min={listo ? fechaMinima() : undefined} max={listo ? fechaMaxima() : undefined} onChange={e => cambiar({ f: e.target.value })} /></Campo>
          <Campo grupo texto={L('Viajeros', 'Путешественники')}><Viajeros valor={d.n} alCambiar={n => cambiar({ n })} /></Campo></div></fieldset>
        <fieldset><legend>{L('Extras opcionales', 'Дополнительно')}</legend><div className="opciones">{extrasDe(p).map(k => <label key={k}><input type="checkbox" checked={extras.includes(k)} onChange={e => cambiar({ extras: e.target.checked ? [...d.extras, k] : d.extras.filter(x => x !== k) })} /><span>{T(EXTRAS[k])}</span><span>+{usd(EXTRAS[k].precio)}</span></label>)}
          <p className="suave" style={{ margin: 0 }}>{L('Precio por persona.', 'Цена за человека.')}</p></div></fieldset>
        {sola && <Situacion intro={L('Este paquete no trae vuelo de regreso.', 'В пакете нет обратного билета.')} valor={d.situacion} falta={faltas.situacion} alCambiar={situacion => cambiar({ situacion })} />}</>}
      {paso === 1 && <><fieldset><legend className="oculto">{L('Quiénes viajan', 'Путешественники')}</legend>
        <p className="suave">{L('Nombres como figuran en el pasaporte. Todavía no te pedimos el número.', 'Имена как в паспорте. Номер паспорта сейчас не нужен.')}</p>
        {guardados.length > 0 && gente.some(g => !g.nombre.trim()) && <div className="usar"><span>{L('Usar datos de:', 'Подставить:')}</span>{guardados.map((v, i) => <button type="button" key={i} onClick={() => usar(v)}>{v.nombre}</button>)}</div>}
        {gente.map((v, i) => <div className="par alto" key={i}>
          <Campo texto={`${L('Viajero', 'Путешественник')} ${i + 1}: ${L('nombre completo', 'полное имя')}`} falta={faltas['n' + i]}><input name={'n' + i} autoComplete={i ? 'off' : 'name'} value={v.nombre} maxLength="100" onChange={e => persona(i, { nombre: e.target.value })} /></Campo>
          <Campo texto={L('Nacionalidad', 'Гражданство')} falta={faltas['p' + i]}><input name={'p' + i} list="nacionalidades" autoComplete="off" value={v.nacionalidad} maxLength="60" onChange={e => persona(i, { nacionalidad: e.target.value })} /></Campo></div>)}<Nacionalidades />
        <label className="acepta"><input type="checkbox" checked={d.guardarGente} onChange={e => cambiar({ guardarGente: e.target.checked })} /><span>{L('Guardar a estos viajeros en mi cuenta', 'Сохранить путешественников в кабинете')}</span></label></fieldset>
        <DatosContacto c={d} cambiar={cambiar} faltas={faltas} sinNombre={d.soyYo}><label className="acepta"><input type="checkbox" checked={d.soyYo} onChange={e => cambiar({ soyYo: e.target.checked })} /><span>{L('Soy el viajero 1', 'Я — путешественник 1')}</span></label></DatosContacto></>}
      {paso === 2 && <><Repaso titulo={T(p.nombre)} alCambiar={() => ir(0)}><p>{t.tipo(p.tipo)} · {t.ruta(p)}<br />{fechas}{extras.length > 0 && <><br />{extras.map(e => T(EXTRAS[e])).join(', ')}</>}</p></Repaso>
        <Repaso titulo={L('Viajeros y contacto', 'Путешественники и контакты')} alCambiar={() => ir(1)}><p>{gente.map((v, i) => <span key={i}>{v.nombre} ({v.nacionalidad})<br /></span>)}</p><p>{!d.soyYo && <>{d.nombre}<br /></>}{d.correo}<br />{d.telefono}</p></Repaso>
        {pagoAlReservar && <fieldset><legend>{L('Cuándo quieres pagar', 'Когда оплатить')}</legend><div className="opciones">
          <Opcion name="cuando" checked={ahora} onChange={() => cambiar({ ahora: true })}>{L('Ahora, con tarjeta', 'Сейчас, картой')}</Opcion>
          <Opcion name="cuando" checked={!ahora} onChange={() => cambiar({ ahora: false })}>{L('Después, con el link que me envíen al confirmar', 'Позже, по ссылке после подтверждения')}</Opcion></div></fieldset>}
        <fieldset><legend>{ahora ? L('Cuánto quieres pagar', 'Сумма оплаты') : L('Cómo pagarás cuando confirmemos', 'Оплата после подтверждения')}</legend><div className="opciones">
          <Opcion name="pago" checked={d.pago === 'anticipo'} onChange={() => cambiar({ pago: 'anticipo' })}>{L(`${CONFIG.anticipo * 100} % primero (${usd(c.anticipo)}) y el saldo ${CONFIG.saldoDias} días antes de salir`, `Сначала ${CONFIG.anticipo * 100} % (${usd(c.anticipo)}), остаток за ${CONFIG.saldoDias} дней до вылета`)}</Opcion>
          <Opcion name="pago" checked={d.pago === 'total'} onChange={() => cambiar({ pago: 'total' })}>{L(`Todo de una vez (${usd(c.total)})`, `Вся сумма сразу (${usd(c.total)})`)}</Opcion></div></fieldset>
        <Comentario valor={d.comentario} alCambiar={comentario => cambiar({ comentario })} /><Acepta valor={d.acepta} falta={faltas.acepta} alCambiar={acepta => cambiar({ acepta })} /></>}
      <HayFaltas faltas={faltas} /><p className="error" role="alert">{error}</p>
      <div className="acciones botones"><button className="boton grande">{paso < 2 ? L('Continuar', 'Продолжить') : ahora ? L('Continuar al pago', 'Перейти к оплате') : L('Preparar solicitud', 'Подготовить заявку')}</button>{paso > 0 && <button type="button" className="quitar" onClick={() => ir(paso - 1)}>{L('Volver', 'Назад')}</button>}</div>
      <p className="suave aire1">{ahora ? L('Si no podemos confirmar tu viaje, te devolvemos todo lo pagado.', 'Если мы не сможем подтвердить поездку, вернём всю сумму.') : L('Hoy no pagas nada.', 'Сейчас вы ничего не платите.')}</p></form>
    <aside className="resumen" aria-live="polite"><h2>{T(p.nombre)}</h2>{detalle}</aside></div></div>;
}
