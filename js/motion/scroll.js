import Lenis from "lenis";
import { addFrameTask } from "./frame.js";

// Lenis already subtracts the target's CSS `scroll-margin-top` (96px, set by
// home.css). Adding our own offset here would double it to 192px.
const NAV_OFFSET = 0;

/**
 * Lenis is driven by the shared frame loop, and the same loop reports scroll
 * changes back to the telemetry rail. No second rAF loop, no double smoothing.
 */
export function initSmoothScroll({ reducedMotion = false, onScroll } = {}) {
  if (reducedMotion) {
    return {
      active: false,
      getVelocity: () => 0,
      resize() {},
      destroy() {},
    };
  }

  const html = document.documentElement;
  const lenis = new Lenis({
    autoRaf: false,
    duration: 1.1,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });

  html.classList.add("lenis-active");

  let lastY = window.scrollY;
  const removeFrame = addFrameTask((time) => {
    lenis.raf(time);

    const y = window.scrollY;
    if (y !== lastY) {
      lastY = y;
      onScroll?.(y);
    }
  });

  function onClick(event) {
    if (!(event.target instanceof Element)) {
      return;
    }

    const link = event.target.closest('a[href^="#"]');
    if (!link) {
      return;
    }

    const hash = link.getAttribute("href");
    if (!hash || hash === "#") {
      return;
    }

    const target = document.getElementById(hash.slice(1));
    if (!target) {
      return;
    }

    event.preventDefault();
    lenis.scrollTo(target, { offset: NAV_OFFSET, duration: 1.1 });

    try {
      window.history.pushState(null, "", hash);
    } catch {
      // file:// and sandboxed contexts can reject pushState; navigation still works.
    }
  }

  document.addEventListener("click", onClick);

  let resizeObserver = null;
  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(() => lenis.resize());
    resizeObserver.observe(document.body);
  }

  return {
    active: true,
    // Lenis exposes velocity as px per frame, updated by its own raf.
    getVelocity: () => lenis.velocity ?? 0,
    resize() {
      lenis.resize();
    },
    destroy() {
      document.removeEventListener("click", onClick);
      resizeObserver?.disconnect();
      removeFrame();
      lenis.destroy();
      html.classList.remove("lenis-active");
    },
  };
}
