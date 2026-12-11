import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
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
      className="rounded-[18px] border border-border bg-card p-4 shadow-[0_16px_40px_-16px_rgba(20,40,63,0.22)] md:p-5"
    >
      <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end md:gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="search-start" className="text-[13px] font-medium text-muted-foreground">
            Prise en charge
          </Label>
          <Input
            id="search-start"
            type="date"
            value={start}
            min={today()}
            onChange={(event) => setStart(event.target.value)}
            className="h-12 rounded-[10px] border-input bg-card px-4 text-[15px] text-foreground focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>

        <div className="flex flex-col gap-2 md:border-l md:border-border md:pl-5">
          <Label htmlFor="search-end" className="text-[13px] font-medium text-muted-foreground">
            Retour
          </Label>
          <Input
            id="search-end"
            type="date"
            value={end}
            min={start || today()}
            onChange={(event) => setEnd(event.target.value)}
            className="h-12 rounded-[10px] border-input bg-card px-4 text-[15px] text-foreground focus-visible:ring-2 focus-visible:ring-primary"
          />
        </div>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-brand px-7 text-[15px] font-semibold text-brand-foreground transition-colors hover:bg-brand/90 md:h-14"
        >
          <Search className="h-4 w-4" strokeWidth={1.5} />
          Rechercher
        </button>
      </div>

      <p className="mt-4 border-t border-border pt-3 text-[13px] text-muted-foreground">
        Retrait et retour à l'agence de Msaken, du lundi au dimanche.
      </p>
    </form>
  );
}