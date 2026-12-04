import { useState } from "react";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { base44 } from "@/api/base44Client";
import { normalizePlate } from "@/lib/plate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import PhotoUploader from "@/components/admin/PhotoUploader";

const FUELS = ["Essence", "Diesel", "Hybride", "Électrique", "GPL"];
const TRANSMISSIONS = ["Automatique", "Manuelle"];

const toNumber = (value) => {
  const raw = String(value ?? "").trim().replace(",", ".");
  if (raw === "") return null;
  const number = Number(raw);
  return Number.isNaN(number) ? null : number;
};

function Field({ label, children, hint }) {
  return (
    <div className="flex flex-col gap-2">
      <Label className="label-mono text-[10px]">{label}</Label>
      {children}
      {hint && <span className="text-[11px] text-muted-foreground">{hint}</span>}
    </div>
  );
}

export default function VehicleForm({ vehicle }) {
  const navigate = useNavigate();
  const router = useRouter();
  const [form, setForm] = useState({
    brand: vehicle?.brand ?? "",
    model: vehicle?.model ?? "",
    plate: vehicle?.plate ?? "",
    year: vehicle?.year ?? "",
    engine: vehicle?.engine ?? "",
    power: vehicle?.power ?? "",
    fuel: vehicle?.fuel ?? "",
    transmission: vehicle?.transmission ?? "",
    seats: vehicle?.seats ?? "",
    doors: vehicle?.doors ?? "",
    air_conditioning: vehicle?.air_conditioning ?? false,
    mileage: vehicle?.mileage ?? "",
    price_per_day: vehicle?.price_per_day ?? "",
    description: vehicle?.description ?? "",
    available: vehicle?.available ?? true,
    photos: vehicle?.photos ?? [],
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.brand.trim() || !form.model.trim() || !form.plate.trim()) {
      setError("La marque, le modèle et l'immatriculation sont obligatoires.");
      return;
    }

    setSaving(true);
    try {
      const plateKey = normalizePlate(form.plate);
      const matches = await base44.entities.Vehicle.filter({ plate_key: plateKey });
      const duplicate = (matches ?? []).find((item) => item.id !== vehicle?.id);
      if (duplicate) {
        setError(
          `Cette immatriculation est déjà enregistrée : ${duplicate.plate} (${duplicate.brand ?? ""} ${duplicate.model ?? ""}).`
        );
        setSaving(false);
        return;
      }

      const payload = {
        brand: form.brand.trim(),
        model: form.model.trim(),
        plate: form.plate.trim().toUpperCase(),
        plate_key: plateKey,
        year: toNumber(form.year),
        engine: form.engine.trim() || null,
        power: form.power.trim() || null,
        fuel: form.fuel || null,
        transmission: form.transmission || null,
        seats: toNumber(form.seats),
        doors: toNumber(form.doors),
        air_conditioning: form.air_conditioning,
        mileage: toNumber(form.mileage),
        price_per_day: toNumber(form.price_per_day),
        description: form.description.trim() || null,
        available: form.available,
        photos: form.photos,
      };

      if (vehicle?.id) {
        await base44.entities.Vehicle.update(vehicle.id, payload);
      } else {
        await base44.entities.Vehicle.create(payload);
      }

      await router.invalidate();
      await navigate({ to: "/admin" });
    } catch (err) {
      setError(err?.message || "L'enregistrement a échoué. Réessayez.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="border border-border/70 bg-card/30 p-5 md:p-7">
        <p className="label-mono text-[10px]">Identification</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <Field label="Marque *">
            <Input value={form.brand} onChange={(event) => set("brand", event.target.value)} placeholder="Volkswagen" />
          </Field>
          <Field label="Modèle *">
            <Input value={form.model} onChange={(event) => set("model", event.target.value)} placeholder="Golf 8" />
          </Field>
          <Field label="Immatriculation *" hint="Identifiant unique : un doublon est refusé.">
            <Input
              value={form.plate}
              onChange={(event) => set("plate", event.target.value)}
              placeholder="123 TUN 4567"
              className="uppercase"
            />
          </Field>
        </div>
      </section>

      <section className="border border-border/70 bg-card/30 p-5 md:p-7">
        <p className="label-mono text-[10px]">Mécanique</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <Field label="Année">
            <Input type="number" inputMode="numeric" value={form.year} onChange={(event) => set("year", event.target.value)} placeholder="2022" />
          </Field>
          <Field label="Motorisation">
            <Input value={form.engine} onChange={(event) => set("engine", event.target.value)} placeholder="1.6 TDI" />
          </Field>
          <Field label="Puissance du moteur">
            <Input value={form.power} onChange={(event) => set("power", event.target.value)} placeholder="115 ch" />
          </Field>
          <Field label="Carburant">
            <Select value={form.fuel} onValueChange={(value) => set("fuel", value)}>
              <SelectTrigger><SelectValue placeholder="Non renseigné" /></SelectTrigger>
              <SelectContent>
                {FUELS.map((fuel) => (
                  <SelectItem key={fuel} value={fuel}>{fuel}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Transmission">
            <Select value={form.transmission} onValueChange={(value) => set("transmission", value)}>
              <SelectTrigger><SelectValue placeholder="Non renseigné" /></SelectTrigger>
              <SelectContent>
                {TRANSMISSIONS.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Kilométrage">
            <Input type="number" inputMode="numeric" value={form.mileage} onChange={(event) => set("mileage", event.target.value)} placeholder="45000" />
          </Field>
        </div>
      </section>

      <section className="border border-border/70 bg-card/30 p-5 md:p-7">
        <p className="label-mono text-[10px]">Confort & tarif</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <Field label="Nombre de places">
            <Input type="number" inputMode="numeric" value={form.seats} onChange={(event) => set("seats", event.target.value)} placeholder="5" />
          </Field>
          <Field label="Nombre de portes">
            <Input type="number" inputMode="numeric" value={form.doors} onChange={(event) => set("doors", event.target.value)} placeholder="5" />
          </Field>
          <Field label="Prix par jour (DT)">
            <Input
              type="number"
              inputMode="decimal"
              value={form.price_per_day}
              onChange={(event) => set("price_per_day", event.target.value)}
              placeholder="120"
            />
          </Field>
          <div className="flex items-center gap-3">
            <Switch checked={form.air_conditioning} onCheckedChange={(value) => set("air_conditioning", value)} />
            <span className="text-sm text-foreground">Climatisation</span>
          </div>
          <div className="flex items-center gap-3">
            <Switch checked={form.available} onCheckedChange={(value) => set("available", value)} />
            <span className="text-sm text-foreground">{form.available ? "Disponible" : "Loué"}</span>
          </div>
        </div>
      </section>

      <section className="border border-border/70 bg-card/30 p-5 md:p-7">
        <p className="label-mono text-[10px]">Photos</p>
        <div className="mt-5">
          <PhotoUploader photos={form.photos} onChange={(photos) => set("photos", photos)} />
        </div>
      </section>

      <section className="border border-border/70 bg-card/30 p-5 md:p-7">
        <p className="label-mono text-[10px]">Description</p>
        <div className="mt-5">
          <Textarea
            rows={6}
            value={form.description}
            onChange={(event) => set("description", event.target.value)}
            placeholder="Décrivez le véhicule, son état, ses équipements…"
          />
        </div>
      </section>

      {error && <p className="border border-destructive/60 bg-destructive/10 px-4 py-3 text-sm text-foreground">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={saving} className="h-11 rounded-none px-7 font-mono text-[11px] uppercase tracking-[0.2em]">
          {saving ? "Enregistrement…" : vehicle?.id ? "Enregistrer les modifications" : "Ajouter le véhicule"}
        </Button>
        <Button type="button" variant="outline" className="h-11 rounded-none px-7" onClick={() => navigate({ to: "/admin" })}>
          Annuler
        </Button>
      </div>
    </form>
  );
}