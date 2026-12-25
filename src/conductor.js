/*
One moment at a time. Anything that moves asks for the stage first, and holds it
until it has come to rest.

  ambient    a photograph settling its exposure, a clip playing once
  signature  a movement the visitor drives by scrolling
  visitor    something the visitor pressed: opening a photograph, changing page

A stronger moment ends a weaker one. Otherwise the newcomer is refused, and simply
shows its finished state.
*/
const ranks = { ambient: 0, signature: 1, visitor: 2 };
const waiting = new Set();
let current = null;

// Returns a function that gives the stage back, or null when it is taken.
export function takeStage(kind, onYield) {
  const rank = ranks[kind];
  if (current && current.rank >= rank) return null;
  const displaced = current;
  const moment = { rank, onYield };
  current = moment;
  displaced?.onYield?.();
  return () => {
    if (current !== moment) return;
    current = null;
    [...waiting].forEach((notify) => { if (!current) notify(); });
  };
}

// Calls back whenever the stage is given up. Returns an unsubscribe function.
export function whenStageFrees(notify) {
  waiting.add(notify);
  return () => waiting.delete(notify);
}
