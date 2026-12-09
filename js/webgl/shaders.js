/**
 * Boss Select stage shaders.
 *
 * The stage is a single full-screen quad rendered with an orthographic camera.
 * The fragment pass stays deliberately small: a cover-cropped texture fetch
 * chain (three taps for a subtle RGB split), one lens distortion, fine
 * scanlines and a vignette. No noise, no render targets, no post-processing.
 *
 * Crossfade cost: the steady state samples only uTexturePrev (3 taps). While
 * uTransition is between 0 and 1 the pass samples both textures (6 taps) and
 * mixes them with smoothstep. That window is limited to 520 ms in stage.js and
 * the branch is uniform, so the 60 FPS budget is unaffected once the fade
 * settles. There are never more than two textures bound at the same time.
 */

// The quad is already in clip space (-1..1), so the vertex pass only needs to
// forward the UVs. Keeping it trivial makes the cost independent of the DOM
// size and avoids any vertex displacement on the preview.
export const stageVertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

export const stageFragmentShader = /* glsl */ `
  varying vec2 vUv;

  uniform sampler2D uTexturePrev;
  uniform sampler2D uTextureNext;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uVelocity;
  uniform float uHover;
  uniform float uTransition;
  uniform float uTexAspect;

  const float PI = 3.14159265;

  // Replicate object-fit: cover for the 16:9 raster inside a container whose
  // aspect ratio can drift on resize. uv stays in screen space so the pointer
  // lens and the vignette remain circular on screen.
  vec2 coverUv(vec2 uv, float screenAspect) {
    vec2 scale = vec2(1.0);
    if (screenAspect > uTexAspect) {
      scale.y = uTexAspect / screenAspect;
    } else {
      scale.x = screenAspect / uTexAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  // One RGB-split sample chain: center green, shifted red/blue. Called at most
  // twice per fragment during the crossfade, never in a loop.
  vec3 sampleStage(sampler2D map, vec2 uv, vec2 shift) {
    vec3 color;
    color.r = texture2D(map, clamp(uv + shift, 0.0, 1.0)).r;
    color.g = texture2D(map, uv).g;
    color.b = texture2D(map, clamp(uv - shift, 0.0, 1.0)).b;
    return color;
  }

  void main() {
    float screenAspect = uResolution.x / max(uResolution.y, 1.0);
    float hover = clamp(uHover, 0.0, 1.0);
    float transition = clamp(uTransition, 0.0, 1.0);
    vec2 uv = vUv;

    // Pointer lens, limited to a small radius around the cursor. uHover is
    // animated by Anime.js to deepen the liquid push without touching the mesh.
    vec2 delta = uv - uMouse;
    delta.x *= screenAspect;
    float distanceToPointer = length(delta);
    float lens = exp(-distanceToPointer * distanceToPointer * 26.0);
    vec2 push = delta / max(distanceToPointer, 0.0001);
    push.x /= screenAspect;
    uv -= push * lens * (0.0018 + 0.0095 * hover);

    // Very low-frequency time drift: it keeps the still preview alive without
    // reading as a wobble.
    uv.x += sin(uv.y * 9.0 + uTime * 0.45) * 0.0012;
    uv.y += cos(uv.x * 7.0 - uTime * 0.38) * 0.001;

    // External velocity (Anime.js) adds a short horizontal smear on selection
    // changes. Clamped so an accidental large value cannot tear the frame.
    float speed = clamp(abs(uVelocity), 0.0, 1.0);
    uv.x += sin(uv.y * 13.0 + uTime * 2.1) * speed * 0.008;
    uv.y += cos(uv.x * 10.0 - uTime * 1.7) * speed * 0.004;

    // Slight overscan hides the sampler edge while the lens pushes the UVs.
    vec2 texUv = coverUv(uv, screenAspect);
    texUv = clamp((texUv - 0.5) * 1.012 + 0.5, 0.0, 1.0);

    // Crossfade pulse: peaks at mid-fade and returns to zero at both ends, so
    // the stable states never inherit a residual offset.
    float pulse = sin(transition * PI);
    texUv += vec2(0.0032, -0.0058) * pulse;

    // Edge-weighted chromatic split. The center stays crisp; the corners carry
    // the CRT character. uHover only deepens it a touch; the crossfade adds a
    // short extra separation to sell the texture swap.
    vec2 edge = vUv - 0.5;
    float edgeWeight = smoothstep(0.18, 0.78, length(edge));
    vec2 shift = edge * (0.0011 + 0.0035 * speed + 0.0015 * hover) * (0.35 + edgeWeight);
    shift += vec2(0.0018, 0.0008) * pulse;

    // Uniform branch: 3 taps in the steady state, 6 taps only while fading.
    vec3 color;
    if (transition <= 0.0001) {
      color = sampleStage(uTexturePrev, texUv, shift);
    } else if (transition >= 0.9999) {
      color = sampleStage(uTextureNext, texUv, shift);
    } else {
      vec3 previous = sampleStage(uTexturePrev, texUv, shift);
      vec3 next = sampleStage(uTextureNext, texUv, shift);
      color = mix(previous, next, smoothstep(0.0, 1.0, transition));
    }

    // Fine scanlines. The CSS layer already draws a 1px CRT rule, so this pass
    // only adds a low-amplitude shimmer.
    float scanline = 0.5 + 0.5 * sin(vUv.y * 430.0 - uTime * 7.0);
    color *= mix(1.0, 0.93 + 0.07 * scanline, 0.34);

    // Blue-leaning vignette that matches the panel surface.
    float vignette = 1.0 - smoothstep(
      0.32,
      0.95,
      length((vUv - 0.5) * vec2(1.06, 0.96))
    );
    color *= mix(vec3(0.7, 0.76, 0.96), vec3(1.0), vignette);

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;
