import { addFrameTask } from "./frame.js";
import {
  currentLanguage,
  profile,
  projects,
} from "../../components/data.js?v=11";

const COPY = {
  en: {
    player: "PLAYER 1",
    role: "FULL-STACK ENGINEER",
    base: "TIJUANA / MX",
    projects: "SHIPPED PROJECTS",
    stack: "CORE TECHNOLOGIES",
    lang: "EN / ES",
  },
  es: {
    player: "JUGADOR 1",
    role: "DESARROLLADOR FULL-STACK",
    base: "TIJUANA / MX",
    projects: "PROYECTOS",
    stack: "TECNOLOGIAS",
    lang: "EN / ES",
  },
};

const REPEATS = 8;

// Reading speed in CSS pixels per second. The tape advances by elapsed time
// instead of a fixed duration, so it stays constant at any viewport width.
const BASE_SPEED = 34;

// Lenis reports velocity in px per frame. 180 px/frame is already a violent
// flick, so the boost stays subtle: full boost is only 2x the base speed.
const VELOCITY_AT_FULL_BOOST = 180;

// Exponential damping rate (1/s) for the speed factor. ~0.22 s time constant:
// hover reaches a pause in well under a second and the return is soft.
const DAMP = 4.5;

// Clamp the frame delta so returning from a background tab never jumps.
const MAX_DELTA = 0.05;

/**
 * Telemetry tape: a decorative, seamless readout of real portfolio data.
 * Every label that uses the pixel font is ASCII-only.
 *
 * The loop is procedural on purpose: Anime.js drives the hero reveals, but a
 * constant-speed marquee needs time-based pixels, not a duration that changes
 * with the measured width.
 */
export function createTape({
  reducedMotion = false,
  getVelocity = () => 0,
} = {}) {
  const welcome = document.getElementById("welcome");
  if (!welcome) {
    return { refresh() {}, destroy() {} };
  }

  const root = document.createElement("div");
  root.className = "telemetry-tape";
  root.setAttribute("aria-hidden", "true");

  const tag = document.createElement("span");
  tag.className = "telemetry-tape-tag";
  tag.textContent = "LIVE";

  const windowEl = document.createElement("div");
  windowEl.className = "telemetry-tape-window";

  const track = document.createElement("div");
  track.className = "telemetry-tape-track";

  const groupA = document.createElement("span");
  groupA.className = "telemetry-tape-group";
  const groupB = document.createElement("span");
  groupB.className = "telemetry-tape-group";

  track.append(groupA, groupB);
  windowEl.append(track);
  root.append(tag, windowEl);
  welcome.insertAdjacentElement("afterend", root);

  let offset = 0;
  let groupWidth = 0;
  let factor = 1;
  let hovering = false;
  let removeFrame = null;
  let resizeObserver = null;
  let destroyed = false;

  function text() {
    const copy = COPY[currentLanguage] ?? COPY.en;
    const items = [
      copy.player,
      profile.name.toUpperCase(),
      copy.role,
      copy.base,
      `${String(projects.length).padStart(2, "0")} ${copy.projects}`,
      `${String(profile.stack.length).padStart(2, "0")} ${copy.stack}`,
      copy.lang,
    ];

    return `${items.join(" // ")} // `.repeat(REPEATS);
  }

  function paint() {
    track.style.transform = `translate3d(${-offset}px, 0, 0)`;
  }

  /**
   * Both groups carry identical copy, so one group is exactly half the track.
   * When the width changes (font load, language switch, resize) keep the
   * current position inside the new loop instead of snapping back to 0.
   */
  function measure() {
    const width = track.getBoundingClientRect().width / 2;
    if (!Number.isFinite(width) || width <= 0) {
      return;
    }

    if (Math.abs(width - groupWidth) < 0.01) {
      return;
    }

    groupWidth = width;
    offset %= groupWidth;
  }

  function onPointerEnter() {
    hovering = true;
  }

  function onPointerLeave() {
    hovering = false;
  }

  function tick(_time, deltaMs) {
    // Normalize to seconds and clamp: rAF pauses in background tabs, and the
    // first frame after resuming can carry seconds of delta.
    const dt = Math.min(deltaMs / 1000, MAX_DELTA);
    if (!(dt > 0)) {
      return;
    }

    const velocity = Math.abs(Number(getVelocity()) || 0);
    const target = hovering
      ? 0
      : 1 + Math.min(velocity / VELOCITY_AT_FULL_BOOST, 1);
    factor += (target - factor) * (1 - Math.exp(-DAMP * dt));

    if (groupWidth <= 0) {
      measure();
    }
    if (groupWidth <= 0) {
      return;
    }

    offset = (offset + BASE_SPEED * factor * dt) % groupWidth;
    paint();
  }

  function render() {
    const content = text();
    groupA.textContent = content;
    groupB.textContent = content;

    if (reducedMotion) {
      return;
    }

    measure();
    paint();
  }

  render();

  if (!reducedMotion) {
    removeFrame = addFrameTask(tick);

    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => {
        measure();
        paint();
      });
      resizeObserver.observe(track);
    }

    root.addEventListener("pointerenter", onPointerEnter);
    root.addEventListener("pointerleave", onPointerLeave);

    document.fonts?.ready
      .then(() => {
        if (destroyed) {
          return;
        }
        measure();
        paint();
      })
      .catch(() => {});
  }

  return {
    refresh() {
      render();
    },
    destroy() {
      destroyed = true;
      removeFrame?.();
      removeFrame = null;
      resizeObserver?.disconnect();
      resizeObserver = null;
      root.removeEventListener("pointerenter", onPointerEnter);
      root.removeEventListener("pointerleave", onPointerLeave);
      root.remove();
    },
  };
}
