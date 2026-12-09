const BOOT_KEY = "portfolio:boot:v1";
const params = new URLSearchParams(window.location.search);
const forced = params.get("boot") === "1";

let seen = false;
try {
  seen = window.sessionStorage.getItem(BOOT_KEY) === "1";
} catch {
  // Storage can be blocked; a first boot is the safer fallback.
}

const reduced =
  window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
const pending = !reduced && (forced || !seen);

document.documentElement.classList.toggle("boot-pending", pending);
