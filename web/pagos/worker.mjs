// Entrada para Cloudflare Workers.
import { crearCulqi } from './culqi.mjs';
import { crearServicio } from './servicio.mjs';

let servicio;
export default { fetch(req, env) { try { servicio ??= crearServicio({ culqi: crearCulqi(env.CULQI_LLAVE_SECRETA), env }); } catch (e) { console.error(e.message); return new Response('{"error":"noactivo"}', { status: 503 }); } return servicio(req); } };
