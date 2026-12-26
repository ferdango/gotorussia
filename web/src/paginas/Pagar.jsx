import { useEffect, useRef, useState } from 'react';
import { paquete } from '../catalogo.js';
import { base, hayPagos } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { cobrar, leerLink, prepararCheckout, simulado } from '../cobro.js';
import { guardadas, marcarPagada } from '../reservas.js';
import { Linea } from '../piezas.jsx';

/** Lee qué hay que cobrar: una reserva de este navegador (#r=) o un link firmado (#c=). El servicio vuelve a calcular o verificar el monto. */
function leer() {
  const h = new URLSearchParams(location.hash.slice(1)), c = h.get('c');
  if (c) { const d = leerLink(c); return d && { ...d, vencido: d.vence * 1000 < Date.now(), pedido: { link: c } }; }
  const r = guardadas().find(x => x.codigo === h.get('r') && !x.vuelo); if (!r) return null;
  return { codigo: r.codigo, reserva: r, correo: r.contacto.correo, nombre: r.contacto.nombre, monto: r.pago === 'total' ? r.total : r.anticipo, pagado: r.cobro,
    pedido: { reserva: { codigo: r.codigo, paquete: r.paquete, fecha: r.fecha, viajeros: r.viajeros.length, extras: r.extras, pago: r.pago, nombre: r.contacto.nombre, correo: r.contacto.correo, telefono: r.contacto.telefono } } };
}

export function Pagar() {
  const { L, T, idioma, listo } = useIdioma(), [d, poner] = useState(null), [estado, pasar] = useState('inicio'), [error, ponerError] = useState(''), [pago, pagar] = useState(null), titulo = useRef(null);
  useEffect(() => { const f = () => { const x = leer(); poner(x); pagar(x?.pagado || null); }; f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (pago) titulo.current?.focus(); }, [pago]);
  const dinero = n => 'US$ ' + n.toLocaleString(idioma === 'ru' ? 'ru' : 'en-US', { minimumFractionDigits: 2 });
  const mensajes = {
    red: L('No pudimos saber si el pago se completó. Puedes volver a intentarlo: si ya se cobró, no se cobrará otra vez.', 'Не удалось узнать результат оплаты. Можно повторить попытку: если деньги уже списаны, второго списания не будет.'),
    rechazado: L('El banco no aprobó el pago. No se cobró nada. Prueba con otra tarjeta o llama a tu banco.', 'Банк отклонил оплату. Деньги не списаны. Попробуйте другую карту или позвоните в банк.'),
    autenticacion: L('No se completó la verificación de tu banco. No se cobró nada.', 'Проверка банка не завершена. Деньги не списаны.'),
    vencido: L('Este link venció. Pídenos uno nuevo.', 'Срок ссылки истёк. Запросите новую.'),
    precio: L('El precio o la fecha cambió. Vuelve a preparar tu reserva.', 'Цена или дата изменилась. Оформите заявку заново.'),
    noactivo: L('El pago en línea todavía no está activo.', 'Онлайн-оплата пока недоступна.'),
  };
  const fallo = c => { ponerError(mensajes[c] || L('No se pudo procesar el pago. Revisa el link o escríbenos.', 'Не удалось провести оплату. Проверьте ссылку или напишите нам.')); pasar('inicio'); };
  const conToken = async token => {
    ponerError(''); pasar('cobrando');
    try { const r = await cobrar(d.pedido, token, d); const x = { id: r.id, monto: r.monto }; if (d.reserva) { marcarPagada(d.codigo, x); try { sessionStorage.setItem('recien', d.codigo); } catch {} } pagar(x); }
    catch (e) { fallo(e.message); }
  };
  const abrir = async () => {
    ponerError(''); if (simulado) return pasar('simular');
    pasar('abriendo');
    try { (await prepararCheckout({ ...d, idioma, alToken: conToken, alError: m => { ponerError(m || mensajes.rechazado); pasar('inicio'); } }))(); pasar('inicio'); }
    catch { ponerError(L('No cargó la ventana de pago. Revisa tu conexión e intenta otra vez.', 'Окно оплаты не загрузилось. Проверьте соединение и повторите.')); pasar('inicio'); }
  };
  if (!listo) return <div className="banda angosta"><h1>{L('Pagar tu viaje', 'Оплата поездки')}</h1></div>;
  if (!hayPagos || !d) return <div className="banda angosta"><h1>{L('Pagar tu viaje', 'Оплата поездки')}</h1><p>{!hayPagos ? mensajes.noactivo : L('No encontramos este pago. Abre el link completo que te enviamos o vuelve a preparar tu reserva.', 'Платёж не найден. Откройте полную ссылку или оформите заявку заново.')}</p><p><a className="boton" href={base + 'paquetes/'}>{L('Ver paquetes', 'Смотреть пакеты')}</a></p></div>;
  const p = d.reserva && paquete(d.reserva.paquete);
  return <div className="banda angosta"><h1 ref={titulo} tabIndex="-1">{pago ? L('Pago recibido', 'Оплата получена') : L('Pagar tu viaje', 'Оплата поездки')}</h1>
    <div className="boleto"><p>{L('Código de viaje', 'Код поездки')}</p><p className="cifra">{d.codigo}</p>
      <h3>{p ? T(p.nombre) : d.concepto}</h3>
      {p && <p>{d.reserva.pago === 'total' ? L('Pago total', 'Полная оплата') : L('Anticipo del viaje', 'Предоплата')}</p>}
      <Linea total a={pago ? L('Pagaste', 'Оплачено') : L('A pagar', 'К оплате')} b={dinero((pago || d).monto)} />
      {pago ? <><p>{L('Operación', 'Операция')} {pago.id}. {L('Guarda esta página o imprímela como comprobante del pago.', 'Сохраните или распечатайте эту страницу как подтверждение.')}</p>
        <div className="acciones">{d.reserva && <a className="boton" href={base + 'mi-viaje/'}>{L('Continuar con mi viaje', 'Перейти к поездке')}</a>}<button className="boton claro" onClick={() => print()}>{L('Imprimir', 'Распечатать')}</button></div></>
      : d.vencido ? <p className="error" role="alert">{mensajes.vencido}</p>
      : <><p className="error" role="alert">{error}</p>
        {estado === 'simular' ? <div className="simulador"><strong>Pago simulado, sin dinero real</strong><div className="acciones">
          <button className="boton" onClick={() => conToken('sim_aprobar')}>Aprobar</button><button className="boton" onClick={() => conToken('sim_banco')}>Pedir verificación</button><button className="boton claro" onClick={() => conToken('sim_rechazar')}>Rechazar</button></div></div>
        : <button className="boton grande" disabled={estado !== 'inicio'} onClick={abrir}>{estado === 'cobrando' ? L('Procesando el pago…', 'Обрабатываем оплату…') : estado === 'abriendo' ? L('Abriendo…', 'Открываем…') : L('Pagar con tarjeta', 'Оплатить картой')}</button>}
        <p className="suave" style={{ marginTop: 14 }}>{L('Los datos de tu tarjeta van directo a Culqi, la empresa que procesa el pago. Nosotros no los vemos.', 'Данные карты получает Culqi, компания, обрабатывающая платёж. Мы их не видим.')}</p>{d.reserva && <p><a href={`${base}mi-viaje/#v=${d.codigo}`}>{L('Volver a mi viaje sin pagar', 'Вернуться к поездке без оплаты')}</a></p>}</>}
    </div></div>;
}
