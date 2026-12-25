import { longDate, weekdayOf } from "../../dates";
import { tourDays } from "../tourDays";
import { sunsetAt } from "./sunset";

const minutesOf = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

// "17:38, 13 minutes later than today."
function sunLine(date, today) {
  const time = sunsetAt(date);
  const by = minutesOf(time) - minutesOf(sunsetAt(today));
  const size = Math.abs(by);
  if (!size) return `${time}, the same as today.`;
  return `${time}, ${size} ${size === 1 ? "minute" : "minutes"} ${by > 0 ? "later" : "earlier"} than today.`;
}

// On this Pacific side of the mountains the rains usually run from May to November.
const seasonOf = (date) => {
  const month = Number(date.slice(5, 7));
  return month >= 5 && month <= 11 ? "Usually the rainy season." : "Usually the dry season.";
};

// What the chosen day is like, written beside the letter.
export function MarginNote({ date, today }) {
  if (!date) return null;
  const { hours } = tourDays.find((row) => row.days.includes(weekdayOf(date)));
  return (
    <aside className="letter-margin" aria-label="About that day">
      <h2>{longDate(date)}</h2>
      <dl>
        <div><dt>Season</dt><dd>{seasonOf(date)}</dd></div>
        <div><dt>Tours</dt><dd>{hours}{hours.endsWith("0") ? "" : "."}</dd></div>
        <div><dt>Sunset</dt><dd>{sunLine(date, today)}</dd></div>
      </dl>
    </aside>
  );
}
