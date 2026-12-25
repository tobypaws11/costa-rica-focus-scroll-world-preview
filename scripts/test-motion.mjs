import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

// Exercise scroll lifecycle without adding a browser or test dependency.
const effects = [];
const frames = new Map();
const listeners = new Map();
const observers = [];
let state;
let progress = 0;
let updates = 0;
let nextFrame = 0;
let fontReady;
const root = {
  offsetHeight: 6480,
  dataset: {},
  style: { setProperty: (name, value) => { progress = Number(value); } },
  getBoundingClientRect: () => ({ top: -context.window.scrollY, bottom: 6480 - context.window.scrollY }),
};
const context = vm.createContext({
  useRef: () => ({ current: root }),
  useState: (initial) => {
    state = typeof initial === "function" ? initial() : initial;
    return [state, (update) => {
      const next = typeof update === "function" ? update(state) : update;
      if (next !== state) updates++;
      state = next;
    }];
  },
  useEffect: (effect) => effects.push(effect),
  requestAnimationFrame: (callback) => { frames.set(++nextFrame, callback); return nextFrame; },
  cancelAnimationFrame: (id) => frames.delete(id),
  matchMedia: () => ({ matches: false }),
  IntersectionObserver: class {
    constructor(callback) { this.callback = callback; observers.push(this); }
    observe() {}
    disconnect() { this.disconnected = true; }
  },
  window: { scrollY: 0, innerHeight: 900, innerWidth: 1440, addEventListener: (n, h) => listeners.set(n, h), removeEventListener: (n) => listeners.delete(n) },
  document: { hidden: false, fonts: { ready: { then: (h) => { fontReady = h; } } }, addEventListener: (n, h) => listeners.set(n, h), removeEventListener: (n) => listeners.delete(n) },
});
const source = (await readFile(new URL("../src/useScrollSequence.js", import.meta.url), "utf8"))
  .replace(/^import[^\n]*\n/gm, "").replaceAll("export function", "function");
vm.runInContext(`${source}\nuseScrollSequence((p) => ({ active: Math.min(4, Math.floor(p * 5)) }));`, context);
const cleanup = effects[0]();
assert.equal(root.dataset.sequenceActive, "true");
assert.equal(updates, 0, "identical state must not trigger a React update");
context.window.scrollY = 1000;
listeners.get("scroll")();
listeners.get("scroll")();
assert.equal(frames.size, 1, "scroll must be RAF throttled");
for (const callback of frames.values()) callback();
frames.clear();
assert.ok(progress > 0);
assert.equal(updates, 0, "scrolling inside a chapter must not re-render React");
context.window.scrollY = 11000;
observers[0].callback([{ isIntersecting: false }]);
assert.equal(progress, 1, "exit must settle the final chapter");
assert.equal(root.dataset.sequenceActive, "false");
const offscreenUpdates = updates;
for (let i = 0; i < 100; i++) listeners.get("scroll")();
assert.equal(frames.size, 0, "no frames may be scheduled below the hero");
assert.equal(updates, offscreenUpdates);
context.window.scrollY = 500;
observers[0].callback([{ isIntersecting: true }]);
assert.ok(progress > 0 && progress < 1, "reverse scrolling must resume");
context.document.hidden = true;
listeners.get("visibilitychange")();
listeners.get("scroll")();
assert.equal(frames.size, 0);
assert.equal(root.dataset.sequenceActive, "false");
context.document.hidden = false;
listeners.get("visibilitychange")();
assert.equal(frames.size, 1);
cleanup();
fontReady();
assert.equal(frames.size, 0, "font resolution must not schedule after unmount");
assert.equal(listeners.size, 0);
assert.equal(observers[0].disconnected, true);
assert.equal(root.dataset.sequenceActive, undefined);
const motionSource = (await readFile(new URL("../src/motion.js", import.meta.url), "utf8"))
  .replaceAll("export ", "");
let reduced = true;
context.window.matchMedia = () => ({ matches: reduced });
vm.runInContext(motionSource, context);
assert.equal(vm.runInContext("motionScrollBehavior()", context), "auto");
reduced = false;
assert.equal(vm.runInContext("motionScrollBehavior()", context), "smooth");

console.log("Passed: RAF throttle, offscreen stop, reverse resume, hidden-tab pause, cleanup, reduced-motion navigation.");
