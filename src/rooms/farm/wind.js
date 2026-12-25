/*
The wind drawing. Pure geometry plus one canvas painter, no dependencies.

Coordinates are fractions of the scene: x runs 0-1 with the wind (left to right),
y runs 0-1 from the top. `ground` is the y of the soil line.
*/

const { sin, cos, exp, min, max } = Math;
const clamp = (v) => min(1, max(0, v));
const fract = (v) => v - Math.floor(v);
const hash = (n) => fract(sin(n * 127.1 + 311.7) * 43758.5453);

export const YEARS = 15;

// Trees put on height quickly, then slow: 0 at year 0, 1 at year 15.
export const growth = (year) => (1 - exp(-year / 7)) / (1 - exp(-YEARS / 7));

// Height of the sheltered air at x, as a fraction of the space above ground.
// Each row lifts the wind steeply on its windward side and trails calm behind it.
export function shelter(x, year, { rows, windward, lee }, height) {
  const grown = growth(year);
  if (grown <= 0) return 0;
  let open = 1;
  for (const row of rows) {
    const d = x - row;
    const width = d < 0 ? windward : 0.05 + lee * grown;
    open *= 1 - exp(-(d * d) / (2 * width * width));
  }
  return (1 - open) * grown * height;
}

// One point on one streamline. `z` is its undisturbed height above ground, 0-1.
export function flow(x, z, phase, year, scene) {
  const calm = shelter(x, year, scene, scene.height);
  const lifted = calm + z * (1 - calm);
  const gust = 0.72 + 0.28 * sin(x * 3.1 - phase * 0.5 + z * 2);
  const wave = 0.6 * sin(x * 7 - phase + z * 5)
    + 0.28 * sin(x * 17 - phase * 1.7 + z * 11)
    + 0.12 * sin(x * 31 - phase * 2.9 + z * 3);
  // Lines near the soil and lines pressed over a canopy have less room to move.
  const room = min(1, z * 9) * (1 - calm) ** 2;
  return scene.ground * (1 - lifted) - wave * gust * room * scene.amplitude;
}

/*
A hand held in the wind. Each line passes above or below it, the way air parts
around a stone, and closes again further downwind. All lengths are in pixels.
`side` is -1 above the hand, 1 below it, and in between while a line slips past.
*/
function part(x, y, hand, side, floor) {
  const dx = x - hand.x;
  const reach = hand.size * (dx < 0 ? 1.1 : 1.8);
  const pull = exp(-(dx * dx) / (2 * reach * reach)) * hand.force;
  if (pull < 0.002) return y;
  const half = Math.abs(y - hand.y) / 2;
  const push = Math.sqrt(half * half + hand.size * hand.size * pull) - half;
  // Lines press together against the sheltered air and the sky, and never cross them.
  const room = max(0.5, (side > 0 ? floor(x) - y : y) * 0.8);
  return y + side * room * (1 - exp(-push / room));
}

// A smooth path through sampled points: quadratic curves between midpoints.
function trace(pen, height, from, to, samples) {
  const step = (to - from) / samples;
  let px = from;
  let py = height(px);
  pen.move(px, py);
  for (let i = 1; i <= samples; i += 1) {
    const x = from + step * i;
    const y = height(x);
    pen.curve(px, py, (px + x) / 2, (py + y) / 2);
    px = x;
    py = y;
  }
  pen.line(px, py);
}

// A tree as an ink drawing: curved, tapering limbs and short leaf strokes in a
// unit-high box. Seeded, so every visit sees the same trees. It is drawn from the
// soil up as the tree grows.
const DEPTH = 7;
function plant(seed, spread) {
  let s = seed;
  const random = () => { s += 1; return hash(s); };
  const limbs = Array.from({ length: DEPTH }, () => []);
  const leaves = [];
  let top = 0;
  let wide = 0;
  const grow = (x, y, angle, length, depth) => {
    const sag = (random() - 0.5) * 0.5;
    const mx = x + sin(angle + sag) * length * 0.5;
    const my = y + cos(angle + sag) * length * 0.5;
    const ex = x + sin(angle) * length;
    const ey = y + cos(angle) * length;
    top = max(top, ey);
    wide = max(wide, Math.abs(ex));
    limbs[depth].push([x, y, mx, my, ex, ey]);
    if (depth >= 4) {
      for (let i = 0; i < (depth === DEPTH - 1 ? 5 : 2); i += 1) {
        const lx = ex + (random() - 0.5) * 0.1;
        const ly = ey + (random() - 0.6) * 0.09;
        const a = 1.1 + (random() - 0.5) * 1.9; // leaves trail downwind
        const l = 0.02 + random() * 0.02;
        leaves.push([lx, ly, lx + sin(a) * l, ly + cos(a) * l, depth]);
      }
    }
    if (depth === DEPTH - 1) return;
    const count = depth === 0 ? 3 : random() > 0.72 ? 3 : 2;
    for (let i = 0; i < count; i += 1) {
      const fan = (i - (count - 1) / 2) * (0.5 + random() * 0.42);
      // Limbs reach outward, then turn back up toward the light.
      grow(ex, ey, angle * 0.72 + fan + (random() - 0.5) * 0.34, length * (0.68 + random() * 0.24), depth + 1);
    }
  };
  grow(0, 0, (random() - 0.5) * 0.16, 0.25, 0);
  const sx = spread / wide;
  const fit = (list) => list.map((v) => v.map((n, i) => (v.length === 5 && i === 4 ? n : i % 2 ? n / top : n * sx)));
  return { limbs: limbs.map(fit), leaves: fit(leaves) };
}

export function createPainter(canvas, wide) {
  const ctx = canvas.getContext("2d");
  let scene = wide;
  // Each row is seen end-on: one near tree, with two fainter ones
  // behind it on the windward side, so the lee stays clear for the crops.
  const trees = wide.rows.flatMap((_, row) => [
    { row, offset: -0.29, scale: 0.74, alpha: 0.32, shape: plant(700 + row * 61, 0.3) },
    { row, offset: -0.16, scale: 0.82, alpha: 0.32, shape: plant(300 + row * 83, 0.31) },
    { row, offset: 0, scale: 0.94 + hash(row + 5) * 0.12, alpha: 1, shape: plant(40 + row * 97, 0.33) },
  ]);
  let w = 0;
  let h = 0;
  let ink = "#000";
  let leaf = "#000";
  const sides = [];

  function resize() {
    const ratio = min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    // The same breakpoint as farm-room.css, so trees and crop names always agree.
    scene = wide.compact && window.matchMedia("(max-width: 860px)").matches ? { ...wide, ...wide.compact } : wide;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const style = getComputedStyle(canvas);
    ink = style.getPropertyValue("--room-ink").trim() || ink;
    leaf = style.getPropertyValue("--tree").trim() || leaf;
  }

  const pen = {
    move: (x, y) => ctx.moveTo(x * w, y * h),
    curve: (a, b, x, y) => ctx.quadraticCurveTo(a * w, b * h, x * w, y * h),
    line: (x, y) => ctx.lineTo(x * w, y * h),
  };

  function drawTree({ row, offset, scale, alpha, shape }, year, phase) {
    const grown = growth(year);
    if (grown <= 0.01 || (scene.light && offset < -0.2)) return;
    const size = grown * scene.height * scale * scene.ground * h;
    const base = scene.rows[row] * w + offset * size;
    const lean = 0.1 * (1 - grown * 0.5) + 0.01 * sin(phase * 1.3 + row * 2 + offset * 9);
    const px = (a, b) => base + (a + lean * b * b) * size;
    const py = (b) => scene.ground * h - b * size;
    const shown = (depth) => clamp((0.3 + grown * 1.1) * DEPTH - depth);

    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.88 * alpha;
    shape.limbs.forEach((list, depth) => {
      if (shown(depth) < 0.5) return;
      ctx.lineWidth = max(0.5, (size / 62) * 0.64 ** depth);
      ctx.beginPath();
      for (const [a, b, c, d, e, f] of list) {
        ctx.moveTo(px(a, b), py(b));
        ctx.quadraticCurveTo(px(c, d), py(d), px(e, f), py(f));
      }
      ctx.stroke();
    });

    ctx.strokeStyle = leaf;
    ctx.globalAlpha = 0.85 * alpha;
    ctx.lineWidth = max(scene.light ? 1.3 : 0.9, size / 210);
    ctx.beginPath();
    // Faint trees, and every tree on a phone, carry half the leaves, drawn heavier.
    const step = scene.light || alpha < 1 ? 2 : 1;
    for (let i = 0; i < shape.leaves.length; i += step) {
      const [a, b, c, d, depth] = shape.leaves[i];
      if (shown(depth) < 0.5) continue;
      ctx.moveTo(px(a, b), py(b));
      ctx.lineTo(px(c, d), py(d));
    }
    ctx.stroke();
  }

  // The pasture: grass lies flat in open wind and stands up where it is sheltered.
  function drawGround(year, phase) {
    const y = scene.ground * h;
    ctx.strokeStyle = ink;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    const blades = Math.round(w / 6);
    for (let i = 0; i < blades; i += 1) {
      const x = (i + hash(i)) / blades;
      const calm = clamp(shelter(x, year, scene, 1) * 1.15);
      const bend = (1 - calm) * (1.05 + 0.22 * sin(phase * 1.9 - x * 26));
      const length = 6 + hash(i + 900) * 9;
      ctx.moveTo(x * w, y);
      ctx.lineTo(x * w + sin(bend) * length, y - cos(bend) * length);
    }
    ctx.stroke();
  }

  // Where the wind ends and the still air begins, in pixels from the top.
  const edge = (x, year) => scene.ground * (1 - shelter(x / w, year, scene, scene.height)) * h;
  // How much wind there is to part at a point: 1 in the open, 0 in shelter.
  const openness = (x, y, year) => clamp((edge(x, year) - y) / (0.1 * h));

  function drawWind(year, phase, hand) {
    const calmScene = { ...scene, amplitude: 0 };
    const floor = (x) => edge(x, year);
    const held = hand && hand.force > 0.004 ? { ...hand, size: min(0.17 * h, 0.16 * w) } : null;
    for (let i = 1; i <= scene.lines; i += 1) {
      const z = i / scene.lines;
      const free = (x) => flow(x, z, phase, year, scene);
      if (!held) {
        sides[i] = 0;
        trace(pen, free, 0, 1, scene.samples);
        continue;
      }
      // Judged without the waves, so a line never flutters from side to side.
      const side = flow(held.x / w, z, phase, year, calmScene) * h < held.y ? -1 : 1;
      sides[i] = sides[i] ? sides[i] + (side - sides[i]) * held.ease : side;
      trace(pen, (x) => part(x * w, free(x) * h, held, sides[i], floor) / h, 0, 1, scene.samples);
    }
  }

  function draw(year, phase, hand) {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.strokeStyle = ink;
    ctx.globalAlpha = scene.alpha;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    drawWind(year, phase, hand);
    ctx.stroke();
    if (scene.ground < 1) drawGround(year, phase);
    trees.forEach((item) => drawTree(item, year, phase));
    ctx.globalAlpha = 1;
  }

  return { resize, draw, openness };
}

