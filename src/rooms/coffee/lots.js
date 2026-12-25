// The five coffees on the table, and the seven steps that bring one there.
export const lots = [
  { id: "montanoa", name: "Montanoa", card: "Obata & CR95, natural", producer: "Leitón Family, William & Wilfredy", place: "San Luis, Monteverde · Guanacaste", variety: "Obata & CR95", process: "Natural", notes: ["Plum", "raisin", "strawberry"] },
  { id: "don-alexis", name: "Don Alexis — Milenio", short: "Don Alexis", card: "Milenio, honey", producer: "Don Alexis", place: "El Tablón · Los Santos", variety: "Milenio", process: "Honey", notes: ["Lavender", "caramel", "hazelnut"] },
  { id: "milenio", name: "Milenio", card: "Mario León, natural", producer: "Mario León", place: "Monteverde · Zona Norte", variety: "Milenio", process: "Natural", notes: ["Plum", "red apple", "vanilla"] },
  { id: "sl28", name: "Pachamama Estate — SL28", short: "Pachamama SL28", card: "SL28, honey", producer: "Pachamama Estate", place: "San Cristóbal Sur · Los Santos", variety: "SL28", process: "Honey", notes: ["Raspberry", "grapefruit", "orange"] },
  { id: "etiope", name: "Pachamama Estate — Etiope", short: "Pachamama Etiope", card: "Etiope, honey anaerobic", producer: "Pachamama Estate", place: "San Cristóbal Sur · Los Santos", variety: "Etiope", process: "Honey anaerobic", notes: ["Lime", "jasmine", "cacao"] },
];

/*
What each process leaves on the seed. `weeks` is the drying time the family gives;
they give none for the anaerobic honey, so none is shown.
*/
export const processNotes = {
  Natural: { text: "The cherry dries whole, inside its skin.", weeks: 4.6, open: true, time: "More than a month drying" },
  Honey: { text: "The skin comes off. The sticky flesh stays on while it dries.", weeks: 3, time: "About three weeks drying" },
  "Honey anaerobic": { text: "A honey that also rests in a sealed vessel, without air." },
};

// `height` is the picture's share of the screen's height on a wide screen.
export const steps = [
  { label: "Blossom", image: "farm-0005", height: 50, alt: "White coffee blossoms among green leaves at Montanoa", caption: "These short-lived white flowers mark the beginning of the next fruit cycle." },
  { label: "Harvest", image: "farm-basket", wide: true, height: 60, alt: "Two hands lifting ripe red coffee cherries from a full woven basket", caption: "Picked by hand, when the season allows." },
  { label: "Drying", image: "farm-drying", wide: true, height: 44, alt: "Dark coffee cherries on a raised bed, being turned with long wooden rakes", caption: "Turned by hand on raised beds: more than a month for natural lots, about three weeks for honey." },
  { label: "Green coffee", image: "farm-hulled", wide: true, height: 38, alt: "Pale green coffee falling into a bucket from the huller", caption: "Green coffee is checked before roasting so each lot can be handled with greater consistency." },
  { label: "Roast", image: "academy-0245", height: 52, alt: "Roasted coffee beans tipped from a tray into a cup on a scale", caption: "Roasting is a craft taught hands-on at Montanoa Academy." },
  { label: "Brewing", image: "kaffi-brew", wide: true, height: 46, alt: "Hot water poured from a black kettle onto ground coffee in a paper filter", caption: "Brewed at the table at Kaffi, the family’s specialty shop in Monteverde." },
  { label: "The cup", image: "coffee-0222", height: 66, alt: "Espresso flowing into a measuring cup at Montanoa", caption: "When it reaches someone who values it, the cup becomes a relationship between every hand in the chain." },
];

export const traceability = [
  ["Producer", "The farmer’s practices and care are present in the final cup."],
  ["Region", "Costa Rica’s eight coffee regions bring different soils, valleys and flavor profiles."],
  ["Micro-region", "Even opposite sides of a hill can produce distinct coffees; exact place matters."],
  ["Elevation", "Higher elevations tend toward greater intensity and complexity; lower coffees can be mild, balanced and aromatic."],
  ["Drying process", "Natural, honey and washed processing change sweetness, balance and clarity."],
  ["Tasting notes", "These describe naturally occurring flavors, not ingredients added to the coffee."],
];
