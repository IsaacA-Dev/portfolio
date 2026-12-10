/**
 * About Me / OVERDRIVE (SOBRECARGA)
 *
 * Mounts a real, accessible Sub-Tank control inside the About Me card and
 * plays one contained ~1.34s choreography. The visual contract lives in
 * css/about-fx.css and is never reimplemented here:
 * - data-fx-state on .about-me-card: idle | charging | charged
 * - aria-pressed on .about-fx-trigger mirrors the state
 * - the effect scaffold is aria-hidden and clipped by its own overflow
 *
 * Only transform and opacity are animated. The button illumination belongs
 * to the CSS charging/charged rules; JS never animates box-shadow or filters.
 *
 * Anime.js v4 only: the timeline is parked at 0 and restarted on every press,
 * so no timeline is ever stacked.
 */
import { createScope, createTimeline, stagger } from "animejs";

// Real Mega Man X Sub-Tank sprite (22x21 PNG, transparent alpha), stored
// locally to avoid hotlinking. Source: Mega Man Wiki, File:MMXSubTank.png
// (https://static.wikitide.net/megamanwiki/6/66/MMXSubTank.png). Sprite © Capcom.
const SPRITE_SOURCE = "./assets/img/energy-tank.png";
const SPARK_TOTAL = 4;
const SPARK_GAP = 55;

// Rendered copy stays strict ASCII because it uses the pixel font. The aria
// label and live-region strings use natural Spanish spelling (never painted).
const COPY = {
  en: {
    kicker: "ENERGY TANK",
    idle: "RECHARGE",
    full: "OVERDRIVE",
    stamp: "OVERDRIVE",
    aria: "Energy Tank: recharge the profile energy core",
    announced: "Energy Tank recharged.",
    standby: "Energy Tank on standby.",
  },
  es: {
    kicker: "TANQUE E",
    idle: "RECARGA",
    full: "SOBRECARGA",
    stamp: "SOBRECARGA",
    aria: "Tanque E: recarga el núcleo de energía del perfil",
    announced: "Tanque E recargado.",
    standby: "Tanque E en espera.",
  },
};

const INSTANCES = new WeakMap();
let restoreFocusOnMount = false;

function copyFor(lang) {
  const value = typeof lang === "string" ? lang.toLowerCase() : "";
  return value.startsWith("es") ? COPY.es : COPY.en;
}

function makeSpan(className) {
  const node = document.createElement("span");
  node.className = className;
  return node;
}

/**
 * @param {{ reducedMotion?: boolean }} [options]
 * @returns {{ refresh: () => void, destroy: () => void }}
 */
export function createAboutFx({ reducedMotion = false } = {}) {
  const card = document.querySelector("#about .about-me-card");
  const content = card?.querySelector(".about-me-content") ?? null;
  const description = content?.querySelector("#about-description") ?? null;

  // The component DOM owns this contract. If any anchor is missing, the page
  // keeps working untouched.
  if (!card || !content || !description) {
    return { refresh() {}, destroy() {} };
  }

  // Defensive: if a previous instance somehow still owns this card, tear it
  // down fully (listeners, scope and nodes) before mounting the new one.
  try {
    INSTANCES.get(card)?.destroy();
  } catch (error) {
    console.warn("About FX previous instance cleanup failed:", error);
  }
  card.querySelector("#about-fx-fx")?.remove();
  card.querySelector("#about-fx")?.remove();

  // -------------------------------------------------------------------------
  // Effect scaffold: first child of the card, clipped to its radius.
  // -------------------------------------------------------------------------

  const fxLayer = document.createElement("div");
  fxLayer.className = "about-fx-fx";
  fxLayer.id = "about-fx-fx";
  fxLayer.setAttribute("aria-hidden", "true");

  const aura = makeSpan("about-fx-aura");
  const scan = makeSpan("about-fx-scan");
  const bar = makeSpan("about-fx-bar");
  const stamp = makeSpan("about-fx-stamp");

  fxLayer.append(aura, scan, bar, stamp);

  // -------------------------------------------------------------------------
  // Control: real button with an accessible name and a polite live region.
  // -------------------------------------------------------------------------

  const fx = document.createElement("div");
  fx.className = "about-fx";
  fx.id = "about-fx";

  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "about-fx-trigger";
  trigger.setAttribute("aria-pressed", "false");

  const socket = makeSpan("about-fx-socket");

  const ring = makeSpan("about-fx-ring");
  ring.setAttribute("aria-hidden", "true");

  const sprite = document.createElement("img");
  sprite.className = "about-fx-sprite";
  sprite.src = SPRITE_SOURCE;
  sprite.alt = "";
  sprite.width = 44;
  sprite.height = 42;

  const sparks = [];
  for (let index = 0; index < SPARK_TOTAL; index += 1) {
    const spark = makeSpan("about-fx-spark");
    spark.setAttribute("aria-hidden", "true");
    sparks.push(spark);
  }

  // Contract order: ring (1), sprite (2), sparks (3-6). The CSS nth-child
  // rules depend on this exact sequence.
  socket.append(ring, sprite, ...sparks);

  const copyBlock = makeSpan("about-fx-copy");
  const kicker = makeSpan("about-fx-kicker");
  const hint = makeSpan("about-fx-hint");
  const hintIdle = makeSpan("about-fx-hint-idle");
  const hintFull = makeSpan("about-fx-hint-full");
  hintFull.setAttribute("aria-hidden", "true");
  hint.append(hintIdle, hintFull);
  copyBlock.append(kicker, hint);

  const led = makeSpan("about-fx-led");
  led.setAttribute("aria-hidden", "true");

  const arrow = makeSpan("about-fx-arrow");
  arrow.setAttribute("aria-hidden", "true");

  trigger.append(socket, copyBlock, led, arrow);

  const announcer = document.createElement("p");
  announcer.className = "about-fx-announcer sr-only";
  announcer.setAttribute("aria-live", "polite");
  announcer.setAttribute("aria-atomic", "true");

  fx.append(trigger, announcer);

  card.prepend(fxLayer);
  description.after(fx);

  // -------------------------------------------------------------------------
  // State
  // -------------------------------------------------------------------------

  let destroyed = false;
  let scope = null;
  let timeline = null;
  const controller = new AbortController();

  function getCopy() {
    return copyFor(document.documentElement.lang);
  }

  function applyCopy() {
    const copy = getCopy();
    kicker.textContent = copy.kicker;
    hintIdle.textContent = copy.idle;
    hintFull.textContent = copy.full;
    stamp.textContent = copy.stamp;
    trigger.setAttribute("aria-label", copy.aria);
  }

  // A failed/replaced timeline must never leave a midpoint inline style that
  // overrides the clean CSS idle/charged reading.
  function clearFxInlineStyles() {
    [aura, scan, bar, stamp, ring, sprite, hintIdle, hintFull, ...sparks].forEach(
      (node) => {
        node.style.removeProperty("opacity");
        node.style.removeProperty("transform");
      },
    );
  }

  function finish() {
    if (destroyed) {
      return;
    }

    // OVERDRIVE is a temporary reading: the card returns to idle once the
    // choreography is over, while the live region keeps the result.
    card.dataset.fxState = "idle";
    trigger.setAttribute("aria-pressed", "false");
    announcer.textContent = getCopy().announced;
  }

  function buildTimeline() {
    if (destroyed || reducedMotion) {
      return;
    }

    let built = null;

    try {
      // Assign the scope before .add() executes its callback: if the callback
      // throws, the catch below can still revert the partially built scope.
      const nextScope = createScope({ root: card });
      scope = nextScope;

      nextScope.add(() => {
        built = createTimeline({
          autoplay: false,
          defaults: { ease: "outExpo" },
          onComplete: () => {
            // A late callback from a replaced timeline must not touch the
            // current copy or state.
            if (!destroyed && timeline === built) {
              finish();
            }
          },
        })
          .add(aura, { opacity: [0, 1], duration: 260 }, 0)
          .add(aura, { opacity: [1, 0], duration: 400 }, 880)
          .add(
            scan,
            {
              opacity: [0, 0.85, 0],
              x: ["-160%", "420%"],
              // Hold the CSS -12deg tilt: a single value would tween from
              // the default 0deg and lose the inclination mid-sweep.
              skewX: ["-12deg", "-12deg"],
              duration: 780,
            },
            120,
          )
          .add(bar, { opacity: [0, 1], scaleX: [0, 1], duration: 520 }, 260)
          .add(bar, { opacity: [1, 0], duration: 300 }, 1040)
          .add(
            stamp,
            {
              opacity: [0, 0.08],
              y: [8, 0],
              scale: [0.98, 1],
              duration: 320,
            },
            280,
          )
          .add(stamp, { opacity: [0.08, 0], duration: 320 }, 960)
          .add(
            sprite,
            {
              y: [0, -6, 0],
              rotate: [0, -5, 4, 0],
              scale: [1, 1.07, 1],
              duration: 760,
            },
            0,
          )
          .add(
            ring,
            { opacity: [0, 0.9, 0], scale: [0.55, 2.2], duration: 720 },
            40,
          )
          .add(
            sparks,
            {
              opacity: [0, 1, 0],
              y: [6, -18],
              scale: [0.6, 1, 0.4],
              duration: 720,
              delay: stagger(SPARK_GAP),
            },
            80,
          )
          .add(hintIdle, { opacity: [1, 0], duration: 120 }, 80)
          .add(hintFull, { opacity: [0, 1], duration: 160 }, 120)
          .add(hintFull, { opacity: [1, 0], duration: 160 }, 1080)
          .add(hintIdle, { opacity: [0, 1], duration: 140 }, 1120);

        timeline = built;
      });

      timeline?.pause();
      timeline?.seek(0);
    } catch (error) {
      console.warn("About FX timeline failed to initialize:", error);
      try {
        scope?.revert();
      } catch (revertError) {
        console.warn("About FX scope cleanup failed:", revertError);
      }
      scope = null;
      timeline = null;
      clearFxInlineStyles();
    }
  }

  // -------------------------------------------------------------------------
  // Interaction
  // -------------------------------------------------------------------------

  function setStaticState(charged) {
    const copy = getCopy();

    card.dataset.fxState = charged ? "charged" : "idle";
    trigger.setAttribute("aria-pressed", charged ? "true" : "false");
    announcer.textContent = charged ? copy.announced : copy.standby;
  }

  function onPress() {
    if (destroyed) {
      return;
    }

    announcer.textContent = "";

    // Reduced motion: no scope, no timeline, no particles. The CSS charged
    // state already paints the full static reading.
    if (reducedMotion) {
      setStaticState(card.dataset.fxState !== "charged");
      return;
    }

    // If the timeline could not initialize, keep the control useful with the
    // same clean static reading instead of leaving a dead button.
    if (!timeline) {
      setStaticState(card.dataset.fxState !== "charged");
      return;
    }

    // Prime the hint crossfade before aria-pressed lets CSS hide RECHARGE,
    // so the first frame can never flash OVERDRIVE.
    hintIdle.style.opacity = "1";
    hintFull.style.opacity = "0";

    card.dataset.fxState = "charging";
    trigger.setAttribute("aria-pressed", "true");

    try {
      timeline.restart();
    } catch (error) {
      console.warn("About FX playback failed:", error);
      const failedScope = scope;
      scope = null;
      timeline = null;
      try {
        failedScope?.revert();
      } catch (revertError) {
        console.warn("About FX scope cleanup failed:", revertError);
      }
      clearFxInlineStyles();
      setStaticState(true);
    }
  }

  // -------------------------------------------------------------------------
  // Public lifecycle
  // -------------------------------------------------------------------------

  function refresh() {
    if (destroyed) {
      return;
    }

    // home.js has already replaced the text; only our local copy changes.
    applyCopy();
    announcer.textContent = "";

    // Reduced motion and the static fallback already own a persistent
    // charged/idle reading; only refresh the copy and keep that state.
    if (reducedMotion || !timeline) {
      return;
    }

    // Stop a run in flight and rebuild with the new copy. revert() restores
    // the inline values captured by the old timeline; the primed hint and
    // the pressed state are ours to reset.
    const currentScope = scope;
    scope = null;
    timeline = null;
    try {
      currentScope?.revert();
    } catch (error) {
      console.warn("About FX scope cleanup failed:", error);
    }

    card.dataset.fxState = "idle";
    trigger.setAttribute("aria-pressed", "false");
    clearFxInlineStyles();

    buildTimeline();
  }

  function destroy() {
    if (destroyed) {
      return;
    }
    destroyed = true;

    controller.abort();

    const currentScope = scope;
    scope = null;
    timeline = null;
    try {
      currentScope?.revert();
    } catch (error) {
      console.warn("About FX scope cleanup failed:", error);
    }

    // bfcache restores the page without our injected node. Remember whether
    // the control owned focus so the remount can restore it.
    restoreFocusOnMount = document.activeElement === trigger;

    delete card.dataset.fxState;
    trigger.setAttribute("aria-pressed", "false");
    clearFxInlineStyles();
    announcer.textContent = "";

    fx.remove();
    fxLayer.remove();

    if (INSTANCES.get(card) === api) {
      INSTANCES.delete(card);
    }
  }

  // -------------------------------------------------------------------------
  // Mount
  // -------------------------------------------------------------------------

  applyCopy();
  card.dataset.fxState = "idle";

  if (!reducedMotion) {
    buildTimeline();
  }

  trigger.addEventListener("click", onPress, { signal: controller.signal });

  if (restoreFocusOnMount) {
    restoreFocusOnMount = false;
    trigger.focus({ preventScroll: true });
  }

  const api = { refresh, destroy };
  INSTANCES.set(card, api);
  return api;
}
