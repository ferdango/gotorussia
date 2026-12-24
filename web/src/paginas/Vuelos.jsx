import { useEffect, useRef, useState } from 'react';
import { fechaMaxima } from '../catalogo.js';
import { base, parametro } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { medir } from '../medicion.jsx';
import { Campo } from '../piezas.jsx';
import { Acepta, DatosContacto, Situacion, revisar } from '../formulario.jsx';
import { InvitaIngresar } from './Acceso.jsx';
import { crearVuelo } from '../reservas.js';
import { DIAS_MINIMOS_VUELO, EQUIPAJES, OTRA, REGIONES, SALIDAS, destino, diasEntre, esSur, problemaVuelo, salida, vueloMinimo } from '../vuelos.js';

export function CiudadRusa({ otra, ...r }) {
  const { L, T } = useIdioma();
  return <select {...r}><option value="">{L('Elige una ciudad', 'Выберите город')}</option>{REGIONES.map(g => <optgroup key={g.id} label={T(g)}>{g.ciudades.map(x => <option key={x.id} value={x.id}>{T(x)}</option>)}</optgroup>)}<option value={OTRA}>{L('Otra ciudad de Rusia', 'Другой город России')}</option></select>;
}
export function CiudadPeru(r) { const { T } = useIdioma(); return <select {...r}>{SALIDAS.map(x => <option key={x.id} value={x.id}>{T(x)}</option>)}</select>; }
const Numero = ({ desde = 0, hasta = 9, valor, alCambiar }) => <select value={valor} onChange={e => alCambiar(+e.target.value)}>{Array.from({ length: hasta - desde + 1 }, (_, i) => <option key={i}>{i + desde}</option>)}</select>;

export function Vuelos() {
  const { L, T, listo, fechaLarga, idioma } = useIdioma(), form = useRef(null), viaje = useRef(null);
  const [v, poner] = useState({ tipo: 'idavuelta', de: 'LIM', a: '', ciudad: '', ida: '', regreso: '', flexible: true, adultos: 1, ninos: 0, bebes: 0, equipaje: 'una' });
  const [falla, ponerFalla] = useState(''), [error, ponerError] = useState('');
  const cambiar = x => { poner(o => ({ ...o, ...x })); ponerFalla(''); };
  useEffect(() => {
    const x = {}, t = parametro('tipo'), de = parametro('desde'), a = parametro('destino'), ida = parametro('ida');
    if (t === 'ida' || t === 'idavuelta') x.tipo = t; if (salida(de)) x.de = de; if (a === OTRA || destino(a)) x.a = a; if (/^\d{4}-\d\d-\d\d$/.test(ida)) x.ida = ida;
    cambiar(x);
  }, []);
  const vuelta = v.tipo === 'idavuelta', aqui = v.a === OTRA ? v.ciudad.trim() : v.a && T(destino(v.a));
  const mensajes = {
    destino: L('Elige a qué ciudad de Rusia vuelas.', 'Укажите город в России.'), ida: L('Elige la fecha de ida.', 'Выберите дату вылета.'),
    pronto: L(`Necesitamos al menos ${DIAS_MINIMOS_VUELO} días. La primera fecha es el ${listo ? fechaLarga(vueloMinimo()) : ''}.`, `Нужно не менее ${DIAS_MINIMOS_VUELO} дней. Ближайшая дата: ${listo ? fechaLarga(vueloMinimo()) : ''}.`),
    lejos: L('Todavía no se venden vuelos para fechas tan lejanas.', 'На такие далёкие даты билеты ещё не продаются.'), regreso: L('Elige la fecha de regreso.', 'Выберите дату возвращения.'),
    orden: L('El regreso no puede ser antes de la ida.', 'Возвращение не может быть раньше вылета.'), bebes: L('Cada bebé viaja en brazos de un adulto: no puede haber más bebés que adultos.', 'Каждый младенец летит на руках у взрослого: младенцев не может быть больше, чем взрослых.'),
    muchos: L('Por la web cotizamos hasta 9 pasajeros con asiento. Para un grupo mayor, escríbenos.', 'На сайте — до 9 пассажиров с местом. Для большей группы напишите нам.'),
  };
  const enviar = e => {
    e.preventDefault(); ponerError(''); const p = problemaVuelo(v);
    if (p) { ponerFalla(p); viaje.current.scrollIntoView({ block: 'start' }); viaje.current.focus({ preventScroll: true }); return; }
    const m = revisar(form.current, L); if (m) return ponerError(m);
    const d = new FormData(form.current), t = k => (d.get(k) || '').trim();
    try {
      const r = crearVuelo({ vuelo: { ...v, ciudad: v.a === OTRA ? v.ciudad.trim() : '', regreso: vuelta ? v.regreso : '', nacionalidad: t('nacionalidad') }, situacion: d.get('situacion'), contacto: { nombre: t('nombre'), correo: t('correo'), telefono: t('telefono') }, comentario: t('comentario'), idioma });
      try { sessionStorage.setItem('recien', r.codigo); } catch {}
      location.href = base + 'mi-viaje/';
    } catch { ponerError(L('Tu navegador no pudo guardar la solicitud. Prueba fuera del modo privado; tus datos siguen aquí.', 'Браузер не смог сохранить заявку. Попробуйте вне приватного режима: данные остались на странице.')); }
  };
  const elegir = id => { cambiar({ a: id }); medir('elegir_destino_vuelo', { destino: id }); viaje.current.scrollIntoView({ block: 'start' }); };
  return <><div className="banda"><h1>{L('Vuelos del Perú a Rusia', 'Авиабилеты из Перу в Россию')}</h1>
    <p className="aire0">{L('Solo el vuelo, sin hotel. Dinos a qué ciudad vas y te enviamos opciones con precio final.', 'Только перелёт, без отеля. Укажите город, и мы пришлём варианты с окончательной ценой.')}</p>
    <InvitaIngresar pagina="vuelos" />
    <div className="dos">
      <form ref={form} noValidate onSubmit={enviar}>
        <fieldset ref={viaje} tabIndex="-1"><legend>{L('Tu vuelo', 'Перелёт')}</legend>
          <div className="tipos sueltos">{[['idavuelta', L('Ida y vuelta', 'Туда и обратно')], ['ida', L('Solo ida', 'В одну сторону')]].map(([k, t]) => <label key={k}><input type="radio" name="tipo" checked={v.tipo === k} onChange={() => cambiar({ tipo: k })} /><span>{t}</span></label>)}</div>
          <div className="par"><Campo texto={L('Sales desde', 'Вылет из')}><CiudadPeru value={v.de} onChange={e => cambiar({ de: e.target.value })} /></Campo>
            <Campo texto={L('Vuelas a', 'Куда')}><CiudadRusa value={v.a} aria-invalid={falla === 'destino'} onChange={e => cambiar({ a: e.target.value })} /></Campo></div>
          {v.a === OTRA && <><Campo texto={L('¿Qué ciudad?', 'Какой город?')}><input value={v.ciudad} maxLength="80" onChange={e => cambiar({ ciudad: e.target.value })} /></Campo><p className="suave">{L('Si su aeropuerto está cerrado o no hay vuelos, te proponemos el más cercano.', 'Если аэропорт закрыт или рейсов нет, предложим ближайший.')}</p></>}
          {esSur(v.a) && <p className="nota">{L('Los aeropuertos del sur de Rusia cierran a veces por horas, sin aviso previo. Conviene dejar margen entre vuelos.', 'Аэропорты юга России иногда закрываются на несколько часов без предупреждения. Лучше оставить запас между рейсами.')}</p>}
          <div className="par"><Campo texto={L('Fecha de ida', 'Дата вылета')}><input type="date" value={v.ida} min={listo ? vueloMinimo() : undefined} max={listo ? fechaMaxima() : undefined} onChange={e => cambiar({ ida: e.target.value })} /></Campo>
            {vuelta && <Campo texto={L('Fecha de regreso', 'Дата возвращения')}><input type="date" value={v.regreso} min={v.ida || (listo ? vueloMinimo() : undefined)} max={listo ? fechaMaxima() : undefined} onChange={e => cambiar({ regreso: e.target.value })} /></Campo>}</div>
          <div className="opciones"><label><input type="checkbox" checked={v.flexible} onChange={e => cambiar({ flexible: e.target.checked })} /><span>{L('Puedo moverme 3 días antes o después si sale más barato', 'Могу сдвинуть даты на 3 дня, если так дешевле')}</span></label></div>
          {vuelta && v.ida && v.regreso && diasEntre(v.ida, v.regreso) >= 90 && <p className="nota aire1">{L('Como turista peruano puedes estar en Rusia hasta 90 días dentro de un periodo de 180. Para quedarte más necesitas visa o residencia.', 'Гражданин Перу может находиться в России как турист не более 90 дней за период 180 дней. Для более долгого срока нужна виза или вид на жительство.')}</p>}
          <p className="error" role="alert">{falla && mensajes[falla]}</p></fieldset>
        <fieldset><legend>{L('Quiénes viajan', 'Пассажиры')}</legend>
          <div className="par tercio"><Campo texto={L('Adultos', 'Взрослые')}><Numero desde={1} valor={v.adultos} alCambiar={n => cambiar({ adultos: n })} /></Campo>
            <Campo texto={L('Niños de 2 a 11 años', 'Дети 2–11 лет')}><Numero hasta={8} valor={v.ninos} alCambiar={n => cambiar({ ninos: n })} /></Campo>
            <Campo texto={L('Bebés menores de 2', 'Дети до 2 лет')}><Numero hasta={4} valor={v.bebes} alCambiar={n => cambiar({ bebes: n })} /></Campo></div>
          <div className="par"><Campo texto={L('Equipaje', 'Багаж')}><select value={v.equipaje} onChange={e => cambiar({ equipaje: e.target.value })}>{Object.entries(EQUIPAJES).map(([k, t]) => <option key={k} value={k}>{T(t)}</option>)}</select></Campo>
            <Campo texto={L('Nacionalidad de los pasajeros', 'Гражданство пассажиров')}><input name="nacionalidad" required minLength="2" maxLength="120" /></Campo></div>
          <p className="suave">{L('La nacionalidad nos sirve para evitar escalas donde te pidan visa de tránsito.', 'По гражданству мы подберём пересадку без транзитной визы.')}</p></fieldset>
        {!vuelta && <Situacion intro={L('Vas sin vuelo de regreso.', 'Вы летите без обратного билета.')} />}
        <DatosContacto /><Acepta />
        <p className="error" role="alert">{error}</p>
        <button className="boton grande">{L('Pedir cotización', 'Запросить цену')}</button><p className="suave">{L('No pagas nada por cotizar.', 'Запрос бесплатный.')}</p>
      </form>
      <aside className="resumen" aria-live="polite"><h2>{T(salida(v.de))} {vuelta ? '⇄' : '→'} {aqui || L('Rusia', 'Россия')}</h2>
        {v.ida && <p>{fechaLarga(v.ida)}{vuelta && v.regreso && ` – ${fechaLarga(v.regreso)}`}</p>}
        <ol className="lista"><li>{L('Nos envías lo que buscas.', 'Вы отправляете запрос.')}</li><li>{L('Te mandamos opciones con aerolínea, escalas, equipaje y precio.', 'Мы присылаем варианты: авиакомпания, пересадки, багаж и цена.')}</li><li>{L('Eliges, pagas y recibes tu boleto.', 'Вы выбираете, оплачиваете и получаете билет.')}</li></ol>
        <p className="suave">{L('Los precios de los vuelos cambian cada día. La cotización te dirá hasta cuándo vale.', 'Цены на билеты меняются каждый день. В предложении будет указан срок его действия.')}</p>
        <p><a href={base + 'paquetes/'}>{L('Prefiero un paquete con hotel', 'Мне нужен пакет с отелем')}</a></p></aside>
    </div></div>
    <section className="banda rosa"><h2>{L('A dónde puedes volar', 'Куда можно полететь')}</h2><p>{L('No hay vuelo directo del Perú a Rusia. A las demás ciudades suele llegarse con una conexión en Moscú u otro aeropuerto.', 'Прямых рейсов из Перу в Россию нет. В другие города обычно летят с пересадкой в Москве или другом аэропорту.')}</p>
      <div className="datos">{REGIONES.map(g => <article key={g.id}><h3>{T(g)}</h3><ul className="ciudades">{g.ciudades.map(x => <li key={x.id}><button onClick={() => elegir(x.id)}>{T(x)}</button></li>)}</ul></article>)}</div>
      <p>{L('¿No ves tu ciudad? Elige «Otra ciudad de Rusia» y escríbela.', 'Нет вашего города? Выберите «Другой город России» и напишите его.')}</p></section></>;
}
