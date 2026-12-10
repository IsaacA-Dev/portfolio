import { animate, createScope } from "animejs";
import {
  currentLanguage,
  experience,
  profile,
  projects,
  ui,
} from "../../components/data.js?v=11";

const SECTION_IDS = ["welcome", "experience", "projects", "skills", "about"];
const REDUCED_MOTION = window.matchMedia?.(
  "(prefers-reduced-motion: reduce)",
)?.matches ?? false;
const HUD_QUERY = window.matchMedia?.("(min-width: 1360px)");

/**
 * Telemetry Deck: a persistent, decorative HUD built from real portfolio
 * data. It never replaces navigation or content; it only instruments them.
 */
export function createTelemetry() {
  const copy = ui[currentLanguage];

  const left = buildLeft(copy);
  const right = buildRight(copy);
  const life = buildLife(copy);

  document.body.append(left.root, right.root, life.root);

  renderIndex(left.list, copy);
  renderSpec(copy);

  const timeValue = right.root.querySelector('[data-hud="time"]');
  const scrollValue = right.root.querySelector('[data-hud="scroll"]');
  const statusValue = right.root.querySelector('[data-hud="status"]');
  const lifeValue = life.root.querySelector('[data-hud="life"]');

  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Tijuana",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  let activeSection = null;
  let lastPercent = -1;
  let ticking = false;
  let clockTimer = 0;
  let scope = null;
  let measured = false;
  let externalScroll = false;

  const sections = SECTION_IDS.map((id) => ({
    id,
    element: document.getElementById(id),
  })).filter((section) => section.element);

  function updateClock() {
    timeValue.textContent = clock.format(new Date());
  }

  /**
   * A single centerline beats an IntersectionObserver band here: whatever
   * section contains the middle of the viewport is the one being read, no
   * matter how tall it is. When the midline falls in a gap (footer, short
   * page), the nearest section centre keeps the rail honest.
   */
  function updateActiveSection() {
    const center = window.innerHeight * 0.5;
    let crossing = null;
    let nearest = null;
    let nearestDistance = Infinity;

    sections.forEach(({ id, element }) => {
      const rect = element.getBoundingClientRect();
      const distance = Math.abs((rect.top + rect.bottom) * 0.5 - center);

      if (!crossing && rect.top <= center && rect.bottom > center) {
        crossing = id;
      }

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = id;
      }
    });

    const atBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 2;
    const next =
      crossing || (atBottom ? sections[sections.length - 1]?.id : nearest);

    if (next) {
      setActive(next, { silent: !measured });
    }
    measured = true;
  }

  function updateScroll() {
    const root = document.documentElement;
    const max =
      Math.max(root.scrollHeight, document.body.scrollHeight) -
      window.innerHeight;
    const progress =
      max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    const percent = Math.round(progress * 100);

    life.root.style.setProperty("--hud-progress", `${percent}%`);
    left.fill.style.transform = `scaleY(${progress})`;

    if (percent !== lastPercent) {
      lastPercent = percent;
      lifeValue.textContent = String(percent).padStart(3, "0");
      scrollValue.textContent = `${String(percent).padStart(3, "0")}%`;
    }

    updateActiveSection();
  }

  function onScroll() {
    if (ticking) {
      return;
    }
    ticking = true;
    requestAnimationFrame(() => {
      updateScroll();
      ticking = false;
    });
  }

  function onLoad() {
    updateScroll();
  }

  /**
   * When Lenis owns the frame loop, it also owns the scroll notification.
   * Keep the native listener as a fallback for reduced-motion / no-Lenis runs.
   */
  function setExternalScroll(next) {
    if (next === externalScroll) {
      return;
    }
    externalScroll = next;

    if (next) {
      window.removeEventListener("scroll", onScroll);
    } else {
      window.addEventListener("scroll", onScroll, { passive: true });
    }
  }

  function setActive(id, { silent = false, force = false } = {}) {
    if (!id) {
      return;
    }
    if (!force && id === activeSection) {
      return;
    }
    activeSection = id;

    left.list.querySelectorAll("[data-section]").forEach((item) => {
      item.classList.toggle("is-active", item.dataset.section === id);
    });

    if (!silent && !REDUCED_MOTION && HUD_QUERY?.matches) {
      const number = left.list.querySelector(
        `[data-section="${id}"] .hud-num`,
      );
      if (number) {
        animate(number, {
          y: [5, 0],
          opacity: [0.25, 1],
          duration: 480,
          ease: "outExpo",
        });
      }
    }
  }

  function setReadoutKey(key, value) {
    const element = right.root.querySelector(`[data-key="${key}"]`);
    if (element) {
      element.textContent = value;
    }
  }

  function refresh() {
    const next = ui[currentLanguage];

    left.caption.textContent = next.hud.index;
    renderIndex(left.list, next);
    setActive(activeSection, { silent: true, force: true });

    setReadoutKey("local", next.hud.local);
    setReadoutKey("base", next.hud.base);
    setReadoutKey("scroll", next.hud.scroll);
    setReadoutKey("status", next.hud.status);

    statusValue.textContent = next.hud.statusValue;
    life.label.textContent = next.hud.energy;

    renderSpec(next);
    updateScroll();
  }

  statusValue.textContent = copy.hud.statusValue;
  updateClock();
  updateScroll();
  setActive(activeSection || "welcome", { silent: true });

  if (!externalScroll) {
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  window.addEventListener("resize", onScroll);
  window.addEventListener("load", onLoad, { once: true });

  clockTimer = window.setInterval(() => {
    if (!document.hidden) {
      updateClock();
    }
  }, 30_000);

  if (!REDUCED_MOTION) {
    scope = createScope({ root: document.body }).add(() => {
      animate(left.root, {
        opacity: [0, 1],
        x: [-16, 0],
        duration: 900,
        ease: "outExpo",
      });
      animate(right.root, {
        opacity: [0, 1],
        x: [16, 0],
        duration: 900,
        delay: 90,
        ease: "outExpo",
      });
      animate(life.root, {
        opacity: [0, 1],
        duration: 700,
        delay: 240,
        ease: "outExpo",
      });
    });
  }

  return {
    refresh,
    updateScroll,
    setExternalScroll,
    destroy() {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("load", onLoad);
      window.clearInterval(clockTimer);
      scope?.revert();

      left.root.remove();
      right.root.remove();
      life.root.remove();
    },
  };
}

function buildLeft(copy) {
  const root = document.createElement("aside");
  root.className = "hud hud-left";
  root.setAttribute("aria-hidden", "true");

  const caption = document.createElement("p");
  caption.className = "hud-caption";
  caption.textContent = copy.hud.index;

  const list = document.createElement("ol");
  list.className = "hud-index";

  const track = document.createElement("div");
  track.className = "hud-track";
  const fill = document.createElement("span");
  fill.className = "hud-track-fill";
  track.append(fill);

  root.append(caption, list, track);
  return { root, caption, list, fill };
}

function buildRight(copy) {
  const root = document.createElement("aside");
  root.className = "hud hud-right";
  root.setAttribute("aria-hidden", "true");

  const readouts = [
    { key: "local", label: copy.hud.local, value: "--:--", hud: "time" },
    { key: "base", label: copy.hud.base, value: "TIJ", hud: null },
    { key: "scroll", label: copy.hud.scroll, value: "000%", hud: "scroll" },
    {
      key: "status",
      label: copy.hud.status,
      value: copy.hud.statusValue,
      hud: "status",
    },
  ];

  readouts.forEach((item) => {
    const row = document.createElement("div");
    row.className = "hud-readout";

    const key = document.createElement("span");
    key.className = "hud-key";
    key.dataset.key = item.key;
    key.textContent = item.label;

    const value = document.createElement("strong");
    value.className = "hud-value";
    if (item.hud) {
      value.dataset.hud = item.hud;
    }
    if (item.hud === "status") {
      value.classList.add("hud-status");
    }
    value.textContent = item.value;

    row.append(key, value);
    root.append(row);
  });

  return { root };
}

function buildLife(copy) {
  const root = document.createElement("div");
  root.className = "hud-life";
  root.setAttribute("aria-hidden", "true");

  const label = document.createElement("span");
  label.className = "hud-life-label";
  label.textContent = copy.hud.energy;

  const track = document.createElement("span");
  track.className = "hud-life-track";
  const fill = document.createElement("span");
  fill.className = "hud-life-fill";
  track.append(fill);

  const value = document.createElement("span");
  value.className = "hud-life-value";
  value.dataset.hud = "life";
  value.textContent = "000";

  root.append(label, track, value);
  return { root, label };
}

function renderIndex(list, copy) {
  list.replaceChildren();

  copy.nav.links.forEach((link, index) => {
    const item = document.createElement("li");
    item.dataset.section = link.href.replace("#", "");

    const number = document.createElement("span");
    number.className = "hud-num";
    number.textContent = String(index + 1).padStart(2, "0");

    const name = document.createElement("span");
    name.className = "hud-name";
    name.textContent = link.label;

    item.append(number, name);
    list.append(item);
  });
}

function renderSpec(copy) {
  const spec = document.getElementById("pilot-spec");
  if (!spec) {
    return;
  }

  spec.setAttribute("aria-label", copy.hud.specLabel);
  spec.replaceChildren();

  const values = [
    [copy.hud.spec.base, compactBase()],
    [copy.hud.spec.since, activeSince()],
    [copy.hud.spec.shipped, String(projects.length).padStart(2, "0")],
    [copy.hud.spec.stack, String(profile.stack.length).padStart(2, "0")],
  ];

  values.forEach(([label, value]) => {
    const cell = document.createElement("div");
    cell.className = "pilot-spec-cell";

    const term = document.createElement("dt");
    term.className = "pilot-spec-label";
    term.textContent = label;

    const detail = document.createElement("dd");
    detail.className = "pilot-spec-value";
    detail.textContent = value;

    cell.append(term, detail);
    spec.append(cell);
  });
}

function compactBase() {
  const city = profile.location.en.split(",")[0] || "Tijuana";
  return `${city.toUpperCase()} / MX`;
}

function activeSince() {
  const dates = [...experience.en, ...experience.es].map((job) => job.dates);
  const years = dates
    .flatMap((value) => value.match(/\b(?:19|20)\d{2}\b/g) || [])
    .map(Number)
    .filter(Number.isFinite);

  return years.length > 0 ? `${Math.min(...years)}—` : "—";
}
