import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatDT } from "@/lib/vehicle-format";

export default function TransferZones({ zones }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [saving, setSaving] = useState(false);

  const add = async (event) => {
    event.preventDefault();
    const value = Number(price);
    if (!name.trim() || !Number.isFinite(value) || value <= 0) {
      toast.error("Indiquez une destination et un prix.");
      return;
    }
    setSaving(true);
    try {
      await base44.entities.TransferZone.create({ name: name.trim(), price: value, active: true });
      setName("");
      setPrice("");
      await router.invalidate();
      toast.success("Tarif ajouté");
    } catch (err) {
      toast.error(err?.message || "Ajout impossible");
    } finally {
      setSaving(false);
    }
  };

  const update = async (zone, patch) => {
    try {
      await base44.entities.TransferZone.update(zone.id, patch);
      await router.invalidate();
      toast.success("Tarif mis à jour");
    } catch (err) {
      toast.error(err?.message || "Mise à jour impossible");
    }
  };

  const remove = async (zone) => {
    try {
      await base44.entities.TransferZone.delete(zone.id);
      await router.invalidate();
      toast.success("Tarif supprimé");
    } catch (err) {
      toast.error(err?.message || "Suppression impossible");
    }
  };

  const savePrice = (zone, raw) => {
    const value = Number(raw);
    if (!Number.isFinite(value) || value <= 0 || value === zone.price) return;
    update(zone, { price: value });
  };

  return (
    <div>
      <p className="label-mono text-[10px]">Transfert aéroport</p>
      <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground">Tarifs</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Un tarif par destination. Le prix de l'aller-retour est compté deux fois.
      </p>

      <form onSubmit={add} className="mt-6 flex flex-wrap items-end gap-3 border border-border/70 bg-card/30 p-4">
        <div className="flex min-w-[200px] flex-1 flex-col gap-2">
          <Label className="label-mono text-[10px]">Destination</Label>
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Aéroport Tunis → Hammamet" />
        </div>
        <div className="flex w-[140px] flex-col gap-2">
          <Label className="label-mono text-[10px]">Prix (DT)</Label>
          <Input
            type="number"
            min={0}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="80"
          />
        </div>
        <Button type="submit" disabled={saving} className="h-11 rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-brand-foreground hover:bg-brand/90">
          {saving ? "…" : "Ajouter"}
        </Button>
      </form>

      {zones.length === 0 ? (
        <div className="mt-6 border border-border bg-secondary/40 px-6 py-10 text-center">
          <p className="text-sm text-muted-foreground">
            Aucun tarif pour le moment : ajoutez une destination pour activer la réservation du transfert.
          </p>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-border border border-border">
          {zones.map((zone) => (
            <div key={zone.id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-medium text-foreground">{zone.name}</p>
                <p className="label-mono mt-1 text-[10px]">{formatDT(zone.price) || "—"} par trajet</p>
              </div>

              <Input
                key={`${zone.id}-${zone.price}`}
                type="number"
                min={0}
                defaultValue={zone.price}
                onBlur={(event) => savePrice(zone, event.target.value)}
                className="w-[120px]"
              />

              <div className="flex items-center gap-2">
                <Switch
                  checked={zone.active !== false}
                  onCheckedChange={(value) => update(zone, { active: value === true })}
                />
                <span className="label-mono text-[10px]">{zone.active !== false ? "Visible" : "Masqué"}</span>
              </div>

              <button
                type="button"
                onClick={() => remove(zone)}
                className="text-muted-foreground transition-colors hover:text-destructive"
                aria-label="Supprimer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}