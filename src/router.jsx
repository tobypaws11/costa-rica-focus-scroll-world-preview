import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { motionScrollBehavior } from "./motion";
import { loadRoom, roomReady, warmRoom } from "./rooms/registry";
import { turnPage } from "./travel";

const normalizePath = (path) => {
  if (!path || path === "/") return "/";
  return `/${path.split("?")[0].split("#")[0].replace(/^\/+|\/+$/g, "")}`;
};

const hashOf = (to) => {
  const index = to.indexOf("#");
  return index >= 0 ? to.slice(index + 1) : "";
};

const scrollToHash = (hash, behavior = "auto") => {
  const target = hash ? document.getElementById(decodeURIComponent(hash)) : null;
  if (!target) return false;
  target.scrollIntoView({ behavior, block: "start" });
  return true;
};

/*
Every entry in the browser's history remembers where its page was left, so going
back returns to that place. The browser does this itself on a reload.
*/
const places = new Map();
let entry = "";
const remember = () => places.set(entry, window.scrollY);
const newEntry = () => `${Date.now().toString(36)}${places.size}`;

function keepPlaces() {
  try { new Map(JSON.parse(sessionStorage.getItem("places") ?? "[]")).forEach((y, key) => places.set(key, y)); } catch { /* storage is optional */ }
  entry = window.history.state?.entry ?? newEntry();
  window.history.replaceState({ ...window.history.state, entry }, "");
  window.history.scrollRestoration = "manual";
  const hand = () => {
    window.history.scrollRestoration = "auto";
    try { sessionStorage.setItem("places", JSON.stringify([...places].slice(-50))); } catch { /* storage is optional */ }
  };
  const take = () => { window.history.scrollRestoration = "manual"; };
  window.addEventListener("scroll", remember, { passive: true });
  window.addEventListener("pagehide", hand);
  window.addEventListener("pageshow", take);
  return () => {
    window.removeEventListener("scroll", remember);
    window.removeEventListener("pagehide", hand);
    window.removeEventListener("pageshow", take);
    window.history.scrollRestoration = "auto";
  };
}

let shown = "/";
let show = () => {};
let returnTo;

export function usePathname(initialPathname) {
  const [pathname, setPathname] = useState(() => normalizePath(
    initialPathname ?? (typeof window === "undefined" ? "/" : window.location.pathname),
  ));
  const previousPathname = useRef(pathname);

  useEffect(() => {
    shown = previousPathname.current;
    show = (next) => { shown = next; flushSync(() => setPathname(next)); };
    const letGo = keepPlaces();

    const update = (event) => {
      const next = normalizePath(window.location.pathname);
      const known = window.history.state?.entry;
      entry = known ?? newEntry();
      const y = places.get(entry) ?? (known ? 0 : undefined);
      if (!known) window.history.replaceState({ entry }, "");
      if (next === shown) {
        if (known) window.scrollTo({ top: y, left: 0, behavior: "instant" });
        return;
      }
      const go = () => {
        if (normalizePath(window.location.pathname) !== next) return;
        const render = () => { returnTo = y; show(next); };
        // A swipe back already carries its own movement.
        if (event.hasUAVisualTransition) render();
        else turnPage(shown, next, render);
      };
      if (roomReady(next)) go();
      else loadRoom(next).then(go, () => window.location.reload());
    };
    window.addEventListener("popstate", update);
    return () => { window.removeEventListener("popstate", update); letGo(); };
  }, []);

  useEffect(() => {
    if (previousPathname.current === pathname) return undefined;
    previousPathname.current = pathname;
    const hash = window.location.hash.slice(1);
    if (returnTo !== undefined) window.scrollTo({ top: returnTo, left: 0, behavior: "instant" });
    else if (!scrollToHash(hash, "instant")) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const returned = returnTo !== undefined;
    returnTo = undefined;
    // Anything drawn from the scroll position catches up before it is seen.
    window.dispatchEvent(new Event("resize"));

    const frame = window.requestAnimationFrame(() => {
      if (hash && !returned) return;
      document.querySelector("main h1")?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  return pathname;
}

// The most recent click wins if a second link is pressed while a room loads.
let latestClick = 0;

export function Link({ to, onClick, children, ...props }) {
  const warm = () => warmRoom(normalizePath(to));
  const handleClick = (event) => {
    onClick?.(event);
    if (
      event.defaultPrevented
      || event.button !== 0
      || event.metaKey
      || event.ctrlKey
      || event.shiftKey
      || event.altKey
      || props.target === "_blank"
    ) return;

    event.preventDefault();
    const next = normalizePath(to);
    const hash = hashOf(to);

    if (next === normalizePath(window.location.pathname)) {
      if (hash) {
        window.history.replaceState(window.history.state, "", `${next}#${hash}`);
        scrollToHash(hash, motionScrollBehavior());
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: motionScrollBehavior() });
      }
      return;
    }

    const go = () => {
      entry = newEntry();
      window.history.pushState({ entry }, "", hash ? `${next}#${hash}` : next);
      turnPage(shown, next, () => { returnTo = undefined; show(next); });
    };

    latestClick += 1;
    const click = latestClick;
    if (roomReady(next)) go();
    else loadRoom(next).then(() => { if (click === latestClick) go(); }, () => window.location.assign(to));
  };

  return <a href={to} onClick={handleClick} onPointerEnter={warm} onFocus={warm} {...props}>{children}</a>;
}
