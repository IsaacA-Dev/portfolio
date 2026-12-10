# SCOPE — Sprint 4: capturas reales y cierre de copy

Estado de partida: Sprint 3.5 deja el Boss Select con una sola vista en desktop, índice editorial abierto, visor atmosférico con glow y un panel con `valor + rol/estado + highlights + stack ligero`. Los previews actuales son placeholders SVG (`1200 × 675`, 16:9) en `assets/img/projects/`.

## Objetivo

Sustituir los cuatro placeholders por capturas reales de interfaz, con copy final por proyecto, sin tocar la arquitectura de componentes ni el pipeline WebGL. El cargador de `js/webgl/stage.js` ya acepta `.svg`, `.png` y `.webp` y aplica `cover` centrado, por lo que el cambio debe ser solo de assets + `components/data.js` + cache-busting.

## Backlog de capturas

Formato recomendado para las cuatro: **WebP, ~1600 px de ancho, 16:9 o 16:10, calidad 80–86, < 450 KB**. Si una captura es 16:10, el visor 16:9 la recorta en `cover`; encuadra la UI importante dentro del 16:9 seguro. Mantener los SVG actuales como fallback hasta aprobar las capturas.

| Proyecto | Archivo actual | Captura objetivo | Qué debe mostrar | Copy a cerrar |
|---|---|---|---|---|
| Fynz + Fynz-SRV | `assets/img/projects/fynz.svg` | `assets/img/projects/fynz.webp` | Dashboard de finanzas personales: balance, movimientos y presupuesto; si se incluye API, una vista de docs/OpenAPI legible. | `value`, `role`, `description` y 2 highlights con resultado medible (13 RPCs, 17 test files, CI/CD). |
| FisKey + FisKey License Service | `assets/img/projects/fiskey.svg` | `assets/img/projects/fiskey.webp` | Vista principal de la app de escritorio con CFDI 4.0, cálculo/cierre mensual o licencia offline. | `value`, `role`, `description` y 2 highlights (82 tests, Ed25519/offline, Docker distroless). |
| ByYourOrders | `assets/img/projects/byyourorders.svg` | `assets/img/projects/byyourorders.webp` | Órdenes de manufactura, materiales/modelos y roles en una vista operativa; evitar datos sensibles. | `value`, `role`, `description` y 2 highlights (18 tablas, JWT/roles, Kubernetes). |
| Booksmart | `assets/img/projects/booksmart.svg` | `assets/img/projects/booksmart.webp` | PWA de reservas: disponibilidad, cita y experiencia móvil/offline; o panel multi-tenant. | `value`, `role`, `description` y 2–3 highlights (PWA offline, FastAPI/MySQL, multi-tenant). |

## Reglas de captura

- UI real, sin mockups de dispositivo ni chrome del navegador.
- 16:9 o 16:10; composición centrada y legible al 50 %.
- Sin datos personales, tokens, correos, URLs privadas ni nombres de clientes.
- Contraste suficiente sobre el fondo oscuro del visor; evitar capturas casi blancas que rompan la lectura HUD.
- Una captura por proyecto; si se necesita detalle, priorizar la vista que explique el producto en < 3 segundos.
- Optimizar a WebP; conservar el PNG original fuera del repo o en `assets/img/projects/_source/` solo si el peso está controlado.

## Cambios de código previstos

1. En `components/data.js`, actualizar `image` por proyecto:
   - `assets/img/projects/fynz.webp`
   - `assets/img/projects/fiskey.webp`
   - `assets/img/projects/byyourorders.webp`
   - `assets/img/projects/booksmart.webp`
2. Revisar `value`, `role`, `description` y `achievements` con el copy final aprobado. Mantener `achievements` en 2–3 bullets y sin inventar métricas.
3. Subir el cache-busting de `components/data.js` y de la cadena de motion a `v12`.
4. No cambiar `stage.css`, `stage-select.js` ni `webgl/` salvo bug detectado en QA.

## Criterios de aceptación

- [ ] 1440 y 1024: una sola vista de proyectos, sin tarjetas duplicadas.
- [ ] 390: stage oculto, 4 tarjetas con las capturas nuevas y sin overflow.
- [ ] `prefers-reduced-motion`: stage oculto, tarjetas visibles, sin Three ni Lenis.
- [ ] Crossfade de 520 ms entre capturas y `dispose()` de prev/next en `languagechange` y `pagehide`.
- [ ] 60 FPS estables, DPR ≤ 1.5, 1 canvas/contexto.
- [ ] EN↔ES sin acentos en MegaManFont; textos body con acentos correctos.
- [ ] Sin errores de consola ni peticiones 404.
- [ ] Capturas con peso total razonable y sin CLS perceptible al cargar.

## Fuera de alcance

- Rehacer la escena WebGL o los shaders.
- Cambiar la retícula editorial de Skills o Projects.
- Añadir nuevas secciones o proyectos.
- Tocar `AGENTS.md` o el flujo de despliegue de GitHub Pages.
