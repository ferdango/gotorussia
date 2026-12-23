// Servidor de Go to Russia: páginas, API de reservas y reclamos. Sin dependencias.
import http from 'node:http';
import fs from 'node:fs/promises';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { pagina, PAGINAS } from './paginas.mjs';
import { CONFIG, extrasDe, paquete, problemaFecha, cotizar, sumarDias, diasDe } from './public/js/catalogo.js';

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.join(RAIZ, 'public');
const DATOS = process.env.DATA_DIR || path.join(RAIZ, 'data');
mkdirSync(DATOS, { recursive: true, mode: 0o700 });

// La clave del panel se genera la primera vez y queda en .env (fuera de git)
const envPath = path.join(RAIZ, '.env');
if (!process.env.ADMIN_KEY && !existsSync(envPath))
  writeFileSync(envPath, `ADMIN_KEY=${crypto.randomBytes(18).toString('base64url')}\n`, { mode: 0o600 });
const CLAVE = process.env.ADMIN_KEY || readFileSync(envPath, 'utf8').match(/^ADMIN_KEY=(.+)$/m)?.[1]?.trim() || '';

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.txt': 'text/plain; charset=utf-8' };
const CABECERAS = {
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
};

// ---------- almacén: un JSON por colección, escrituras en cola y atómicas ----------
const colas = {};
const leer = async n => { try { return JSON.parse(await fs.readFile(path.join(DATOS, n + '.json'), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return []; throw e; } };
function cambiar(n, fn) {
  const tarea = (colas[n] || Promise.resolve()).then(async () => {
    const lista = await leer(n), res = await fn(lista), f = path.join(DATOS, n + '.json');
    await fs.writeFile(f + '.tmp', JSON.stringify(lista, null, 2), { mode: 0o600 });
    await fs.rename(f + '.tmp', f);
    return res;
  });
  colas[n] = tarea.catch(() => {});
  return tarea;
}

// ---------- utilidades ----------
class Falla extends Error { constructor(estado, codigo) { super(codigo); this.estado = estado; } }
const exigir = (ok, codigo, estado = 400) => { if (!ok) throw new Falla(estado, codigo); };
const texto = (v, max, campo, min = 1) => { const s = typeof v === 'string' ? v.trim() : ''; exigir(s.length >= min && s.length <= max, campo); return s; };
const correo = v => { const s = texto(v, 120, 'correo').toLowerCase(); exigir(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s), 'correo'); return s; };
const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const codigo = pre => pre + '-' + Array.from({ length: 7 }, () => ALFABETO[crypto.randomInt(ALFABETO.length)]).join('');
const igual = (a, b) => { const h = x => crypto.createHash('sha256').update(String(x)).digest(); return crypto.timingSafeEqual(h(a), h(b)); };

const golpes = new Map();
function limitar(req, clase, max) {
  const k = clase + req.socket.remoteAddress, ahora = Date.now();
  const l = (golpes.get(k) || []).filter(t => ahora - t < 600000);
  exigir(l.length < max, 'limite', 429);
  l.push(ahora); golpes.set(k, l);
}
setInterval(() => { for (const [k, l] of golpes) if (Date.now() - l.at(-1) > 600000) golpes.delete(k); }, 600000).unref();

async function cuerpo(req) {
  exigir((req.headers['content-type'] || '').startsWith('application/json'), 'tipo', 415);
  let n = 0; const partes = [];
  for await (const c of req) { n += c.length; exigir(n <= 20000, 'grande', 413); partes.push(c); }
  try { const o = JSON.parse(Buffer.concat(partes).toString('utf8')); if (o && typeof o === 'object') return o; } catch {}
  throw new Falla(400, 'json');
}

export function armarReserva(b) {
  const p = paquete(b.paquete); exigir(p, 'paquete');
  exigir(!problemaFecha(p, b.fecha), 'fecha');
  exigir(Array.isArray(b.viajeros) && b.viajeros.length >= 1 && b.viajeros.length <= CONFIG.maxViajeros, 'viajeros');
  const viajeros = b.viajeros.map(v => ({ nombre: texto(v?.nombre, 100, 'viajeros', 3), nacionalidad: texto(v?.nacionalidad, 60, 'viajeros', 2) }));
  const extras = [...new Set(Array.isArray(b.extras) ? b.extras : [])]; exigir(extras.every(e => extrasDe(p).includes(e)), 'extras');
  let situacion = null;
  if (p.tipo !== 'idavuelta') { exigir(['residente', 'visa', 'boleto', 'nose'].includes(b.situacion), 'situacion'); situacion = b.situacion; }
  exigir(['anticipo', 'total'].includes(b.pago), 'pago');
  exigir(b.acepta === true, 'acepta');
  const c = cotizar(p, { fecha: b.fecha, viajeros: viajeros.length, extras });
  return { paquete: p.id, tipo: p.tipo, fecha: b.fecha, hasta: sumarDias(b.fecha, diasDe(p) - 1), viajeros, extras, situacion,
    contacto: { nombre: texto(b.contacto?.nombre, 100, 'nombre', 3), correo: correo(b.contacto?.correo), telefono: texto(b.contacto?.telefono, 30, 'telefono', 6) },
    comentario: typeof b.comentario === 'string' ? b.comentario.trim().slice(0, 1000) : '',
    pago: b.pago, idioma: b.idioma === 'ru' ? 'ru' : 'es', total: c.total, anticipo: c.anticipo, lineas: c.lineas };
}

async function api(req, url) {
  const ruta = req.method + ' ' + url.pathname;
  if (ruta === 'POST /api/reservas') {
    limitar(req, 'reserva', 10);
    const datos = armarReserva(await cuerpo(req));
    return cambiar('reservas', l => { let c; do c = codigo('GTR'); while (l.some(r => r.codigo === c)); l.push({ codigo: c, estado: 'solicitada', creada: new Date().toISOString(), ...datos }); return { codigo: c }; });
  }
  if (ruta === 'POST /api/mi-viaje') {
    limitar(req, 'consulta', 30);
    const b = await cuerpo(req), c = texto(b.codigo, 20, 'codigo').toUpperCase(), m = correo(b.correo);
    const r = (await leer('reservas')).find(r => r.codigo === c && r.contacto.correo === m);
    exigir(r, 'noexiste', 404);
    return r;
  }
  if (ruta === 'POST /api/reclamos') {
    limitar(req, 'reclamo', 5);
    const b = await cuerpo(req);
    exigir(['reclamo', 'queja'].includes(b.clase), 'clase');
    const r = { clase: b.clase, nombre: texto(b.nombre, 100, 'nombre', 3), correo: correo(b.correo), telefono: texto(b.telefono, 30, 'telefono', 6), domicilio: texto(b.domicilio, 200, 'domicilio', 5),
      reserva: typeof b.reserva === 'string' ? b.reserva.trim().slice(0, 20) : '', detalle: texto(b.detalle, 3000, 'detalle', 10), pedido: texto(b.pedido, 1000, 'pedido', 5) };
    return cambiar('reclamos', l => { const c = codigo('REC'); l.push({ codigo: c, estado: 'recibido', creada: new Date().toISOString(), ...r }); return { codigo: c }; });
  }
  if (url.pathname.startsWith('/api/panel')) {
    limitar(req, 'panel', 200);
    if (!CLAVE || !igual(req.headers['x-clave'] || '', CLAVE)) { limitar(req, 'panelmal', 10); throw new Falla(401, 'clave'); }
    if (ruta === 'GET /api/panel') return { reservas: await leer('reservas'), reclamos: await leer('reclamos') };
    if (ruta === 'POST /api/panel/estado') {
      const b = await cuerpo(req); exigir(['solicitada', 'confirmada', 'pagada', 'cancelada'].includes(b.estado), 'estado');
      return cambiar('reservas', l => { const r = l.find(r => r.codigo === b.codigo); exigir(r, 'noexiste', 404); r.estado = b.estado; return { ok: true }; });
    }
  }
  throw new Falla(404, 'ruta');
}

export const servidor = http.createServer(async (req, res) => {
  const enviar = (estado, tipo, datos, mas = {}) => { res.writeHead(estado, { ...CABECERAS, 'Content-Type': tipo, ...mas }); res.end(req.method === 'HEAD' ? undefined : datos); };
  try {
    const url = new URL(req.url, 'http://x');
    if (url.pathname.startsWith('/api/')) return enviar(200, MIME['.js'].replace('text/javascript', 'application/json'), JSON.stringify(await api(req, url)), { 'Cache-Control': 'no-store' });
    exigir(req.method === 'GET' || req.method === 'HEAD', 'metodo', 405);
    const html = (h, e = 200) => enviar(e, MIME['.html'], h, { 'Cache-Control': 'no-cache' });
    const limpia = url.pathname.replace(/^\/|\/$/g, '');
    if (!limpia) return html(await pagina('inicio'));
    if (limpia !== 'inicio' && PAGINAS.includes(limpia)) return html(await pagina(limpia));
    const m = limpia.match(/^paquete\/([\w-]+)$/);
    if (m && paquete(m[1])) return html(await pagina('paquete', { id: m[1] }));
    const f = path.join(RAIZ, path.normalize(url.pathname));
    if (f.startsWith(PUB + path.sep) && MIME[path.extname(f)]) {
      const datos = await fs.readFile(f).catch(() => null);
      if (datos) return enviar(200, MIME[path.extname(f)], datos, { 'Cache-Control': 'no-cache' });
    }
    return html(await pagina('404'), 404);
  } catch (e) {
    if (!(e instanceof Falla)) console.error(e);
    enviar(e.estado || 500, 'application/json', JSON.stringify({ error: e instanceof Falla ? e.message : 'interno' }), { 'Cache-Control': 'no-store' });
  }
});

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const puerto = process.env.PORT || 4321, host = process.env.HOST || '127.0.0.1';
  servidor.listen(puerto, host, () => console.log(`Go to Russia en http://localhost:${puerto}`));
}
