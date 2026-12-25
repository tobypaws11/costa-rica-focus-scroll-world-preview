import { useEffect, useRef } from "react";
import { takeStage } from "../../conductor";
import { ResponsiveImage } from "../../ResponsiveImage";

// Must match the media query around the pinned layout in farm-room.css.
const pinned = "(prefers-reduced-motion: no-preference) and (min-height: 600px) and (scripting: enabled)";

const EACH = 0.95; // screens of scrolling from one season to the next
const REST = 0.3; // the part of it where nothing moves, so the words can be read
const END = 0.3; // the ripe branch rests before the page moves on
const glide = 90; // ms: a mouse wheel moves in steps, a season does not
const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => { const v = clamp(value); return v * v * (3 - 2 * v); };

/*
A coffee year on one spot of the screen. The three photographs are laid so that the
flowers, the green fruit and the ripe cherries share one place. Each season opens
from there outward over the one before. The scroll is the only clock, both ways.
*/
export function Season({ stages }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const items = [...section.firstElementChild.children].map((figure) => ({ figure, window: figure.firstElementChild, words: figure.lastElementChild }));
    const media = window.matchMedia(pinned);
    const steps = items.length - 1;
    const length = steps * EACH + END;
    let frame = 0;
    let last = 0;
    let shown = null;
    let leave = null;

    const read = () => clamp(-section.getBoundingClientRect().top / window.innerHeight / length) * length;
    const rest = () => { leave?.(); leave = null; };
    const clear = () => {
      items.forEach((item) => [item.window, item.words].forEach((part) => part.removeAttribute("style")));
      shown = null;
    };

    const draw = (at) => {
      shown = at;
      const place = Math.min(steps, at / EACH);
      const from = Math.min(steps - 1, Math.floor(place));
      const part = clamp((place - from - REST / 2) / (1 - REST));
      const said = from + part;
      items.forEach(({ window: view, words }, index) => {
        if (index) {
          const open = smooth(said - index + 1);
          view.style.visibility = open > 0 ? "visible" : "hidden";
          // Unmasked once open, so nothing is left to paint.
          view.style.setProperty("--open", open.toFixed(4));
          view.dataset.open = open === 1 ? "full" : "part";
        }
        const light = index <= said ? 1 - smooth((said - index) / 0.3) : smooth((said - index + 0.3) / 0.3);
        words.style.opacity = light.toFixed(3);
      });
      if (part > 0 && part < 1) leave ??= takeStage("signature");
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
    const follow = () => {
      if (!media.matches || frame || read() === shown) return;
      last = performance.now() - 16;
      frame = requestAnimationFrame(step);
    };
    // A jump, a resize or a restored page is drawn at once, never played.
    const set = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      if (media.matches) draw(read());
      else { clear(); rest(); }
    };

    set();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", set);
    media.addEventListener("change", set);
    return () => {
      cancelAnimationFrame(frame);
      rest();
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", set);
      media.removeEventListener("change", set);
      clear();
    };
  }, []);

  return (
    <div className="season" ref={sectionRef} style={{ "--screens": (stages.length - 1) * EACH + END }}>
      <div className="season-stage">
        {stages.map(({ src, alt, title, text, fact, sizes, lay }) => (
          <figure key={src}>
            <div className="season-window">
              <div className="season-plate" style={{ "--k": lay[0], "--x": `${lay[1]}%`, "--y": `${lay[2]}%` }}>
                <ResponsiveImage src={src} alt={alt} sizes={sizes} width="1500" height="1000" />
              </div>
            </div>
            <figcaption>
              <h3>{title}</h3>
              <p>{text}</p>
              <span>{fact}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
