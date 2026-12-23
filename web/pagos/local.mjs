// Servicio de cobro en la computadora: simulado si no hay llave de Culqi en pagos/.env.
import http from 'node:http';
import { crearCulqi } from './culqi.mjs';
import { crearServicio } from './servicio.mjs';
import { crearSimulado } from './simulado.mjs';

const env = { ORIGEN: 'http://localhost:4173,http://localhost:5173', WEB: 'http://localhost:4173/gotorussia', LINK_SECRETO: crypto.randomUUID(), ...process.env }, puerto = env.PUERTO || 4390;
const servicio = crearServicio({ culqi: env.CULQI_LLAVE_SECRETA ? crearCulqi(env.CULQI_LLAVE_SECRETA) : crearSimulado(), env });
http.createServer(async (q, s) => {
  const t = []; for await (const x of q) t.push(x);
  const r = await servicio(new Request(`http://localhost:${puerto}${q.url}`, { method: q.method, headers: q.headers, body: ['GET', 'HEAD'].includes(q.method) ? undefined : Buffer.concat(t) }));
  s.writeHead(r.status, Object.fromEntries(r.headers)).end(Buffer.from(await r.arrayBuffer()));
}).listen(puerto, '127.0.0.1', () => console.log(`Cobros ${env.CULQI_LLAVE_SECRETA ? 'con Culqi' : 'SIMULADOS'} en http://localhost:${puerto}`));
