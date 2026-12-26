// Catálogo y reglas de precio. Se edita solo aquí.
// Los precios son REFERENCIALES (USD por persona, en habitación doble) hasta que Go to Russia los confirme.
export const CONFIG = {
  demo: true,            // true = muestra el aviso de versión de prueba. Pasar a false al lanzar.
  whatsapp: '',          // PENDIENTE, aquí llegan las solicitudes: solo dígitos con código de país, p. ej. 51XXXXXXXXX
  correo: '',            // PENDIENTE, se usa si no hay WhatsApp
  razonSocial: '',       // PENDIENTE
  ruc: '',               // PENDIENTE
  direccion: '',         // PENDIENTE
  anticipo: 0.3,         // 30 % para separar el viaje
  saldoDias: 30,         // el saldo se paga esta cantidad de días antes de salir
  analitica: '',         // PENDIENTE: ID de Google Analytics 4 (G-XXXXXXXXXX). Vacío = no se mide nada ni se pide permiso
  pagos: {
    url: '',             // PENDIENTE: dirección del servicio de cobro (carpeta pagos/). Vacío = no se muestra ningún pago
    llavePublica: '',    // PENDIENTE: llave pública de Culqi (pk_test_... o pk_live_...). La secreta NUNCA va aquí
    alReservar: false,   // true = se puede pagar al reservar. Activar solo con precios y cupos reales
  },
  cuentas: {
    url: '',             // PENDIENTE: dirección del proyecto de Supabase (carpeta cuentas/). Vacío = la cuenta vive solo en el navegador del cliente
    llavePublica: '',    // PENDIENTE: llave publicable (sb_publishable_...). La secreta NUNCA va aquí
  },
  diasMinimos: 30,       // anticipación mínima de la reserva
  maxViajeros: 9,
};

export const TIPOS = {
  ida:       { es: 'Ida', ru: 'В Россию' },
  vuelta:    { es: 'Vuelta', ru: 'В Перу' },
  idavuelta: { es: 'Ida y vuelta', ru: 'Туда и обратно' },
};

export const EXTRAS = {
  maleta: { precio: 120, es: 'Maleta extra de 23 kg', ru: 'Дополнительный багаж 23 кг' },
  sim:    { precio: 35,  es: 'Chip local con datos, entregado al llegar', ru: 'Местная SIM-карта с интернетом по прилёте' },
  guia:   { precio: 180, es: 'Un día con guía privado en tu idioma', ru: 'День с частным гидом на вашем языке' },
};

// temporada: meses (1-12) con recargo de temporada alta
const ALTA_RU = [6, 7, 8, 12], ALTA_PE = [6, 7, 8, 12];
const d = (dia, es, ru) => ({ dia, es, ru });

export const PAQUETES = [
  { id: 'ida-moscu', tipo: 'ida', origen: 'LIM', escena: 'moscu', noches: 3, precio: 1490, individual: 160, alta: ALTA_RU,
    nombre: { es: 'Ida a Moscú', ru: 'Лима — Москва' },
    corto: { es: 'Llegas, duermes en el centro y conoces la Plaza Roja con guía.', ru: 'Перелёт, отель в центре и прогулка с гидом по Красной площади.' },
    dias: [ d('1', 'Vuelo de Lima a Moscú, con escala.', 'Перелёт Лима — Москва с пересадкой.'),
      d('2', 'Llegada, traslado al hotel y descanso.', 'Прилёт, трансфер в отель, отдых.'),
      d('3', 'Plaza Roja, San Basilio por fuera y estaciones del metro, con guía en español.', 'Красная площадь, собор Василия Блаженного снаружи и станции метро с гидом.'),
      d('4', 'Día libre.', 'Свободный день.'), d('5', 'Desayuno y salida del hotel.', 'Завтрак и выезд из отеля.') ] },
  { id: 'ida-estudiante', tipo: 'ida', origen: 'LIM', escena: 'estudiante', noches: 5, precio: 1690, individual: 210, maletas: 2, yaIncluye: ['sim'], alta: ALTA_RU,
    nombre: { es: 'Ida para estudiantes', ru: 'Студенческий: Лима — Москва' },
    corto: { es: 'Dos maletas, cinco noches de hotel y ayuda con tus primeros trámites.', ru: 'Два места багажа, пять ночей в отеле и помощь с первыми делами.' },
    dias: [ d('1', 'Vuelo de Lima a Moscú, con dos maletas de 23 kg.', 'Перелёт Лима — Москва, два места багажа по 23 кг.'),
      d('2', 'Llegada, traslado al hotel y chip local.', 'Прилёт, трансфер в отель, местная SIM-карта.'),
      d('3', 'Orientación en español: metro, supermercado, efectivo y banco.', 'Ознакомительный день: метро, магазины, наличные и банк.'),
      d('4–6', 'Días libres para tus trámites y para conocer la ciudad.', 'Свободные дни для оформления документов и знакомства с городом.'),
      d('7', 'Traslado dentro de Moscú a tu residencia.', 'Трансфер по Москве до вашего общежития.') ] },
  { id: 'ida-dos-capitales', tipo: 'ida', origen: 'LIM', escena: 'sanpetersburgo', noches: 7, precio: 2190, individual: 330, alta: ALTA_RU,
    nombre: { es: 'Ida con Moscú y San Petersburgo', ru: 'Лима — Москва — Петербург' },
    corto: { es: 'Las dos capitales en tren rápido. Terminas en San Petersburgo.', ru: 'Две столицы и скоростной поезд. Финиш в Санкт-Петербурге.' },
    dias: [ d('1', 'Vuelo de Lima a Moscú, con escala.', 'Перелёт Лима — Москва с пересадкой.'),
      d('2', 'Llegada y traslado al hotel.', 'Прилёт и трансфер в отель.'),
      d('3–4', 'Plaza Roja, Kremlin y metro con guía. Una tarde libre.', 'Красная площадь, Кремль и метро с гидом. Свободный вечер.'),
      d('5', 'Tren rápido a San Petersburgo.', 'Скоростной поезд в Санкт-Петербург.'),
      d('6–8', 'Hermitage, avenida Nevski y canales. Un día libre.', 'Эрмитаж, Невский проспект и каналы. Один свободный день.'),
      d('9', 'Desayuno y salida del hotel.', 'Завтрак и выезд из отеля.') ] },

  { id: 'vuelta-lima-directo', tipo: 'vuelta', origen: 'MOW', escena: 'casa', noches: 0, precio: 1190, individual: 0, alta: ALTA_PE,
    nombre: { es: 'Vuelta a casa', ru: 'Москва — Лима' },
    corto: { es: 'El vuelo de Moscú a Lima y los traslados a los dos aeropuertos.', ru: 'Перелёт Москва — Лима и трансферы в обоих городах.' },
    dias: [ d('1', 'Traslado al aeropuerto en Moscú y vuelo con escala.', 'Трансфер в аэропорт Москвы и перелёт с пересадкой.'),
      d('2', 'Llegada a Lima y traslado a tu casa u hotel.', 'Прилёт в Лиму и трансфер до дома или отеля.') ] },
  { id: 'vuelta-lima', tipo: 'vuelta', origen: 'MOW', escena: 'lima', noches: 3, precio: 1540, individual: 170, alta: ALTA_PE,
    nombre: { es: 'Vuelta con tres noches en Lima', ru: 'Москва — Лима и три ночи у океана' },
    corto: { es: 'Hotel en Miraflores, centro histórico y una cena peruana.', ru: 'Отель в Мирафлоресе, исторический центр и перуанский ужин.' },
    dias: [ d('1', 'Vuelo de Moscú a Lima, con escala.', 'Перелёт Москва — Лима с пересадкой.'),
      d('2', 'Llegada y traslado a Miraflores.', 'Прилёт и трансфер в Мирафлорес.'),
      d('3', 'Centro histórico y Barranco con guía. Cena peruana.', 'Исторический центр и Барранко с гидом. Перуанский ужин.'),
      d('4', 'Día libre frente al mar.', 'Свободный день у океана.'), d('5', 'Desayuno y salida del hotel.', 'Завтрак и выезд из отеля.') ] },
  { id: 'vuelta-cusco', tipo: 'vuelta', origen: 'MOW', escena: 'cusco', noches: 7, precio: 2290, individual: 340, alta: ALTA_PE,
    nombre: { es: 'Vuelta con Cusco y Machu Picchu', ru: 'Москва — Лима — Мачу-Пикчу' },
    corto: { es: 'Regresas por Lima y sigues a los Andes antes de llegar a casa.', ru: 'Прилёт в Лиму и дорога в Анды: Куско и Мачу-Пикчу.' },
    dias: [ d('1', 'Vuelo de Moscú a Lima, con escala.', 'Перелёт Москва — Лима с пересадкой.'),
      d('2–3', 'Llegada a Lima. Visita del centro histórico.', 'Прилёт в Лиму. Прогулка по историческому центру.'),
      d('4', 'Vuelo a Cusco y tarde tranquila para adaptarte a la altura.', 'Перелёт в Куско, спокойный вечер для акклиматизации.'),
      d('5', 'Valle Sagrado: Pisac y Ollantaytambo.', 'Священная долина: Писак и Ольянтайтамбо.'),
      d('6', 'Tren y visita guiada a Machu Picchu.', 'Поезд и экскурсия на Мачу-Пикчу.'),
      d('7–8', 'Cusco a tu ritmo y vuelo de regreso a Lima.', 'Куско в свободном ритме и перелёт в Лиму.'),
      d('9', 'Desayuno y salida del hotel.', 'Завтрак и выезд из отеля.') ] },

  { id: 'moscu-8-dias', tipo: 'idavuelta', origen: 'LIM', escena: 'moscu', noches: 6, precio: 2690, individual: 320, alta: ALTA_RU,
    nombre: { es: 'Moscú en 8 días', ru: 'Москва за 8 дней' },
    corto: { es: 'La primera vez en Rusia, sin correr: una ciudad y un solo hotel.', ru: 'Первое знакомство с Россией: один город и один отель.' },
    dias: [ d('1', 'Vuelo de Lima a Moscú, con escala.', 'Перелёт Лима — Москва с пересадкой.'),
      d('2', 'Llegada y traslado al hotel.', 'Прилёт и трансфер в отель.'),
      d('3', 'Plaza Roja y San Basilio con guía.', 'Красная площадь и собор Василия Блаженного с гидом.'),
      d('4', 'Kremlin y las estaciones más bonitas del metro.', 'Кремль и самые красивые станции метро.'),
      d('5', 'Mercado de Izmáilovo: matrioshkas y artesanía.', 'Измайловский вернисаж: матрёшки и ремёсла.'),
      d('6–7', 'Días libres.', 'Свободные дни.'), d('8', 'Traslado y vuelo a Lima.', 'Трансфер и перелёт в Лиму.') ] },
  { id: 'dos-capitales', tipo: 'idavuelta', origen: 'LIM', escena: 'sanpetersburgo', noches: 9, precio: 3390, individual: 460, alta: ALTA_RU,
    nombre: { es: 'Moscú y San Petersburgo', ru: 'Москва и Санкт-Петербург' },
    corto: { es: 'El viaje clásico a Rusia, unido por el tren rápido.', ru: 'Классическое путешествие по России на скоростном поезде.' },
    dias: [ d('1', 'Vuelo de Lima a Moscú, con escala.', 'Перелёт Лима — Москва с пересадкой.'),
      d('2', 'Llegada y traslado al hotel.', 'Прилёт и трансфер в отель.'),
      d('3–5', 'Plaza Roja, Kremlin y metro con guía. Un día libre.', 'Красная площадь, Кремль и метро с гидом. Один свободный день.'),
      d('6', 'Tren rápido a San Petersburgo.', 'Скоростной поезд в Санкт-Петербург.'),
      d('7', 'Hermitage y avenida Nevski con guía.', 'Эрмитаж и Невский проспект с гидом.'),
      d('8', 'Palacio y jardines de Peterhof.', 'Дворец и парк Петергофа.'),
      d('9–10', 'Paseo por los canales y día libre.', 'Прогулка по каналам и свободный день.'),
      d('11', 'Traslado y vuelo a Lima.', 'Трансфер и перелёт в Лиму.') ] },
  { id: 'anillo-de-oro', tipo: 'idavuelta', origen: 'LIM', escena: 'anillo', noches: 12, precio: 4190, individual: 590, alta: ALTA_RU,
    nombre: { es: 'Capitales y Anillo de Oro', ru: 'Столицы и Золотое кольцо' },
    corto: { es: 'Moscú, San Petersburgo y los pueblos de madera de Súzdal.', ru: 'Москва, Петербург и деревянный Суздаль.' },
    dias: [ d('1', 'Vuelo de Lima a Moscú, con escala.', 'Перелёт Лима — Москва с пересадкой.'),
      d('2–4', 'Llegada. Plaza Roja, Kremlin y metro.', 'Прилёт. Красная площадь, Кремль и метро.'),
      d('5', 'Sérguiev Posad y su monasterio.', 'Сергиев Посад и лавра.'),
      d('6–7', 'Vladímir y Súzdal, con noche en el pueblo.', 'Владимир и Суздаль с ночёвкой.'),
      d('8', 'Tren rápido a San Petersburgo.', 'Скоростной поезд в Санкт-Петербург.'),
      d('9–11', 'Hermitage, Peterhof y canales.', 'Эрмитаж, Петергоф и каналы.'),
      d('12–13', 'Días libres.', 'Свободные дни.'), d('14', 'Traslado y vuelo a Lima.', 'Трансфер и перелёт в Лиму.') ] },
  { id: 'auroras-murmansk', tipo: 'idavuelta', origen: 'LIM', escena: 'auroras', noches: 9, precio: 3890, individual: 480, alta: [12, 1], meses: [9, 10, 11, 12, 1, 2, 3],
    nombre: { es: 'Moscú y auroras en Múrmansk', ru: 'Москва и сияние в Мурманске' },
    corto: { es: 'Invierno ártico: cuatro noches para salir a buscar auroras.', ru: 'Арктическая зима: четыре ночи в поисках северного сияния.' },
    nota: { es: 'La aurora depende del cielo y no se puede garantizar. Por eso hay salidas en varias noches.', ru: 'Сияние зависит от погоды и не гарантируется, поэтому выезды запланированы на несколько ночей.' },
    dias: [ d('1', 'Vuelo de Lima a Moscú, con escala.', 'Перелёт Лима — Москва с пересадкой.'),
      d('2–4', 'Llegada. Plaza Roja y Kremlin nevados.', 'Прилёт. Зимние Красная площадь и Кремль.'),
      d('5', 'Vuelo a Múrmansk y primera salida nocturna.', 'Перелёт в Мурманск и первый ночной выезд.'),
      d('6', 'Teriberka y la costa del océano Ártico.', 'Териберка и берег Северного Ледовитого океана.'),
      d('7–8', 'Renos y huskies de día, auroras de noche.', 'Днём олени и хаски, ночью — поиск сияния.'),
      d('9–10', 'Regreso a Moscú y día libre.', 'Возвращение в Москву и свободный день.'),
      d('11', 'Traslado y vuelo a Lima.', 'Трансфер и перелёт в Лиму.') ] },

  { id: 'peru-clasico', tipo: 'idavuelta', origen: 'MOW', escena: 'cusco', noches: 8, precio: 3790, individual: 410, alta: ALTA_PE,
    nombre: { es: 'Lima, Cusco y Machu Picchu', ru: 'Лима, Куско и Мачу-Пикчу' },
    corto: { es: 'Lo esencial del Perú para quien sale desde Moscú.', ru: 'Главное в Перу за 10 дней с вылетом из Москвы.' },
    dias: [ d('1', 'Vuelo de Moscú a Lima, con escala.', 'Перелёт Москва — Лима с пересадкой.'),
      d('2–3', 'Llegada. Centro histórico y Barranco con guía.', 'Прилёт. Исторический центр и Барранко с гидом.'),
      d('4', 'Vuelo a Cusco y tarde para adaptarte a la altura.', 'Перелёт в Куско, вечер для акклиматизации.'),
      d('5', 'Valle Sagrado: Pisac y Ollantaytambo.', 'Священная долина: Писак и Ольянтайтамбо.'),
      d('6', 'Tren y visita guiada a Machu Picchu.', 'Поезд и экскурсия на Мачу-Пикчу.'),
      d('7–8', 'Cusco, Sacsayhuamán y un día libre.', 'Куско, Саксайуаман и свободный день.'),
      d('9', 'Vuelo a Lima y cena de despedida.', 'Перелёт в Лиму и прощальный ужин.'),
      d('10', 'Traslado y vuelo a Moscú.', 'Трансфер и перелёт в Москву.') ] },
  { id: 'peru-sur', tipo: 'idavuelta', origen: 'MOW', escena: 'titicaca', noches: 12, precio: 4690, individual: 590, alta: ALTA_PE,
    nombre: { es: 'Perú sur: Arequipa, Titicaca y Cusco', ru: 'Юг Перу: Арекипа, Титикака, Куско' },
    corto: { es: 'Subes de a poco: del mar al cañón del Colca, al lago y a Machu Picchu.', ru: 'Плавный подъём: океан, каньон Колка, озеро и Мачу-Пикчу.' },
    dias: [ d('1', 'Vuelo de Moscú a Lima, con escala.', 'Перелёт Москва — Лима с пересадкой.'),
      d('2–3', 'Llegada y visita de Lima.', 'Прилёт и экскурсия по Лиме.'),
      d('4', 'Vuelo a Arequipa y monasterio de Santa Catalina.', 'Перелёт в Арекипу и монастырь Санта-Каталина.'),
      d('5–6', 'Cañón del Colca y mirador de cóndores.', 'Каньон Колка и смотровая площадка кондоров.'),
      d('7–8', 'Puno e islas del lago Titicaca.', 'Пуно и острова озера Титикака.'),
      d('9', 'Ruta a Cusco.', 'Переезд в Куско.'),
      d('10–11', 'Valle Sagrado y Machu Picchu.', 'Священная долина и Мачу-Пикчу.'),
      d('12–13', 'Cusco libre y vuelo a Lima.', 'Свободное время в Куско и перелёт в Лиму.'),
      d('14', 'Traslado y vuelo a Moscú.', 'Трансфер и перелёт в Москву.') ] },
];

/** Lugares que visita cada paquete, según su programa. */
export const DESTINOS = [
  { id: 'moscu', es: 'Moscú', ru: 'Москва', escena: 'moscu', en: ['ida-moscu', 'ida-estudiante', 'ida-dos-capitales', 'moscu-8-dias', 'dos-capitales', 'anillo-de-oro', 'auroras-murmansk'] },
  { id: 'san-petersburgo', es: 'San Petersburgo', ru: 'Санкт-Петербург', escena: 'sanpetersburgo', en: ['ida-dos-capitales', 'dos-capitales', 'anillo-de-oro'] },
  { id: 'murmansk', es: 'Múrmansk', ru: 'Мурманск', escena: 'auroras', en: ['auroras-murmansk'] },
  { id: 'suzdal', es: 'Súzdal', ru: 'Суздаль', escena: 'anillo', en: ['anillo-de-oro'] },
  { id: 'lima', es: 'Lima', ru: 'Лима', escena: 'lima', en: ['vuelta-lima-directo', 'vuelta-lima', 'vuelta-cusco', 'peru-clasico', 'peru-sur'] },
  { id: 'cusco', es: 'Cusco y Machu Picchu', ru: 'Куско и Мачу-Пикчу', escena: 'cusco', en: ['vuelta-cusco', 'peru-clasico', 'peru-sur'] },
  { id: 'titicaca', es: 'Arequipa y Titicaca', ru: 'Арекипа и Титикака', escena: 'titicaca', en: ['peru-sur'] },
];

export const extrasDe = p => Object.keys(EXTRAS).filter(e => !p.yaIncluye?.includes(e));
export const paquete = id => PAQUETES.find(p => p.id === id);
export const diasDe = p => p.noches + 2;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const utc = s => new Date(s + 'T00:00:00Z');
export const sumarDias = (s, n) => { const f = utc(s); f.setUTCDate(f.getUTCDate() + n); return f.toISOString().slice(0, 10); };
export const hoyLocal = () => { const n = new Date(); return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; };
export const fechaMinima = () => sumarDias(hoyLocal(), CONFIG.diasMinimos);
export const fechaMaxima = () => sumarDias(hoyLocal(), 540);

/** Devuelve null si la fecha sirve, o el motivo: 'formato' | 'pronto' | 'lejos' | 'mes' */
export function problemaFecha(p, fecha) {
  if (!ISO.test(fecha || '') || Number.isNaN(+utc(fecha)) || sumarDias(fecha, 0) !== fecha) return 'formato';
  if (fecha < fechaMinima()) return 'pronto';
  if (fecha > fechaMaxima()) return 'lejos';
  if (p.meses && !p.meses.includes(+fecha.slice(5, 7))) return 'mes';
  return null;
}

/** Precio por persona de los próximos 12 meses. fecha = primera salida posible; null si ese mes no se vende. */
export function preciosPorMes(p) {
  const min = fechaMinima(), a = +min.slice(0, 4), m = +min.slice(5, 7) - 1;
  return Array.from({ length: 12 }, (_, i) => {
    const mes = new Date(Date.UTC(a, m + i, 1)).toISOString().slice(0, 7), dia = i ? mes + '-01' : min;
    if (problemaFecha(p, dia)) return { mes, fecha: null };
    const c = cotizar(p, { fecha: dia, viajeros: 2 });
    return { mes, fecha: dia, precio: c.porPersona, alta: c.alta };
  });
}

/** Cálculo único del precio. El total definitivo se confirma antes de cobrar. */
export function cotizar(p, { fecha, viajeros, extras = [] }) {
  const alta = !!fecha && p.alta.includes(+fecha.slice(5, 7));
  const porPersona = Math.round(p.precio * (alta ? 1.12 : 1) / 10) * 10;
  const lineas = [{ clave: 'base', cantidad: viajeros, unitario: porPersona, total: porPersona * viajeros }];
  if (viajeros % 2 && p.individual) lineas.push({ clave: 'individual', cantidad: 1, unitario: p.individual, total: p.individual });
  for (const e of new Set(extras)) if (EXTRAS[e]) lineas.push({ clave: e, cantidad: viajeros, unitario: EXTRAS[e].precio, total: EXTRAS[e].precio * viajeros });
  const total = lineas.reduce((s, l) => s + l.total, 0);
  return { alta, porPersona, lineas, total, anticipo: Math.round(total * CONFIG.anticipo) };
}
