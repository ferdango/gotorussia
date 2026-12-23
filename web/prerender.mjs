// Escribe el HTML completo de cada página para que cargue rápido y lo lean los buscadores.
import fs from 'node:fs/promises';
import path from 'node:path';
import { dibujar, paginas } from './.ssr/servidor.js';

const plantilla = await fs.readFile('dist/index.html', 'utf8');
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
for (const p of paginas) {
  const meta = `<meta name="description" content="${esc(p.desc)}">\n<meta name="robots" content="${p.robots}">\n<meta property="og:title" content="${esc(p.titulo)}">\n<meta property="og:description" content="${esc(p.desc)}">\n<meta property="og:type" content="website">`;
  const html = plantilla.replace('<html lang="es">', `<html lang="${p.idioma}">`).replace(/<title>.*?<\/title>/, () => `<title>${esc(p.titulo)}</title>`).replace('<!--meta-->', () => meta)
    .replace('<div id="raiz"></div>', () => `<div id="raiz" data-ruta="${p.ruta}" data-idioma="${p.idioma}">${dibujar(p)}</div>`);
  const f = p.ruta === '404' ? 'dist/404.html' : path.join('dist', p.ruta, 'index.html');
  await fs.mkdir(path.dirname(f), { recursive: true }); await fs.writeFile(f, html);
}
console.log(`${paginas.length} páginas listas en dist/`);
