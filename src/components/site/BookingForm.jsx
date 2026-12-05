import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { vehicleTitle } from "@/lib/vehicle-format";

const EMPTY = {
  full_name: "",
  phone: "",
  start_date: "",
  end_date: "",
  message: "",
  airport_pickup: false,
  with_driver: false,
  baby_seat: false,
};

export default function BookingForm({ vehicle }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await base44.entities.Reservation.create({
        vehicle_id: vehicle.id,
        vehicle_label: vehicleTitle(vehicle),
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        start_date: form.start_date || undefined,
        end_date: form.end_date || undefined,
        message: form.message.trim(),
        airport_pickup: form.airport_pickup,
        with_driver: form.with_driver,
        baby_seat: form.baby_seat,
        status: "nouvelle",
      });
      setForm(EMPTY);
      setDone(true);
      toast.success("Demande de réservation envoyée");
    } catch (err) {
      toast.error(err?.message || "Envoi impossible, réessayez.");
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="border border-border bg-secondary/60 p-6">
        <p className="label-mono text-[10px]">Demande envoyée</p>
        <p className="mt-3 font-display text-xl font-medium tracking-[-0.02em] text-foreground">
          Merci, nous vous confirmons la disponibilité rapidement.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Nous vous contactons par téléphone ou WhatsApp pour finaliser la réservation.
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => setDone(false)}
          className="mt-5 h-10 rounded-none font-mono text-[11px] uppercase tracking-[0.2em]"
        >
          Nouvelle demande
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-2">
        <Label htmlFor="booking-name" className="label-mono text-[10px]">Nom complet</Label>
        <Input
          id="booking-name"
          required
          value={form.full_name}
          onChange={(event) => set("full_name", event.target.value)}
          placeholder="Votre nom"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="booking-phone" className="label-mono text-[10px]">Téléphone</Label>
        <Input
          id="booking-phone"
          required
          value={form.phone}
          onChange={(event) => set("phone", event.target.value)}
          placeholder="+216 ..."
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="booking-start" className="label-mono text-[10px]">Date de début</Label>
        <Input
          id="booking-start"
          type="date"
          value={form.start_date}
          onChange={(event) => set("start_date", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="booking-end" className="label-mono text-[10px]">Date de fin</Label>
        <Input
          id="booking-end"
          type="date"
          value={form.end_date}
          onChange={(event) => set("end_date", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-3 border border-border bg-background/70 p-4 sm:col-span-2">
        <p className="label-mono text-[10px]">Options</p>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
          <Checkbox
            checked={form.airport_pickup}
            onCheckedChange={(value) => set("airport_pickup", value === true)}
          />
          Transfert aéroport (prise en charge à l'aéroport)
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
          <Checkbox checked={form.with_driver} onCheckedChange={(value) => set("with_driver", value === true)} />
          Avec chauffeur
        </label>
        <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground">
          <Checkbox checked={form.baby_seat} onCheckedChange={(value) => set("baby_seat", value === true)} />
          Siège bébé (gratuit)
        </label>
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="booking-message" className="label-mono text-[10px]">Message (optionnel)</Label>
        <Textarea
          id="booking-message"
          rows={3}
          value={form.message}
          onChange={(event) => set("message", event.target.value)}
          placeholder="Lieu de prise en charge, durée, questions…"
        />
      </div>
      <div className="sm:col-span-2">
        <Button
          type="submit"
          disabled={saving}
          className="h-11 w-full rounded-none px-7 font-mono text-[11px] uppercase tracking-[0.2em] sm:w-auto"
        >
          {saving ? "Envoi…" : "Envoyer la demande"}
        </Button>
      </div>
    </form>
  );
}