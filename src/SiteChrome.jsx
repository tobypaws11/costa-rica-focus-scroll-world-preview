import { useEffect, useRef, useState } from "react";
import { useFarmClock } from "./lens";
import { motionScrollBehavior } from "./motion";
import { Link } from "./router";

export const navItems = [
  { to: "/about", label: "Story" },
  { to: "/farm", label: "Farm" },
  { to: "/coffee", label: "Coffee" },
  { to: "/academy", label: "Academy" },
  { to: "/stay", label: "Stay" },
];

// The addresses the family publishes on montanoa.com.
export const places = {
  kaffi: "https://www.instagram.com/kafficr",
  facebook: "https://www.facebook.com/montanoacr",
  map: "https://maps.app.goo.gl/h7FxyFU4Lpz1mW5J9",
};

export function ArrowUpRight() {
  return (
    <svg className="arrow-up-right" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}

export function Wordmark() {
  return (
    <Link className="wordmark" to="/" aria-label="Montanoa home">
      <img
        src="/assets/brand/montanoa-logo-white.png"
        alt="Montanoa — In coffea veritas"
        width="438"
        height="292"
      />
    </Link>
  );
}

// The header floats over imagery, turns solid once the photograph it sits on has
// passed, and steps aside while reading downward. State lives on data attributes
// so scrolling never re-renders React.
function useHeaderState(headerRef, open) {
  const openRef = useRef(open);
  openRef.current = open;

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return undefined;

    let frame = 0;
    let lastY = window.scrollY;
    let hidden = false;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const until = document.querySelector("[data-header-until]");
      const threshold = until
        ? until.getBoundingClientRect().bottom + y - header.offsetHeight
        : 24;
      const solid = y > threshold;
      const delta = y - lastY;

      // The homepage film carries words that would slide up under the logo, so
      // there the header steps aside as soon as the film starts to leave.
      const leaving = until?.hasAttribute("data-header-yield")
        && until.getBoundingClientRect().bottom < window.innerHeight - 40;

      // Nor does it leave while a keyboard is on one of its links.
      if ((!solid && !leaving) || openRef.current || header.querySelector(":focus-visible")) hidden = false;
      else if (delta > 6 && (leaving || y > threshold + 140)) hidden = true;
      else if (delta < -6) hidden = false;

      header.dataset.solid = String(solid);
      header.dataset.hidden = String(hidden);
      lastY = y;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    header.addEventListener("focusin", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      header.removeEventListener("focusin", schedule);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headerRef]);

  useEffect(() => {
    if (open && headerRef.current) headerRef.current.dataset.hidden = "false";
  }, [headerRef, open]);
}

export function SiteHeader({ overlay = false, pathname = "/" }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const headerRef = useRef(null);
  useHeaderState(headerRef, open);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    // The page under the open menu is out of reach until it closes.
    const covered = [...document.querySelectorAll("main, footer, .skip-link")];
    covered.forEach((part) => { part.inert = true; });
    // A turned tablet or a widened window has no menu to close.
    const wide = window.matchMedia("(min-width: 861px)");
    const widen = () => { if (wide.matches) setOpen(false); };
    window.addEventListener("keydown", close);
    wide.addEventListener("change", widen);
    return () => {
      covered.forEach((part) => { part.inert = false; });
      window.removeEventListener("keydown", close);
      wide.removeEventListener("change", widen);
    };
  }, [open]);

  // A link to the page already open changes nothing the menu could notice.
  const stay = (event) => {
    const link = event.target.closest("a");
    if (!open || !link || link.origin !== window.location.origin || link.pathname !== window.location.pathname) return;
    setOpen(false);
    toggleRef.current?.focus({ preventScroll: true });
  };

  return (
    <>
    <a className="skip-link" href={overlay ? "#home-story" : "#main"}>Skip to main content</a>
    <header
      ref={headerRef}
      className={`site-header ${overlay ? "is-overlay" : "is-page"}${open ? " is-menu-open" : ""}`}
      data-solid="false"
      data-hidden="false"
      onClick={stay}
    >
      <Wordmark />
      <nav className="desktop-nav" aria-label="Primary navigation">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            aria-current={pathname === item.to ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <Link className="visit-link" to="/visit" aria-current={pathname === "/visit" ? "page" : undefined}>
        Plan a visit <ArrowUpRight />
      </Link>
      <button
        ref={toggleRef}
        className={`menu-toggle ${open ? "is-open" : ""}`}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((value) => !value)}
      >
        <span>{open ? "Close" : "Menu"}</span>
        <i aria-hidden="true"><b /><b /></i>
      </button>
      <nav id="mobile-menu" className={`mobile-menu ${open ? "is-open" : ""}`} aria-label="Mobile navigation" inert={!open}>
        {navItems.map((item, index) => (
          <Link
            key={item.to}
            to={item.to}
            style={{ "--i": index }}
            aria-current={pathname === item.to ? "page" : undefined}
          >
            <span>{item.label}</span><ArrowUpRight />
          </Link>
        ))}
        <Link className="mobile-visit" to="/visit" style={{ "--i": navItems.length }}>Plan a visit <ArrowUpRight /></Link>
        <div className="mobile-contact" style={{ "--i": navItems.length + 1 }}>
          <a href="mailto:coffee@montanoa.com">coffee@montanoa.com</a>
          <p>
            <a href={places.kaffi} target="_blank" rel="noopener noreferrer">Kaffi on Instagram</a>
            <a href={places.facebook} target="_blank" rel="noopener noreferrer">Facebook</a>
          </p>
        </div>
      </nav>
    </header>
    </>
  );
}

function FarmClock() {
  const clock = useFarmClock();
  return (
    <p className="farm-clock">
      {clock ? (
        <>
          <span className="farm-clock-time"><i aria-hidden="true" />{clock.time} in San Luis</span>
          <span>{clock.schedule}</span>
        </>
      ) : <span>San Luis · Monteverde · Costa Rica</span>}
    </p>
  );
}

export function SiteFooter() {
  const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: motionScrollBehavior() });

  return (
    <footer className="site-footer">
      <div className="footer-signoff">
        <p className="footer-motto"><span lang="la">In coffea veritas.</span></p>
        <p className="footer-gloss">In coffee, truth.</p>
        <FarmClock />
      </div>
      <div className="footer-grid">
        <Wordmark />
        <nav aria-label="Footer navigation">
          {navItems.map((item) => <Link key={item.to} to={item.to}>{item.label}</Link>)}
          <Link to="/visit">Visit</Link>
        </nav>
        <address>
          <a href="mailto:coffee@montanoa.com">coffee@montanoa.com</a>
          <a href="tel:+50683182105">+506 8318 2105</a>
          <a href={places.kaffi} target="_blank" rel="noopener noreferrer">Kaffi on Instagram</a>
          <a href={places.facebook} target="_blank" rel="noopener noreferrer">Montanoa on Facebook</a>
          <span>San Luis, Monteverde<br />Puntarenas, Costa Rica</span>
        </address>
      </div>
      <div className="footer-base">
        <span>A family coffee farm, Academy and stay in Monteverde. Coffee ships worldwide with DHL.</span>
        <button type="button" onClick={toTop}>Back to the beginning <ArrowUpRight /></button>
      </div>
    </footer>
  );
}
