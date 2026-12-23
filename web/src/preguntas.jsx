import { CONFIG } from './catalogo.js';
import { hayPagos } from './base.js';
import { enLinea } from './cuenta.js';
import { DIAS_MINIMOS_VUELO } from './vuelos.js';

/** Preguntas por tema: [pregunta, respuesta], cada una en [español, ruso]. La portada muestra las marcadas con true. */
const dia = CONFIG.saldoDias, pct = CONFIG.anticipo * 100;
export const PREGUNTAS = [
  [['Antes de comprar', 'Перед покупкой'], [
    [['¿Puedo comprar solo la ida?', 'Можно ли купить билет только в одну сторону?'], ['Sí. Si entras sin visa, pueden pedirte un boleto de salida; si vas a estudiar o vives allá, tu visa o residencia. Te lo preguntamos al reservar para que no tengas problemas al embarcar.', 'Да. Если вы въезжаете без визы, вам могут понадобиться билет на выезд, учебная виза или вид на жительство. Мы спросим об этом при бронировании.'], true],
    [['¿Venden solo el vuelo?', 'Можно купить только авиабилет?'], ['Sí, del Perú a cualquier ciudad de Rusia con aeropuerto abierto. Pides la cotización en Vuelos y te enviamos opciones con precio.', 'Да, из Перу в любой российский город с работающим аэропортом. Отправьте запрос в разделе «Билеты», и мы пришлём варианты с ценой.'], true],
    [['¿Qué incluye el precio de un paquete?', 'Что входит в цену пакета?'], ['Vuelo con equipaje, hotel con desayuno, traslados y las visitas del programa. La lista completa está en la página de cada paquete.', 'Перелёт с багажом, отель с завтраком, трансферы и экскурсии из программы. Полный список есть на странице каждого пакета.'], true],
    [['Viajo solo. ¿Pago más?', 'Я путешествую один. Доплачивать нужно?'], ['El precio es por persona en habitación doble. Si el número de viajeros es impar, se suma una habitación individual y lo ves en el cálculo.', 'Цена указана за человека в двухместном номере. При нечётном числе путешественников добавляется один одноместный номер — он виден в расчёте.'], true],
    [['¿Con cuánta anticipación reservo?', 'За сколько дней бронировать?'], [`Un paquete, con al menos ${CONFIG.diasMinimos} días; solo el vuelo, con ${DIAS_MINIMOS_VUELO}. En los paquetes, de junio a agosto y en diciembre los precios suben 12 %.`, `Пакет — не позднее чем за ${CONFIG.diasMinimos} дней, только перелёт — за ${DIAS_MINIMOS_VUELO}. На пакеты с июня по август и в декабре цены выше на 12 %.`]],
  ]],
  [['Pago', 'Оплата'], [
    [['¿Cuándo pago un paquete?', 'Когда платить за пакет?'], [`Separas el viaje con el ${pct} % y pagas el saldo ${dia} días antes de salir. También puedes pagar todo de una vez.`, `Сначала ${pct} %, остаток за ${dia} дней до вылета. Можно оплатить всю сумму сразу.`]],
    [['¿Es seguro pagar con tarjeta?', 'Безопасно ли платить картой?'], hayPagos ? ['Los datos de tu tarjeta van directo a Culqi, la empresa que procesa el pago. Go to Russia no los ve ni los guarda.', 'Данные карты получает компания Culqi, которая обрабатывает платёж. Go to Russia их не видит и не хранит.'] : ['El pago en línea todavía no está activo. No entregues los datos de tu tarjeta por mensaje a nadie, tampoco a nosotros.', 'Онлайн-оплата пока недоступна. Никому не отправляйте данные карты в сообщениях, даже нам.']],
  ]],
  [['Cambios', 'Изменения'], [
    [['¿Puedo cancelar?', 'Можно ли отменить поездку?'], ['Sí. Lo que se devuelve depende de cuánto falte para la salida. Las reglas están en Cambios y devoluciones.', 'Да. Возврат зависит от срока до вылета. Правила — в разделе «Изменения и возврат».'], true],
    [['¿Qué pasa si el precio cambia?', 'Что если цена изменится?'], ['Te avisamos antes de cobrar y tú decides si sigues.', 'Мы сообщим до оплаты, а вы решите, продолжать или нет.']],
  ]],
  [['Viaje', 'Поездка'], [
    [['¿Necesito visa?', 'Нужна ли виза?'], ['Como turista, no: ni los peruanos en Rusia ni los rusos en el Perú, por estadías cortas. Para estudiar o trabajar sí puedes necesitarla. Confírmalo con el consulado antes de comprar.', 'Для короткой туристической поездки — нет, ни перуанцам в России, ни россиянам в Перу. Для учёбы или работы она может понадобиться. Уточните в консульстве до покупки.']],
    [['¿Hay vuelo directo?', 'Есть ли прямой рейс?'], ['No. El viaje tiene una o dos escalas. Te decimos la aerolínea y la ruta antes de que pagues.', 'Нет, будет одна или две пересадки. Авиакомпанию и маршрут мы сообщим до оплаты.']],
    [['¿Dónde veo mi solicitud?', 'Где посмотреть мою заявку?'], enLinea ? ['En Mi cuenta, desde cualquier equipo, si entras con el mismo correo de la solicitud.', 'В кабинете, с любого устройства, если войти с почтой из заявки.'] : ['En Mi cuenta, desde el mismo navegador donde la hiciste.', 'В кабинете, в том же браузере, где вы её оформили.']],
  ]],
];
export const Lista = ({ L, l }) => l.map(([p, r]) => <details key={p[0]}><summary>{L(...p)}</summary><p>{L(...r)}</p></details>);
export const destacadas = PREGUNTAS.flatMap(([, l]) => l).filter(x => x[2]);
