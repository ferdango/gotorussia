import test from 'node:test';
import assert from 'node:assert/strict';
import { crearCulqi } from './culqi.mjs';
import { crearServicio } from './servicio.mjs';
import { crearSimulado } from './simulado.mjs';
import { cotizar, fechaMinima, paquete, sumarDias } from '../src/catalogo.js';

const ORIGEN = 'https://web.test', CLAVE = 'clave-de-prueba-larga-123', fecha = sumarDias(fechaMinima(), 20);
const armar = (extra = {}, culqi = crearSimulado()) => {
  const s = crearServicio({ culqi, env: { ORIGEN, WEB: ORIGEN + '/x', LINK_SECRETO: 's'.repeat(40), CLAVE_EQUIPO: CLAVE, PAGO_AL_RESERVAR: '1', ...extra } });
  return { culqi, async pedir(ruta, b, h = {}) { const r = await s(new Request('https://api.test' + ruta, { method: 'POST', headers: { origin: ORIGEN, ...h }, body: JSON.stringify(b) })); return { estado: r.status, ...(await r.json()) }; } };
};
const reserva = { codigo: 'GTR-ABC234', paquete: 'dos-capitales', fecha, viajeros: 1, extras: ['sim'], pago: 'anticipo', nombre: 'Ana Prueba', correo: 'ana@ejemplo.com', telefono: '+51 555 0100' };
const datos = { codigo: 'GTR-ABC234', concepto: 'Saldo del viaje', monto: 1234.56, nombre: 'Ana Prueba', correo: 'ana@ejemplo.com', dias: 3 }, auth = { authorization: 'Bearer ' + CLAVE };
const c = l => l.split('#c=')[1];

test('cobra el precio del catálogo aunque el navegador mande otro', async () => {
  const s = armar(), r = await s.pedir('/cobro', { reserva: { ...reserva, monto: 1, total: 1 }, token: 'sim_aprobar', monto: 1 });
  assert.equal(r.estado, 'pagado'); assert.equal(r.monto, cotizar(paquete('dos-capitales'), reserva).anticipo); assert.equal(s.culqi.pagos[0].centavos, r.monto * 100);
});
test('no cobra dos veces la misma reserva', async () => {
  const s = armar(), b = { reserva, token: 'sim_aprobar' }; const a = await s.pedir('/cobro', b), d = await s.pedir('/cobro', b);
  assert.equal(d.id, a.id); assert.equal(d.repetido, true); assert.equal(s.culqi.pagos.length, 1);
  const s2 = armar(), l = await Promise.all([s2.pedir('/cobro', b), s2.pedir('/cobro', b)]); assert.equal(s2.culqi.pagos.length, 1); assert.ok(l.some(x => x.error));
});
test('si no puede consultar pagos previos, no cobra', async () => {
  let cobros = 0; const s = armar({}, { buscar: async () => { throw Error('caído'); }, cobrar: async () => { cobros++; } });
  assert.equal((await s.pedir('/cobro', { reserva, token: 'sim_aprobar' })).error, 'red'); assert.equal(cobros, 0);
});
test('rechazo y verificación del banco', async () => {
  const s = armar(); assert.equal((await s.pedir('/cobro', { reserva, token: 'sim_rechazar' })).error, 'rechazado');
  assert.equal((await s.pedir('/cobro', { reserva, token: 'sim_banco' })).estado, 'autenticar');
  assert.equal((await s.pedir('/cobro', { reserva, token: 'sim_banco', autenticacion: { eci: '05' } })).estado, 'pagado');
});
test('rechaza datos malos, fecha pasada, origen ajeno y pago al reservar apagado', async () => {
  const s = armar(), p = r => s.pedir('/cobro', { reserva: { ...reserva, ...r }, token: 'sim_aprobar' });
  for (const m of [{ paquete: 'x' }, { viajeros: 0 }, { viajeros: 1.5 }, { extras: ['gratis'] }, { pago: 'nada' }, { correo: 'x' }, { codigo: '<b>' }]) assert.equal((await p(m)).error, 'datos');
  assert.equal((await p({ fecha: '2020-01-01' })).error, 'precio');
  assert.equal((await s.pedir('/cobro', { reserva, token: 'sim_aprobar' }, { origin: 'https://otro.test' })).error, 'origen');
  assert.equal((await armar({ PAGO_AL_RESERVAR: '0' }).pedir('/cobro', { reserva, token: 'sim_aprobar' })).error, 'noactivo');
  assert.equal(s.culqi.pagos.length, 0);
});
test('link: exige clave, se paga una vez y no se puede alterar', async () => {
  const s = armar({ PAGO_AL_RESERVAR: '0' }); assert.equal((await s.pedir('/link', datos)).error, 'clave'); assert.equal((await s.pedir('/link', datos, { authorization: 'Bearer mala' })).error, 'clave');
  assert.equal((await armar({ CLAVE_EQUIPO: '' }).pedir('/link', datos, { authorization: 'Bearer ' })).error, 'clave');
  const link = c((await s.pedir('/link', datos, auth)).link), [d, f] = link.split('.');
  const falso = Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(d, 'base64url')), monto: 3 })).toString('base64url');
  assert.equal((await s.pedir('/cobro', { link: `${falso}.${f}`, token: 'sim_aprobar' })).error, 'link');
  assert.equal((await s.pedir('/cobro', { link, token: 'sim_aprobar' })).monto, 1234.56); assert.equal((await s.pedir('/cobro', { link, token: 'sim_aprobar' })).repetido, true); assert.equal(s.culqi.pagos.length, 1);
  for (const m of [{ monto: 0 }, { monto: -5 }, { monto: 10.005 }, { monto: '50' }, { dias: 90 }]) assert.equal((await s.pedir('/link', { ...datos, ...m }, auth)).error, 'datos');
});
test('link vencido', async t => {
  const s = armar(), { link } = await s.pedir('/link', datos, auth); t.mock.timers.enable({ apis: ['Date'], now: Date.now() + 4 * 864e5 });
  assert.equal((await s.pedir('/cobro', { link: c(link), token: 'sim_aprobar' })).error, 'vencido');
});
test('petición a Culqi: centavos, dólares, 3DS y respuestas', async () => {
  const vistos = [], r = (s, j) => async (u, o) => { vistos.push({ u, b: o.body && JSON.parse(o.body), h: o.headers }); return new Response(JSON.stringify(j), { status: s }); };
  const q = { centavos: 123456, correo: 'a@b.pe', token: 'tkn_test_1', descripcion: 'x'.repeat(90), nombre: 'Ana Prueba', telefono: '+51 555 0100', clave: 'link:1', codigo: 'GTR-1', autenticacion: { eci: '05', otro: 'no' } };
  assert.deepEqual(await crearCulqi('sk_test_1', r(201, { id: 'chr_1' })).cobrar(q), { estado: 'pagado', id: 'chr_1' });
  const b = vistos[0].b; assert.equal(b.amount, 123456); assert.equal(b.currency_code, 'USD'); assert.equal(b.description.length, 80); assert.deepEqual(b.authentication_3DS, { eci: '05' });
  assert.equal((await crearCulqi('sk_test_1', r(200, { action_code: 'REVIEW' })).cobrar(q)).estado, 'autenticar');
  assert.equal((await crearCulqi('sk_test_1', r(402, { type: 'card_error' })).cobrar(q)).estado, 'rechazado');
  await assert.rejects(crearCulqi('sk_test_1', r(401, {})).cobrar(q)); await assert.rejects(crearCulqi('sk_test_1', r(500, {})).cobrar(q));
  const l = await crearCulqi('sk_test_1', r(200, { data: [{ id: 'a', amount: 5, metadata: { clave: 'k' }, outcome: { type: 'venta_exitosa' } }, { id: 'b', amount: 5, amount_refunded: 5, metadata: { clave: 'k' }, outcome: { type: 'venta_exitosa' } }, { id: 'c', amount: 5, metadata: { clave: 'k' }, outcome: { type: 'tarjeta_rechazada' } }] })).buscar('a@b.pe');
  assert.deepEqual(l.map(x => x.id), ['a']); assert.throws(() => crearCulqi('sk_live_1'));
});
