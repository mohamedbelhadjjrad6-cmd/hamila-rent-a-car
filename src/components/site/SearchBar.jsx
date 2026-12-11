import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
    if (end < start) {
      toast.error("La date de retour doit suivre la date de prise en charge.");
      return;
    }
    navigate({ to: "/catalogue", search: { start, end } });
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-md border border-border bg-card p-5 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.45)] md:p-7"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor="search-start" className="label-mono text-[10px]">
            Prise en charge
          </Label>
          <Input
            id="search-start"
            type="date"
            value={start}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(event) => setStart(event.target.value)}
            className="h-12"
          />
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <Label htmlFor="search-end" className="label-mono text-[10px]">
            Retour
          </Label>
          <Input
            id="search-end"
            type="date"
            value={end}
            min={start || new Date().toISOString().slice(0, 10)}
            onChange={(event) => setEnd(event.target.value)}
            className="h-12"
          />
        </div>

        <button
          type="submit"
          className="inline-flex h-12 items-center justify-center gap-2 rounded-md bg-brand px-7 font-body text-[12px] font-medium uppercase tracking-[0.14em] text-brand-foreground transition-opacity hover:opacity-90 md:w-auto"
        >
          <Search className="h-4 w-4" />
          Voir les voitures
        </button>
      </div>

      <p className="mt-3 font-body text-[11px] text-muted-foreground">
        Agence Msaken · Retrait et retour sur place, transfert aéroport sur demande.
      </p>
    </form>
  );
}