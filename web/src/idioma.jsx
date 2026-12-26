import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CONFIG, EXTRAS, TIPOS, fechaMinima, problemaFecha } from './catalogo.js';
import { guardar, parametro, sacar } from './base.js';

const Ctx = createContext(null);
export const useIdioma = () => useContext(Ctx);

function textos(idioma) {
  const ru = idioma === 'ru';
  const L = (es, r) => (ru ? r : es), T = o => o[idioma];
  const usd = n => 'US$ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ru ? '\u00a0' : ',');
  const fechaLarga = s => new Intl.DateTimeFormat(ru ? 'ru' : 'es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(s + 'T00:00:00Z'));
  const mes = m => new Intl.DateTimeFormat(ru ? 'ru' : 'es', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(2026, m - 1, 1)));
  const plural = (n, es1, es2, r1, r2, r5) => {
    if (!ru) return `${n} ${n === 1 ? es1 : es2}`;
    const a = n % 10, b = n % 100;
    return `${n} ${a === 1 && b !== 11 ? r1 : a > 1 && a < 5 && (b < 12 || b > 14) ? r2 : r5}`;
  };
  const lima = L('Lima', 'Лима'), moscu = L('Moscú', 'Москва');
  return {
    idioma, L, T, usd, fechaLarga, mes,
    dias: n => plural(n, 'día', 'días', 'день', 'дня', 'дней'),
    noches: n => plural(n, 'noche', 'noches', 'ночь', 'ночи', 'ночей'),
    personas: n => plural(n, 'viajero', 'viajeros', 'путешественник', 'путешественника', 'путешественников'),
    ruta: p => { const [a, b] = p.origen === 'LIM' ? [lima, moscu] : [moscu, lima]; return `${a} ${p.tipo === 'idavuelta' ? '⇄' : '→'} ${b}`; },
    tipo: t => T(TIPOS[t]),
    /** Por qué no sirve una fecha, en palabras. Vacío si sirve. */
    motivo: (p, f) => ({
      formato: () => L('Elige una fecha de salida.', 'Выберите дату вылета.'),
      pronto: () => L(`Necesitamos al menos ${CONFIG.diasMinimos} días para organizar el viaje. La primera fecha es el ${fechaLarga(fechaMinima())}.`, `На подготовку нужно не менее ${CONFIG.diasMinimos} дней. Ближайшая дата: ${fechaLarga(fechaMinima())}.`),
      lejos: () => L('Todavía no vendemos fechas tan lejanas.', 'Так далеко бронирование ещё не открыто.'),
      mes: () => L(`Este viaje sale de ${mes(p.meses[0])} a ${mes(p.meses.at(-1))}.`, `Сезон этого тура: ${mes(p.meses[0])} — ${mes(p.meses.at(-1))}.`),
    }[problemaFecha(p, f)]?.() || ''),
    linea: l => ({ base: `${plural(l.cantidad, 'viajero', 'viajeros', 'путешественник', 'путешественника', 'путешественников')} × ${usd(l.unitario)}`, individual: L('Una habitación individual', 'Одноместный номер') })[l.clave] || `${T(EXTRAS[l.clave])} × ${l.cantidad}`,
  };
}

/** La primera pintura usa el idioma de la página, igual que el HTML generado; después se aplica la preferencia del visitante. */
export function Idioma({ inicial, children }) {
  const [idioma, poner] = useState(inicial);
  const [listo, setListo] = useState(false);   // true cuando ya se puede usar la fecha de hoy y lo guardado en el navegador
  useEffect(() => {
    const vale = i => (['es', 'ru'].includes(i) ? i : null);
    if (vale(parametro('lang'))) guardar('idioma', parametro('lang'));   // sigue igual en la página siguiente
    poner(vale(parametro('lang')) || vale(sacar('idioma')) || (inicial === 'ru' || navigator.language?.startsWith('ru') ? 'ru' : 'es'));
    setListo(true);
  }, []);
  useEffect(() => { document.documentElement.lang = idioma; }, [idioma]);
  const valor = useMemo(() => ({ ...textos(idioma), listo, elegir: i => { guardar('idioma', i); poner(i); } }), [idioma, listo]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}
