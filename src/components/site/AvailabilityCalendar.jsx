import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dayKey, formatDay } from "@/lib/availability";

const WEEKDAYS = ["L", "M", "M", "J", "V", "S", "D"];
const MONTHS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

function keyOf(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function collectBookedDays(bookings) {
  const days = new Set();
  for (const period of bookings || []) {
    const start = dayKey(period.start);
    if (!start) continue;
    const end = dayKey(period.end) || start;
    let cursor = new Date(`${start}T00:00:00Z`).getTime();
    const last = new Date(`${end}T00:00:00Z`).getTime();
    if (Number.isNaN(cursor) || Number.isNaN(last)) continue;
    for (let i = 0; cursor <= last && i < 400; i += 1) {
      days.add(new Date(cursor).toISOString().slice(0, 10));
      cursor += 86400000;
    }
  }
  return days;
}

export default function AvailabilityCalendar({ bookings = [] }) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), index: now.getMonth() };
  });
  const [today, setToday] = useState("");

  useEffect(() => {
    setToday(new Date().toISOString().slice(0, 10));
  }, []);

  const booked = useMemo(() => collectBookedDays(bookings), [bookings]);

  const cells = useMemo(() => {
    const first = new Date(Date.UTC(month.year, month.index, 1));
    const offset = (first.getUTCDay() + 6) % 7;
    const total = new Date(Date.UTC(month.year, month.index + 1, 0)).getUTCDate();
    const list = Array.from({ length: offset }, () => null);
    for (let day = 1; day <= total; day += 1) list.push(day);
    return list;
  }, [month]);

  const upcoming = useMemo(
    () =>
      (bookings || [])
        .filter((period) => dayKey(period.start) && (!today || dayKey(period.end || period.start) >= today))
        .sort((a, b) => dayKey(a.start).localeCompare(dayKey(b.start)))
        .slice(0, 3),
    [bookings, today]
  );

  const shift = (delta) => {
    setMonth((current) => {
      const next = new Date(Date.UTC(current.year, current.index + delta, 1));
      return { year: next.getUTCFullYear(), index: next.getUTCMonth() };
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => shift(-1)}
          aria-label="Mois précédent"
          className="flex h-8 w-8 items-center justify-center border border-border text-foreground transition-colors hover:bg-secondary"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="font-display text-sm font-semibold capitalize text-foreground">
          {MONTHS[month.index]} {month.year}
        </span>
        <button
          type="button"
          onClick={() => shift(1)}
          aria-label="Mois suivant"
          className="flex h-8 w-8 items-center justify-center border border-border text-foreground transition-colors hover:bg-secondary"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((label, index) => (
          <span key={`${label}-${index}`} className="label-mono pb-1 text-[9px]">
            {label}
          </span>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <span key={`empty-${index}`} />;
          const key = keyOf(month.year, month.index, day);
          const isBooked = booked.has(key);
          const isPast = Boolean(today) && key < today;
          return (
            <span
              key={key}
              title={isBooked ? "Louée" : "Libre"}
              className={`flex h-8 items-center justify-center rounded-[4px] text-[12px] ${
                isBooked
                  ? "bg-brand font-semibold text-brand-foreground"
                  : "bg-secondary/60 text-foreground"
              } ${isPast && !isBooked ? "text-muted-foreground/60" : ""} ${
                key === today ? "ring-1 ring-foreground/40" : ""
              }`}
            >
              {day}
            </span>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-4">
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-secondary" /> Libre
        </span>
        <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-brand" /> Louée
        </span>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <p className="label-mono text-[10px]">Prochaines périodes louées</p>
        {upcoming.length ? (
          <ul className="mt-2 space-y-1 text-[12px] text-foreground">
            {upcoming.map((period, index) => (
              <li key={`${period.start}-${index}`}>
                du {formatDay(period.start)} au {formatDay(period.end || period.start)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[12px] text-muted-foreground">
            Aucune réservation à venir : la voiture est libre.
          </p>
        )}
      </div>
    </div>
  );
}