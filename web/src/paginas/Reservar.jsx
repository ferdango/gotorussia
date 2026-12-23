import { useEffect, useRef, useState } from 'react';
import { CONFIG, EXTRAS, PAQUETES, TIPOS, cotizar, diasDe, extrasDe, fechaMaxima, fechaMinima, paquete, sumarDias } from '../catalogo.js';
import { base, pagoAlReservar, parametro } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { Campo, Desglose, Duracion, Viajeros, nViajeros } from '../piezas.jsx';
import { crearReserva } from '../reservas.js';

const Opcion = ({ children, ...r }) => <label><input type="radio" {...r} /><span>{children}</span></label>;

export function Reservar() {
  const t = useIdioma(), { L, T, usd, listo, fechaLarga } = t;
  const [id, ponerId] = useState('dos-capitales'), [f, ponerFecha] = useState(''), [n, ponerN] = useState(2), [marcados, marcar] = useState([]);
  const [insiste, insistir] = useState(false), [error, ponerError] = useState(''), [ahora, pagarAhora] = useState(pagoAlReservar), form = useRef(null), campoFecha = useRef(null);
  useEffect(() => { if (paquete(parametro('paquete'))) ponerId(parametro('paquete')); ponerFecha(parametro('fecha') || ''); ponerN(nViajeros(parametro('viajeros'))); }, []);
  const p = paquete(id), extras = marcados.filter(e => extrasDe(p).includes(e)), malaFecha = f || insiste ? t.motivo(p, f) : '';
  const c = cotizar(p, { fecha: malaFecha ? '' : f, viajeros: n, extras });
  const enviar = ev => {
    ev.preventDefault(); ponerError('');
    if (t.motivo(p, f)) { insistir(true); campoFecha.current.focus(); return; }
    const el = form.current; el.dataset.revisado = '1';
    for (const i of el.querySelectorAll('input:not([type]),textarea')) if (!i.value.trim()) i.value = '';
    const m = [...el.elements].find(e => e.willValidate && !e.checkValidity());
    if (m) {
      m.focus();
      ponerError(m.name === 'acepta' ? L('Para enviar, acepta las condiciones.', 'Чтобы отправить заявку, примите условия.') : m.name === 'situacion' ? L('Elige tu situación en el país de destino.', 'Укажите ваш статус в стране прибытия.')
        : m.type === 'email' && m.value ? L('Revisa el correo: parece incompleto.', 'Проверьте адрес почты.') : L('Falta completar:', 'Заполните:') + ' ' + m.closest('label').querySelector('span').textContent);
      return;
    }
    const d = new FormData(el), v = k => (d.get(k) || '').trim();
    try {
      const r = crearReserva({ paquete: id, fecha: f, viajeros: Array.from({ length: n }, (_, i) => ({ nombre: v(`n${i}`), nacionalidad: v(`p${i}`) })), extras, situacion: d.get('situacion'),
        contacto: { nombre: v('nombre'), correo: v('correo'), telefono: v('telefono') }, comentario: v('comentario'), pago: d.get('pago'), acepta: true, idioma: t.idioma });
      try { sessionStorage.setItem('recien', r.codigo); } catch {}
      location.href = ahora ? `${base}pagar/#r=${r.codigo}` : `${base}mi-viaje/`;
    } catch { ponerError(L('Tu navegador no pudo guardar la solicitud. Prueba fuera del modo privado; tus datos siguen aquí.', 'Браузер не смог сохранить заявку. Попробуйте вне приватного режима: данные остались на странице.')); }
  };
  return <div className="banda reserva"><h1>{L('Reserva tu viaje', 'Оформление заявки')}</h1><div className="dos">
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
      {p.tipo !== 'idavuelta' && <fieldset><legend>{L('Tu situación en el país de destino', 'Ваш статус в стране прибытия')}</legend>
        <p className="suave">{L('Este paquete no trae vuelo de regreso. En el embarque o en la frontera pueden preguntarte con qué permiso entras.', 'В пакете нет обратного билета. На границе или при посадке могут спросить, на каком основании вы въезжаете.')}</p>
        <div className="opciones">
          <Opcion name="situacion" value="residente" required>{L('Soy ciudadano o tengo residencia', 'Гражданин страны или есть вид на жительство')}</Opcion>
          <Opcion name="situacion" value="visa">{L('Tengo visa de estudio, trabajo u otra', 'Есть учебная, рабочая или другая виза')}</Opcion>
          <Opcion name="situacion" value="boleto">{L('Entro como turista y ya tengo boleto de salida', 'Въезжаю как турист, есть билет на выезд')}</Opcion>
          <Opcion name="situacion" value="nose">{L('Todavía no sé, necesito orientación', 'Пока не знаю, нужна помощь')}</Opcion></div></fieldset>}
      <fieldset><legend>{L('Quiénes viajan', 'Путешественники')}</legend>
        <p className="suave">{L('Como figura en el pasaporte. Todavía no te pedimos el número.', 'Как в паспорте. Номер паспорта сейчас не нужен.')}</p>
        {Array.from({ length: n }, (_, i) => <div className="par" key={i}>
          <Campo texto={`${L('Viajero', 'Путешественник')} ${i + 1}: ${L('nombre completo', 'полное имя')}`}><input name={`n${i}`} required minLength="3" maxLength="100" /></Campo>
          <Campo texto={L('Nacionalidad', 'Гражданство')}><input name={`p${i}`} required minLength="2" maxLength="60" /></Campo></div>)}</fieldset>
      <fieldset><legend>{L('Contacto', 'Контакты')}</legend>
        <Campo texto={L('Nombre y apellido', 'Имя и фамилия')}><input name="nombre" autoComplete="name" required minLength="3" maxLength="100" /></Campo>
        <div className="par"><Campo texto={L('Correo', 'Эл. почта')}><input type="email" name="correo" autoComplete="email" required maxLength="50" /></Campo>
          <Campo texto={L('Teléfono o WhatsApp', 'Телефон или WhatsApp')}><input type="tel" name="telefono" autoComplete="tel" required minLength="6" maxLength="30" placeholder="+51" /></Campo></div>
        <Campo texto={L('Comentario (opcional)', 'Комментарий (необязательно)')}><textarea name="comentario" rows="3" maxLength="1000" /></Campo></fieldset>
      {pagoAlReservar && <fieldset><legend>{L('Cuándo quieres pagar', 'Когда оплатить')}</legend><div className="opciones">
        <Opcion name="cuando" checked={ahora} onChange={() => pagarAhora(true)}>{L('Ahora, con tarjeta', 'Сейчас, картой')}</Opcion>
        <Opcion name="cuando" checked={!ahora} onChange={() => pagarAhora(false)}>{L('Después, con el link que me envíen al confirmar', 'Позже, по ссылке после подтверждения')}</Opcion></div></fieldset>}
      <fieldset><legend>{ahora ? L('Cuánto quieres pagar', 'Сумма оплаты') : L('Cómo pagarás cuando confirmemos', 'Оплата после подтверждения')}</legend><div className="opciones">
        <Opcion name="pago" value="anticipo" defaultChecked>{L(`${CONFIG.anticipo * 100} % primero (${usd(c.anticipo)}) y el saldo ${CONFIG.saldoDias} días antes de salir`, `Сначала ${CONFIG.anticipo * 100} % (${usd(c.anticipo)}), остаток за ${CONFIG.saldoDias} дней до вылета`)}</Opcion>
        <Opcion name="pago" value="total">{L(`Todo de una vez (${usd(c.total)})`, `Вся сумма сразу (${usd(c.total)})`)}</Opcion></div></fieldset>
      <label className="acepta"><input type="checkbox" name="acepta" required /><span>{L('Acepto las condiciones y el uso de mis datos para atender esta reserva.', 'Я принимаю условия и обработку моих данных для этой заявки.')} <a href={base + 'condiciones/'} target="_blank">{L('Leer condiciones', 'Условия')}</a>, <a href={base + 'cancelaciones/'} target="_blank">{L('devoluciones', 'возврат')}</a> {L('y', 'и')} <a href={base + 'privacidad/'} target="_blank">{L('privacidad', 'конфиденциальность')}</a></span></label>
      <p className="error" role="alert">{error}</p>
      <button className="boton grande">{ahora ? L('Continuar al pago', 'Перейти к оплате') : L('Preparar solicitud', 'Подготовить заявку')}</button>
      <p className="suave">{ahora ? L('Si no podemos confirmar tu viaje, te devolvemos todo lo pagado.', 'Если мы не сможем подтвердить поездку, вернём всю сумму.') : L('Hoy no pagas nada.', 'Сейчас вы ничего не платите.')}</p>
    </form>
    <aside className="resumen" aria-live="polite"><h2>{T(p.nombre)}</h2><p>{t.tipo(p.tipo)} · {t.ruta(p)}<br />{f && !malaFecha ? `${fechaLarga(f)} – ${fechaLarga(sumarDias(f, diasDe(p) - 1))}` : <Duracion p={p} />}</p><Desglose c={c} />
      {c.alta && <p className="suave">{L('Incluye recargo de temporada alta.', 'С учётом высокого сезона.')}</p>}</aside>
  </div></div>;
}
