// Conexión con la API v2 de Culqi (https://apidocs.culqi.com).
import { CONFIG } from '../src/catalogo.js';

const API = 'https://api.culqi.com/v2/charges';
const CAMPOS_3DS = ['eci', 'xid', 'cavv', 'protocolVersion', 'directoryServerTransactionId'];

export function crearCulqi(llave, pedir = fetch) {
  if (!llave) throw Error('Falta CULQI_LLAVE_SECRETA');
  if (CONFIG.demo && llave.startsWith('sk_live')) throw Error('La web sigue en modo de prueba: no se usa la llave real');
  const h = { authorization: 'Bearer ' + llave, 'content-type': 'application/json' };
  return {
    async buscar(correo) {
      const r = await pedir(`${API}?email=${encodeURIComponent(correo)}&limit=100`, { headers: h });
      if (!r.ok) throw Error('Culqi no permitió consultar pagos: ' + r.status);
      const { data } = await r.json(); if (!Array.isArray(data)) throw Error('Respuesta inesperada al consultar pagos');
      return data.filter(c => c.metadata?.clave && (c.outcome?.type || c.response_code) === 'venta_exitosa' && !(c.amount_refunded >= c.amount)).map(c => ({ id: c.id, clave: c.metadata.clave, centavos: c.amount }));
    },
    async cobrar(c) {
      const [first_name, ...resto] = c.nombre.split(/\s+/), last_name = resto.join(' '), tel = (c.telefono || '').replace(/\D/g, '');
      const a3 = c.autenticacion && Object.fromEntries(CAMPOS_3DS.filter(k => typeof c.autenticacion[k] === 'string').map(k => [k, c.autenticacion[k].slice(0, 200)]));
      const r = await pedir(API, { method: 'POST', headers: h, body: JSON.stringify({
        amount: c.centavos, currency_code: 'USD', email: c.correo, source_id: c.token, capture: true, description: c.descripcion.slice(0, 80),
        antifraud_details: { first_name: first_name.slice(0, 50), ...(last_name.length > 1 && { last_name: last_name.slice(0, 50) }), ...(tel.length > 4 && tel.length < 16 && { phone_number: tel }), ...(c.dispositivo && { device_finger_print_id: c.dispositivo }) },
        metadata: { clave: c.clave, codigo: c.codigo, nombre: c.nombre, ...(c.telefono && { telefono: c.telefono }), ...c.extra },
        ...(a3 && { authentication_3DS: a3 }) }) });
      const j = await r.json().catch(() => ({}));
      if (r.status === 201 && j.id) return { estado: 'pagado', id: j.id };
      if (r.status === 200 && j.action_code === 'REVIEW') return { estado: 'autenticar' };
      if (j.type === 'card_error' || r.status === 402) return { estado: 'rechazado' };
      throw Error(`Culqi respondió ${r.status}: ${j.merchant_message || j.type || 'sin detalle'}`);
    },
  };
}
