import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { createTransferCheckout } from "@/lib/transfer-checkout";
import { formatDT } from "@/lib/vehicle-format";
import { findConflict, formatDay } from "@/lib/availability";
import IdentityFields from "@/components/site/IdentityFields";
import EmailCodeField from "@/components/site/EmailCodeField";
import { normalizeDocument, normalizePhone } from "@/lib/identity";

const DIRECTIONS = [
  { value: "arrivée", label: "Arrivée (aéroport → destination)" },
  { value: "départ", label: "Départ (destination → aéroport)" },
  { value: "aller-retour", label: "Aller-retour" },
];

const EMPTY = {
  zone_id: "",
  direction: "arrivée",
  transfer_date: "",
  transfer_time: "",
  passengers: "1",
  bags: "1",
  full_name: "",
  phone: "",
  email: "",
  document_type: "cin",
  cin: "",
  id_card_uri: "",
  id_card_name: "",
  payment_method: "especes",
};

export default function TransferForm({ zones, vehicle = null, bookings = [] }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [emailCheck, setEmailCheck] = useState({ sent: false, verified: false });
  const startCheckout = useServerFn(createTransferCheckout);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const zone = zones.find((item) => item.id === form.zone_id) || null;
  const trips = form.direction === "aller-retour" ? 2 : 1;
  const total = zone && typeof zone.price === "number" ? zone.price * trips : null;
  const isCash = form.payment_method === "especes";
  const conflict = form.transfer_date
    ? findConflict(bookings, form.transfer_date, form.transfer_date)
    : null;

  const submit = async (event) => {
    event.preventDefault();
    if (!form.transfer_date || form.transfer_date < new Date().toISOString().slice(0, 10)) {
      toast.error("La date du transfert ne peut pas être dans le passé.");
      return;
    }
    if (conflict) {
      toast.error("Cette voiture n'est pas disponible à cette date.");
      return;
    }
    if (!normalizePhone(form.phone)) {
      toast.error("Numéro de téléphone invalide : indiquez votre vrai numéro (ex. 20 444 392).");
      return;
    }
    if (!normalizeDocument(form.document_type, form.cin)) {
      toast.error(
        form.document_type === "passeport"
          ? "Numéro de passeport invalide : indiquez le numéro de votre passeport."
          : "Numéro de carte d'identité invalide : 8 chiffres."
      );
      return;
    }
    if (!form.id_card_uri) {
      toast.error("Ajoutez la photo de votre pièce d'identité.");
      return;
    }
    if (emailCheck.sent && !emailCheck.verified) {
      toast.error("Saisissez le code reçu par e-mail pour confirmer votre adresse.");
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
          vehicle_id: vehicle?.id,
          zone_id: form.zone_id,
          direction: form.direction,
          transfer_date: form.transfer_date,
          transfer_time: form.transfer_time,
          passengers: Number(form.passengers),
          bags: Number(form.bags),
          full_name: form.full_name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          document_type: form.document_type,
          cin: form.cin,
          id_card_uri: form.id_card_uri,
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

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label className="label-mono text-[10px]">Destination</Label>
        <Select value={form.zone_id} onValueChange={(value) => set("zone_id", value)}>
          <SelectTrigger className="h-11">
            <SelectValue placeholder="Choisissez votre destination" />
          </SelectTrigger>
          <SelectContent>
            {zones.map((item) => (
              <SelectItem key={item.id} value={item.id}>
                {item.name} — {formatDT(item.price)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label className="label-mono text-[10px]">Sens du transfert</Label>
        <Select value={form.direction} onValueChange={(value) => set("direction", value)}>
          <SelectTrigger className="h-11">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {DIRECTIONS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="transfer-date" className="label-mono text-[10px]">Date</Label>
        <Input
          id="transfer-date"
          type="date"
          required
          min={new Date().toISOString().slice(0, 10)}
          value={form.transfer_date}
          onChange={(event) => set("transfer_date", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="transfer-time" className="label-mono text-[10px]">Heure</Label>
        <Input
          id="transfer-time"
          type="time"
          required
          value={form.transfer_time}
          onChange={(event) => set("transfer_time", event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="transfer-passengers" className="label-mono text-[10px]">Passagers</Label>
        <Input
          id="transfer-passengers"
          type="number"
          min={1}
          max={8}
          required
          value={form.passengers}
          onChange={(event) => set("passengers", event.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="transfer-bags" className="label-mono text-[10px]">Valises</Label>
        <Input
          id="transfer-bags"
          type="number"
          min={0}
          max={20}
          required
          value={form.bags}
          onChange={(event) => set("bags", event.target.value)}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="transfer-phone" className="label-mono text-[10px]">Téléphone</Label>
        <Input
          id="transfer-phone"
          required
          value={form.phone}
          onChange={(event) => set("phone", event.target.value)}
          placeholder="+216 20 444 392"
        />
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="transfer-email" className="label-mono text-[10px]">E-mail</Label>
        <Input
          id="transfer-email"
          type="email"
          required
          value={form.email}
          onChange={(event) => set("email", event.target.value)}
          placeholder="vous@exemple.com"
        />
        <EmailCodeField
          idPrefix="transfer"
          email={form.email}
          fullName={form.full_name}
          onChange={setEmailCheck}
        />
      </div>

      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="transfer-name" className="label-mono text-[10px]">Nom et prénom</Label>
        <Input
          id="transfer-name"
          required
          value={form.full_name}
          onChange={(event) => set("full_name", event.target.value)}
          placeholder="Votre nom"
        />
      </div>

      <IdentityFields
        idPrefix="transfer"
        value={form}
        onChange={(patch) => setForm((current) => ({ ...current, ...patch }))}
      />

      <div className="flex flex-col gap-3 sm:col-span-2">
        <Label className="label-mono text-[10px]">Paiement</Label>
        <RadioGroup
          value={form.payment_method}
          onValueChange={(value) => set("payment_method", value)}
          className="grid gap-2 sm:grid-cols-2"
        >
          <label className="flex cursor-pointer items-center gap-3 border border-border bg-background/70 p-4 text-sm text-foreground">
            <RadioGroupItem value="dinars" />
            En ligne en dinars (TND)
          </label>
          <label className="flex cursor-pointer items-center gap-3 border border-border bg-background/70 p-4 text-sm text-foreground">
            <RadioGroupItem value="especes" />
            Espèces à l'agence
          </label>
        </RadioGroup>
      </div>

      {conflict ? (
        <p className="border border-destructive/40 bg-destructive/5 p-3 text-xs leading-relaxed text-destructive sm:col-span-2">
          Cette voiture n'est pas disponible le {formatDay(form.transfer_date)} : elle est déjà réservée. Choisissez une
          autre date.
        </p>
      ) : null}

      <div className="flex items-end justify-between gap-4 border-t border-border pt-4 sm:col-span-2">
        <span className="label-mono text-[10px]">
          {zone ? `${zone.name} · ${form.direction}` : "Choisissez une destination"}
        </span>
        <span className="text-right">
          <span className="block font-display text-[1.75rem] font-bold leading-none text-foreground">
            {total ? formatDT(total) : "—"}
          </span>
          <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {isCash ? "à régler en espèces à l'agence" : "à payer en dinars (TND)"}
          </span>
        </span>
      </div>

      <div className="sm:col-span-2">
        <Button
          type="submit"
          disabled={saving || !total || Boolean(conflict)}
          className="h-12 w-full rounded-full px-7 font-body text-[11px] uppercase tracking-[0.14em] sm:w-auto"
        >
          {saving ? "Redirection vers le paiement…" : isCash ? "Réserver et payer à l'agence" : "Payer et réserver"}
        </Button>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {isCash
            ? "Votre transfert est enregistré sans paiement en ligne : le montant se règle en espèces à l'agence."
            : "Le paiement en ligne se fait en dinars tunisiens (TND), par carte bancaire, e-DINAR ou wallet Konnect. Nous vous contactons pour confirmer l'heure exacte."}
        </p>
      </div>
    </form>
  );
}