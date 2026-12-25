const photo = (name, alt, caption) => ({ src: `/assets/original/academy-${name}`, alt, caption });

// A photograph from a past session. The viewer shows it before the prints.
export const lessons = [
  photo("0594.jpeg", "Wilfredy Leitón explaining Costa Rica coffee regions on a map", "Origin and regional context"),
];

export const courses = [
  { name: "Barista introduction to coffee", image: "/assets/original/academy-0826.jpeg", alt: "Wilfredy Leitón at the espresso machine with a participant" },
  { name: "Intermediate espresso module", image: "/assets/original/about-0430.jpeg", alt: "Espresso being pulled into two dark cups" },
  { name: "Intermediate brewing methods module", image: "/assets/original/academy-brewers.jpg", alt: "Two filter coffee brewers side by side on scales" },
];

// A workshop without a picture is waiting for a real one from the family.
export const workshops = [
  { name: "Using the SCA cupping form", image: "/assets/original/academy-0387.jpeg", alt: "Roasted beans in a scalloped white tray beside a printed coffee scoring form" },
  { name: "Tasting different drying processes and origins", image: "/assets/original/academy-0448.jpeg", alt: "Wilfredy Leitón tasting from a small black cup, a clipboard under one arm" },
  { name: "Cold brewed coffee" },
  { name: "How to pour over and its variables", image: "/assets/original/academy-pour-over.jpg", alt: "Hot water poured from a black kettle over coffee in a paper filter" },
  { name: "Calibrating espresso", image: "/assets/original/academy-0706.jpeg", alt: "Two streams of espresso falling into small dark cups" },
  { name: "Milk foaming and latte art", image: "/assets/original/academy-0765.jpeg", alt: "Steamed milk poured into a red cup to draw a pattern" },
  { name: "Coffee roasting", note: "Roast your own beans" },
];

export const online = ["One-to-one home-brewing upgrade", "Work or family group coffee session"];

// The workshops that have a photograph, as prints for the table and the viewer.
export const prints = workshops.filter((item) => item.image).map(({ name, image, alt }) => ({ src: image, alt, caption: name }));
