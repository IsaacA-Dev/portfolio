import { changeLanguage, currentLanguage, ui } from "../../data.js?v=11";

let navToggle;
let navMenu;
let languageSwitch;
let initialized = false;

export const init = () => {
  if (initialized) {
    return;
  }
  initialized = true;

  navToggle = document.querySelector(".nav-toggle");
  navMenu = document.querySelector(".nav-menu");
  languageSwitch = document.querySelector(".language-switch");

  if (!navToggle || !navMenu || !languageSwitch) {
    console.error("Navbar elements not found");
    return;
  }

  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      ui[currentLanguage].nav[isOpen ? "close" : "menu"],
    );
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target.closest("a")) {
      closeMenu();
      return;
    }

    const languageButton = event.target.closest("[data-lang]");
    if (languageButton) {
      closeMenu();
      changeLanguage(languageButton.dataset.lang);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMenu();
    }
  });

  document.addEventListener("languagechange", render);
  render();
};

function closeMenu() {
  if (!navMenu || !navToggle) {
    return;
  }

  navMenu.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", ui[currentLanguage].nav.menu);
}

function render() {
  const t = ui[currentLanguage];
  const navbar = document.querySelector(".navbar-container");
  const navLinks = document.querySelector(".nav-links");
  const focusedLang = document.activeElement?.closest?.(".lang-option")?.dataset
    .lang;

  if (!navbar || !navLinks || !navToggle || !languageSwitch) {
    console.error("Navbar elements not found");
    return;
  }

  document.documentElement.lang = currentLanguage;
  navbar.setAttribute("aria-label", t.nav.aria);
  navToggle.setAttribute("aria-label", t.nav.menu);

  navLinks.innerHTML = t.nav.links
    .map((link) => `<a href="${link.href}">${link.label}</a>`)
    .join("");

  languageSwitch.setAttribute("aria-label", t.nav.language);
  languageSwitch.innerHTML = ["es", "en"]
    .map((lang) => {
      const active = lang === currentLanguage;
      return `
        <button
          class="lang-option${active ? " is-active" : ""}"
          type="button"
          data-lang="${lang}"
          aria-pressed="${active}"
        >${lang.toUpperCase()}</button>
      `;
    })
    .join("");

  // innerHTML replaces the pressed button; restore focus to the equivalent
  // option so keyboard users are not dropped back to <body>.
  if (focusedLang) {
    languageSwitch
      .querySelector(`.lang-option[data-lang="${focusedLang}"]`)
      ?.focus();
  }

  console.log(`Navbar rendered in "${currentLanguage}".`);
}
