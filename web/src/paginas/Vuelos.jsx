import { useEffect, useRef, useState } from 'react';
import { fechaMaxima } from '../catalogo.js';
import { base, parametro } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { medir } from '../medicion.jsx';
import { Campo } from '../piezas.jsx';
import { useCuenta } from '../cuenta.js';
import { Acepta, Avance, Comentario, DatosContacto, HayFaltas, Nacionalidades, Repaso, Situacion, faltasContacto, guardarBorrador, leerBorrador, noGuardo, quitarBorrador, textoAcepta, usePasos } from '../formulario.jsx';
import { InvitaIngresar } from './Acceso.jsx';
import { crearVuelo, guardadas } from '../reservas.js';
import { DIAS_MINIMOS_VUELO, EQUIPAJES, OTRA, REGIONES, SALIDAS, destino, diasEntre, esSur, problemaVuelo, salida, vueloMinimo } from '../vuelos.js';

export function CiudadRusa({ otra, ...r }) {
  const { L, T } = useIdioma();
  return <select {...r}><option value="">{L('Elige una ciudad', 'Выберите город')}</option>{REGIONES.map(g => <optgroup key={g.id} label={T(g)}>{g.ciudades.map(x => <option key={x.id} value={x.id}>{T(x)}</option>)}</optgroup>)}<option value={OTRA}>{L('Otra ciudad de Rusia', 'Другой город России')}</option></select>;
}
export function CiudadPeru(r) { const { T } = useIdioma(); return <select {...r}>{SALIDAS.map(x => <option key={x.id} value={x.id}>{T(x)}</option>)}</select>; }
const Numero = ({ desde = 0, hasta = 9, valor, alCambiar, ...r }) => <select {...r} value={valor} onChange={e => alCambiar(+e.target.value)}>{Array.from({ length: hasta - desde + 1 }, (_, i) => <option key={i}>{i + desde}</option>)}</select>;

const VACIO = { tipo: 'idavuelta', de: 'LIM', a: '', ciudad: '', ida: '', regreso: '', flexible: true, adultos: 1, ninos: 0, bebes: 0, equipaje: 'una', nacionalidad: '', situacion: '', nombre: '', correo: '', telefono: '', comentario: '', acepta: false };
const CAMPO = { destino: 'a', ida: 'ida', pronto: 'ida', lejos: 'ida', regreso: 'regreso', orden: 'regreso', bebes: 'bebes', muchos: 'adultos' };

export function Vuelos() {
  const { L, T, listo, fechaLarga, idioma } = useIdioma(), cuenta = useCuenta();
  const [v, poner] = useState(VACIO), [cargado, cargar] = useState(false), [error, ponerError] = useState(''), enviado = useRef(false);
  const vuelta = v.tipo === 'idavuelta', aqui = v.a === OTRA ? v.ciudad.trim() : v.a && T(destino(v.a));
  const mensajes = {
    destino: v.a === OTRA ? L('Escribe la ciudad.', 'Введите город.') : L('Elige a qué ciudad de Rusia vuelas.', 'Укажите город в России.'), ida: L('Elige la fecha de ida.', 'Выберите дату вылета.'),
    pronto: L(`Necesitamos al menos ${DIAS_MINIMOS_VUELO} días. La primera fecha es el ${listo ? fechaLarga(vueloMinimo()) : ''}.`, `Нужно не менее ${DIAS_MINIMOS_VUELO} дней. Ближайшая дата: ${listo ? fechaLarga(vueloMinimo()) : ''}.`),
    lejos: L('Todavía no se venden vuelos para fechas tan lejanas.', 'На такие далёкие даты билеты ещё не продаются.'), regreso: L('Elige la fecha de regreso.', 'Выберите дату возвращения.'),
    orden: L('El regreso no puede ser antes de la ida.', 'Возвращение не может быть раньше вылета.'), bebes: L('Cada bebé viaja en brazos de un adulto: no puede haber más bebés que adultos.', 'Каждый младенец летит на руках у взрослого: младенцев не может быть больше, чем взрослых.'),
    muchos: L('Por la web cotizamos hasta 9 pasajeros con asiento. Para un grupo mayor, escríbenos.', 'На сайте — до 9 пассажиров с местом. Для большей группы напишите нам.'),
  };
  const revisar = i => {
    const f = {};
    if (i === 0) {
      const p = problemaVuelo(v); if (p) f[p === 'destino' && v.a === OTRA ? 'ciudad' : p === 'lejos' && v.ida <= fechaMaxima() ? 'regreso' : CAMPO[p]] = mensajes[p];
      if (v.nacionalidad.trim().length < 2) f.nacionalidad = L('Escribe la nacionalidad.', 'Укажите гражданство.');
      if (!vuelta && !v.situacion) f.situacion = L('Elige una opción.', 'Выберите вариант.');
    } else { Object.assign(f, faltasContacto(v, L)); if (!v.acepta) f.acepta = textoAcepta(L); }
    return f;
  };
  const { paso, ir, faltas, limpiar, form, titulo, valido, seguir } = usePasos(cargado, revisar);
  const cambiar = x => { poner(o => ({ ...o, ...x, ...(x.ida && o.regreso && o.regreso < x.ida && { regreso: '' }) })); limpiar(...Object.keys(x)); };
  useEffect(() => {
    const otra = guardadas().find(r => r.vuelo && r.codigo === new URLSearchParams(location.hash.slice(1)).get('como')), x = { ...VACIO, ...(otra ? { ...otra.vuelo, ...otra.contacto, situacion: otra.situacion || '', comentario: otra.comentario || '' } : leerBorrador('vuelo')), acepta: false };
    const t = parametro('tipo'), de = parametro('desde'), a = parametro('destino'), n = parseInt(parametro('adultos'));
    if (!otra) { if (t === 'ida' || t === 'idavuelta') x.tipo = t; if (salida(de)) x.de = de; if (a === OTRA || destino(a)) x.a = a; for (const k of ['ida', 'regreso']) if (/^\d{4}-\d\d-\d\d$/.test(parametro(k))) x[k] = parametro(k); if (n > 0 && n <= 9) x.adultos = n; }
    poner(x); cargar(true);
  }, []);
  useEffect(() => { if (!cuenta || !cargado) return; const q = cuenta.perfil; poner(o => ({ ...o, nombre: o.nombre || q.nombre || '', correo: o.correo || cuenta.correo || q.correo || '', telefono: o.telefono || q.telefono || '', nacionalidad: o.nacionalidad || q.nacionalidad || '' })); }, [!cuenta, cargado]);
  useEffect(() => {
    if (!cargado || enviado.current) return; guardarBorrador('vuelo', v);
    if (location.search || location.hash) history.replaceState(history.state, '', location.pathname + (parametro('lang') ? '?lang=' + parametro('lang') : ''));   // lo de la dirección ya está en el borrador
  }, [v, cargado]);
  const enviar = e => {
    e.preventDefault(); ponerError(''); if (!paso) return seguir(); if (!valido()) return;
    try {
      const { nombre, correo, telefono, comentario, situacion, acepta, ...vuelo } = v;
      const r = crearVuelo({ vuelo: { ...vuelo, ciudad: v.a === OTRA ? v.ciudad.trim() : '', regreso: vuelta ? v.regreso : '', nacionalidad: v.nacionalidad.trim() }, situacion: vuelta ? null : situacion, contacto: { nombre: nombre.trim(), correo, telefono: telefono.trim() }, comentario: comentario.trim(), idioma });
      enviado.current = true; quitarBorrador('vuelo');
      try { sessionStorage.setItem('recien', r.codigo); } catch {}
      location.href = base + 'mi-viaje/';
    } catch { ponerError(noGuardo(L)); }
  };
  const elegir = id => { cambiar({ a: id }); medir('elegir_destino_vuelo', { destino: id }); titulo.current.scrollIntoView({ block: 'start' }); };
  const ruta = `${T(salida(v.de))} ${vuelta ? '⇄' : '→'} ${aqui || L('Rusia', 'Россия')}`, fechas = v.ida && `${fechaLarga(v.ida)}${vuelta && v.regreso ? ` – ${fechaLarga(v.regreso)}` : ''}`;
  const gente = [`${L('Adultos', 'Взрослые')}: ${v.adultos}`, v.ninos > 0 && `${L('niños', 'дети')}: ${v.ninos}`, v.bebes > 0 && `${L('bebés', 'младенцы')}: ${v.bebes}`].filter(Boolean).join(', ');
  return <><div className="banda reserva"><h1>{L('Vuelos del Perú a Rusia', 'Авиабилеты из Перу в Россию')}</h1>
    <p>{L('Solo el vuelo, sin hotel. Dinos a qué ciudad vas y te enviamos opciones con precio final.', 'Только перелёт, без отеля. Укажите город, и мы пришлём варианты с окончательной ценой.')}</p>
    <Avance pasos={[L('Vuelo', 'Перелёт'), L('Contacto', 'Контакты')]} paso={paso} ir={ir} /><InvitaIngresar pagina="vuelos" />
    <div className="dos">
      <form ref={form} noValidate onSubmit={enviar}><h2 className="paso" ref={titulo} tabIndex="-1">{paso ? L('A dónde te enviamos el precio', 'Куда отправить цену') : L('Tu vuelo', 'Ваш перелёт')}</h2>
        {!paso ? <><fieldset><legend className="oculto">{L('Tu vuelo', 'Перелёт')}</legend>
          <div className="tipos sueltos">{[['idavuelta', L('Ida y vuelta', 'Туда и обратно')], ['ida', L('Solo ida', 'В одну сторону')]].map(([k, t]) => <label key={k}><input type="radio" name="tipo" checked={v.tipo === k} onChange={() => cambiar({ tipo: k, regreso: v.regreso })} /><span>{t}</span></label>)}</div>
          <div className="par alto"><Campo texto={L('Sales desde', 'Вылет из')}><CiudadPeru value={v.de} onChange={e => cambiar({ de: e.target.value })} /></Campo>
            <Campo texto={L('Vuelas a', 'Куда')} falta={faltas.a}><CiudadRusa value={v.a} onChange={e => cambiar({ a: e.target.value, ciudad: '' })} /></Campo></div>
          {v.a === OTRA && <><Campo texto={L('¿Qué ciudad?', 'Какой город?')} falta={faltas.ciudad}><input value={v.ciudad} maxLength="80" onChange={e => cambiar({ ciudad: e.target.value })} /></Campo><p className="suave">{L('Si su aeropuerto está cerrado o no hay vuelos, te proponemos el más cercano.', 'Если аэропорт закрыт или рейсов нет, предложим ближайший.')}</p></>}
          {esSur(v.a) && <p className="nota">{L('Los aeropuertos del sur de Rusia cierran a veces por horas, sin aviso previo. Conviene dejar margen entre vuelos.', 'Аэропорты юга России иногда закрываются на несколько часов без предупреждения. Лучше оставить запас между рейсами.')}</p>}
          <div className="par alto"><Campo texto={L('Fecha de ida', 'Дата вылета')} falta={faltas.ida}><input type="date" value={v.ida} min={listo ? vueloMinimo() : undefined} max={listo ? fechaMaxima() : undefined} onChange={e => cambiar({ ida: e.target.value })} /></Campo>
            {vuelta && <Campo texto={L('Fecha de regreso', 'Дата возвращения')} falta={faltas.regreso}><input type="date" value={v.regreso} min={v.ida || (listo ? vueloMinimo() : undefined)} max={listo ? fechaMaxima() : undefined} onChange={e => cambiar({ regreso: e.target.value })} /></Campo>}</div>
          <div className="opciones"><label><input type="checkbox" checked={v.flexible} onChange={e => cambiar({ flexible: e.target.checked })} /><span>{L('Puedo moverme 3 días antes o después si sale más barato', 'Могу сдвинуть даты на 3 дня, если так дешевле')}</span></label></div>
          {vuelta && v.ida && v.regreso && diasEntre(v.ida, v.regreso) >= 90 && <p className="nota aire1">{L('Como turista peruano puedes estar en Rusia hasta 90 días dentro de un periodo de 180. Para quedarte más necesitas visa o residencia.', 'Гражданин Перу может находиться в России как турист не более 90 дней за период 180 дней. Для более долгого срока нужна виза или вид на жительство.')}</p>}</fieldset>
        <fieldset><legend>{L('Quiénes viajan', 'Пассажиры')}</legend>
          <div className="par tercio alto"><Campo texto={L('Adultos', 'Взрослые')} falta={faltas.adultos}><Numero desde={1} valor={v.adultos} alCambiar={n => cambiar({ adultos: n, bebes: v.bebes })} /></Campo>
            <Campo texto={L('Niños (2 a 11)', 'Дети (2–11)')}><Numero hasta={8} valor={v.ninos} alCambiar={n => cambiar({ ninos: n, adultos: v.adultos })} /></Campo>
            <Campo texto={L('Bebés (0 a 1)', 'До 2 лет')} falta={faltas.bebes}><Numero hasta={4} valor={v.bebes} alCambiar={n => cambiar({ bebes: n })} /></Campo></div>
          <div className="par alto"><Campo texto={L('Equipaje', 'Багаж')}><select value={v.equipaje} onChange={e => cambiar({ equipaje: e.target.value })}>{Object.entries(EQUIPAJES).map(([k, t]) => <option key={k} value={k}>{T(t)}</option>)}</select></Campo>
            <Campo texto={L('Nacionalidad de los pasajeros', 'Гражданство пассажиров')} falta={faltas.nacionalidad}><input name="nacionalidad" list="nacionalidades" autoComplete="off" value={v.nacionalidad} maxLength="120" onChange={e => cambiar({ nacionalidad: e.target.value })} /></Campo></div><Nacionalidades />
          <p className="suave">{L('La nacionalidad nos sirve para evitar escalas donde te pidan visa de tránsito.', 'По гражданству мы подберём пересадку без транзитной визы.')}</p></fieldset>
        {!vuelta && <Situacion intro={L('Vas sin vuelo de regreso.', 'Вы летите без обратного билета.')} valor={v.situacion} falta={faltas.situacion} alCambiar={situacion => cambiar({ situacion })} />}</>
        : <><Repaso titulo={ruta} alCambiar={() => ir(0)}><p>{fechas}<br />{gente}<br />{T(EQUIPAJES[v.equipaje])}</p></Repaso>
          <DatosContacto c={v} cambiar={cambiar} faltas={faltas} /><Comentario valor={v.comentario} alCambiar={comentario => cambiar({ comentario })} /><Acepta valor={v.acepta} falta={faltas.acepta} alCambiar={acepta => cambiar({ acepta })} /></>}
        <HayFaltas faltas={faltas} /><p className="error" role="alert">{error}</p>
        <div className="acciones botones"><button className="boton grande">{paso ? L('Pedir cotización', 'Запросить цену') : L('Continuar', 'Продолжить')}</button>{paso > 0 && <button type="button" className="quitar" onClick={() => ir(0)}>{L('Volver', 'Назад')}</button>}</div><p className="suave aire1">{L('No pagas nada por cotizar.', 'Запрос бесплатный.')}</p>
      </form>
      <aside className="resumen ayuda" aria-live="polite"><h2>{ruta}</h2>{v.ida && <p>{fechas}</p>}
        <ol className="lista"><li>{L('Nos envías lo que buscas.', 'Вы отправляете запрос.')}</li><li>{L('Te mandamos opciones con aerolínea, escalas, equipaje y precio.', 'Мы присылаем варианты: авиакомпания, пересадки, багаж и цена.')}</li><li>{L('Eliges, pagas y recibes tu boleto.', 'Вы выбираете, оплачиваете и получаете билет.')}</li></ol>
        <p className="suave">{L('Los precios de los vuelos cambian cada día. La cotización te dirá hasta cuándo vale.', 'Цены на билеты меняются каждый день. В предложении будет указан срок его действия.')}</p>
        <p><a href={base + 'paquetes/'}>{L('Prefiero un paquete con hotel', 'Мне нужен пакет с отелем')}</a></p></aside>
    </div></div>
    {!paso && <section className="banda rosa"><h2>{L('A dónde puedes volar', 'Куда можно полететь')}</h2><p>{L('No hay vuelo directo del Perú a Rusia. A las demás ciudades suele llegarse con una conexión en Moscú u otro aeropuerto.', 'Прямых рейсов из Перу в Россию нет. В другие города обычно летят с пересадкой в Москве или другом аэропорту.')}</p>
      <div className="datos">{REGIONES.map(g => <article key={g.id}><h3>{T(g)}</h3><ul className="ciudades">{g.ciudades.map(x => <li key={x.id}><button onClick={() => elegir(x.id)}>{T(x)}</button></li>)}</ul></article>)}</div>
      <p>{L('¿No ves tu ciudad? Elige «Otra ciudad de Rusia» y escríbela.', 'Нет вашего города? Выберите «Другой город России» и напишите его.')}</p></section>}</>;
}
