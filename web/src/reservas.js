import { CONFIG, EXTRAS, TIPOS, cotizar, diasDe, paquete, sumarDias } from './catalogo.js';
import { hayPagos, sacarJson } from './base.js';

// La solicitud se guarda en este navegador; el cliente la envía por WhatsApp o correo.
export const canal = CONFIG.whatsapp ? 'whatsapp' : CONFIG.correo ? 'correo' : '';
export const guardadas = () => sacarJson('pruebas') || [];
const escribir = l => localStorage.setItem('pruebas', JSON.stringify(l.slice(-20)));

export function crearReserva(d) {
  const p = paquete(d.paquete), c = cotizar(p, { fecha: d.fecha, viajeros: d.viajeros.length, extras: d.extras });
  const codigo = (canal || hayPagos ? 'GTR-' : 'DEMO-') + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('');
  const r = { ...d, codigo, estado: canal ? 'porenviar' : 'prueba', tipo: p.tipo, hasta: sumarDias(d.fecha, diasDe(p) - 1), ...c, contacto: { ...d.contacto, correo: d.contacto.correo.trim().toLowerCase() } };
  escribir([...guardadas(), r]);
  return r;
}
export const buscarReserva = (codigo, correo) => guardadas().find(r => r.codigo === codigo.trim().toUpperCase() && r.contacto.correo === correo.trim().toLowerCase());
export const marcarPagada = (codigo, pago) => { try { escribir(guardadas().map(r => (r.codigo === codigo ? { ...r, cobro: pago } : r))); } catch {} };

export function enlaceEnvio(r) {
  const p = paquete(r.paquete), sit = { residente: 'ciudadano o residente', visa: 'tiene visa', boleto: 'tiene boleto de salida', nose: 'necesita orientación' };
  const t = [`Solicitud de viaje ${r.codigo}`, `Paquete: ${p.nombre.es} (${TIPOS[r.tipo].es})`, `Fechas: ${r.fecha} a ${r.hasta}`,
    `Viajeros: ${r.viajeros.map(v => `${v.nombre} (${v.nacionalidad})`).join(', ')}`,
    r.extras.length && `Extras: ${r.extras.map(e => EXTRAS[e].es).join(', ')}`,
    r.situacion && `Situación migratoria: ${sit[r.situacion]}`,
    `Total en la web: US$ ${r.total}`,
    r.cobro ? `Pagado en la web: US$ ${r.cobro.monto} (operación ${r.cobro.id})` : `Pago: ${r.pago === 'anticipo' ? 'anticipo de US$ ' + r.anticipo : 'total'}`,
    `Contacto: ${r.contacto.nombre}, ${r.contacto.correo}, ${r.contacto.telefono}`,
    r.comentario && `Comentario: ${r.comentario}`, r.idioma === 'ru' && 'Idioma: ruso'].filter(Boolean).join('\n');
  return CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}` : `mailto:${CONFIG.correo}?subject=${encodeURIComponent('Solicitud de viaje ' + r.codigo)}&body=${encodeURIComponent(t)}`;
}
