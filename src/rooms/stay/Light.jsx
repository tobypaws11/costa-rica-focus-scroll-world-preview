import { useEffect, useRef } from "react";
import { takeStage } from "../../conductor";

// Must match the media query around the pinned layout in stay-room.css.
const pinned = "(prefers-reduced-motion: no-preference) and (min-height: 600px) and (scripting: enabled)";

const LENGTH = 3.5; // screens of scrolling, from the lamp to the next morning
const glide = 90; // ms: a mouse wheel moves in steps, light does not
const clamp = (value) => Math.min(1, Math.max(0, value));
// How far the light has come between two moments, 0 to 1.
const between = (at, from, to) => { const v = clamp((at - from) / (to - from)); return v * v * (3 - 2 * v); };

/*
The light of one evening, moved by the scroll and by nothing else. One photograph
loses its light before the next is exposed, so they never show through each other; the hill in the sunset rises until it is
the night; a clock shows in the dark, and the morning comes up over it.
*/
function lightAt(at) {
  const rise = between(at, 1.85, 2.55);
  return {
    "room-words": 1 - between(at, 0.3, 0.52),
    "room": 1 - between(at, 0.3, 0.6),
    "view-words": between(at, 0.58, 0.8) - between(at, 1.85, 2.15),
    "view-hour": 1 - between(at, 1.1, 1.35), // the sunset has no recorded hour
    "rail": between(at, 0.52, 0.82) - between(at, 1.1, 1.4),
    "sunset": between(at, 1.32, 1.62) - between(at, 2.4, 2.55),
    "clock": between(at, 2.56, 2.66) - between(at, 2.8, 2.94),
    "morning": between(at, 2.9, 3.35),
    rise,
  };
}

export function Light({ children }) {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const media = window.matchMedia(pinned);
    const parts = [...stage.querySelectorAll("[data-light]")];
    const hill = stage.querySelector('[data-light="sunset"] img');
    let frame = 0;
    let last = 0;
    let shown = null;
    let leave = null;

    const read = () => clamp(-section.getBoundingClientRect().top / window.innerHeight / LENGTH) * LENGTH;
    const rest = () => { leave?.(); leave = null; };

    const clear = () => {
      parts.forEach((part) => { part.style.opacity = ""; delete part.dataset.unlit; });
      hill.style.transform = "";
      hill.closest("figure").lastElementChild.style.opacity = "";
      shown = null;
    };

    const draw = (at) => {
      shown = at;
      const light = lightAt(at);
      parts.forEach((part) => {
        const level = light[part.dataset.light];
        part.style.opacity = String(level);
        // A photograph can be opened once there is light enough to see it.
        if (level < 0.6 || (part.dataset.light === "sunset" && light.rise > 0.1)) part.dataset.unlit = "";
        else delete part.dataset.unlit;
      });
      hill.closest("figure").lastElementChild.style.opacity = String(clamp(1 - light.rise * 3));
      hill.style.transform = light.rise ? `translateY(${light.rise * -82}%)` : "none";
      if (at > 0 && at < LENGTH) leave ??= takeStage("signature");
      else rest();
    };

    const step = (now) => {
      const target = read();
      const gap = target - shown;
      const there = Math.abs(gap) < 0.0008;
      draw(there ? target : shown + gap * (1 - Math.exp(-Math.min(64, now - last) / glide)));
      last = now;
      frame = there ? 0 : requestAnimationFrame(step);
    };

    // The later photographs are fetched once the visitor sets off toward them, so
    // they never slow the first picture on the page.
    const fetchLater = () => {
      if (section.dataset.near !== undefined) return;
      const { top } = section.getBoundingClientRect();
      if (top < window.innerHeight || (window.scrollY > 0 && top < window.innerHeight * 2.5)) section.dataset.near = "";
    };

    const follow = () => {
      fetchLater();
      if (!media.matches || frame || read() === shown) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(step);
    };
    // A jump, a resize or a restored page is drawn at once, never played.
    const set = () => {
      fetchLater();
      cancelAnimationFrame(frame);
      frame = 0;
      if (media.matches) draw(read());
      else { clear(); rest(); }
    };
    // Reaching a photograph by keyboard goes to its hour.
    const reveal = (event) => {
      const part = event.target.closest("[data-at]");
      if (!media.matches || !part || part.dataset.unlit === undefined || !event.target.matches(":focus-visible")) return;
      const top = window.scrollY + section.getBoundingClientRect().top;
      window.scrollTo({ top: top + window.innerHeight * Number(part.dataset.at), behavior: "instant" });
      set();
    };

    set();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", set);
    media.addEventListener("change", set);
    section.addEventListener("focusin", reveal);
    return () => {
      cancelAnimationFrame(frame);
      rest();
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", set);
      media.removeEventListener("change", set);
      section.removeEventListener("focusin", reveal);
      clear();
    };
  }, []);

  return <div className="light" ref={sectionRef}><div className="light-stage" ref={stageRef}>{children}</div></div>;
}
