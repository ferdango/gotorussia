import { CONFIG, EXTRAS, TIPOS, cotizar, diasDe, paquete, sumarDias } from './catalogo.js';
import { hayPagos, sacarJson } from './base.js';
import { EQUIPAJES, OTRA, destino, salida } from './vuelos.js';

// La solicitud se guarda en este navegador; el cliente la envía por WhatsApp o correo.
export const canal = CONFIG.whatsapp ? 'whatsapp' : CONFIG.correo ? 'correo' : '';
export const guardadas = () => sacarJson('pruebas') || [];
const escribir = l => localStorage.setItem('pruebas', JSON.stringify(l.slice(-100)));

/** Le pone código y estado a la solicitud y la guarda. */
function archivar(d) {
  const codigo = (canal || hayPagos ? 'GTR-' : 'DEMO-') + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('');
  const r = { ...d, codigo, estado: canal ? 'porenviar' : 'prueba', contacto: { ...d.contacto, correo: d.contacto.correo.trim().toLowerCase() } };
  escribir([...guardadas(), r]);
  return r;
}
export const reemplazar = l => { try { escribir(l); } catch {} };
export function crearReserva(d) {
  const p = paquete(d.paquete), c = cotizar(p, { fecha: d.fecha, viajeros: d.viajeros.length, extras: d.extras });
  return archivar({ ...d, tipo: p.tipo, hasta: sumarDias(d.fecha, diasDe(p) - 1), ...c });
}
/** Solo vuelo: es un pedido de precio, sin total. */
export const crearVuelo = d => archivar({ ...d, tipo: d.vuelo.tipo, fecha: d.vuelo.ida });
export const rutaVuelo = (v, i) => `${salida(v.de)[i]} ${v.tipo === 'idavuelta' ? '⇄' : '→'} ${v.a === OTRA ? v.ciudad : destino(v.a)[i]}`;
const SITUACION = { residente: 'ciudadano o residente', visa: 'tiene visa', boleto: 'tiene boleto de salida', nose: 'necesita orientación' };

function textoVuelo(r) {
  const v = r.vuelo;
  return [`Cotización de vuelo ${r.codigo}`, `Ruta: ${rutaVuelo(v, 'es')} (${v.tipo === 'ida' ? 'solo ida' : 'ida y vuelta'})`, `Ida: ${v.ida}`, v.regreso && `Regreso: ${v.regreso}`, `Fechas flexibles (3 días): ${v.flexible ? 'sí' : 'no'}`,
    `Pasajeros: ${[`adultos ${v.adultos}`, v.ninos && `niños ${v.ninos}`, v.bebes && `bebés ${v.bebes}`].filter(Boolean).join(', ')}`, `Nacionalidad: ${v.nacionalidad}`, `Equipaje: ${EQUIPAJES[v.equipaje].es}`];
}
/** Se abrió WhatsApp o el correo. No prueba que el mensaje se haya mandado. */
export const marcarEnvio = codigo => { try { escribir(guardadas().map(r => (r.codigo === codigo ? { ...r, envio: new Date().toISOString() } : r))); } catch {} };
export const buscarReserva = (codigo, correo) => guardadas().find(r => r.codigo === codigo.trim().toUpperCase() && r.contacto.correo === correo.trim().toLowerCase());
export const marcarPagada = (codigo, pago) => { try { escribir(guardadas().map(r => (r.codigo === codigo ? { ...r, cobro: pago } : r))); } catch {} };

export function enlaceEnvio(r) {
  const p = paquete(r.paquete);
  const t = [...(r.vuelo ? textoVuelo(r) : [`Solicitud de viaje ${r.codigo}`, `Paquete: ${p.nombre.es} (${TIPOS[r.tipo].es})`, `Fechas: ${r.fecha} a ${r.hasta}`,
    `Viajeros: ${r.viajeros.map(v => `${v.nombre} (${v.nacionalidad})`).join(', ')}`,
    r.extras.length && `Extras: ${r.extras.map(e => EXTRAS[e].es).join(', ')}`]),
    r.situacion && `Situación migratoria: ${SITUACION[r.situacion]}`,
    ...(r.vuelo ? [] : [`Total en la web: US$ ${r.total}`,
    r.cobro ? `Pagado en la web: US$ ${r.cobro.monto} (operación ${r.cobro.id})` : `Pago: ${r.pago === 'anticipo' ? 'anticipo de US$ ' + r.anticipo : 'total'}`]),
    `Contacto: ${r.contacto.nombre}, ${r.contacto.correo}, ${r.contacto.telefono}`,
    r.comentario && `Comentario: ${r.comentario}`, r.idioma === 'ru' && 'Idioma: ruso'].filter(Boolean).join('\n');
  return CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}` : `mailto:${CONFIG.correo}?subject=${encodeURIComponent((r.vuelo ? 'Cotización de vuelo ' : 'Solicitud de viaje ') + r.codigo)}&body=${encodeURIComponent(t)}`;
}
