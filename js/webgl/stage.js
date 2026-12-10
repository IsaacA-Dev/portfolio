import { animate } from "animejs";

import {
  stageFragmentShader,
  stageVertexShader,
} from "./shaders.js?v=11";

/**
 * Boss Select WebGL stage.
 *
 * A small, self-contained Three.js scene that paints one project preview on a
 * full-screen quad inside `.stage-media`. It deliberately owns its canvas,
 * observers, listeners and GPU resources so the motion layer can mount and
 * tear it down without leaking into the rest of the page.
 *
 * Preview sources go through the same pipeline: SVG placeholders and real
 * raster captures (PNG, WebP, JPEG or any format the browser can decode) are
 * baked into an opaque 1280x720 canvas with an object-fit: cover draw. The
 * fragment shader applies the same cover rule against the live container
 * aspect, so a 16:10 capture is center-cropped instead of stretched.
 *
 * The module only loads `three` after `createStage` has passed the desktop gate
 * and is called through a dynamic import; there is no top-level Three import.
 */

const RASTER_WIDTH = 1280;
const RASTER_HEIGHT = 720;
const RASTER_ASPECT = RASTER_WIDTH / RASTER_HEIGHT;

const FALLBACK_STAGE_WIDTH = 960;
const FALLBACK_STAGE_HEIGHT = 540;

const MAX_PIXEL_RATIO = 1.5;
const MAX_DELTA = 0.05;
const MOUSE_DAMPING = 9;

const CROSSFADE_DURATION = 520;
const HOVER_DURATION = 450;

const STAGE_BACKGROUND = "#141522";

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function report(callback, ...args) {
  if (typeof callback !== "function") {
    return;
  }

  try {
    callback(...args);
  } catch (error) {
    console.error("Stage callback failed:", error);
  }
}

function queryMatches(query) {
  try {
    return window.matchMedia?.(query)?.matches === true;
  } catch {
    return false;
  }
}

/**
 * The motion layer performs the same checks before importing this module. They
 * are repeated here because `createStage` is a public boundary and because the
 * environment can change during the dynamic `three` import.
 */
function passesStageGate() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  return (
    queryMatches("(pointer: fine)") &&
    queryMatches("(min-width: 1024px)") &&
    queryMatches("(prefers-reduced-motion: no-preference)")
  );
}

function waitForImageLoad(image) {
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      image.removeEventListener("load", handleLoad);
      image.removeEventListener("error", handleError);
    };

    const handleLoad = () => {
      cleanup();
      resolve();
    };

    const handleError = () => {
      cleanup();
      reject(new Error("The stage image could not be loaded."));
    };

    image.addEventListener("load", handleLoad, { once: true });
    image.addEventListener("error", handleError, { once: true });
  });
}

/**
 * Load a preview image without assuming its format. SVG placeholders, PNG,
 * WebP and any other browser-decodable source take this path.
 *
 * The explicit 1280x720 attributes are attached before `src` so an SVG with
 * only a viewBox still has a layout box to decode into; raster images ignore
 * them for intrinsic size and keep their real naturalWidth/naturalHeight.
 *
 * `decode()` is the normal fast path. A few Safari/SVG (and older WebP)
 * combinations reject a decode that still produces a valid bitmap, so a
 * rejected decode waits for the `load` event before failing. A real network or
 * parse error rejects through both paths.
 */
async function loadStageImage(url) {
  const image = new Image();

  image.width = RASTER_WIDTH;
  image.height = RASTER_HEIGHT;
  image.decoding = "async";

  // Attach the load listeners before `src` so a cached response cannot settle
  // the image before we are listening.
  const loaded = waitForImageLoad(image);
  image.crossOrigin = "anonymous";
  image.src = url;

  let decodeError = null;

  try {
    if (typeof image.decode === "function") {
      await image.decode();
    } else {
      await loaded;
    }
  } catch (error) {
    decodeError = error;

    // A rejected decode can still produce a valid bitmap in Safari. Wait for
    // the load event; a real network/decode failure rejects here.
    try {
      await loaded;
    } catch (loadError) {
      throw new Error(`The stage image could not be loaded: ${url}`, {
        cause: loadError ?? decodeError ?? undefined,
      });
    }
  }

  return image;
}

/**
 * Bake any loaded image (SVG, PNG, WebP, JPEG...) into an opaque 1280x720
 * canvas using an object-fit: cover draw. The shader applies the same cover
 * rule against the container aspect, so a 16:10 capture is center-cropped
 * here, never stretched, and the 16:9 texture continues to fill the preview.
 *
 * The flat STAGE_BACKGROUND fill guarantees the texture never contains
 * transparent holes, so alpha in a PNG/WebP source cannot flash the panel
 * underneath. Sources without intrinsic dimensions (some SVGs) fall back to
 * the explicit 1280x720 box instead of dividing by zero.
 */
function rasterizeStageImage(image) {
  const canvas = document.createElement("canvas");
  canvas.width = RASTER_WIDTH;
  canvas.height = RASTER_HEIGHT;

  const context =
    canvas.getContext("2d", { alpha: false }) || canvas.getContext("2d");

  if (!context) {
    throw new Error("The stage could not create a 2D raster context.");
  }

  context.fillStyle = STAGE_BACKGROUND;
  context.fillRect(0, 0, RASTER_WIDTH, RASTER_HEIGHT);

  const hasNaturalSize =
    image.naturalWidth > 0 && image.naturalHeight > 0;
  const sourceWidth = hasNaturalSize ? image.naturalWidth : RASTER_WIDTH;
  const sourceHeight = hasNaturalSize ? image.naturalHeight : RASTER_HEIGHT;

  // object-fit: cover. The larger ratio fills both axes; the centered draw
  // below clips the overflow, which keeps a 16:10 source undistorted.
  const scale = Math.max(
    RASTER_WIDTH / sourceWidth,
    RASTER_HEIGHT / sourceHeight,
  );
  const drawWidth = sourceWidth * scale;
  const drawHeight = sourceHeight * scale;

  context.imageSmoothingEnabled = true;
  if ("imageSmoothingQuality" in context) {
    context.imageSmoothingQuality = "high";
  }

  context.drawImage(
    image,
    (RASTER_WIDTH - drawWidth) / 2,
    (RASTER_HEIGHT - drawHeight) / 2,
    drawWidth,
    drawHeight,
  );

  return canvas;
}

/**
 * Mount the stage. Returns `null` when the element or the desktop gate is not
 * available; no canvas, listeners or observers are created in that case.
 *
 * The returned uniforms are plain Anime.js targets:
 *   animate(stage.uniforms.uHover, { value: 1, duration: 450, ease: "outQuart" });
 *
 * Preview URLs may be SVG placeholders or raster captures (.png, .webp,
 * .jpg...). Each source is baked to 1280x720 with an object-fit: cover draw;
 * the fragment shader repeats cover for the live container aspect, so a 16:10
 * capture is cropped, not deformed.
 *
 * `setImage` keeps at most two textures alive: the committed preview
 * (`uTexturePrev`) and the incoming preview (`uTextureNext`). `uTransition`
 * is animated from 0 to 1 over 520 ms and the shader mixes the pair. Once the
 * fade completes both samplers point at the new texture and the old one is
 * disposed.
 *
 * @param {{
 *   container?: Element | null,
 *   imageUrl?: string,
 *   alt?: string,
 *   onReady?: (stage: object) => void,
 *   onError?: (error: unknown) => void,
 * }} [options]
 */
export async function createStage({
  container,
  imageUrl,
  alt = "",
  onReady,
  onError,
} = {}) {
  if (
    !container ||
    container.nodeType !== 1 ||
    typeof container.appendChild !== "function" ||
    typeof container.getBoundingClientRect !== "function"
  ) {
    return null;
  }

  if (!passesStageGate()) {
    return null;
  }

  let THREE;

  try {
    THREE = await import("three");
  } catch (error) {
    report(onError, error);
    return null;
  }

  // The viewport or the motion preference may have changed while the module
  // was downloading. Respect the gate before touching the DOM.
  if (!passesStageGate()) {
    return null;
  }

  const canvas = document.createElement("canvas");
  canvas.className = "stage-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = RASTER_WIDTH;
  canvas.height = RASTER_HEIGHT;
  container.appendChild(canvas);

  let renderer;

  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (error) {
    canvas.remove();
    report(onError, error);
    return null;
  }

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO),
  );
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setClearColor(0x000000, 0);

  let scene = new THREE.Scene();
  let camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camera.position.z = 1;

  let geometry = new THREE.PlaneGeometry(2, 2);
  const uniforms = {
    uTexturePrev: { value: null },
    uTextureNext: { value: null },
    uTransition: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uTime: { value: 0 },
    uVelocity: { value: 0 },
    uHover: { value: 0 },
    uTexAspect: { value: RASTER_ASPECT },
  };

  let material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: stageVertexShader,
    fragmentShader: stageFragmentShader,
    depthTest: false,
    depthWrite: false,
    transparent: true,
    toneMapped: false,
  });

  let mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  let destroyed = false;
  let currentTexture = null;
  let currentUrl = "";
  let incomingTexture = null;
  let incomingUrl = "";
  let loadToken = 0;
  let crossfadeId = 0;
  let crossfadeAnimation = null;
  let hoverAnimation = null;
  let readyNotified = false;
  let hasPainted = false;
  let fallbackRaised = false;

  let rafId = 0;
  let lastFrameTime = 0;
  let documentVisible = !document.hidden;
  let isIntersecting = false;

  let bufferWidth = 0;
  let bufferHeight = 0;
  let lastPixelRatio = 0;

  let intersectionObserver = null;
  let resizeObserver = null;

  const pointerTarget = new THREE.Vector2(0.5, 0.5);
  const liveTextures = new Set();

  function getFallbackImage() {
    if (!container) {
      return null;
    }

    let fallback = null;

    try {
      fallback = container.querySelector(".stage-fallback");
    } catch {
      fallback = null;
    }

    if (fallback?.tagName === "IMG") {
      return fallback;
    }

    const nested = fallback?.querySelector?.("img");
    if (nested) {
      return nested;
    }

    return container.querySelector("img");
  }

  function updateFallbackAlt(nextAlt) {
    const fallbackImage = getFallbackImage();
    if (fallbackImage) {
      fallbackImage.alt = nextAlt;
    }
  }

  function updateSize() {
    if (destroyed || !container || !renderer) {
      return;
    }

    const rect = container.getBoundingClientRect();
    let width = container.clientWidth || Math.round(rect.width);
    let height = container.clientHeight || Math.round(rect.height);

    if (width <= 0 && height <= 0) {
      width = FALLBACK_STAGE_WIDTH;
      height = FALLBACK_STAGE_HEIGHT;
    } else if (width <= 0) {
      width = Math.round(height * RASTER_ASPECT);
    } else if (height <= 0) {
      height = Math.round(width / RASTER_ASPECT);
    }

    width = Math.max(1, width);
    height = Math.max(1, height);

    const pixelRatio = Math.min(
      window.devicePixelRatio || 1,
      MAX_PIXEL_RATIO,
    );

    if (
      width === bufferWidth &&
      height === bufferHeight &&
      pixelRatio === lastPixelRatio
    ) {
      return;
    }

    bufferWidth = width;
    bufferHeight = height;
    lastPixelRatio = pixelRatio;

    // The drawing buffer gets explicit attributes before the next render;
    // CSS still owns the displayed size.
    canvas.width = Math.max(1, Math.round(width * pixelRatio));
    canvas.height = Math.max(1, Math.round(height * pixelRatio));

    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);

    uniforms.uResolution.value.set(width, height);

    camera.left = -1;
    camera.right = 1;
    camera.top = 1;
    camera.bottom = -1;
    camera.updateProjectionMatrix();
  }

  function paint() {
    if (destroyed || !renderer || !currentTexture) {
      return false;
    }

    updateSize();

    try {
      renderer.render(scene, camera);
      hasPainted = true;
      return true;
    } catch (error) {
      hasPainted = false;
      report(onError, error);
      return false;
    }
  }

  /**
   * A failed swap after the stage was visible must not keep an old project
   * texture on screen: reveal the fallback (already updated by stage-select)
   * and stop paying for frames until a new texture is ready.
   */
  function raiseFallback() {
    if (!container || !currentTexture) {
      return;
    }

    fallbackRaised = true;
    container.classList.remove("is-webgl");
    canvas.style.visibility = "hidden";
    stopLoop();
  }

  function lowerFallback() {
    if (!container || !fallbackRaised) {
      return;
    }

    fallbackRaised = false;
    canvas.style.visibility = "";
    container.classList.add("is-webgl");
  }

  function shouldRender() {
    return (
      !destroyed &&
      Boolean(currentTexture) &&
      !fallbackRaised &&
      isIntersecting &&
      documentVisible
    );
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    lastFrameTime = 0;
  }

  function startLoop() {
    if (rafId || !shouldRender()) {
      return;
    }

    lastFrameTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function syncLoop() {
    if (shouldRender()) {
      startLoop();
    } else {
      stopLoop();
    }
  }

  function tick(now) {
    rafId = 0;

    if (!shouldRender()) {
      lastFrameTime = 0;
      return;
    }

    const delta = lastFrameTime
      ? Math.min(Math.max((now - lastFrameTime) / 1000, 0), MAX_DELTA)
      : 0;

    lastFrameTime = now;

    uniforms.uTime.value += delta;

    const damping = 1 - Math.exp(-MOUSE_DAMPING * delta);
    uniforms.uMouse.value.lerp(pointerTarget, damping);

    try {
      renderer.render(scene, camera);
    } catch (error) {
      hasPainted = false;
      report(onError, error);
      raiseFallback();
      stopLoop();
      return;
    }

    if (shouldRender()) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function handlePointerMove(event) {
    if (!container || event.pointerType === "touch") {
      return;
    }

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }

    pointerTarget.set(
      clamp((event.clientX - rect.left) / rect.width, 0, 1),
      clamp(1 - (event.clientY - rect.top) / rect.height, 0, 1),
    );
  }

  function handlePointerReset() {
    pointerTarget.set(0.5, 0.5);
  }

  function animateHover(value) {
    if (destroyed) {
      return;
    }

    const next = clamp(value, 0, 1);

    if (hoverAnimation) {
      try {
        // Cancel without reverting; Anime.js v4 keeps the current value so a
        // quick enter/leave retargets from wherever the hover is right now.
        hoverAnimation.cancel();
      } catch (error) {
        console.warn("Stage hover cancellation failed:", error);
      }
      hoverAnimation = null;
    }

    if (Math.abs(uniforms.uHover.value - next) < 0.0001) {
      uniforms.uHover.value = next;
      return;
    }

    hoverAnimation = animate(uniforms.uHover, {
      value: next,
      duration: HOVER_DURATION,
      ease: "outQuart",
    });
  }

  function handlePointerEnter(event) {
    if (!container || event.pointerType === "touch") {
      return;
    }

    // Seed the lens at the entry point so the first hover frame is not drawn
    // toward the default screen center.
    handlePointerMove(event);
    animateHover(1);
  }

  function handlePointerLeave() {
    handlePointerReset();
    animateHover(0);
  }

  function handleVisibilityChange() {
    documentVisible = document.visibilityState !== "hidden";

    if (documentVisible) {
      lastFrameTime = performance.now();
    }

    syncLoop();
  }

  function handleIntersection(entries) {
    for (const entry of entries) {
      if (entry.target === container) {
        isIntersecting = entry.isIntersecting;
      }
    }

    syncLoop();
  }

  function handleResize() {
    updateSize();

    if (!rafId && isIntersecting && documentVisible) {
      syncLoop();
    }
  }

  function handleResizeObserver() {
    updateSize();
  }

  function handleContextLost(event) {
    event.preventDefault();
    raiseFallback();
    stopLoop();
  }

  function handleContextRestored() {
    bufferWidth = 0;
    bufferHeight = 0;
    lastPixelRatio = 0;
    updateSize();

    if (currentTexture) {
      if (paint()) {
        lowerFallback();
      }
    }

    syncLoop();
  }

  function createTexture(sourceCanvas) {
    const texture = new THREE.CanvasTexture(sourceCanvas);

    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = true;
    texture.anisotropy = Math.min(
      4,
      renderer.capabilities?.getMaxAnisotropy?.() ?? 1,
    );
    texture.needsUpdate = true;

    return texture;
  }

  function trackTexture(texture) {
    liveTextures.add(texture);
    return texture;
  }

  function releaseTexture(texture) {
    if (!texture) {
      return;
    }

    liveTextures.delete(texture);

    try {
      texture.dispose();
    } catch (error) {
      console.warn("Stage texture disposal failed:", error);
    }
  }

  /**
   * Both samplers point at the committed texture and the blend is parked at 0.
   * With `prev === next` the shader is visually identical at either end of the
   * transition, so committing a crossfade cannot flash.
   */
  function syncStableUniforms() {
    uniforms.uTexturePrev.value = currentTexture;
    uniforms.uTextureNext.value = currentTexture;
    uniforms.uTransition.value = 0;
  }

  function cancelCrossfade() {
    crossfadeId += 1;

    const animation = crossfadeAnimation;
    crossfadeAnimation = null;

    if (animation) {
      try {
        // Anime.js v4 cancel() pauses without reverting the target; the caller
        // decides which side of the fade becomes the new stable texture.
        animation.cancel();
      } catch (error) {
        console.warn("Stage crossfade cancellation failed:", error);
      }
    }
  }

  function commitIncoming() {
    if (!incomingTexture) {
      syncStableUniforms();
      return;
    }

    const previous = currentTexture;
    const next = incomingTexture;

    currentTexture = next;
    currentUrl = incomingUrl;
    incomingTexture = null;
    incomingUrl = "";

    // Rebind both samplers before disposing the outgoing texture.
    syncStableUniforms();

    if (previous && previous !== next) {
      releaseTexture(previous);
    }
  }

  /**
   * Flatten an in-flight crossfade before the two texture slots are reused.
   * Passing `preferIncoming: false` returns to the committed texture (used when
   * the user reselects it); otherwise the more visible side is kept so a quick
   * triple-selection does not snap back to the oldest image.
   */
  function settleCrossfade({ preferIncoming = null } = {}) {
    if (!incomingTexture) {
      cancelCrossfade();
      syncStableUniforms();
      return;
    }

    const progress = clamp(uniforms.uTransition.value, 0, 1);
    const keepIncoming =
      preferIncoming === null ? progress >= 0.5 : preferIncoming;

    cancelCrossfade();

    if (keepIncoming) {
      commitIncoming();
      return;
    }

    const discarded = incomingTexture;
    incomingTexture = null;
    incomingUrl = "";

    // Park the samplers on the committed texture before releasing the
    // outgoing one.
    syncStableUniforms();

    if (discarded && discarded !== currentTexture) {
      releaseTexture(discarded);
    }
  }

  function startCrossfadeAnimation() {
    if (destroyed || !incomingTexture) {
      return;
    }

    crossfadeId += 1;
    const animationId = crossfadeId;

    crossfadeAnimation = animate(uniforms.uTransition, {
      value: 1,
      duration: CROSSFADE_DURATION,
      ease: "outQuart",
      onComplete: () => {
        if (destroyed || animationId !== crossfadeId) {
          return;
        }

        crossfadeAnimation = null;
        commitIncoming();
        syncLoop();
      },
    });
  }

  /**
   * Reveal the canvas after a texture is bound. The initial load must paint at
   * least once before `onReady`; later swaps can reuse the running loop.
   */
  function revealStable() {
    if (!hasPainted && !paint()) {
      raiseFallback();
      return false;
    }

    lowerFallback();
    syncLoop();

    if (!readyNotified) {
      readyNotified = true;
      report(onReady, api);
    }

    return true;
  }

  function beginCrossfade(nextTexture, url) {
    if (destroyed) {
      releaseTexture(nextTexture);
      return false;
    }

    // Reselecting the stable project: stop any fade away from it and drop the
    // duplicate texture the loader just produced.
    if (currentTexture && url === currentUrl) {
      settleCrossfade({ preferIncoming: false });
      releaseTexture(nextTexture);
      return revealStable();
    }

    // The same preview is already fading in. Keep the existing animation
    // instead of restarting it from zero.
    if (incomingTexture && url === incomingUrl) {
      releaseTexture(nextTexture);
      return revealStable();
    }

    if (incomingTexture) {
      settleCrossfade();
    }

    // Settling a completed fade can promote the incoming image to current;
    // if that is this URL, the freshly rasterized texture is redundant.
    if (currentTexture && url === currentUrl) {
      releaseTexture(nextTexture);
      syncStableUniforms();
      return revealStable();
    }

    trackTexture(nextTexture);

    if (!currentTexture) {
      currentTexture = nextTexture;
      currentUrl = url;
      syncStableUniforms();
    } else {
      incomingTexture = nextTexture;
      incomingUrl = url;
      uniforms.uTexturePrev.value = currentTexture;
      uniforms.uTextureNext.value = nextTexture;
      uniforms.uTransition.value = 0;
      startCrossfadeAnimation();
    }

    return revealStable();
  }

  /**
   * Swap the preview without recreating the canvas, renderer or material.
   * SVG, PNG and WebP URLs share this path. A monotonically increasing token
   * keeps a slow, older image request from overwriting the most recent
   * selection, and each superseded or replaced texture is released.
   */
  async function setImage(url, nextAlt = "") {
    if (destroyed) {
      return false;
    }

    updateFallbackAlt(nextAlt);

    if (typeof url !== "string" || url.length === 0) {
      report(
        onError,
        new Error("createStage.setImage requires a non-empty image URL."),
      );
      return false;
    }

    // Invalidate any older in-flight rasterization before the early return.
    // Without this, selecting the current project again would leave a slow
    // previous request as the newest token and it would win the race.
    const token = ++loadToken;

    if (url === currentUrl && currentTexture && hasPainted) {
      // Returning to the committed project while another preview is fading in
      // must cancel the fade and drop the outgoing texture immediately.
      settleCrossfade({ preferIncoming: false });
      lowerFallback();
      syncLoop();
      return true;
    }

    if (incomingTexture && url === incomingUrl) {
      // A newer request for the same preview must not restart the fade.
      lowerFallback();
      syncLoop();
      return true;
    }

    try {
      const image = await loadStageImage(url);

      if (destroyed || token !== loadToken) {
        return false;
      }

      const sourceCanvas = rasterizeStageImage(image);

      if (destroyed || token !== loadToken) {
        return false;
      }

      const nextTexture = createTexture(sourceCanvas);

      if (destroyed || token !== loadToken) {
        releaseTexture(nextTexture);
        return false;
      }

      return beginCrossfade(nextTexture, url);
    } catch (error) {
      if (!destroyed && token === loadToken) {
        raiseFallback();
        report(onError, error);
      }

      return false;
    }
  }

  function resize() {
    if (destroyed) {
      return;
    }

    updateSize();
    syncLoop();
  }

  function dispose() {
    if (destroyed) {
      return;
    }

    destroyed = true;
    loadToken += 1;

    cancelCrossfade();

    if (hoverAnimation) {
      try {
        hoverAnimation.cancel();
      } catch (error) {
        console.warn("Stage hover cancellation failed:", error);
      }
      hoverAnimation = null;
    }

    stopLoop();

    intersectionObserver?.disconnect();
    intersectionObserver = null;

    resizeObserver?.disconnect();
    resizeObserver = null;

    if (container) {
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerenter", handlePointerEnter);
      container.removeEventListener("pointerleave", handlePointerLeave);
      container.removeEventListener("pointercancel", handlePointerLeave);
      container.classList.remove("is-webgl");
    }

    document.removeEventListener("visibilitychange", handleVisibilityChange);
    window.removeEventListener("resize", handleResize);

    canvas.removeEventListener("webglcontextlost", handleContextLost);
    canvas.removeEventListener("webglcontextrestored", handleContextRestored);

    // Drop every live sampler reference before releasing the GPU textures.
    uniforms.uTexturePrev.value = null;
    uniforms.uTextureNext.value = null;
    uniforms.uTransition.value = 0;
    uniforms.uHover.value = 0;
    currentTexture = null;
    incomingTexture = null;
    currentUrl = "";
    incomingUrl = "";

    for (const texture of [...liveTextures]) {
      releaseTexture(texture);
    }
    liveTextures.clear();

    scene.remove(mesh);
    geometry.dispose();
    material.dispose();

    try {
      renderer.dispose();
    } catch (error) {
      console.warn("Stage renderer disposal failed:", error);
    }

    try {
      renderer.forceContextLoss?.();
    } catch (error) {
      console.warn("Stage context loss failed:", error);
    }

    canvas.width = 1;
    canvas.height = 1;
    canvas.remove();

    scene = null;
    camera = null;
    geometry = null;
    material = null;
    mesh = null;
    renderer = null;

    pointerTarget.set(0.5, 0.5);
    hasPainted = false;
    fallbackRaised = false;
    bufferWidth = 0;
    bufferHeight = 0;
    lastPixelRatio = 0;
    documentVisible = false;
    isIntersecting = false;

    container = null;
    onReady = null;
    onError = null;
  }

  const api = {
    uniforms,

    /** Active project texture shader uniforms, ready for Anime.js v4. */
    get uTime() {
      return uniforms.uTime;
    },
    get uMouse() {
      return uniforms.uMouse;
    },
    get uVelocity() {
      return uniforms.uVelocity;
    },
    get uHover() {
      return uniforms.uHover;
    },
    get uTransition() {
      return uniforms.uTransition;
    },
    get uTexturePrev() {
      return uniforms.uTexturePrev;
    },
    get uTextureNext() {
      return uniforms.uTextureNext;
    },

    setImage,
    resize,
    dispose,
  };

  // Observe before the initial load so a resize during rasterization is not
  // lost. The texture application will start the loop if the stage is visible.
  container.addEventListener("pointermove", handlePointerMove, {
    passive: true,
  });
  container.addEventListener("pointerenter", handlePointerEnter, {
    passive: true,
  });
  container.addEventListener("pointerleave", handlePointerLeave, {
    passive: true,
  });
  container.addEventListener("pointercancel", handlePointerLeave, {
    passive: true,
  });
  document.addEventListener("visibilitychange", handleVisibilityChange);
  window.addEventListener("resize", handleResize, { passive: true });
  canvas.addEventListener("webglcontextlost", handleContextLost, false);
  canvas.addEventListener("webglcontextrestored", handleContextRestored, false);

  if ("IntersectionObserver" in window) {
    intersectionObserver = new IntersectionObserver(handleIntersection, {
      threshold: 0.01,
    });
    intersectionObserver.observe(container);
  } else {
    isIntersecting = true;
  }

  if ("ResizeObserver" in window) {
    resizeObserver = new ResizeObserver(handleResizeObserver);
    resizeObserver.observe(container);
  }

  updateFallbackAlt(alt);
  updateSize();

  if (imageUrl) {
    await setImage(imageUrl, alt);
  }

  if (destroyed) {
    return null;
  }

  return api;
}
