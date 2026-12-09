import { animate, scrambleText, splitText, stagger } from "animejs";

const TITLE_SELECTOR = ".dialogue-title, .section-title";
const KICKER_SELECTOR = ".dialogue-eyebrow, .section-kicker";

/**
 * Editorial reveals: split titles, scrambled kickers and real counters.
 * `cancel()` stops animations without touching the text; `destroy()` restores
 * the original text and is used when the component layer re-renders.
 */
export function initReveals({ reducedMotion = false } = {}) {
  if (reducedMotion) {
    return {
      cancel() {},
      destroy() {},
    };
  }

  let cancelled = false;
  let textRestored = false;
  const titleEntries = [];
  const kickerEntries = [];
  const counterAnimations = [];
  let counterObserver = null;

  const titles = [...document.querySelectorAll(TITLE_SELECTOR)];
  titles.forEach((title) => {
    // A previous split can leave a stale aria-label behind; the new language
    // text is already in the DOM at this point.
    title.removeAttribute("aria-label");

    const split = splitText(title, {
      lines: { wrap: "clip" },
      chars: false,
      accessible: true,
    });

    // The splitter fills `lines` asynchronously after the pixel font is ready.
    // Track the splitter immediately so pagehide/bfcache can always revert it.
    const entry = {
      title,
      split,
      animation: null,
      observer: null,
    };
    titleEntries.push(entry);

    // `addEffect` runs once the split is ready and re-runs after its internal
    // ResizeObserver re-splits the title. This is the supported lifecycle hook.
    split.addEffect(() => {
      if (cancelled) {
        return () => {};
      }

      const lines = split.lines;
      if (!lines || lines.length === 0) {
        return () => {};
      }

      entry.animation?.cancel();
      entry.observer?.disconnect();

      lines.forEach((line) => {
        line.style.transform = "translateY(110%)";
        line.style.opacity = "0";
        line.style.willChange = "transform, opacity";
      });

      const animation = animate(lines, {
        y: ["110%", "0%"],
        opacity: [0, 1],
        duration: 800,
        delay: stagger(70),
        ease: "outExpo",
        autoplay: false,
      });
      animation.pause();
      animation.seek(0);

      const observer = new IntersectionObserver(
        (entries) => {
          if (cancelled) {
            return;
          }

          entries.forEach((item) => {
            if (item.isIntersecting) {
              animation.play();
              observer.unobserve(item.target);
            }
          });
        },
        { rootMargin: "0px 0px -10% 0px", threshold: 0.15 },
      );
      observer.observe(title);

      entry.animation = animation;
      entry.observer = observer;

      return () => {
        observer.disconnect();
        animation.cancel();
        if (entry.animation === animation) {
          entry.animation = null;
        }
        if (entry.observer === observer) {
          entry.observer = null;
        }
      };
    });
  });

  const kickers = [...document.querySelectorAll(KICKER_SELECTOR)];
  kickers.forEach((kicker) => {
    const original = kicker.innerHTML;

    // Any block-level children would be destroyed by innerHTML; these labels
    // are plain text by contract.
    if (kicker.children.length > 0) {
      return;
    }

    const entry = {
      kicker,
      original,
      observer: null,
      animation: null,
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (cancelled) {
          return;
        }

        entries.forEach((item) => {
          if (!item.isIntersecting) {
            return;
          }

          observer.unobserve(item.target);
          // Create the scramble only when it is visible. Creating it up front
          // with autoplay:false leaves a scrambled first frame in the DOM for
          // off-screen labels.
          entry.animation = animate(kicker, {
            innerHTML: scrambleText({
              text: kicker.textContent,
              duration: 700,
            }),
          });
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.5 },
    );

    observer.observe(kicker);
    entry.observer = observer;
    kickerEntries.push(entry);
  });

  const spec = document.getElementById("pilot-spec");
  if (spec) {
    const counters = [...spec.querySelectorAll(".pilot-spec-value")].filter(
      (element) => /^\d{2}$/.test(element.textContent.trim()),
    );

    counterObserver = new IntersectionObserver(
      (entries) => {
        if (cancelled) {
          return;
        }

        entries.forEach((entry) => {
          if (!entry.isIntersecting) {
            return;
          }

          counters.forEach((element, index) => {
            const target = Number(element.textContent);
            if (!Number.isFinite(target)) {
              return;
            }

            const state = { value: 0 };
            const animation = animate(state, {
              value: target,
              duration: 900,
              delay: index * 100,
              ease: "outExpo",
              onUpdate: () => {
                element.textContent = String(Math.round(state.value)).padStart(
                  2,
                  "0",
                );
              },
            });

            counterAnimations.push(animation);
          });

          counterObserver?.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.4 },
    );

    counterObserver.observe(spec);
  }

  function cancel() {
    if (cancelled) {
      return;
    }
    cancelled = true;

    titleEntries.forEach(({ title, split, animation, observer }) => {
      observer?.disconnect();
      animation?.cancel();
      // The font-ready split is asynchronous. Neutralize the instance before
      // its callback runs so a cancelled splitter can never write the old
      // split DOM over a newer mount or language copy.
      split.split = () => split;
      // splitText exposes an internal ResizeObserver. On a language switch we
      // must disconnect it without calling split.revert(), which would restore
      // the previous language's copy over the freshly rendered text.
      split.resizeObserver?.disconnect();
      title.removeAttribute("aria-label");
    });

    kickerEntries.forEach(({ animation, observer }) => {
      observer?.disconnect();
      // `cancel()` reverts the animated innerHTML to the previous language;
      // pause leaves the freshly rendered copy from home.js untouched.
      animation?.pause();
    });

    counterObserver?.disconnect();
    counterAnimations.forEach((animation) => animation.cancel());
  }

  function destroy({ revertText = true } = {}) {
    cancel();
    if (!revertText || textRestored) {
      return;
    }
    textRestored = true;

    // Every splitter is tracked, even if its lines were not ready yet. This is
    // what prevents duplicated title DOM after bfcache restores.
    titleEntries.forEach(({ split }) => split.revert());

    kickerEntries.forEach(({ kicker, original }) => {
      kicker.innerHTML = original;
    });
  }

  return { cancel, destroy };
}
