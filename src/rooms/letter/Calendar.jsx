import { useEffect, useRef, useState } from "react";
import { MONTHS, addDays, longDate, weekdayOf } from "../../dates";

const pad = (n) => String(n).padStart(2, "0");
const monthOf = (iso) => iso.slice(0, 7);
const lastDay = (month) => new Date(Date.UTC(+month.slice(0, 4), +month.slice(5), 0)).getUTCDate();

function shiftMonth(iso, by) {
  const [year, month, day] = iso.split("-").map(Number);
  const count = year * 12 + month - 1 + by;
  const target = `${Math.floor(count / 12)}-${pad(count % 12 + 1)}`;
  return `${target}-${pad(Math.min(day, lastDay(target)))}`;
}

const weekdays = [["Mo", "Monday"], ["Tu", "Tuesday"], ["We", "Wednesday"], ["Th", "Thursday"], ["Fr", "Friday"], ["Sa", "Saturday"], ["Su", "Sunday"]];
const steps = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

/*
Our own calendar rather than <input type="date">: iOS sizes and formats that field
itself, and lets a visitor type a day that `min` forbids. Here a day that has
passed simply cannot be chosen. `first` is the earliest day that can.
*/
export function Calendar({ value, today, first = today, onChange }) {
  const latest = addDays(today, 730);
  const [cursor, setCursor] = useState(value || first);
  const gridRef = useRef(null);
  const moved = useRef(false);
  const month = monthOf(cursor);
  const blanks = (weekdayOf(`${month}-01`) + 6) % 7;
  const days = Array.from({ length: lastDay(month) }, (_, index) => `${month}-${pad(index + 1)}`);
  const cells = [...Array(blanks).fill(null), ...days];
  while (cells.length < 42) cells.push(null); // always six weeks, so the sheet never changes height

  const go = (iso, focus) => {
    moved.current = focus;
    setCursor(iso < first ? first : iso > latest ? latest : iso);
  };

  useEffect(() => {
    if (moved.current) gridRef.current.querySelector('[tabindex="0"]')?.focus();
    moved.current = false;
  }, [cursor]);

  const onKeyDown = (event) => {
    let next = null;
    if (steps[event.key]) next = addDays(cursor, steps[event.key]);
    else if (event.key === "PageUp") next = shiftMonth(cursor, -1);
    else if (event.key === "PageDown") next = shiftMonth(cursor, 1);
    else if (event.key === "Home") next = addDays(cursor, -((weekdayOf(cursor) + 6) % 7));
    else if (event.key === "End") next = addDays(cursor, 6 - ((weekdayOf(cursor) + 6) % 7));
    if (!next) return;
    event.preventDefault();
    go(next, true);
  };

  return (
    <div className="calendar">
      <div className="calendar-head">
        <button type="button" onClick={() => go(shiftMonth(cursor, -1))} disabled={month <= monthOf(first)} aria-label="Previous month">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <p aria-live="polite">{MONTHS[+month.slice(5) - 1]} {month.slice(0, 4)}</p>
        <button type="button" onClick={() => go(shiftMonth(cursor, 1))} disabled={month >= monthOf(latest)} aria-label="Next month">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
      <table role="grid" aria-label="Choose a day" ref={gridRef} onKeyDown={onKeyDown}>
        <thead>
          <tr>{weekdays.map(([short, name]) => <th key={name} scope="col" abbr={name}>{short}</th>)}</tr>
        </thead>
        <tbody>
          {Array.from({ length: 6 }, (_, week) => (
            <tr key={week}>
              {cells.slice(week * 7, week * 7 + 7).map((iso, index) => (
                <td key={iso ?? index} role="gridcell" aria-selected={iso ? iso === value : undefined}>
                  {iso ? (
                    <button
                      type="button"
                      tabIndex={iso === cursor ? 0 : -1}
                      disabled={iso < first || iso > latest}
                      aria-label={longDate(iso)}
                      aria-current={iso === today ? "date" : undefined}
                      onClick={() => { setCursor(iso); onChange(iso); }}
                    >
                      {+iso.slice(8)}
                    </button>
                  ) : null}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
