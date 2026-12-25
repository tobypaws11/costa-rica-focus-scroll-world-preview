// The opening film starts on the family's photograph, falls into one cherry and
// lands on real drone footage of the valley. Only the flight between is generated.
export const descentSeconds = 13.2;

export const opening = {
  kicker: "Coffee village in Monteverde",
  title: "It begins in two hands.",
  body: "A family story carried by coffee, work and a living landscape.",
  arrival: "A family coffee village below the cloud forest, in San Luis de Monteverde.",
  focal: "62% 48%",
  mobileFocal: "50% 48%",
  clip: "/assets/video/montanoa-descent.mp4",
  clipMobile: "/assets/video/montanoa-descent-mobile.mp4",
  poster: "/assets/video/montanoa-descent-poster.webp",
  posterMobile: "/assets/video/montanoa-descent-mobile-poster.webp",
  landing: "/assets/video/montanoa-descent-landing.webp",
  landingMobile: "/assets/video/montanoa-descent-mobile-landing.webp",
};

// The last part of the scroll rests on the final frame before the page moves on.
const restingShare = 0.06;

export function filmProgress(progress) {
  return Math.min(1, Math.max(0, progress / (1 - restingShare)));
}

// The few facts the page re-renders for. Everything else follows CSS and refs.
export function readJourney(progress) {
  const film = filmProgress(progress);
  return {
    started: progress > 0.0095,
    arriving: film >= 0.47,
    landed: film >= 0.7,
  };
}
