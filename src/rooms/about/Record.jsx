import { useEffect, useRef } from "react";
import { takeStage } from "../../conductor";
import { path } from "./path";

// Must match the media query around the pinned layout in about-room.css.
const pinned = "(prefers-reduced-motion: no-preference) and (min-height: 600px) and (scripting: enabled)";

const EACH = 0.5; // screens of scrolling to open one fold
const START = 0.12; // the first year lies open already, for a moment alone
const END = 0.3; // the open record rests before the page moves on
const LENGTH = START + (path.length - 1) * EACH + END;
const glide = 90; // ms: a mouse wheel moves in steps, a hand does not
const clamp = (value) => Math.min(1, Math.max(0, value));

/*
Wilfredy's years on one folded sheet. Each year hangs from the crease above it and
swings down from behind with the scroll, out of its own shade, while his portrait
stays where it is. When the open sheet is longer than its place, it is drawn up so
the newest fold can always be read. Nothing moves unless the visitor does.
*/
export function Record() {
  const runRef = useRef(null);

  useEffect(() => {
    const run = runRef.current;
    const stage = run.firstElementChild;
    const record = stage.firstElementChild;
    const folds = [...record.querySelectorAll(".fold")];
    const media = window.matchMedia(pinned);
    let feet = []; // how far down the record each fold ends, once it is open
    let room = 0;
    let frame = 0;
    let last = 0;
    let shown = null;
    let leave = null;

    const read = () => clamp(-(run.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top)) / window.innerHeight / LENGTH) * LENGTH;
    const rest = () => { leave?.(); leave = null; };

    // offsetTop and offsetHeight ignore transforms, so this holds at any moment.
    const measure = () => {
      const style = getComputedStyle(stage);
      room = stage.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      feet = folds.map((fold) => fold.offsetTop + fold.offsetHeight);
    };

    const clear = () => {
      record.style.transform = "";
      folds.forEach((fold) => { fold.style.transform = ""; fold.style.setProperty("--shade", "0"); });
      shown = null;
    };

    const draw = (at) => {
      shown = at;
      let foot = feet[0];
      let busy = false;
      folds.forEach((fold, index) => {
        const part = index ? clamp((at - START - (index - 1) * EACH) / EACH) : 1;
        const open = part * part * (3 - 2 * part);
        const angle = (1 - open) * 90;
        if (index) foot += (feet[index] - feet[index - 1]) * Math.cos((angle * Math.PI) / 180);
        if (part > 0 && part < 1) busy = true;
        // The eye is level with the crease, so a closed fold is seen edge on: not at all.
        fold.style.transform = part === 1 ? "" : `perspective(1500px) rotateX(${-angle.toFixed(2)}deg)`;
        fold.style.setProperty("--shade", (1 - open).toFixed(3));
      });
      const over = foot - room;
      record.style.transform = over > 0 ? `translate3d(0, ${-over.toFixed(1)}px, 0)` : "";
      if (busy) leave ??= takeStage("signature");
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
      if (media.matches) { measure(); draw(read()); }
      else { clear(); rest(); }
    };

    set();
    // The letters arriving can change how long the sheet is.
    const sized = new ResizeObserver(set);
    sized.observe(record);
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", set);
    media.addEventListener("change", set);
    return () => {
      cancelAnimationFrame(frame);
      rest();
      sized.disconnect();
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", set);
      media.removeEventListener("change", set);
    };
  }, []);

  return (
    <div className="record-run" id="wilfredy-path" ref={runRef} style={{ "--screens": LENGTH }}>
      <div className="record-stage">
        <div className="record">
          <h3>Five years, from a first cupping class to the competition stage.</h3>
          <dl>
            {path.map(({ year, entries }) => (
              <div key={year} className="fold">
                <dt>{year}</dt>
                {entries.map(([role, where]) => (
                  <dd key={role + where}>{role}{where ? <span>{where}</span> : null}</dd>
                ))}
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
