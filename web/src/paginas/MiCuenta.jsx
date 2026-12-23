import { useEffect, useRef, useState } from 'react';
import { paquete } from '../catalogo.js';
import { base } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { Campo, Fichas } from '../piezas.jsx';
import { borrarCuenta, cambiarCuenta, enLinea, entrar, pedirCodigo, salir, simulada, sincronizar, useCuenta } from '../cuenta.js';
import { rutaVuelo } from '../reservas.js';

function Entrar() {
  const { L } = useIdioma(), [correo, ponerCorreo] = useState(''), [paso, ir] = useState('correo'), [codigo, ponerCodigo] = useState(''), [error, ponerError] = useState(''), [ocupado, ocupar] = useState(false), campo = useRef(null);
  useEffect(() => { if (paso === 'codigo') campo.current.focus(); }, [paso]);
  const hacer = async f => { ponerError(''); ocupar(true); try { await f(); } catch (e) {
    ponerError(['otp_expired', 'invalid_credentials'].includes(e.code) ? L('El código no es correcto o ya venció.', 'Код неверный или устарел.') : e.status === 429 ? L('Ya te enviamos un código. Espera un minuto antes de pedir otro.', 'Код уже отправлен. Подождите минуту.') : L('No pudimos conectarnos. Inténtalo de nuevo.', 'Нет соединения. Попробуйте ещё раз.'));
  } ocupar(false); };
  const limpio = correo.trim().toLowerCase();
  const pedir = e => { e?.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(limpio)) return ponerError(L('Escribe un correo válido.', 'Введите адрес почты.')); hacer(async () => { await pedirCodigo(limpio); ir('codigo'); }); };
  return <div className="angosta entrar"><h1>{L('Entra a tu cuenta', 'Вход в кабинет')}</h1>
    <p>{L('Tus viajes, favoritos y viajeros en cualquier equipo. Sin contraseña: te enviamos un código. Si no tienes cuenta, la creamos al entrar.', 'Поездки, избранное и путешественники на любом устройстве. Без пароля: мы пришлём код. Если кабинета ещё нет, он появится после входа.')}</p>
    {simulada && <p className="nota">Prueba: el código es 123456.</p>}
    {paso === 'correo' ? <form noValidate onSubmit={pedir}><Campo texto={L('Correo', 'Эл. почта')}><input type="email" autoComplete="email" value={correo} maxLength="100" onChange={e => ponerCorreo(e.target.value)} /></Campo>
      <p className="error" role="alert">{error}</p><button className="boton" disabled={ocupado}>{L('Enviarme el código', 'Получить код')}</button>
      <p className="suave aire1">{L('Al entrar aceptas las', 'Входя, вы принимаете')} <a href={base + 'condiciones/'}>{L('condiciones', 'условия')}</a> {L('y la', 'и')} <a href={base + 'privacidad/'}>{L('política de privacidad', 'политику конфиденциальности')}</a>.</p></form>
      : <form noValidate onSubmit={e => { e.preventDefault(); hacer(() => entrar(limpio, codigo.trim())); }}><p>{L('Enviamos un código a', 'Код отправлен на')} <strong>{limpio}</strong>. {L('Si no llega, revisa el correo no deseado.', 'Если письма нет, проверьте спам.')}</p>
        <Campo texto={L('Código', 'Код')}><input ref={campo} inputMode="numeric" autoComplete="one-time-code" maxLength="10" value={codigo} onChange={e => ponerCodigo(e.target.value)} /></Campo>
        <p className="error" role="alert">{error}</p><div className="acciones"><button className="boton" disabled={ocupado || !codigo.trim()}>{L('Entrar', 'Войти')}</button>
          <button type="button" className="quitar" disabled={ocupado} onClick={pedir}>{L('Enviar otro código', 'Отправить ещё раз')}</button><button type="button" className="quitar" onClick={() => { ir('correo'); ponerCodigo(''); ponerError(''); }}>{L('Cambiar el correo', 'Изменить почту')}</button></div></form>}
    <p className="aire1"><a href={base + 'mi-viaje/'}>{L('Buscar un viaje con su código', 'Найти поездку по коду')}</a></p></div>;
}

function Viajes({ viajes }) {
  const { L, T, usd, fechaLarga, idioma } = useIdioma();
  const estados = { guardada: L('Guardada', 'Сохранена'), revision: L('La estamos revisando', 'На рассмотрении'), confirmada: L('Confirmada', 'Подтверждена'), pagada: L('Pagada', 'Оплачена'), cancelada: L('Cancelada', 'Отменена') };
  const estado = r => (r.estadoCuenta && r.estadoCuenta !== 'guardada' ? estados[r.estadoCuenta] : r.cobro ? L('Pago recibido', 'Оплата получена') : r.estado === 'prueba' ? L('Prueba, no enviada', 'Тест, не отправлено') : L('Preparada', 'Подготовлена'));
  if (!viajes.length) return <><p>{L('Aquí verás tus reservas y cotizaciones de vuelos.', 'Здесь появятся ваши заявки на поездки и билеты.')}</p><div className="acciones"><a className="boton" href={base + 'paquetes/'}>{L('Ver paquetes', 'Смотреть пакеты')}</a><a className="boton claro" href={base + 'vuelos/'}>{L('Cotizar un vuelo', 'Узнать цену билета')}</a></div></>;
  return <ul className="viajes">{[...viajes].reverse().map(r => { const p = paquete(r.paquete); if (!r.vuelo && !p) return null;
    return <li key={r.codigo}><div><h3>{r.vuelo ? rutaVuelo(r.vuelo, idioma) : T(p.nombre)}</h3><p>{r.vuelo ? L('Solo vuelo', 'Только перелёт') : usd(r.total)} · {fechaLarga(r.fecha)}{(r.vuelo?.regreso || r.hasta) && ` – ${fechaLarga(r.vuelo?.regreso || r.hasta)}`}</p><p className="suave">{r.codigo}</p></div>
      <span className="estado">{estado(r)}</span><a className="boton claro" href={`${base}mi-viaje/#v=${r.codigo}`} aria-label={`${L('Ver', 'Открыть')} ${r.codigo}`}>{L('Ver', 'Открыть')}</a></li>; })}</ul>;
}

function Personas({ viajeros, hacer }) {
  const { L } = useIdioma(), [n, ponerN] = useState(''), [p, ponerP] = useState(''), [error, ponerError] = useState('');
  const sumar = e => { e.preventDefault(); if (n.trim().length < 3 || p.trim().length < 2) return ponerError(L('Escribe el nombre completo y la nacionalidad.', 'Укажите полное имя и гражданство.')); ponerError('');
    hacer(() => cambiarCuenta(c => ({ viajeros: [...c.viajeros, { nombre: n.trim(), nacionalidad: p.trim() }] }))); ponerN(''); ponerP(''); };
  return <><p>{L('Guarda a quienes viajan contigo y no vuelvas a escribir sus datos al reservar. No guardamos números de pasaporte.', 'Сохраните попутчиков, чтобы не вводить их данные снова. Номера паспортов мы не храним.')}</p>
    {viajeros.length > 0 && <ul className="viajes">{viajeros.map((v, i) => <li key={i + v.nombre}><div><h3>{v.nombre}</h3><p>{v.nacionalidad}</p></div><button className="quitar" aria-label={`${L('Quitar a', 'Удалить:')} ${v.nombre}`} onClick={() => hacer(() => cambiarCuenta(c => ({ viajeros: c.viajeros.filter((_, k) => k !== i) })))}>{L('Quitar', 'Удалить')}</button></li>)}</ul>}
    {viajeros.length < 20 && <form noValidate onSubmit={sumar}><h3>{L('Agregar viajero', 'Добавить путешественника')}</h3><div className="par"><Campo texto={L('Nombre como en el pasaporte', 'Имя как в паспорте')}><input value={n} maxLength="100" onChange={e => ponerN(e.target.value)} /></Campo>
      <Campo texto={L('Nacionalidad', 'Гражданство')}><input value={p} maxLength="60" onChange={e => ponerP(e.target.value)} /></Campo></div><p className="error" role="alert">{error}</p><button className="boton">{L('Agregar', 'Добавить')}</button></form>}</>;
}

function Datos({ c, hacer, listo, avisar }) {
  const { L } = useIdioma(), [seguro, asegurar] = useState(false), p = c.perfil;
  const guardar = e => { e.preventDefault(); const d = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, v.trim()])); hacer(async () => { await cambiarCuenta(() => ({ perfil: d })); avisar(true); }); };
  return <><p>{L('Completan solos tus reservas y cotizaciones.', 'Подставляются в ваши заявки автоматически.')}</p>
    <form noValidate onSubmit={guardar} onChange={() => avisar(false)}><div className="par"><Campo texto={L('Nombre y apellido', 'Имя и фамилия')}><input name="nombre" defaultValue={p.nombre} autoComplete="name" maxLength="100" /></Campo>
      <Campo texto={L('Correo', 'Эл. почта')}>{c.correo ? <input value={c.correo} readOnly /> : <input name="correo" type="email" defaultValue={p.correo} autoComplete="email" maxLength="50" />}</Campo></div>
      <div className="par"><Campo texto={L('Teléfono o WhatsApp', 'Телефон или WhatsApp')}><input name="telefono" type="tel" defaultValue={p.telefono} autoComplete="tel" maxLength="30" placeholder="+51" /></Campo>
        <Campo texto={L('Nacionalidad', 'Гражданство')}><input name="nacionalidad" defaultValue={p.nacionalidad} maxLength="60" /></Campo></div>
      <div className="acciones"><button className="boton">{L('Guardar mis datos', 'Сохранить')}</button><span role="status">{listo && L('Guardado.', 'Сохранено.')}</span></div></form>
    <h3 className="aire">{enLinea ? L('Borrar mi cuenta', 'Удалить кабинет') : L('Borrar mis datos de este navegador', 'Удалить данные из этого браузера')}</h3>
    <p>{enLinea ? L('Se borran tus datos, favoritos, viajeros y solicitudes. Los viajes en curso o pagados los conserva Go to Russia para atenderlos. No se puede deshacer.', 'Удалятся ваши данные, избранное, путешественники и заявки. Текущие и оплаченные поездки останутся у Go to Russia. Отменить нельзя.')
      : L('Se borran tus datos, favoritos, viajeros y las solicitudes guardadas aquí. No se puede deshacer.', 'Удалятся ваши данные, избранное, путешественники и сохранённые здесь заявки. Отменить нельзя.')}</p>
    {seguro ? <div className="acciones"><button className="boton" onClick={() => hacer(borrarCuenta)}>{L('Sí, borrar todo', 'Да, удалить всё')}</button><button className="boton claro" onClick={() => asegurar(false)}>{L('No, conservar', 'Нет, оставить')}</button></div>
      : <button className="quitar" onClick={() => asegurar(true)}>{L('Borrar', 'Удалить')}</button>}</>;
}

const PARTES = ['viajes', 'favoritos', 'viajeros', 'datos'];
export function MiCuenta() {
  const { L } = useIdioma(), c = useCuenta(), [parte, ver] = useState('viajes'), [error, ponerError] = useState(''), [listo, avisar] = useState(false), dentro = c && (!enLinea || c.correo);
  const fallo = L('No pudimos guardar en línea. Tus cambios siguen en este navegador y se subirán cuando vuelvas a entrar.', 'Не удалось сохранить онлайн. Изменения остались в этом браузере и отправятся позже.');
  const hacer = async f => { ponerError(''); try { await f(); } catch { ponerError(fallo); } };
  useEffect(() => { const f = () => { const h = location.hash.slice(1); ver(PARTES.includes(h) ? h : 'viajes'); avisar(false); }; f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { sincronizar().catch(() => ponerError(L('No pudimos traer lo último de tu cuenta. Ves lo guardado en este navegador.', 'Не удалось обновить кабинет. Показаны данные из этого браузера.'))); }, []);
  if (!c) return <div className="banda"><h1>{L('Mi cuenta', 'Мой кабинет')}</h1></div>;
  if (!dentro) return <div className="banda"><Entrar /></div>;
  const nombres = { viajes: L('Mis viajes', 'Мои поездки'), favoritos: L('Favoritos', 'Избранное'), viajeros: L('Viajeros', 'Путешественники'), datos: L('Mis datos', 'Мои данные') }, favoritos = c.favoritos.map(paquete).filter(Boolean);
  const cuantos = { viajes: c.viajes.length, favoritos: favoritos.length, viajeros: c.viajeros.length };
  return <div className="banda"><div className="titulo"><h1>{c.perfil.nombre ? L(`Hola, ${c.perfil.nombre.split(' ')[0]}`, `Здравствуйте, ${c.perfil.nombre.split(' ')[0]}`) : L('Mi cuenta', 'Мой кабинет')}</h1>
    {c.correo && <p>{c.correo} <button className="quitar" onClick={() => hacer(salir)}>{L('Salir', 'Выйти')}</button></p>}</div>
    {!enLinea && <p className="nota">{L('Por ahora tu cuenta vive solo en este navegador: no la verás en otro equipo y se borra si limpias sus datos.', 'Пока кабинет хранится только в этом браузере: на другом устройстве его не будет, а при очистке данных он удалится.')}</p>}
    <p className="error" role="alert">{error}</p>
    <div className="cuenta"><nav aria-label={L('Mi cuenta', 'Мой кабинет')}>{PARTES.map(k => <a key={k} href={'#' + k} aria-current={parte === k ? 'page' : undefined}>{nombres[k]}{cuantos[k] > 0 && <span>{cuantos[k]}</span>}</a>)}</nav>
      <section><h2>{nombres[parte]}</h2>
        {parte === 'viajes' && <Viajes viajes={c.viajes} />}
        {parte === 'favoritos' && (favoritos.length ? <Fichas lista={favoritos} /> : <><p>{L('Toca el corazón de un paquete para guardarlo aquí.', 'Нажмите на сердечко, чтобы сохранить пакет.')}</p><a className="boton" href={base + 'paquetes/'}>{L('Ver paquetes', 'Смотреть пакеты')}</a></>)}
        {parte === 'viajeros' && <Personas viajeros={c.viajeros} hacer={hacer} />}
        {parte === 'datos' && <Datos key={JSON.stringify(c.perfil)} c={c} hacer={hacer} listo={listo} avisar={avisar} />}</section></div></div>;
}
