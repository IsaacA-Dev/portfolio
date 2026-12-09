import { initBoot } from "./boot.js?v=3";
import { createTape } from "./tape.js?v=3";
import { createTelemetry } from "./telemetry.js?v=3";
import { initReveals } from "./reveals.js?v=3";

let state = null;
let initialized = false;
let refreshFrame = 0;

function prefersReducedMotion() {
  return (
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false
  );
}

function bootFallback(error) {
  console.error("Motion layer failed to mount:", error);
  document.getElementById("boot")?.remove();
  document.documentElement.classList.remove("boot-pending");
}

function unmount() {
  state?.scroll?.destroy();
  state?.reveals?.destroy();
  state?.telemetry?.destroy();
  state?.tape?.destroy();
  state?.boot?.destroy();
  state = null;
}

async function mount() {
  unmount();

  const reduced = prefersReducedMotion();
  const boot = initBoot();

  // The tape mounts before Lenis exists. Read the velocity through a mutable
  // handle so the boost works even though scroll is created later.
  let scrollApi = null;
  const tape = createTape({
    reducedMotion: reduced,
    getVelocity: () => scrollApi?.getVelocity() ?? 0,
  });

  const telemetry = createTelemetry();
  const reveals = initReveals({ reducedMotion: reduced });

  // Splitting the titles can change their box height; re-measure without
  // re-rendering the pilot spec that the counters already target.
  telemetry.updateScroll();

  let scroll = {
    active: false,
    getVelocity: () => 0,
    resize() {},
    destroy() {},
  };

  if (!reduced) {
    try {
      const { initSmoothScroll } = await import("./scroll.js?v=3");
      scroll = initSmoothScroll({
        reducedMotion: false,
        onScroll: () => telemetry.updateScroll(),
      });

      if (scroll.active) {
        telemetry.setExternalScroll(true);
      }
    } catch (error) {
      console.warn("Smooth scroll failed to initialize:", error);
    }
  }

  scrollApi = scroll;

  state = { boot, tape, telemetry, reveals, scroll, reduced };
}

export function initMotion() {
  if (initialized) {
    return;
  }
  initialized = true;

  mount().catch(bootFallback);

  document.addEventListener("languagechange", () => {
    // Stop scramble/split animations synchronously: the component layer has
    // already replaced the text, and a still-running scramble could overwrite
    // the new language.
    state?.reveals?.cancel();

    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => {
      if (!state) {
        return;
      }

      state.tape?.refresh();
      state.telemetry?.refresh();

      // Do not revert text here: home.js has already rendered the new copy.
      state.reveals?.destroy({ revertText: false });
      state.reveals = initReveals({ reducedMotion: state.reduced });

      state.telemetry?.updateScroll();
      state.scroll?.resize();
    });
  });

  window.addEventListener("pagehide", unmount);

  window.addEventListener("pageshow", (event) => {
    if (event.persisted && !state) {
      mount().catch(bootFallback);
    }
  });
}
