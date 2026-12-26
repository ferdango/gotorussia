# Go to Russia (React)

Web en React con Vite. Cada página sale como HTML completo y funciona en GitHub Pages. El cobro usa un servicio aparte, en `pagos/`, porque la llave secreta de Culqi no puede estar en una web pública.

- `npm install` y `npm run construir`: genera la web en `dist/`.
- `npm test`: prueba el servicio de cobro.
- Textos en `src/paginas/`. Paquetes, precios y ajustes en `src/catalogo.js`.
- Ciudades de solo vuelo en `src/vuelos.js`. No hay tarifas en línea: el cliente pide una cotización.

## Probar pagos sin dinero

    PAGO_AL_RESERVAR=1 CLAVE_EQUIPO=una-clave-de-20-letras npm run pagos
    VITE_PAGOS_URL=http://localhost:4390 VITE_CULQI_PUBLICA=simulada VITE_PAGO_AL_RESERVAR=1 npm run construir
    npx vite preview --port 4173

Abre http://localhost:4173/gotorussia/. Para crear un link: `/crear-link/`.

## Activar Culqi

1. En CulqiPanel, copia las llaves de prueba.
2. Publica `pagos/` en Cloudflare Workers y guarda como secretos `CULQI_LLAVE_SECRETA`, `LINK_SECRETO` (32 letras o más, al azar) y `CLAVE_EQUIPO` (20 o más).
3. En `src/catalogo.js` completa `pagos.url` y `pagos.llavePublica`.
4. Prueba con las tarjetas de prueba de Culqi: aprobada, rechazada y con verificación del banco. Revisa que pagar dos veces no cobre dos veces.
5. Pasa a las llaves reales y pon `demo` en `false`. Con `demo` en `true` el servicio rechaza la llave real.

`alReservar` (web) y `PAGO_AL_RESERVAR` (servicio) activan el pago al reservar. Déjalos apagados hasta tener precios y cupos reales. Los links funcionan sin ellos.

## Mi cuenta

Sin configurar, la cuenta vive solo en el navegador del cliente. Para que entre con su correo desde cualquier equipo:

1. Crea un proyecto de Supabase solo para esta web y ejecuta `cuentas/esquema.sql` en su editor SQL.
2. En Authentication, copia los correos de `cuentas/correos.md`. Cada uno envía un código, no un enlace.
3. En Authentication, activa la confirmación del correo, el cambio de correo con doble confirmación y la exigencia de la contraseña actual para cambiarla. Contraseña mínima: 8 caracteres. Código: 6 dígitos. Configura un correo de envío propio (SMTP): el de Supabase solo manda 2 por hora.
4. En `src/catalogo.js` completa `cuentas.url` y `cuentas.llavePublica` con la llave publicable (`sb_publishable_...`), nunca la secreta.
5. Prueba con dos correos distintos: registro, ingreso con contraseña y con código, contraseña olvidada, cambio de contraseña y de correo, cierre de las demás sesiones y borrado.

El equipo cambia el estado de cada viaje en la tabla `viajes`: `guardada`, `revision`, `confirmada`, `pagada` o `cancelada`.

Google y Facebook aparecen en la ventana de ingreso solo como muestra (`REDES` en `src/paginas/Acceso.jsx`). Al conectar las cuentas se ocultan hasta darlos de alta en Supabase y programar su ingreso.

Para probar sin Supabase: `VITE_CUENTAS_URL=simulada VITE_CUENTAS_LLAVE=x npm run construir` (código 123456).
