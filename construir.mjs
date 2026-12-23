// Genera la web estática para GitHub Pages: npm run construir
import fs from 'node:fs/promises';
import { pagina, DESTINOS } from './paginas.mjs';
import { PAQUETES } from './public/js/catalogo.js';
const base = process.env.BASE || '/gotorussia/', o = { base };
const salida = [['index.html', 'inicio'], ['404.html', '404'], ...['reservar', 'mi-viaje', 'condiciones', 'reclamaciones', ...DESTINOS].map(n => [`${n}/index.html`, n]), ...PAQUETES.map(p => [`paquete/${p.id}/index.html`, 'paquete', p.id])];
for (const [f, n, id] of salida) { await fs.mkdir(f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : '.', { recursive: true }); await fs.writeFile(f, await pagina(n, { ...o, id })); }
await fs.writeFile('.nojekyll', '');
console.log(`${salida.length} páginas generadas para ${base}`);
