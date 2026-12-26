import { useEffect, useRef, useState } from 'react';
import { CONFIG, paquete } from '../catalogo.js';
import { base, pagoAlReservar } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { medir } from '../medicion.jsx';
import { Campo, Desglose } from '../piezas.jsx';
import { avisar } from '../aviso.jsx';
import { sincronizar } from '../cuenta.js';
import { buscarReserva, canal, enlaceEnvio, guardadas, marcarEnvio, rutaVuelo } from '../reservas.js';
import { EQUIPAJES } from '../vuelos.js';

function DatosVuelo({ v }) {
  const { L, T, fechaLarga, idioma } = useIdioma();
  return <><h3>{rutaVuelo(v, idioma)}</h3><p>{v.tipo === 'ida' ? L('Solo ida', 'В одну сторону') : L('Ida y vuelta', 'Туда и обратно')}<br />{fechaLarga(v.ida)}{v.regreso && ` – ${fechaLarga(v.regreso)}`}{v.flexible && <><br />{L('Fechas flexibles: 3 días antes o después', 'Даты можно сдвинуть на 3 дня')}</>}<br />
    {[`${L('Adultos', 'Взрослые')}: ${v.adultos}`, v.ninos > 0 && `${L('niños', 'дети')}: ${v.ninos}`, v.bebes > 0 && `${L('bebés', 'младенцы')}: ${v.bebes}`].filter(Boolean).join(', ')}<br />{T(EQUIPAJES[v.equipaje])}</p>
    <p>{L('El precio te lo enviamos con las opciones de vuelo.', 'Цену мы пришлём вместе с вариантами перелёта.')}</p></>;
}

function Recorrido({ r }) {
  const { L } = useIdioma(), e = r.estadoCuenta;
  if (e === 'cancelada') return <p className="nota">{L('Este viaje está cancelado.', 'Поездка отменена.')}</p>;
  const pasos = [L('Preparada', 'Подготовлена'), L('Enviada', 'Отправлена'), r.vuelo ? L('Precio confirmado', 'Цена подтверждена') : L('Vuelo y hotel confirmados', 'Рейс и отель подтверждены'), r.cobro && r.pago === 'anticipo' ? L('Saldo pagado', 'Остаток оплачен') : L('Pagada', 'Оплачена')];
  const va = e === 'pagada' ? 4 : e === 'confirmada' ? 3 : e === 'revision' ? 2 : 1;
  const hecho = i => i < va || (i === 3 && r.cobro && r.pago === 'total');
  return <ol className="recorrido" aria-label={L('Estado de tu solicitud', 'Статус заявки')}>{pasos.map((t, i) => <li key={t} className={hecho(i) ? 'hecho' : ''} aria-current={i === va && !hecho(i) ? 'step' : undefined}>{t}{hecho(i) && <span className="oculto"> ({L('hecho', 'готово')})</span>}</li>)}</ol>;
}

function Boleto({ r: dado, nueva }) {
  const { L, T, usd, fechaLarga, tipo, ruta } = useIdioma(), [abierto, abrir] = useState(false), r = abierto ? { ...dado, envio: true } : dado, p = paquete(r.paquete), prueba = r.estado === 'prueba', avanzada = r.estadoCuenta && r.estadoCuenta !== 'guardada';
  // Es un botón y no un enlace: Google Analytics registra la dirección de los enlaces externos, y esta lleva los datos del cliente.
  const enviar = () => { medir('enviar_solicitud', { paquete: r.paquete || 'solo-vuelo', canal }); marcarEnvio(r.codigo); abrir(true); if (canal === 'whatsapp') window.open(enlaceEnvio(r), '_blank', 'noopener'); else location.href = enlaceEnvio(r); };
  const copiar = async () => { try { await navigator.clipboard.writeText(r.codigo); avisar({ texto: L('Código copiado.', 'Код скопирован.') }); } catch { avisar({ texto: L('No se pudo copiar. Anota el código.', 'Не удалось скопировать. Запишите код.') }); } };
  const app = canal === 'whatsapp' ? 'WhatsApp' : L('tu correo', 'почту');
  return <div className="boleto">
    <p>{L('Código de viaje', 'Код поездки')}</p><p className="cifra">{r.codigo} <button className="quitar" onClick={copiar}>{L('Copiar', 'Скопировать')}</button></p>
    <Recorrido r={r} />
    {r.cobro && <p><strong>{L(`Pagaste ${usd(r.cobro.monto)}.`, `Оплачено: ${usd(r.cobro.monto)}.`)}</strong> {L('Operación', 'Операция')} {r.cobro.id}</p>}
    {!avanzada && <p>{r.cobro && canal ? L('Envíanos ahora los datos de los viajeros para confirmar vuelo y hotel.', 'Отправьте нам данные путешественников, чтобы мы подтвердили рейс и отель.')
      : prueba ? <><strong>{L('Prueba, no enviada.', 'Тест, не отправлено.')}</strong> {L('Esta versión de la web es una muestra: tu solicitud quedó solo en este navegador y nadie la recibió.', 'Это демонстрационная версия: заявка сохранена только в этом браузере и никому не отправлена.')}</>
      : r.envio ? L(`Abriste ${app} para enviarla. Si no llegaste a mandar el mensaje, ábrelo otra vez.`, `Вы открыли ${app} для отправки. Если сообщение не ушло, откройте ещё раз.`)
      : <><strong>{L('Falta enviarla.', 'Осталось отправить.')}</strong> {L('Todavía no la hemos recibido: pulsa el botón para enviárnosla. No pagas nada hasta que confirmemos.', 'Мы её ещё не получили: нажмите кнопку, чтобы отправить. Оплата только после подтверждения.')}</>}</p>}
    <div className="acciones">
      {canal && !avanzada && <button className={r.envio ? 'boton claro' : 'boton'} onClick={enviar}>{r.envio ? L(`Abrir ${app} otra vez`, `Открыть ${app} снова`) : canal === 'whatsapp' ? L('Enviar por WhatsApp', 'Отправить в WhatsApp') : L('Enviar por correo', 'Отправить по почте')}</button>}
      {pagoAlReservar && !r.cobro && !r.vuelo && <a className="boton" href={`${base}pagar/#r=${r.codigo}`}>{L('Pagar ahora', 'Оплатить сейчас')}</a>}</div>
    <hr />
    {r.vuelo ? <DatosVuelo v={r.vuelo} /> : <><h3>{T(p.nombre)}</h3><p>{tipo(r.tipo)} · {ruta(p)}<br />{fechaLarga(r.fecha)} – {fechaLarga(r.hasta)}<br />{r.viajeros.map(v => v.nombre).join(', ')}</p>
    <Desglose c={r} />
    {!r.cobro && <p>{r.pago === 'anticipo' ? L(`Anticipo al confirmar: ${usd(r.anticipo)}`, `Предоплата после подтверждения: ${usd(r.anticipo)}`) : L('Elegiste pagar el total al confirmar.', 'Вы выбрали полную оплату после подтверждения.')}</p>}</>}
    <div className="acciones menores"><button className="quitar" onClick={() => print()}>{L('Imprimir o guardar en PDF', 'Распечатать или сохранить PDF')}</button>
      <a href={`${base}${r.vuelo ? 'vuelos' : 'reservar'}/#como=${r.codigo}`}>{L('Hacer otra igual con cambios', 'Создать похожую заявку')}</a><a href={`${base}contacto/#v=${r.codigo}`}>{L('Necesito ayuda', 'Нужна помощь')}</a></div>
    {nueva && !prueba && <p className="suave">{L('Queda guardada en Mi cuenta. Con el código y tu correo también puedes buscarla en este navegador.', 'Заявка сохранена в кабинете. Её можно найти в этом браузере по коду и почте.')}</p>}
  </div>;
}

export function MiViaje() {
  const { L } = useIdioma(), [codigo, ponerCodigo] = useState(''), [correo, ponerCorreo] = useState(''), [r, poner] = useState(null), [nueva, esNueva] = useState(false), [falta, faltar] = useState(false), res = useRef(null);
  useEffect(() => {
    let c = null; try { c = sessionStorage.getItem('recien'); sessionStorage.removeItem('recien'); } catch {}
    sincronizar().then(() => poner(x => (x && guardadas().find(g => g.codigo === x.codigo)) || x)).catch(() => {});   // si hay sesión, la solicitud nueva queda en la cuenta
    const v = new URLSearchParams(location.hash.slice(1)).get('v'), y = v && guardadas().find(r => r.codigo === v); if (y) { ponerCodigo(y.codigo); ponerCorreo(y.contacto.correo); poner(y); return; }
    const x = c && guardadas().find(r => r.codigo === c); if (!x) return;
    ponerCodigo(x.codigo); ponerCorreo(x.contacto.correo); esNueva(true); poner(x);
    if (x.vuelo) return medir('cotizacion_vuelo_lista', { origen: x.vuelo.de, destino: x.vuelo.a, tipo: x.tipo, mes_salida: x.fecha.slice(0, 7), viajeros: x.vuelo.adultos + x.vuelo.ninos + x.vuelo.bebes });
    medir('solicitud_lista', { paquete: x.paquete, tipo: x.tipo, mes_salida: x.fecha.slice(0, 7), viajeros: x.viajeros.length, currency: 'USD', value: x.total });
  }, []);
  useEffect(() => { if (r) res.current.focus(); }, [r?.codigo]);
  const buscar = e => { e.preventDefault(); const x = buscarReserva(codigo, correo); faltar(!x); if (x) { esNueva(false); poner(x); } };
  const buscador = <><form className="par" id="consulta" onSubmit={buscar}>
      <Campo texto={L('Código de viaje', 'Код поездки')}><input value={codigo} onChange={e => ponerCodigo(e.target.value)} required maxLength="20" placeholder="GTR-XXXXXX" autoCapitalize="characters" autoComplete="off" /></Campo>
      <Campo texto={L('Correo', 'Эл. почта')}><input type="email" value={correo} onChange={e => ponerCorreo(e.target.value)} required autoComplete="email" /></Campo>
      <button className="boton">{L('Buscar mi viaje', 'Найти')}</button></form>
    <p className="error" role="alert">{falta && L('No hay una solicitud con ese código y ese correo en este navegador. Revisa el código o ábrela en el equipo donde la hiciste.', 'В этом браузере нет заявки с таким кодом и почтой. Проверьте код или откройте её на том устройстве, где оформляли.')}</p></>;
  const h = !r || !nueva ? L('Mi viaje', 'Моя поездка') : r.cobro ? L('Recibimos tu pago', 'Мы получили оплату') : r.estado === 'prueba' ? L('Así se verá tu solicitud', 'Так будет выглядеть заявка') : L('Tu solicitud está lista', 'Ваша заявка готова');
  return <div className="banda angosta"><h1 ref={res} tabIndex="-1">{h}</h1>
    {r ? <><Boleto key={r.codigo} r={r} nueva={nueva} /><details className="aire"><summary>{L('Buscar otro viaje', 'Найти другую поездку')}</summary>{buscador}</details></>
      : <><p>{L('Escribe el código que te dimos y el correo que usaste.', 'Введите код поездки и почту, которую вы указали.')}</p>{buscador}</>}
    <p className="aire1"><a href={base + 'mi-cuenta/'}>{L('Ver todos mis viajes en Mi cuenta', 'Все поездки в кабинете')}</a></p></div>;
}
