# Go to Russia

Web de paquetes de viaje entre Perú y Rusia: ida, vuelta o ida y vuelta. En español y ruso.

Vista de prueba: https://ferdango.github.io/gotorussia/

## Dos formas de usarla

| | GitHub Pages | Servidor Node |
|---|---|---|
| Catálogo, precios y calculadora | Sí | Sí |
| Recibir reservas y reclamos | No, solo muestra cómo sería | Sí |
| Panel de reservas (`/panel`) | No | Sí |

## Servidor

Necesita Node 20 o superior y no usa dependencias.

```bash
npm start
```

Abre http://localhost:4321. La primera vez crea `.env` con la clave del panel (`ADMIN_KEY`). Las reservas se guardan en `data/`. Ninguno de los dos se sube al repositorio. En un hosting define `HOST=0.0.0.0` y `PORT`, y usa HTTPS.

## Cambiar contenido

- Paquetes, precios, extras, WhatsApp, correo y RUC: `public/js/catalogo.js`.
- Textos de las páginas: `pages/`. El ruso va en el atributo `data-ru`.
- Después de cada cambio, `npm run construir` regenera las páginas de GitHub Pages. No edites a mano `index.html`, `paquete/`, `reservar/` ni las demás carpetas generadas.

`npm test` revisa precios, fechas, reservas y que no se expongan archivos privados.
