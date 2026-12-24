import { useEffect, useRef, useState } from 'react';
import { CONFIG, EXTRAS, PAQUETES, TIPOS, cotizar, diasDe, extrasDe, fechaMaxima, fechaMinima, paquete, sumarDias } from '../catalogo.js';
import { base, pagoAlReservar, parametro } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { Campo, Desglose, Duracion, Viajeros, nViajeros } from '../piezas.jsx';
import { Acepta, DatosContacto, Opcion, Situacion, revisar } from '../formulario.jsx';
import { InvitaIngresar } from './Acceso.jsx';
import { sumarViajeros, useCuenta } from '../cuenta.js';
import { crearReserva } from '../reservas.js';

export function Reservar() {
  const t = useIdioma(), { L, T, usd, listo, fechaLarga } = t;
  const [id, ponerId] = useState('dos-capitales'), [f, ponerFecha] = useState(''), [n, ponerN] = useState(2), [marcados, marcar] = useState([]);
  const [insiste, insistir] = useState(false), [error, ponerError] = useState(''), [ahora, pagarAhora] = useState(pagoAlReservar), form = useRef(null), campoFecha = useRef(null);
  useEffect(() => { if (paquete(parametro('paquete'))) ponerId(parametro('paquete')); ponerFecha(parametro('fecha') || ''); ponerN(nViajeros(parametro('viajeros'))); }, []);
  const p = paquete(id), extras = marcados.filter(e => extrasDe(p).includes(e)), malaFecha = f || insiste ? t.motivo(p, f) : '';
  const c = cotizar(p, { fecha: malaFecha ? '' : f, viajeros: n, extras });
  const cuenta = useCuenta(), guardados = cuenta ? [...(cuenta.perfil.nombre ? [cuenta.perfil] : []), ...cuenta.viajeros] : [];
  /** Pone a la persona en el primer viajero vacío. */
  const usar = v => { const e = form.current.elements, i = Array.from({ length: n }, (_, k) => k).find(k => !e[`n${k}`].value.trim()); if (i === undefined) return; e[`n${i}`].value = v.nombre; e[`p${i}`].value = v.nacionalidad || ''; };
  const enviar = ev => {
    ev.preventDefault(); ponerError('');
    if (t.motivo(p, f)) { insistir(true); campoFecha.current.focus(); return; }
    const el = form.current; el.dataset.revisado = '1';
    const falta = revisar(el, L); if (falta) return ponerError(falta);
    const d = new FormData(el), v = k => (d.get(k) || '').trim();
    try {
      const r = crearReserva({ paquete: id, fecha: f, viajeros: Array.from({ length: n }, (_, i) => ({ nombre: v(`n${i}`), nacionalidad: v(`p${i}`) })), extras, situacion: d.get('situacion'),
        contacto: { nombre: v('nombre'), correo: v('correo'), telefono: v('telefono') }, comentario: v('comentario'), pago: d.get('pago'), acepta: true, idioma: t.idioma });
      if (d.get('guardarViajeros')) sumarViajeros(r.viajeros).catch(() => {});
      try { sessionStorage.setItem('recien', r.codigo); } catch {}
      location.href = ahora ? `${base}pagar/#r=${r.codigo}` : `${base}mi-viaje/`;
    } catch { ponerError(L('Tu navegador no pudo guardar la solicitud. Prueba fuera del modo privado; tus datos siguen aquí.', 'Браузер не смог сохранить заявку. Попробуйте вне приватного режима: данные остались на странице.')); }
  };
  return <div className="banda reserva"><h1>{L('Reserva tu viaje', 'Оформление заявки')}</h1><InvitaIngresar pagina="reservar" /><div className="dos">
    <form ref={form} noValidate onSubmit={enviar}>
      <fieldset><legend>{L('Tu viaje', 'Поездка')}</legend>
        <Campo texto={L('Paquete', 'Пакет')}><select value={id} onChange={e => ponerId(e.target.value)}>{Object.keys(TIPOS).map(k => <optgroup key={k} label={t.tipo(k)}>{PAQUETES.filter(x => x.tipo === k).map(x => <option key={x.id} value={x.id}>{`${T(x.nombre)} (${t.ruta(x)})`}</option>)}</optgroup>)}</select></Campo>
        <div className="par">
          <Campo texto={L('Fecha de salida', 'Дата вылета')}><input ref={campoFecha} type="date" value={f} min={listo ? fechaMinima() : undefined} max={listo ? fechaMaxima() : undefined} aria-invalid={!!malaFecha} onChange={e => ponerFecha(e.target.value)} /></Campo>
          <Campo texto={L('Viajeros', 'Путешественники')}><Viajeros valor={n} alCambiar={ponerN} /></Campo></div>
        <p className="error" role="alert">{malaFecha}</p>
        <div className="opciones">{extrasDe(p).map(k => <label key={k}><input type="checkbox" checked={extras.includes(k)} onChange={e => marcar(e.target.checked ? [...marcados, k] : marcados.filter(x => x !== k))} /><span>{T(EXTRAS[k])}</span><span>+{usd(EXTRAS[k].precio)}</span></label>)}
          <p className="suave" style={{ margin: 0 }}>{L('Extras opcionales, precio por persona.', 'Дополнительно, цена за человека.')}</p></div>
      </fieldset>
      {p.tipo !== 'idavuelta' && <Situacion intro={L('Este paquete no trae vuelo de regreso.', 'В пакете нет обратного билета.')} />}
      <fieldset><legend>{L('Quiénes viajan', 'Путешественники')}</legend>
        <p className="suave">{L('Como figura en el pasaporte. Todavía no te pedimos el número.', 'Как в паспорте. Номер паспорта сейчас не нужен.')}</p>
        {guardados.length > 0 && <div className="usar"><span>{L('Usar datos de:', 'Подставить:')}</span>{guardados.map((v, i) => <button type="button" key={i} onClick={() => usar(v)}>{v.nombre}</button>)}</div>}
        {Array.from({ length: n }, (_, i) => <div className="par" key={i}>
          <Campo texto={`${L('Viajero', 'Путешественник')} ${i + 1}: ${L('nombre completo', 'полное имя')}`}><input name={`n${i}`} required minLength="3" maxLength="100" /></Campo>
          <Campo texto={L('Nacionalidad', 'Гражданство')}><input name={`p${i}`} required minLength="2" maxLength="60" /></Campo></div>)}
        <label className="acepta"><input type="checkbox" name="guardarViajeros" /><span>{L('Guardar a estos viajeros en mi cuenta', 'Сохранить путешественников в кабинете')}</span></label></fieldset>
      <DatosContacto />
      {pagoAlReservar && <fieldset><legend>{L('Cuándo quieres pagar', 'Когда оплатить')}</legend><div className="opciones">
        <Opcion name="cuando" checked={ahora} onChange={() => pagarAhora(true)}>{L('Ahora, con tarjeta', 'Сейчас, картой')}</Opcion>
        <Opcion name="cuando" checked={!ahora} onChange={() => pagarAhora(false)}>{L('Después, con el link que me envíen al confirmar', 'Позже, по ссылке после подтверждения')}</Opcion></div></fieldset>}
      <fieldset><legend>{ahora ? L('Cuánto quieres pagar', 'Сумма оплаты') : L('Cómo pagarás cuando confirmemos', 'Оплата после подтверждения')}</legend><div className="opciones">
        <Opcion name="pago" value="anticipo" defaultChecked>{L(`${CONFIG.anticipo * 100} % primero (${usd(c.anticipo)}) y el saldo ${CONFIG.saldoDias} días antes de salir`, `Сначала ${CONFIG.anticipo * 100} % (${usd(c.anticipo)}), остаток за ${CONFIG.saldoDias} дней до вылета`)}</Opcion>
        <Opcion name="pago" value="total">{L(`Todo de una vez (${usd(c.total)})`, `Вся сумма сразу (${usd(c.total)})`)}</Opcion></div></fieldset>
      <Acepta />
      <p className="error" role="alert">{error}</p>
      <button className="boton grande">{ahora ? L('Continuar al pago', 'Перейти к оплате') : L('Preparar solicitud', 'Подготовить заявку')}</button>
      <p className="suave">{ahora ? L('Si no podemos confirmar tu viaje, te devolvemos todo lo pagado.', 'Если мы не сможем подтвердить поездку, вернём всю сумму.') : L('Hoy no pagas nada.', 'Сейчас вы ничего не платите.')}</p>
    </form>
    <aside className="resumen" aria-live="polite"><h2>{T(p.nombre)}</h2><p>{t.tipo(p.tipo)} · {t.ruta(p)}<br />{f && !malaFecha ? `${fechaLarga(f)} – ${fechaLarga(sumarDias(f, diasDe(p) - 1))}` : <Duracion p={p} />}</p><Desglose c={c} />
      {c.alta && <p className="suave">{L('Incluye recargo de temporada alta.', 'С учётом высокого сезона.')}</p>}</aside>
  </div></div>;
}
