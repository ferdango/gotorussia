// Arma las páginas a partir de pages/. Lo usa construir.mjs.
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CONFIG, paquete, cotizar } from './public/js/catalogo.js';
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'pages');
export const PAGINAS = ['inicio', 'reservar', 'mi-viaje', 'condiciones', 'reclamaciones'];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Páginas para buscadores: cada una responde una búsqueda. Las de RU se escriben igual, pero salen en ruso.
export const DESTINOS = ['viajar-a-rusia-desde-lima', 'estudiar-en-rusia', 'tury-v-peru'];
const RU = ['tury-v-peru'];
const enRuso = h => h.replace(/data-ru="([^"]*)">([^<]*)</g, (_, ru, es) => `data-ru="${ru}" data-es="${es}">${ru}<`);
// Tarjetas sencillas para buscadores; app.js las reemplaza por las ilustradas.
const lista = (ids, base, l) => `<div class="rejilla" id="lista" data-ids="${ids}">${ids.split(',').map(i => { const p = paquete(i); if (!p) throw Error('No existe el paquete ' + i);
  return `<a class="ficha" href="${base}paquete/${i}/"><div><h3>${esc(p.nombre[l])}</h3><p>${esc(p.corto[l])}</p><p class="precio"><b>US$ ${cotizar(p, { viajeros: 2 }).porPersona}</b></p></div></a>`; }).join('')}</div>`;
export async function pagina(nombre, { base = '/', id = '' } = {}) {
  const [marco, bruto] = await Promise.all(['_marco', nombre].map(n => fs.readFile(path.join(DIR, n + '.html'), 'utf8')));
  let [, titulo, desc] = bruto.match(/^<!--\s*(.+?)\s*\|\s*(.+?)\s*-->/);
  const p = id && paquete(id); if (p) { titulo = p.nombre.es; desc = p.corto.es; }
  if (nombre !== 'inicio') titulo += ' | Go to Russia';
  const lang = RU.includes(nombre) ? 'ru' : 'es';
  const v = { lang, titulo: esc(titulo), desc: esc(desc), pagina: nombre, base, id, robots: CONFIG.demo || ['mi-viaje', 'reservar', '404'].includes(nombre) ? 'noindex' : 'index,follow' };
  const h = marco.replace('{{contenido}}', () => bruto.replace(/^<!--.*?-->\n/, '')).replace(/\{\{lista:([\w,-]+)\}\}/, (_, ids) => lista(ids, base, lang));
  return (lang === 'ru' ? enRuso(h) : h).replace(/\{\{(\w+)\}\}/g, (_, k) => v[k] ?? '');
}
