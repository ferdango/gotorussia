import { useEffect, useRef, useState } from 'react';
import { CONFIG, paquete } from '../catalogo.js';
import { base, pagoAlReservar } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { medir } from '../medicion.jsx';
import { Campo, Desglose } from '../piezas.jsx';
import { buscarReserva, canal, enlaceEnvio, guardadas } from '../reservas.js';

function Boleto({ r, nueva }) {
  const { L, T, usd, fechaLarga, tipo, ruta } = useIdioma(), p = paquete(r.paquete), prueba = r.estado === 'prueba';
  // Es un botón y no un enlace: Google Analytics registra la dirección de los enlaces externos, y esta lleva los datos del cliente.
  const enviar = () => { medir('enviar_solicitud', { paquete: r.paquete, canal }); if (canal === 'whatsapp') window.open(enlaceEnvio(r), '_blank', 'noopener'); else location.href = enlaceEnvio(r); };
  return <div className="boleto">
    {nueva && <h2>{r.cobro ? L('Recibimos tu pago', 'Мы получили оплату') : prueba ? L('Así se verá tu reserva', 'Так будет выглядеть заявка') : L('Tu solicitud está lista', 'Ваша заявка готова')}</h2>}
    <p>{L('Código de viaje', 'Код поездки')}</p><p className="cifra">{r.codigo}</p>
    {r.cobro && <p><strong>{L(`Pagaste ${usd(r.cobro.monto)}.`, `Оплачено: ${usd(r.cobro.monto)}.`)}</strong> {L('Operación', 'Операция')} {r.cobro.id}</p>}
    <p>{r.cobro && canal ? L('Envíanos ahora los datos de los viajeros para confirmar vuelo y hotel.', 'Отправьте нам данные путешественников, чтобы мы подтвердили рейс и отель.')
      : prueba ? <><strong>{L('Prueba, no enviada.', 'Тест, не отправлено.')}</strong> {L('Esta versión de la web es una muestra: tu solicitud quedó solo en este navegador y nadie la recibió.', 'Это демонстрационная версия: заявка сохранена только в этом браузере и никому не отправлена.')}</>
      : <><strong>{L('Falta enviarla.', 'Осталось отправить.')}</strong> {L('Todavía no la hemos recibido: pulsa el botón para enviárnosla. No pagas nada hasta que confirmemos.', 'Мы её ещё не получили: нажмите кнопку, чтобы отправить. Оплата только после подтверждения.')}</>}</p>
    <h3>{T(p.nombre)}</h3><p>{tipo(r.tipo)} · {ruta(p)}<br />{fechaLarga(r.fecha)} – {fechaLarga(r.hasta)}<br />{r.viajeros.map(v => v.nombre).join(', ')}</p>
    <Desglose c={r} />
    {!r.cobro && <p>{r.pago === 'anticipo' ? L(`Anticipo al confirmar: ${usd(r.anticipo)}`, `Предоплата после подтверждения: ${usd(r.anticipo)}`) : L('Elegiste pagar el total al confirmar.', 'Вы выбрали полную оплату после подтверждения.')}</p>}
    {nueva && !prueba && <p>{L('Con el código y tu correo puedes volver a verla en este mismo navegador.', 'С кодом и почтой вы сможете открыть заявку в этом же браузере.')}</p>}
    <div className="acciones">
      {canal && <button className="boton" onClick={enviar}>{canal === 'whatsapp' ? L('Enviar por WhatsApp', 'Отправить в WhatsApp') : L('Enviar por correo', 'Отправить по почте')}</button>}
      {pagoAlReservar && !r.cobro && <a className="boton" href={`${base}pagar/#r=${r.codigo}`}>{L('Pagar ahora', 'Оплатить сейчас')}</a>}
      <button className="boton claro" onClick={() => print()}>{L('Imprimir o guardar en PDF', 'Распечатать или сохранить PDF')}</button></div>
  </div>;
}

export function MiViaje() {
  const { L } = useIdioma(), [codigo, ponerCodigo] = useState(''), [correo, ponerCorreo] = useState(''), [r, poner] = useState(null), [nueva, esNueva] = useState(false), [falta, faltar] = useState(false), res = useRef(null);
  useEffect(() => {
    let c = null; try { c = sessionStorage.getItem('recien'); sessionStorage.removeItem('recien'); } catch {}
    const x = c && guardadas().find(r => r.codigo === c); if (!x) return;
    ponerCodigo(x.codigo); ponerCorreo(x.contacto.correo); esNueva(true); poner(x);
    medir('solicitud_lista', { paquete: x.paquete, tipo: x.tipo, mes_salida: x.fecha.slice(0, 7), viajeros: x.viajeros.length, currency: 'USD', value: x.total });
  }, []);
  useEffect(() => { if (r) res.current.focus(); }, [r]);
  const buscar = e => { e.preventDefault(); const x = buscarReserva(codigo, correo); esNueva(false); poner(x || null); faltar(!x); };
  return <div className="banda angosta"><h1>{L('Mi viaje', 'Моя поездка')}</h1>
    <form className="par" id="consulta" onSubmit={buscar}>
      <Campo texto={L('Código de viaje', 'Код поездки')}><input value={codigo} onChange={e => ponerCodigo(e.target.value)} required maxLength="20" placeholder="GTR-XXXXXX" autoCapitalize="characters" autoComplete="off" /></Campo>
      <Campo texto={L('Correo', 'Эл. почта')}><input type="email" value={correo} onChange={e => ponerCorreo(e.target.value)} required autoComplete="email" /></Campo>
      <button className="boton">{L('Buscar mi viaje', 'Найти')}</button></form>
    <p className="error" role="alert">{falta && L('No hay una solicitud con ese código y ese correo en este navegador.', 'В этом браузере нет заявки с таким кодом и почтой.')}</p>
    <div ref={res} tabIndex="-1">{r && <Boleto r={r} nueva={nueva} />}</div></div>;
}
