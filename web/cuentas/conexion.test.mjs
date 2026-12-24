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

const pide = (p, m = 'POST') => { const x = ultimo(); assert.equal(`${x.m} ${x.p}`, `${m} /auth/v1/${p}`); return x; };
const A = 'ana@ejemplo.com';
respuestas['/auth/v1/token'] = respuestas['/auth/v1/verify']; respuestas['/auth/v1/user'] = usuario;

test('registro, confirmación e ingreso', async () => {
  assert.equal(await r.sigue(A), false);
  await r.registrar(A, 'frase de prueba'); assert.equal(pide('signup').b.password, 'frase de prueba');
  await r.reenviar(A); assert.equal(pide('resend').b.type, 'signup');
  await r.confirmar(A, '123456'); assert.equal(pide('verify').b.type, 'email'); assert.equal(await r.sigue(A), true); assert.equal(await r.sigue('otra@ejemplo.com'), false);
  await r.salir(); assert.match(pide('logout').q, /scope=local/); assert.equal(await r.sigue(A), false);
  await r.pedirCodigo(A); assert.equal(pide('otp').b.create_user, false);
  await r.ingresar(A, 'frase de prueba'); assert.match(pide('token').q, /grant_type=password/); assert.equal(await r.sigue(A), true);
});
test('contraseña olvidada, cambios y sesiones', async () => {
  await r.pedirRecuperacion(A); assert.equal(pide('recover').b.email, A);
  await r.confirmarRecuperacion(A, '123456'); assert.equal(pide('verify').b.type, 'recovery');
  await r.ponerClave('otra frase larga'); assert.equal(pide('user', 'PUT').b.password, 'otra frase larga');
  await r.cambiarClave('otra frase larga', 'tercera frase'); assert.equal(pide('user', 'PUT').b.current_password, 'otra frase larga');
  await r.cerrarDemas(); assert.match(pide('logout').q, /scope=others/); assert.equal(await r.sigue(A), true);
  await r.pedirCambioCorreo('nueva@ejemplo.com'); assert.equal(pide('user', 'PUT').b.email, 'nueva@ejemplo.com');
  await r.confirmarCambioCorreo(A, '111111', 'nueva@ejemplo.com', '222222'); assert.deepEqual(pedidos.slice(-2).map(x => [x.b.email, x.b.token, x.b.type]), [[A, '111111', 'email_change'], ['nueva@ejemplo.com', '222222', 'email_change']]);
});
test('guarda los datos con su sesión', async () => {
  assert.equal(await r.leer(), null);
  await r.guardar({ perfil: {}, viajeros: [], favoritos: [] });
  assert.match(ultimo().q, /on_conflict=usuario/); assert.match(ultimo().pref, /merge-duplicates/); assert.equal(ultimo().aut, 'Bearer ' + jwt); assert.deepEqual(Object.keys(ultimo().b), ['perfil', 'viajeros', 'favoritos']);
  await r.guardarViajes([{ codigo: 'GTR-AAAAAA', datos: {} }]);
  assert.match(ultimo().pref, /ignore-duplicates/); assert.deepEqual(Object.keys(ultimo().b[0]), ['codigo', 'datos']);
  assert.deepEqual(await r.viajes(), []);
});
