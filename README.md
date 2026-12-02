# Portfolio — Isaac González

Portafolio personal de **Isaac González**, desarrollador **Full-Stack & Backend**. Sitio estático con identidad visual inspirada en **Mega Man X**, construido con HTML, CSS y JavaScript vanilla (ES Modules), sin frameworks ni proceso de build.

**Idioma por defecto:** inglés (`en`). El navbar permite cambiar a español (`es`) sin recargar la página.

---

## Demo

- **Sitio publicado (GitHub Pages):** <https://isaacadev.github.io/portfolio/>
- **Repositorio:** <https://github.com/IsaacA-Dev/portfolio>

---

## Stack

| Área | Tecnología |
| --- | --- |
| Estructura | HTML5 semántico |
| Estilos | CSS3: variables, grid, flexbox, `clamp()` y media queries |
| Lógica | JavaScript ES Modules, sin dependencias instalables |
| Iconos | Font Awesome 5.13.0 local (`css/fontawesome`) |
| Tipografía | `MegaManFont` (`assets/fonts/mega-man-x.otf`) |
| Recursos | GIFs, foto y previews locales en `assets/` |

No hay `package.json`, `node_modules` ni compilación. El sitio se sirve tal cual.

---

## Estructura

```text
portfolio/
├── index.html                      # Entrada, meta tags, CSS y arranque JS
├── README.md
├── .nojekyll                       # Evita el procesamiento de Jekyll en GitHub Pages
├── assets/
│   ├── cv/
│   │   └── Isaac_Gonzalez_CV.pdf   # CV descargable (generado desde el portafolio)
│   ├── fonts/mega-man-x.otf
│   ├── img/
│   │   ├── isaac.jpeg
│   │   ├── favicon.svg
│   │   ├── og-preview.png          # Imagen 1200×630 para LinkedIn/Open Graph
│   │   ├── MegaManX2.gif
│   │   ├── Zero.gif
│   │   └── projects/
│   │       ├── fynz.svg            # Preview placeholder
│   │       ├── fiskey.svg          # Preview placeholder
│   │       └── booksmart.svg       # Preview placeholder
│   └── notes/colors.txt            # Notas de una paleta anterior (no se usa)
├── components/
│   ├── data.js                     # Perfil, textos ES/EN, proyectos y skills
│   └── main/
│       ├── navbar/                 # navbar.html · navbar.css · navbar.js
│       ├── home/                   # home.html · home.css · home.js
│       └── footer/                 # footer.html · footer.css · footer.js
├── css/
│   ├── styles.css                  # Reset, variables y estilos globales
│   ├── fontawesome/                # fontawesome.css · solid.css
│   └── webfonts/
└── js/
    ├── main.js                     # Inyecta layout y carga componentes
    ├── settings.js                 # Orden de carga de componentes
    ├── providers/components.js     # Loader de HTML + import() de módulos
    └── fontawesome/solid.js
```

---

## Ejecutar en local

El sitio usa `fetch` e `import()` dinámico, así que **debe servirse por HTTP**; abrir `index.html` con `file://` no funciona.

```bash
# Opción 1: Python
python3 -m http.server 8000

# Opción 2: Node.js
npx serve .
```

Abrir <http://localhost:8000>.

---

## Arquitectura

`index.html` solo contiene el `<head>` y un `<body>` vacío. `js/main.js` construye el layout y carga cada componente:

```text
DOMContentLoaded
  └── main.js inyecta:
        <header id="Navbar"> · <main id="Content"> · <footer id="Footer">
        │
        └── recorre settings.load.main:
              loadComponents({ parent, url })
                ├── fetch(`${url}/${archivo}.html`)  → inyecta HTML
                └── import(`${url}/${archivo}.js`)   → ejecuta init()
```

Puntos importantes:

- **`js/settings.js`** define qué componentes se cargan y en qué contenedor.
- **`js/providers/components.js`** resuelve rutas con `new URL(..., document.baseURI)`, por lo que funciona tanto en la raíz como en GitHub Pages bajo `/portfolio/`.
- Cada componente exporta `init()`. El loader lo ejecuta automáticamente.
- Los errores de red o de importación se registran en consola sin romper el resto de la página.
- Se añade un parámetro anti-caché a las peticiones de HTML y JS durante el desarrollo.

### Layout actual

```text
Navbar        → #welcome · #projects · #skills · #about + selector ES/EN
Home          → Hero, proyectos, skills y about
Footer        → GitHub · LinkedIn · Email
```

Los enlaces del navbar usan anclas reales y `scroll-margin-top` para compensar el header fijo.

---

## Contenido e idioma

Todo el contenido editable vive en `components/data.js`:

- `profile`: nombre, rol, email, GitHub, LinkedIn, CV y stack principal.
- `ui.en` / `ui.es`: textos de navegación, hero, secciones y footer.
- `about.en` / `about.es`: descripción personal.
- `projects`: los tres proyectos destacados.
- `skills`: habilidades agrupadas en `frontend`, `backend` y `devops`.
- `currentLanguage`: idioma activo (`"en"` por defecto).
- `changeLanguage(lang)`: cambia el idioma, actualiza `<html lang>` y emite el evento `languagechange`.

El navbar, home y footer escuchan `languagechange` y vuelven a renderizar su contenido, sin recargar.

Para cambiar el idioma por defecto, edita:

```js
export let currentLanguage = "en"; // o "es"
```

---

## Proyectos destacados

| Proyecto | Descripción | Stack | Enlaces |
| --- | --- | --- | --- |
| **Fynz** | Plataforma de finanzas personales: cuentas, transacciones, presupuestos y metas de ahorro. | React, TypeScript, Node.js, PostgreSQL | [Live](https://fynz-wheat.vercel.app) · [GitHub](https://github.com/IsaacA-Dev/Fynz) |
| **FisKey** | Gestión fiscal y contable para empresas mexicanas con CFDI 4.0. | TypeScript, React, PostgreSQL | Pendientes (`#`) |
| **Booksmart** | PWA y API para gestión de reservaciones y disponibilidad. | React PWA, Python, FastAPI, PostgreSQL | Pendientes (`#`) |

Cada tarjeta incluye:

- Imagen de vista previa (`project.image`).
- Problema que resuelve (`project.problem`).
- Arquitectura y stack (`project.architecture`).
- Chips de tecnologías (`project.stack`).
- Botones **Live Demo** y **GitHub** (`live_url`, `github_url`).

Los enlaces pendientes se renderizan deshabilitados y no navegan.

---

## Habilidades

Se muestran como badges limpios, sin porcentajes ni niveles numéricos:

- **Frontend:** TypeScript, React, Next.js, Angular, JavaScript, HTML5, CSS3, React Native.
- **Backend & Databases:** Node.js, Python, FastAPI, Django, C#, Java, PostgreSQL, MySQL, MongoDB.
- **DevOps & Testing:** Git, GitHub Actions, Docker, Linux, Jest, Postman.

Para editarlas, modifica `skills` en `components/data.js`; los títulos de categoría están en `ui.<idioma>.skills.categories`.

---

## GitHub Pages

El sitio está listo para publicarse desde la raíz del repositorio:

1. En GitHub, abre **Settings → Pages**.
2. En **Build and deployment**, selecciona **Deploy from a branch**.
3. Elige la rama `main` y la carpeta `/ (root)`.
4. Guarda. GitHub publicará en `https://isaacadev.github.io/portfolio/`.

El archivo `.nojekyll` evita que Jekyll procese el sitio. No se requiere GitHub Actions.

### Meta tags para LinkedIn

`index.html` incluye Open Graph y Twitter Card con:

- Título y descripción.
- Imagen `assets/img/og-preview.png` (1200×630).
- URL canónica `https://isaacadev.github.io/portfolio/`.

Si cambias de dominio o de nombre de repositorio, actualiza `og:url` y `og:image` en `index.html`.

---

## Verificación realizada

- Servidor local con `python3 -m http.server 8000`.
- Consola del navegador: **0 errores y 0 warnings**.
- Todas las peticiones locales: **200 OK** (HTML, CSS, JS, fuentes, imágenes, SVG y PDF).
- **375px:** sin desbordamiento horizontal (`scrollWidth === clientWidth`), menú hamburguesa funcional, tarjetas a ancho completo y tipografía legible.
- **768px y 1440px:** sin desbordamiento; navbar de escritorio y grid de proyectos correctos.
- Cambio ES/EN probado en navegador: actualiza títulos, navbar, hero, proyectos, skills, about, footer y `<html lang>`.
- Enlaces de navbar probados: desplazan a `#welcome`, `#projects`, `#skills` y `#about` con offset del header.
- Enlaces pendientes (`#`) probados: no mueven el scroll ni cambian el hash.
- CV y previews verificados por HTTP (`application/pdf` e `image/svg+xml`).

---

## Pendientes para completar antes de difundir

1. **Reemplazar las imágenes de preview** por capturas reales de cada proyecto:
   - `assets/img/projects/fynz.svg`
   - `assets/img/projects/fiskey.svg`
   - `assets/img/projects/booksmart.svg`

   Recomendado: capturas 1600×900 en PNG/JPG. Actualiza `image` en `components/data.js` si cambias la extensión.

2. **Agregar URLs de FisKey y Booksmart** en `components/data.js`:
   - `live_url` y `github_url` de FisKey (hoy `#`).
   - `live_url` y `github_url` de Booksmart (hoy `#`).

3. **Reemplazar el CV** `assets/cv/Isaac_Gonzalez_CV.pdf` por la versión final. El PDF actual se generó a partir de los datos del portafolio y sirve como base.

4. **Confirmar el perfil de GitHub.** Se usó `https://github.com/IsaacA-Dev` (dueño del repo y de los proyectos Fynz). Si el perfil principal es `isaacabdiel`, cambia `profile.github` en `components/data.js`.

5. **Confirmar el correo de contacto.** Se usó `isaaca.devnet@gmail.com` (visible en el historial de commits). Si prefieres otro, actualiza `profile.email`.

6. **Añadir métricas de impacto** si las tienes (usuarios, transacciones, tiempo ahorrado, uptime). Hoy las descripciones explican el problema y la arquitectura, pero no incluyen números.

---

## Agregar un componente

1. Crea `components/main/<nombre>/` con `<nombre>.html`, `<nombre>.css` y `<nombre>.js`.
2. Exporta `init()` desde el JS.
3. Añade el contenedor con `id` en `js/main.js` (o reutiliza uno).
4. Registra el componente en `js/settings.js`:

```js
{
  parent: "MiContenedor",
  url: "components/main/mi-componente",
}
```

5. Enlaza su CSS desde `index.html`.

---

Proyecto personal de [Isaac González](https://github.com/IsaacA-Dev).
