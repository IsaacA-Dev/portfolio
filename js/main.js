import { settings } from "./settings.js";
import { loadComponents } from "./providers/components.js";

document.addEventListener("DOMContentLoaded", load);

async function load() {
  document.body.className = "main-page";
  document.body.innerHTML = `
    <header id="Navbar" class="navbar"></header>
    <main id="Content" class="content"></main>
    <footer id="Footer" class="footer"></footer>
  `;

  for (const component of settings.load.main) {
    await loadComponents(component);
  }

  // Motion lives outside the component providers: it only starts once every
  // component has finished rendering its DOM. A failure here must never take
  // the portfolio down, so the import is guarded.
  try {
    const { initMotion } = await import("./motion/index.js");
    initMotion();
  } catch (error) {
    console.error("Motion layer failed to initialize:", error);
  }
}
