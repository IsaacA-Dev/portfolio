# Portfolio — Isaac Gonzalez

Portafolio personal de **Isaac Gonzalez**, **Full-Stack Software Engineer**. Sitio estático con identidad visual inspirada en **Mega Man X**, construido con HTML, CSS y JavaScript vanilla (ES Modules), sin frameworks ni proceso de build.

**Idioma por defecto:** inglés (`en`). El navbar permite cambiar a español (`es`) sin recargar la página.

---

## Demo

- **Sitio publicado (GitHub Pages):** <https://isaacadev.github.io/portfolio/>
- **Repositorio:** <https://github.com/IsaacA-Dev/portfolio>

---

## Sincronización con el CV oficial

Los datos de `components/data.js` se sincronizaron con los archivos más recientes del repositorio local `../cv`:

| Idioma | Fuente |
| --- | --- |
| Inglés | `cv-en.typ` (versión general) |
| Español | `cv-osa-fact.typ` |

Se verificaron automáticamente contra los `.typ`:

- Título profesional.
- Resumen profesional.
- Experiencia laboral: empresa, puesto, fechas, ubicación y logros.
- Educación e idiomas.
- Habilidades técnicas agrupadas.
- Descripciones, tecnologías y logros de **Fynz**, **FisKey** y **ByYourOrders**.
- Datos de contacto del encabezado: nombre, correo, teléfono y GitHub.

**Resultado de la verificación:** `0` diferencias en los textos comparados.

**Excepción editorial:** el detalle fiscal (CFDI 4.0: PUE/PPD/IVA) se mantiene únicamente en la tarjeta del proyecto **FisKey**; el resumen profesional y las habilidades generales no lo mencionan.

### PDF descargable

El botón **Download CV (PDF)** apunta a:

```text
assets/cv/Isaac_Gonzalez_CV.pdf
```

El PDF se compiló con Typst desde el CV general en inglés:

```bash
cd ../cv
typst compile cv-en.typ \
  ../portfolio/assets/cv/Isaac_Gonzalez_CV.pdf
```

Características: PDF válido, una página, metadatos y texto seleccionable.

### Contacto sincronizado

- **Nombre:** Isaac Gonzalez
- **Correo:** `isaaca.dev.net@gmail.com`
- **Teléfono:** `+52 664 311 8842`
- **GitHub:** <https://github.com/IsaacA-Dev>
- **LinkedIn:** <https://www.linkedin.com/in/isaac-gonzalez-dev/>

> El CV general en inglés (`cv-en.typ`) y el `.typ` en español más reciente usan `isaac-gonzalez-dev`. La variante `cv-neumo-en.typ` conserva el slug anterior.

---

## Stack

| Área | Tecnología |
| --- | --- |
| Estructura | HTML5 semántico |
| Estilos | CSS3: variables, grid, flexbox, `clamp()` y media queries |
| Lógica | JavaScript ES Modules, sin dependencias instalables |
| Iconos | Font Awesome 5.13.0 local (`css/fontawesome`) |
| Tipografía | `MegaManFont` (`assets/fonts/mega-man-x.otf`) |
| Recursos | GIFs, foto, previews y CV locales en `assets/` |

No hay `package.json`, `node_modules` ni compilación. El sitio se sirve tal cual.

---

## Estructura

```text
portfolio/
├── index.html                      # Entrada, meta tags, CSS y arranque JS
├── README.md
├── .nojekyll                       # Evita el procesamiento de Jekyll en GitHub Pages
├── assets/
│   ├── cv/Isaac_Gonzalez_CV.pdf    # CV oficial en inglés compilado con Typst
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
│   │       ├── byyourorders.svg    # Preview placeholder
│   │       └── booksmart.svg       # Preview placeholder
│   └── notes/colors.txt            # Notas de una paleta anterior (no se usa)
├── components/
│   ├── data.js                     # Perfil, CV, proyectos y skills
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

### Secciones actuales

```text
Navbar        → #welcome · #experience · #projects · #skills · #about + ES/EN
Home          → Hero · Experiencia · Proyectos · Habilidades · Sobre mí
Footer        → GitHub · LinkedIn · Correo · Teléfono
```

Los enlaces del navbar usan anclas reales y `scroll-margin-top` para compensar el header fijo.

---

## Contenido e idioma

Todo el contenido editable vive en `components/data.js`:

- `profile`: nombre, rol por idioma, correo, teléfono, ubicación, GitHub, LinkedIn, CV y stack principal.
- `summary`: resumen profesional exacto del CV, por idioma.
- `experience`: puestos, fechas, ubicación y logros, por idioma.
- `education` y `languages`: formación e idiomas del CV.
- `skills`: grupos de habilidades técnicas, por idioma.
- `projects`: proyectos destacados con descripción, stack, logros, imagen y enlaces.
- `ui.en` / `ui.es`: textos de navegación, hero, secciones y footer.
- `currentLanguage`: idioma activo (`"en"` por defecto).
- `changeLanguage(lang)`: cambia el idioma, actualiza `<html lang>` y emite el evento `languagechange`.

El navbar, home y footer escuchan `languagechange` y vuelven a renderizar su contenido, sin recargar.

Para cambiar el idioma por defecto, edita:

```js
export let currentLanguage = "en"; // o "es"
```

---

## Experiencia y educación

La sección **Experience** renderiza los dos puestos del CV:

| Empresa | Puesto | Fechas |
| --- | --- | --- |
| Atomic Digital Systems | Full-Stack Developer | Feb 2026 – Present |
| Rodinmex S. de R.L. de C.V. | Database Analyst Intern | Aug 2024 – Jan 2025 |

La sección **About** muestra el resumen profesional, la educación y los idiomas:

- **Educación:** B.Eng. in Multiplatform Software Development and Management — Universidad Tecnológica de Tijuana, Class of 2026.
- **Idiomas:** Spanish Native / English Intermediate (B1) — Technical & Written.

Todo el texto está también disponible en español con la versión más reciente del CV.

---

## Proyectos destacados

| Proyecto | Descripción | Stack | Enlaces |
| --- | --- | --- | --- |
| **Fynz + Fynz-SRV** | App de finanzas personales y API REST. | TypeScript, Next.js, React, Node.js, Fastify, PostgreSQL (Supabase), OpenAPI 3.0, Vercel, GitHub Actions | [Live Demo](https://fynz-wheat.vercel.app/demo) · [Full App](https://fynz-wheat.vercel.app/) · [GitHub](https://github.com/IsaacA-Dev/Fynz) |
| **FisKey + FisKey License Service** | App fiscal local-first y microservicio de licencias. | Rust, Tauri, SvelteKit, Go, gRPC, SQLite, PostgreSQL (Supabase), Docker, Fly.io, GitHub Actions | Privados — etiqueta `Private Repository` |
| **ByYourOrders** | Sistema de gestión de órdenes de manufactura. | Node.js, Express, Angular, MySQL, Docker, Kubernetes, Jenkins, Ansible | [GitHub](https://github.com/IsaacA-Dev/byo_project) |
| **Booksmart** | PWA y API para gestión de citas y reservas. | Angular 21, TypeScript, Python, FastAPI, MySQL, Docker, GitHub Actions | Privados — etiqueta `Private Repository` |

Cada tarjeta incluye:

- Imagen de vista previa (`project.image`).
- Descripción breve (`project.description`).
- Logros del CV (`project.achievements`).
- Chips de tecnologías (`project.stack`).
- Botones **Live Demo**, **Full App** y **GitHub** (`live_url`, `app_url`, `github_url`).

> **Booksmart** no aparece en el CV actual. Se conservó como proyecto adicional y sus datos se tomaron de `../booksmart_pwa` y `../booksmart_backend`. El CV lista **ByYourOrders**, que se añadió para que el portafolio refleje el CV completo.

Si un proyecto no tiene URL pública, se omite el botón correspondiente. Cuando no hay ni demo ni repositorio público, se muestra una etiqueta discreta **Private Repository** en lugar de botones muertos.

---

## Habilidades

Se muestran como badges limpios, sin porcentajes ni niveles numéricos. Los grupos coinciden con los del CV:

**Inglés**

- Core
- Testing & Quality
- Backend & Data
- Delivery
- AI-assisted development

**Español**

- Backend
- Bases de Datos
- Integración
- Calidad y Despliegue
- Frontend

Para editarlas, modifica `skills` en `components/data.js`.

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

- Título y descripción alineados al CV.
- Imagen `assets/img/og-preview.png` (1200×630).
- URL canónica `https://isaacadev.github.io/portfolio/`.

Si cambias de dominio o de nombre de repositorio, actualiza `og:url` y `og:image` en `index.html`.

---

## Verificación realizada

- CV compilado con Typst 0.15.1 (`cv-en.typ`), PDF de una página.
- Comparación automática contra `cv-en.typ` y `cv-osa-fact.typ`: **0 diferencias** en resumen, experiencia, educación, idiomas, skills y proyectos del CV.
- Servidor local con `python3 -m http.server 8000`.
- Consola del navegador: **0 errores y 0 warnings**.
- Todas las peticiones locales: **200 OK**.
- **375px:** sin desbordamiento horizontal, menú hamburguesa funcional y tarjetas a ancho completo.
- **768px y 1440px:** sin desbordamiento; navbar, experiencia, proyectos y skills correctos.
- Cambio ES/EN probado: actualiza títulos, navbar, hero, experiencia, proyectos, skills, about, footer y `<html lang>`.
- Enlaces de navbar probados: `#welcome`, `#experience`, `#projects`, `#skills`, `#about`.
- Botón de descarga probado: `assets/cv/Isaac_Gonzalez_CV.pdf`.
- Proyectos sin URL pública: se ocultan los botones y se muestra la etiqueta `Private Repository`; no quedan enlaces `#` en las acciones de proyectos.
- Ruta de GitHub Pages simulada en `/portfolio/`: carga correctamente.

---

## Pendientes para completar antes de difundir

1. **Reemplazar las imágenes de preview** por capturas reales:
   - `assets/img/projects/fynz.svg`
   - `assets/img/projects/fiskey.svg`
   - `assets/img/projects/byyourorders.svg`
   - `assets/img/projects/booksmart.svg`

   Recomendado: capturas 1600×900 en PNG/JPG. Actualiza `image` en `components/data.js` si cambias la extensión.

2. **Agregar URLs de FisKey** en `components/data.js`. Mientras no existan, se muestra `Private Repository` y se omiten los botones.

3. **Agregar URLs de Booksmart** en `components/data.js`. Los repositorios están bajo `MaveDevs` y no tienen demo pública activa. Mientras no existan, se muestra `Private Repository`.

4. **Variante Neumo:** `cv-neumo-en.typ` conserva el LinkedIn anterior. Si vas a usar esa versión para postularte, actualízala también.

5. **Confirmar el correo y teléfono** si cambian: hoy son `isaaca.dev.net@gmail.com` y `+52 664 311 8842`, exactamente como en el CV.

6. **Recompilar el PDF** cuando actualices el CV:

   ```bash
   cd ../cv
   typst compile cv-en.typ \
     ../portfolio/assets/cv/Isaac_Gonzalez_CV.pdf
   ```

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

Proyecto personal de [Isaac Gonzalez](https://github.com/IsaacA-Dev).
