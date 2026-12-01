# Kamtali Travel · Instalación y puesta en marcha

## Incluye
- Sitio existente: Inicio y Nosotros.
- Catálogo mixto de viajes con filtros y carruseles por categoría.
- Ficha individual por viaje; contador solo para fechas confirmadas.
- Travel Shop con carrito local y cantidades.
- Panel privado basado en Supabase Auth (sin acceso demo inseguro).
- Esquema SQL y ejemplo de Edge Function para iniciar checkout en Mercado Pago.

## Vista previa
Abre `index.html` o `viajes.html` en un servidor estático local. Los viajes/productos de `demo-data.js` son únicamente datos de ejemplo. Para evitar restricciones del navegador, usa un servidor local (por ejemplo Live Server en VS Code).

## Conectar Supabase
1. Crea un proyecto en Supabase.
2. Abre SQL Editor y ejecuta `supabase-schema.sql`.
3. En Authentication, crea las cuentas de Meli y Mariano.
4. En `profiles`, asigna `role='admin'` a los UUID de ambos usuarios. Ejemplo: `insert into public.profiles(id,full_name,role) values ('UUID-DE-USUARIO','Meli','admin');` Repite para Mariano.
5. En Project Settings > API, copia Project URL y anon/publishable key a `config.js`. No uses la service role key en el navegador.
6. Crea un bucket `product-images` si deseas guardar fotos en Supabase Storage y configura políticas de Storage para administradores.
7. Carga registros reales de viajes y productos en las tablas `trips` y `products`. Para cada producto, completa un `slug` único que coincida con el identificador del carrito (por ejemplo `portapasaporte`, `etiqueta-para-maleta`).

## Mercado Pago (no habilitar cobros reales hasta terminar pruebas)
1. Despliega `supabase/functions/create-checkout/index.ts` como Edge Function (la configuración `supabase/config.toml` deja `verify_jwt=false` porque el checkout de invitado no requiere inicio de sesión). Para compras como invitado, configura la función para aceptar la llamada pública (sin exigir sesión de usuario) y antes de habilitarla públicamente, añade límites antiabuso/rate limiting y CAPTCHA; la función valida productos y precios en servidor. La verificación del webhook de pagos debe ser obligatoria antes de producción.
2. En Edge Function Secrets agrega `MERCADOPAGO_ACCESS_TOKEN` (credencial de prueba inicialmente), `SITE_URL` y, al implementar el webhook, `MERCADOPAGO_WEBHOOK_SECRET`. Supabase inyecta `SUPABASE_URL` y las claves de servidor disponibles al runtime; no intentes guardar manualmente secretos con prefijo `SUPABASE_`.
3. En `config.js`, define `CHECKOUT_FUNCTION_URL` con `https://TU-PROJECT-REF.supabase.co/functions/v1/create-checkout`. La `SUPABASE_URL` y la publishable/anon key van en el navegador; nunca pongas la service role/secret key ni el Access Token de Mercado Pago ahí.
4. El checkout valida los precios en la base de datos, crea una orden pendiente y solicita una preferencia a Mercado Pago.
5. **Pendiente obligatorio antes de producción:** implementar y validar un webhook firmado de Mercado Pago para actualizar `orders.status` únicamente tras verificar el pago en servidor. No marcar pedidos como pagados desde la página de retorno del navegador. También añadir idempotencia, control de inventario transaccional, cálculo de envío e impuestos si aplican.

## Seguridad y operación
- La anon key puede estar en `config.js`; las políticas RLS son obligatorias.
- Nunca publiques `SUPABASE_SERVICE_ROLE_KEY` ni `MERCADOPAGO_ACCESS_TOKEN` en JavaScript del navegador.
- Las cuentas administrativas deben tener contraseña robusta y MFA activado.
- La página de admin requiere sesión Supabase y rol admin en `profiles`.
- El prototipo de carrito usa localStorage; antes de producción conviene persistir carrito/checkout y validar stock en servidor.

## Lista de pruebas antes de publicar
- [ ] Navegación en móvil y escritorio.
- [ ] Filtros de categoría, búsqueda y presupuesto.
- [ ] Fichas individuales y slugs.
- [ ] Fecha probable sin contador; fecha confirmada con contador.
- [ ] Cupos y estado de publicación.
- [ ] Login, logout y permisos para Meli/Mariano; usuario no admin bloqueado por RLS.
- [ ] Crear/editar viajes y productos.
- [ ] Añadir, quitar y cambiar cantidades en carrito.
- [ ] Pago en sandbox de Mercado Pago.
- [ ] Webhook verificado, estados pending/paid/failed y orden duplicada.
- [ ] Confirmaciones, WhatsApp y políticas de cancelación/devolución.
- [ ] Prueba de stock simultáneo y seguridad RLS.

**Estado de esta entrega:** estructura y frontend funcional de demostración preparados; Supabase y Mercado Pago requieren credenciales y despliegue del propietario. No está listo para recibir cobros reales hasta completar webhook, pruebas y configuración.

## Actualización: carruseles y filtros
- `viajes.html` conserva el filtro general y las fichas individuales, y además presenta carruseles independientes para nacionales, internacionales, temáticos y cruceros.
- `shop.html` incorpora búsqueda por nombre, filtro por tipo de producto y filtro por tipo de viaje. Las etiquetas se configuran en cada tarjeta mediante `data-product-category` y `data-trip-types`.
- Si los productos se cargan dinámicamente desde Supabase, conviene añadir columnas `product_category` y `trip_types` a `products` y renderizar las mismas etiquetas en las tarjetas generadas por JavaScript.


## Importante: identificadores de Travel Shop
Los identificadores `data-product-id` de cada producto deben coincidir exactamente con `products.slug` en Supabase. El carrito envía esos slugs a la Edge Function, y la función vuelve a consultar el precio y el stock en la base de datos; nunca confíes en el precio enviado por el navegador. Los filtros visuales usan `data-product-category` y `data-trip-types`; al migrar el catálogo a registros dinámicos, usa las columnas `product_category` y `trip_types` añadidas al esquema.

## Nota de seguridad sobre Mercado Pago
La función `create-checkout` incluida crea preferencias y órdenes pendientes, pero el ZIP todavía no incluye un endpoint webhook que verifique la firma de Mercado Pago y consulte el pago en la API antes de cambiar una orden a `paid`. No habilites pagos reales hasta implementar ese webhook, idempotencia, control transaccional de inventario y pruebas completas.

## Página de contacto y contador de salidas

- La nueva página de contacto está en `contacto.html` y ya está enlazada desde la navegación principal.
- En `contacto.html`, sustituye los enlaces temporales `#facebook`, `#instagram` y `#tiktok` por las URL reales de los perfiles oficiales de Kamtali Travel.
- La fotografía de agentes es provisional; cambia el `src` de `.kt-agent-photo` por una fotografía propia cuando la tengan lista.
- El contador regresivo se activa únicamente cuando el viaje tiene `date_status = 'confirmada'` y una `departure_date` válida. Para fechas probables o por confirmar, no muestra una cuenta regresiva.
- En la página principal, el contador del grupo europeo está configurado provisionalmente para el 21 de diciembre de 2026. Revisa esa fecha si el calendario real del grupo cambia.
- El contador dinámico de `viajes.html` y `viaje.html` toma la fecha confirmada desde los datos del viaje; al administrar viajes, marca la fecha como confirmada y captura fecha y hora exactas para activarlo.


## Página de Experiencias

Se agregó `experiencias.html`, una página editorial para presentar la filosofía de los viajes grupales, fotografías de destinos y espacios para testimonios reales. La composición utiliza una portada dividida, una historia destacada, una galería asimétrica y una sección de voces viajeras; no es una cuadrícula de imágenes uniforme.

Las fotografías actuales son ilustrativas y se cargan desde Unsplash. Los módulos de opinión están señalados como espacios para testimonios reales: reemplázalos únicamente con comentarios auténticos y autorización de los viajeros. También puedes sustituir las imágenes por fotografías propias de los grupos.
