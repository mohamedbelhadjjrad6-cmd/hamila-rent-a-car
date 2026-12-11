import { Loader2, Radar, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CompetitorResearch({ onRun, busy, lastResearch, agencies, summary }) {
  return (
    <div className="mt-8 border border-border/70 bg-card/40 p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-xl">
          <p className="label-mono flex items-center gap-2 text-[10px]">
            <Radar className="h-3.5 w-3.5" />
            Recherche automatique
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Chaque matin, le site interroge les agences de location autour de Msaken et de Sousse, relève leurs tarifs
            et repositionne automatiquement vos voitures 1 DT sous le concurrent le moins cher.
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Dernière veille : {lastResearch ? lastResearch.split("-").reverse().join("/") : "aucune pour le moment"}
          </p>
        </div>
        <Button type="button" onClick={onRun} disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          {busy ? "Recherche en cours…" : "Relancer la recherche"}
        </Button>
      </div>

      {agencies.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {agencies.map((agency) => (
            <span key={agency} className="border border-border/70 px-2 py-1 text-xs text-muted-foreground">
              {agency}
            </span>
          ))}
        </div>
      ) : null}

      {summary ? <p className="mt-4 text-sm text-foreground">{summary}</p> : null}
    </div>
  );
}