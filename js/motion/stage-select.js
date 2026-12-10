import { animate, stagger } from "animejs";
import { currentLanguage, projects, ui } from "../../components/data.js?v=11";

const DESKTOP_QUERY = "(min-width: 1024px)";
const FINE_POINTER_QUERY = "(pointer: fine)";
const STAGE_MODULE = "../webgl/stage.js?v=11";

const PANEL_OFFSET = 12;
const PANEL_DURATION = 440;
const PANEL_STAGGER = 45;

// Rendered copy stays ASCII. Only the group label (never painted) uses proper
// Spanish accents so screen readers get a natural name.
const COPY = {
  en: {
    kicker: "STAGE SELECT // 04 MISSIONS",
    hint: "ARROWS + TAB // ENTER TO SELECT",
    mission: "MISSION",
    role: "ROLE",
    stack: "STACK",
    status: "STATUS",
    highlights: "HIGHLIGHTS",
    group: "Project stage select",
  },
  es: {
    kicker: "SELECCION DE ETAPA // 04 MISIONES",
    hint: "FLECHAS + TAB // ENTER PARA ELEGIR",
    mission: "MISION",
    role: "ROL",
    stack: "STACK",
    status: "ESTADO",
    highlights: "LOGROS",
    group: "Selección de etapa de proyectos",
  },
};

/**
 * Boss Select layer. The static node ships hidden and empty; this module owns
 * the generated board, the 1024px gate, the keyboard model and the optional
 * WebGL preview. The accessible project cards are never modified.
 */
export function createStageSelect({ reducedMotion = false } = {}) {
  const node = document.getElementById("stage-select");
  if (!node) {
    console.warn("Stage select node not found.");
    return { refresh() {}, destroy() {} };
  }

  // Reduced motion keeps the accessible cards only. The static node stays
  // hidden and this module builds no DOM, scene or listeners.
  if (reducedMotion) {
    node.hidden = true;
    return { refresh() {}, destroy() {} };
  }

  const desktopQuery = window.matchMedia?.(DESKTOP_QUERY);
  const pointerQuery = window.matchMedia?.(FINE_POINTER_QUERY);

  let active = false;
  let destroyed = false;
  let built = false;
  let activeIndex = 0;
  let nodes = null;
  let domController = null;
  let panelAnimation = null;

  let observer = null;
  let sectionVisible = false;

  let scene = null;
  let sceneLoading = false;
  let sceneUnavailable = false;
  let sceneToken = 0;

  function stageCopy() {
    return COPY[currentLanguage] || COPY.en;
  }

  function uiCopy() {
    return ui[currentLanguage] || ui.en;
  }

  function stageNumber(index) {
    return String(index + 1).padStart(2, "0");
  }

  function desktopMatches() {
    return desktopQuery ? desktopQuery.matches : window.innerWidth >= 1024;
  }

  function finePointer() {
    return pointerQuery ? pointerQuery.matches : true;
  }

  function gateOpen() {
    return active && !destroyed && finePointer();
  }

  // -------------------------------------------------------------------------
  // DOM construction
  // -------------------------------------------------------------------------

  function build() {
    const controller = new AbortController();
    domController = controller;

    const head = element("div", "stage-head");
    const kicker = element("p", "stage-kicker");
    const hint = element("p", "stage-hint");
    head.append(kicker, hint);

    const grid = element("div", "stage-grid");
    const index = element("div", "stage-index");
    index.setAttribute("role", "group");

    const optionParts = projects.map((project, position) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "stage-option";
      button.setAttribute(
        "aria-pressed",
        position === activeIndex ? "true" : "false",
      );

      const num = element("span", "stage-num");
      const name = element("span", "stage-name");
      const state = element("span", "stage-state");
      button.append(num, name, state);

      button.addEventListener(
        "click",
        () => select(position, { announce: true }),
        { signal: controller.signal },
      );

      index.append(button);
      return { button, num, name, state };
    });

    index.addEventListener(
      "keydown",
      (event) => {
        const option = event.target;
        if (!(option instanceof Element)) {
          return;
        }

        const button = option.closest(".stage-option");
        const position = optionParts.findIndex((part) => part.button === button);
        if (position < 0) {
          return;
        }

        let next = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          next = (position + 1) % optionParts.length;
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          next = (position - 1 + optionParts.length) % optionParts.length;
        } else if (event.key === "Home") {
          next = 0;
        } else if (event.key === "End") {
          next = optionParts.length - 1;
        }

        if (next === null) {
          return;
        }

        event.preventDefault();
        select(next, { focus: true, announce: true });
      },
      { signal: controller.signal },
    );

    const preview = element("div", "stage-preview");
    const media = element("div", "stage-media");
    media.setAttribute("data-webgl-media", "");

    const fallback = document.createElement("img");
    fallback.className = "stage-fallback";
    fallback.alt = "";
    media.append(fallback);

    const copy = element("div", "stage-copy");
    const mission = element("p", "stage-mission");
    const title = element("h3", "stage-title");
    const value = element("p", "stage-value");
    const description = element("p", "stage-description");
    const highlights = element("div", "stage-highlights");
    const highlightsLabel = element("p", "stage-highlights-label");
    const highlightsList = document.createElement("ul");
    highlightsList.className = "stage-highlights-list";
    highlights.append(highlightsLabel, highlightsList);

    // Compact mission metadata: role and status share one hairline strip.
    const meta = element("div", "stage-meta");
    const roleItem = element("div", "stage-meta-item");
    const roleLabel = element("p", "stage-spec-label");
    const role = element("p", "stage-role");
    roleItem.append(roleLabel, role);

    const statusItem = element("div", "stage-meta-item");
    const statusLabel = element("p", "stage-spec-label");
    const status = element("p", "stage-status");
    statusItem.append(statusLabel, status);
    meta.append(roleItem, statusItem);

    // Title/value -> compact meta -> highlights; the stack stays lighter.
    copy.append(mission, title, value, description, meta, highlights);

    // Stack is a light technical list, not a row of boxes.
    const stackBlock = element("div", "stage-stack-block");
    const stackLabel = element("p", "stage-spec-label");
    const stack = document.createElement("ul");
    stack.className = "stage-stack";
    stackBlock.append(stackLabel, stack);

    const actions = element("div", "stage-actions");

    preview.append(media, copy, stackBlock, actions);
    grid.append(index, preview);

    const announcer = element("p", "stage-announcer sr-only");
    announcer.setAttribute("aria-live", "polite");
    announcer.setAttribute("aria-atomic", "true");

    node.replaceChildren(head, grid, announcer);

    nodes = {
      kicker,
      hint,
      index,
      options: optionParts,
      media,
      fallback,
      mission,
      title,
      value,
      description,
      highlights,
      highlightsLabel,
      highlightsList,
      roleLabel,
      role,
      statusLabel,
      status,
      stackLabel,
      stack,
      actions,
      announcer,
    };

    built = true;
    renderCopy();
    renderIndex();
    renderPreview({ preserveActionFocus: false });
  }

  // -------------------------------------------------------------------------
  // Rendering
  // -------------------------------------------------------------------------

  function renderCopy() {
    if (!nodes) {
      return;
    }

    const copy = stageCopy();
    nodes.kicker.textContent = copy.kicker;
    nodes.hint.textContent = copy.hint;
    nodes.highlightsLabel.textContent = copy.highlights;
    nodes.roleLabel.textContent = copy.role;
    nodes.index.setAttribute("aria-label", copy.group);
  }

  function renderIndex() {
    if (!nodes) {
      return;
    }

    projects.forEach((project, position) => {
      const part = nodes.options[position];
      if (!part) {
        return;
      }

      part.num.textContent = stageNumber(position);
      part.name.textContent = project.name;
      part.state.textContent = projectState(project);
    });

    renderPressed();
  }

  function renderPressed() {
    if (!nodes) {
      return;
    }

    nodes.options.forEach((part, position) => {
      part.button.setAttribute(
        "aria-pressed",
        position === activeIndex ? "true" : "false",
      );
    });
  }

  function renderPreview({ preserveActionFocus = false } = {}) {
    if (!nodes) {
      return;
    }

    const project = projects[activeIndex];
    if (!project) {
      return;
    }

    const copy = uiCopy();
    const state = projectState(project);

    if (nodes.fallback.getAttribute("src") !== project.image) {
      nodes.fallback.src = project.image;
    }
    nodes.fallback.alt = `${project.name} preview`;

    nodes.mission.textContent = `${stageCopy().mission} ${stageNumber(
      activeIndex,
    )}`;
    nodes.title.textContent = project.name;
    nodes.value.textContent =
      project.value?.[currentLanguage] || project.value?.en || "";
    nodes.description.textContent =
      project.description[currentLanguage] || project.description.en || "";

    nodes.highlightsLabel.textContent = stageCopy().highlights;
    const achievements =
      project.achievements?.[currentLanguage] ||
      project.achievements?.en ||
      [];
    nodes.highlightsList.replaceChildren(
      ...achievements.slice(0, 3).map((achievement) => {
        const item = document.createElement("li");
        item.textContent = achievement;
        return item;
      }),
    );

    nodes.stackLabel.textContent = stageCopy().stack;
    nodes.stack.replaceChildren(
      ...project.stack.map((technology) => {
        const item = document.createElement("li");
        item.textContent = technology;
        return item;
      }),
    );

    nodes.roleLabel.textContent = stageCopy().role;
    nodes.role.textContent =
      project.role?.[currentLanguage] || project.role?.en || "";
    nodes.statusLabel.textContent = stageCopy().status;
    nodes.status.textContent = state;
    if (state === "PRIVATE") {
      nodes.status.dataset.state = "locked";
    } else {
      delete nodes.status.dataset.state;
    }

    renderActions(project, copy.projects, { preserveActionFocus });
  }

  function renderActions(project, labels, { preserveActionFocus = false } = {}) {
    if (!nodes) {
      return;
    }

    const focusedIndex =
      preserveActionFocus && nodes.actions.contains(document.activeElement)
        ? [...nodes.actions.children].indexOf(document.activeElement)
        : -1;

    const actions = [];

    if (hasUrl(project.live_url)) {
      actions.push(
        actionLink(project.live_url, labels.live, "btn-primary"),
      );
    }
    if (hasUrl(project.app_url)) {
      actions.push(
        actionLink(project.app_url, labels.full, "btn-secondary"),
      );
    }
    if (hasUrl(project.github_url)) {
      actions.push(
        actionLink(project.github_url, labels.github, "btn-secondary"),
      );
    }

    if (actions.length === 0) {
      const fallback = element("span", "btn project-private");
      fallback.textContent = labels.private;
      actions.push(fallback);
    }

    nodes.actions.replaceChildren(...actions);

    // A language switch keeps the same links in the same order, so restoring
    // the index preserves the user's place in the tab sequence.
    if (focusedIndex >= 0) {
      const target = nodes.actions.children[focusedIndex];
      if (target instanceof HTMLElement && typeof target.focus === "function") {
        target.focus({ preventScroll: true });
      }
    }
  }

  function panelTargets() {
    if (!nodes) {
      return [];
    }

    return [
      nodes.mission,
      nodes.title,
      nodes.value,
      nodes.description,
      nodes.roleLabel,
      nodes.role,
      nodes.statusLabel,
      nodes.status,
      nodes.highlightsLabel,
      ...nodes.highlightsList.children,
      nodes.stackLabel,
      ...nodes.stack.children,
      ...nodes.actions.children,
    ].filter((target) => target instanceof HTMLElement);
  }

  function clearPanelStyle(target) {
    target.style.removeProperty("opacity");
    target.style.removeProperty("transform");
  }

  function cancelPanelAnimation() {
    if (panelAnimation) {
      panelAnimation.cancel();
      panelAnimation = null;
    }

    // Cancel can leave inline mid-state behind. Clear it so a language switch,
    // teardown or the next entrance never inherits a low opacity or offset.
    panelTargets().forEach(clearPanelStyle);
  }

  function animatePanel() {
    if (!nodes) {
      return;
    }

    cancelPanelAnimation();

    const targets = panelTargets();
    if (targets.length === 0) {
      return;
    }

    // Prime the from-state synchronously so a rapid re-selection cannot flash
    // the old intermediate values for a frame before the stagger starts.
    targets.forEach((target) => {
      target.style.opacity = "0";
      target.style.transform = `translateY(${PANEL_OFFSET}px)`;
    });

    const animation = animate(targets, {
      y: [PANEL_OFFSET, 0],
      opacity: [0, 1],
      duration: PANEL_DURATION,
      delay: stagger(PANEL_STAGGER),
      ease: "outExpo",
      onComplete: () => {
        // A late callback from an old entrance must not clear the new one.
        if (panelAnimation !== animation) {
          return;
        }
        panelAnimation = null;
        targets.forEach(clearPanelStyle);
      },
    });

    panelAnimation = animation;
  }

  function announceSelection() {
    if (!nodes) {
      return;
    }

    const project = projects[activeIndex];
    if (!project) {
      return;
    }

    nodes.announcer.textContent = `${stageCopy().mission} ${stageNumber(
      activeIndex,
    )} // ${project.name}`;
  }

  // -------------------------------------------------------------------------
  // Selection
  // -------------------------------------------------------------------------

  function select(index, { focus = false, announce = false } = {}) {
    if (!nodes || projects.length === 0) {
      return;
    }

    const next = Math.min(Math.max(index, 0), projects.length - 1);
    const changed = next !== activeIndex;
    activeIndex = next;

    if (changed) {
      // Stop the previous entrance before replacing the copy so no orphan
      // animation keeps writing to old chips or actions.
      cancelPanelAnimation();
      renderPressed();
      renderPreview({ preserveActionFocus: false });
      animatePanel();
    }

    if (announce) {
      announceSelection();
    }

    if (focus) {
      nodes.options[next].button.focus({ preventScroll: true });
    }

    if (!changed) {
      return;
    }

    if (scene?.setImage) {
      const project = projects[activeIndex];
      try {
        scene.setImage(project.image, `${project.name} preview`);
      } catch (error) {
        console.warn("Stage preview could not switch image:", error);
        disposeScene();
      }
    } else if (gateOpen()) {
      // The observer still owns the first load; this only retries after a
      // previously failed module import once the gate is open again.
      ensureScene();
    }
  }

  // -------------------------------------------------------------------------
  // Optional WebGL preview (lazy, non-blocking)
  // -------------------------------------------------------------------------

  function isSectionVisible() {
    return sectionVisible;
  }

  function startObserver() {
    if (observer) {
      return;
    }

    if (!("IntersectionObserver" in window)) {
      sectionVisible = true;
      ensureScene();
      return;
    }

    const target = document.getElementById("projects") || node;
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          sectionVisible = entry.isIntersecting;
          if (entry.isIntersecting) {
            ensureScene();
          }
        });
      },
      { rootMargin: "200px 0px", threshold: 0 },
    );
    observer.observe(target);
  }

  function stopObserver() {
    observer?.disconnect();
    observer = null;
    sectionVisible = false;
  }

  function ensureScene() {
    if (
      !gateOpen() ||
      !isSectionVisible() ||
      !nodes ||
      scene ||
      sceneLoading ||
      sceneUnavailable
    ) {
      return;
    }

    const token = ++sceneToken;
    sceneLoading = true;
    loadScene(token);
  }

  async function loadScene(token) {
    try {
      const mod = await import(STAGE_MODULE);

      if (token !== sceneToken || !gateOpen() || !nodes) {
        return;
      }

      const current = projects[activeIndex];
      if (!current) {
        return;
      }

      const media = nodes.media;
      const instance = await mod.createStage({
        container: media,
        imageUrl: current.image,
        alt: `${current.name} preview`,
        onReady: () => {
          if (token !== sceneToken || !gateOpen()) {
            return;
          }
          media.classList.add("is-webgl");
        },
      });

      if (token !== sceneToken || !gateOpen()) {
        instance?.dispose?.();
        media.classList.remove("is-webgl");
        return;
      }

      scene = instance || null;
      if (!scene) {
        sceneUnavailable = true;
        media.classList.remove("is-webgl");
        console.warn("Stage preview did not return a scene instance.");
        return;
      }

      // The user may have changed the selection while the module was loading.
      const latest = projects[activeIndex];
      if (latest && latest.image !== current.image) {
        try {
          scene.setImage?.(latest.image, `${latest.name} preview`);
        } catch (error) {
          console.warn("Stage preview could not switch image:", error);
          disposeScene();
        }
      }
    } catch (error) {
      if (!destroyed && token === sceneToken) {
        sceneUnavailable = true;
        if (nodes) {
          nodes.media.classList.remove("is-webgl");
          nodes.media
            .querySelectorAll("canvas")
            .forEach((canvas) => canvas.remove());
        }
        console.warn("Stage preview unavailable, keeping the image:", error);
      }
    } finally {
      if (token === sceneToken) {
        sceneLoading = false;
      }
    }
  }

  function disposeScene() {
    sceneToken += 1;
    sceneLoading = false;
    sceneUnavailable = false;

    const instance = scene;
    scene = null;

    if (instance?.dispose) {
      try {
        instance.dispose();
      } catch (error) {
        console.warn("Stage preview disposal failed:", error);
      }
    }

    if (nodes) {
      nodes.media.classList.remove("is-webgl");
      // Defensive cleanup: a failed disposal must not leave a canvas behind.
      nodes.media.querySelectorAll("canvas").forEach((canvas) => canvas.remove());
    }
  }

  // -------------------------------------------------------------------------
  // Media gate
  // -------------------------------------------------------------------------

  function activate() {
    if (destroyed) {
      return;
    }

    active = true;
    if (!built) {
      build();
    }

    node.hidden = false;
    startObserver();
  }

  function deactivate() {
    active = false;
    stopObserver();
    disposeScene();

    if (node) {
      node.hidden = true;
    }
  }

  function onDesktopChange(event) {
    if (destroyed) {
      return;
    }

    if (event.matches) {
      activate();
    } else {
      deactivate();
    }
  }

  function onPointerChange() {
    if (destroyed || !active) {
      return;
    }

    if (gateOpen()) {
      if (sectionVisible) {
        ensureScene();
      }
    } else {
      disposeScene();
    }
  }

  // -------------------------------------------------------------------------
  // Public lifecycle
  // -------------------------------------------------------------------------

  function refresh() {
    if (!nodes) {
      return;
    }

    // Language switches update copy in place; never replay the entrance.
    cancelPanelAnimation();
    renderCopy();
    renderIndex();
    renderPreview({ preserveActionFocus: true });

    // The live region must not replay old-language copy after a switch.
    nodes.announcer.textContent = "";

    // A new language may change descriptions and action labels; rebuild the
    // scene so any text baked into a texture is refreshed too.
    disposeScene();
    if (gateOpen() && sectionVisible) {
      ensureScene();
    }
  }

  function destroy() {
    if (destroyed) {
      return;
    }
    destroyed = true;
    active = false;

    desktopQuery?.removeEventListener?.("change", onDesktopChange);
    pointerQuery?.removeEventListener?.("change", onPointerChange);

    stopObserver();
    disposeScene();
    cancelPanelAnimation();
    domController?.abort();
    domController = null;

    if (node) {
      node.replaceChildren();
      node.hidden = true;
    }

    nodes = null;
    built = false;
  }

  desktopQuery?.addEventListener?.("change", onDesktopChange);
  pointerQuery?.addEventListener?.("change", onPointerChange);

  if (desktopMatches()) {
    activate();
  }

  return { refresh, destroy };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function element(tag, className) {
  const node = document.createElement(tag);
  node.className = className;
  return node;
}

function hasUrl(url) {
  if (typeof url !== "string") {
    return false;
  }
  const value = url.trim();
  return value !== "" && value !== "#";
}

function projectState(project) {
  if (hasUrl(project.live_url) || hasUrl(project.app_url)) {
    return "LIVE";
  }
  if (hasUrl(project.github_url)) {
    return "REPO";
  }
  return "PRIVATE";
}

function actionLink(url, label, variant) {
  const link = document.createElement("a");
  link.className = `btn ${variant}`;
  link.href = url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = label;
  return link;
}
