// Solo vuelos: ciudades y reglas. No hay tarifas en línea: el cliente pide una cotización y Go to Russia responde con el precio.
import { fechaMaxima, hoyLocal, sumarDias } from './catalogo.js';

export const DIAS_MINIMOS_VUELO = 3;
export const MAX_PASAJEROS = 9;
const c = (id, es, ru) => ({ id, es, ru });

export const SALIDAS = [c('LIM', 'Lima', 'Лима'), c('AQP', 'Arequipa', 'Арекипа'), c('CUZ', 'Cusco', 'Куско'), c('TRU', 'Trujillo', 'Трухильо'), c('CIX', 'Chiclayo', 'Чиклайо'), c('PIU', 'Piura', 'Пьюра'),
  c('IQT', 'Iquitos', 'Икитос'), c('TPP', 'Tarapoto', 'Тарапото'), c('PCL', 'Pucallpa', 'Пукальпа'), c('JUL', 'Juliaca', 'Хульяка'), c('TCQ', 'Tacna', 'Такна')];

// Revisado el 23 de diciembre de 2026. Fuera de la lista: ciudades con el aeropuerto cerrado o sin confirmar (Rostov, Vorónezh, Bélgorod, Briansk, Anapa, Elistá). Se atienden con «otra ciudad».
export const REGIONES = [
  { id: 'noroeste', es: 'Moscú y noroeste', ru: 'Москва и северо-запад', ciudades: [c('MOW', 'Moscú', 'Москва'), c('LED', 'San Petersburgo', 'Санкт-Петербург'), c('KGD', 'Kaliningrado', 'Калининград'), c('MMK', 'Múrmansk', 'Мурманск'), c('ARH', 'Arjánguelsk', 'Архангельск')] },
  { id: 'volga', es: 'Volga', ru: 'Поволжье', ciudades: [c('KZN', 'Kazán', 'Казань'), c('GOJ', 'Nizhni Nóvgorod', 'Нижний Новгород'), c('KUF', 'Samara', 'Самара'), c('UFA', 'Ufá', 'Уфа'), c('GSV', 'Sarátov', 'Саратов'), c('VOG', 'Volgogrado', 'Волгоград')] },
  { id: 'sur', es: 'Sur y Cáucaso', ru: 'Юг и Кавказ', ciudades: [c('AER', 'Sochi', 'Сочи'), c('KRR', 'Krasnodar', 'Краснодар'), c('MRV', 'Mineralnie Vodi', 'Минеральные Воды'), c('MCX', 'Majachkalá', 'Махачкала'), c('ASF', 'Astracán', 'Астрахань')] },
  { id: 'siberia', es: 'Urales y Siberia', ru: 'Урал и Сибирь', ciudades: [c('SVX', 'Ekaterimburgo', 'Екатеринбург'), c('PEE', 'Perm', 'Пермь'), c('CEK', 'Cheliábinsk', 'Челябинск'), c('TJM', 'Tiumén', 'Тюмень'), c('OMS', 'Omsk', 'Омск'), c('OVB', 'Novosibirsk', 'Новосибирск'), c('TOF', 'Tomsk', 'Томск'), c('KJA', 'Krasnoyarsk', 'Красноярск'), c('IKT', 'Irkutsk (lago Baikal)', 'Иркутск (Байкал)')] },
  { id: 'oriente', es: 'Lejano Oriente', ru: 'Дальний Восток', ciudades: [c('YKS', 'Yakutsk', 'Якутск'), c('KHV', 'Jabárovsk', 'Хабаровск'), c('VVO', 'Vladivostok', 'Владивосток'), c('UUS', 'Yuzhno-Sajalinsk', 'Южно-Сахалинск'), c('PKC', 'Petropávlovsk-Kamchatski', 'Петропавловск-Камчатский')] },
];
export const OTRA = 'otra';
export const EQUIPAJES = { mano: { es: 'Solo equipaje de mano', ru: 'Только ручная кладь' }, una: { es: 'Una maleta por persona', ru: 'Один чемодан на человека' }, dos: { es: 'Dos maletas por persona', ru: 'Два чемодана на человека' } };

export const salida = id => SALIDAS.find(x => x.id === id);
export const destino = id => REGIONES.flatMap(r => r.ciudades).find(x => x.id === id);
export const esSur = id => REGIONES.find(r => r.id === 'sur').ciudades.some(x => x.id === id);
export const vueloMinimo = () => sumarDias(hoyLocal(), DIAS_MINIMOS_VUELO);
export const diasEntre = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/** Primer problema de la búsqueda, o null: 'destino' | 'ida' | 'pronto' | 'lejos' | 'regreso' | 'orden' | 'bebes' | 'muchos' */
export function problemaVuelo({ tipo, a, ciudad, ida, regreso, adultos, ninos, bebes }) {
  if (a === OTRA ? !ciudad?.trim() : !destino(a)) return 'destino';
  if (!ida) return 'ida';
  if (ida < vueloMinimo()) return 'pronto';
  if (ida > fechaMaxima()) return 'lejos';
  if (tipo === 'idavuelta') { if (!regreso) return 'regreso'; if (regreso < ida) return 'orden'; if (regreso > fechaMaxima()) return 'lejos'; }
  if (bebes > adultos) return 'bebes';
  if (adultos + ninos > MAX_PASAJEROS) return 'muchos';
  return null;
}
