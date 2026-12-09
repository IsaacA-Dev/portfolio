import { animate } from "animejs";

const BOOT_KEY = "portfolio:boot:v1";
const MIN_VISIBLE = 520;
const ASSET_WAIT = 620;
const SUCCESS_HOLD = 300;
const EXIT_DURATION = 280;

/**
 * Honest boot: FONTS and SPRITE are real asset checkpoints, FRAME is the first
 * paint after them and READY only fires when those checks are done. The cap
 * keeps a slow GIF from holding the site hostage.
 */
export function initBoot() {
  const root = document.getElementById("boot");
  if (!root) {
    return { destroy() {} };
  }

  const reduced =
    window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
  const pending = document.documentElement.classList.contains("boot-pending");

  if (!pending || reduced) {
    root.remove();
    document.documentElement.classList.remove("boot-pending");
    return { destroy() {} };
  }

  const stageEl = root.querySelector("[data-boot-stage]");
  const valueEl = root.querySelector("[data-boot-value]");
  const fillEl = root.querySelector(".boot-meter-fill");
  const steps = [...root.querySelectorAll("[data-boot-step]")];
  const state = { value: 0 };
  const timers = [];

  let disposed = false;
  let progressAnim = null;
  let exitAnim = null;

  const wait = (ms) =>
    new Promise((resolve) => {
      const id = window.setTimeout(resolve, ms);
      timers.push(id);
    });

  const render = () => {
    const value = Math.max(0, Math.min(100, Math.round(state.value)));
    valueEl.textContent = String(value).padStart(3, "0");
    fillEl.style.width = `${value}%`;
  };

  const setStage = (label, target) => {
    if (disposed) {
      return;
    }

    stageEl.textContent = label;
    steps.forEach((step) => {
      step.classList.toggle("is-active", step.dataset.bootStep === label);
    });

    progressAnim?.cancel();
    progressAnim = animate(state, {
      value: target,
      duration: 300,
      ease: "outExpo",
      onUpdate: render,
    });
  };

  const imageReady = (img) => {
    if (!img) {
      return Promise.resolve();
    }
    if (img.complete) {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", resolve, { once: true });
    });
  };

  const fonts = document.fonts?.ready ?? Promise.resolve();
  const hero = document.querySelector(".welcome-image img");
  const standby = root.querySelector(".boot-standby");
  const success = root.querySelector(".boot-success");
  const started = performance.now();

  render();

  const fontsTask = Promise.resolve(fonts)
    .catch(() => {})
    .then(() => setStage("FONTS", 34));

  const spriteTask = Promise.all([
    imageReady(hero),
    imageReady(standby),
    imageReady(success),
  ]).then(() => setStage("SPRITE", 68));

  Promise.race([
    Promise.allSettled([fontsTask, spriteTask]),
    wait(ASSET_WAIT),
  ]).then(async () => {
    if (disposed) {
      return;
    }

    setStage("FRAME", 90);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    if (disposed) {
      return;
    }

    setStage("READY", 100);

    const elapsed = performance.now() - started;
    if (elapsed < MIN_VISIBLE) {
      await wait(MIN_VISIBLE - elapsed);
    }
    if (disposed) {
      return;
    }

    try {
      window.sessionStorage.setItem(BOOT_KEY, "1");
    } catch {
      // Private mode can reject writes; the boot still finishes.
    }

    root.classList.add("is-complete");
    await wait(SUCCESS_HOLD);
    if (disposed) {
      return;
    }

    exitAnim = animate(root, {
      opacity: [1, 0],
      duration: EXIT_DURATION,
      ease: "inOut(2)",
      onComplete: () => {
        root.remove();
        document.documentElement.classList.remove("boot-pending");
      },
    });
  });

  return {
    destroy() {
      disposed = true;
      progressAnim?.revert();
      exitAnim?.revert();
      timers.forEach((id) => window.clearTimeout(id));
      root.remove();
      document.documentElement.classList.remove("boot-pending");
    },
  };
}
