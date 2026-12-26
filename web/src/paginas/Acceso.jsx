// Ingresar, crear cuenta y recuperar la contraseña. Cada código llega por correo.
import { useEffect, useId, useRef, useState } from 'react';
import { base, parametro } from '../base.js';
import { useIdioma } from '../idioma.jsx';
import { Campo } from '../piezas.jsx';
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

function Acceso({ modo }) {
  const { L } = useIdioma(), { error, ponerError, ocupado, enviar: mandar } = useEnvio(), cuenta = useCuenta(), titulo = useRef(null), form = useRef(null);
  const [falta, faltar] = useState({}), [pronto, avisarPronto] = useState(false);
  // Sin servidor de cuentas la pantalla solo revisa los datos: no los envía ni los guarda.
  const enviar = f => { if (enLinea) return mandar(f); ponerClave(''); avisarPronto(true); };
  useEffect(() => { form.current.querySelector('[aria-invalid=true]')?.focus(); }, [falta]);
  const [paso, ir] = useState(modo), [nombre, ponerNombre] = useState(''), [bruto, ponerCorreo] = useState(''), [clave, ponerClave] = useState(''), [codigo, ponerCodigo] = useState(''), [acepta, aceptar] = useState(false), [v, ponerV] = useState('');
  const correo = bruto.trim().toLowerCase(), dentro = useRef(false);
  useEffect(() => { ponerV(parametro('volver') || ''); if (correoSesion()) location.replace(volver()); }, []);
  const pasar = p => { ir(p); faltar({}); avisarPronto(false); ponerError(''); ponerCodigo(''); };
  useEffect(() => { if (paso !== modo) titulo.current.focus(); }, [paso]);
  const terminar = () => { dentro.current = true; location.href = volver(); };
  const conCorreo = f => { if (!esCorreo(correo)) return faltar({ correo: L('Escribe un correo válido.', 'Введите адрес почты.') }); return f(); };
  const acciones = {
    ingresar: () => conCorreo(() => { if (!clave) return faltar({ clave: L('Escribe tu contraseña.', 'Введите пароль.') }); enviar(async () => {
      try { await abrirSesion(correo, s => s.ingresar(correo, clave)); terminar(); }
      catch (e) { if (e.code !== 'email_not_confirmed') throw e; await (await servidor()).reenviar(correo); pasar('confirmar'); }
    }); }),
    registro: () => { if (nombre.trim().length < 3) return faltar({ nombre: L('Escribe tu nombre y apellido.', 'Введите имя и фамилию.') }); conCorreo(() => {
      const m = claveMala(clave, correo, L); if (m) return faltar({ clave: m }); if (!acepta) return faltar({ acepta: L('Para crear la cuenta, acepta las condiciones.', 'Чтобы создать кабинет, примите условия.') });
      enviar(async () => { await (await servidor()).registrar(correo, clave); pasar('confirmar'); }); }); },
    confirmar: () => enviar(async () => { await abrirSesion(correo, s => s.confirmar(correo, codigo), nombre.trim() && { nombre: nombre.trim() }); terminar(); }),
    codigo: () => conCorreo(() => enviar(async () => { await pedir.entrar(); pasar('entrar'); })),
    entrar: () => enviar(async () => { await abrirSesion(correo, s => s.confirmar(correo, codigo)); terminar(); }),
    recuperar: () => conCorreo(() => enviar(async () => { await pedir.verificar(); pasar('verificar'); })),
    verificar: () => enviar(async () => { await (await servidor()).confirmarRecuperacion(correo, codigo); ponerClave(''); pasar('nueva'); }),
    nueva: () => { const m = claveMala(clave, correo, L); if (m) return faltar({ clave: m }); enviar(async () => { await abrirSesion(correo, async s => { await s.ponerClave(clave); await s.cerrarDemas().catch(() => {}); }); terminar(); }); },
  };
  // Si el correo no tiene cuenta no lo decimos: así nadie puede averiguar quién es cliente.
  const pedir = { confirmar: async () => (await servidor()).reenviar(correo), entrar: async () => { try { await (await servidor()).pedirCodigo(correo); } catch (e) { if (!['otp_disabled', 'user_not_found', 'signup_disabled'].includes(e.code)) throw e; } }, verificar: async () => (await servidor()).pedirRecuperacion(correo) };
  const titulos = { ingresar: L('Ingresa a tu cuenta', 'Вход в кабинет'), registro: L('Crea tu cuenta', 'Регистрация'), confirmar: L('Confirma tu correo', 'Подтвердите почту'), codigo: L('Ingresa con un código', 'Вход по коду'), entrar: L('Escribe el código', 'Введите код'),
    recuperar: L('Recupera tu contraseña', 'Восстановление пароля'), verificar: L('Escribe el código', 'Введите код'), nueva: L('Crea una contraseña nueva', 'Новый пароль') };
  const botones = { ingresar: L('Ingresar', 'Войти'), registro: L('Crear cuenta', 'Создать кабинет'), confirmar: L('Confirmar y entrar', 'Подтвердить и войти'), codigo: L('Enviarme un código', 'Получить код'), entrar: L('Ingresar', 'Войти'), recuperar: L('Enviarme un código', 'Получить код'), verificar: L('Continuar', 'Продолжить'), nueva: L('Guardar e ingresar', 'Сохранить и войти') };
  const conCodigo = ['confirmar', 'entrar', 'verificar'].includes(paso), ayuda = L(`Al menos ${CLAVE_MINIMA} caracteres. Una frase corta es fácil de recordar.`, `Не меньше ${CLAVE_MINIMA} символов. Короткую фразу легко запомнить.`);
  const Ir = ({ a, children }) => <button type="button" className="quitar" onClick={() => pasar(a)}>{children}</button>;
  return <div className="banda acceso"><h1 ref={titulo} tabIndex="-1">{titulos[paso]}</h1>
    {!enLinea && <p className="nota">{L('Muy pronto podrás crear tu cuenta. Por ahora esta pantalla es una muestra y no guarda lo que escribas.', 'Скоро можно будет создать кабинет. Пока это демонстрация: введённые данные не сохраняются.')}</p>}
    {simulada && <p className="nota">Prueba: el código es 123456. No uses una contraseña real.</p>}
    {paso === 'recuperar' && <p>{L('Escribe el correo de tu cuenta y te enviamos un código para crear otra contraseña.', 'Укажите почту, и мы пришлём код для создания нового пароля.')}</p>}
    {conCodigo && <p>{paso === 'confirmar' ? <>{L('Enviamos un código a', 'Мы отправили код на')} <strong>{correo}</strong>. {L('Si ya tenías una cuenta con ese correo, no te llegará: ingresa o recupera tu contraseña.', 'Если кабинет с этой почтой уже есть, код не придёт: войдите или восстановите пароль.')}</>
      : <>{L('Si hay una cuenta con', 'Если есть кабинет с почтой')} <strong>{correo}</strong>, {L('te llegará un código en unos minutos.', 'код придёт в течение нескольких минут.')}</>} {L('Revisa también el correo no deseado.', 'Проверьте и папку «Спам».')}</p>}
    <form ref={form} noValidate onSubmit={e => { e.preventDefault(); faltar({}); avisarPronto(false); acciones[paso](); }}><fieldset>
      {paso === 'registro' && <Campo texto={L('Nombre y apellido', 'Имя и фамилия')} falta={falta.nombre}><input autoComplete="name" value={nombre} maxLength="100" onChange={e => ponerNombre(e.target.value)} /></Campo>}
      {['ingresar', 'registro', 'codigo', 'recuperar'].includes(paso) && <Campo texto={L('Correo', 'Эл. почта')} falta={falta.correo}><input type="email" autoComplete={paso === 'registro' ? 'email' : 'username'} value={bruto} maxLength="100" onChange={e => ponerCorreo(e.target.value)} /></Campo>}
      {['ingresar', 'registro', 'nueva'].includes(paso) && <Clave key={paso} falta={falta.clave} texto={paso === 'nueva' ? L('Contraseña nueva', 'Новый пароль') : L('Contraseña', 'Пароль')} valor={clave} alCambiar={ponerClave} nueva={paso !== 'ingresar'} ayuda={paso !== 'ingresar' && ayuda} />}
      {paso === 'ingresar' && <p><a href={base + 'recuperar/'}>{L('Olvidé mi contraseña', 'Забыли пароль?')}</a></p>}
      {conCodigo && <Codigo key={paso} valor={codigo} alCambiar={ponerCodigo} />}
      {paso === 'registro' && <label className="acepta"><input type="checkbox" aria-invalid={!!falta.acepta || undefined} checked={acepta} onChange={e => aceptar(e.target.checked)} /><span>{L('Acepto las', 'Я принимаю')} <a href={base + 'condiciones/'} target="_blank">{L('condiciones', 'условия')}</a> {L('y la', 'и')} <a href={base + 'privacidad/'} target="_blank">{L('política de privacidad', 'политику конфиденциальности')}</a>.</span></label>}
      <p className="error" role="alert">{falta.acepta || error}</p>
      <button className="boton grande" disabled={ocupado || (conCodigo && codigo.length < 6)}>{botones[paso]}</button>
      <div role="status">{pronto && <p className="nota aire1">{L('Todo está bien escrito, pero las cuentas aún no están abiertas. No guardamos ni enviamos tus datos.', 'Данные заполнены верно, но регистрация ещё не открыта. Мы ничего не сохранили и не отправили.')} <a href={base + 'mi-cuenta/'}>{L('Ver mis viajes en este navegador', 'Мои поездки в этом браузере')}</a></p>}</div></fieldset></form>
    <div className="acciones">
      {conCodigo && <><Reenviar key={paso} alPulsar={() => enviar(pedir[paso])} /><Ir a={modo}>{L('Cambiar el correo', 'Изменить почту')}</Ir></>}
      {paso === 'ingresar' && <Ir a="codigo">{L('Ingresar con un código, sin contraseña', 'Войти по коду, без пароля')}</Ir>}{paso === 'codigo' && <Ir a="ingresar">{L('Ingresar con contraseña', 'Войти с паролем')}</Ir>}</div>
    {['ingresar', 'codigo'].includes(paso) && <p className="aire1">{L('¿Aún no tienes cuenta?', 'Ещё нет кабинета?')} <a href={conVuelta('registro', v)}>{L('Créala aquí', 'Зарегистрируйтесь')}</a></p>}
    {['registro', 'recuperar', 'confirmar'].includes(paso) && <p className="aire1">{L('¿Ya tienes cuenta?', 'Уже есть кабинет?')} <a href={conVuelta('ingresar', v)}>{L('Ingresa', 'Войдите')}</a></p>}
    {cuenta && <p className="suave">{L('También puedes reservar sin cuenta.', 'Забронировать можно и без регистрации.')}</p>}</div>;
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
