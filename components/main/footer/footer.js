import { currentLanguage, profile, ui } from "../../data.js?v=11";

let initialized = false;

export const init = () => {
  if (initialized) {
    return;
  }
  initialized = true;

  render();
  document.addEventListener("languagechange", render);

  console.log("Footer loaded...");
};

function render() {
  const t = ui[currentLanguage];
  const links = document.querySelector(".footer-links");
  const tagline = document.querySelector(".footer-tagline");
  const copy = document.querySelector(".footer-copy");

  if (!links || !tagline || !copy) {
    console.error("Footer elements not found");
    return;
  }

  links.setAttribute("aria-label", t.footer.contact);
  tagline.textContent = t.footer.tagline;

  links.innerHTML = `
    <a href="${profile.github}" target="_blank" rel="noopener noreferrer">GitHub</a>
    <a href="${profile.linkedin}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
    <a href="mailto:${profile.email}" title="${profile.email}">${t.footer.email}</a>
    <a href="tel:${profile.phone}" title="${profile.phoneDisplay}">${t.footer.phone}</a>
  `;

  copy.textContent = `© ${new Date().getFullYear()} ${profile.shortName} · ${profile.location[currentLanguage]}. ${t.footer.rights}`;
}
