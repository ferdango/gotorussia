import { useIdioma } from '../idioma.jsx';
import { base, pagoAlReservar } from '../base.js';
import { Lista, destacadas } from '../preguntas.jsx';

/** Secciones de la portada debajo de los paquetes. ir(tipo) muestra ese tipo de viaje arriba. */
export function InicioTextos({ ir }) {
  const { L } = useIdioma();
  return <>
<section className="banda azul">
  <h2>{L("Qué viaje te conviene", "Какой билет вам нужен")}</h2>
  <div className="tres">
    <article><h3>{L("Ida", "В Россию")}</h3><p className="ruta">{L("Lima → Moscú", "Лима → Москва")}</p><p>{L("Para quien va a estudiar, vive en Rusia o ya tiene su boleto de salida.", "Для тех, кто едет учиться, живёт в России или уже имеет обратный билет.")}</p><button className="boton claro" onClick={() => ir("ida")}>{L("Ver idas", "Смотреть")}</button></article>
    <article><h3>{L("Vuelta", "В Перу")}</h3><p className="ruta">{L("Moscú → Lima", "Москва → Лима")}</p><p>{L("Para peruanos que regresan a casa y para quien viaja al Perú con otro boleto de salida.", "Для перуанцев, которые возвращаются домой, и тех, кто едет в Перу надолго.")}</p><button className="boton claro" onClick={() => ir("vuelta")}>{L("Ver vueltas", "Смотреть")}</button></article>
    <article><h3>{L("Ida y vuelta", "Туда и обратно")}</h3><p className="ruta">{L("Lima ⇄ Moscú", "Лима ⇄ Москва")}</p><p>{L("Para vacaciones. Puedes salir desde Lima o desde Moscú.", "Для отпуска. Можно вылететь из Лимы или из Москвы.")}</p><button className="boton claro" onClick={() => ir("idavuelta")}>{L("Ver ida y vuelta", "Смотреть")}</button></article>
  </div>
</section>

<section className="banda">
  <h2>{L("Cómo reservas", "Как забронировать")}</h2>
  <ol className="pasos">
    <li><h3>{L("Eliges el paquete", "Выбираете пакет")}</h3><p>{L("Ves el total con vuelo desde el inicio.", "Вы сразу видите полную цену с перелётом.")}</p></li>
    <li><h3>{L("Envías tu solicitud", "Отправляете заявку")}</h3><p>{pagoAlReservar ? L("Recibes un código de viaje. Puedes pagar en ese momento o cuando confirmemos.", "Вы получаете код поездки. Оплатить можно сразу или после подтверждения.") : L("No pagas nada todavía. Recibes un código de viaje.", "Без оплаты. Вы получаете код поездки.")}</p></li>
    <li><h3>{L("Confirmamos vuelo y hotel", "Мы подтверждаем")}</h3><p>{L("Si algo cambia de precio, tú decides si sigues.", "Если цена изменится, вы решаете, продолжать или нет.")}</p></li>
    <li><h3>{L("Pagas el 30 % o el total", "Вносите 30 % или всю сумму")}</h3><p>{L("El saldo se paga 30 días antes de salir.", "Остаток — за 30 дней до вылета.")}</p></li>
  </ol>
</section>

<section className="banda rosa" id="antes">
  <div className="titulo"><h2>{L("Antes de viajar", "Перед поездкой")}</h2><p className="suave">{L("Revisado el 22 de diciembre de 2026. Confírmalo con el consulado.", "Проверено 22 декабря 2026 г. Уточняйте в консульстве.")}</p></div>
  <div className="datos">
    <article><p className="cifra">90 <span>{L("días", "дней")}</span></p><h3>{L("Sin visa de turista", "Без визы")}</h3><p>{L("Los peruanos pueden estar en Rusia hasta 90 días dentro de un periodo de 180. Los rusos tampoco necesitan visa de turista para el Perú.", "Перуанцы могут находиться в России до 90 дней в течение 180. Россиянам туристическая виза в Перу также не нужна.")}</p></article>
    <article><p className="cifra">6 <span>{L("meses", "месяцев")}</span></p><h3>{L("Pasaporte vigente", "Срок действия паспорта")}</h3><p>{L("Es el margen recomendado después de tu salida. En la frontera pueden pedirte boleto de regreso, seguro y prueba de fondos.", "Рекомендуемый запас после даты выезда. На границе могут попросить обратный билет, страховку и подтверждение средств.")}</p></article>
    <article><p className="cifra">{L("Efectivo", "Наличные")}</p><h3>{L("Tu tarjeta no funcionará en Rusia", "Карты в России")}</h3><p>{L("Las Visa y Mastercard emitidas fuera de Rusia no sirven allá. Lleva efectivo para cambiar a rublos.", "Visa и Mastercard, выпущенные за пределами России, там не работают. Возьмите наличные для обмена.")}</p></article>
    <article><p className="cifra">1–2 <span>{L("escalas", "пересадки")}</span></p><h3>{L("No hay vuelo directo", "Прямых рейсов нет")}</h3><p>{L("Te decimos la aerolínea y la escala antes de que pagues. Revisa si el país de la escala te pide visa de tránsito.", "Авиакомпанию и пересадку мы сообщаем до оплаты. Проверьте, нужна ли транзитная виза.")}</p></article>
  </div>
  <p>{L("Para entrar a Rusia sin visa podría pedirse un registro previo en la aplicación ruID. Las fuentes no coinciden: consúltalo con el consulado antes de comprar.", "Для въезда в Россию без визы может потребоваться предварительная регистрация в приложении ruID. Источники расходятся: уточните в консульстве.")}</p>
</section>

<section className="banda preguntas">
  <h2>{L("Preguntas frecuentes", "Частые вопросы")}</h2>
  <div>
    <Lista L={L} l={destacadas} />
    <p style={{ marginTop: 20 }}><a href={base + "preguntas/"}>{L("Ver todas las preguntas", "Все вопросы")}</a></p>
  </div>
</section>
  </>;
}
