import { useEffect, useRef, useState } from "react";

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export function useReducedMotion() {
  const [preference, setPreference] = useState({ reduced: false, ready: false });

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPreference({ reduced: media.matches, ready: true });
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return preference;
}

// Follows the scroll through a sticky stage. `onProgress` runs on every frame and
// writes to the DOM directly; React re-renders only when `read` returns new facts.
export function useScrollSequence(read, onProgress) {
  const rootRef = useRef(null);
  const [state, setState] = useState(() => read(0));
  const handler = useRef(onProgress);
  handler.current = onProgress;

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    let frame = 0;
    let lastWidth = window.innerWidth;
    let disposed = false;
    const initialRect = root.getBoundingClientRect();
    let inView = initialRect.bottom > 0 && initialRect.top < window.innerHeight;

    const markActive = () => {
      root.dataset.sequenceActive = String(inView && !document.hidden);
    };

    const measure = () => {
      frame = 0;
      if (disposed || document.hidden) return;
      const rect = root.getBoundingClientRect();
      const start = window.scrollY + rect.top;
      const distance = Math.max(1, root.offsetHeight - window.innerHeight);
      const progress = clamp((window.scrollY - start) / distance);
      root.style.setProperty("--journey-progress", progress.toFixed(4));
      handler.current?.(progress);
      const next = read(progress);
      setState((previous) => (
        Object.keys(next).every((key) => previous[key] === next[key]) ? previous : next
      ));
    };

    const schedule = () => {
      if (!disposed && inView && !document.hidden && !frame) frame = requestAnimationFrame(measure);
    };

    const resize = () => {
      if (window.innerWidth === lastWidth && matchMedia("(pointer: coarse)").matches) return;
      lastWidth = window.innerWidth;
      schedule();
    };

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      markActive();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      // Settle the exact boundary once on exit, including jumps past the hero.
      // Subsequent lower-page scrolls do no measuring or React updates.
      measure();
    });
    const visibility = () => {
      markActive();
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else schedule();
    };

    markActive();
    measure();
    observer.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", schedule);
    document.addEventListener("visibilitychange", visibility);
    document.fonts?.ready.then(schedule);

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", schedule);
      document.removeEventListener("visibilitychange", visibility);
      delete root.dataset.sequenceActive;
    };
  }, [read]);

  return { rootRef, ...state };
}
