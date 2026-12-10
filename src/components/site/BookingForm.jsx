import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { createReservationCheckout } from "@/lib/reservation-checkout";
import { formatDT } from "@/lib/vehicle-format";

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
  const startCheckout = useServerFn(createReservationCheckout);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const days = (() => {
    if (!form.start_date || !form.end_date) return 0;
    const start = new Date(`${form.start_date}T00:00:00Z`).getTime();
    const end = new Date(`${form.end_date}T00:00:00Z`).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
    return Math.max(1, Math.round((end - start) / 86400000));
  })();

  const total =
    days > 0 && typeof vehicle.price_per_day === "number" ? days * vehicle.price_per_day : null;

  const submit = async (event) => {
    event.preventDefault();

    const isFramed = window.self !== window.top;
    let checkoutTab = null;
    if (isFramed) {
      checkoutTab = window.open("", "_blank");
      if (!checkoutTab) {
        toast.error("Autorisez les fenêtres pop-up pour continuer vers le paiement.");
        return;
      }
      checkoutTab.opener = null;
    }

    setSaving(true);
    try {
      const result = await startCheckout({
        data: {
          vehicle_id: vehicle.id,
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          start_date: form.start_date,
          end_date: form.end_date,
          message: form.message.trim(),
          airport_pickup: form.airport_pickup,
          with_driver: form.with_driver,
          baby_seat: form.baby_seat,
        },
      });

      if (checkoutTab) {
        checkoutTab.location.replace(result.url);
      } else {
        window.location.assign(result.url);
      }
    } catch (err) {
      checkoutTab?.close();
      setSaving(false);
      toast.error(err?.message || "Paiement indisponible, réessayez.");
    }
  };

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
          required
          value={form.start_date}
          onChange={(event) => set("start_date", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="booking-end" className="label-mono text-[10px]">Date de fin</Label>
        <Input
          id="booking-end"
          type="date"
          required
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

      <div className="flex items-end justify-between gap-4 border-t border-border pt-4 sm:col-span-2">
        <span className="label-mono text-[10px]">
          {days > 0 ? `${days} jour${days > 1 ? "s" : ""} de location` : "Choisissez vos dates"}
        </span>
        <span className="font-display text-[1.75rem] font-bold leading-none text-foreground">
          {total ? formatDT(total) : "Tarif sur demande"}
        </span>
      </div>

      <div className="sm:col-span-2">
        <Button
          type="submit"
          disabled={saving || !total}
          className="h-12 w-full rounded-full px-7 font-body text-[11px] uppercase tracking-[0.14em] sm:w-auto"
        >
          {saving ? "Redirection vers le paiement…" : "Payer et réserver"}
        </Button>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Le paiement se fait en ligne, de façon sécurisée. La voiture est bloquée dès le paiement confirmé.
        </p>
      </div>
    </form>
  );
}