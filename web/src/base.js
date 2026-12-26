import { CONFIG } from './catalogo.js';

export const base = import.meta.env.BASE_URL;
const e = import.meta.env;
/** Los ajustes viven en catalogo.js; las variables VITE_ solo sirven para probar en la computadora. */
export const PAGOS = {
  url: (e.VITE_PAGOS_URL || CONFIG.pagos.url).replace(/\/$/, ''),
  llavePublica: e.VITE_CULQI_PUBLICA || CONFIG.pagos.llavePublica,
  alReservar: e.VITE_PAGO_AL_RESERVAR === '1' || CONFIG.pagos.alReservar,
};
export const CUENTAS = { url: e.VITE_CUENTAS_URL || CONFIG.cuentas.url, llavePublica: e.VITE_CUENTAS_LLAVE || CONFIG.cuentas.llavePublica };
export const hayPagos = !!(PAGOS.url && PAGOS.llavePublica);
// Sin WhatsApp ni correo no llegarían los datos de los viajeros, así que tampoco se cobra al reservar.
export const pagoAlReservar = hayPagos && PAGOS.alReservar && !!(CONFIG.whatsapp || CONFIG.correo || PAGOS.llavePublica === 'simulada');

export const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
export const sacar = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const sacarJson = k => { try { return JSON.parse(sacar(k)); } catch { return null; } };
export const borrar = k => { try { localStorage.removeItem(k); } catch {} };
/** Lo que queda de navegar: se borra al salir de la cuenta. */
export const borrarRastro = () => ['ultimo', 'vistos', 'busqueda'].forEach(borrar);
export const parametro = k => new URLSearchParams(location.search).get(k);
