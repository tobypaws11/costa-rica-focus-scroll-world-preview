import { useEffect, useImperativeHandle, useRef, useState } from "react";

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const seekThreshold = () => (matchMedia("(max-width: 860px)").matches ? 0.04 : 0.012);

// A mouse wheel moves in steps. The film glides to each one over about a tenth
// of a second and always comes to rest exactly where the scroll says.
const glide = 110;

/*
One filmed clip, scrubbed by scroll. The poster is the clip's own first frame and
stays underneath, so a slow connection shows a photograph rather than black.
Nothing is fetched until `requested` is true.
The parent drives time through `ref.seek(0–1)`, which never re-renders React.
*/
export default function ScrubVideo({ ref, src, mobileSrc, poster, mobilePoster, focal, mobileFocal, requested, landing, mobileLanding, showLanding, onTime }) {
  const videoRef = useRef(null);
  const targetRef = useRef(0);
  const easedRef = useRef(0);
  const frameRef = useRef(0);
  const latest = useRef({});
  latest.current = { onTime };
  const [painted, setPainted] = useState(false);
  const mediaStyle = { "--scene-focal": focal, "--scene-focal-mobile": mobileFocal ?? focal };

  // Seeks are serialised: while one is in flight the newest target waits, and
  // `seeked` picks it up. The clip appears only once it holds the right frame.
  const sync = () => {
    const video = videoRef.current;
    if (!video || !Number.isFinite(video.duration) || video.seeking) return;
    const target = easedRef.current * Math.max(0, video.duration - 0.03);
    if (Math.abs(video.currentTime - target) > seekThreshold()) video.currentTime = target;
    else if (video.readyState >= 2) setPainted(true);
    if (video.readyState >= 2 && !video.seeking) latest.current.onTime?.(video.currentTime);
  };

  const step = (previous) => (now) => {
    const gap = targetRef.current - easedRef.current;
    const settled = Math.abs(gap) < 0.0002;
    easedRef.current = settled ? targetRef.current : easedRef.current + gap * (1 - Math.exp(-(now - previous) / glide));
    sync();
    if (!videoRef.current?.duration) latest.current.onTime?.(null, easedRef.current);
    frameRef.current = settled ? 0 : requestAnimationFrame(step(now));
  };

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  useImperativeHandle(ref, () => ({
    seek(progress) {
      const next = clamp(progress);
      if (next === targetRef.current && !latest.current.onTime) return;
      targetRef.current = next;
      if (!frameRef.current) frameRef.current = requestAnimationFrame(step(performance.now() - 16));
    },
    refresh() {
      const video = videoRef.current;
      latest.current.onTime?.(video?.duration ? video.currentTime : null, easedRef.current);
    },
  }), []);

  useEffect(() => {
    const video = videoRef.current;
    if (!requested || !video) return undefined;
    const mobile = matchMedia("(max-width: 860px), (pointer: coarse)").matches;
    video.preload = "auto";
    video.src = mobile && mobileSrc ? mobileSrc : src;
    video.load();
    return () => {
      setPainted(false);
      video.pause();
      video.removeAttribute("src");
      video.load();
    };
  }, [requested, src, mobileSrc]);

  // iOS only decodes frames for seeking after a gesture has started playback.
  useEffect(() => {
    if (!requested) return undefined;
    const prime = () => {
      videoRef.current?.play()?.then(() => { videoRef.current?.pause(); sync(); }).catch(() => {});
    };
    window.addEventListener("touchstart", prime, { once: true, passive: true });
    return () => window.removeEventListener("touchstart", prime);
  }, [requested]);

  return (
    <>
      <picture>
        {mobilePoster ? <source media="(max-width: 860px), (pointer: coarse)" srcSet={mobilePoster} /> : null}
        <img className="scene-media scene-poster" src={poster} alt="" style={mediaStyle} decoding="sync" fetchPriority="high" />
      </picture>
      {showLanding ? (
        <picture>
          {mobileLanding ? <source media="(max-width: 860px), (pointer: coarse)" srcSet={mobileLanding} /> : null}
          <img className="scene-media" src={landing} alt="" style={mediaStyle} decoding="async" />
        </picture>
      ) : null}
      <video
        ref={videoRef}
        className={`scene-media scene-video ${painted ? "is-painted" : ""}`}
        style={mediaStyle}
        muted
        playsInline
        preload="none"
        aria-hidden="true"
        onLoadedMetadata={sync}
        onLoadedData={sync}
        onSeeked={sync}
      />
    </>
  );
}
