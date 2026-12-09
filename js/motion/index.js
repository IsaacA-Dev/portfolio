import { createTelemetry } from "./telemetry.js";

let telemetry = null;
let initialized = false;
let refreshFrame = 0;

function mount() {
  telemetry?.destroy();
  telemetry = createTelemetry();
}

/**
 * Starts the motion layer after every component has rendered.
 * Kept intentionally small: each module owns its own DOM contract, cleanup
 * and reduced-motion behaviour.
 */
export function initMotion() {
  if (initialized) {
    return;
  }
  initialized = true;

  mount();

  document.addEventListener("languagechange", () => {
    cancelAnimationFrame(refreshFrame);

    // `languagechange` listeners run in registration order. The component
    // providers registered before this one, so one frame is enough to let
    // their re-render settle before we refresh labels and measurements.
    refreshFrame = requestAnimationFrame(() => {
      telemetry?.refresh();
    });
  });

  window.addEventListener("pagehide", () => {
    telemetry?.destroy();
    telemetry = null;
  });

  window.addEventListener("pageshow", (event) => {
    if (event.persisted && !telemetry) {
      mount();
    }
  });
}
