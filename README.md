# Go to Russia

> **La web publicada sale de [`web/`](web/README.md) (React).** Cada cambio en `master` la prueba y la publica sola. Los demás archivos de esta carpeta son de la versión anterior.

Web estática de paquetes de viaje entre Perú y Rusia: ida, vuelta o ida y vuelta. En español y ruso.

https://ferdango.github.io/gotorussia/

## Cómo llegan las solicitudes

La web no tiene servidor. El cliente arma su solicitud y la envía por WhatsApp o correo con un botón. Para activarlo, completa `whatsapp` o `correo` en `public/js/catalogo.js`. Si los dos están vacíos, la web muestra la reserva como una prueba que nadie recibe.

## Cambiar contenido

- Paquetes, precios, extras y datos de la empresa: `public/js/catalogo.js`.
- Textos: `pages/`. El ruso va en el atributo `data-ru`.
- Páginas para buscadores: `viajar-a-rusia-desde-lima`, `estudiar-en-rusia` y `tury-v-peru` (sale en ruso). Google no las mostrará mientras `demo` sea `true`.
- Después de cada cambio ejecuta `npm run construir` (Node 20 o superior). No edites a mano `index.html`, `paquete/`, `reservar/` ni las demás carpetas generadas.

## Medición

Pon el ID de Google Analytics 4 en `analitica`, dentro de `public/js/catalogo.js`. Con el campo vacío no se carga nada. Con ID, la web pide permiso antes de medir.

Eventos: `buscar_viaje`, `ver_paquete`, `elegir_mes`, `solicitud_lista`, `enviar_solicitud`. Para ver sus datos (`paquete`, `tipo`, `origen`, `mes_salida`, `viajeros`, `canal`) en los informes, créalos como dimensiones personalizadas en Google Analytics.
