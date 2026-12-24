import { createClient } from '@supabase/supabase-js';

const bien = ({ data, error }) => { if (error) throw error; return data; };
export function crear({ url, llavePublica }, opciones = {}) {
  const s = createClient(url, llavePublica, { auth: { storageKey: 'gtr-auth', detectSessionInUrl: false }, ...opciones });
  const codigo = async (email, token, type) => { bien(await s.auth.verifyOtp({ email, token, type })); };
  return {
    // Acceso
    registrar: async (email, password) => { bien(await s.auth.signUp({ email, password })); },
    confirmar: (correo, c) => codigo(correo, c, 'email'),
    reenviar: async email => { bien(await s.auth.resend({ type: 'signup', email })); },
    ingresar: async (email, password) => { bien(await s.auth.signInWithPassword({ email, password })); },
    pedirCodigo: async email => { bien(await s.auth.signInWithOtp({ email, options: { shouldCreateUser: false } })); },
    // Contraseña olvidada: el código abre una sesión que solo se usa para poner la nueva
    pedirRecuperacion: async email => { bien(await s.auth.resetPasswordForEmail(email)); },
    confirmarRecuperacion: (correo, c) => codigo(correo, c, 'recovery'),
    ponerClave: async password => { bien(await s.auth.updateUser({ password })); },
    // Seguridad, ya con sesión
    cambiarClave: async (current_password, password) => { bien(await s.auth.updateUser({ password, current_password })); },
    pedirCambioCorreo: async email => { bien(await s.auth.updateUser({ email })); },
    confirmarCambioCorreo: async (actual, codigoActual, nuevo, codigoNuevo) => { if (codigoActual) await codigo(actual, codigoActual, 'email_change'); await codigo(nuevo, codigoNuevo, 'email_change'); },
    cerrarDemas: async () => { bien(await s.auth.signOut({ scope: 'others' })); },
    sigue: async correo => bien(await s.auth.getSession()).session?.user.email === correo,
    salir: async () => { bien(await s.auth.signOut({ scope: 'local' })); },
    borrar: async () => { bien(await s.rpc('borrar_mi_cuenta')); await s.auth.signOut({ scope: 'local' }); },
    // Datos
    leer: async () => bien(await s.from('cuentas').select('perfil,viajeros,favoritos').maybeSingle()),
    guardar: async c => { bien(await s.from('cuentas').upsert(c, { onConflict: 'usuario' })); },
    viajes: async () => bien(await s.from('viajes').select('codigo,datos,estado').order('creado').limit(100)),
    guardarViajes: async l => { bien(await s.from('viajes').upsert(l, { onConflict: 'codigo', ignoreDuplicates: true })); },
  };
}
