/*
One photograph, seen through two frames. `placeOf` finds where the whole picture
lies on screen and which part of it is showing; `between` moves one real picture
from the first place to the second. Nothing is cross-faded, so nothing ghosts.
*/
const stemOf = (src) => (src ?? "").replace(/-\d+\.webp$/, "");
export const samePhotograph = (image, src) => stemOf(image.getAttribute("src")) === stemOf(src);

const offset = (value, space) => (value.endsWith("%") ? (parseFloat(value) / 100) * space : parseFloat(value));

export function placeOf(image, ratio = image.naturalWidth / image.naturalHeight, ceiling = -Infinity) {
  const around = image.getBoundingClientRect();
  const cx = around.left + around.width / 2;
  const cy = around.top + around.height / 2;
  // A print lying off square: measured as if it were straight, then turned.
  const turn = Number(image.parentElement?.dataset.turn ?? 0);
  const { offsetWidth: w, offsetHeight: h } = image;
  const box = turn ? new DOMRect(cx - w / 2, cy - h / 2, w, h) : around;
  const { objectFit, objectPosition } = getComputedStyle(image);
  let width = box.width;
  if (objectFit === "cover") width = Math.max(box.width, box.height * ratio);
  if (objectFit === "contain") width = Math.min(box.width, box.height * ratio);
  const height = objectFit === "cover" || objectFit === "contain" ? width / ratio : box.height;
  const [left, top] = objectPosition.split(" ");
  const x = box.left + offset(left, box.width - width);
  const y = box.top + offset(top, box.height - height);
  return {
    x, y, width, height, box, turn, cx, cy,
    // What is showing, measured in from the edges of the whole picture.
    hidden: [
      Math.max(box.top, y, ceiling) - y,
      x + width - Math.min(box.right, x + width),
      y + height - Math.min(box.bottom, y + height),
      Math.max(box.left, x) - x,
    ].map((edge) => Math.max(0, edge)),
  };
}

// Keyframes for an element laid out exactly where `home` puts the whole picture.
const seenFrom = (place, home) => {
  const scale = place.width / home.width;
  const angle = (place.turn * Math.PI) / 180;
  const [dx, dy] = [place.x - place.cx, place.y - place.cy];
  const x = place.cx + dx * Math.cos(angle) - dy * Math.sin(angle);
  const y = place.cy + dx * Math.sin(angle) + dy * Math.cos(angle);
  return {
    transformOrigin: "0 0",
    transform: `translate(${x - home.x}px, ${y - home.y}px) rotate(${place.turn}deg) scale(${scale})`,
    clipPath: `inset(${place.hidden.map((edge) => `${edge / scale}px`).join(" ")})`,
  };
};
export const between = (from, to, home = to) => [seenFrom(from, home), seenFrom(to, home)];

// The lower edge of the header, so a photograph sliding under it stays under it.
export function headerEdge() {
  const header = document.querySelector(".site-header");
  return header?.dataset.solid === "true" || header?.classList.contains("is-page")
    ? Math.max(0, header.getBoundingClientRect().bottom)
    : 0;
}

export function inSight(image, share = 0.25) {
  if (!image?.naturalWidth || image.closest("[data-unlit]")) return false;
  const { top, bottom, height } = image.getBoundingClientRect();
  const seen = Math.min(bottom, window.innerHeight) - Math.max(top, headerEdge());
  return height > 0 && seen > Math.min(height, window.innerHeight) * share;
}
