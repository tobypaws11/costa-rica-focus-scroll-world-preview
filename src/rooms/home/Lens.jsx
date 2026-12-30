import { useEffect, useRef } from "react";
import { takeStage } from "../../conductor";
import { ResponsiveImage } from "../../ResponsiveImage";
import { Link } from "../../router";
import { ArrowUpRight } from "../../SiteChrome";

// Must match the media query around the pinned layout in home-room.css.
const pinned = "(prefers-reduced-motion: no-preference) and (min-height: 600px) and (scripting: enabled)";
const compact = "(max-width: 860px)";

const EACH = 0.85; // screens of scrolling from one picture to the next
const REST = 0.22; // the part of it where nothing moves, so the words can be read
const END = 0.25; // the last picture rests before the page moves on
// How far the focus may be from a picture before its words are gone: once it has left,
// and while it is coming. Measured: any further and they lie on a passing photograph.
const spoken = { wide: { left: 0.45, coming: 0.32 }, compact: { left: 0.3, coming: 0.28 } };
const glide = 90; // ms: a mouse wheel moves in steps, a lens does not
const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => { const v = clamp(value); return v * v * (3 - 2 * v); };
const mix = (from, to, share) => from + (to - from) * share;

// Where a picture hangs when it is one, two or three places behind the one in
// focus: its middle and its width, as shares of the stage.
const places = {
  wide: [{ x: 0.69, y: 0.24, w: 0.28 }, { x: 0.9, y: 0.17, w: 0.15 }, { x: 0.98, y: 0.13, w: 0.08 }],
  compact: [{ x: 0.76, y: 0.2, w: 0.5 }, { x: 0.3, y: 0.13, w: 0.27 }, { x: 0.12, y: 0.1, w: 0.14 }],
};

// How far out of focus: 0 is sharp, 1 to 3 are the blurred prints, baked as a lens
// would draw them. What comes near blurs faster than what is far, as in any lens.
const defocus = (away) => (away >= 0 ? (3 * away) / (away + 0.5) : Math.min(3, away * -5));

/*
One lens, four distances. The four pictures hang behind one another in the dark. The
scroll pulls the focus from one to the next: the near one softens and passes the
camera, the one behind it comes forward and turns sharp. Only the sharp one has words.
*/
export function Lens({ works }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = section.firstElementChild;
    const items = [...stage.children].map((work) => ({
      work,
      picture: work.querySelector(".rack-picture"),
      prints: [...work.querySelectorAll(".rack-picture img")], // sharp first
      words: work.querySelector(".work-words"),
    }));
    const media = window.matchMedia(pinned);
    const small = window.matchMedia(compact);
    const steps = items.length - 1;
    const length = steps * EACH + END;
    let homes = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let shown = null;
    let leave = null;

    const read = () => clamp(-section.getBoundingClientRect().top / window.innerHeight / length) * length;
    const rest = () => { leave?.(); leave = null; };
    const measure = () => {
      width = stage.clientWidth;
      height = stage.clientHeight;
      homes = items.map(({ picture }) => ({ x: picture.offsetLeft + picture.offsetWidth / 2, y: picture.offsetTop + picture.offsetHeight / 2, w: picture.offsetWidth }));
    };

    const clear = () => {
      items.forEach(({ work, picture, prints, words }) => {
        delete work.dataset.focus;
        [picture, words, ...prints].forEach((part) => part.removeAttribute("style"));
      });
      shown = null;
    };

    // The middle, the scale and the light of a picture `away` places behind the front.
    const pose = (home, away) => {
      if (away <= 0) return { x: mix(home.x, -home.w * 1.05, -away), y: mix(home.y, home.y + height * 0.06, -away), s: 1 - away * 0.7, light: 1 };
      const list = [{ x: home.x, y: home.y, s: 1, light: 1 }, ...places[small.matches ? "compact" : "wide"].map((place, index) => ({ x: place.x * width, y: place.y * height, s: (place.w * width) / home.w, light: [0.82, 0.5, 0][index] }))];
      const from = Math.min(list.length - 2, Math.floor(away));
      const share = Math.min(1, away - from);
      const a = list[from];
      const b = list[from + 1];
      return { x: mix(a.x, b.x, share), y: mix(a.y, b.y, share), s: mix(a.s, b.s, share), light: mix(a.light, b.light, share) };
    };

    const draw = (at) => {
      shown = at;
      const place = Math.min(steps, at / EACH);
      const from = Math.min(steps - 1, Math.floor(place));
      const part = clamp((place - from - REST / 2) / (1 - REST));
      const camera = from + smooth((part - 0.08) / 0.92);
      const focus = from + smooth(part / 0.8); // the focus is pulled a little ahead of the camera
      const span = spoken[small.matches ? "compact" : "wide"];
      items.forEach(({ work, picture, prints, words }, index) => {
        const away = index - camera;
        const gone = away <= -1 || away >= 3;
        picture.style.visibility = gone ? "hidden" : "visible";
        if (!gone) {
          const { x, y, s, light } = pose(homes[index], away);
          picture.style.transform = away === 0 ? "none" : `translate3d(${(x - homes[index].x).toFixed(2)}px, ${(y - homes[index].y).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
          picture.style.opacity = light.toFixed(3);
          const soft = defocus(index - focus);
          const level = Math.min(2, Math.floor(soft));
          const share = Math.min(1, soft - level);
          // The two nearest prints are laid over each other; neither ever leaves a gap.
          prints.forEach((print, order) => {
            print.style.opacity = String(order === level ? Math.min(1, 2 * (1 - share)) : order === level + 1 ? Math.min(1, 2 * share) : 0);
          });
        }
        const said = from + part;
        const heard = 1 - smooth(said >= index ? (said - index) / span.left : (index - said) / span.coming);
        words.style.opacity = String(heard);
        // Words that cannot be read cannot be pressed.
        if (heard > 0.5) work.dataset.focus = "";
        else delete work.dataset.focus;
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
      if (media.matches) { measure(); draw(read()); }
      else { clear(); rest(); }
    };
    // Reaching a link by keyboard brings its picture into focus.
    const reveal = (event) => {
      if (!media.matches || !event.target.matches(":focus-visible")) return;
      const index = items.findIndex(({ work }) => work.contains(event.target));
      if (index < 0 || items[index].work.dataset.focus !== undefined) return;
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + index * EACH * window.innerHeight + 1, behavior: "instant" });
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

  return (
    <div className="rack" ref={sectionRef} style={{ "--screens": (works.length - 1) * EACH + END }}>
      <div className="rack-stage">
        {works.map(({ id, to, link, title, facts, image }) => (
          <article className={`work work-${id}`} key={id}>
            <div className="rack-picture">
              <ResponsiveImage {...image} data-opens={to} />
              {[1, 2, 3].map((level) => <img key={level} className="rack-soft" src={`/assets/lens/${image.src.split("/").pop().split(".")[0]}-${level}.webp`} alt="" loading="lazy" decoding="async" />)}
            </div>
            <div className="work-words">
              <h3>{title}</h3>
              <ul>{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
              <Link className="home-link" to={to}>{link} <ArrowUpRight /></Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
