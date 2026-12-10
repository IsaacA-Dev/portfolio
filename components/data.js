export const profile = {
  name: "Isaac Gonzalez",
  shortName: "Isaac Gonzalez",
  role: {
    en: "Full-Stack & Backend Developer | Scalable APIs, SQL & Production Web Applications",
    es: "Desarrollador Full-Stack & Backend | APIs escalables, SQL y aplicaciones web en producción",
  },
  email: "isaaca.dev.net@gmail.com",
  phone: "+526643118842",
  phoneDisplay: "+52 664 311 8842",
  location: {
    en: "Tijuana, Mexico",
    es: "Tijuana, Baja California, México",
  },
  github: "https://github.com/IsaacA-Dev",
  linkedin: "https://www.linkedin.com/in/isaac-gonzalez-dev/",
  cv: "assets/cv/Isaac_Gonzalez_CV.pdf",
  stack: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Python"],
};

export const ui = {
  en: {
    meta: {
      title:
        "Isaac Gonzalez | Full-Stack Software Engineer (React, Node.js, PostgreSQL)",
      description:
        "Full-stack engineer with production experience in React, TypeScript, Node.js, and PostgreSQL. I ship automated tests, WCAG 2.1 AA accessibility, Docker, and CI/CD.",
    },
    nav: {
      aria: "Main navigation",
      menu: "Open menu",
      close: "Close menu",
      language: "Select language",
      links: [
        { label: "Home", href: "#welcome" },
        { label: "Experience", href: "#experience" },
        { label: "Projects", href: "#projects" },
        { label: "Skills", href: "#skills" },
        { label: "About", href: "#about" },
      ],
    },
    hud: {
      index: "Index",
      local: "Local",
      base: "Base",
      scroll: "Scroll",
      status: "Status",
      statusValue: "Online",
      energy: "Energy",
      specLabel: "Pilot data",
      spec: {
        base: "Base",
        since: "Active since",
        shipped: "Shipped",
        stack: "Core stack",
      },
    },
    hero: {
      eyebrow: "PLAYER 1 // READY",
      greeting: "Hi, I'm Isaac",
      stackLabel: "Core stack",
      downloadCv: "Download CV (PDF)",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    experience: {
      kicker: "02 // EXPERIENCE",
      title: "Experience",
    },
    projects: {
      kicker: "03 // WORK",
      title: "Featured projects",
      subtitle: "Selected production work and personal projects.",
      production: "In production",
      highlights: "Highlights",
      live: "Live Demo",
      full: "Full App",
      github: "GitHub",
      private: "Private Repository",
    },
    skills: {
      kicker: "04 // TOOLKIT",
      title: "Technical Skills",
      subtitle:
        "Technologies and tools I use to design, build and ship reliable products.",
    },
    about: {
      kicker: "05 // PROFILE",
      title: "About Me",
      educationTitle: "Education",
      languagesTitle: "Languages",
    },
    footer: {
      tagline: "Let's build something reliable together.",
      contact: "Contact",
      email: "Email",
      phone: "Phone",
      rights: "All rights reserved.",
    },
  },
  es: {
    meta: {
      title:
        "Isaac Gonzalez | Desarrollador Backend & Full-Stack | SQL, APIs REST y PostgreSQL",
      description:
        "Desarrollador backend y full-stack con experiencia en sistemas empresariales y ERP interno. Node.js, TypeScript, Python (FastAPI), C#/.NET, PostgreSQL, MySQL y PL/pgSQL.",
    },
    nav: {
      aria: "Navegación principal",
      menu: "Abrir menú",
      close: "Cerrar menú",
      language: "Seleccionar idioma",
      links: [
        { label: "Inicio", href: "#welcome" },
        { label: "Experiencia", href: "#experience" },
        { label: "Proyectos", href: "#projects" },
        { label: "Habilidades", href: "#skills" },
        { label: "Sobre mi", href: "#about" },
      ],
    },
    hud: {
      index: "Indice",
      local: "Local",
      base: "Base",
      scroll: "Scroll",
      status: "Estado",
      statusValue: "En línea",
      energy: "Energia",
      specLabel: "Datos del piloto",
      spec: {
        base: "Base",
        since: "Activo desde",
        shipped: "Proyectos",
        stack: "Stack",
      },
    },
    hero: {
      eyebrow: "JUGADOR 1 // LISTO",
      greeting: "Hola, soy Isaac",
      stackLabel: "Stack principal",
      downloadCv: "Descargar CV (PDF)",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    experience: {
      kicker: "02 // EXPERIENCIA",
      title: "Experiencia profesional",
    },
    projects: {
      kicker: "03 // TRABAJO",
      title: "Proyectos destacados",
      subtitle: "Trabajo en producción y proyectos personales seleccionados.",
      production: "En produccion",
      highlights: "Logros",
      live: "Demo en vivo",
      full: "App completa",
      github: "GitHub",
      private: "Repositorio privado",
    },
    skills: {
      kicker: "04 // HERRAMIENTAS",
      title: "Habilidades tecnicas",
      subtitle:
        "Tecnologías y herramientas que uso para diseñar, construir y entregar productos confiables.",
    },
    about: {
      kicker: "05 // PERFIL",
      title: "Sobre mi",
      educationTitle: "Educacion",
      languagesTitle: "Idiomas",
    },
    footer: {
      tagline: "Construyamos algo confiable juntos.",
      contact: "Contacto",
      email: "Correo",
      phone: "Teléfono",
      rights: "Todos los derechos reservados.",
    },
  },
};

// Professional summaries. Fiscal details are kept in the FisKey project.
export const summary = {
  en: "Full-stack engineer with production experience in React, TypeScript, Node.js, and PostgreSQL. I ship automated tests, WCAG 2.1 AA accessibility, Docker, and CI/CD, using AI-assisted tools (Cursor, Claude Code/OpenCode) daily.",
  es: "Desarrollador backend y full-stack con experiencia en sistemas empresariales y ERP interno. Trabajo con Node.js, TypeScript, Python (FastAPI) y C#/.NET; diseño y optimizo bases de datos relacionales (PostgreSQL, MySQL, PL/pgSQL) e integro APIs REST (JSON/XML).",
};

// Exact experience from the latest English and Spanish CV versions.
export const experience = {
  en: [
    {
      role: "Full-Stack Developer",
      company: "Atomic Digital Systems",
      dates: "Feb 2026 - Present",
      location: "Tijuana, Mexico",
      achievements: [
        "Implemented centralized dynamic RBAC in Next.js/TypeScript/MUI with role hierarchy and no-redeploy updates.",
        "Built a white-label theme editor in React/Vite and PostgreSQL/Supabase with server-side WCAG 2.1 AA contrast validation (4.5:1) and private brand fonts.",
        "Authored audited SQL migrations with PL/pgSQL and pgTAP tests, and strengthened GitHub Actions CI/CD with multi-architecture Docker builds.",
        "Redesigned the variable incentive engine in Node.js/Express and MongoDB with six metrics and segmented compliance rules for auditable logic.",
      ],
    },
    {
      role: "Database Analyst Intern",
      company: "Rodinmex S. de R.L. de C.V.",
      dates: "Aug 2024 - Jan 2025",
      location: "Tijuana, Mexico",
      achievements: [
        "Modeled the ERP relational database from requirements, defining entities, relationships, and integrity rules.",
        "Optimized SQL structures and queries to accelerate administrative workflows while preserving data integrity.",
      ],
    },
  ],
  es: [
    {
      role: "Desarrollador Full-Stack",
      company: "Atomic Digital Systems",
      dates: "Feb 2026 - Actualidad",
      location: "Tijuana, B.C.",
      achievements: [
        "Implementé migraciones SQL auditadas en PostgreSQL con PL/pgSQL, pruebas automatizadas con pgTAP y CI/CD con Docker y GitHub Actions, garantizando integridad y trazabilidad del esquema.",
        "Diseñé un sistema centralizado de control de acceso basado en roles (RBAC) con jerarquía y capacidades, enfocado en la seguridad y protección de datos.",
        "Rediseñé el motor de incentivos y la lógica de negocio en Node.js (Express) y MongoDB con seis indicadores y reglas de cumplimiento segmentadas.",
        "Desarrollé la interfaz frontend y un editor de marca blanca con React, Next.js, TypeScript y MUI, con validación de temas y tipografías privadas en servidor.",
      ],
    },
    {
      role: "Practicante — Analista de Bases de Datos",
      company: "Rodinmex S. de R.L. de C.V.",
      dates: "Ago 2024 - Ene 2025",
      location: "Tijuana, B.C.",
      achievements: [
        "Diseñé y modelé la base de datos relacional de un ERP interno, definiendo entidades, relaciones, normalización y reglas de integridad.",
        "Optimicé consultas y estructuras SQL para agilizar los procesos administrativos, preservando la integridad transaccional y la consistencia de los datos.",
      ],
    },
  ],
};

// Exact education and language levels from the official CV.
export const education = {
  en: {
    degree: "B.Eng. in Multiplatform Software Development and Management",
    institution:
      "Universidad Tecnológica de Tijuana | TSU in Information and Communication Technologies | Class of 2026",
  },
  es: {
    degree: "Ingeniería en Desarrollo y Gestión de Software Multiplataforma",
    institution:
      "Universidad Tecnológica de Tijuana | TSU en Tecnologías de la Información y Comunicación | Egresado 2026",
  },
};

export const languages = {
  en: "Spanish: Native | English: Intermediate (B1) — Technical & Written",
  es: "Español: Nativo | Inglés: Técnico intermedio (lectura de documentación y comunicación técnica escrita)",
};

// Technical skills. Fiscal details are kept in the FisKey project.
export const skills = {
  en: [
    {
      title: "Core",
      items: [
        "JavaScript/TypeScript",
        "React",
        "Next.js",
        "Node.js",
        "PostgreSQL",
        "REST APIs",
        "Vite",
        "Material UI (MUI)",
      ],
    },
    {
      title: "Testing & Quality",
      items: [
        "Automated testing (pgTAP, unit/integration testing)",
        "WCAG 2.1 AA accessibility",
        "Git/PR workflows",
      ],
    },
    {
      title: "Backend & Data",
      items: [
        "Express",
        "Fastify",
        "MongoDB",
        "MySQL",
        "SQLite",
        "PL/pgSQL",
        "Kysely",
        "JWT",
        "gRPC",
        "OpenAPI",
      ],
    },
    {
      title: "Delivery",
      items: [
        "Docker",
        "CI/CD (GitHub Actions)",
        "Jenkins",
        "Kubernetes",
        "Vercel",
        "Fly.io",
      ],
    },
    {
      title: "AI-assisted development",
      items: ["Cursor", "Claude Code / OpenCode"],
    },
  ],
  es: [
    {
      title: "Backend",
      items: [
        "Node.js (Express, Fastify)",
        "Python (FastAPI)",
        "C# (.NET)",
        "TypeScript",
      ],
    },
    {
      title: "Bases de Datos",
      items: [
        "PostgreSQL (PL/pgSQL, pgTAP)",
        "MySQL",
        "SQLite",
        "MongoDB",
        "Modelado relacional y optimización SQL",
      ],
    },
    {
      title: "Integracion",
      items: ["APIs REST", "JSON", "XML", "OpenAPI 3.0", "gRPC"],
    },
    {
      title: "Calidad y Despliegue",
      items: [
        "Git",
        "Pruebas unitarias y de integración",
        "Docker",
        "CI/CD (GitHub Actions)",
      ],
    },
    {
      title: "Frontend",
      items: ["React", "Next.js", "Angular", "SvelteKit"],
    },
  ],
};

// Project content follows the official CV. Booksmart is kept as an
// additional project because it is not listed in the current CV.
export const projects = [
  {
    id: "fynz",
    name: "Fynz + Fynz-SRV",
    image: "assets/img/projects/fynz.svg",
    description: {
      en: "Personal finance app and backend REST API",
      es: "Aplicación financiera personal y su API backend",
    },
    value: {
      en: "Tracks personal finances in a full-stack app, with a documented REST API behind it.",
      es: "Gestiona finanzas personales en una app full-stack, con una API REST documentada detrás.",
    },
    role: {
      en: "Full-stack + API",
      es: "Full-stack + API",
    },
    stack: [
      "TypeScript",
      "Next.js",
      "React",
      "Node.js",
      "Fastify",
      "PostgreSQL (Supabase)",
      "OpenAPI 3.0",
      "Vercel",
      "GitHub Actions",
    ],
    achievements: {
      en: [
        "Built the full-stack app with Next.js, React, TypeScript, Supabase SSR authentication, and 13 RPCs, with 17 test files; live demo: https://fynz-wheat.vercel.app/demo.",
        "Developed the API with Node.js, Fastify, and Kysely on PostgreSQL, plus JWT, Zod validation, and REST/OpenAPI 3.0 docs; CI/CD with GitHub Actions to Vercel and Render.",
      ],
      es: [
        "Construí el backend financiero con Node.js (Fastify) y PostgreSQL, con contratos OpenAPI 3.0, validación estricta con Zod y JWT, y pruebas automatizadas.",
        "Desarrollé la app full-stack con Next.js, React y TypeScript, autenticación SSR y CI/CD con GitHub Actions.",
      ],
    },
    live_url: "https://fynz-wheat.vercel.app/demo",
    app_url: "https://fynz-wheat.vercel.app/",
    github_url: "https://github.com/IsaacA-Dev/Fynz",
  },
  {
    id: "fiskey",
    name: "FisKey + FisKey License Service",
    image: "assets/img/projects/fiskey.svg",
    description: {
      en: "Local-first tax application and licensing microservice",
      es: "Aplicación de escritorio con procesamiento local para cálculo fiscal",
    },
    value: {
      en: "Calculates taxes locally from CFDI invoices and licenses the desktop app offline.",
      es: "Calcula impuestos en local a partir de facturas CFDI y licencia la app de escritorio sin conexión.",
    },
    role: {
      en: "Desktop + licensing",
      es: "Escritorio + licencias",
    },
    stack: [
      "Rust",
      "Tauri",
      "SvelteKit",
      "Go",
      "gRPC",
      "SQLite",
      "PostgreSQL (Supabase)",
      "Docker",
      "Fly.io",
      "GitHub Actions",
    ],
    achievements: {
      en: [
        "Built the local-first desktop app in Rust/Tauri with a CFDI 4.0 parser, SQLite, and 82 automated tests; automated Windows releases.",
        "Implemented the Go/gRPC licensing microservice with Ed25519 licenses, offline verification, and PostgreSQL; distroless Docker image on Fly.io.",
      ],
      es: [
        "Procesé localmente archivos XML CFDI 4.0 de facturas emitidas y recibidas, con cálculo automatizado de balance PUE, separación de comprobantes PPD pendientes y estimación de IVA.",
        "Implementé el congelamiento de cierres mensuales y la exportación a Excel, respaldado por SQLite y 82 pruebas automatizadas en Rust/Tauri.",
      ],
    },
    live_url: "#",
    github_url: "#",
  },
  {
    id: "byyourorders",
    name: "ByYourOrders",
    image: "assets/img/projects/byyourorders.svg",
    description: {
      en: "Manufacturing order management system",
      es: "Sistema de gestión de órdenes de manufactura",
    },
    value: {
      en: "Coordinates manufacturing orders, materials and roles from one operational dashboard.",
      es: "Coordina órdenes, materiales y roles de manufactura desde un solo panel operativo.",
    },
    role: {
      en: "API + frontend",
      es: "API + frontend",
    },
    stack: [
      "Node.js",
      "Express",
      "Angular",
      "MySQL",
      "Docker",
      "Kubernetes",
      "Jenkins",
      "Ansible",
    ],
    achievements: {
      en: [
        "Developed a Node.js/Express REST API with JWT and role-based access, backed by an 18-table relational MySQL schema; built the Angular SSR frontend.",
        "Set up CI/CD with Jenkins, Docker, and Ansible, and deployed the MySQL database, API, and frontend to Kubernetes.",
      ],
      es: [
        "Diseñé un esquema relacional de 18 tablas en MySQL para órdenes, modelos, materiales y usuarios.",
        "Desarrollé una API REST en Node.js (Express) con JWT y control de roles, y desplegué la solución con Docker.",
      ],
    },
    live_url: "#",
    github_url: "https://github.com/IsaacA-Dev/byo_project",
  },
  {
    id: "booksmart",
    name: "Booksmart",
    image: "assets/img/projects/booksmart.svg",
    description: {
      en: "PWA and backend API for appointment and booking management",
      es: "PWA y backend API para gestión de citas y reservas",
    },
    value: {
      en: "Publishes availability and takes bookings through a multi-tenant PWA and API.",
      es: "Publica disponibilidad y recibe reservas con una PWA y una API multi-tenant.",
    },
    role: {
      en: "PWA + API",
      es: "PWA + API",
    },
    stack: [
      "Angular 21",
      "TypeScript",
      "Python",
      "FastAPI",
      "MySQL",
      "Docker",
      "GitHub Actions",
    ],
    achievements: {
      en: [
        "Built an installable Angular PWA with service workers, offline support, and a multi-stage Docker/Nginx deployment.",
        "Developed a FastAPI + MySQL API for appointments, worker availability, reviews, notifications, and multi-tenant business isolation.",
        "Automated builds and deployments with GitHub Actions.",
      ],
      es: [
        "Construí una PWA instalable en Angular con service workers, soporte offline y despliegue multi-stage con Docker/Nginx.",
        "Desarrollé una API en FastAPI + MySQL para citas, disponibilidad de trabajadores, reseñas, notificaciones y aislamiento multi-tenant por negocio.",
        "Automaticé builds y despliegues con GitHub Actions.",
      ],
    },
    live_url: "#",
    github_url: "#",
  },
];

// Default language for the site. The toggle in the navbar switches to "es".
export let currentLanguage = "en";

export const changeLanguage = (lang) => {
  if (!ui[lang] || lang === currentLanguage) {
    return;
  }

  currentLanguage = lang;
  document.documentElement.lang = lang;

  document.dispatchEvent(
    new CustomEvent("languagechange", { detail: { language: lang } }),
  );
};
