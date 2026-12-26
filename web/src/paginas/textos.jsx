// Páginas de texto: español primero, ruso después.
import { useIdioma } from '../idioma.jsx';
import { base } from '../base.js';
import { Escena, Fichas } from '../piezas.jsx';
import { paquete } from '../catalogo.js';

export function RusiaDesdeLima() {
  const { L } = useIdioma();
  return <>
<section className="cartel"><Escena nombre="moscu" /><div>
  <h1>{L("Viajar a Rusia desde Lima", "Из Лимы в Россию")}</h1>
  <p>{L("Vuelo con escala, hotel y traslados en un solo precio. Los peruanos no necesitan visa de turista hasta por 90 días.", "Перелёт с пересадкой, отель и трансферы в одной цене. Перуанцам не нужна туристическая виза на срок до 90 дней.")}</p>
  <a className="boton claro" href="#elegir">{L("Ver paquetes", "Смотреть пакеты")}</a></div></section>
<section className="banda" id="elegir">
  <h2>{L("Paquetes de ida y vuelta a Rusia", "Пакеты туда и обратно")}</h2>
  <Fichas lista={["moscu-8-dias", "dos-capitales", "auroras-murmansk", "anillo-de-oro"].map(paquete)} />
</section>
<section className="banda rosa"><div className="angosta texto">
  <h2>{L("Qué ruta elegir", "Какой маршрут выбрать")}</h2>
  <p>{L("Si tienes una semana, quédate en Moscú: un solo hotel y ninguna mudanza.", "Если у вас одна неделя, оставайтесь в Москве: один отель и никаких переездов.")}</p>
  <p>{L("Con once días puedes sumar San Petersburgo en el tren rápido.", "Если есть одиннадцать дней, добавьте Санкт-Петербург на скоростном поезде.")}</p>
  <p>{L("Las auroras de Múrmansk se buscan de septiembre a marzo. Nadie puede garantizar que aparezcan.", "Сияние в Мурманске ищут с сентября по март. Увидеть его никто не гарантирует.")}</p>
  <h2>{L("Cuándo sale más barato", "Когда дешевле")}</h2>
  <p>{L("De junio a agosto y en diciembre nuestros precios suben 12 %. En la página de cada paquete ves el precio de cada mes.", "С июня по август и в декабре наши цены выше на 12 %. На странице каждого пакета есть цена по месяцам.")}</p>
  <h2>{L("Qué preparar", "Что подготовить")}</h2>
  <p>{L("Pasaporte con seis meses de margen, boleto de regreso, seguro y efectivo: las tarjetas Visa y Mastercard emitidas en el Perú no funcionan en Rusia.", "Паспорт с запасом в шесть месяцев, обратный билет, страховка и наличные: карты Visa и Mastercard, выпущенные в Перу, в России не работают.")}</p>
  <p>{L("Las reglas de ingreso pueden cambiar. Confírmalas con el consulado de Rusia antes de comprar. Revisado en diciembre de 2026.", "Правила въезда могут измениться. Уточните их в консульстве России до покупки. Проверено в декабре 2026 г.")}</p>
</div></section>
  </>;
}

export function EstudiarRusia() {
  const { L } = useIdioma();
  return <>
<section className="cartel"><Escena nombre="estudiante" /><div>
  <h1>{L("Vas a estudiar en Rusia", "Едете учиться в Россию")}</h1>
  <p>{L("Vuelo solo de ida, dos maletas y ayuda en español durante tus primeros días.", "Билет в одну сторону, два места багажа и помощь на испанском в первые дни.")}</p>
  <a className="boton claro" href="#elegir">{L("Ver paquetes de ida", "Смотреть пакеты")}</a></div></section>
<section className="banda" id="elegir">
  <h2>{L("Paquetes solo de ida", "Пакеты в одну сторону")}</h2>
  <Fichas lista={["ida-estudiante", "ida-moscu", "ida-dos-capitales"].map(paquete)} />
</section>
<section className="banda rosa"><div className="angosta texto">
  <h2>{L("Antes de comprar el vuelo", "Перед покупкой билета")}</h2>
  <p>{L("El ingreso sin visa por 90 días es para turismo. Pregunta a tu universidad y al consulado de Rusia qué visa necesitas para estudiar y cuánto demoran los documentos.", "Безвизовый въезд на 90 дней рассчитан на туристов. Узнайте у вуза и в консульстве России, какая виза нужна для учёбы и сколько ждать документы.")}</p>
  <p>{L("Compra el vuelo cuando tengas la visa y tu fecha de ingreso a la residencia.", "Покупайте билет, когда у вас на руках виза и дата заселения.")}</p>
  <h2>{L("Si viajas con beca", "Если вы едете по стипендии")}</h2>
  <p>{L("La beca del gobierno ruso cubre los estudios. Confirma quién paga el pasaje: los demás gastos suelen correr por tu cuenta.", "Стипендия правительства России покрывает обучение. Уточните, кто оплачивает перелёт: остальные расходы обычно несёт студент.")}</p>
  <h2>{L("Tus primeros días en Moscú", "Первые дни в Москве")}</h2>
  <p>{L("El paquete para estudiantes incluye cinco noches de hotel, chip local, un día de orientación en español y el traslado a tu residencia dentro de Moscú.", "В студенческий пакет входят пять ночей в отеле, SIM-карта, ознакомительный день на испанском и трансфер по Москве до общежития.")}</p>
  <p>{L("Lleva efectivo para las primeras semanas: las tarjetas Visa y Mastercard peruanas no funcionan en Rusia.", "Возьмите наличные на первые недели: перуанские карты Visa и Mastercard в России не работают.")}</p>
</div></section>
  </>;
}

export function ViajesPeru() {
  const { L } = useIdioma();
  return <>
<section className="cartel"><Escena nombre="cusco" /><div>
  <h1>{L("Viajes al Perú desde Moscú", "Туры в Перу из Москвы")}</h1>
  <p>{L("Vuelo con escala, hoteles y traslados en un solo precio. Los rusos no necesitan visa de turista.", "Перелёт с пересадкой, отели и трансферы в одной цене. Туристическая виза россиянам не нужна.")}</p>
  <a className="boton claro" href="#elegir">{L("Ver viajes", "Смотреть туры")}</a></div></section>
<section className="banda" id="elegir">
  <h2>{L("Ida y vuelta, o solo un tramo", "Туры и перелёт в одну сторону")}</h2>
  <Fichas lista={["peru-clasico", "peru-sur", "vuelta-cusco", "vuelta-lima"].map(paquete)} />
</section>
<section className="banda rosa"><div className="angosta texto">
  <h2>{L("Qué ruta elegir", "Какой маршрут выбрать")}</h2>
  <p>{L("En diez días ves Lima, el Valle Sagrado, Cusco y Machu Picchu.", "За десять дней вы увидите Лиму, Священную долину, Куско и Мачу-Пикчу.")}</p>
  <p>{L("En dos semanas puedes subir de a poco: Arequipa, el Colca, el Titicaca y recién después Cusco.", "За две недели можно подняться постепенно: Арекипа, каньон Колка, Титикака и только потом Куско.")}</p>
  <h2>{L("Cuándo viajar", "Когда ехать")}</h2>
  <p>{L("En los Andes la temporada seca va más o menos de mayo a septiembre. De junio a agosto y en diciembre nuestros precios suben 12 %, así que mayo y septiembre son secos y más baratos.", "В Андах сухой сезон длится примерно с мая по сентябрь. С июня по август и в декабре наши цены выше на 12 %, поэтому в мае и сентябре сухо и дешевле.")}</p>
  <h2>{L("Qué preparar", "Что подготовить")}</h2>
  <p>{L("A los turistas suelen darles hasta 90 días; el plazo exacto lo decide migraciones al ingresar.", "Туристам обычно разрешают до 90 дней; точный срок определяет офицер на границе.")}</p>
  <p>{L("No cuentes con tarjetas de bancos rusos: Mir no se acepta en el Perú y las Visa y Mastercard emitidas en Rusia no funcionan fuera.", "Не рассчитывайте на карты российских банков: «Мир» в Перу не принимают, а Visa и Mastercard, выпущенные в России, за рубежом не работают.")}</p>
  <p>{L("Confirma las reglas de ingreso con la embajada del Perú antes de comprar. Revisado en diciembre de 2026.", "Уточните правила въезда в посольстве Перу до покупки. Проверено в декабре 2026 г.")}</p>
</div></section>
  </>;
}

export function NoExiste() {
  const { L } = useIdioma();
  return <>
<div className="banda angosta"><h1>{L("No encontramos esta página", "Страница не найдена")}</h1><p>{L("Quizá cambió de dirección. Desde aquí puedes seguir:", "Возможно, адрес изменился. Можно продолжить отсюда:")}</p><div className="acciones"><a className="boton" href={base + "paquetes/"}>{L("Ver paquetes", "Смотреть пакеты")}</a><a className="boton claro" href={base + "vuelos/"}>{L("Cotizar un vuelo", "Узнать цену билета")}</a><a href={base + "mi-viaje/"}>{L("Buscar mi viaje", "Найти поездку")}</a></div></div>
  </>;
}
