import { useEffect, useRef, useState } from "react";
import Descent from "../../Descent";
import { FocusWords } from "../../lens";
import { descentSeconds, filmProgress, opening, readJourney } from "../../media";
import { Link } from "../../router";
import ScrubVideo from "../../ScrubVideo";
import { ArrowUpRight } from "../../SiteChrome";
import { useScrollSequence } from "../../useScrollSequence";

// The filmed opening. Finished and approved: its styles are in src/styles.css.
export function ReducedStory() {
  return (
    <section className="reduced-story" aria-label="The Montanoa story" data-header-until="">
      <article className="reduced-chapter">
        <picture>
          <source media="(max-width: 860px)" srcSet={opening.posterMobile} />
          <img src={opening.poster} alt="" style={{ objectPosition: opening.focal }} decoding="async" />
        </picture>
        <div>
          <h1 id="home-story" tabIndex={-1}>{opening.title}</h1>
          <p className="chapter-context">{opening.kicker}</p>
          <p className="chapter-body">{opening.body}</p>
        </div>
      </article>
      <article className="reduced-chapter">
        <picture>
          <source media="(max-width: 860px)" srcSet={opening.landingMobile} />
          <img src={opening.landing} alt="" loading="lazy" decoding="async" />
        </picture>
        <div>
          <h2>Montanoa</h2>
          <p className="chapter-body">{opening.arrival}</p>
          <div className="reduced-actions">
            <Link className="action action-primary" to="/visit">Plan a visit</Link>
            <Link className="chapter-link" to="/farm">Read the farm story <ArrowUpRight /></Link>
          </div>
        </div>
      </article>
    </section>
  );
}

// The film waits for a sign of interest, or a quiet moment after the page has
// loaded, so the opening photograph and headline never compete with it.
function useFilmRequest(motionReady) {
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    if (!motionReady || wanted || navigator.connection?.saveData) return undefined;
    const events = ["scroll", "pointerdown", "touchstart", "keydown"];
    const start = () => setWanted(true);
    const timer = window.setTimeout(start, 900);
    events.forEach((name) => window.addEventListener(name, start, { once: true, passive: true }));
    if (window.scrollY > 0) start();
    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, start));
    };
  }, [motionReady, wanted]);

  return wanted;
}

export function CinematicStory({ motionReady }) {
  const film = useRef(null);
  const descent = useRef(null);
  const { rootRef, started, arriving, landed } = useScrollSequence(readJourney, (progress) => {
    film.current?.seek(filmProgress(progress));
  });
  const wanted = useFilmRequest(motionReady);

  // The words inside the film follow the frame that is on screen.
  const followFilm = (seconds, share = 0) => {
    const time = seconds ?? share * descentSeconds;
    rootRef.current?.style.setProperty("--film", time.toFixed(3));
    descent.current?.draw(time);
  };

  useEffect(() => {
    const redraw = () => film.current?.refresh();
    window.addEventListener("resize", redraw);
    return () => window.removeEventListener("resize", redraw);
  }, []);

  return (
    <section
      ref={rootRef}
      className="cinematic"
      aria-label="Scroll through Montanoa"
      data-header-until=""
      data-header-yield=""
      style={{ "--journey-progress": 0, "--film": 0 }}
    >
      <div className="stage">
        <div className="stage-progress" aria-hidden="true"><span /></div>

        <div className="sight-line sight-line-left" aria-hidden="true" />
        <div className="sight-line sight-line-right" aria-hidden="true" />

        <div className="scene" aria-hidden="true">
          <ScrubVideo
            ref={film}
            src={opening.clip}
            mobileSrc={opening.clipMobile}
            poster={opening.poster}
            mobilePoster={opening.posterMobile}
            landing={opening.landing}
            mobileLanding={opening.landingMobile}
            focal={opening.focal}
            mobileFocal={opening.mobileFocal}
            requested={wanted}
            showLanding={arriving}
            onTime={followFilm}
          />
          <div className="scene-grade" />
          <div className="lens" />
        </div>

        <div className="descent">
          <Descent ref={descent} landed={landed} focal={opening.focal} mobileFocal={opening.mobileFocal} />
        </div>

        <div className="chapter-copy">
          <h1 id="home-story" tabIndex={-1}><FocusWords text={opening.title} /></h1>
          <p className="chapter-context">{opening.kicker}</p>
          <p className="chapter-body">{opening.body}</p>
        </div>

        <div className={`scroll-cue${started ? " is-hidden" : ""}`} aria-hidden="true">
          <span>Scroll to enter</span>
          <i />
        </div>
      </div>
    </section>
  );
}
