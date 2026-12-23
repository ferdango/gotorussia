import { CONFIG, TIPOS, EXTRAS, extrasDe, PAQUETES, paquete, diasDe, sumarDias, fechaMinima, fechaMaxima, problemaFecha, cotizar, preciosPorMes } from './catalogo.js';
import { escena, portada } from './tejido.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const { pagina, base, id: idPaquete } = document.body.dataset;
const q = new URLSearchParams(location.search);
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const sacar = k => { try { return localStorage.getItem(k); } catch { return null; } };
let idioma = ['es', 'ru'].includes(q.get('lang')) ? q.get('lang') : sacar('idioma') || (document.body.dataset.lang === 'ru' ? 'ru' : 0) || (navigator.language?.startsWith('ru') ? 'ru' : 'es');

// ---------- idioma ----------
const L = (es, ru) => idioma === 'ru' ? ru : es, T = o => o[idioma];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const usd = n => 'US$ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, idioma === 'ru' ? '\u00a0' : ',');
const fechaLarga = s => new Intl.DateTimeFormat(idioma === 'ru' ? 'ru' : 'es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(s + 'T00:00:00Z'));
const plural = (n, es1, es2, r1, r2, r5) => { if (idioma === 'es') return `${n} ${n === 1 ? es1 : es2}`; const a = n % 10, b = n % 100; return `${n} ${a === 1 && b !== 11 ? r1 : a > 1 && a < 5 && (b < 12 || b > 14) ? r2 : r5}`; };
const dias = n => plural(n, 'día', 'días', 'день', 'дня', 'дней'), noches = n => plural(n, 'noche', 'noches', 'ночь', 'ночи', 'ночей'), personas = n => plural(n, 'viajero', 'viajeros', 'путешественник', 'путешественника', 'путешественников');
const MESES = m => new Intl.DateTimeFormat(idioma === 'ru' ? 'ru' : 'es', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, m - 1, 1)));
const ruta = p => { const l = L('Lima', 'Лима'), m = L('Moscú', 'Москва'); const [a, b] = p.origen === 'LIM' ? [l, m] : [m, l]; return `${a} ${p.tipo === 'idavuelta' ? '⇄' : '→'} ${b}`; };
const alCambiar = [];
function traducir() {
  document.documentElement.lang = idioma;
  for (const e of $$('[data-ru]')) { e.dataset.es ??= e.textContent; e.textContent = e.dataset[idioma]; }
  for (const b of $$('[data-idioma]')) b.setAttribute('aria-pressed', b.dataset.idioma === idioma);
  alCambiar.forEach(f => f());
}
$$('[data-idioma]').forEach(b => b.onclick = () => { idioma = b.dataset.idioma; guardar('idioma', idioma); traducir(); });

const motivo = (p, f) => ({
  formato: L('Elige una fecha de salida.', 'Выберите дату вылета.'),
  pronto: L(`Necesitamos al menos ${CONFIG.diasMinimos} días para organizar el viaje. La primera fecha es el ${fechaLarga(fechaMinima())}.`, `На подготовку нужно не менее ${CONFIG.diasMinimos} дней. Ближайшая дата: ${fechaLarga(fechaMinima())}.`),
  lejos: L('Todavía no vendemos fechas tan lejanas.', 'Так далеко бронирование ещё не открыто.'),
  mes: p.meses && L(`Este viaje sale de ${MESES(p.meses[0])} a ${MESES(p.meses.at(-1))}.`, `Сезон этого тура: ${MESES(p.meses[0])} — ${MESES(p.meses.at(-1))}.`),
}[problemaFecha(p, f)] || '');
const limites = i => { i.min = fechaMinima(); i.max = fechaMaxima(); };
const opcionesViajeros = (s, n) => { s.innerHTML = Array.from({ length: CONFIG.maxViajeros }, (_, i) => `<option>${i + 1}</option>`).join(''); s.value = n; };
const nViajeros = v => Math.min(Math.max(parseInt(v) || 2, 1), CONFIG.maxViajeros);
const nombreLinea = l => ({ base: `${personas(l.cantidad)} × ${usd(l.unitario)}`, individual: L('Una habitación individual', 'Одноместный номер') })[l.clave] || `${T(EXTRAS[l.clave])} × ${l.cantidad}`;
const desglose = c => c.lineas.map(l => `<div class="linea"><span>${nombreLinea(l)}</span><span>${usd(l.total)}</span></div>`).join('') + `<div class="linea total"><span>${L('Total', 'Итого')}</span><span>${usd(c.total)}</span></div>`;

// ---------- medición: solo con ID configurado y permiso del visitante; nunca se envían nombres ni contactos ----------
const ID = CONFIG.analitica;
let midiendo = false;
const espera = [];   // lo ocurrido en esta página antes de dar permiso; si no lo da, se pierde
const medir = (evento, datos = {}) => { if (midiendo) window.gtag('event', evento, datos); else espera.push([evento, datos]); };
function activarMedicion() {
  if (midiendo) return; midiendo = true;
  window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('js', new Date()); window.gtag('config', ID, { idioma });
  espera.splice(0).forEach(e => medir(...e));
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID) }));
}
if (ID) {
  const permiso = sacar('medicion'), caja = $('#permiso'), cambiar = $('#cambiar-permiso');
  if (permiso === 'si') activarMedicion(); else caja.hidden = permiso === 'no';
  $$('[data-permiso]').forEach(b => b.onclick = () => {
    guardar('medicion', b.dataset.permiso); caja.hidden = true;
    if (b.dataset.permiso === 'si') return activarMedicion();
    for (const c of document.cookie.split('; ')) if (c.startsWith('_ga')) for (const d of ['', ...location.hostname.split('.').map((_, i, a) => ';domain=.' + a.slice(i).join('.'))]) document.cookie = c.split('=')[0] + '=;max-age=0;path=/' + d;
    if (midiendo) location.reload();
  });
  if (cambiar) { cambiar.hidden = false; cambiar.firstChild.onclick = () => { caja.hidden = false; caja.querySelector('button').focus(); }; }
}

// ---------- tarjetas y pago por partes ----------
const pct = CONFIG.anticipo * 100;
const separa = n => L(`Separas con ${usd(n * CONFIG.anticipo)} (${pct} %) y pagas el resto ${CONFIG.saldoDias} días antes de salir.`, `Бронь — ${usd(n * CONFIG.anticipo)} (${pct} %), остаток за ${CONFIG.saldoDias} дней до вылета.`);
const partes = (c, f) => `<div class="partes"><p>${L('Puedes pagarlo en dos partes', 'Можно оплатить в два этапа')}</p><div class="linea"><span>${L('Al confirmar', 'После подтверждения')} (${pct} %)</span><span>${usd(c.anticipo)}</span></div><div class="linea"><span>${f ? L('Hasta el', 'До') + ' ' + fechaLarga(sumarDias(f, -CONFIG.saldoDias)) : L(`${CONFIG.saldoDias} días antes de salir`, `За ${CONFIG.saldoDias} дней до вылета`)}</span><span>${usd(c.total - c.anticipo)}</span></div></div>`;
function fichas(l, f = '', extra = '') {
  $('#lista').innerHTML = l.map(p => { const v = cotizar(p, { fecha: f, viajeros: 2 }).porPersona;
    return `<a class="ficha" href="${base}paquete/${p.id}/${extra}"><canvas data-e="${p.escena}" width="400" height="336" aria-hidden="true"></canvas><div><h3>${T(p.nombre)}</h3><p class="meta">${ruta(p)} · ${dias(diasDe(p))}${p.noches ? ' · ' + noches(p.noches) : ''}</p><p>${T(p.corto)}</p><p class="precio"><b>${usd(v)}</b><span>${f ? L('por persona', 'за человека') : L('por persona, desde', 'за человека, от')}</span></p><p class="separa">${separa(v)}</p></div></a>`; }).join('');
  $$('#lista canvas').forEach(c => escena(c, c.dataset.e));
}

// ---------- reservas: la web es estática; la solicitud se guarda en este navegador y el cliente la envía por WhatsApp o correo ----------
const canal = CONFIG.whatsapp || CONFIG.correo;
const guardadas = () => { try { return JSON.parse(sacar('pruebas')) || []; } catch { return []; } };
function crearReserva(d) {
  const p = paquete(d.paquete), c = cotizar(p, { fecha: d.fecha, viajeros: d.viajeros.length, extras: d.extras });
  const codigo = (canal ? 'GTR-' : 'DEMO-') + Array.from(crypto.getRandomValues(new Uint8Array(6)), n => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('');
  const r = { ...d, codigo, estado: canal ? 'porenviar' : 'prueba', tipo: p.tipo, hasta: sumarDias(d.fecha, diasDe(p) - 1), ...c, contacto: { ...d.contacto, correo: d.contacto.correo.trim().toLowerCase() } };
  localStorage.setItem('pruebas', JSON.stringify([...guardadas(), r].slice(-20)));
  return r;
}
function buscarReserva(codigo, correo) {
  const r = guardadas().find(r => r.codigo === codigo.trim().toUpperCase() && r.contacto.correo === correo.trim().toLowerCase());
  if (!r) throw Error('noexiste');
  return r;
}
function enlaceEnvio(r) {
  const p = paquete(r.paquete), sit = { residente: 'ciudadano o residente', visa: 'tiene visa', boleto: 'tiene boleto de salida', nose: 'necesita orientación' };
  const t = [`Solicitud de viaje ${r.codigo}`, `Paquete: ${p.nombre.es} (${TIPOS[r.tipo].es})`, `Fechas: ${r.fecha} a ${r.hasta}`,
    `Viajeros: ${r.viajeros.map(v => `${v.nombre} (${v.nacionalidad})`).join(', ')}`,
    r.extras.length && `Extras: ${r.extras.map(e => EXTRAS[e].es).join(', ')}`,
    r.situacion && `Situación migratoria: ${sit[r.situacion]}`,
    `Total en la web: US$ ${r.total}`, `Pago: ${r.pago === 'anticipo' ? 'anticipo de US$ ' + r.anticipo : 'total'}`,
    `Contacto: ${r.contacto.nombre}, ${r.contacto.correo}, ${r.contacto.telefono}`,
    r.comentario && `Comentario: ${r.comentario}`, r.idioma === 'ru' && 'Idioma: ruso'].filter(Boolean).join('\n');
  return CONFIG.whatsapp ? `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}` : `mailto:${CONFIG.correo}?subject=${encodeURIComponent('Solicitud de viaje ' + r.codigo)}&body=${encodeURIComponent(t)}`;
}
const errores = e => e.message === 'noexiste'
  ? L('No hay una solicitud con ese código y ese correo en este navegador.', 'В этом браузере нет заявки с таким кодом и почтой.')
  : L('Tu navegador no pudo guardar la solicitud. Prueba fuera del modo privado; tus datos siguen aquí.', 'Браузер не смог сохранить заявку. Попробуйте вне приватного режима: данные остались на странице.');

// ---------- páginas ----------
const paginas = {
  inicio() {
    const volar = portada($('#lana')), tipo = () => $('[name=tipo]:checked').value, origen = $('#origen'), fecha = $('#fecha');
    const t0 = q.get('tipo'); if (TIPOS[t0]) $(`[name=tipo][value=${t0}]`).checked = true;
    if (q.get('origen') === 'MOW') origen.value = 'MOW';
    limites(fecha); opcionesViajeros($('#viajeros'), 2);
    const pinta = () => {
      const t = tipo(); if (t !== 'idavuelta') origen.value = t === 'ida' ? 'LIM' : 'MOW';
      origen.disabled = t !== 'idavuelta'; volar(t);
      const f = fecha.value, n = +$('#viajeros').value, o = $('#orden').value;
      const l = PAQUETES.filter(p => p.tipo === t && p.origen === origen.value), libres = f ? l.filter(p => !problemaFecha(p, f)) : l;
      const val = p => cotizar(p, { fecha: f, viajeros: n }).porPersona;
      libres.sort((a, b) => o === 'precio' ? val(a) - val(b) : (a.noches - b.noches) * (o === 'corto' ? 1 : -1));
      $('#tituloPaquetes').textContent = t === 'idavuelta' ? (origen.value === 'LIM' ? L('Ida y vuelta desde Lima', 'Туда и обратно из Лимы') : L('Ida y vuelta desde Moscú', 'Туда и обратно из Москвы')) : t === 'ida' ? L('Paquetes de ida a Rusia', 'Пакеты в Россию, в одну сторону') : L('Paquetes de vuelta al Perú', 'Пакеты в Перу, в одну сторону');
      $('#notaPaquetes').textContent = !f ? L('Precio por persona en habitación doble, con vuelo.', 'Цена за человека в двухместном номере, с перелётом.')
        : libres.length ? L(`Precio por persona para salir el ${fechaLarga(f)}, con vuelo.`, `Цена за человека с перелётом, вылет ${fechaLarga(f)}.`) + (libres.length < l.length ? ' ' + motivo(l.find(p => problemaFecha(p, f)), f) : '')
        : l.length ? motivo(l[0], f) : '';
      const extra = `?viajeros=${n}${f && libres.length ? '&fecha=' + f : ''}`;
      fichas(libres, f, extra);
    };
    const ir = () => $('#paquetes').scrollIntoView();
    $$('[name=tipo], #origen, #fecha, #viajeros, #orden').forEach(e => e.onchange = pinta);
    $('#buscador').onsubmit = e => { e.preventDefault(); pinta(); ir(); medir('buscar_viaje', { tipo: tipo(), origen: origen.value, mes_salida: fecha.value.slice(0, 7) || 'sin fecha', viajeros: +$('#viajeros').value }); };
    $$('[data-ir]').forEach(b => b.onclick = () => { $(`[name=tipo][value=${b.dataset.ir}]`).checked = true; pinta(); ir(); });
    alCambiar.push(pinta);
    let u = null; try { u = JSON.parse(sacar('ultimo')); } catch {}
    const pu = u && paquete(u.id);
    if (pu) {
      const f = problemaFecha(pu, u.fecha) ? '' : u.fecha, n = nViajeros(u.viajeros), caja = $('#seguir');
      alCambiar.push(() => {
        caja.innerHTML = `<p><strong>${L('Sigue donde quedaste:', 'Вы смотрели:')}</strong> ${T(pu.nombre)}${f ? ', ' + fechaLarga(f) : ''}, ${personas(n)}</p><a class="boton" href="${base}paquete/${pu.id}/?viajeros=${n}${f ? '&fecha=' + f : ''}">${L('Ver el viaje', 'Открыть')}</a><button class="quitar" type="button">${L('Quitar', 'Убрать')}</button>`;
        caja.querySelector('button').onclick = () => { try { localStorage.removeItem('ultimo'); } catch {} caja.remove(); };
      });
      caja.hidden = false;
    }
  },

  paquete() {
    const p = paquete(idPaquete); medir('ver_paquete', { paquete: idPaquete, tipo: p.tipo }); let f = q.get('fecha') || '', n = nViajeros(q.get('viajeros'));
    const si = () => [
      p.tipo === 'idavuelta' ? L('Vuelo de ida y vuelta con escala', 'Перелёт туда и обратно с пересадкой') : L('Vuelo de un tramo con escala', 'Перелёт в одну сторону с пересадкой'),
      p.maletas ? L('Dos maletas de 23 kg y equipaje de mano', 'Два места багажа по 23 кг и ручная кладь') : L('Una maleta de 23 kg y equipaje de mano', 'Одно место багажа 23 кг и ручная кладь'),
      p.noches ? L(`${noches(p.noches)} de hotel con desayuno`, `${noches(p.noches)} в отеле с завтраком`) : '',
      p.tipo === 'idavuelta' ? L('Traslados de aeropuerto en el destino', 'Трансферы из аэропорта и в аэропорт') : p.noches ? L('Traslado del aeropuerto al hotel', 'Трансфер из аэропорта в отель') : L('Traslados en Moscú y en Lima', 'Трансферы в Москве и в Лиме'),
      p.id === 'ida-estudiante' ? L('Chip local y un día de orientación en español', 'SIM-карта и ознакомительный день на испанском') : p.noches ? L('Las visitas y los transportes del programa', 'Экскурсии и переезды по программе') : '',
      L('Ayuda en español y ruso durante el viaje', 'Поддержка на испанском и русском языках'),
    ].filter(Boolean);
    const no = () => [
      p.tipo !== 'idavuelta' && L('Vuelo de regreso', 'Обратный перелёт'), L('Seguro de viaje', 'Туристическая страховка'),
      p.noches > 0 && L('Almuerzos y cenas que no estén en el programa', 'Обеды и ужины вне программы'), L('Visas de tránsito, si tu escala las pide', 'Транзитные визы, если они нужны'),
    ].filter(Boolean);
    const pinta = () => {
      document.title = `${T(p.nombre)} | Go to Russia`;
      const min = cotizar(p, { fecha: '', viajeros: 2 }).porPersona;
      $('#paquete').innerHTML = `<section class="cartel"><canvas id="esc" width="400" height="336" aria-hidden="true"></canvas><div><h1>${T(p.nombre)}</h1><p>${T(p.corto)}</p><p>${T(TIPOS[p.tipo])} · ${ruta(p)} · ${dias(diasDe(p))}${p.noches ? ' · ' + noches(p.noches) : ''}</p><p class="precio"><b>${usd(min)}</b><span>${L('por persona, desde', 'за человека, от')}</span></p><a class="boton claro" href="#cotiza">${L('Calcular mi viaje', 'Рассчитать поездку')}</a></div></section>
      <div class="banda dos"><div><h2>${L('Cuánto cuesta cada mes', 'Цены по месяцам')}</h2><div class="meses">${preciosPorMes(p).map(x => { const d = new Date(x.mes + '-01T00:00:00Z'), n = MESES(d.getUTCMonth() + 1), a = x.mes.slice(0, 4); return `<button type="button" data-mes="${x.mes}" ${x.fecha ? `data-fecha="${x.fecha}"` : 'disabled'} class="${x.alta ? 'alta' : ''}"><span>${n} ${a}</span><b>${x.fecha ? usd(x.precio) : L('Sin salidas', 'Нет выездов')}</b></button>`; }).join('')}</div><p class="suave">${L('Por persona, en habitación doble. En amarillo, temporada alta. Elige un mes y ajusta el día en el cálculo.', 'За человека в двухместном номере. Жёлтым отмечен высокий сезон. Выберите месяц и уточните день в расчёте.')}</p>
      <h2 style="margin-top:44px">${L('Día por día', 'По дням')}</h2>${p.dias.map(d => `<div class="dia"><b>${L(d.dia.includes('–') ? 'Días' : 'Día', d.dia.includes('–') ? 'Дни' : 'День')} ${d.dia}</b><p>${T(d)}</p></div>`).join('')}
      ${p.nota ? `<p class="nota" style="margin-top:18px">${T(p.nota)}</p>` : ''}
      <h2 style="margin-top:44px">${L('Qué incluye', 'Что входит')}</h2><ul class="incluye">${si().map(x => `<li>${x}</li>`).join('')}</ul>
      <h2>${L('Qué no incluye', 'Что не входит')}</h2><ul class="incluye no">${no().map(x => `<li>${x}</li>`).join('')}</ul></div>
      <aside class="resumen" id="cotiza"><h2>${L('Calcula tu viaje', 'Рассчитайте поездку')}</h2><label class="campo"><span>${L('Fecha de salida', 'Дата вылета')}</span><input type="date" id="k-fecha"></label><label class="campo"><span>${L('Viajeros', 'Путешественники')}</span><select id="k-n"></select></label><p class="error" id="k-e" role="alert"></p><div id="k-r" aria-live="polite"></div><button class="boton" id="k-ir">${L('Reservar', 'Забронировать')}</button><p class="suave" style="margin:12px 0 0">${L('No pagas hasta que confirmemos vuelo y hotel.', 'Оплата только после подтверждения рейса и отеля.')}</p></aside></div>`;
      escena($('#esc'), p.escena);
      const i = $('#k-fecha'), s = $('#k-n'); limites(i); i.value = f; opcionesViajeros(s, n);
      const calc = () => { f = i.value; n = +s.value; const e = f ? motivo(p, f) : ''; $('#k-e').textContent = e; i.setAttribute('aria-invalid', !!e);
        const c = cotizar(p, { fecha: e ? '' : f, viajeros: n }); guardar('ultimo', JSON.stringify({ id: p.id, fecha: e ? '' : f, viajeros: n }));
        $$('[data-mes]').forEach(b => b.setAttribute('aria-pressed', !e && f.startsWith(b.dataset.mes)));
        $('#k-r').innerHTML = desglose(c) + partes(c, e ? '' : f) + (f && !e ? `<p>${p.tipo === 'idavuelta' ? L('Regresas el', 'Возвращение:') : L('Termina el', 'Окончание:')} ${fechaLarga(sumarDias(f, diasDe(p) - 1))}.${c.alta ? ' ' + L('Es temporada alta (+12 %).', 'Высокий сезон (+12 %).') : ''}</p>` : ''); };
      $$('[data-fecha]').forEach(b => b.onclick = () => { i.value = b.dataset.fecha; calc(); $('#cotiza').scrollIntoView({ block: 'nearest' }); medir('elegir_mes', { paquete: p.id, mes_salida: b.dataset.mes }); });
      i.onchange = s.onchange = calc; if (f) calc(); else { calc(); $('#k-e').textContent = ''; }
      $('#k-ir').onclick = () => { const e = motivo(p, i.value); if (e) { $('#k-e').textContent = e; i.setAttribute('aria-invalid', true); i.focus(); return; } location.href = `${base}reservar/?paquete=${p.id}&fecha=${i.value}&viajeros=${s.value}`; };
    };
    alCambiar.push(pinta);
  },

  reservar() {
    const form = $('#reserva'), sel = $('#r-paquete'), fe = $('#r-fecha'), nv = $('#r-viajeros');
    let elegido = paquete(q.get('paquete'))?.id || 'dos-capitales', marcados = new Set();
    limites(fe); fe.value = q.get('fecha') || ''; opcionesViajeros(nv, nViajeros(q.get('viajeros')));
    const personasForm = () => $$('#r-lista .par').map(d => ({ nombre: d.querySelector('[data-n]').value.trim(), nacionalidad: d.querySelector('[data-p]').value.trim() }));
    const lista = () => { const prev = personasForm(); $('#r-lista').innerHTML = Array.from({ length: +nv.value }, (_, i) => `<div class="par"><label class="campo"><span>${L('Viajero', 'Путешественник')} ${i + 1}: ${L('nombre completo', 'полное имя')}</span><input id="v${i}-n" data-n required minlength="3" maxlength="100"></label><label class="campo"><span>${L('Nacionalidad', 'Гражданство')}</span><input id="v${i}-p" data-p required minlength="2" maxlength="60"></label></div>`).join(''); $$('#r-lista .par').forEach((d, i) => { if (prev[i]) { d.querySelector('[data-n]').value = prev[i].nombre; d.querySelector('[data-p]').value = prev[i].nacionalidad; } }); };
    const calc = () => {
      const p = paquete(elegido), e = fe.value ? motivo(p, fe.value) : '', c = cotizar(p, { fecha: e ? '' : fe.value, viajeros: +nv.value, extras: [...marcados] });
      $('#e-fecha').textContent = e; fe.setAttribute('aria-invalid', !!e);
      $('#r-situacion').hidden = $('#r-situacion').disabled = p.tipo === 'idavuelta';
      $('#p-anticipo').textContent = L(`30 % ahora (${usd(c.anticipo)}) y el saldo 30 días antes de salir`, `30 % (${usd(c.anticipo)}), остаток за 30 дней до вылета`);
      $('#p-total').textContent = L(`Todo de una vez (${usd(c.total)})`, `Вся сумма сразу (${usd(c.total)})`);
      $('#resumen').innerHTML = `<h2>${T(p.nombre)}</h2><p>${T(TIPOS[p.tipo])} · ${ruta(p)}<br>${fe.value && !e ? `${fechaLarga(fe.value)} – ${fechaLarga(sumarDias(fe.value, diasDe(p) - 1))}` : dias(diasDe(p))}</p>${desglose(c)}${c.alta ? `<p class="suave">${L('Incluye recargo de temporada alta.', 'С учётом высокого сезона.')}</p>` : ''}`;
    };
    const pinta = () => {
      sel.innerHTML = Object.keys(TIPOS).map(t => `<optgroup label="${T(TIPOS[t])}">${PAQUETES.filter(p => p.tipo === t).map(p => `<option value="${p.id}">${T(p.nombre)} (${ruta(p)})</option>`).join('')}</optgroup>`).join(''); sel.value = elegido;
      $('#r-extras').innerHTML = extrasDe(paquete(elegido)).map(k => [k, EXTRAS[k]]).map(([k, e]) => `<label><input type="checkbox" value="${k}" ${marcados.has(k) ? 'checked' : ''}><span>${T(e)}</span><span>+${usd(e.precio)}</span></label>`).join('') + `<p class="suave" style="margin:0">${L('Extras opcionales, precio por persona.', 'Дополнительно, цена за человека.')}</p>`;
      lista(); calc();
    };
    sel.onchange = () => { elegido = sel.value; marcados = new Set([...marcados].filter(e => extrasDe(paquete(elegido)).includes(e))); pinta(); }; fe.onchange = calc; nv.onchange = () => { lista(); calc(); };
    $('#r-extras').onchange = e => { e.target.checked ? marcados.add(e.target.value) : marcados.delete(e.target.value); calc(); };
    form.oninput = e => { if (e.target !== fe && e.target.checkValidity?.()) e.target.removeAttribute('aria-invalid'); };
    form.onsubmit = ev => {
      ev.preventDefault(); const err = $('#e-general'); err.textContent = '';
      const p = paquete(elegido), mf = motivo(p, fe.value); if (mf) { $('#e-fecha').textContent = mf; fe.setAttribute('aria-invalid', true); fe.focus(); return; }
      form.querySelectorAll('input').forEach(i => { if (i.type !== 'text' || i.value.trim()) return; i.value = ''; });
      const mal = [...form.elements].filter(e => e.willValidate && !e.checkValidity());
      if (mal.length) { mal.forEach(e => e.setAttribute('aria-invalid', true)); mal[0].focus(); const m = mal[0];
        err.textContent = m.name === 'acepta' ? L('Para enviar, acepta las condiciones.', 'Чтобы отправить заявку, примите условия.') : m.name === 'situacion' ? L('Elige tu situación en el país de destino.', 'Укажите ваш статус в стране прибытия.') : m.type === 'email' && m.value ? L('Revisa el correo: parece incompleto.', 'Проверьте адрес почты.') : L('Falta completar:', 'Заполните:') + ' ' + m.closest('label').querySelector('span').textContent; return; }
      const d = new FormData(form), b = form.querySelector('button.grande'); b.disabled = true;
      try {
        const datos = { paquete: elegido, fecha: fe.value, viajeros: personasForm(), extras: [...marcados], situacion: d.get('situacion'), contacto: { nombre: d.get('nombre'), correo: d.get('correo'), telefono: d.get('telefono') }, comentario: d.get('comentario'), pago: d.get('pago'), acepta: true, idioma };
        const { codigo } = crearReserva(datos);
        try { sessionStorage.setItem('recien', JSON.stringify({ codigo, correo: datos.contacto.correo })); } catch {}
        location.href = base + 'mi-viaje/';
      } catch (e) { err.textContent = errores(e); b.disabled = false; }
    };
    alCambiar.push(pinta);
  },

  'mi-viaje'() {
    let r = null, nueva = false;
    const estados = { prueba: ['Prueba, no enviada', 'Тест, не отправлено'], porenviar: ['Falta enviarla', 'Осталось отправить'] };
    const que = () => ({ prueba: L('Esta versión de la web es una muestra: tu solicitud quedó solo en este navegador y nadie la recibió.', 'Это демонстрационная версия: заявка сохранена только в этом браузере и никому не отправлена.'), porenviar: L('Todavía no la hemos recibido: pulsa el botón para enviárnosla. No pagas nada hasta que confirmemos.', 'Мы её ещё не получили: нажмите кнопку, чтобы отправить. Оплата только после подтверждения.') })[r.estado];
    const pinta = () => { if (!r) return; const p = paquete(r.paquete);
      $('#c-res').innerHTML = `<div class="boleto">${nueva ? `<h2>${r.estado === 'prueba' ? L('Así se verá tu reserva', 'Так будет выглядеть заявка') : L('Tu solicitud está lista', 'Ваша заявка готова')}</h2>` : ''}<p>${L('Código de viaje', 'Код поездки')}</p><p class="cifra">${esc(r.codigo)}</p><p><strong>${L(...estados[r.estado])}.</strong> ${que()}</p>
      <h3>${T(p.nombre)}</h3><p>${T(TIPOS[r.tipo])} · ${ruta(p)}<br>${fechaLarga(r.fecha)} – ${fechaLarga(r.hasta)}<br>${r.viajeros.map(v => esc(v.nombre)).join(', ')}</p>${desglose(r)}<p>${r.pago === 'anticipo' ? L(`Anticipo al confirmar: ${usd(r.anticipo)}`, `Предоплата после подтверждения: ${usd(r.anticipo)}`) : L('Elegiste pagar el total al confirmar.', 'Вы выбрали полную оплату после подтверждения.')}</p>${nueva && r.estado !== 'prueba' ? `<p>${L('Con el código y tu correo puedes volver a verla en este mismo navegador.', 'С кодом и почтой вы сможете открыть заявку в этом же браузере.')}</p>` : ''}<div class="acciones">${r.estado === 'porenviar' ? `<button class="boton" type="button" id="enviar">${CONFIG.whatsapp ? L('Enviar por WhatsApp', 'Отправить в WhatsApp') : L('Enviar por correo', 'Отправить по почте')}</button>` : ''}<button class="boton claro" type="button" id="imprimir">${L('Imprimir o guardar en PDF', 'Распечатать или сохранить PDF')}</button></div></div>`;
      $('#imprimir').onclick = () => print();
      // Es un botón y no un enlace: Google Analytics registra la dirección de los enlaces externos, y esta lleva los datos del cliente.
      if ($('#enviar')) $('#enviar').onclick = () => { medir('enviar_solicitud', { paquete: r.paquete, canal: CONFIG.whatsapp ? 'whatsapp' : 'correo' }); if (CONFIG.whatsapp) open(enlaceEnvio(r), '_blank', 'noopener'); else location.href = enlaceEnvio(r); }; };
    const buscar = (codigo, correo) => { $('#c-error').textContent = ''; try { r = buscarReserva(codigo, correo); pinta(); $('#c-res').focus(); } catch (e) { r = null; $('#c-res').innerHTML = ''; $('#c-error').textContent = errores(e); } };
    $('#consulta').onsubmit = e => { e.preventDefault(); nueva = false; buscar($('#c-codigo').value, $('#c-correo').value); };
    alCambiar.push(pinta);
    try { const n = JSON.parse(sessionStorage.getItem('recien')); if (n) { sessionStorage.removeItem('recien'); nueva = true; const h = guardadas().find(x => x.codigo === n.codigo); if (h) medir('solicitud_lista', { paquete: h.paquete, tipo: h.tipo, mes_salida: h.fecha.slice(0, 7), viajeros: h.viajeros.length, currency: 'USD', value: h.total }); $('#c-codigo').value = n.codigo; $('#c-correo').value = n.correo; buscar(n.codigo, n.correo); } } catch {}
  },

  reclamaciones() { $$('#reclamo input, #reclamo textarea, #reclamo button').forEach(e => { e.disabled = true; }); },
};

$('#aviso').hidden = !CONFIG.demo;
$('#empresa').textContent = [CONFIG.razonSocial, CONFIG.ruc && 'RUC ' + CONFIG.ruc, CONFIG.direccion, CONFIG.correo, CONFIG.whatsapp && 'WhatsApp +' + CONFIG.whatsapp].filter(Boolean).join(' · ');
paginas[pagina]?.();
if ($('[data-ids]')) { const l = $('#lista').dataset.ids.split(',').map(paquete); alCambiar.push(() => fichas(l)); escena($('.cartel canvas'), $('.cartel canvas').dataset.e); }
traducir();
