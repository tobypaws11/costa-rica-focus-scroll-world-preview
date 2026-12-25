import { useEffect, useRef } from "react";
import { takeStage, whenStageFrees } from "../conductor";
import { useReducedMotion } from "../useScrollSequence";

// A real clip that plays once and rests on its last frame. The still stands in for
// reduced motion and Save-Data. The room styles the figure through `className`.
export function Clip({ name, alt, caption, className }) {
  const videoRef = useRef(null);
  const { reduced, ready } = useReducedMotion();

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !ready || reduced || navigator.connection?.saveData) return undefined;
    const file = window.matchMedia("(max-width: 860px)").matches ? `${name}-mobile` : name;
    let trailing = 0;
    let done = false;
    let leave = null;
    const rest = () => { leave?.(); leave = null; };

    // One decision, made from the clip's real position. Every signal below only
    // asks for it again, so a jump, a restored scroll or a slow download all work.
    const check = () => {
      if (done) return;
      const rect = video.getBoundingClientRect();
      const view = window.innerHeight;
      if (!video.src && rect.top < view * 2 && rect.bottom > -view) {
        video.src = `/assets/video/montanoa-real-${file}.mp4`;
      }
      const seen = Math.min(rect.bottom, view) - Math.max(rect.top, 0);
      if (seen <= 0) rest();
      if (!video.src || !video.paused || video.ended || seen <= Math.min(rect.height, view) * 0.4) return;
      // It waits its turn, so it never runs beside another movement.
      leave ??= takeStage("ambient");
      if (leave) video.play().catch(rest);
    };
    const scrolled = () => {
      check();
      window.clearTimeout(trailing);
      trailing = window.setTimeout(check, 180);
    };
    const show = () => { video.dataset.playing = "true"; };
    const sight = new IntersectionObserver(check, { rootMargin: "100% 0px", threshold: [0, 0.2, 0.4, 0.6] });

    check();
    sight.observe(video);
    const stopWaiting = whenStageFrees(check);
    video.addEventListener("ended", rest);
    video.addEventListener("canplay", check);
    video.addEventListener("playing", show, { once: true });
    window.addEventListener("scroll", scrolled, { passive: true });
    window.addEventListener("resize", scrolled);
    document.addEventListener("visibilitychange", check);
    return () => {
      done = true;
      window.clearTimeout(trailing);
      sight.disconnect();
      stopWaiting();
      video.removeEventListener("ended", rest);
      rest();
      video.pause();
      delete video.dataset.playing;
      video.removeEventListener("canplay", check);
      video.removeEventListener("playing", show);
      window.removeEventListener("scroll", scrolled);
      window.removeEventListener("resize", scrolled);
      document.removeEventListener("visibilitychange", check);
    };
  }, [name, ready, reduced]);

  return (
    <figure className={className}>
      <div>
        <picture>
          <source media="(max-width: 860px)" srcSet={`/assets/video/montanoa-real-${name}-mobile-poster.webp`} />
          <img
            src={`/assets/video/montanoa-real-${name}-poster.webp`}
            width="1920"
            height="1080"
            alt={alt}
            loading="lazy"
            decoding="async"
          />
        </picture>
        <video ref={videoRef} muted playsInline preload="auto" disablePictureInPicture aria-hidden="true" tabIndex={-1} />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
