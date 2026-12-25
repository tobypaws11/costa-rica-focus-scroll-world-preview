import { useEffect, useRef } from "react";
import { takeStage } from "../../conductor";
import { ResponsiveImage } from "../../ResponsiveImage";
import { prints } from "./sessions";

// Must match the media query around the pinned layout in academy-room.css.
const pinned = "(prefers-reduced-motion: no-preference) and (min-height: 600px) and (scripting: enabled)";

const EACH = 0.5; // screens of scrolling to lay one print
const START = 0.1; // the first print lies there already, for a moment alone
const END = 0.25; // the finished pile rests before the page moves on
const LENGTH = START + (prints.length - 1) * EACH + END;
const glide = 90; // ms: a mouse wheel moves in steps, a hand does not
const clamp = (value) => Math.min(1, Math.max(0, value));

// Where each print comes to rest: across and down the table, and how far off square.
const rests = [
  { x: 0.12, y: 0, turn: -1.5 },
  { x: 0.96, y: 0.24, turn: 1.3 },
  { x: 0, y: 0.47, turn: -1 },
  { x: 0.88, y: 0.74, turn: 1.6 },
  { x: 0.3, y: 1, turn: -1.4 },
];

/*
Five photographs laid on the table one at a time. Each comes up from the edge of
the table with the scroll, a little above the paper, and its shadow closes under it
as it touches down. Nothing moves unless the visitor does.
*/
export function Prints({ onOpen, onLaid, raised }) {
  const runRef = useRef(null);
  const order = useRef(prints.length);

  // The print last held is put back on top.
  useEffect(() => {
    const print = raised >= 0 ? runRef.current.querySelectorAll(".print")[raised] : null;
    if (print) print.style.zIndex = String(order.current += 1);
  }, [raised]);

  useEffect(() => {
    const run = runRef.current;
    const table = run.firstElementChild;
    const cards = [...table.children];
    const media = window.matchMedia(pinned);
    const moving = cards.map(() => false);
    let frame = 0;
    let last = 0;
    let shown = null;
    let leave = null;

    const read = () => clamp(-run.getBoundingClientRect().top / window.innerHeight / LENGTH) * LENGTH;
    const rest = () => { leave?.(); leave = null; };

    const clear = () => {
      cards.forEach((card) => { card.style.transform = ""; card.style.visibility = ""; card.style.setProperty("--lift", "0"); delete card.dataset.unlit; });
      shown = null;
      onLaid(-1);
    };

    const draw = (at) => {
      shown = at;
      let laid = 0;
      cards.forEach((card, index) => {
        const part = index ? clamp((at - START - (index - 1) * EACH) / EACH) : 1;
        const reach = 1 - (1 - part) ** 2;
        const down = clamp((part - 0.55) / 0.45);
        const lift = 1 - down * down * (3 - 2 * down);
        const { turn } = rests[index];
        const busy = part > 0 && part < 1;
        // Whichever print is in the hand is above all the others.
        if (busy && !moving[index]) card.style.zIndex = String(order.current += 1);
        moving[index] = busy;
        card.style.visibility = part ? "" : "hidden";
        card.style.setProperty("--lift", lift.toFixed(3));
        card.style.transform = part === 1 ? "" : `translate3d(0, ${((1 - reach) * window.innerHeight).toFixed(1)}px, 0) rotate(${(turn * (1 + 2 * (1 - reach))).toFixed(3)}deg) scale(${(1 + 0.045 * lift).toFixed(4)})`;
        if (part < 1) card.dataset.unlit = "";
        else delete card.dataset.unlit;
        if (part > 0.6) laid = index;
      });
      onLaid(laid);
      if (moving.includes(true)) leave ??= takeStage("signature");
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
    // Reaching a print by keyboard goes to the moment it is on the table. The viewer
    // handing the focus back as it closes is not that: the page stays where it is.
    const reveal = (event) => {
      if (document.documentElement.dataset.viewing) return;
      const index = cards.indexOf(event.target.closest(".print"));
      if (!media.matches || index < 0 || !event.target.matches(":focus-visible")) return;
      const from = START + index * EACH;
      const { top } = run.getBoundingClientRect();
      if (top > 0 || shown < from - 0.001) {
        window.scrollTo({ top: window.scrollY + top + window.innerHeight * from, behavior: "instant" });
        set();
      }
    };

    set();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", set);
    media.addEventListener("change", set);
    run.addEventListener("focusin", reveal);
    return () => {
      cancelAnimationFrame(frame);
      rest();
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", set);
      media.removeEventListener("change", set);
      run.removeEventListener("focusin", reveal);
    };
  }, [onLaid]);

  return (
    <div className="prints-run" ref={runRef} style={{ "--screens": LENGTH }}>
      <div className="prints-table" role="group" aria-label="Photographs from the workshops">
        {prints.map(({ src, alt, caption }, index) => (
          <button
            key={src}
            type="button"
            className="print"
            data-turn={rests[index].turn}
            style={{ "--x": rests[index].x, "--y": rests[index].y, "--turn": `${rests[index].turn}deg`, zIndex: index }}
            aria-label={`View larger: ${caption}`}
            onClick={(event) => onOpen(index, event.currentTarget)}
          >
            <ResponsiveImage src={src} alt={alt} width="1500" height="1000" sizes="(max-width: 860px) 78vw, 32vw" />
            <span>{caption}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
