// Servicio de cobro. Calcula o verifica el monto aquí: nunca confía en el que manda el navegador.
import { CONFIG, cotizar, extrasDe, paquete, problemaFecha } from '../src/catalogo.js';

const texto = new TextEncoder();
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deB64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const llave = s => crypto.subtle.importKey('raw', texto.encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
const firmar = async (s, t) => new Uint8Array(await crypto.subtle.sign('HMAC', await llave(s), texto.encode(t)));
/** Compara sin revelar por el tiempo cuánto coincide. */
async function iguales(a, b) { const s = crypto.randomUUID(); return crypto.subtle.verify('HMAC', await llave(s), await firmar(s, a), texto.encode(b)); }

class Falla extends Error { constructor(codigo, estado = 400, detalle) { super(codigo); this.estado = estado; this.detalle = detalle; } }
const str = (o, k, min, max, re) => { const v = typeof o?.[k] === 'string' ? o[k].trim() : ''; if (v.length < min || v.length > max || (re && !re.test(v))) throw new Falla('datos', 400, k); return v; };
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/, CODIGO = /^[A-Z0-9-]{4,20}$/;

function cobroDeReserva(r) {
  const p = paquete(r?.paquete); if (!p) throw new Falla('datos', 400, 'paquete');
  if (problemaFecha(p, r.fecha)) throw new Falla('precio', 409);
  if (!Number.isInteger(r.viajeros) || r.viajeros < 1 || r.viajeros > CONFIG.maxViajeros) throw new Falla('datos', 400, 'viajeros');
  if (!Array.isArray(r.extras) || r.extras.some(e => !extrasDe(p).includes(e))) throw new Falla('datos', 400, 'extras');
  if (!['anticipo', 'total'].includes(r.pago)) throw new Falla('datos', 400, 'pago');
  const codigo = str(r, 'codigo', 4, 20, CODIGO), c = cotizar(p, r);
  return { clave: 'reserva:' + codigo, codigo, monto: c[r.pago], correo: str(r, 'correo', 5, 50, CORREO).toLowerCase(), nombre: str(r, 'nombre', 3, 100), telefono: str(r, 'telefono', 6, 30),
    descripcion: `${codigo} ${r.pago} ${p.nombre.es}`, extra: { paquete: p.id, fecha: r.fecha, viajeros: String(r.viajeros), extras: r.extras.join(',') || 'ninguno', pago: r.pago, total: String(c.total) } };
}
async function cobroDeLink(link, secreto) {
  const [d, f] = String(link).split('.'); let ok = false, x;
  try { ok = await crypto.subtle.verify('HMAC', await llave(secreto), deB64(f), texto.encode(d)); x = JSON.parse(new TextDecoder().decode(deB64(d))); } catch {}
  if (!ok || !x) throw new Falla('link', 403);
  if (x.vence * 1000 < Date.now()) throw new Falla('vencido', 410);
  return { clave: 'link:' + x.id, codigo: x.codigo, monto: x.monto, correo: x.correo, nombre: x.nombre, descripcion: `${x.codigo} ${x.concepto}`, extra: { concepto: x.concepto } };
}

/**
 * culqi: { buscar(correo) -> [{ id, clave, centavos }], cobrar(datos) -> { estado: 'pagado'|'autenticar'|'rechazado', id } }
 * env: ORIGEN, WEB, LINK_SECRETO, CLAVE_EQUIPO, PAGO_AL_RESERVAR
 */
export function crearServicio({ culqi, env }) {
  const enCurso = new Set(), origenes = (env.ORIGEN || '').split(',').map(s => s.trim()).filter(Boolean);

  async function cobro(b) {
    if (!b.link && !(CONFIG.pagos.alReservar || env.PAGO_AL_RESERVAR === '1')) throw new Falla('noactivo', 403);
    const c = b.link ? await cobroDeLink(b.link, env.LINK_SECRETO) : cobroDeReserva(b.reserva);
    const token = str(b, 'token', 5, 60, /^[\w-]+$/);
    if (enCurso.has(c.clave)) throw new Falla('red', 409);
    enCurso.add(c.clave);
    try {
      // Si ya se pagó (doble clic, recarga o respuesta perdida), devuelve ese pago en vez de cobrar otra vez.
      const previo = (await culqi.buscar(c.correo)).find(x => x.clave === c.clave);
      if (previo) return { estado: 'pagado', id: previo.id, monto: previo.centavos / 100, repetido: true };
      const r = await culqi.cobrar({ ...c, token, centavos: Math.round(c.monto * 100), dispositivo: typeof b.dispositivo === 'string' ? b.dispositivo.slice(0, 80) : undefined, autenticacion: b.autenticacion });
      if (r.estado === 'rechazado') throw new Falla('rechazado', 402);
      return r.estado === 'pagado' ? { estado: 'pagado', id: r.id, monto: c.monto } : { estado: 'autenticar' };
    } finally { enCurso.delete(c.clave); }
  }
  async function link(b, req) {
    if ((env.CLAVE_EQUIPO || '').length < 20 || !(await iguales(env.CLAVE_EQUIPO, (req.headers.get('authorization') || '').replace(/^Bearer /, '')))) throw new Falla('clave', 401);
    const monto = b.monto, dias = b.dias;
    if (typeof monto !== 'number' || !(monto >= 3 && monto <= 99999) || Math.abs(monto * 100 - Math.round(monto * 100)) > 1e-6) throw new Falla('datos', 400, 'monto');
    if (!Number.isInteger(dias) || dias < 1 || dias > 30) throw new Falla('datos', 400, 'días de vigencia');
    const d = b64(texto.encode(JSON.stringify({ id: crypto.randomUUID().slice(0, 13), codigo: str({ codigo: String(b.codigo || '').toUpperCase() }, 'codigo', 4, 20, CODIGO), concepto: str(b, 'concepto', 5, 70), monto,
      nombre: str(b, 'nombre', 3, 100), correo: str(b, 'correo', 5, 50, CORREO).toLowerCase(), vence: Math.floor(Date.now() / 1000) + dias * 86400 })));
    return { link: `${env.WEB.replace(/\/$/, '')}/pagar/#c=${d}.${b64(await firmar(env.LINK_SECRETO, d))}` };
  }

  return async req => {
    const o = req.headers.get('origin'), permitido = origenes.includes(o);
    const h = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'origin', ...(permitido && { 'access-control-allow-origin': o, 'access-control-allow-headers': 'content-type,authorization', 'access-control-allow-methods': 'POST' }) };
    const responder = (estado, cuerpo) => new Response(cuerpo && JSON.stringify(cuerpo), { status: estado, headers: h });
    if (req.method === 'OPTIONS') return responder(204);
    try {
      if (!permitido) throw new Falla('origen', 403);
      if ((env.LINK_SECRETO || '').length < 32) throw new Falla('noactivo', 503);
      const ruta = { '/cobro': cobro, '/link': link }[new URL(req.url).pathname];
      if (!ruta || req.method !== 'POST') throw new Falla('ruta', 404);
      const t = await req.text(); if (t.length > 8000) throw new Falla('datos', 413);
      let b; try { b = JSON.parse(t); } catch { throw new Falla('datos'); }
      if (!b || typeof b !== 'object') throw new Falla('datos');
      return responder(200, await ruta(b, req));
    } catch (e) {
      if (e instanceof Falla) return responder(e.estado, { error: e.message, detalle: e.detalle });
      console.error('cobro:', e.message);
      return responder(502, { error: 'red' });
    }
  };
}
