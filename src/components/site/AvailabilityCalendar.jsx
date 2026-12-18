import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { dayKey, formatDay } from "@/lib/availability";
import { useSiteContact } from "@/lib/SiteContactContext";
import { whatsappHref } from "@/lib/contact";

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

export default function AvailabilityCalendar({ bookings = [], start = "", end = "", onSelect }) {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), index: now.getMonth() };
  });
  const [today, setToday] = useState("");
  const [hint, setHint] = useState("");
  const contact = useSiteContact();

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

  const pick = (key) => {
    if (!onSelect) return;
    if (booked.has(key)) {
      setHint("Ce jour est déjà loué, choisissez un jour libre.");
      return;
    }
    setHint("");
    if (!start) {
      onSelect({ start: key, end: "" });
      return;
    }
    if (!end) {
      onSelect(key >= start ? { start, end: key } : { start: key, end: "" });
      return;
    }
    // Une période existe déjà : un clic plus loin l'allonge, un clic plus tôt
    // avance le départ, un clic à l'intérieur la raccourcit.
    if (key > end) {
      onSelect({ start, end: key });
      return;
    }
    if (key < start) {
      onSelect({ start: key, end });
      return;
    }
    if (key === start || key === end) {
      onSelect({ start: key, end: "" });
      return;
    }
    onSelect({ start, end: key });
  };

  const dayCount = (() => {
    if (!start || !end) return 0;
    const from = new Date(`${start}T00:00:00Z`).getTime();
    const to = new Date(`${end}T00:00:00Z`).getTime();
    if (Number.isNaN(from) || Number.isNaN(to)) return 0;
    return Math.max(1, Math.round((to - from) / 86400000));
  })();

  const summary = start
    ? end
      ? `Du ${formatDay(start)} au ${formatDay(end)} · ${dayCount} jour${dayCount > 1 ? "s" : ""}`
      : `Arrivée le ${formatDay(start)} — choisissez le jour de retour`
    : "Cliquez sur votre jour d'arrivée, puis sur votre jour de retour.";

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => shift(-1)}
          aria-label="Mois précédent"
          className="flex h-11 w-11 items-center justify-center border border-border text-foreground transition-colors hover:bg-secondary"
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
          className="flex h-11 w-11 items-center justify-center border border-border text-foreground transition-colors hover:bg-secondary"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((label, index) => (
          <span key={`${label}-${index}`} className="pb-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            {label}
          </span>
        ))}
        {cells.map((day, index) => {
          if (day === null) return <span key={`empty-${index}`} />;
          const key = keyOf(month.year, month.index, day);
          const isBooked = booked.has(key);
          const isEdge = key === start || key === end;
          const inRange = Boolean(start && end && key > start && key < end);
          const isPast = Boolean(today) && key < today;
          return (
            <button
              key={key}
              type="button"
              onClick={() => pick(key)}
              aria-label={`${day} ${MONTHS[month.index]} ${month.year}${isBooked ? " — louée" : ""}`}
              className={`flex h-11 items-center justify-center rounded-[6px] text-[14px] transition-colors ${
                isBooked
                  ? "cursor-not-allowed bg-brand font-semibold text-brand-foreground"
                  : isEdge
                    ? "bg-foreground font-semibold text-background"
                    : inRange
                      ? "bg-foreground/15 text-foreground"
                      : "bg-secondary/60 text-foreground hover:bg-secondary"
              } ${isPast && !isBooked ? "text-muted-foreground/60" : ""} ${
                key === today && !isEdge ? "ring-1 ring-foreground/40" : ""
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex items-center gap-4">
        <span className="flex items-center gap-1.5 text-[14px] text-muted-foreground md:text-[11px]">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-secondary" /> Libre
        </span>
        <span className="flex items-center gap-1.5 text-[14px] text-muted-foreground md:text-[11px]">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-brand" /> Louée
        </span>
        <span className="flex items-center gap-1.5 text-[14px] text-muted-foreground md:text-[11px]">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-foreground" /> Choisi
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[14px] text-foreground md:text-[12px]">{hint || summary}</p>
        {onSelect && start ? (
          <button
            type="button"
            onClick={() => {
              setHint("");
              onSelect({ start: "", end: "" });
            }}
            className="inline-flex min-h-11 items-center font-mono text-[14px] uppercase tracking-[0.14em] text-muted-foreground underline underline-offset-4 md:min-h-0 md:text-[10px]"
          >
            Effacer
          </button>
        ) : null}
      </div>

      {dayCount >= 30 ? (
        <a
          href={whatsappHref(
            contact.whatsapp,
            `Bonjour HAMILA RENT A CAR, je souhaite louer une voiture du ${formatDay(start)} au ${formatDay(
              end
            )} (${dayCount} jours). Quelle réduction pouvez-vous me proposer ?`
          )}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex min-h-11 items-center rounded-full bg-brand px-4 font-body text-[14px] uppercase tracking-[0.14em] text-brand-foreground md:min-h-9 md:text-[10px]"
        >
          Réduction : contacter l'agence sur WhatsApp
        </a>
      ) : null}

      <div className="mt-5 border-t border-border pt-4">
        <p className="label-mono text-[10px]">Prochaines périodes louées</p>
        {upcoming.length ? (
          <ul className="mt-2 space-y-1 text-[14px] text-foreground md:text-[12px]">
            {upcoming.map((period, index) => (
              <li key={`${period.start}-${index}`}>
                du {formatDay(period.start)} au {formatDay(period.end || period.start)}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[14px] text-muted-foreground md:text-[12px]">
            Aucune réservation à venir : la voiture est libre.
          </p>
        )}
      </div>
    </div>
  );
}