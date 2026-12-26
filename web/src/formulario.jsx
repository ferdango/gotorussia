// Partes comunes de los formularios de paquetes y de vuelos: pasos, borrador, errores junto a cada campo.
import { useEffect, useRef, useState } from 'react';
import { base } from './base.js';
import { useIdioma } from './idioma.jsx';
import { Campo } from './piezas.jsx';
import { esCorreo } from './paginas/Acceso.jsx';

export const Opcion = ({ children, ...r }) => <label><input type="radio" {...r} /><span>{children}</span></label>;

/** Guarda lo escrito en esta pestaña: sobrevive a recargar, volver atrás o ir a ingresar. Se borra al enviar o cerrar. */
export const leerBorrador = k => { try { return JSON.parse(sessionStorage.getItem('borrador-' + k)); } catch { return null; } };
export const quitarBorrador = k => { try { sessionStorage.removeItem('borrador-' + k); } catch {} };
export const guardarBorrador = (k, d) => { try { sessionStorage.setItem('borrador-' + k, JSON.stringify(d)); } catch {} };

/** Paso actual, unido al botón Atrás del navegador. revisar(i) devuelve { campo: mensaje } con lo que falta en el paso i. */
export function usePasos(listo, revisar) {
  const [paso, poner] = useState(0), [faltas, ponerFaltas] = useState({}), form = useRef(null), titulo = useRef(null), enfocar = useRef('');
  const primero = hasta => { for (let i = 0; i < hasta; i++) if (Object.keys(revisar(i)).length) return i; return hasta; };
  const ultimo = useRef(primero); ultimo.current = primero;
  useEffect(() => { if (listo) poner(ultimo.current(history.state?.paso || 0)); }, [listo]);
  useEffect(() => { const f = e => { ponerFaltas({}); enfocar.current = 'titulo'; poner(ultimo.current(e.state?.paso || 0)); }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  useEffect(() => {
    const q = enfocar.current; enfocar.current = '';
    if (q === 'titulo') { titulo.current?.focus({ preventScroll: true }); titulo.current?.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    if (q === 'falta') { const e = form.current?.querySelector('[aria-invalid=true]'); e?.focus({ preventScroll: true }); e?.scrollIntoView({ block: 'center', behavior: 'instant' }); }
  }, [paso, faltas]);
  const ir = i => { ponerFaltas({}); enfocar.current = 'titulo'; if (i !== paso) history.pushState({ paso: i }, ''); poner(i); };
  const valido = () => { const f = revisar(paso), mal = Object.keys(f).length > 0; if (mal) enfocar.current = 'falta'; ponerFaltas(f); return !mal; };
  const limpiar = (...ks) => ponerFaltas(f => (ks.some(k => f[k]) ? Object.fromEntries(Object.entries(f).filter(([k]) => !ks.includes(k))) : f));
  return { paso, ir, faltas, limpiar, form, titulo, valido, seguir: () => valido() && ir(paso + 1) };
}

export function Avance({ pasos, paso, ir }) {
  const { L } = useIdioma();
  return <ol className="avance" aria-label={L('Pasos', 'Шаги')}>{pasos.map((t, i) => <li key={t} aria-current={i === paso ? 'step' : undefined} className={i < paso ? 'hecho' : ''}>
    {i < paso ? <button type="button" onClick={() => ir(i)}><b>{i + 1}</b><span>{t}</span></button> : <div><b>{i + 1}</b><span>{t}</span></div>}</li>)}</ol>;
}

export const Falta = ({ children }) => children ? <p className="error">{children}</p> : null;
/** Resumen para lectores de pantalla y para quien no ve el campo marcado. */
export function HayFaltas({ faltas }) {
  const { L } = useIdioma(), n = Object.keys(faltas).length;
  return <p className="error" role="alert">{n > 0 && (n === 1 ? L('Revisa el dato marcado en rojo.', 'Проверьте поле, выделенное красным.') : L(`Revisa los ${n} datos marcados en rojo.`, `Проверьте поля, выделенные красным: ${n}.`))}</p>;
}

export function Situacion({ intro, valor, alCambiar, falta }) {
  const { L } = useIdioma();
  const o = [['residente', L('Soy ciudadano o tengo residencia', 'Гражданин страны или есть вид на жительство')], ['visa', L('Tengo visa de estudio, trabajo u otra', 'Есть учебная, рабочая или другая виза')],
    ['boleto', L('Entro como turista y ya tengo boleto de salida', 'Въезжаю как турист, есть билет на выезд')], ['nose', L('Todavía no sé, necesito orientación', 'Пока не знаю, нужна помощь')]];
  return <fieldset><legend>{L('Tu situación en el país de destino', 'Ваш статус в стране прибытия')}</legend>
    <p className="suave">{intro} {L('En el embarque o en la frontera pueden preguntarte con qué permiso entras.', 'На границе или при посадке могут спросить, на каком основании вы въезжаете.')}</p>
    <div className="opciones">{o.map(([k, t]) => <Opcion key={k} name="situacion" checked={valor === k} aria-invalid={!!falta || undefined} onChange={() => alCambiar(k)}>{t}</Opcion>)}</div><Falta>{falta}</Falta></fieldset>;
}

export function faltasContacto(c, L, conNombre = true) {
  const f = {};
  if (conNombre && c.nombre.trim().length < 3) f.nombre = L('Escribe tu nombre y apellido.', 'Введите имя и фамилию.');
  if (!esCorreo(c.correo.trim())) f.correo = c.correo.trim() ? L('Revisa el correo: parece incompleto.', 'Проверьте адрес: он неполный.') : L('Escribe tu correo.', 'Введите адрес почты.');
  if (c.telefono.replace(/\D/g, '').length < 6) f.telefono = L('Escribe tu teléfono con código de país.', 'Введите телефон с кодом страны.');
  return f;
}
export function DatosContacto({ c, cambiar, faltas, sinNombre, children }) {
  const { L } = useIdioma(), p = k => ({ value: c[k], onChange: e => cambiar({ [k]: e.target.value }) });
  return <fieldset><legend>{L('A quién le respondemos', 'Кому ответить')}</legend>{children}
    {!sinNombre && <Campo texto={L('Nombre y apellido', 'Имя и фамилия')} falta={faltas.nombre}><input name="nombre" autoComplete="name" maxLength="100" {...p('nombre')} /></Campo>}
    <div className="par alto"><Campo texto={L('Correo', 'Эл. почта')} falta={faltas.correo}><input type="email" name="correo" autoComplete="email" maxLength="50" {...p('correo')} /></Campo>
      <Campo texto={L('Teléfono o WhatsApp', 'Телефон или WhatsApp')} falta={faltas.telefono}><input type="tel" name="telefono" autoComplete="tel" maxLength="30" placeholder="+51" {...p('telefono')} /></Campo></div></fieldset>;
}
export const Comentario = ({ valor, alCambiar }) => { const { L } = useIdioma(); return <Campo texto={L('Comentario (opcional)', 'Комментарий (необязательно)')}><textarea name="comentario" rows="3" maxLength="1000" value={valor} onChange={e => alCambiar(e.target.value)} /></Campo>; };

/** Nacionalidades frecuentes como sugerencia; se puede escribir cualquier otra. */
export function Nacionalidades() {
  const { L } = useIdioma();
  return <datalist id="nacionalidades">{[['Peruana', 'Перу'], ['Rusa', 'Россия'], ['Boliviana', 'Боливия'], ['Chilena', 'Чили'], ['Colombiana', 'Колумбия'], ['Ecuatoriana', 'Эквадор'], ['Venezolana', 'Венесуэла'], ['Argentina', 'Аргентина'], ['Mexicana', 'Мексика'], ['Española', 'Испания'], ['Bielorrusa', 'Беларусь'], ['Kazaja', 'Казахстан']].map(x => <option key={x[0]} value={L(...x)} />)}</datalist>;
}

export function Acepta({ valor, alCambiar, falta }) {
  const { L } = useIdioma();
  return <><label className="acepta"><input type="checkbox" name="acepta" checked={valor} aria-invalid={!!falta || undefined} onChange={e => alCambiar(e.target.checked)} /><span>{L('Acepto las condiciones y el uso de mis datos para atender esta solicitud.', 'Я принимаю условия и обработку моих данных для этой заявки.')} <a href={base + 'condiciones/'} target="_blank">{L('Leer condiciones', 'Условия')}</a>, <a href={base + 'cancelaciones/'} target="_blank">{L('devoluciones', 'возврат')}</a> {L('y', 'и')} <a href={base + 'privacidad/'} target="_blank">{L('privacidad', 'конфиденциальность')}</a></span></label><Falta>{falta}</Falta></>;
}
export const textoAcepta = L => L('Para enviar, acepta las condiciones.', 'Чтобы отправить заявку, примите условия.');
export const noGuardo = L => L('Tu navegador no pudo guardar la solicitud. Prueba fuera del modo privado; tus datos siguen aquí.', 'Браузер не смог сохранить заявку. Попробуйте вне приватного режима: данные остались на странице.');

/** Bloque del repaso final, con enlace para corregir. */
export function Repaso({ titulo, alCambiar, children }) {
  const { L } = useIdioma();
  return <section className="repaso"><div><h3>{titulo}</h3><button type="button" className="quitar" aria-label={`${L('Cambiar', 'Изменить')}: ${titulo}`} onClick={alCambiar}>{L('Cambiar', 'Изменить')}</button></div>{children}</section>;
}
