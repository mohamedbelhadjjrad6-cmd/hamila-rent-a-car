import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { vehicleTitle } from "@/lib/vehicle-format";

export default function CompetitorForm({ vehicles, onSubmit, busy }) {
  const [vehicleId, setVehicleId] = useState("");
  const [agency, setAgency] = useState("");
  const [price, setPrice] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    const value = Number(String(price).replace(",", "."));
    if (!vehicleId) return setError("Choisissez le véhicule comparable.");
    if (!agency.trim()) return setError("Indiquez le nom de l'agence concurrente.");
    if (!Number.isFinite(value) || value <= 0) return setError("Indiquez un prix par jour valide.");

    setError("");
    const vehicle = vehicles.find((item) => item.id === vehicleId);
    await onSubmit({
      vehicle_id: vehicleId,
      vehicle_label: vehicle ? vehicleTitle(vehicle) : "",
      agency: agency.trim(),
      price_per_day: value,
    });
    setAgency("");
    setPrice("");
  };

  return (
    <form onSubmit={submit} className="border border-border/70 bg-card/40 p-4 md:p-5">
      <p className="label-mono text-[10px]">Ajouter un relevé concurrent</p>
      <div className="mt-4 grid gap-4 md:grid-cols-4">
        <div className="flex flex-col gap-2">
          <span className="label-mono text-[10px]">Notre véhicule</span>
          <Select value={vehicleId} onValueChange={setVehicleId}>
            <SelectTrigger>
              <SelectValue placeholder="Choisir" />
            </SelectTrigger>
            <SelectContent>
              {vehicles.map((vehicle) => (
                <SelectItem key={vehicle.id} value={vehicle.id}>
                  {vehicleTitle(vehicle)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-2">
          <span className="label-mono text-[10px]">Agence</span>
          <Input value={agency} onChange={(event) => setAgency(event.target.value)} placeholder="Ex. Avis Tunisie" />
        </div>

        <div className="flex flex-col gap-2">
          <span className="label-mono text-[10px]">Prix / jour (DT)</span>
          <Input
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            inputMode="decimal"
            placeholder="Ex. 75"
          />
        </div>

        <div className="flex items-end">
          <Button type="submit" disabled={busy} className="h-9 w-full rounded-md">
            {busy ? "Ajout…" : "Ajouter"}
          </Button>
        </div>
      </div>
      {error ? <p className="mt-3 text-xs text-destructive">{error}</p> : null}
    </form>
  );
}