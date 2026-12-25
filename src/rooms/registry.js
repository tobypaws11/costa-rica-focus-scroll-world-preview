/*
One chunk per room. Each redesigned tab lives in src/rooms/<name>/ and is loaded
only when it is needed, so the shared script never grows with the site.

To add a room: add one line here and remove the old page from ContentPages.jsx.
The prerender step finds the room's styles through Vite's manifest.
*/
const loaders = {
  "/": () => import("./home/HomeRoom.jsx"),
  "/about": () => import("./about/AboutRoom.jsx"),
  "/academy": () => import("./academy/AcademyRoom.jsx"),
  "/coffee": () => import("./coffee/CoffeeRoom.jsx"),
  "/farm": () => import("./farm/FarmRoom.jsx"),
  "/stay": () => import("./stay/StayRoom.jsx"),
  "/visit": () => import("./visit/VisitRoom.jsx"),
};

const loaded = new Map();
const pending = new Map();

export const roomPaths = Object.keys(loaders);
export const roomFor = (pathname) => loaded.get(pathname) ?? null;
export const roomReady = (pathname) => !(pathname in loaders) || loaded.has(pathname);

// Resolves once the page can be rendered synchronously. A failed download is
// forgotten, so the next attempt starts afresh.
export function loadRoom(pathname) {
  if (roomReady(pathname)) return Promise.resolve();
  if (!pending.has(pathname)) {
    pending.set(pathname, loaders[pathname]()
      .then((module) => { loaded.set(pathname, module.default); })
      .finally(() => pending.delete(pathname)));
  }
  return pending.get(pathname);
}

// A hint that the visitor is about to open a page. Never throws.
export const warmRoom = (pathname) => { loadRoom(pathname).catch(() => {}); };
