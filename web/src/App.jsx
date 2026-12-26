import { CONFIG } from './catalogo.js';
import { base } from './base.js';
import { Idioma, useIdioma } from './idioma.jsx';
import { Permiso } from './medicion.jsx';
import { Inicio } from './paginas/Inicio.jsx';
import { Paquete } from './paginas/Paquete.jsx';
import { Reservar } from './paginas/Reservar.jsx';
import { MiViaje } from './paginas/MiViaje.jsx';
import { Ingresar, Recuperar, Registro, VentanaAcceso } from './paginas/Acceso.jsx';
import { enLinea, useCuenta } from './cuenta.js';
import { MiCuenta } from './paginas/MiCuenta.jsx';
import { Pagar } from './paginas/Pagar.jsx';
import { CrearLink } from './paginas/CrearLink.jsx';
import { Reclamaciones } from './paginas/Reclamaciones.jsx';
import { Cancelaciones, ComoComprar, Condiciones, Contacto, Nosotros, Preguntas, Privacidad } from './paginas/generales.jsx';
import { Paquetes } from './paginas/Paquetes.jsx';
import { Aviso } from './aviso.jsx';
import { Vuelos } from './paginas/Vuelos.jsx';
import { EstudiarRusia, NoExiste, RusiaDesdeLima, ViajesPeru } from './paginas/textos.jsx';

const PAGINAS = {
  '': Inicio, reservar: Reservar, 'mi-viaje': MiViaje, 'mi-cuenta': MiCuenta, ingresar: Ingresar, registro: Registro, recuperar: Recuperar, pagar: Pagar, 'crear-link': CrearLink, condiciones: Condiciones, reclamaciones: Reclamaciones,
  paquetes: Paquetes, vuelos: Vuelos, preguntas: Preguntas, 'como-comprar': ComoComprar, cancelaciones: Cancelaciones, nosotros: Nosotros, contacto: Contacto, privacidad: Privacidad,
  'viajar-a-rusia-desde-lima': RusiaDesdeLima, 'estudiar-en-rusia': EstudiarRusia, 'tury-v-peru': ViajesPeru,
};

function Cabecera({ ruta }) {
  const { L, idioma, elegir } = useIdioma(), cuenta = useCuenta(), entrar = enLinea && cuenta && !cuenta.correo, zona = { paquete: 'paquetes', reservar: 'paquetes', 'como-comprar': 'preguntas', cancelaciones: 'preguntas', 'mi-viaje': 'mi-cuenta', registro: 'ingresar', recuperar: 'ingresar' }[ruta.split('/')[0]] || ruta;
  const En = ({ a, children }) => <a href={`${base}${a}/`} aria-current={zona === a || (enLinea && a === 'mi-cuenta' && zona === 'ingresar') ? (ruta === a ? 'page' : 'true') : undefined}>{children}</a>;
  return <><a className="saltar" href="#contenido">{L('Ir al contenido', 'К содержанию')}</a>
    {CONFIG.demo && <p className="aviso">{L('Versión de prueba: precios referenciales y todavía no se cobra nada.', 'Тестовая версия: цены ориентировочные, оплата не принимается.')}</p>}
    <header className="cab">
      <a className="logo" href={base}><svg viewBox="0 0 9 9" aria-hidden="true"><path fill="currentColor" d="M3 0h3v2h1v1h2v3H7v1H6v2H3V7H2V6H0V3h2V2h1z" /><path fill="var(--rojo)" d="M4 1h1v3h3v1H5v3H4V5H1V4h3z" /></svg>Go to Russia</a>
      <nav aria-label="Principal">{En({ a: 'paquetes', children: L('Paquetes', 'Пакеты') })}{En({ a: 'vuelos', children: L('Vuelos', 'Билеты') })}{En({ a: 'preguntas', children: L('Ayuda', 'Помощь') })}{En({ a: 'contacto', children: L('Contacto', 'Контакты') })}{En({ a: entrar ? 'ingresar' : 'mi-cuenta', children: entrar ? L('Ingresar', 'Войти') : L('Mi cuenta', 'Кабинет') })}</nav>
      {!enLinea && <a className="entrada" href={base + 'ingresar/'} aria-current={zona === 'ingresar' ? 'true' : undefined}>{L('Ingresar', 'Войти')}</a>}
      <div className="idioma" role="group" aria-label="Idioma / Язык">{[['es', 'Español'], ['ru', 'Русский']].map(([i, n]) => <button key={i} lang={i} aria-label={n} aria-pressed={idioma === i} onClick={() => elegir(i)}>{i.toUpperCase()}</button>)}</div>
    </header></>;
}
function Pie() {
  const { L } = useIdioma();
  const grupos = [
    [L('Viajes', 'Поездки'), [['paquetes/', L('Todos los paquetes', 'Все пакеты')], ['vuelos/', L('Solo vuelos a Rusia', 'Авиабилеты в Россию')], ['viajar-a-rusia-desde-lima/', L('Viajar a Rusia desde Lima', 'Из Лимы в Россию')], ['estudiar-en-rusia/', L('Estudiar en Rusia', 'Учёба в России')], ['tury-v-peru/', L('Viajes al Perú desde Moscú', 'Туры в Перу из Москвы')]]],
    [L('Ayuda', 'Помощь'), [['como-comprar/', L('Cómo comprar y pagar', 'Как купить и оплатить')], ['cancelaciones/', L('Cambios y devoluciones', 'Изменения и возврат')], ['preguntas/', L('Ayuda y preguntas', 'Помощь и вопросы')], ['#antes', L('Antes de viajar', 'Перед поездкой')], ['mi-cuenta/', L('Mi cuenta', 'Мой кабинет')], ['mi-viaje/', L('Buscar mi viaje', 'Найти поездку')]]],
    [L('Empresa', 'Компания'), [['nosotros/', L('Quiénes somos', 'О нас')], ['contacto/', L('Contacto', 'Контакты')], ['condiciones/', L('Términos y condiciones', 'Условия')], ['privacidad/', L('Privacidad y cookies', 'Конфиденциальность')], ['reclamaciones/', L('Libro de reclamaciones', 'Книга жалоб')]]],
  ];
  return <footer className="pie"><div><p className="logo">Go to Russia</p><p>{L('Paquetes y vuelos entre Perú y Rusia.', 'Туры и авиабилеты между Перу и Россией.')}</p>
    <p>{[CONFIG.razonSocial, CONFIG.ruc && 'RUC ' + CONFIG.ruc, CONFIG.direccion, CONFIG.correo, CONFIG.whatsapp && 'WhatsApp +' + CONFIG.whatsapp].filter(Boolean).join(' · ')}</p></div>
    <nav aria-label="Pie">{grupos.map(([t, l]) => <div key={t}><h2>{t}</h2>{l.map(([u, n]) => <a key={u} href={base + u}>{n}</a>)}</div>)}</nav></footer>;
}

/** ruta: '' | 'reservar' | 'paquete/dos-capitales' ... */
export function App({ ruta, idioma }) {
  const id = ruta.startsWith('paquete/') && ruta.slice(8), P = PAGINAS[ruta] || NoExiste;
  return <Idioma inicial={idioma}><Cabecera ruta={ruta} /><main id="contenido">{id ? <Paquete id={id} /> : <P />}</main><Pie /><Aviso /><VentanaAcceso ruta={ruta} /><Permiso /></Idioma>;
}
