// Solo para probar en la computadora (VITE_CUENTAS_URL=simulada). El código siempre es 123456. No uses contraseñas reales.
const K = 'servidor-simulado', leer = () => JSON.parse(localStorage.getItem(K) || '{"usuarios":{},"cuentas":{},"viajes":[]}'), poner = d => localStorage.setItem(K, JSON.stringify(d));
const mal = (code, status = 400) => { throw Object.assign(new Error(code), { code, status }); };
export function crear() {
  let quien = localStorage.getItem('sesion');
  const probar = c => c === '123456' || mal('otp_expired', 403), usuario = c => leer().usuarios[c];
  const cambiar = f => { const d = leer(); f(d); poner(d); };
  return {
    registrar: async (c, clave) => { if (clave.length < 8) mal('weak_password', 422); if (!usuario(c)) cambiar(d => { d.usuarios[c] = { clave, listo: false }; }); },
    confirmar: async (c, k) => { probar(k); if (!usuario(c)) mal('otp_expired', 403); cambiar(d => { d.usuarios[c].listo = true; }); quien = c; },
    reenviar: async () => {},
    ingresar: async (c, clave) => { const u = usuario(c); if (u?.clave !== clave) mal('invalid_credentials'); if (!u.listo) mal('email_not_confirmed'); quien = c; },
    pedirCodigo: async c => { if (!usuario(c)) mal('otp_disabled', 422); },
    pedirRecuperacion: async () => {},
    confirmarRecuperacion: async (c, k) => { probar(k); if (!usuario(c)) mal('otp_expired', 403); quien = c; },
    ponerClave: async clave => { if (usuario(quien).clave === clave) mal('same_password', 422); cambiar(d => { d.usuarios[quien] = { clave, listo: true }; }); },
    cambiarClave: async (actual, clave) => { if (usuario(quien).clave !== actual) mal('invalid_credentials'); if (actual === clave) mal('same_password', 422); cambiar(d => { d.usuarios[quien].clave = clave; }); },
    pedirCambioCorreo: async c => { if (usuario(c)) mal('email_exists', 422); },
    confirmarCambioCorreo: async (a, ka, n, kn) => { probar(ka); probar(kn); cambiar(d => { d.usuarios[n] = d.usuarios[a]; delete d.usuarios[a]; d.cuentas[n] = d.cuentas[a]; delete d.cuentas[a]; d.viajes.forEach(v => { if (v.usuario === a) v.usuario = n; }); }); quien = n; },
    cerrarDemas: async () => {},
    sigue: async c => quien === c && !!usuario(c),
    salir: async () => { quien = null; },
    borrar: async () => { cambiar(d => { delete d.usuarios[quien]; delete d.cuentas[quien]; d.viajes = d.viajes.filter(v => v.usuario !== quien); }); quien = null; },
    leer: async () => leer().cuentas[quien] || null,
    guardar: async c => cambiar(d => { d.cuentas[quien] = c; }),
    viajes: async () => leer().viajes.filter(v => v.usuario === quien),
    guardarViajes: async l => cambiar(d => { d.viajes.push(...l.map(v => ({ ...v, usuario: quien, estado: 'guardada' }))); }),
  };
}
