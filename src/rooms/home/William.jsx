import { useEffect, useRef } from "react";
import { takeStage } from "../../conductor";
import { opening } from "../../media";
import { ResponsiveImage } from "../../ResponsiveImage";
import { Link } from "../../router";
import { ArrowUpRight } from "../../SiteChrome";

// Must match the media query around the pinned layout in home-room.css.
const pinned = "(prefers-reduced-motion: no-preference) and (min-height: 600px) and (scripting: enabled)";

const glide = 90; // ms: a mouse wheel moves in steps, a camera does not
const clamp = (value) => Math.min(1, Math.max(0, value));
const smooth = (value) => { const v = clamp(value); return v * v * (3 - 2 * v); };
const mix = (from, to, share) => from + (to - from) * share;

/*
The film lands on the valley, and the take goes on. The frame narrows around it,
the valley gives way to the man who planted it, and the headline that was behind
the picture is left standing. The scroll is the only clock: it runs backwards too.
*/
export function William() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const valleyRef = useRef(null);
  const portraitRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const valley = valleyRef.current;
    const portrait = portraitRef.current;
    const media = window.matchMedia(pinned);
    let frame = 0;
    let last = 0;
    let shown = null;
    let leave = null;

    // 0 to 1.2: the first fifth lays the valley over the film, the rest narrows it.
    const read = () => clamp(-section.getBoundingClientRect().top / window.innerHeight / 1.2) * 1.2;

    const clear = () => {
      [stage, valley, portrait].forEach((part) => part.removeAttribute("style"));
      delete section.dataset.open;
    };

    const draw = (at) => {
      shown = at;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      const home = { left: portrait.offsetLeft, top: portrait.offsetTop, width: portrait.offsetWidth, height: portrait.offsetHeight };
      const narrow = smooth((at - 0.2) / 1);
      const top = mix(0, home.top, narrow);
      const left = mix(0, home.left, narrow);
      const right = mix(width, home.left + home.width, narrow);
      const bottom = mix(height, home.top + home.height, narrow);
      const scale = Math.max((right - left) / home.width, (bottom - top) / home.height);
      // Held by the right edge, and a little above the middle, where his face is.
      const x = right - home.width * scale;
      const y = top - (home.height * scale - (bottom - top)) * 0.18;

      stage.style.opacity = String(clamp(at / 0.2));
      valley.style.clipPath = `inset(${top}px ${width - right}px ${height - bottom}px ${left}px)`;
      valley.style.visibility = narrow > 0.72 ? "hidden" : "visible";
      portrait.style.opacity = String(smooth((narrow - 0.2) / 0.5));
      portrait.style.transform = narrow === 1 ? "none" : `translate(${x - home.left}px, ${y - home.top}px) scale(${scale})`;
      portrait.style.clipPath = narrow === 1 ? "none" : `inset(${(top - y) / scale}px 0px ${(y + home.height * scale - bottom) / scale}px ${(left - x) / scale}px)`;
      section.dataset.open = String(narrow > 0.5); // its link is uncovered

      if (at > 0 && at < 1.2) leave ??= takeStage("signature");
      else { leave?.(); leave = null; }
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
      else { clear(); leave?.(); leave = null; }
    };
    // Reaching the link by keyboard opens the frame that covers it.
    const reveal = (event) => {
      if (!media.matches || read() >= 1.2 || !event.target.matches(":focus-visible")) return;
      window.scrollTo({ top: window.scrollY + section.getBoundingClientRect().top + window.innerHeight * 1.24, behavior: "instant" });
      set();
    };

    set();
    window.addEventListener("scroll", follow, { passive: true });
    window.addEventListener("resize", set);
    media.addEventListener("change", set);
    section.addEventListener("focusin", reveal);
    return () => {
      cancelAnimationFrame(frame);
      leave?.();
      window.removeEventListener("scroll", follow);
      window.removeEventListener("resize", set);
      media.removeEventListener("change", set);
      section.removeEventListener("focusin", reveal);
      clear();
    };
  }, []);

  return (
    <section className="planter" ref={sectionRef} aria-labelledby="planter-title">
      <div className="planter-stage" ref={stageRef}>
        <h2 id="planter-title">A family farm grown from wind, patience and a promise to the land.</h2>
        <div className="planter-words">
          <p><strong>William Leitón</strong> planted windbreak trees across a cattle field that had almost none, the shelter that made room for coffee.</p>
          <Link className="home-link" to="/about">Meet the family <ArrowUpRight /></Link>
        </div>
        {/* The film's own last frame. */}
        <picture className="planter-valley" aria-hidden="true">
          <source media="(max-width: 860px), (pointer: coarse)" srcSet={opening.landingMobile} />
          <img ref={valleyRef} src={opening.landing} alt="" loading="lazy" decoding="async" style={{ "--focal": opening.focal, "--focal-mobile": opening.mobileFocal }} />
        </picture>
        <div className="planter-portrait" ref={portraitRef}>
          <ResponsiveImage src="/assets/original/team-william.jpeg" alt="William Leitón holding a harvest basket among the coffee plants at Montanoa" width="1365" height="2048" sizes="(max-width: 860px) 100vw, 64vw" data-opens="/about" />
        </div>
      </div>
    </section>
  );
}
