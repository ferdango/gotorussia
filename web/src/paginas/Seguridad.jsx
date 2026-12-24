// Contraseña, correo y sesiones, dentro de Mi cuenta.
import { useState } from 'react';
import { useIdioma } from '../idioma.jsx';
import { Campo } from '../piezas.jsx';
import { borrarCuenta, cambiarCorreo, servidor } from '../cuenta.js';
import { CLAVE_MINIMA, Clave, Codigo, claveMala, esCorreo, useEnvio } from './Acceso.jsx';

function CambiarClave({ correo }) {
  const { L } = useIdioma(), { error, ponerError, ocupado, enviar } = useEnvio(), [actual, ponerActual] = useState(''), [nueva, ponerNueva] = useState(''), [listo, avisar] = useState(false);
  const guardar = async e => { e.preventDefault(); avisar(false); if (!actual) return ponerError(L('Escribe tu contraseña actual.', 'Введите текущий пароль.')); const m = claveMala(nueva, correo, L); if (m) return ponerError(m);
    if (await enviar(async () => { const s = await servidor(); await s.cambiarClave(actual, nueva); await s.cerrarDemas().catch(() => {}); })) { ponerActual(''); ponerNueva(''); avisar(true); } };
  return <form noValidate onSubmit={guardar}><h3>{L('Cambiar la contraseña', 'Изменить пароль')}</h3>
    <input type="hidden" autoComplete="username" value={correo} readOnly />
    <div className="par alto"><Clave texto={L('Contraseña actual', 'Текущий пароль')} valor={actual} alCambiar={ponerActual} /><Clave nueva texto={L('Contraseña nueva', 'Новый пароль')} valor={nueva} alCambiar={ponerNueva} ayuda={L(`Al menos ${CLAVE_MINIMA} caracteres.`, `Не меньше ${CLAVE_MINIMA} символов.`)} /></div>
    <p className="error" role="alert">{error}</p><div className="acciones"><button className="boton" disabled={ocupado}>{L('Cambiar contraseña', 'Изменить пароль')}</button><span role="status">{listo && L('Contraseña cambiada. Cerramos tus otras sesiones.', 'Пароль изменён. Другие сеансы завершены.')}</span></div></form>;
}

function CambiarCorreo({ correo }) {
  const { L } = useIdioma(), { error, ponerError, ocupado, enviar } = useEnvio(), [bruto, poner] = useState(''), [paso, ir] = useState(0), [a, ponerA] = useState(''), [n, ponerN] = useState(''), [listo, avisar] = useState(false), nuevo = bruto.trim().toLowerCase();
  const seguir = async e => { e.preventDefault(); avisar(false);
    if (!paso) { if (!esCorreo(nuevo) || nuevo === correo) return ponerError(L('Escribe un correo válido y distinto del actual.', 'Введите другой правильный адрес.')); if (await enviar(async () => (await servidor()).pedirCambioCorreo(nuevo))) ir(1); return; }
    if (await enviar(() => cambiarCorreo(nuevo, a, n))) { ir(0); poner(''); ponerA(''); ponerN(''); avisar(true); } };
  return <form noValidate onSubmit={seguir} className="aire"><h3>{L('Cambiar el correo', 'Изменить почту')}</h3><p>{L('Hoy ingresas con', 'Сейчас вы входите с')} <strong>{correo}</strong>.</p>
    {!paso ? <Campo texto={L('Correo nuevo', 'Новая почта')}><input type="email" autoComplete="email" value={bruto} maxLength="100" onChange={e => poner(e.target.value)} /></Campo>
      : <><p>{L('Por seguridad enviamos un código a cada correo.', 'Для безопасности мы отправили код на каждый адрес.')}</p><div className="par"><Codigo foco texto={`${L('Código enviado a', 'Код для')} ${correo}`} valor={a} alCambiar={ponerA} /><Codigo texto={`${L('Código enviado a', 'Код для')} ${nuevo}`} valor={n} alCambiar={ponerN} /></div></>}
    <p className="error" role="alert">{error}</p><div className="acciones"><button className="boton" disabled={ocupado || (paso > 0 && (a.length < 6 || n.length < 6))}>{paso ? L('Confirmar el cambio', 'Подтвердить') : L('Enviar códigos', 'Отправить коды')}</button>{paso > 0 && <button type="button" className="quitar" onClick={() => { ir(0); ponerError(''); }}>{L('Cancelar', 'Отмена')}</button>}<span role="status">{listo && L('Correo cambiado.', 'Почта изменена.')}</span></div></form>;
}

function Sesiones() {
  const { L } = useIdioma(), { error, ocupado, enviar } = useEnvio(), [listo, avisar] = useState(false);
  return <div className="aire"><h3>{L('Otras sesiones', 'Другие сеансы')}</h3><p>{L('Si ingresaste en un equipo que ya no usas, cierra esas sesiones desde aquí.', 'Если вы входили на чужом устройстве, завершите эти сеансы здесь.')}</p><p className="error" role="alert">{error}</p>
    <div className="acciones"><button className="boton claro" disabled={ocupado} onClick={async () => { avisar(false); avisar(await enviar(async () => (await servidor()).cerrarDemas())); }}>{L('Cerrar las demás sesiones', 'Завершить другие сеансы')}</button><span role="status">{listo && L('Listo, solo queda esta.', 'Готово, остался только этот.')}</span></div></div>;
}

function Borrar({ correo }) {
  const { L } = useIdioma(), { error, ponerError, ocupado, enviar } = useEnvio(), [abierto, abrir] = useState(false), [clave, ponerClave] = useState('');
  const borrar = e => { e.preventDefault(); if (!clave) return ponerError(L('Escribe tu contraseña.', 'Введите пароль.')); enviar(async () => { await (await servidor()).ingresar(correo, clave); await borrarCuenta(); }); };
  return <div className="aire"><h3>{L('Borrar mi cuenta', 'Удалить кабинет')}</h3><p>{L('Se borran tus datos, favoritos, viajeros y solicitudes. Los viajes en curso o pagados los conserva Go to Russia para atenderlos. No se puede deshacer.', 'Удалятся ваши данные, избранное, путешественники и заявки. Текущие и оплаченные поездки останутся у Go to Russia. Отменить нельзя.')}</p>
    {!abierto ? <button className="quitar" onClick={() => abrir(true)}>{L('Quiero borrar mi cuenta', 'Удалить кабинет')}</button>
      : <form noValidate onSubmit={borrar}><Clave texto={L('Confirma con tu contraseña', 'Подтвердите паролем')} valor={clave} alCambiar={ponerClave} /><p className="error" role="alert">{error}</p><div className="acciones"><button className="boton" disabled={ocupado}>{L('Borrar mi cuenta', 'Удалить кабинет')}</button><button type="button" className="boton claro" onClick={() => { abrir(false); ponerClave(''); ponerError(''); }}>{L('No, conservar', 'Нет, оставить')}</button></div></form>}</div>;
}

export const Seguridad = ({ correo }) => <><CambiarClave correo={correo} /><CambiarCorreo correo={correo} /><Sesiones /><Borrar correo={correo} /></>;
