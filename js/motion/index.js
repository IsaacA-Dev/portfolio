import { currentLanguage } from "../../components/data.js?v=11";
import { initBoot } from "./boot.js?v=11";
import { createTape } from "./tape.js?v=11";
import { createTelemetry } from "./telemetry.js?v=11";
import { initReveals } from "./reveals.js?v=11";
import { createStageSelect } from "./stage-select.js?v=11";
import { createAboutFx } from "./about-fx.js?v=12";

let state = null;
let pendingModules = null;
let initialized = false;
let refreshFrame = 0;
let lifecycleVersion = 0;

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

function destroyModules(modules) {
  if (!modules) {
    return;
  }

  modules.scroll?.destroy();
  modules.stageSelect?.destroy();
  modules.aboutFx?.destroy();
  modules.reveals?.destroy();
  modules.telemetry?.destroy();
  modules.tape?.destroy();
  modules.boot?.destroy();
}

function destroyCurrent() {
  const modules = state;
  state = null;
  destroyModules(modules);

  // A mount can be waiting on the dynamic scroll import. Destroy its shared
  // DOM (titles, stage node, tape, HUD) before a new mount owns the page.
  const pending = pendingModules;
  pendingModules = null;
  destroyModules(pending);
}

function unmount() {
  lifecycleVersion += 1;
  destroyCurrent();
}

async function mount(version) {
  const reduced = prefersReducedMotion();
  const languageAtStart = currentLanguage;
  const boot = initBoot();

  // The tape mounts before Lenis exists. Read the velocity through a mutable
  // handle so the boost works even though scroll is created later.
  let scrollApi = null;
  const tape = createTape({
    reducedMotion: reduced,
    getVelocity: () => scrollApi?.getVelocity() ?? 0,
  });

  const telemetry = createTelemetry();
  let reveals = initReveals({ reducedMotion: reduced });
  const stageSelect = createStageSelect({ reducedMotion: reduced });
  const aboutFx = createAboutFx({ reducedMotion: reduced });
  const local = { boot, tape, telemetry, reveals, stageSelect, aboutFx };
  pendingModules = local;

  // Splitting the titles can change their box height; re-measure without
  // re-rendering the pilot spec that the counters already target.
  telemetry.updateScroll();

  let scroll = {
    active: false,
    getVelocity: () => 0,
    resize() {},
    destroy() {},
  };

  try {
    if (!reduced) {
      try {
        const { initSmoothScroll } = await import("./scroll.js?v=11");

        // The page may have been hidden or remounted during the import. The
        // pending local DOM was already destroyed by destroyCurrent().
        if (version !== lifecycleVersion) {
          return;
        }

        scroll = initSmoothScroll({
          reducedMotion: false,
          onScroll: () => telemetry.updateScroll(),
        });
        local.scroll = scroll;
      } catch (error) {
        if (version !== lifecycleVersion) {
          return;
        }
        console.warn("Smooth scroll failed to initialize:", error);
      }
    }

    if (version !== lifecycleVersion) {
      return;
    }

    scrollApi = scroll;
    if (scroll.active) {
      telemetry.setExternalScroll(true);
    }

    // A language switch can also land while the scroll module is loading.
    // The component DOM is already translated; bring the motion copy along.
    if (currentLanguage !== languageAtStart) {
      tape.refresh();
      telemetry.refresh();

      reveals.destroy({ revertText: false });
      reveals = initReveals({ reducedMotion: reduced });
      local.reveals = reveals;

      stageSelect.refresh();
      aboutFx.refresh();
      telemetry.updateScroll();
      scroll.resize();
    }

    if (version !== lifecycleVersion) {
      return;
    }

    state = {
      boot,
      tape,
      telemetry,
      reveals,
      stageSelect,
      aboutFx,
      scroll,
      reduced,
    };
    if (pendingModules === local) {
      pendingModules = null;
    }
  } catch (error) {
    if (pendingModules === local) {
      pendingModules = null;
    }
    destroyModules({ ...local, scroll });

    if (version === lifecycleVersion) {
      throw error;
    }
  }
}

function startMount() {
  const version = ++lifecycleVersion;

  // There can be at most one owner of the shared motion DOM.
  destroyCurrent();

  mount(version).catch((error) => {
    if (version === lifecycleVersion) {
      bootFallback(error);
    }
  });
}

export function initMotion() {
  if (initialized) {
    return;
  }
  initialized = true;

  startMount();

  document.addEventListener("languagechange", () => {
    // Stop scramble/split animations synchronously: the component layer has
    // already replaced the text, and a still-running scramble could overwrite
    // the new language. When the mount is still waiting on the scroll import,
    // the reveal lives in pendingModules, not in state yet.
    const activeReveals = state?.reveals ?? pendingModules?.reveals;
    activeReveals?.cancel();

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

      state.aboutFx?.refresh();
      state.stageSelect?.refresh();
      state.telemetry?.updateScroll();
      state.scroll?.resize();
    });
  });

  window.addEventListener("pagehide", unmount);

  window.addEventListener("pageshow", (event) => {
    if (event.persisted && !state) {
      startMount();
    }
  });
}
