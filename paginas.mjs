// Arma las páginas a partir de pages/. Lo usan el servidor y el generador estático.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG, paquete } from './public/js/catalogo.js';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'pages');
export const PAGINAS = ['inicio', 'reservar', 'mi-viaje', 'condiciones', 'reclamaciones', 'panel'];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export async function pagina(nombre, { base = '/', api = 'si', id = '' } = {}) {
  const [marco, bruto] = await Promise.all(['_marco', nombre].map(n => fs.readFile(path.join(DIR, n + '.html'), 'utf8')));
  let [, titulo, desc] = bruto.match(/^<!--\s*(.+?)\s*\|\s*(.+?)\s*-->/);
  const p = id && paquete(id); if (p) { titulo = p.nombre.es; desc = p.corto.es; }
  if (nombre !== 'inicio') titulo += ' | Go to Russia';
  const v = { titulo: esc(titulo), desc: esc(desc), pagina: nombre, base, api, id, robots: CONFIG.demo || ['panel', 'mi-viaje', 'reservar', '404'].includes(nombre) ? 'noindex' : 'index,follow' };
  return marco.replace('{{contenido}}', () => bruto.replace(/^<!--.*?-->\n/, '')).replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] ?? '');
}
