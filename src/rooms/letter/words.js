import { addDays, dateProblem, longDate, weekdayOf } from "../../dates";

/*
The letter, as data. `writeLetter` returns the sentence in parts; the sheet sets
those parts in type and WhatsApp receives the same parts joined together, so what
the visitor reads is exactly what is sent.
*/
export const MAX_GUESTS = 16;
export const MAX_NIGHTS = 21;

export const firstDraft = { guests: 2, date: "", tour: "10:00", lunch: true, academy: "", nights: 0, name: "" };

export const tours = [
  { id: "10:00", label: "10:00–12:00" },
  { id: "14:30", label: "14:30–16:30" },
];

export const sessions = [
  { id: "workshop", label: "A two-hour workshop", phrase: "take a two-hour Academy workshop" },
  { id: "course", label: "An ICAFE-certified course, 20 hours", phrase: "take an ICAFE-certified Academy course" },
];

// Tours that have not started yet today. `time` is the farm's own, as "HH:MM".
export const toursLeft = (time) => tours.filter(({ id }) => id > time);

// A letter never asks for a moment that has passed. Today's tour moves to the next one
// still to come; when there is none, the day leaves the letter by itself.
export function stillAhead(draft, { today, time }) {
  if (!today) return draft;
  if (dateProblem(draft.date, today)) return { ...draft, date: "" };
  if (draft.date !== today || !draft.tour || draft.tour > time) return draft;
  const [next] = toursLeft(time);
  return next ? { ...draft, tour: next.id } : { ...draft, date: "" };
}

const nightsText = (n) => `${n} ${n === 1 ? "night" : "nights"}`;

// Days when the family decides tour by tour.
export function tourCaution(date, tour) {
  if (!date || !tour) return "";
  const weekday = weekdayOf(date);
  if (weekday === 0) return "Sunday";
  return weekday === 6 && tour === "14:30" ? "Saturday afternoon" : "";
}

export function writeLetter(draft) {
  const { guests, date, tour, lunch, academy, nights, name } = draft;
  const alone = guests === 1;
  const parts = [{ text: "Hello Montanoa! " }];

  if (alone) parts.push({ field: "guests", text: "I’m coming alone" });
  else parts.push({ text: "We are " }, { field: "guests", text: `${guests} people` });
  parts.push({ text: nights ? ", hoping to arrive on " : ", hoping to visit on " });
  parts.push({ field: "date", text: date ? longDate(date) : "a day you suggest" }, { text: ". " });

  const wishes = [];
  if (tour) wishes.push({ field: "tour", text: `walk the farm at ${tour}` });
  if (lunch) wishes.push({ field: "lunch", text: "have the family lunch" });
  if (academy) wishes.push({ field: "academy", text: sessions.find((item) => item.id === academy).phrase });
  if (nights) wishes.push({ field: "nights", text: `stay ${nightsText(nights)}` });

  parts.push({ text: alone ? "I’d like to " : "We’d like to " });
  if (!wishes.length) parts.push({ text: "hear what you recommend" });
  wishes.forEach((wish, index) => {
    if (index) parts.push({ text: index === wishes.length - 1 ? " and " : ", " });
    parts.push(wish);
  });
  parts.push({ text: ". " });

  const caution = tourCaution(date, tour);
  if (caution) parts.push({ text: `${alone ? "I" : "We"} know ${caution} tours depend on you. ` });
  const only = wishes.length === 1;
  const cost = !wishes.length ? "" : nights && only ? " and the guest house rate" : only ? " and the price" : " and the total price";
  parts.push({ text: `Could you confirm availability${cost}?` });
  if (name.trim()) parts.push({ text: "\n\n— " }, { field: "name", text: name.trim() });
  return parts;
}

// On screen a number stays on the same line as its word. The sent text has plain spaces.
export const unbroken = (text) => text.replace(/(\d) (?=people|night|[A-Z])/g, "$1\u00a0");

export const plainText = (parts) => parts.map((part) => part.text).join("");

export function subjectOf({ tour, academy, nights, date }) {
  const what = [tour && "farm tour", academy && "Academy", nights && "stay"].filter(Boolean).join(", ") || "visit";
  return `Montanoa: ${what}${date ? `, ${longDate(date)}` : ""}`;
}

// The visit laid out in order. Only published times are given as times.
export function dayPlan({ date, tour, lunch, academy, nights }, sunset) {
  const walk = tour && { id: "tour", when: tours.find((item) => item.id === tour).label, what: "Farm tour" };
  const meal = lunch && { id: "lunch", when: "Time by arrangement", what: "Family lunch" };
  return [
    ...(tour === "14:30" ? [meal, walk] : [walk, meal]),
    academy && { id: "academy", when: "Date by arrangement", what: academy === "course" ? "Academy course" : "Academy workshop" },
    { id: "sunset", when: sunset ?? "Choose a day", what: "Sunset" },
    nights && { id: "nights", when: date ? `Until ${longDate(addDays(date, nights))}` : "Check-in by arrangement", what: `Guest house, ${nightsText(nights)}` },
  ].filter(Boolean);
}
