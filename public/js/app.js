import { CONFIG, TIPOS, EXTRAS, extrasDe, PAQUETES, paquete, diasDe, sumarDias, fechaMinima, fechaMaxima, problemaFecha, cotizar } from './catalogo.js';
import { escena, portada } from './tejido.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const { pagina, base, api: conApi, id: idPaquete } = document.body.dataset;
const q = new URLSearchParams(location.search);
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const sacar = k => { try { return localStorage.getItem(k); } catch { return null; } };
let idioma = ['es', 'ru'].includes(q.get('lang')) ? q.get('lang') : sacar('idioma') || (navigator.language?.startsWith('ru') ? 'ru' : 'es');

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

// ---------- API; en la versión estática guarda la prueba solo en este navegador ----------
async function api(ruta, datos) {
  if (conApi !== 'si') return simulado(ruta, datos);
  let r; try { r = await fetch(base + 'api/' + ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) }); } catch { throw Error('red'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'interno'); return j;
}
function simulado(ruta, d) {
  const l = JSON.parse(sacar('pruebas') || '[]');
  if (ruta === 'reservas') {
    const p = paquete(d.paquete), c = cotizar(p, { fecha: d.fecha, viajeros: d.viajeros.length, extras: d.extras });
    const codigo = 'DEMO-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), n => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[n % 31]).join('');
    l.push({ ...d, codigo, estado: 'prueba', tipo: p.tipo, hasta: sumarDias(d.fecha, diasDe(p) - 1), ...c, contacto: { ...d.contacto, correo: d.contacto.correo.trim().toLowerCase() } });
    localStorage.setItem('pruebas', JSON.stringify(l.slice(-20))); return { codigo };
  }
  const r = ruta === 'mi-viaje' && l.find(r => r.codigo === d.codigo.trim().toUpperCase() && r.contacto.correo === d.correo.trim().toLowerCase());
  if (!r) throw Error('noexiste'); return r;
}
const errores = e => ({ noexiste: L('No hay un viaje con ese código y ese correo.', 'Поездка с таким кодом и почтой не найдена.'), limite: L('Hiciste demasiados intentos. Prueba de nuevo en 10 minutos.', 'Слишком много попыток. Повторите через 10 минут.'), fecha: L('Esa fecha no está disponible. Elige otra.', 'Эта дата недоступна. Выберите другую.'), correo: L('Revisa el correo.', 'Проверьте адрес почты.'), viajeros: L('Completa el nombre y la nacionalidad de cada viajero.', 'Укажите имя и гражданство каждого путешественника.') })[e.message] || L('No pudimos enviarlo. Revisa tu conexión e inténtalo otra vez; tus datos siguen aquí.', 'Не удалось отправить. Проверьте соединение и повторите: данные сохранены на странице.');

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
      $('#lista').innerHTML = libres.map(p => `<a class="ficha" href="${base}paquete/${p.id}/${extra}"><canvas data-e="${p.escena}" width="400" height="336" aria-hidden="true"></canvas><div><h3>${T(p.nombre)}</h3><p class="meta">${ruta(p)} · ${dias(diasDe(p))}${p.noches ? ' · ' + noches(p.noches) : ''}</p><p>${T(p.corto)}</p><p class="precio"><b>${usd(val(p))}</b><span>${f ? L('por persona', 'за человека') : L('por persona, desde', 'за человека, от')}</span></p></div></a>`).join('');
      $$('#lista canvas').forEach(c => escena(c, c.dataset.e));
    };
    const ir = () => $('#paquetes').scrollIntoView();
    $$('[name=tipo], #origen, #fecha, #viajeros, #orden').forEach(e => e.onchange = pinta);
    $('#buscador').onsubmit = e => { e.preventDefault(); pinta(); ir(); };
    $$('[data-ir]').forEach(b => b.onclick = () => { $(`[name=tipo][value=${b.dataset.ir}]`).checked = true; pinta(); ir(); });
    alCambiar.push(pinta);
  },

  paquete() {
    const p = paquete(idPaquete); let f = q.get('fecha') || '', n = nViajeros(q.get('viajeros'));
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
      <div class="banda dos"><div><h2>${L('Día por día', 'По дням')}</h2>${p.dias.map(d => `<div class="dia"><b>${L(d.dia.includes('–') ? 'Días' : 'Día', d.dia.includes('–') ? 'Дни' : 'День')} ${d.dia}</b><p>${T(d)}</p></div>`).join('')}
      ${p.nota ? `<p class="nota" style="margin-top:18px">${T(p.nota)}</p>` : ''}
      <h2 style="margin-top:44px">${L('Qué incluye', 'Что входит')}</h2><ul class="incluye">${si().map(x => `<li>${x}</li>`).join('')}</ul>
      <h2>${L('Qué no incluye', 'Что не входит')}</h2><ul class="incluye no">${no().map(x => `<li>${x}</li>`).join('')}</ul></div>
      <aside class="resumen" id="cotiza"><h2>${L('Calcula tu viaje', 'Рассчитайте поездку')}</h2><label class="campo"><span>${L('Fecha de salida', 'Дата вылета')}</span><input type="date" id="k-fecha"></label><label class="campo"><span>${L('Viajeros', 'Путешественники')}</span><select id="k-n"></select></label><p class="error" id="k-e" role="alert"></p><div id="k-r" aria-live="polite"></div><button class="boton" id="k-ir">${L('Reservar', 'Забронировать')}</button><p class="suave" style="margin:12px 0 0">${L('No pagas hasta que confirmemos vuelo y hotel.', 'Оплата только после подтверждения рейса и отеля.')}</p></aside></div>`;
      escena($('#esc'), p.escena);
      const i = $('#k-fecha'), s = $('#k-n'); limites(i); i.value = f; opcionesViajeros(s, n);
      const calc = () => { f = i.value; n = +s.value; const e = f ? motivo(p, f) : ''; $('#k-e').textContent = e; i.setAttribute('aria-invalid', !!e);
        const c = cotizar(p, { fecha: e ? '' : f, viajeros: n }); $('#k-r').innerHTML = desglose(c) + (f && !e ? `<p>${p.tipo === 'idavuelta' ? L('Regresas el', 'Возвращение:') : L('Termina el', 'Окончание:')} ${fechaLarga(sumarDias(f, diasDe(p) - 1))}.${c.alta ? ' ' + L('Es temporada alta (+12 %).', 'Высокий сезон (+12 %).') : ''}</p>` : ''); };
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
    form.onsubmit = async ev => {
      ev.preventDefault(); const err = $('#e-general'); err.textContent = '';
      const p = paquete(elegido), mf = motivo(p, fe.value); if (mf) { $('#e-fecha').textContent = mf; fe.setAttribute('aria-invalid', true); fe.focus(); return; }
      form.querySelectorAll('input').forEach(i => { if (i.type !== 'text' || i.value.trim()) return; i.value = ''; });
      const mal = [...form.elements].filter(e => e.willValidate && !e.checkValidity());
      if (mal.length) { mal.forEach(e => e.setAttribute('aria-invalid', true)); mal[0].focus(); const m = mal[0];
        err.textContent = m.name === 'acepta' ? L('Para enviar, acepta las condiciones.', 'Чтобы отправить заявку, примите условия.') : m.name === 'situacion' ? L('Elige tu situación en el país de destino.', 'Укажите ваш статус в стране прибытия.') : m.type === 'email' && m.value ? L('Revisa el correo: parece incompleto.', 'Проверьте адрес почты.') : L('Falta completar:', 'Заполните:') + ' ' + m.closest('label').querySelector('span').textContent; return; }
      const d = new FormData(form), b = form.querySelector('button.grande'); b.disabled = true;
      try {
        const datos = { paquete: elegido, fecha: fe.value, viajeros: personasForm(), extras: [...marcados], situacion: d.get('situacion'), contacto: { nombre: d.get('nombre'), correo: d.get('correo'), telefono: d.get('telefono') }, comentario: d.get('comentario'), pago: d.get('pago'), acepta: true, idioma };
        const { codigo } = await api('reservas', datos);
        try { sessionStorage.setItem('recien', JSON.stringify({ codigo, correo: datos.contacto.correo })); } catch {}
        location.href = base + 'mi-viaje/';
      } catch (e) { err.textContent = errores(e); b.disabled = false; }
    };
    alCambiar.push(pinta);
  },

  'mi-viaje'() {
    let r = null, nueva = false;
    const estados = { prueba: ['Prueba, no enviada', 'Тест, не отправлено'], solicitada: ['Solicitud recibida', 'Заявка получена'], confirmada: ['Confirmada, lista para pagar', 'Подтверждена, ожидает оплаты'], pagada: ['Pagada', 'Оплачена'], cancelada: ['Cancelada', 'Отменена'] };
    const que = () => ({ prueba: L('Esta versión de la web es una muestra: tu solicitud quedó solo en este navegador y nadie la recibió.', 'Это демонстрационная версия: заявка сохранена только в этом браузере и никому не отправлена.'), solicitada: L('Estamos revisando vuelos y hotel. Todavía no tienes que pagar.', 'Мы проверяем рейсы и отель. Платить пока не нужно.'), confirmada: L('Tu vuelo y hotel están disponibles. Te enviaremos cómo pagar.', 'Рейс и отель доступны. Мы пришлём способ оплаты.'), pagada: L('Tu viaje está pagado.', 'Ваша поездка оплачена.'), cancelada: L('Esta reserva fue cancelada.', 'Эта заявка отменена.') })[r.estado];
    const pinta = () => { if (!r) return; const p = paquete(r.paquete);
      $('#c-res').innerHTML = `<div class="boleto">${nueva ? `<h2>${r.estado === 'prueba' ? L('Así se verá tu reserva', 'Так будет выглядеть заявка') : L('Recibimos tu solicitud', 'Мы получили вашу заявку')}</h2>` : ''}<p>${L('Código de viaje', 'Код поездки')}</p><p class="cifra">${esc(r.codigo)}</p><p><strong>${L(...estados[r.estado])}.</strong> ${que()}</p>
      <h3>${T(p.nombre)}</h3><p>${T(TIPOS[r.tipo])} · ${ruta(p)}<br>${fechaLarga(r.fecha)} – ${fechaLarga(r.hasta)}<br>${r.viajeros.map(v => esc(v.nombre)).join(', ')}</p>${desglose(r)}<p>${r.pago === 'anticipo' ? L(`Anticipo al confirmar: ${usd(r.anticipo)}`, `Предоплата после подтверждения: ${usd(r.anticipo)}`) : L('Elegiste pagar el total al confirmar.', 'Вы выбрали полную оплату после подтверждения.')}</p>${nueva && r.estado !== 'prueba' ? `<p>${L('Guarda el código: con él y tu correo puedes volver a esta página.', 'Сохраните код: с ним и почтой вы сможете вернуться на эту страницу.')}</p>` : ''}<button class="boton" type="button" id="imprimir">${L('Imprimir o guardar en PDF', 'Распечатать или сохранить PDF')}</button></div>`;
      $('#imprimir').onclick = () => print(); };
    const buscar = async (codigo, correo) => { $('#c-error').textContent = ''; try { r = await api('mi-viaje', { codigo, correo }); pinta(); $('#c-res').focus(); } catch (e) { r = null; $('#c-res').innerHTML = ''; $('#c-error').textContent = errores(e); } };
    $('#consulta').onsubmit = e => { e.preventDefault(); nueva = false; buscar($('#c-codigo').value, $('#c-correo').value); };
    alCambiar.push(pinta);
    try { const n = JSON.parse(sessionStorage.getItem('recien')); if (n) { sessionStorage.removeItem('recien'); nueva = true; $('#c-codigo').value = n.codigo; $('#c-correo').value = n.correo; buscar(n.codigo, n.correo); } } catch {}
  },

  reclamaciones() {
    const f = $('#reclamo');
    if (conApi !== 'si') { $('#l-estatico').hidden = false; f.querySelectorAll('input,textarea,button').forEach(e => e.disabled = true); return; }
    f.onsubmit = async e => { e.preventDefault(); const b = f.querySelector('button'); b.disabled = true; $('#l-error').textContent = '';
      try { const { codigo } = await api('reclamos', Object.fromEntries(new FormData(f))); f.hidden = true; $('#l-listo').innerHTML = `<div class="boleto"><p>Registramos tu caso con este código:</p><p class="cifra">${esc(codigo)}</p><p>Guárdalo como constancia.</p></div>`; $('#l-listo').focus(); } catch (x) { $('#l-error').textContent = errores(x); b.disabled = false; } };
  },

  panel() {
    let clave = '';
    const pedir = async (ruta, b) => { const r = await fetch(base + 'api/panel' + ruta, { method: b ? 'POST' : 'GET', headers: { 'x-clave': clave, ...(b && { 'Content-Type': 'application/json' }) }, body: b && JSON.stringify(b) }); if (!r.ok) throw Error(r.status === 401 ? 'La clave no es correcta.' : 'No se pudo completar. Inténtalo otra vez.'); return r.json(); };
    const SIT = { residente: 'Ciudadano o residente', visa: 'Tiene visa', boleto: 'Tiene boleto de salida', nose: 'Necesita orientación' };
    const cargar = async () => { const { reservas, reclamos } = await pedir('');
      $('#entrar').hidden = true;
      $('#p-datos').innerHTML = `<h2>${reservas.length} ${reservas.length === 1 ? 'reserva' : 'reservas'}</h2>` + (reservas.length ? `<div class="rueda"><table><thead><tr><th>Código</th><th>Paquete</th><th>Salida</th><th>Viajeros</th><th>Contacto</th><th>Total</th><th>Estado</th></tr></thead><tbody>${reservas.toReversed().map(r => `<tr><td>${esc(r.codigo)}</td><td>${esc(paquete(r.paquete)?.nombre.es || r.paquete)}${r.extras.length ? '<br>Extras: ' + r.extras.map(e => esc(EXTRAS[e]?.es || e)).join(', ') : ''}${r.situacion ? '<br>' + SIT[r.situacion] : ''}</td><td>${esc(r.fecha)}</td><td>${r.viajeros.map(v => esc(`${v.nombre} (${v.nacionalidad})`)).join('<br>')}</td><td>${esc(r.contacto.nombre)}<br>${esc(r.contacto.correo)}<br>${esc(r.contacto.telefono)}${r.comentario ? '<br><em>' + esc(r.comentario) + '</em>' : ''}</td><td>${usd(r.total)}<br>${r.pago === 'anticipo' ? 'Anticipo ' + usd(r.anticipo) : 'Pago total'}</td><td><select aria-label="Estado de ${esc(r.codigo)}" data-c="${esc(r.codigo)}">${['solicitada', 'confirmada', 'pagada', 'cancelada'].map(e => `<option ${e === r.estado ? 'selected' : ''}>${e}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>` : '<p>Cuando alguien envíe una solicitud aparecerá aquí.</p>')
        + `<h2>${reclamos.length} ${reclamos.length === 1 ? 'reclamo' : 'reclamos'}</h2>` + reclamos.toReversed().map(r => `<details><summary>${esc(r.codigo)} · ${esc(r.clase)} · ${esc(r.nombre)}</summary><p>${esc(r.detalle)}</p><p><strong>Pide:</strong> ${esc(r.pedido)}</p><p>${esc(r.correo)} · ${esc(r.telefono)} · ${esc(r.domicilio)}</p></details>`).join('');
      $$('[data-c]').forEach(s => s.onchange = async () => { try { await pedir('/estado', { codigo: s.dataset.c, estado: s.value }); $('#p-error').textContent = ''; } catch (e) { $('#p-error').textContent = e.message; cargar(); } }); };
    $('#entrar').onsubmit = async e => { e.preventDefault(); clave = $('#clave').value; $('#p-error').textContent = ''; try { await cargar(); } catch (x) { $('#p-error').textContent = x.message; } };
  },
};

$('#aviso').hidden = !CONFIG.demo;
$('#empresa').textContent = [CONFIG.razonSocial, CONFIG.ruc && 'RUC ' + CONFIG.ruc, CONFIG.direccion, CONFIG.correo, CONFIG.whatsapp && 'WhatsApp +' + CONFIG.whatsapp].filter(Boolean).join(' · ');
paginas[pagina]?.();
traducir();
