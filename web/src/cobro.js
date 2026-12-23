import { PAGOS } from './base.js';

// Los datos de la tarjeta los recibe Culqi en su propia ventana; esta web solo maneja un token de un solo uso.
export const simulado = PAGOS.llavePublica === 'simulada';
const cargar = src => new Promise((ok, mal) => {
  if (document.querySelector(`script[src="${src}"]`)?.dataset.listo) return ok();
  const s = Object.assign(document.createElement('script'), { src, onload: () => { s.dataset.listo = 1; ok(); }, onerror: () => { s.remove(); mal(Error('red')); } });
  document.head.append(s);
});

/** Prepara Culqi y devuelve una función que abre la ventana de pago. */
export async function prepararCheckout({ monto, correo, nombre, idioma, alToken, alError }) {
  await cargar('https://js.culqi.com/checkout-js');
  const [firstName, ...resto] = nombre.trim().split(/\s+/);
  const c = new window.CulqiCheckout(PAGOS.llavePublica, {
    settings: { title: 'Go to Russia', currency: 'USD', amount: Math.round(monto * 100) },
    client: { email: correo, firstName, lastName: resto.join(' ') },
    options: { lang: idioma === 'es' ? 'es' : 'en', installments: false, modal: true, paymentMethods: { tarjeta: true, yape: false, billetera: false, bancaMovil: false, agente: false, cuotealo: false } },
    appearance: { theme: 'default', defaultStyle: { bannerColor: '#c3142d', buttonBackground: '#c3142d', buttonTextColor: '#ffffff', linksColor: '#2443b5', priceColor: '#1b1030' } },
  });
  c.culqi = () => { if (c.token) { c.close(); alToken(c.token.id); } else if (c.error) alError(c.error.user_message); };
  return () => c.open();
}

async function prepararBanco({ monto, correo }) {
  await cargar('https://3ds.culqi.com');
  const c = window.Culqi3DS;
  c.publicKey = PAGOS.llavePublica;
  c.settings = { charge: { totalAmount: Math.round(monto * 100), currency: 'USD', returnUrl: location.href.split('#')[0] }, card: { email: correo } };
  return c;
}
/** Verificación del banco (3D Secure). */
function autenticar(c, token) {
  return new Promise((ok, mal) => {
    const f = e => {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.parameters3DS) { removeEventListener('message', f); ok(e.data.parameters3DS); }
      else if (e.data.error) { removeEventListener('message', f); mal(Error('autenticacion')); }
    };
    addEventListener('message', f); c.initAuthentication(token);
  });
}

async function pedir(ruta, cuerpo, clave) {
  let r, j;
  try { r = await fetch(PAGOS.url + ruta, { method: 'POST', headers: { 'content-type': 'application/json', ...(clave && { authorization: 'Bearer ' + clave }) }, body: JSON.stringify(cuerpo) }); j = await r.json(); }
  catch { throw Error('red'); }
  if (!r.ok) throw Object.assign(Error(j.error || 'red'), { detalle: j.detalle });
  return j;
}
export const crearLink = (datos, clave) => pedir('/link', datos, clave);

/** Cobra y, si el banco lo pide, verifica la identidad y vuelve a intentar con el mismo token. */
export async function cobrar(pedido, token, { monto, correo }) {
  let banco = null, dispositivo;
  if (!simulado) { banco = await prepararBanco({ monto, correo }); dispositivo = await banco.generateDevice().catch(() => null); }
  const r = await pedir('/cobro', { ...pedido, token, dispositivo });
  if (r.estado !== 'autenticar') return r;
  const autenticacion = simulado ? { eci: '05', xid: 'x', cavv: 'x', protocolVersion: '2.1.0' } : await autenticar(banco, token);
  const f = await pedir('/cobro', { ...pedido, token, dispositivo, autenticacion });
  if (f.estado !== 'pagado') throw Error('autenticacion');
  return f;
}

/** El link lleva los datos después de #, que el navegador no envía a ningún servidor ni a Google Analytics. */
export function leerLink(c) {
  try { const b = Uint8Array.from(atob(c.split('.')[0].replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0)); return JSON.parse(new TextDecoder().decode(b)); } catch { return null; }
}
