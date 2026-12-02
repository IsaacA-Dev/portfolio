export const profile = {
  name: "Isaac Abdiel González Gutiérrez",
  shortName: "Isaac González",
  role: "Full-Stack & Backend Developer",
  email: "isaaca.devnet@gmail.com",
  github: "https://github.com/IsaacA-Dev",
  linkedin: "https://www.linkedin.com/in/isaac-gonzalez-dev/",
  cv: "assets/cv/Isaac_Gonzalez_CV.pdf",
  stack: ["TypeScript", "React", "Next.js", "Node.js", "PostgreSQL", "Python"],
};

export const ui = {
  en: {
    meta: {
      title: "Isaac González | Full-Stack & Backend Developer",
      description:
        "Portfolio of Isaac González, a full-stack and backend developer specializing in TypeScript, React, Next.js, Node.js, PostgreSQL and Python.",
    },
    nav: {
      aria: "Main navigation",
      menu: "Open menu",
      close: "Close menu",
      language: "Select language",
      links: [
        { label: "Home", href: "#welcome" },
        { label: "Projects", href: "#projects" },
        { label: "Skills", href: "#skills" },
        { label: "About", href: "#about" },
      ],
    },
    hero: {
      eyebrow: "PLAYER 1 // READY",
      greeting: "Hi, I'm Isaac",
      role: "Full-Stack & Backend Developer",
      stackLabel: "Core stack",
      downloadCv: "Download CV (PDF)",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    projects: {
      kicker: "01 // WORK",
      title: "Featured projects",
      subtitle: "Production software built to solve real business problems.",
      problemLabel: "Problem",
      architectureLabel: "Architecture & stack",
      production: "In production",
      live: "Live Demo",
      github: "GitHub",
      pending: "Link coming soon",
    },
    skills: {
      kicker: "02 // TOOLKIT",
      title: "Skills",
      subtitle:
        "Technologies and tools I use to design, build and ship reliable products.",
      categories: {
        frontend: "Frontend",
        backend: "Backend & Databases",
        devops: "DevOps & Testing",
      },
    },
    about: {
      kicker: "03 // PROFILE",
      title: "About Me",
      role: "Full-Stack & Backend Developer",
    },
    footer: {
      tagline: "Let's build something reliable together.",
      contact: "Contact",
      email: "Email",
      rights: "All rights reserved.",
    },
  },
  es: {
    meta: {
      title: "Isaac González | Desarrollador Full-Stack & Backend",
      description:
        "Portafolio de Isaac González, desarrollador full-stack y backend especializado en TypeScript, React, Next.js, Node.js, PostgreSQL y Python.",
    },
    nav: {
      aria: "Navegación principal",
      menu: "Abrir menú",
      close: "Cerrar menú",
      language: "Seleccionar idioma",
      links: [
        { label: "Inicio", href: "#welcome" },
        { label: "Proyectos", href: "#projects" },
        { label: "Habilidades", href: "#skills" },
        { label: "Sobre mí", href: "#about" },
      ],
    },
    hero: {
      eyebrow: "JUGADOR 1 // LISTO",
      greeting: "Hola, soy Isaac",
      role: "Desarrollador Full-Stack & Backend",
      stackLabel: "Stack principal",
      downloadCv: "Descargar CV (PDF)",
      github: "GitHub",
      linkedin: "LinkedIn",
    },
    projects: {
      kicker: "01 // TRABAJO",
      title: "Proyectos destacados",
      subtitle:
        "Software en producción construido para resolver problemas reales de negocio.",
      problemLabel: "Problema",
      architectureLabel: "Arquitectura y stack",
      production: "En producción",
      live: "Demo en vivo",
      github: "GitHub",
      pending: "Enlace próximamente",
    },
    skills: {
      kicker: "02 // HERRAMIENTAS",
      title: "Habilidades",
      subtitle:
        "Tecnologías y herramientas que uso para diseñar, construir y entregar productos confiables.",
      categories: {
        frontend: "Frontend",
        backend: "Backend y bases de datos",
        devops: "DevOps y testing",
      },
    },
    about: {
      kicker: "03 // PERFIL",
      title: "Sobre mí",
      role: "Desarrollador Full-Stack & Backend",
    },
    footer: {
      tagline: "Construyamos algo confiable juntos.",
      contact: "Contacto",
      email: "Correo",
      rights: "Todos los derechos reservados.",
    },
  },
};

export const about = {
  en: `I'm Isaac Abdiel González Gutiérrez, a full-stack developer focused on backend architecture, application modeling and requirements analysis. I enjoy designing scalable APIs and data models, then connecting them with clean, reliable interfaces.

My core stack is TypeScript, React, Next.js, Node.js, PostgreSQL and Python. I care about software that is maintainable, efficient and ready for production, from the database schema to the last UI detail.

I'm always looking for new challenges and interesting problems to solve. If you have a project in mind, let's talk.`,
  es: `Soy Isaac Abdiel González Gutiérrez, desarrollador full-stack enfocado en arquitectura backend, modelado de aplicaciones y análisis de requerimientos. Disfruto diseñar APIs y modelos de datos escalables, y conectarlos con interfaces limpias y confiables.

Mi stack principal es TypeScript, React, Next.js, Node.js, PostgreSQL y Python. Me importa el software mantenible, eficiente y listo para producción, desde el esquema de base de datos hasta el último detalle de la interfaz.

Siempre busco nuevos retos y problemas interesantes por resolver. Si tienes un proyecto en mente, hablemos.`,
};

export const projects = [
  {
    id: "fynz",
    name: "Fynz",
    image: "assets/img/projects/fynz.svg",
    stack: ["React", "TypeScript", "Node.js", "PostgreSQL"],
    live_url: "https://fynz-wheat.vercel.app",
    github_url: "https://github.com/IsaacA-Dev/Fynz",
    problem: {
      en: "Personal finance is usually split across banking apps, spreadsheets and notes. Fynz brings accounts, transactions, budgets and savings goals into a single platform so people can understand their real financial health.",
      es: "Las finanzas personales suelen estar repartidas entre apps bancarias, hojas de cálculo y notas. Fynz reúne cuentas, transacciones, presupuestos y metas de ahorro en una sola plataforma para entender la salud financiera real.",
    },
    architecture: {
      en: "React + TypeScript frontend, a Node.js API layer and PostgreSQL for transactional and reporting data. The UI is optimized for fast data entry and clear, real-time insights.",
      es: "Frontend en React + TypeScript, capa de API con Node.js y PostgreSQL para datos transaccionales y reportes. La interfaz está optimizada para captura rápida y visualización clara en tiempo real.",
    },
  },
  {
    id: "fiskey",
    name: "FisKey",
    image: "assets/img/projects/fiskey.svg",
    stack: ["TypeScript", "React", "PostgreSQL"],
    live_url: "#",
    github_url: "#",
    problem: {
      en: "Mexican businesses need to issue invoices and keep accounting records aligned with constantly changing tax rules. FisKey centralizes fiscal and accounting management with native CFDI 4.0 support.",
      es: "Las empresas mexicanas necesitan emitir facturas y mantener su contabilidad alineada con reglas fiscales que cambian constantemente. FisKey centraliza la gestión fiscal y contable con soporte nativo para CFDI 4.0.",
    },
    architecture: {
      en: "React + TypeScript interface backed by a PostgreSQL data model designed for invoices, taxes and accounting rules, with validation flows for CFDI 4.0 and Mexican tax calculations.",
      es: "Interfaz en React + TypeScript respaldada por un modelo de datos en PostgreSQL diseñado para facturas, impuestos y reglas contables, con flujos de validación para CFDI 4.0 y cálculo de impuestos en México.",
    },
  },
  {
    id: "booksmart",
    name: "Booksmart",
    image: "assets/img/projects/booksmart.svg",
    stack: ["React PWA", "Python", "FastAPI", "PostgreSQL"],
    live_url: "#",
    github_url: "#",
    problem: {
      en: "Small businesses still manage bookings by phone, messages and paper. Booksmart provides a mobile-first PWA and API to centralize availability, reservations and customer management.",
      es: "Muchos negocios todavía gestionan sus reservas por teléfono, mensajes y papel. Booksmart ofrece una PWA mobile-first y una API para centralizar disponibilidad, reservaciones y gestión de clientes.",
    },
    architecture: {
      en: "Installable React PWA with a Python/FastAPI backend and PostgreSQL. The API handles availability, reservations and customer records for production booking workflows.",
      es: "PWA instalable en React con backend Python/FastAPI y PostgreSQL. La API gestiona disponibilidad, reservaciones y registros de clientes para flujos de reserva en producción.",
    },
  },
];

export const skills = {
  frontend: [
    "TypeScript",
    "React",
    "Next.js",
    "Angular",
    "JavaScript",
    "HTML5",
    "CSS3",
    "React Native",
  ],
  backend: [
    "Node.js",
    "Python",
    "FastAPI",
    "Django",
    "C#",
    "Java",
    "PostgreSQL",
    "MySQL",
    "MongoDB",
  ],
  devops: ["Git", "GitHub Actions", "Docker", "Linux", "Jest", "Postman"],
};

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
