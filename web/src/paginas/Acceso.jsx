// Ingresar, crear cuenta y recuperar la contraseña. Cada código llega por correo.
import { useEffect, useId, useRef, useState } from 'react';
import { base, parametro } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { Campo, Escena } from '../piezas.jsx';
import { abrirSesion, correoSesion, enLinea, servidor, simulada, useCuenta } from '../cuenta.js';

export const CLAVE_MINIMA = 8;
export const esCorreo = c => /^\S+@\S+\.\S+$/.test(c);
/** Solo se vuelve a páginas de esta misma web. */
const volver = () => { const v = parametro('volver') || ''; return base + (/^(mi-cuenta|mi-viaje|reservar|vuelos)\/([?#][^\s]*)?$/.test(v) ? v : 'mi-cuenta/'); };
export const conVuelta = (pagina, v) => `${base}${pagina}/${v ? '?volver=' + encodeURIComponent(v) : ''}`;

export function useErrores() {
  const { L } = useIdioma();
  return e => ({
    invalid_credentials: L('El correo o la contraseña no coinciden.', 'Неверная почта или пароль.'),
    otp_expired: L('El código no es correcto o ya venció.', 'Код неверный или устарел.'),
    weak_password: L('Esa contraseña es fácil de adivinar. Prueba con una más larga.', 'Пароль слишком простой. Придумайте длиннее.'),
    same_password: L('La contraseña nueva debe ser distinta de la actual.', 'Новый пароль должен отличаться от текущего.'),
    email_exists: L('No se puede usar ese correo. Prueba con otro.', 'Эту почту использовать нельзя. Укажите другую.'),
    email_address_invalid: L('Escribe un correo válido.', 'Введите правильный адрес почты.'),
    over_email_send_rate_limit: L('Enviamos varios correos seguidos. Espera unos minutos y pide otro código.', 'Отправлено слишком много писем. Подождите несколько минут.'),
    over_request_rate_limit: L('Hubo muchos intentos. Espera unos minutos.', 'Слишком много попыток. Подождите несколько минут.'),
    session_expired: L('Tu sesión terminó. Vuelve a ingresar.', 'Сеанс завершён. Войдите снова.'),
  }[['session_not_found', 'refresh_token_not_found', 'refresh_token_already_used'].includes(e?.code) ? 'session_expired' : e?.code] || L('No pudimos conectarnos. Revisa tu internet e inténtalo de nuevo.', 'Нет соединения. Проверьте интернет и попробуйте снова.'));
}

/** Estado común de un formulario que habla con el servidor. */
export function useEnvio() {
  const decir = useErrores(), [error, ponerError] = useState(''), [ocupado, ocupar] = useState(false);
  const enviar = async f => { ponerError(''); ocupar(true); try { await f(); return true; } catch (e) { ponerError(decir(e)); return false; } finally { ocupar(false); } };
  return { error, ponerError, ocupado, enviar };
}

export function Clave({ texto, valor, alCambiar, nueva, ayuda, falta }) {
  const { L } = useIdioma(), [ver, mostrar] = useState(false), id = useId();
  return <div className="campo"><label htmlFor={id}><span>{texto}</span></label><div className="clave"><input id={id} type={ver ? 'text' : 'password'} value={valor} autoComplete={nueva ? 'new-password' : 'current-password'} maxLength="72" aria-invalid={!!falta || undefined} aria-describedby={[falta && id + '-falta', ayuda && id + '-ayuda'].filter(Boolean).join(' ') || undefined} onChange={e => alCambiar(e.target.value)} />
    <button type="button" aria-pressed={ver} aria-label={L('Mostrar la contraseña', 'Показать пароль')} onClick={() => mostrar(!ver)}>{ver ? L('Ocultar', 'Скрыть') : L('Ver', 'Показать')}</button></div>
    {falta && <p className="falta" id={id + '-falta'}>{falta}</p>}{ayuda && <p className="suave" id={id + '-ayuda'}>{ayuda}</p>}</div>;
}

export function Codigo({ valor, alCambiar, texto, foco }) {
  const { L } = useIdioma(), ref = useRef(null);
  useEffect(() => { if (foco) ref.current.focus(); }, []);
  return <Campo texto={texto || L('Código que te enviamos', 'Код из письма')}><input ref={ref} inputMode="numeric" autoComplete="one-time-code" maxLength="10" value={valor} onChange={e => alCambiar(e.target.value.replace(/\D/g, ''))} /></Campo>;
}

/** Reenviar con espera de un minuto, que es lo que exige el servidor. */
export function Reenviar({ alPulsar }) {
  const { L } = useIdioma(), [falta, esperar] = useState(60);
  useEffect(() => { if (!falta) return; const t = setTimeout(() => esperar(falta - 1), 1000); return () => clearTimeout(t); }, [falta]);
  return <button type="button" className="quitar" disabled={falta > 0} onClick={async () => { if (await alPulsar()) esperar(60); }}>{falta ? L(`Pedir otro código en ${falta} s`, `Новый код через ${falta} с`) : L('Enviar otro código', 'Отправить новый код')}</button>;
}

export const claveMala = (clave, correo, L) => (clave.length < CLAVE_MINIMA ? L(`La contraseña necesita al menos ${CLAVE_MINIMA} caracteres.`, `В пароле должно быть не меньше ${CLAVE_MINIMA} символов.`)
  : clave.toLowerCase() === correo ? L('La contraseña no puede ser tu correo.', 'Пароль не может совпадать с почтой.') : '');

// Google y Facebook se muestran como muestra. Al conectar las cuentas hay que darlos de alta en Supabase y añadir su ingreso en cuenta-supabase.js; hasta entonces no aparecen en línea.
const REDES = enLinea ? [] : [
  ['Google', <svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" /><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" /><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" /><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" /></svg>],
  ['Facebook', <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.8-4.67 4.54-4.67 1.31 0 2.68.24 2.68.24v2.95h-1.51c-1.49 0-1.95.93-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.38A12 12 0 0 0 24 12z" /></svg>],
];

function Acceso({ modo: primero, ventana }) {
  const [modo, ponerModo] = useState(primero), T = ventana ? 'h2' : 'h1', movido = useRef(false);
  const { L } = useIdioma(), { error, ponerError, ocupado, enviar: mandar } = useEnvio(), cuenta = useCuenta(), titulo = useRef(null), form = useRef(null);
  const [falta, faltar] = useState({}), [pronto, avisarPronto] = useState(false);
  // Sin servidor de cuentas la pantalla solo revisa los datos: no los envía ni los guarda.
  const enviar = f => { if (enLinea) return mandar(f); ponerClave(''); avisarPronto('cuenta'); };
  useEffect(() => { form.current.querySelector('[aria-invalid=true]')?.focus(); }, [falta]);
  const [paso, ir] = useState(primero === 'recuperar' ? 'recuperar' : 'elegir'), [nombre, ponerNombre] = useState(''), [bruto, ponerCorreo] = useState(''), [clave, ponerClave] = useState(''), [codigo, ponerCodigo] = useState(''), [acepta, aceptar] = useState(false), [v, ponerV] = useState('');
  const correo = bruto.trim().toLowerCase(), dentro = useRef(false);
  useEffect(() => { ponerV(parametro('volver') || ''); if (!ventana && correoSesion()) location.replace(volver()); }, []);
  const pasar = p => { movido.current = true; ir(p); faltar({}); avisarPronto(false); ponerError(''); ponerCodigo(''); };
  // Con el correo ya puesto se sigue escribiendo; en los demás pasos primero se lee la explicación.
  useEffect(() => { if (movido.current) ((['ingresar', 'registro'].includes(paso) && form.current.querySelector('input:not(.oculto)')) || titulo.current).focus(); }, [paso, modo]);
  const cambiar = m => { ponerModo(m); ponerClave(''); pasar(m === 'recuperar' ? m : 'elegir'); if (!ventana) { history.replaceState(null, '', conVuelta(m, v)); document.title = titulos[m] + ' | Go to Russia'; } };
  const terminar = () => { dentro.current = true; if (ventana) location.reload(); else location.href = volver(); };
  const conCorreo = f => { if (!esCorreo(correo)) return faltar({ correo: L('Escribe un correo válido.', 'Введите адрес почты.') }); return f(); };
  const acciones = {
    elegir: () => conCorreo(() => pasar(modo)),
    ingresar: () => conCorreo(() => { if (!clave) return faltar({ clave: L('Escribe tu contraseña.', 'Введите пароль.') }); enviar(async () => {
      try { await abrirSesion(correo, s => s.ingresar(correo, clave)); terminar(); }
      catch (e) { if (e.code !== 'email_not_confirmed') throw e; await (await servidor()).reenviar(correo); pasar('confirmar'); }
    }); }),
    registro: () => { if (nombre.trim().length < 3) return faltar({ nombre: L('Escribe tu nombre y apellido.', 'Введите имя и фамилию.') }); conCorreo(() => {
      const m = claveMala(clave, correo, L); if (m) return faltar({ clave: m }); if (!acepta) return faltar({ acepta: L('Para crear la cuenta, acepta las condiciones.', 'Чтобы создать кабинет, примите условия.') });
      enviar(async () => { await (await servidor()).registrar(correo, clave); pasar('confirmar'); }); }); },
    confirmar: () => enviar(async () => { await abrirSesion(correo, s => s.confirmar(correo, codigo), nombre.trim() && { nombre: nombre.trim() }); terminar(); }),
    entrar: () => enviar(async () => { await abrirSesion(correo, s => s.confirmar(correo, codigo)); terminar(); }),
    recuperar: () => conCorreo(() => enviar(async () => { await pedir.verificar(); pasar('verificar'); })),
    verificar: () => enviar(async () => { await (await servidor()).confirmarRecuperacion(correo, codigo); ponerClave(''); pasar('nueva'); }),
    nueva: () => { const m = claveMala(clave, correo, L); if (m) return faltar({ clave: m }); enviar(async () => { await abrirSesion(correo, async s => { await s.ponerClave(clave); await s.cerrarDemas().catch(() => {}); }); terminar(); }); },
  };
  // Si el correo no tiene cuenta no lo decimos: así nadie puede averiguar quién es cliente.
  const pedir = { confirmar: async () => (await servidor()).reenviar(correo), entrar: async () => { try { await (await servidor()).pedirCodigo(correo); } catch (e) { if (!['otp_disabled', 'user_not_found', 'signup_disabled'].includes(e.code)) throw e; } }, verificar: async () => (await servidor()).pedirRecuperacion(correo) };
  const titulos = { elegir: modo === 'registro' ? L('Crea tu cuenta', 'Регистрация') : L('Ingresa a tu cuenta', 'Вход в кабинет'), ingresar: paso === 'ingresar' ? L('Escribe tu contraseña', 'Введите пароль') : L('Ingresa a tu cuenta', 'Вход в кабинет'), registro: paso === 'registro' ? L('Completa tus datos', 'Заполните данные') : L('Crea tu cuenta', 'Регистрация'), confirmar: L('Confirma tu correo', 'Подтвердите почту'), entrar: L('Escribe el código', 'Введите код'),
    recuperar: L('Recupera tu contraseña', 'Восстановление пароля'), verificar: L('Escribe el código', 'Введите код'), nueva: L('Crea una contraseña nueva', 'Новый пароль') };
  const botones = { elegir: L('Continuar con mi correo', 'Продолжить с почтой'), ingresar: L('Ingresar', 'Войти'), registro: L('Crear cuenta', 'Создать кабинет'), confirmar: L('Confirmar y entrar', 'Подтвердить и войти'), entrar: L('Ingresar', 'Войти'), recuperar: L('Enviarme un código', 'Получить код'), verificar: L('Continuar', 'Продолжить'), nueva: L('Guardar e ingresar', 'Сохранить и войти') };
  const conCodigo = ['confirmar', 'entrar', 'verificar'].includes(paso), ayuda = L(`Al menos ${CLAVE_MINIMA} caracteres. Una frase corta es fácil de recordar.`, `Не меньше ${CLAVE_MINIMA} символов. Короткую фразу легко запомнить.`);
  const Ir = ({ a, children }) => <button type="button" className="quitar" onClick={() => pasar(a)}>{children}</button>;
  const contenido = <><T ref={titulo} tabIndex="-1" id="titulo-acceso">{titulos[paso]}</T>
    {!enLinea && <p className="nota">{L('Pantalla de muestra: todavía no crea cuentas ni guarda lo que escribas.', 'Демонстрация: кабинеты пока не создаются, данные не сохраняются.')}</p>}
    {simulada && <p className="nota">Prueba: el código es 123456. No uses una contraseña real.</p>}
    {paso === 'recuperar' && <p>{L('Escribe el correo de tu cuenta y te enviamos un código para crear otra contraseña.', 'Укажите почту, и мы пришлём код для создания нового пароля.')}</p>}
    {conCodigo && <p>{paso === 'confirmar' ? <>{L('Enviamos un código a', 'Мы отправили код на')} <strong>{correo}</strong>. {L('Si ya tenías una cuenta con ese correo, no te llegará: ingresa o recupera tu contraseña.', 'Если кабинет с этой почтой уже есть, код не придёт: войдите или восстановите пароль.')}</>
      : <>{L('Si hay una cuenta con', 'Если есть кабинет с почтой')} <strong>{correo}</strong>, {L('te llegará un código en unos minutos.', 'код придёт в течение нескольких минут.')}</>} {L('Revisa también el correo no deseado.', 'Проверьте и папку «Спам».')}</p>}
    {paso === 'elegir' && REDES.length > 0 && <><div className="redes">{REDES.map(([n, dibujo]) => <button key={n} type="button" onClick={() => { faltar({}); avisarPronto(n); }}>{dibujo}{L('Continuar con', 'Продолжить с')} {n}</button>)}</div><p className="oseparador"><span>{L('o con tu correo', 'или по почте')}</span></p></>}
    {['ingresar', 'registro'].includes(paso) && <p className="miCorreo"><strong>{correo}</strong> <Ir a="elegir">{L('Cambiar', 'Изменить')}</Ir></p>}
    <form ref={form} noValidate onSubmit={e => { e.preventDefault(); faltar({}); avisarPronto(false); acciones[paso](); }}><fieldset>
      {paso === 'registro' && <Campo texto={L('Nombre y apellido', 'Имя и фамилия')} falta={falta.nombre}><input autoComplete="name" value={nombre} maxLength="100" onChange={e => ponerNombre(e.target.value)} /></Campo>}
      {['ingresar', 'registro'].includes(paso) && <input className="oculto" type="email" autoComplete="username" value={correo} readOnly tabIndex="-1" aria-hidden="true" />}
      {['elegir', 'recuperar'].includes(paso) && <Campo texto={L('Correo', 'Эл. почта')} falta={falta.correo}><input type="email" autoComplete={modo === 'registro' ? 'email' : 'username'} placeholder={L('nombre@correo.com', 'imya@pochta.ru')} value={bruto} maxLength="100" onChange={e => ponerCorreo(e.target.value)} /></Campo>}
      {['ingresar', 'registro', 'nueva'].includes(paso) && <Clave key={paso} falta={falta.clave} texto={paso === 'nueva' ? L('Contraseña nueva', 'Новый пароль') : L('Contraseña', 'Пароль')} valor={clave} alCambiar={ponerClave} nueva={paso !== 'ingresar'} ayuda={paso !== 'ingresar' && ayuda} />}
      {paso === 'ingresar' && <p><button type="button" className="quitar" onClick={() => cambiar('recuperar')}>{L('Olvidé mi contraseña', 'Забыли пароль?')}</button></p>}
      {conCodigo && <Codigo key={paso} valor={codigo} alCambiar={ponerCodigo} />}
      {paso === 'registro' && <label className="acepta"><input type="checkbox" aria-invalid={!!falta.acepta || undefined} checked={acepta} onChange={e => aceptar(e.target.checked)} /><span>{L('Acepto las', 'Я принимаю')} <a href={base + 'condiciones/'} target="_blank">{L('condiciones', 'условия')}</a> {L('y la', 'и')} <a href={base + 'privacidad/'} target="_blank">{L('política de privacidad', 'политику конфиденциальности')}</a>.</span></label>}
      <p className="error" role="alert">{falta.acepta || error}</p>
      <button className="boton grande" disabled={ocupado || (conCodigo && codigo.length < 6)}>{botones[paso]}</button>
      <div role="status">{pronto && <p className="nota aire1">{pronto !== 'cuenta' ? L(`El ingreso con ${pronto} se activará cuando abramos las cuentas.`, `Вход через ${pronto} заработает, когда откроются кабинеты.`) : L('Todo está bien escrito, pero las cuentas aún no están abiertas. No guardamos ni enviamos tus datos.', 'Данные заполнены верно, но регистрация ещё не открыта. Мы ничего не сохранили и не отправили.')} <a href={base + 'mi-cuenta/'}>{L('Ver mis viajes en este navegador', 'Мои поездки в этом браузере')}</a></p>}</div></fieldset></form>
    <div className="acciones">
      {conCodigo && <><Reenviar key={paso} alPulsar={() => enviar(pedir[paso])} /><Ir a={modo === 'recuperar' ? modo : 'elegir'}>{L('Cambiar el correo', 'Изменить почту')}</Ir></>}
      {paso === 'ingresar' && <button type="button" className="quitar" disabled={ocupado} onClick={() => { faltar({}); enviar(async () => { await pedir.entrar(); pasar('entrar'); }); }}>{L('Enviarme un código, sin contraseña', 'Войти по коду, без пароля')}</button>}</div>
    {modo === 'ingresar' && ['elegir', 'ingresar'].includes(paso) && <p className="aire1">{L('¿Aún no tienes cuenta?', 'Ещё нет кабинета?')} <button type="button" className="quitar" onClick={() => cambiar('registro')}>{L('Créala aquí', 'Зарегистрируйтесь')}</button></p>}
    {modo !== 'ingresar' && ['elegir', 'registro', 'recuperar', 'confirmar'].includes(paso) && <p className="aire1">{L('¿Ya tienes cuenta?', 'Уже есть кабинет?')} <button type="button" className="quitar" onClick={() => cambiar('ingresar')}>{L('Ingresa', 'Войдите')}</button></p>}
    {cuenta && <p className="suave">{L('También puedes reservar sin cuenta.', 'Забронировать можно и без регистрации.')}</p>}</>;
  return <div className={ventana ? 'accesoDos' : 'accesoDos suelto'}>
    <aside><Escena nombre="moscu" /><p className="h3">{L('Con tu cuenta', 'С личным кабинетом')}</p><ul><li>{L('Ves tus viajes desde cualquier equipo', 'Поездки доступны с любого устройства')}</li><li>{L('Reservas sin volver a escribir los datos de cada viajero', 'Данные путешественников не нужно вводить заново')}</li><li>{L('Guardas los paquetes que te gustan', 'Понравившиеся пакеты сохраняются')}</li></ul></aside>
    <div className="acceso">{contenido}</div></div>;
}

/** Abre el ingreso encima de la página actual al pulsar cualquier enlace a ingresar/ o registro/. Sin JavaScript, o en otra pestaña, el enlace lleva a la página. */
export function VentanaAcceso({ ruta }) {
  const { L } = useIdioma(), [modo, abrir] = useState(null), ref = useRef(null);
  useEffect(() => {
    if (['ingresar', 'registro', 'recuperar'].includes(ruta)) return;
    const f = e => {
      const a = e.target.closest?.('a[href]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target) return;
      const m = ['ingresar', 'registro'].find(x => a.origin === location.origin && a.pathname === base + x + '/'); if (m) { e.preventDefault(); abrir(m); }
    };
    document.addEventListener('click', f); return () => document.removeEventListener('click', f);
  }, []);
  useEffect(() => { if (modo) ref.current.showModal(); }, [modo]);
  if (!modo) return null;
  return <dialog ref={ref} className="ventana" aria-labelledby="titulo-acceso" onClose={() => abrir(null)} onMouseDown={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
    <button type="button" className="cerrar" aria-label={L('Cerrar', 'Закрыть')} onClick={() => ref.current.close()}>×</button><Acceso modo={modo} ventana /></dialog>;
}
export const Ingresar = () => <Acceso modo="ingresar" />;
export const Registro = () => <Acceso modo="registro" />;
export const Recuperar = () => <Acceso modo="recuperar" />;

/** Invitación a ingresar dentro de un formulario; vuelve al mismo punto. */
export function InvitaIngresar({ pagina }) {
  const { L } = useIdioma(), c = useCuenta();
  if (!enLinea || !c || c.correo) return null;
  return <p className="nota"><a href={conVuelta('ingresar', pagina + '/' + location.search)}>{L('Ingresa a tu cuenta', 'Войдите в кабинет')}</a> {L('y completamos tus datos. También puedes seguir sin cuenta.', '— и мы подставим ваши данные. Можно продолжить и без него.')}</p>;
}
