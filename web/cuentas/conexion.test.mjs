// Comprueba qué pide la web a Supabase, sin conectarse a nadie.
import test from 'node:test';
import assert from 'node:assert/strict';
import { crear } from '../src/cuenta-supabase.js';

const usuario = { id: '00000000-0000-4000-8000-00000000000a', email: 'ana@ejemplo.com', aud: 'authenticated' }, pedidos = [];
const jwt = [{ alg: 'HS256', typ: 'JWT' }, { sub: usuario.id, exp: 4e9 }].map(x => Buffer.from(JSON.stringify(x)).toString('base64url')).join('.') + '.eA';
const respuestas = { '/auth/v1/verify': { access_token: jwt, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, user: usuario }, '/rest/v1/viajes': [], '/rest/v1/cuentas': [] };
const fetch = async (url, o = {}) => { const u = new URL(url), h = new Headers(o.headers); pedidos.push({ m: o.method || 'GET', p: u.pathname, q: u.search, pref: h.get('prefer') || '', aut: h.get('authorization'), b: o.body && JSON.parse(o.body) });
  return new Response(u.pathname.includes('/rpc/') || u.pathname.endsWith('logout') ? null : JSON.stringify((o.method === 'POST' && u.pathname.startsWith('/rest')) ? [] : respuestas[u.pathname] ?? {}), { status: u.pathname.includes('/rpc/') || u.pathname.endsWith('logout') ? 204 : 200, headers: { 'content-type': 'application/json' } }); };
const memoria = new Map(), storage = { getItem: k => memoria.get(k) ?? null, setItem: (k, v) => { memoria.set(k, v); }, removeItem: k => { memoria.delete(k); } };
const r = crear({ url: 'https://prueba.supabase.co', llavePublica: 'sb_publishable_x' }, { global: { fetch }, auth: { storageKey: 'gtr-auth', storage, autoRefreshToken: false, persistSession: true } });
const ultimo = () => pedidos.at(-1);

test('entra con el código, guarda con su sesión y sale', async () => {
  assert.equal(await r.sigue('ana@ejemplo.com'), false);
  await r.pedirCodigo('ana@ejemplo.com'); assert.equal(ultimo().p, '/auth/v1/otp'); assert.equal(ultimo().b.email, 'ana@ejemplo.com');
  await r.entrar('ana@ejemplo.com', '123456'); assert.equal(ultimo().b.type, 'email'); assert.equal(ultimo().b.token, '123456');
  assert.equal(await r.sigue('ana@ejemplo.com'), true); assert.equal(await r.sigue('otra@ejemplo.com'), false);
  assert.equal(await r.leer(), null);
  await r.guardar({ perfil: {}, viajeros: [], favoritos: [] });
  assert.match(ultimo().q, /on_conflict=usuario/); assert.match(ultimo().pref, /merge-duplicates/); assert.equal(ultimo().aut, 'Bearer ' + jwt); assert.deepEqual(Object.keys(ultimo().b), ['perfil', 'viajeros', 'favoritos']);
  await r.guardarViajes([{ codigo: 'GTR-AAAAAA', datos: {} }]);
  assert.match(ultimo().pref, /ignore-duplicates/); assert.deepEqual(Object.keys(ultimo().b[0]), ['codigo', 'datos']);
  assert.deepEqual(await r.viajes(), []);
  await r.salir(); assert.equal(await r.sigue('ana@ejemplo.com'), false);
});
