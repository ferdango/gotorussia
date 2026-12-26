// Páginas generales de la tienda. Los textos legales van solo en español hasta que los revise un abogado.
import { useEffect, useRef, useState } from 'react';
import { CONFIG } from '../catalogo.js';
import { base, hayPagos, pagoAlReservar } from '../base.js';
import { enLinea, useCuenta } from '../cuenta.js';
import { useIdioma } from '../idioma.jsx';
import { CambiarPermiso } from '../medicion.jsx';
import { Campo } from '../piezas.jsx';
import { Lista, PREGUNTAS } from '../preguntas.jsx';

const pct = CONFIG.anticipo * 100, dia = CONFIG.saldoDias;
const Texto = ({ titulo, children }) => <div className="banda angosta texto"><h1>{titulo}</h1>{children}</div>;
const Legal = () => <p className="nota">Texto propuesto. Debe revisarlo un abogado antes del lanzamiento. <span lang="ru">Юридический текст доступен на испанском языке.</span></p>;

const llano = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function Preguntas() {
  const { L } = useIdioma(), [q, buscar] = useState(''), b = llano(q.trim()).split(/\s+/).filter(x => x.length > 2);
  const temas = PREGUNTAS.map(([t, l]) => [t, l.filter(x => b.every(w => llano(L(...x[0]) + ' ' + L(...x[1])).includes(w)))]).filter(([, l]) => l.length);
  const atajos = [['como-comprar/', L('Cómo comprar y pagar', 'Как купить и оплатить')], ['cancelaciones/', L('Cambios y devoluciones', 'Изменения и возврат')], ['mi-viaje/', L('Buscar mi viaje', 'Найти поездку')], ['contacto/', L('Contacto', 'Контакты')]];
  return <Texto titulo={L('Ayuda', 'Помощь')}>
    <Campo texto={L('Busca tu duda', 'Поиск по вопросам')}><input type="search" value={q} placeholder={L('Por ejemplo: visa, maleta, cancelar', 'Например: виза, багаж, отмена')} onChange={e => buscar(e.target.value)} /></Campo>
    <nav className="chips aire1" aria-label={L('Temas de ayuda', 'Разделы помощи')}>{atajos.map(([u, t]) => <a key={u} href={base + u}>{t}</a>)}</nav>
    <div aria-live="polite">{temas.map(([t, l]) => <section key={t[0]}><h2>{L(...t)}</h2><Lista L={L} l={l} /></section>)}{!temas.length && <p className="aire">{L('No encontramos esa duda. Prueba con otra palabra o escríbenos.', 'Ничего не найдено. Попробуйте другое слово или напишите нам.')}</p>}</div>
    <p className="aire"><a className="boton" href={base + 'contacto/'}>{L('Hacer otra pregunta', 'Задать другой вопрос')}</a></p></Texto>;
}

export function ComoComprar() {
  const { L } = useIdioma();
  const pasos = [
    [L('Elige y calcula', 'Выберите и рассчитайте'), L('En cada paquete pones la fecha y los viajeros, y ves el total con vuelo.', 'На странице пакета укажите дату и число путешественников — вы увидите полную цену с перелётом.')],
    [L('Prepara tu solicitud', 'Подготовьте заявку'), L('Nos das los nombres y un contacto. Recibes un código de viaje.', 'Укажите имена и контакты. Вы получите код поездки.')],
    [L('Confirmamos', 'Мы подтверждаем'), L('Te decimos la aerolínea, los hoteles y el precio final.', 'Сообщаем авиакомпанию, отели и окончательную цену.')],
    [L('Paga', 'Оплатите'), L(`El ${pct} % primero y el saldo ${dia} días antes de salir, o todo de una vez.`, `Сначала ${pct} %, остаток за ${dia} дней до вылета, или всю сумму сразу.`)],
  ];
  return <><div className="banda"><h1>{L('Cómo comprar y pagar', 'Как купить и оплатить')}</h1><ol className="pasos aire">{pasos.map(([t, d]) => <li key={t}><h2 className="menor">{t}</h2><p>{d}</p></li>)}</ol></div>
    <div className="banda rosa"><div className="angosta texto">
      <h2>{L('Formas de pago', 'Способы оплаты')}</h2>
      {hayPagos ? <ul><li>{L('Con link: te lo enviamos cuando confirmamos el viaje y pagas con tarjeta.', 'По ссылке: мы пришлём её после подтверждения, оплата картой.')}</li>{pagoAlReservar && <li>{L('En la web: pagas con tarjeta al terminar tu reserva. Si no podemos confirmar el viaje, te devolvemos todo.', 'На сайте: оплата картой сразу после оформления. Если мы не сможем подтвердить поездку, вернём всю сумму.')}</li>}</ul>
        : <p className="nota">{L('El pago en línea todavía no está activo.', 'Онлайн-оплата пока недоступна.')}</p>}
      <p>{L('Los precios están en dólares de EE. UU. Tu banco puede sumar su propia comisión o tipo de cambio.', 'Цены указаны в долларах США. Ваш банк может применить свою комиссию или курс.')}</p>
      <p>{L('Las tarjetas emitidas en Rusia no funcionan fuera de ese país. Si pagas desde Rusia, escríbenos antes de reservar.', 'Карты, выпущенные в России, за рубежом не работают. Если вы платите из России, напишите нам до бронирования.')}</p>
      <h2>{L('Si compras solo el vuelo', 'Если вы покупаете только перелёт')}</h2>
      <p>{L('Te enviamos opciones con precio y fecha de vencimiento. Cuando eliges una, pagas el total y emitimos el boleto. El pago en dos partes es solo para paquetes.', 'Мы присылаем варианты с ценой и сроком действия. После выбора вы оплачиваете всю сумму, и мы оформляем билет. Оплата в два этапа доступна только для пакетов.')}</p>
      <h2>{L('Paga con seguridad', 'Платите безопасно')}</h2>
      <p>{L('Nunca te pediremos el número de tu tarjeta ni su código por WhatsApp o correo. Si alguien lo hace en nuestro nombre, no respondas.', 'Мы никогда не просим номер карты или код в WhatsApp или по почте. Если кто-то делает это от нашего имени, не отвечайте.')}</p>
      <p><a href={base + 'cancelaciones/'}>{L('Ver cambios y devoluciones', 'Изменения и возврат')}</a></p></div></div></>;
}

export function Cancelaciones() {
  const { L } = useIdioma();
  const reglas = [[L('60 días o más antes', 'За 60 дней и более'), L('Todo, menos lo que cobre la aerolínea', 'Всё, кроме удержаний авиакомпании')], [L('Entre 59 y 30 días', 'От 59 до 30 дней'), L('70 % de hotel y servicios', '70 % стоимости отеля и услуг')],
    [L('Entre 29 y 15 días', 'От 29 до 15 дней'), L('40 % de hotel y servicios', '40 % стоимости отеля и услуг')], [L('14 días o menos', 'За 14 дней и менее'), L('Solo lo que devuelvan los proveedores', 'Только то, что вернут поставщики')]];
  return <Texto titulo={L('Cambios y devoluciones', 'Изменения и возврат')}>
    <p className="nota">{L('Texto propuesto. Debe revisarlo un abogado antes del lanzamiento.', 'Проект текста. До запуска его должен проверить юрист.')}</p>
    <h2>{L('Si cancelas un paquete', 'Если вы отменяете пакет')}</h2>
    <table className="reglas"><thead><tr><th>{L('Cuándo cancelas', 'Когда вы отменяете')}</th><th>{L('Qué se devuelve', 'Что возвращается')}</th></tr></thead><tbody>{reglas.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
    <p>{L('El boleto aéreo sigue las reglas de su tarifa. Te las decimos antes de pagar.', 'Для авиабилета действуют правила тарифа. Мы сообщим их до оплаты.')}</p>
    <h2>{L('Si compraste solo el vuelo', 'Если вы купили только перелёт')}</h2>
    <p>{L('La tabla no se aplica. Los cambios y devoluciones dependen de la aerolínea y de tu tarifa: algunas no devuelven nada. Te lo decimos junto con el precio.', 'Таблица не применяется. Обмен и возврат зависят от авиакомпании и тарифа: некоторые билеты невозвратные. Мы сообщим об этом вместе с ценой.')}</p>
    <h2>{L('Si cancelamos nosotros', 'Если отменяем мы')}</h2>
    <p>{L('Tú eliges: te devolvemos todo lo pagado o te proponemos otra fecha.', 'Выбираете вы: возврат всей суммы или другая дата.')}</p>
    <h2>{L('Si quieres cambiar algo', 'Если нужно что-то изменить')}</h2>
    <p>{L('Escríbenos con tu código de viaje. Te diremos si el cambio es posible y cuánto cuesta antes de hacerlo.', 'Напишите нам и укажите код поездки. Мы сообщим, возможно ли изменение и сколько оно стоит, прежде чем его вносить.')}</p>
    <p><a className="boton" href={base + 'contacto/'}>{L('Pedir un cambio o una devolución', 'Запросить изменение или возврат')}</a></p></Texto>;
}

export function Nosotros() {
  const { L } = useIdioma();
  const datos = [[L('Razón social', 'Юридическое название'), CONFIG.razonSocial], ['RUC', CONFIG.ruc], [L('Dirección', 'Адрес'), CONFIG.direccion]];
  return <Texto titulo={L('Quiénes somos', 'О нас')}>
    <p>{L('Go to Russia es una agencia de viajes dedicada a una sola ruta: Perú y Rusia, en los dos sentidos.', 'Go to Russia — турагентство, которое занимается одним направлением: Перу и Россия, в обе стороны.')}</p>
    <h2>{L('Qué vendemos', 'Что мы продаём')}</h2>
    <p>{L('Paquetes con vuelo y hotel: de ida, para quien va a estudiar o vive en Rusia; de vuelta, para quien regresa al Perú; y de ida y vuelta, para vacaciones.', 'Пакеты с перелётом и отелем: в Россию — для тех, кто едет учиться или живёт там; в Перу — для тех, кто возвращается домой; туда и обратно — для отпуска.')}</p>
    <p>{L('También vendemos solo el vuelo, del Perú a cualquier ciudad de Rusia con aeropuerto abierto.', 'Также продаём отдельно авиабилеты из Перу в любой российский город с работающим аэропортом.')}</p>
    <h2>{L('Cómo trabajamos', 'Как мы работаем')}</h2>
    <ul><li>{L('El precio de cada paquete incluye el vuelo.', 'Цена каждого пакета включает перелёт.')}</li><li>{L('Te decimos la aerolínea y el hotel antes de confirmar el viaje.', 'Мы сообщаем авиакомпанию и отель до подтверждения поездки.')}</li><li>{L('Te atendemos en español y en ruso.', 'Мы говорим по-испански и по-русски.')}</li></ul>
    <h2>{L('Datos de la empresa', 'Данные компании')}</h2>
    {datos.map(([a, b]) => <div className="linea" key={a}><span>{a}</span><span>{b || L('Por publicar', 'Будет указано')}</span></div>)}
    <h2>{L('Protección de menores', 'Защита детей')}</h2>
    <p>{L('Rechazamos la explotación sexual de niñas, niños y adolescentes en el turismo y denunciamos cualquier caso que conozcamos.', 'Мы не приемлем сексуальную эксплуатацию детей и подростков в туризме и сообщаем о каждом известном нам случае.')}</p></Texto>;
}

export function Contacto() {
  const { L } = useIdioma(), { whatsapp, correo } = CONFIG, hay = whatsapp || correo, [faltas, ponerFaltas] = useState({}), cuenta = useCuenta(), form = useRef(null);
  useEffect(() => { const e = form.current.elements, v = new URLSearchParams(location.hash.slice(1)).get('v'); if (v) { e.codigo.value = v.slice(0, 20); e.tema.selectedIndex = 1; } }, []);
  useEffect(() => { const e = form.current.elements.nombre; if (cuenta?.perfil.nombre && !e.value) e.value = cuenta.perfil.nombre; }, [!cuenta]);
  useEffect(() => { form.current.querySelector('[aria-invalid=true]')?.focus(); }, [faltas]);
  const temas = [L('Quiero comprar un viaje', 'Хочу купить поездку'), L('Ya tengo una reserva', 'У меня есть бронь'), L('Cambio o devolución', 'Изменение или возврат'), L('Mis datos personales', 'Мои персональные данные'), L('Otro tema', 'Другое')];
  const enviar = e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)), f = {};
    if (!d.nombre.trim()) f.nombre = L('Escribe tu nombre.', 'Напишите имя.'); if (!d.mensaje.trim()) f.mensaje = L('Escribe tu mensaje.', 'Напишите сообщение.'); ponerFaltas(f); if (Object.keys(f).length) return;
    const t = encodeURIComponent([d.tema, `Nombre: ${d.nombre}`, d.codigo && `Código de viaje: ${d.codigo}`, d.mensaje].filter(Boolean).join('\n'));
    if (whatsapp) window.open(`https://wa.me/${whatsapp}?text=${t}`, '_blank', 'noopener'); else location.href = `mailto:${correo}?subject=${encodeURIComponent(d.tema)}&body=${t}`;
  };
  return <Texto titulo={L('Contacto', 'Контакты')}>
    {!hay && <p className="nota">{L('Todavía no hemos publicado un canal de atención. Este formulario se activará con el lanzamiento.', 'Канал связи ещё не опубликован. Форма заработает после запуска.')}</p>}
    {whatsapp && <p>WhatsApp: <a href={'https://wa.me/' + whatsapp}>+{whatsapp}</a></p>}{correo && <p>{L('Correo', 'Эл. почта')}: <a href={'mailto:' + correo}>{correo}</a></p>}
    <form ref={form} noValidate onSubmit={enviar}><fieldset disabled={!hay}>
      <Campo texto={L('Tema', 'Тема')}><select name="tema">{temas.map(t => <option key={t}>{t}</option>)}</select></Campo>
      <div className="par alto"><Campo texto={L('Nombre y apellido', 'Имя и фамилия')} falta={faltas.nombre}><input name="nombre" autoComplete="name" maxLength="100" /></Campo><Campo texto={L('Código de viaje (opcional)', 'Код поездки (необязательно)')}><input name="codigo" maxLength="20" placeholder="GTR-XXXXXX" /></Campo></div>
      <Campo texto={L('Mensaje', 'Сообщение')} falta={faltas.mensaje}><textarea name="mensaje" rows="5" maxLength="1000" /></Campo>
      <button className="boton">{whatsapp || !hay ? L('Escribir por WhatsApp', 'Написать в WhatsApp') : L('Escribir un correo', 'Написать письмо')}</button></fieldset></form>
    <p>{L('¿Quieres presentar un reclamo formal?', 'Хотите подать официальную жалобу?')} <a href={base + 'reclamaciones/'}>{L('Ir al Libro de reclamaciones', 'Открыть книгу жалоб')}</a></p></Texto>;
}

export function Condiciones() {
  return <Texto titulo="Términos y condiciones"><Legal />
    <h2>Quién vende</h2><p>{CONFIG.razonSocial ? `Go to Russia es una marca de ${CONFIG.razonSocial}, RUC ${CONFIG.ruc}.` : 'La razón social y el RUC de Go to Russia se publicarán antes del lanzamiento.'}</p>
    {enLinea && <><h2>Tu cuenta</h2><p>Crear una cuenta es gratis y no es obligatorio para comprar. Cuida tu contraseña y avísanos si alguien entró sin tu permiso. Puedes borrar la cuenta cuando quieras.</p></>}
    <h2>Reserva y contrato</h2>
    <p>Enviar una solicitud no obliga a pagar. Go to Russia confirma por escrito la disponibilidad, la aerolínea, los hoteles y el precio final. El contrato empieza cuando el viajero acepta esa confirmación y paga el {pct} % o el total.</p>
    {pagoAlReservar && <p>Si el viajero paga al reservar y Go to Russia no puede confirmar el viaje en las condiciones mostradas, puede aceptar la alternativa que se le proponga o recibir de vuelta todo lo pagado.</p>}
    <h2>Precio y saldo</h2>
    <p>Los precios están en dólares de EE. UU., por persona y en habitación doble. El saldo se paga hasta {dia} días antes de la salida. Lo que incluye cada paquete está en su página.</p>
    <h2>Compra de solo vuelo</h2>
    <p>La web no muestra precios de vuelos: Go to Russia los cotiza por escrito, con su fecha de vencimiento. El boleto se emite después de pagar el total. El transporte lo realiza la aerolínea, con sus condiciones y las reglas de la tarifa elegida.</p>
    <h2>Cambios y cancelaciones</h2><p>Se aplican las reglas de <a href={base + 'cancelaciones/'}>Cambios y devoluciones</a>.</p>
    <h2>Documentos de viaje</h2>
    <p>Cada viajero es responsable de tener pasaporte, visas y seguros. Go to Russia orienta, pero la autoridad migratoria de cada país decide el ingreso. En los paquetes de solo ida o solo vuelta el viajero debe poder demostrar su permiso de estadía o un boleto de salida.</p>
    <h2>Reclamos</h2><p>Puedes usar el <a href={base + 'reclamaciones/'}>Libro de reclamaciones</a>. Eso no te impide acudir a Indecopi.</p>
    <h2>Tus datos</h2><p>Explicamos cómo los usamos en <a href={base + 'privacidad/'}>Privacidad y cookies</a>.</p></Texto>;
}

export function Privacidad() {
  return <Texto titulo="Privacidad y cookies"><Legal />
    <h2>Qué datos usamos</h2><p>Tu nombre, nacionalidad, correo y teléfono, y los nombres de quienes viajan contigo. Los usamos para cotizar y gestionar tu viaje.</p>
    <h2>Mi cuenta</h2><p>{enLinea ? 'Si creas una cuenta, guardamos en línea tu correo, tu contraseña cifrada (nadie de Go to Russia puede verla), tus datos de contacto, tus favoritos, los viajeros que agregues y tus solicitudes. Los almacena Supabase, nuestro proveedor, en servidores fuera del Perú. Puedes borrar la cuenta desde Seguridad.' : 'Tus datos, favoritos y viajeros se guardan solo en tu navegador. Puedes borrarlos desde Mi cuenta.'} Si agregas a otras personas, avísales. No guardamos números de pasaporte ni de tarjeta.</p>
    <h2>Con quién los compartimos</h2><p>Solo con las aerolíneas, hoteles y operadores que los necesitan, incluso fuera del Perú. No los vendemos.</p>
    {hayPagos && <p>Si pagas con tarjeta, Culqi recibe los datos de la tarjeta y procesa el pago. A Go to Russia solo le llegan el resultado, el monto y los datos de tu reserva.</p>}
    <h2>Tus derechos</h2><p>Puedes pedir ver, corregir o borrar tus datos, u oponerte a su uso, según la Ley 29733 de Protección de Datos Personales. {CONFIG.correo ? `Escribe a ${CONFIG.correo}.` : 'El correo para hacerlo está pendiente de definir.'} Si no te respondemos, puedes reclamar ante la Autoridad Nacional de Protección de Datos Personales.</p>
    <h2 id="cookies">Cookies y datos en tu navegador</h2>
    <p>Este navegador guarda tu idioma, tu última búsqueda, los últimos paquetes que viste, lo que guardas en Mi cuenta y las solicitudes que preparas. Mientras llenas una reserva también recuerda lo que escribes, hasta que la envías o cierras la pestaña. Se borran si limpias los datos del sitio.</p>
    <p>{CONFIG.analitica ? 'Si nos das permiso, usamos Google Analytics para contar visitas y saber qué paquetes interesan. Google puede guardar esos datos fuera del Perú. No le enviamos tu nombre, correo ni teléfono.' : 'Hoy no usamos cookies de medición ni de publicidad.'}</p>
    <CambiarPermiso />
    <p>Las letras de esta web se cargan desde Google Fonts, que recibe tu dirección IP al hacerlo.</p></Texto>;
}
