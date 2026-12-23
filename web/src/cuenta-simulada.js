// Solo para probar en la computadora (VITE_CUENTAS_URL=simulada). El código siempre es 123456.
const K = 'servidor-simulado', leer = () => JSON.parse(localStorage.getItem(K) || '{"cuentas":{},"viajes":[]}'), poner = d => localStorage.setItem(K, JSON.stringify(d));
export function crear() {
  const yo = () => localStorage.getItem('sesion');
  let quien = yo();
  return {
    pedirCodigo: async () => {},
    entrar: async (correo, codigo) => { if (codigo !== '123456') throw Object.assign(new Error('mal'), { code: 'otp_expired' }); quien = correo; },
    sigue: async correo => quien === correo,
    leer: async () => leer().cuentas[quien] || null,
    guardar: async c => { const d = leer(); d.cuentas[quien] = c; poner(d); },
    viajes: async () => leer().viajes.filter(v => v.usuario === quien),
    guardarViajes: async l => { const d = leer(); d.viajes.push(...l.map(v => ({ ...v, usuario: quien, estado: 'guardada' }))); poner(d); },
    salir: async () => { quien = null; },
    borrar: async () => { const d = leer(); delete d.cuentas[quien]; d.viajes = d.viajes.filter(v => v.usuario !== quien); poner(d); quien = null; },
  };
}
