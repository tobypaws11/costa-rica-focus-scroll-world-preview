/*
A coffee cherry in ink, half fruit and half section, in the same hand as the
windbreak on the Farm page. Pure geometry plus one canvas painter.

  skin    1 whole, 0.5 drawn aside to show the seed, 0 taken off
  settle  0 full size, 1 small enough to rest on the vessel's floor
  vessel  0 none, 1 sealed

Colour is a thin wash under the ink, and it says what is left on the seed: dried
red where the skin stays, amber where the sticky flesh does.

Lengths are in units of the fruit's half width; y runs downward from its middle.
*/
const { sin, cos, sqrt, PI, min, max, abs } = Math;
const clamp = (v) => min(1, max(0, v));
const fract = (v) => v - Math.floor(v);
const hash = (n) => fract(sin(n * 127.1 + 311.7) * 43758.5453);

export const processes = {
  Natural: { skin: 0.5, settle: 0, vessel: 0 },
  Honey: { skin: 0, settle: 0, vessel: 0 },
  "Honey anaerobic": { skin: 0, settle: 1, vessel: 1 },
};

const TALL = 1.12;
// Half the fruit's width at height t, -1 at the stalk to 1 at the crown. Fuller
// above the middle, and never quite even, as a hand would draw it.
const girth = (t) => sqrt(max(0, 1 - t * t)) * (1 - 0.045 * t) * (1 + 0.012 * sin(t * 5 + 1));
const rim = (angle, r) => {
  const t = -cos(angle);
  return [sin(angle) * r * (1 - 0.045 * t), t * r * TALL];
};
const steps = (count, point) => Array.from({ length: count + 1 }, (_, i) => point(i / count));

// One seed in section: a flat face to its twin, a round back, a fold curling in.
const seedAt = (side, k, u) => {
  const a = u * PI;
  return [side * (0.045 + sin(a) ** 0.82 * 0.66 * k), -cos(a) * 0.8 * (0.35 + 0.65 * k)];
};

const seeds = [-1, 1].map((side) => ({
  husk: steps(44, (u) => seedAt(side, 1, u)),
  face: steps(12, (u) => [side * (0.045 + 0.012 * sin(u * 9)), -0.8 + 1.6 * u]),
  bean: steps(44, (u) => seedAt(side, 0.9, u)),
  grain: [0.8, 0.69, 0.58, 0.47, 0.36, 0.25].map((k, i) => {
    const from = 0.1 + hash(i + side * 7) * 0.12;
    const to = 0.9 - hash(i * 3 + side * 5) * 0.16;
    return steps(26, (u) => seedAt(side, k, from + (to - from) * u));
  }),
  // The crease runs in from the flat face and turns, up in one seed and down in its twin.
  fold: steps(36, (u) => {
    const v = 1 - u;
    const bend = (a, b, c, d) => v ** 3 * a + 3 * v * v * u * b + 3 * v * u * u * c + u ** 3 * d;
    return [side * bend(0.05, 0.46, 0.44, 0.2), side * bend(-0.02, -0.08, 0.22, 0.36)];
  }),
}));

const flesh = Array.from({ length: 420 }, (_, i) => {
  const angle = (i + hash(i)) / 420 * 2 * PI;
  const r = 0.78 + hash(i + 50) * 0.09;
  const lean = (hash(i + 90) - 0.5) * 0.09;
  return [rim(angle, r), rim(angle + lean, r + 0.03 + hash(i + 20) * 0.05)];
}).filter(([[x, y]]) => abs(x) > 0.13 || abs(y) > 0.86);

// A clamp-lidded vessel: each entry is one stroke of the pen, in drawing order.
// The wall runs down the neck, out over the shoulder, and turns into the floor on
// a true quarter circle, so the pen never makes a corner.
const TURN = 0.3;
const wall = (side) => [
  ...steps(5, (u) => [side * (0.62 + 0.03 * u), -1.18 + 0.12 * u]),
  ...steps(84, (u) => [side * (0.65 + 0.23 * sin(min(1, u / 0.18) * PI / 2)), -1.06 + u * (2.3 - TURN)]).slice(1),
  ...steps(20, (u) => [side * (0.88 - TURN * (1 - cos(u * PI / 2))), 1.24 - TURN * (1 - sin(u * PI / 2))]).slice(1),
];
const vessel = [
  { weight: 2.8, line: wall(-1) },
  { weight: 2.8, line: steps(20, (u) => [(0.88 - TURN) * (2 * u - 1), 1.24 + 0.016 * sin(u * PI) ** 2]) },
  { weight: 2.8, line: wall(1).reverse() },
  { weight: 2, line: steps(16, (u) => [-0.68 + 1.36 * u, -1.19 + 0.012 * sin(u * 7)]) },
  { weight: 2.8, line: steps(40, (u) => { const a = PI + u * PI; return [0.72 * Math.sign(cos(a)) * abs(cos(a)) ** 0.35, -1.23 + 0.17 * sin(a)]; }) },
  { weight: 2, line: steps(16, (u) => [0.72 - 1.44 * u, -1.23]) },
  { weight: 1.8, line: steps(14, (u) => [0.7 + 0.13 * sin(u * PI), -1.31 + 0.36 * u]) },
  { weight: 1.8, line: steps(14, (u) => [-0.7 - 0.13 * sin(u * PI), -1.31 + 0.36 * u]) },
  ...[0, 1, 2, 3].map((i) => ({ weight: 0.9, line: steps(18, (u) => [0.82 - i * 0.045, -0.7 + i * 0.09 + u * (1.62 - i * 0.3)]) })),
];

export function createCherry(canvas) {
  const ctx = canvas.getContext("2d");
  let w = 0;
  let h = 0;
  let colors = {};

  function resize() {
    const ratio = min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const style = getComputedStyle(canvas);
    const read = (name) => style.getPropertyValue(name).trim();
    colors = { ink: read("--room-ink"), paper: read("--room-ground"), flesh: read("--flesh"), red: read("--wash-red"), amber: read("--wash-amber") };
  }

  function draw({ skin, settle, vessel: sealed }) {
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const unit = min(w / 2.5, h / 2.86);
    const size = unit * (1 - 0.34 * settle);
    const cx = w / 2;
    const cy = h * 0.52 + unit * 0.52 * settle; // it rests on the vessel's floor
    const pen = max(0.55, unit / 190);

    // A stroke that swells in the middle and lifts at both ends.
    const stroke = (line, weight, { from = 0, to = 1, color = colors.ink, alpha = 1, scale = size, x = cx, y = cy, even = false } = {}) => {
      if (to - from < 0.004) return;
      const last = line.length - 1;
      const at = (u) => {
        const i = min(last - 1, Math.floor(u * last));
        const part = u * last - i;
        return [x + (line[i][0] + (line[i + 1][0] - line[i][0]) * part) * scale, y + (line[i][1] + (line[i + 1][1] - line[i][1]) * part) * scale];
      };
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      if (even) {
        ctx.lineWidth = weight * pen;
        ctx.beginPath();
        ctx.moveTo(...at(from));
        for (let i = 1; i <= last; i += 1) ctx.lineTo(...at(from + (to - from) * (i / last)));
        ctx.stroke();
        return;
      }
      let before = at(from);
      for (let i = 1; i <= last; i += 1) {
        const u = from + (to - from) * (i / last);
        const next = at(u);
        ctx.lineWidth = weight * pen * (0.45 + 0.55 * sin(PI * clamp(u)) ** 0.6);
        ctx.beginPath();
        ctx.moveTo(...before);
        ctx.lineTo(...next);
        ctx.stroke();
        before = next;
      }
    };

    // How much skin is left on the fruit, once it starts to come off.
    const left = clamp(skin / 0.5);
    const edge = (skin * 2 - 1) * (PI / 2);

    // A wash of colour: laid a little off the line, darker where it pools at the edge.
    const wash = (trace, color, alpha, rule = "nonzero") => {
      if (alpha < 0.01) return;
      ctx.save();
      ctx.beginPath();
      trace();
      ctx.clip(rule);
      ctx.fillStyle = color;
      ctx.globalAlpha = alpha;
      ctx.fill(rule);
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha * 0.4;
      for (const wide of [0.05, 0.12]) { ctx.lineWidth = wide * size; ctx.stroke(); }
      ctx.restore();
    };
    const round = (r, wobble) => {
      for (let i = 0; i <= 90; i += 1) {
        const [x, y] = rim((i / 90) * 2 * PI, r + wobble * sin((i / 90) * 2 * PI * 5 + 1) + wobble * 0.6 * sin((i / 90) * 2 * PI * 9));
        ctx[i ? "lineTo" : "moveTo"](cx + x * size, cy + y * size);
      }
      ctx.closePath();
    };

    // The section: flesh, then the two seeds in their husks.
    if (skin < 0.999) {
      const seedsOut = () => seeds.forEach(({ husk }) => {
        husk.forEach(([x, y], i) => ctx[i ? "lineTo" : "moveTo"](cx + x * size, cy + y * size));
        ctx.closePath();
      });
      wash(() => { round(0.93, 0.008); seedsOut(); }, colors.amber, 0.3 + 0.28 * (1 - left) + 0.14 * sealed, "evenodd");
      if (left > 0) wash(() => { round(0.99, 0); round(0.93, 0.008); }, colors.red, 0.6 * left, "evenodd");
      ctx.strokeStyle = colors.flesh;
      ctx.globalAlpha = 0.95;
      ctx.lineWidth = 1.35 * pen;
      ctx.beginPath();
      for (const [a, b] of flesh) {
        ctx.moveTo(cx + a[0] * size, cy + a[1] * size);
        ctx.lineTo(cx + b[0] * size, cy + b[1] * size);
      }
      ctx.stroke();
      for (const seed of seeds) {
        stroke(seed.husk, 3);
        stroke(seed.face, 2.2);
        stroke(seed.bean, 1, { alpha: 0.8 });
        seed.grain.forEach((line, i) => stroke(line, 1.3 - i * 0.07, { alpha: 0.78 }));
        stroke(seed.fold, 2.4);
      }
    }

    // The fruit's surface, drawn aside around the seed like a turning lamp shade.
    if (edge > -PI / 2 + 0.01) {
      const rows = steps(64, (u) => -cos(u * PI));
      ctx.fillStyle = colors.paper;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      rows.forEach((t, i) => ctx[i ? "lineTo" : "moveTo"](cx - girth(t) * size, cy + t * TALL * size));
      [...rows].reverse().forEach((t) => ctx.lineTo(cx + sin(edge) * girth(t) * size, cy + t * TALL * size));
      ctx.fill();
      wash(() => {
        rows.forEach((t, i) => ctx[i ? "lineTo" : "moveTo"](cx - girth(t) * 0.985 * size, cy + (t * TALL * 0.985 + 0.008) * size));
        [...rows].reverse().forEach((t) => ctx.lineTo(cx + sin(edge) * girth(t) * 0.985 * size, cy + (t * TALL * 0.985 + 0.008) * size));
        ctx.closePath();
      }, colors.red, 0.64);
      const lines = 38;
      for (let i = 1; i < lines; i += 1) {
        const angle = -PI / 2 + (i / lines) * PI;
        if (angle > edge - 0.03) break;
        const trim = 0.03 + hash(i + 11) * 0.13;
        const end = 0.97 - hash(i + 31) * 0.13;
        const shade = abs(angle) / (PI / 2);
        stroke(steps(26, (u) => {
          const t = -1 + 2 * (trim + (end - trim) * u);
          return [sin(angle + 0.02 * sin(t * 6 + i * 1.7)) * girth(t), t * TALL];
        }), 1 + 0.9 * shade, { alpha: 0.55 + 0.35 * shade });
      }
      if (edge < PI / 2 - 0.03) stroke(steps(64, (u) => { const t = -cos(u * PI); return [sin(edge) * girth(t), t * TALL]; }), 1.9);
    }

    // The skin itself. It comes off from the stalk downward, and the flesh is left.
    for (const side of [-1, 1]) {
      const outer = steps(60, (u) => rim(side * u * PI, 1));
      stroke(outer, 4.2, { from: 1 - left });
      if (side > 0 && skin < 0.999) stroke(steps(60, (u) => rim(side * u * PI, 0.955)), 0.9, { from: 1 - left, alpha: 0.7 * clamp((1 - skin) * 4) });
      stroke(steps(90, (u) => rim(side * u * PI, 0.952 + sin(u * PI) * 0.007 * sin(u * 5 + side))), 2, { to: 1 - left });
    }
    if (left > 0.02) {
      stroke(steps(14, (u) => [0.06 * sin(u * 2.2), -TALL - 0.22 * u]), 4.6, { to: left, even: true });
      stroke(steps(20, (u) => [-0.13 + 0.26 * u, TALL - 0.035 + 0.035 * sin(u * PI)]), 2.2, { alpha: left });
    }

    // The vessel is drawn round it, one stroke after another.
    if (sealed > 0) {
      vessel.forEach(({ line, weight }, i) => {
        const start = (i / vessel.length) * 0.72;
        stroke(line, weight, { to: clamp((sealed - start) / 0.28), scale: unit, y: h * 0.52 + unit * 0.03, even: true, alpha: weight < 1 ? 0.55 : 1 });
      });
    }
    ctx.globalAlpha = 1;
  }

  return { resize, draw };
}
