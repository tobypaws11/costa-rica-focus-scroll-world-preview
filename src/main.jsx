import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
// Base styles load first so feature stylesheets can refine them.
import "./styles.css";
import App from "./App";
import { loadRoom } from "./rooms/registry";
import { pageSeo } from "./seo-data";

const container = document.getElementById("root");
const application = (
  <StrictMode>
    <App />
  </StrictMode>
);

const currentRoute = `/${window.location.pathname.replace(/^\/+|\/+$/g, "")}`;
const prerenderedRoute = container.dataset.route;
const matchesPrerender = prerenderedRoute === currentRoute
  || (prerenderedRoute === "/404" && !(currentRoute in pageSeo));

function start() {
  if (container.hasChildNodes() && matchesPrerender) {
    hydrateRoot(container, application);
  } else {
    container.replaceChildren();
    createRoot(container).render(application);
  }
}

// If a room's script cannot be fetched, the prerendered page stays as it is:
// complete, readable, and with ordinary links. `plainPage` is in prerender-routes.mjs.
loadRoom(currentRoute).then(start, () => { window.plainPage?.(); });
