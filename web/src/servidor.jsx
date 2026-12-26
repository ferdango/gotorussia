import { renderToString } from 'react-dom/server';
import { App } from './App.jsx';
import { CONFIG, PAQUETES } from './catalogo.js';

const S = { reservar: ['Reservar', 'Solicita tu paquete de viaje entre Perú y Rusia.'], 'mi-viaje': ['Mi viaje', 'Consulta tu solicitud de viaje.'], 'mi-cuenta': ['Mi cuenta', 'Tus viajes, favoritos y viajeros guardados.'], ingresar: ['Ingresa a tu cuenta', 'Ingresa a tu cuenta de Go to Russia.'], registro: ['Crea tu cuenta', 'Crea tu cuenta de Go to Russia.'], recuperar: ['Recupera tu contraseña', 'Crea una contraseña nueva.'], pagar: ['Pagar tu viaje', 'Pago seguro de tu viaje.'], 'crear-link': ['Crear link de pago', 'Página del equipo.'],
  condiciones: ['Términos y condiciones', 'Reglas de reserva, precio y pago de Go to Russia.'], privacidad: ['Privacidad y cookies', 'Qué datos usa Go to Russia y cómo controlarlos.'],
  vuelos: ['Vuelos del Perú a Rusia: Moscú, San Petersburgo y más ciudades', 'Cotiza solo el vuelo del Perú a cualquier ciudad de Rusia, de ida o ida y vuelta.'],
  paquetes: ['Todos los paquetes entre Perú y Rusia', 'Paquetes con vuelo entre Perú y Rusia: solo ida, solo vuelta o ida y vuelta, desde Lima o Moscú.'], preguntas: ['Ayuda y preguntas frecuentes', 'Respuestas sobre precio, pago, visa, vuelos y cancelaciones.'],
  'como-comprar': ['Cómo comprar y pagar', 'Pasos para reservar tu viaje y formas de pago.'], cancelaciones: ['Cambios y devoluciones', 'Cuánto se devuelve si cancelas tu viaje.'], nosotros: ['Quiénes somos', 'Agencia dedicada a los viajes entre Perú y Rusia.'], contacto: ['Contacto', 'Escribe a Go to Russia.'], reclamaciones: ['Libro de reclamaciones', 'Registra un reclamo o una queja ante Go to Russia.'], 404: ['Página no encontrada', ''],
  'viajar-a-rusia-desde-lima': ['Viajar a Rusia desde Lima: paquetes con vuelo y hotel', 'Paquetes a Rusia desde Lima con vuelo, hotel y traslados. Precios por mes, visa para peruanos, dinero y qué ruta elegir.'],
  'estudiar-en-rusia': ['Viajar a estudiar en Rusia: vuelo de ida desde Lima', 'Vuelo de ida de Lima a Moscú para estudiantes, con dos maletas, hotel los primeros días y ayuda en español al llegar.'],
  'tury-v-peru': ['Туры в Перу из Москвы: Мачу-Пикчу с перелётом', 'Туры в Перу с перелётом из Москвы, отелем и трансферами: Лима, Куско, Мачу-Пикчу, Титикака. Цены по месяцам.', 'ru'] };
const OCULTAS = ['reservar', 'mi-viaje', 'mi-cuenta', 'ingresar', 'registro', 'recuperar', 'pagar', 'crear-link', '404'];

export const paginas = [
  { ruta: '', titulo: 'Go to Russia', desc: 'Paquetes entre Perú y Rusia con vuelo, hotel y traslados, y solo vuelos del Perú a toda Rusia.' },
  ...PAQUETES.map(p => ({ ruta: 'paquete/' + p.id, titulo: `${p.nombre.es} | Go to Russia`, desc: p.corto.es })),
  ...Object.entries(S).map(([ruta, [t, desc, idioma]]) => ({ ruta, titulo: `${t} | Go to Russia`, desc, idioma })),
].map(p => ({ idioma: 'es', ...p, robots: CONFIG.demo || OCULTAS.includes(p.ruta) ? 'noindex' : 'index,follow' }));
export const dibujar = p => renderToString(<App ruta={p.ruta} idioma={p.idioma} />);
