// Cuenta del cliente. Sin CONFIG.cuentas funciona solo en este navegador; con Supabase configurado se entra con un código por correo y se guarda en línea.
import { useEffect, useState } from 'react';
import { CUENTAS, borrar, borrarRastro, guardar, sacar, sacarJson } from './base.js';
import { guardadas, reemplazar } from './reservas.js';

export const enLinea = !!(CUENTAS.url && CUENTAS.llavePublica), simulada = CUENTAS.url === 'simulada';
const VACIA = { perfil: {}, viajeros: [], favoritos: [] };
const deCorreo = (r, correo) => r.contacto?.correo === correo;
export const leerCuenta = () => ({ ...VACIA, ...sacarJson('cuenta') });
export const correoSesion = () => (enLinea ? sacar('sesion') : null);
const avisar = () => dispatchEvent(new Event('cuenta'));
const escribir = c => { guardar('cuenta', JSON.stringify(c)); avisar(); };

/** Cambia algo de la cuenta. Queda guardado aquí al momento y, con sesión, también en línea. */
export function cambiarCuenta(f) {
  const c = leerCuenta(); escribir({ ...c, ...f(c), pendiente: true });
  return correoSesion() ? subir() : Promise.resolve();
}
export const alternarFavorito = id => cambiarCuenta(c => ({ favoritos: c.favoritos.includes(id) ? c.favoritos.filter(x => x !== id) : [...c.favoritos, id] }));
const mismo = (a, b) => a.nombre.trim().toLowerCase() === b.nombre.trim().toLowerCase();
export const sumarViajeros = lista => cambiarCuenta(c => ({ viajeros: unir(c.viajeros, lista) }));
const unir = (a, b) => [...a, ...b.filter(x => x.nombre && !a.some(y => mismo(x, y)))].slice(0, 20);

// --- En línea ---
let remoto;
const abrir = () => (remoto ||= (simulada ? import('./cuenta-simulada.js') : import('./cuenta-supabase.js')).then(m => m.crear(CUENTAS)));
async function subir() {
  const c = leerCuenta(); await (await abrir()).guardar({ perfil: c.perfil, viajeros: c.viajeros, favoritos: c.favoritos });
  const ahora = leerCuenta(); if (JSON.stringify(ahora) === JSON.stringify(c)) escribir({ ...c, pendiente: false });
}
export const servidor = abrir;
/** f abre la sesión en el servidor; después une lo que había en este navegador con lo que ya tenía la cuenta. */
export async function abrirSesion(correo, f, perfil) {
  const s = await abrir(); await f(s);
  const aqui = leerCuenta(), alla = { ...VACIA, ...await s.leer() }; guardar('sesion', correo); borrar('sesion-vencida');
  escribir({ perfil: { ...aqui.perfil, ...perfil, ...alla.perfil }, viajeros: unir(alla.viajeros, aqui.viajeros), favoritos: [...new Set([...alla.favoritos, ...aqui.favoritos])].slice(0, 50), pendiente: true });
  await sincronizar().catch(() => {});   // ya hay sesión: lo pendiente se sube en la próxima visita
}
export async function cambiarCorreo(nuevo, codigoActual, codigoNuevo) {
  await (await abrir()).confirmarCambioCorreo(correoSesion(), codigoActual, nuevo, codigoNuevo); guardar('sesion', nuevo); avisar();
}
/** Trae lo guardado en línea y sube lo que falte. Lanza error si no hay conexión. */
export async function sincronizar() {
  const correo = correoSesion(); if (!correo) return;
  const r = await abrir();
  if (!await r.sigue(correo)) { guardar('sesion-vencida', '1'); return olvidar(correo); }
  if (leerCuenta().pendiente) await subir(); else { const x = await r.leer(); if (x && !leerCuenta().pendiente) escribir({ ...VACIA, ...x, pendiente: false }); }
  let alla = await r.viajes(); const faltan = guardadas().filter(v => deCorreo(v, correo) && !alla.some(x => x.codigo === v.codigo));
  if (faltan.length) { await r.guardarViajes(faltan.map(({ estadoCuenta, ...datos }) => ({ codigo: datos.codigo, datos }))); alla = await r.viajes(); }
  const locales = guardadas(), nuevos = alla.map(x => ({ ...x.datos, ...locales.find(l => l.codigo === x.codigo), estadoCuenta: x.estado }));
  reemplazar([...locales.filter(l => !alla.some(x => x.codigo === l.codigo)), ...nuevos]); avisar();
}
/** Quita de este navegador los datos de la persona, para equipos compartidos. */
const sinBorradores = () => { try { ['reserva', 'vuelo'].forEach(k => sessionStorage.removeItem('borrador-' + k)); } catch {} };
function olvidar(correo) { sinBorradores(); borrar('sesion'); borrar('cuenta'); borrarRastro(); reemplazar(guardadas().filter(v => !deCorreo(v, correo) && !v.estadoCuenta)); avisar(); }
export async function salir() { const c = correoSesion(); try { await (await abrir()).salir(); } finally { olvidar(c); } }
export async function borrarCuenta() {
  if (enLinea) { const c = correoSesion(); await (await abrir()).borrar(); olvidar(c); }
  else { sinBorradores(); borrar('cuenta'); borrarRastro(); reemplazar([]); avisar(); }
}

/** null mientras se genera la página; después { perfil, viajeros, favoritos, correo, viajes }. */
export function useCuenta() {
  const [c, poner] = useState(null);
  useEffect(() => {
    const f = () => poner({ ...leerCuenta(), correo: correoSesion(), vencida: !!sacar('sesion-vencida'), viajes: guardadas() }); f();
    addEventListener('cuenta', f); addEventListener('storage', f); return () => { removeEventListener('cuenta', f); removeEventListener('storage', f); };
  }, []);
  return c;
}
