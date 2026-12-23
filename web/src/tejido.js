// Ilustraciones "tejidas": cada escena es una cuadrícula de puntos que se dibuja como lana.
const C = {
  R: '#c3142d', r: '#8f0c22', w: '#fffdf8', g: '#d9deea', k: '#1b1030', u: '#2443b5', b: '#6f86e0', n: '#141b4d',
  y: '#ffc22e', o: '#f07a1c', p: '#ff8fb0', v: '#7a2a8c', G: '#1c7a4c', l: '#7cc25a', c: '#7fd0e6', s: '#f6c79d', m: '#8a4b2a', t: '#b8774a',
};
const S = {
  llama: ['.w.w...........', '.www...........', '.wkw...........', 'wwww...........', '.www...........', '..ww...........', '..ww........w..', '..wwwwwwwwwww..', '..wRyyuRywwww..', '..wyRRyRuwwww..', '..wwwwwwwwwww..', '...wwwwwwwww...', '...ww.....ww...', '...ww.....ww...', '...ww.....ww...', '...kk.....kk...'],
  oso: ['.............m.m.', '...mmmmmmm..mmmmm', '..mmmmmmmmmmmmkmm', '.mmmmmmmmmmmmmmmk', '.mmmmmmmmmmmmmmm.', '.mmmmmmmmmmmmm...', '.mmmmmmmmmmmm....', '.mmmmmmmmmmmm....', '.mmm.mm..mm.mm...', '.mm..mm..mm.mm...', '.kk..kk..kk.kk...'],
  avion: ['w....ww..........', 'ww....ww.........', 'www....www.......', 'wwwwwwwwwwwwwww..', 'wuwuwuwuwuwwwkkw.', '.wwwwwwwwwwwwwwww', '......www........', '.....ww..........', '....ww...........'],
  muneca: ['...RRRRR...', '..RRRRRRR..', '..RsssssR..', '..RsksksR..', '..RssRssR..', '..RRsssRR..', '...RRRRR...', '..yyyyyyy..', '.uuuwwwuuu.', 'uuwwRwwwuuu', 'uuwRyRwwuuu', 'uuwwRwwwuuu', 'uuuwwwwuuuu', '.uuuuuuuuu.', '.yyyyyyyyy.', '..RRRRRRR..'],
  abeto: ['....G....', '...GGG...', '..GGGGG..', '...GGG...', '..GGGGG..', '.GGGGGGG.', '..GGGGG..', '.GGGGGGG.', 'GGGGGGGGG', '....m....', '....m....'],
  copo: ['....w....', '.w..w..w.', '..w.w.w..', '...www...', 'wwwwwwwww', '...www...', '..w.w.w..', '.w..w..w.', '....w....'],
  chakana: ['...yyy...', '...yRy...', '.yyyRyyy.', '.yRRRRRy.', '.yRR.RRy.', '.yRRRRRy.', '.yyyRyyy.', '...yRy...', '...yyy...'],
  barca: ['.y..............y.', '.yy....RRR.....yy.', '..yy...RRR....yy..', '..yyy..RRR...yyy..', '...yyyyyyyyyyyy...', '....ttttttttttt...'],
  maleta: ['...kkk...', '...k.k...', 'yyyyyyyyy', 'yoyyyyyoy', 'yoyyRyyoy', 'yoyRRRyoy', 'yoyyRyyoy', 'yoyyyyyoy', 'yyyyyyyyy', '.k.....k.'],
  sol: ['..yyy..', '.yyyyy.', 'yyyyyyy', 'yyyyyyy', 'yyyyyyy', '.yyyyy.', '..yyy..'],
};

class Tela {
  constructor(w, h, f) { this.w = w; this.h = h; this.a = Array(w * h).fill(f); }
  p(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.a[y * this.w + x] = c; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); }
  s(n, x, y, cambio = {}, espejo) { const q = S[n]; q.forEach((f, j) => [...f].forEach((c, i) => { if (c !== '.') this.p(x + (espejo ? f.length - 1 - i : i), y + j, cambio[c] || c); })); }
  // cerro con cara iluminada a la izquierda, sombra a la derecha
  cerro(cx, top, base, luz, som, k = 1, nieve) { for (let y = top; y < base; y++) { const m = Math.floor((y - top) * k) + (y % 3 ? 0 : 1); for (let x = -m; x <= m; x++) this.p(cx + x, y, nieve && y - top < nieve + ((x * x) % 3) ? (x > 0 ? 'g' : 'w') : x > Math.sin(y) * 1.5 ? som : luz); } }
  // cúpula de cebolla sobre torre
  torre(cx, top, base, r, a, b, muro = 'w', som = 'g') {
    this.p(cx, top, 'y'); this.p(cx, top + 1, 'y'); this.p(cx - 1, top + 1, 'y'); this.p(cx + 1, top + 1, 'y'); this.p(cx, top + 2, 'y');
    const perfil = r > 3 ? [0, 1, 2, r - 1, r, r, r, r - 1, r - 2] : [0, 1, r, r, r, r - 1];
    perfil.forEach((m, j) => { for (let x = -m; x <= m; x++) this.p(cx + x, top + 3 + j, ((x + j + 40) % 4) < 2 ? a : b); });
    const y = top + 3 + perfil.length, m = Math.max(r - 1, 1);
    this.r(cx - m, y, m * 2 + 1, 1, 'y');
    for (let j = y + 1; j < base; j++) for (let x = -m; x <= m; x++) this.p(cx + x, j, x >= m - (r > 3 ? 1 : 0) ? som : muro);
    for (let j = y + 3; j < base - 2; j += 5) { this.p(cx, j, 'k'); this.p(cx, j + 1, 'k'); }
  }
  basilio(cx, base) {
    this.torre(cx - 13, base - 21, base, 3, 'G', 'y', 'R', 'r'); this.torre(cx + 13, base - 21, base, 3, 'u', 'w', 'R', 'r');
    this.torre(cx - 7, base - 27, base, 4, 'u', 'w', 'R', 'r'); this.torre(cx + 7, base - 27, base, 4, 'G', 'l', 'R', 'r');
    // torre central en punta
    for (let y = 0; y < 13; y++) { const m = Math.floor(y / 3); for (let x = -m; x <= m; x++) this.p(cx + x, base - 32 + y, y % 4 === 3 ? 'y' : x > 0 ? 'r' : 'o'); }
    this.torre(cx, base - 38, base - 31, 1, 'y', 'y');
    this.r(cx - 4, base - 19, 9, 19, 'w'); this.r(cx + 3, base - 19, 2, 19, 'g'); this.r(cx - 4, base - 19, 9, 1, 'y'); this.r(cx - 1, base - 15, 3, 4, 'u');
    this.r(cx - 16, base - 6, 33, 6, 'w'); this.r(cx - 16, base - 7, 33, 1, 'G');
    for (let x = -14; x < 16; x += 5) this.r(cx + x, base - 4, 2, 4, 'k');
  }
  // cenefa: rombos andinos o copos nórdicos
  cenefa(y, x0, x1, f, a, b) { this.r(x0, y, x1 - x0, 7, f); for (let x = x0; x < x1; x++) { const i = (x % 10 + 10) % 10, d = Math.abs(i - 4); for (let j = 0; j < 7; j++) { const e = Math.abs(j - 3); if (d + e === 3) this.p(x, y + j, a); else if (d + e < 2) this.p(x, y + j, b); else if (i === 9 && j % 2) this.p(x, y + j, b); } this.p(x, y, x % 2 ? a : f); this.p(x, y + 6, x % 2 ? a : f); } }
  nieva(n, y1, semilla = 7) { let z = semilla; for (let i = 0; i < n; i++) { z = (z * 9301 + 49297) % 233280; const x = z % this.w; z = (z * 9301 + 49297) % 233280; this.p(x, z % y1, 'w'); } }
  terrazas(x0, x1, y, n) { for (let j = 0; j < n; j++) this.r(x0, y + j, x1 - x0, 1, j % 3 === 2 ? 'G' : 'l'); }
}

const andes = (t, x, base) => { t.cerro(x + 30, base - 20, base, 'v', 'n', .9, 3); t.cerro(x + 5, base - 17, base, 'v', 'n', 1, 3); t.cerro(x + 18, base - 27, base, 'l', 'G', .55); };
const ruinas = (t, x, y) => { t.r(x, y, 5, 4, 'g'); t.r(x + 7, y - 1, 6, 5, 'w'); t.r(x + 15, y, 4, 4, 'g'); t.p(x + 2, y + 2, 'k'); t.p(x + 9, y + 2, 'k'); t.p(x + 10, y + 2, 'k'); t.p(x + 17, y + 2, 'k'); };

const ESCENAS = {
  moscu(t) { t.nieva(30, 26); t.r(0, 37, t.w, 5, 'w'); t.s('abeto', 0, 28); t.s('abeto', 41, 28); t.basilio(24, 40); },
  estudiante(t) { t.nieva(18, 24, 3); t.s('avion', 4, 4); t.s('maleta', 7, 23); t.s('muneca', 20, 18); t.s('maleta', 35, 23, { y: 'u', o: 'n', R: 'y' }); t.r(0, 33, t.w, 9, 'w'); t.cenefa(35, 0, t.w, 'w', 'u', 'R'); },
  sanpetersburgo(t) { // aguja de Pedro y Pablo, fortaleza y Nevá
    t.r(16, 5, 1, 13, 'y'); t.r(15, 10, 3, 8, 'y'); t.r(17, 10, 1, 8, 'o'); t.r(13, 18, 7, 15, 'w'); t.r(18, 18, 2, 15, 'g'); t.r(12, 18, 9, 1, 'o'); t.r(15, 21, 2, 3, 'k');
    t.torre(28, 12, 33, 4, 'y', 'o'); t.r(2, 26, 46, 8, 'R'); t.r(2, 26, 46, 1, 'w'); for (let x = 5; x < 47; x += 5) t.r(x, 29, 2, 3, 'k');
    t.r(0, 33, t.w, 9, 'n'); for (let x = 0; x < t.w; x++) for (let y = 34; y < 42; y += 2) if ((x + y * 3) % 8 < 4) t.p(x, y, 'c'); t.r(15, 35, 2, 6, 'y'); t.s('sol', 38, 4, { y: 'w' }); },
  anillo(t) { t.nieva(22, 24, 11); t.torre(12, 6, 33, 4, 'u', 'b'); t.torre(24, 1, 33, 5, 'y', 'o'); t.torre(36, 6, 33, 4, 'u', 'b'); t.r(7, 24, 35, 9, 'w'); t.r(7, 24, 35, 1, 'G'); for (let x = 10; x < 40; x += 7) t.r(x, 28, 2, 5, 'k'); t.r(0, 33, t.w, 9, 'w'); t.s('abeto', 0, 23); t.s('abeto', 42, 23); t.cenefa(35, 0, t.w, 'w', 'o', 'G'); },
  auroras(t) { for (let x = 0; x < t.w; x++) { const a = 8 + Math.round(Math.sin(x / 6) * 3 + Math.sin(x / 15) * 3); for (let j = 0; j < 9; j++) t.p(x, a + j - 3, j < 3 ? 'l' : j < 6 ? 'G' : (x + j) % 2 ? 'v' : 'n'); } t.nieva(20, 22, 5); t.cerro(12, 22, 34, 'w', 'b', 1.3); t.cerro(38, 20, 34, 'w', 'b', 1.2); t.r(0, 33, t.w, 9, 'w'); t.s('oso', 16, 24, { m: 't' }); t.s('abeto', 38, 24); t.s('abeto', 2, 24); t.cenefa(35, 0, t.w, 'w', 'u', 'v'); },
  casa(t) { t.s('sol', 38, 4); t.r(0, 28, t.w, 14, 'u'); for (let x = 0; x < t.w; x++) for (let y = 29; y < 35; y += 2) if ((x + y * 3) % 9 < 4) t.p(x, y, 'w'); t.s('avion', 14, 11, { u: 'R' }); t.cenefa(35, 0, t.w, 'R', 'w', 'y'); },
  lima(t) { t.s('sol', 6, 5, { y: 'o' }); t.r(0, 25, t.w, 10, 'u'); for (let x = 0; x < t.w; x++) for (let y = 27; y < 35; y += 2) if ((x + y * 3) % 9 < 4) t.p(x, y, 'w'); for (let y = 14; y < 35; y++) t.r(26 - ((y - 14) >> 2) + (y % 3 ? 0 : 1), y, 30, 1, y < 16 ? 'l' : y % 4 ? 't' : 'm'); [[30, 5, 'w'], [36, 1, 'y'], [43, 7, 'R']].forEach(([x, y, c]) => { t.r(x, y, 5, 14 - y, c); for (let j = y + 1; j < 13; j += 2) { t.p(x + 1, j, 'k'); t.p(x + 3, j, 'k'); } }); t.cenefa(35, 0, t.w, 'R', 'w', 'y'); },
  cusco(t) { t.s('sol', 40, 3); andes(t, 5, 34); t.terrazas(0, t.w, 28, 7); ruinas(t, 26, 26); t.s('llama', 3, 19); t.cenefa(35, 0, t.w, 'R', 'y', 'w'); },
  titicaca(t) { t.s('sol', 6, 4); t.cerro(14, 11, 24, 'v', 'n', 1.4, 3); t.cerro(38, 8, 24, 'v', 'n', 1.3, 4); t.r(0, 23, t.w, 12, 'u'); for (let x = 0; x < t.w; x++) for (let y = 25; y < 35; y += 2) if ((x + y * 3) % 10 < 4) t.p(x, y, 'c'); t.s('barca', 16, 25); t.cenefa(35, 0, t.w, 'R', 'y', 'p'); },
};
const FONDO = { moscu: 'c', estudiante: 'y', sanpetersburgo: 'p', anillo: 'R', auroras: 'n', casa: 'c', lima: 'c', cusco: 'p', titicaca: 'y' };

function pintar(ctx, x, y, s, color) {
  // un punto de lana: dos hebras en V, la derecha en sombra
  const m = s / 2, a = s * .42, h = s * .95;
  ctx.fillStyle = color; ctx.fillRect(x, y, s + .5, s + .5);
  ctx.fillStyle = 'rgba(20,8,30,.2)'; ctx.beginPath(); ctx.moveTo(x + s, y); ctx.lineTo(x + s, y + h - a); ctx.lineTo(x + m, y + h); ctx.lineTo(x + m, y + a); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h - a); ctx.lineTo(x + m, y + h); ctx.lineTo(x + m, y + a); ctx.fill();
}
function dibujar(cv, t, s) {
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(t.w * s * d); cv.height = Math.round(t.h * s * d);
  const x = cv.getContext('2d'); x.scale(d, d);
  for (let j = 0; j < t.h; j++) for (let i = 0; i < t.w; i++) pintar(x, i * s, j * s, s, C[t.a[j * t.w + i]]);
}

export function escena(cv, nombre) { const t = new Tela(50, 42, FONDO[nombre]); ESCENAS[nombre](t); dibujar(cv, t, 8); }

/** Portada: Perú a la izquierda, Rusia a la derecha. El avión vuela según el tipo de viaje. */
export function portada(cv) {
  let tipo = 'idavuelta', base, s, cuadro, hasta = 0;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function armar() {
    const an = cv.parentElement.clientWidth; if (!an) return;
    const chico = an < 700;
    s = chico ? Math.max(an / 74, 4.6) : Math.max(an / 170, 6.5);
    const w = Math.ceil(an / s), h = 56, suelo = 48, t = base = new Tela(w, h, 'R');
    const der = w - (chico ? 19 : 34), izq = chico ? -6 : 8;
    t.nieva(w / 3 | 0, 26); for (let y = 0; y < 30; y++) for (let x = 0; x < w / 2; x++) if (t.a[y * w + x] === 'w') t.p(x, y, 'R');
    t.s('sol', chico ? 1 : 42, chico ? 13 : 4);
    if (!chico) { t.cerro(66, 33, suelo, 'v', 'n', 1.2, 3); t.torre(der - 27, 19, suelo, 4, 'y', 'o'); t.r(der - 34, suelo - 9, 16, 9, 'w'); t.r(der - 34, suelo - 10, 16, 1, 'G'); }
    andes(t, izq, suelo);
    t.r(0, suelo - 5, w / 2, 6, 'l'); t.terrazas(0, w >> 1, suelo - 6, 7); ruinas(t, izq + 26, suelo - 9);
    t.r(w >> 1, suelo - 2, w, 3, 'w');
    t.basilio(der, suelo - 1);
    t.s('llama', chico ? 1 : 4, suelo - 14);
    if (!chico) { t.s('llama', 56, suelo - 14, { w: 't', u: 'w' }, true); t.s('oso', der - 51, suelo - 11); t.s('muneca', der + 19, suelo - 16, { R: 'y', y: 'o' }); [-61, -71].forEach(x => t.s('abeto', der + x, suelo - 11)); }
    t.cenefa(suelo + 1, 0, w >> 1, 'y', 'R', 'u'); t.cenefa(suelo + 1, w >> 1, w, 'u', 'w', 'R');
    cv.style.width = w * s + 'px'; cv.style.height = h * s + 'px';
    cuadro = document.createElement('canvas'); dibujar(cuadro, base, s);
    cv.width = cuadro.width; cv.height = cuadro.height; pinta(1);
  }
  function avion(k, dir, y) {
    const w = base.w, ini = Math.round(w * (w < 100 ? .3 : .34)), fin = Math.round(w * (w < 100 ? .52 : .57));
    const x = Math.round(dir > 0 ? ini + (fin - ini) * k : fin - (fin - ini) * k), d = Math.min(devicePixelRatio || 1, 2), c = cv.getContext('2d');
    c.save(); c.setTransform(d, 0, 0, d, 0, 0);
    S.avion.forEach((f, j) => [...f].forEach((q, i) => { if (q !== '.') pintar(c, (x + (dir > 0 ? i : 16 - i)) * s, (y + j) * s, s, C[q]); }));
    for (let i = 0; i < 4; i++) { const q = dir > 0 ? x - 4 - i * 3 : x + 20 + i * 3; if (Math.abs(q - x) < 14 + 16) pintar(c, q * s, (y + 4) * s, s, C.y); }
    c.restore();
  }
  function pinta(k) {
    const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cuadro, 0, 0);
    if (tipo !== 'vuelta') avion(k, 1, tipo === 'ida' ? 8 : 2);
    if (tipo !== 'ida') avion(k, -1, tipo === 'vuelta' ? 8 : 15);
  }
  function volar(ini) { const id = ++hasta; const paso = t => { if (id !== hasta) return; const k = Math.min((t - ini) / 1100, 1); pinta(1 - (1 - k) ** 3); if (k < 1) requestAnimationFrame(paso); }; requestAnimationFrame(paso); }
  armar();
  let ancho = cv.parentElement.clientWidth;
  const ro = new ResizeObserver(() => { const n = cv.parentElement.clientWidth; if (n !== ancho) { ancho = n; armar(); } }); ro.observe(cv.parentElement);
  const volarA = t => { if (t === tipo) return; tipo = t; if (base) quieto || document.hidden ? pinta(1) : volar(performance.now()); };
  return { volarA, parar: () => { hasta++; ro.disconnect(); } };
}
