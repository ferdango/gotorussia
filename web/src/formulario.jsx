// Partes comunes de los formularios de paquetes y de vuelos.
import { useEffect, useRef } from 'react';
import { base } from './base.js';
import { useIdioma } from './idioma.jsx';
import { useCuenta } from './cuenta.js';
import { Campo } from './piezas.jsx';

export const Opcion = ({ children, ...r }) => <label><input type="radio" {...r} /><span>{children}</span></label>;

/** Lleva el foco al primer campo con problemas y devuelve qué falta, o '' si todo está bien. */
export function revisar(el, L) {
  for (const i of el.querySelectorAll('input:not([type]),textarea')) if (!i.value.trim()) i.value = '';
  const m = [...el.elements].find(e => e.willValidate && !e.checkValidity());
  if (!m) return '';
  m.focus();
  return m.name === 'acepta' ? L('Para enviar, acepta las condiciones.', 'Чтобы отправить заявку, примите условия.') : m.name === 'situacion' ? L('Elige tu situación en el país de destino.', 'Укажите ваш статус в стране прибытия.')
    : m.type === 'email' && m.value ? L('Revisa el correo: parece incompleto.', 'Проверьте адрес почты.') : L('Falta completar:', 'Заполните:') + ' ' + m.closest('label').querySelector('span').textContent;
}

export function Situacion({ intro }) {
  const { L } = useIdioma();
  return <fieldset><legend>{L('Tu situación en el país de destino', 'Ваш статус в стране прибытия')}</legend>
    <p className="suave">{intro} {L('En el embarque o en la frontera pueden preguntarte con qué permiso entras.', 'На границе или при посадке могут спросить, на каком основании вы въезжаете.')}</p>
    <div className="opciones">
      <Opcion name="situacion" value="residente" required>{L('Soy ciudadano o tengo residencia', 'Гражданин страны или есть вид на жительство')}</Opcion>
      <Opcion name="situacion" value="visa">{L('Tengo visa de estudio, trabajo u otra', 'Есть учебная, рабочая или другая виза')}</Opcion>
      <Opcion name="situacion" value="boleto">{L('Entro como turista y ya tengo boleto de salida', 'Въезжаю как турист, есть билет на выезд')}</Opcion>
      <Opcion name="situacion" value="nose">{L('Todavía no sé, necesito orientación', 'Пока не знаю, нужна помощь')}</Opcion></div></fieldset>;
}

/** Completa los campos vacíos con lo guardado en Mi cuenta. */
export function DatosContacto() {
  const { L } = useIdioma(), c = useCuenta(), caja = useRef(null);
  useEffect(() => { if (!c) return; const e = caja.current.form.elements, p = c.perfil; for (const [k, v] of Object.entries({ nombre: p.nombre, telefono: p.telefono, correo: c.correo || p.correo, nacionalidad: p.nacionalidad })) if (v && e[k] && !e[k].value) e[k].value = v; }, [!c]);
  return <fieldset ref={caja}><legend>{L('Contacto', 'Контакты')}</legend>
    <Campo texto={L('Nombre y apellido', 'Имя и фамилия')}><input name="nombre" autoComplete="name" required minLength="3" maxLength="100" /></Campo>
    <div className="par"><Campo texto={L('Correo', 'Эл. почта')}><input type="email" name="correo" autoComplete="email" required maxLength="50" /></Campo>
      <Campo texto={L('Teléfono o WhatsApp', 'Телефон или WhatsApp')}><input type="tel" name="telefono" autoComplete="tel" required minLength="6" maxLength="30" placeholder="+51" /></Campo></div>
    <Campo texto={L('Comentario (opcional)', 'Комментарий (необязательно)')}><textarea name="comentario" rows="3" maxLength="1000" /></Campo></fieldset>;
}

export function Acepta() {
  const { L } = useIdioma();
  return <label className="acepta"><input type="checkbox" name="acepta" required /><span>{L('Acepto las condiciones y el uso de mis datos para atender esta solicitud.', 'Я принимаю условия и обработку моих данных для этой заявки.')} <a href={base + 'condiciones/'} target="_blank">{L('Leer condiciones', 'Условия')}</a>, <a href={base + 'cancelaciones/'} target="_blank">{L('devoluciones', 'возврат')}</a> {L('y', 'и')} <a href={base + 'privacidad/'} target="_blank">{L('privacidad', 'конфиденциальность')}</a></span></label>;
}
