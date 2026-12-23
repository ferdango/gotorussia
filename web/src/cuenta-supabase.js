import { createClient } from '@supabase/supabase-js';

const bien = ({ data, error }) => { if (error) throw error; return data; };
export function crear({ url, llavePublica }, opciones = {}) {
  const s = createClient(url, llavePublica, { auth: { storageKey: 'gtr-auth', detectSessionInUrl: false }, ...opciones });
  return {
    pedirCodigo: async correo => { bien(await s.auth.signInWithOtp({ email: correo })); },
    entrar: async (correo, codigo) => { bien(await s.auth.verifyOtp({ email: correo, token: codigo, type: 'email' })); },
    sigue: async correo => bien(await s.auth.getSession()).session?.user.email === correo,
    leer: async () => bien(await s.from('cuentas').select('perfil,viajeros,favoritos').maybeSingle()),
    guardar: async c => { bien(await s.from('cuentas').upsert(c, { onConflict: 'usuario' })); },
    viajes: async () => bien(await s.from('viajes').select('codigo,datos,estado').order('creado').limit(100)),
    guardarViajes: async l => { bien(await s.from('viajes').upsert(l, { onConflict: 'codigo', ignoreDuplicates: true })); },
    salir: async () => { bien(await s.auth.signOut({ scope: 'local' })); },
    borrar: async () => { bien(await s.rpc('borrar_mi_cuenta')); await s.auth.signOut({ scope: 'local' }); },
  };
}
