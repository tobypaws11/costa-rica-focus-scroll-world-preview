import { useEffect, useRef, useState } from "react";

import { prefersReducedMotion } from "./motion";

// Splits a line into words that can rack into focus one after another while the
// heading keeps its plain text for assistive technology and search.
export function FocusWords({ text }) {
  const words = text.split(" ");
  return words.map((word, index) => (
    <span className="focus-word" style={{ "--w": index }} key={`${word}-${index}`}>
      <span>{word}</span>{index < words.length - 1 ? " " : null}
    </span>
  ));
}

// Writes a 0–1 reading progress to `--ink` as the element crosses the viewport.
// Before hydration (or with reduced motion) the variable is absent and CSS
// falls back to fully inked text.
export function useInkProgress() {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return undefined;

    let frame = 0;
    let inView = false;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const start = window.innerHeight * 0.88;
      const end = window.innerHeight * 0.32;
      const progress = Math.min(1, Math.max(0, (start - rect.top) / (start - end + rect.height * 0.55)));
      node.style.setProperty("--ink", progress.toFixed(3));
    };
    const schedule = () => {
      if (inView && !frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });

    update();
    observer.observe(node);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      node.style.removeProperty("--ink");
    };
  }, []);

  return ref;
}

const weekdayVisits = "Farm visits at 10:00 or 14:30, by reservation";
const visitSchedule = {
  0: "Farm visits today by prior request",
  1: weekdayVisits,
  2: weekdayVisits,
  3: weekdayVisits,
  4: weekdayVisits,
  5: weekdayVisits,
  6: "Farm visit at 10:00; afternoons by request",
};

const weekdayIndex = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };

// The farm's own clock: local time in San Luis and the published visit hours for
// that day. Renders nothing on the server so hydration never disagrees.
export function useFarmClock() {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: "America/Costa_Rica",
      hour: "2-digit",
      minute: "2-digit",
      weekday: "short",
      hourCycle: "h23",
    });
    const read = () => {
      const parts = Object.fromEntries(format.formatToParts(new Date()).map((part) => [part.type, part.value]));
      setNow({ time: `${parts.hour}:${parts.minute}`, schedule: visitSchedule[weekdayIndex[parts.weekday]] ?? "" });
    };
    read();
    const timer = window.setInterval(read, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return now;
}

// Calls `onProgress(node, rect, viewportHeight, viewportWidth)` on every frame
// the element is near the viewport. Handlers write CSS variables directly, so
// scroll-linked drawings never re-render React. Skipped under reduced motion,
// where CSS falls back to each drawing's finished state.
export function useScrollProgress(onProgress) {
  const ref = useRef(null);
  const handler = useRef(onProgress);
  handler.current = onProgress;

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return undefined;

    let frame = 0;
    let inView = false;
    const update = () => {
      frame = 0;
      handler.current(node, node.getBoundingClientRect(), window.innerHeight, window.innerWidth);
    };
    const schedule = () => {
      if (inView && !frame) frame = requestAnimationFrame(update);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      node.dataset.inview = String(inView);
      update();
    }, { rootMargin: "15% 0px" });

    update();
    observer.observe(node);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      delete node.dataset.inview;
    };
  }, []);

  return ref;
}

export const clamp01 = (value) => Math.min(1, Math.max(0, value));

// One-shot arrival for a figure that should assemble when first seen. Content
// stays visible without JavaScript; only a figure still below the fold is armed.
export function useArrival(threshold = 0.25) {
  const ref = useRef(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || prefersReducedMotion()) return undefined;
    if (node.getBoundingClientRect().top < window.innerHeight * 0.9) return undefined;
    node.dataset.arrival = "armed";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.arrival = "play";
      observer.disconnect();
    }, { threshold });
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return ref;
}

// Today's weekday on the farm (0 = Sunday), known only after hydration.
export function useFarmWeekday() {
  const [weekday, setWeekday] = useState(null);
  useEffect(() => {
    const name = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Costa_Rica", weekday: "short" }).format(new Date());
    setWeekday(weekdayIndex[name] ?? null);
  }, []);
  return weekday;
}

export const whatsappLink = (message) => `https://wa.me/50683182105${message ? `?text=${encodeURIComponent(message)}` : ""}`;
