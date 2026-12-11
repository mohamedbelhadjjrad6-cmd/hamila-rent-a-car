import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { createReservationCheckout } from "@/lib/reservation-checkout";
import { formatDT } from "@/lib/vehicle-format";
import { findConflict, formatDay } from "@/lib/availability";
import IdentityFields from "@/components/site/IdentityFields";
import { normalizeCin, normalizePhone } from "@/lib/identity";

const EMPTY = {
  full_name: "",
  phone: "",
  cin: "",
  id_card_uri: "",
  id_card_name: "",
  start_date: "",
  end_date: "",
  baby_seat: false,
  payment_method: "especes",
};

export default function BookingForm({ vehicle, bookings = [], initialStart = "", initialEnd = "" }) {
  const [form, setForm] = useState({
    ...EMPTY,
    start_date: initialStart || "",
    end_date: initialEnd || "",
  });
  const [saving, setSaving] = useState(false);
  const startCheckout = useServerFn(createReservationCheckout);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const today = new Date().toISOString().slice(0, 10);

  const days = (() => {
    if (!form.start_date || !form.end_date) return 0;
    const start = new Date(`${form.start_date}T00:00:00Z`).getTime();
    const end = new Date(`${form.end_date}T00:00:00Z`).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
    return Math.max(1, Math.round((end - start) / 86400000));
  })();

  const total =
    days > 0 && typeof vehicle.price_per_day === "number" ? days * vehicle.price_per_day : null;
  const isCash = form.payment_method === "especes";
  const conflict =
    days > 0 ? findConflict(bookings, form.start_date, form.end_date) : null;

  const submit = async (event) => {
    event.preventDefault();
    if (!form.start_date || form.start_date < today) {
      toast.error("La date de début ne peut pas être dans le passé.");
      return;
    }
    if (conflict) {
      toast.error("Ces dates ne sont pas disponibles pour cette voiture.");
      return;
    }
    if (!normalizePhone(form.phone)) {
      toast.error("Numéro de téléphone invalide : indiquez votre vrai numéro (ex. 20 444 392).");
      return;
    }
    if (!normalizeCin(form.cin)) {
      toast.error("Numéro de carte d'identité invalide : 8 chiffres.");
      return;
    }
    if (!form.id_card_uri) {
      toast.error("Ajoutez la photo de votre carte d'identité.");
      return;
    }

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
          cin: form.cin,
          id_card_uri: form.id_card_uri,
          start_date: form.start_date,
          end_date: form.end_date,
          baby_seat: form.baby_seat,
          payment_method: form.payment_method,
        },
      });

      const target = new URL(result.url, window.location.origin).toString();
      if (checkoutTab) {
        checkoutTab.location.replace(target);
      } else {
        window.location.assign(target);
      }
    } catch (err) {
      checkoutTab?.close();
      setSaving(false);
      toast.error(err?.message || "Paiement indisponible, réessayez.");
    }
  };

  const fieldLabel = "text-[13px] font-medium text-muted-foreground";
  const fieldInput = "h-12 rounded-[10px] border-input text-[15px] focus-visible:ring-2 focus-visible:ring-primary";
  const paymentCard = (value) =>
    `flex h-14 cursor-pointer items-center gap-3 rounded-[10px] border px-4 text-[15px] transition-colors ${
      form.payment_method === value ? "border-primary bg-background" : "border-border bg-card"
    }`;

  return (
    <form onSubmit={submit} className="mt-6 grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="booking-start" className={fieldLabel}>Date de début</Label>
          <Input
            id="booking-start"
            type="date"
            required
            min={today}
            value={form.start_date}
            onChange={(event) => set("start_date", event.target.value)}
            className={fieldInput}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="booking-end" className={fieldLabel}>Date de fin</Label>
          <Input
            id="booking-end"
            type="date"
            required
            min={form.start_date || today}
            value={form.end_date}
            onChange={(event) => set("end_date", event.target.value)}
            className={fieldInput}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="booking-name" className={fieldLabel}>Nom et prénom</Label>
          <Input
            id="booking-name"
            required
            value={form.full_name}
            onChange={(event) => set("full_name", event.target.value)}
            placeholder="Votre nom"
            className={fieldInput}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="booking-phone" className={fieldLabel}>Téléphone</Label>
          <Input
            id="booking-phone"
            required
            value={form.phone}
            onChange={(event) => set("phone", event.target.value)}
            placeholder="+216 20 444 392"
            className={fieldInput}
          />
        </div>
      </div>

      <IdentityFields
        idPrefix="booking"
        value={form}
        onChange={(patch) => setForm((current) => ({ ...current, ...patch }))}
      />

      <label className="flex cursor-pointer items-center gap-3 text-[15px] text-primary">
        <Checkbox checked={form.baby_seat} onCheckedChange={(value) => set("baby_seat", value === true)} />
        Siège bébé (gratuit, avec la voiture)
      </label>

      <div className="flex flex-col gap-2">
        <Label className={fieldLabel}>Paiement</Label>
        <RadioGroup
          value={form.payment_method}
          onValueChange={(value) => set("payment_method", value)}
          className="grid gap-2"
        >
          <label className={paymentCard("dinars")}>
            <RadioGroupItem value="dinars" />
            En ligne en dinars (TND)
          </label>
          <label className={paymentCard("especes")}>
            <RadioGroupItem value="especes" />
            Espèces à l'agence
          </label>
        </RadioGroup>
      </div>

      {conflict ? (
        <p className="rounded-[10px] border border-destructive/30 bg-destructive/5 p-3 text-[13px] leading-relaxed text-destructive">
          Ces dates ne sont pas disponibles : la voiture est déjà réservée du {formatDay(conflict.start)} au{" "}
          {formatDay(conflict.end)}. Choisissez une autre période.
        </p>
      ) : null}

      <div className="flex items-end justify-between gap-4 border-t border-border pt-4">
        <span className="text-[13px] text-muted-foreground">
          {days > 0 ? `${days} jour${days > 1 ? "s" : ""} de location` : "Choisissez vos dates"}
        </span>
        <span className="text-right">
          <span className="tnum block text-[28px] font-semibold leading-none text-primary">
            {total ? formatDT(total) : "Sur demande"}
          </span>
          <span className="mt-1 block text-[13px] text-muted-foreground">
            {isCash ? "à régler en espèces à l'agence" : "à payer en dinars (TND)"}
          </span>
        </span>
      </div>

      <button
        type="submit"
        disabled={saving || !total || Boolean(conflict)}
        className="h-12 w-full rounded-[10px] bg-brand text-[15px] font-semibold text-brand-foreground transition-colors hover:bg-brand/90 disabled:pointer-events-none disabled:opacity-50"
      >
        {saving ? "Redirection vers le paiement…" : isCash ? "Réserver et payer à l'agence" : "Payer et réserver"}
      </button>

      <p className="text-[13px] leading-relaxed text-muted-foreground">
        {isCash
          ? "Votre demande est enregistrée sans paiement en ligne : le montant se règle en espèces à l'agence lors de la remise du véhicule."
          : "Le paiement en ligne se fait en dinars tunisiens (TND), par carte bancaire, e-DINAR ou wallet Konnect. La voiture est bloquée dès le paiement confirmé."}
      </p>
    </form>
  );
}