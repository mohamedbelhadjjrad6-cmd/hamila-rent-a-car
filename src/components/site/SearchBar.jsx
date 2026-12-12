import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CalendarDays, MapPin, Search } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function today() {
  return new Date().toISOString().slice(0, 10);
}

export default function SearchBar() {
  const navigate = useNavigate();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!start || !end) {
      toast.error("Choisissez vos dates de prise en charge et de retour.");
      return;
    }
    if (start < today()) {
      toast.error("La date de prise en charge ne peut pas être dans le passé.");
      return;
    }
    if (end < start) {
      toast.error("La date de retour doit suivre la date de prise en charge.");
      return;
    }
    navigate({ to: "/catalogue", search: { start, end } });
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-lg border border-border bg-card p-6 shadow-[0_24px_60px_-32px_rgba(0,0,0,0.35)] md:p-8"
    >
      <div className="grid gap-6 md:grid-cols-[1fr_1fr_auto] md:items-end md:gap-8">
        <div className="flex flex-col gap-2.5">
          <Label htmlFor="search-start" className="flex items-center gap-2 font-body text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            Prise en charge
          </Label>
          <Input
            id="search-start"
            type="date"
            value={start}
            min={today()}
            onChange={(event) => setStart(event.target.value)}
            className="h-14 rounded-md border-border bg-background px-4 text-base"
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <Label htmlFor="search-end" className="flex items-center gap-2 font-body text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            Retour
          </Label>
          <Input
            id="search-end"
            type="date"
            value={end}
            min={start || today()}
            onChange={(event) => setEnd(event.target.value)}
            className="h-14 rounded-md border-border bg-background px-4 text-base"
          />
        </div>

        <button
          type="submit"
          className="inline-flex h-14 items-center justify-center gap-2.5 rounded-md bg-brand px-8 font-body text-[12px] font-medium uppercase tracking-[0.14em] text-brand-foreground transition-opacity hover:opacity-90"
        >
          <Search className="h-4 w-4" />
          Rechercher
        </button>
      </div>

      <p className="mt-6 flex items-start gap-2 border-t border-border pt-5 font-body text-[11px] leading-relaxed text-muted-foreground">
        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Retrait et retour à l'agence de Msaken · Transfert aéroport avec chauffeur sur demande.
      </p>
    </form>
  );
}