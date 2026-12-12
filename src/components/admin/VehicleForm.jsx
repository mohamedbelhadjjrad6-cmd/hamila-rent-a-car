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
import { parseVideoLinks } from "@/lib/video";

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
    color: vehicle?.color ?? "",
    plate: vehicle?.plate ?? "",
    fuel: vehicle?.fuel ?? "",
    transmission: vehicle?.transmission ?? "",
    seats: vehicle?.seats ?? "",
    air_conditioning: vehicle?.air_conditioning ?? false,
    commercial: vehicle?.commercial ?? false,
    price_per_day: vehicle?.price_per_day ?? "",
    description: vehicle?.description ?? "",
    available: vehicle?.available ?? true,
    photos: vehicle?.photos ?? [],
    videos: (vehicle?.videos ?? []).join("\n"),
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
        color: form.color.trim() || null,
        plate: form.plate.trim().toUpperCase(),
        plate_key: plateKey,
        fuel: form.fuel || null,
        transmission: form.transmission || null,
        seats: toNumber(form.seats),
        air_conditioning: form.air_conditioning,
        commercial: form.commercial,
        price_per_day: toNumber(form.price_per_day),
        description: form.description.trim() || null,
        available: form.available,
        photos: form.photos,
        videos: parseVideoLinks(form.videos),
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
          <Field label="Couleur" hint="Ex. Bleue, Noire : utile quand deux voitures identiques coexistent.">
            <Input value={form.color} onChange={(event) => set("color", event.target.value)} placeholder="Noire" />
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
        <p className="label-mono text-[10px]">Carburant & transmission</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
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
        </div>
      </section>

      <section className="border border-border/70 bg-card/30 p-5 md:p-7">
        <p className="label-mono text-[10px]">Confort & tarif</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <Field label="Nombre de places">
            <Input type="number" inputMode="numeric" value={form.seats} onChange={(event) => set("seats", event.target.value)} placeholder="5" />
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
            <Switch checked={form.commercial} onCheckedChange={(value) => set("commercial", value)} />
            <span className="text-sm text-foreground">Voiture commerciale</span>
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
        <p className="label-mono text-[10px]">Vidéos</p>
        <div className="mt-5">
          <Field
            label="Liens des vidéos"
            hint="Un lien par ligne : YouTube, Vimeo ou fichier .mp4. La vidéo se lit directement sur la fiche du véhicule."
          >
            <Textarea
              rows={3}
              value={form.videos}
              onChange={(event) => set("videos", event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </Field>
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
        <Button type="submit" disabled={saving} className="h-11 rounded-[10px] bg-brand px-6 text-[14px] font-semibold text-brand-foreground hover:bg-brand/90">
          {saving ? "Enregistrement…" : vehicle?.id ? "Enregistrer les modifications" : "Ajouter le véhicule"}
        </Button>
        <Button type="button" variant="outline" className="h-11 rounded-none px-7" onClick={() => navigate({ to: "/admin" })}>
          Annuler
        </Button>
      </div>
    </form>
  );
}