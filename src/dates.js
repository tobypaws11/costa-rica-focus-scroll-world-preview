// Calendar days on the farm, as plain "YYYY-MM-DD" strings. Strings compare in
// date order and never shift with the visitor's own time zone.
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const utc = (iso) => new Date(`${iso}T00:00:00Z`);

export function farmToday(now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Costa_Rica", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

// The time on the farm as "HH:MM", which compares in order too.
export function farmTime(now = new Date()) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "America/Costa_Rica", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(now);
}

export function addDays(iso, days) {
  const date = utc(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export const weekdayOf = (iso) => utc(iso).getUTCDay();

// Always with the year: "Monday 15 March 2027".
export function longDate(iso) {
  const date = utc(iso);
  return `${WEEKDAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

// "past", "far" (more than two years ahead) or null when the day can be asked for.
export function dateProblem(iso, today) {
  if (!iso || !today) return null;
  if (iso < today) return "past";
  return iso > addDays(today, 730) ? "far" : null;
}
