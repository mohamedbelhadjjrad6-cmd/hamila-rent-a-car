import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { createReservationCheckout } from "@/lib/reservation-checkout";
import { sendEmailCode, verifyEmailCode } from "@/lib/email-code";
import { formatDT, vehicleTitle } from "@/lib/vehicle-format";
import { findConflict, formatDay } from "@/lib/availability";
import IdentityFields from "@/components/site/IdentityFields";
import { normalizeDocument, normalizePhone } from "@/lib/identity";
import { useSiteContact } from "@/lib/SiteContactContext";
import { telHref, whatsappHref } from "@/lib/contact";

const EMPTY = {
  full_name: "",
  phone: "",
  email: "",
  document_type: "cin",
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
  const [codeSent, setCodeSent] = useState(false);
  const [code, setCode] = useState("");
  const [codeVerified, setCodeVerified] = useState(false);
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeError, setCodeError] = useState("");
  const startCheckout = useServerFn(createReservationCheckout);
  const requestCode = useServerFn(sendEmailCode);
  const checkCode = useServerFn(verifyEmailCode);
  const contact = useSiteContact();

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const today = new Date().toISOString().slice(0, 10);

  // Les dates choisies dans le calendrier de disponibilité remplissent le formulaire.
  useEffect(() => {
    setForm((current) => ({
      ...current,
      start_date: initialStart || "",
      end_date: initialEnd || "",
    }));
  }, [initialStart, initialEnd]);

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
  const longTerm = days >= 30;
  const quoteMessage = `Bonjour HAMILA RENT A CAR, je souhaite louer la ${vehicleTitle(vehicle)}${
    vehicle.plate ? ` (${vehicle.plate})` : ""
  } du ${formatDay(form.start_date)} au ${formatDay(form.end_date)} (${days} jours). Quelle réduction pouvez-vous me proposer ?`;
  const quoteHref = whatsappHref(contact.whatsapp, quoteMessage);
  const conflict =
    days > 0 ? findConflict(bookings, form.start_date, form.end_date) : null;

  const requestEmailCode = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      setCodeError("Saisissez une adresse e-mail valide.");
      return;
    }
    setCodeBusy(true);
    setCodeError("");
    try {
      const result = await requestCode({
        data: { email: form.email.trim(), full_name: form.full_name.trim() },
      });
      if (result?.sent) {
        setCodeSent(true);
      } else {
        setCodeError(
          "L'envoi automatique du code est indisponible pour le moment : votre demande sera confirmée par l'agence."
        );
      }
    } catch (err) {
      setCodeError(err?.message || "Envoi du code impossible, réessayez.");
    } finally {
      setCodeBusy(false);
    }
  };

  const confirmEmailCode = async () => {
    if (!/^\d{6}$/.test(code.trim())) {
      setCodeError("Le code comporte 6 chiffres.");
      return;
    }
    setCodeBusy(true);
    setCodeError("");
    try {
      const result = await checkCode({
        data: { email: form.email.trim().toLowerCase(), code: code.trim() },
      });
      if (result?.ok) {
        setCodeVerified(true);
        setCodeError("");
      } else {
        setCodeError("Code invalide ou expiré. Demandez un nouveau code.");
      }
    } catch (err) {
      setCodeError(err?.message || "Vérification impossible, réessayez.");
    } finally {
      setCodeBusy(false);
    }
  };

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
    if (longTerm) {
      toast.error("Pour un mois et plus, contactez l'agence sur WhatsApp pour la réduction.");
      return;
    }
    if (!normalizePhone(form.phone)) {
      toast.error("Numéro de téléphone invalide : indiquez votre vrai numéro (ex. 20 444 392).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      toast.error("Adresse e-mail invalide : elle sert à vous envoyer la facture.");
      return;
    }
    if (codeSent && !codeVerified) {
      toast.error("Saisissez le code reçu par e-mail pour confirmer votre adresse.");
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
          email: form.email.trim(),
          document_type: form.document_type,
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

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <p className="border border-border bg-background/70 p-4 text-sm leading-relaxed text-muted-foreground sm:col-span-2">
        Aucun compte à créer : indiquez simplement votre nom, votre téléphone, votre e-mail et votre carte d'identité pour réserver.
      </p>
      <div className="flex flex-col gap-2">
        <Label htmlFor="booking-name" className="label-mono text-[10px]">Nom et prénom</Label>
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
          placeholder="+216 20 444 392"
        />
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="booking-email" className="label-mono text-[10px]">E-mail</Label>
        <Input
          id="booking-email"
          type="email"
          required
          value={form.email}
          onChange={(event) => {
            set("email", event.target.value);
            setCodeSent(false);
            setCodeVerified(false);
            setCode("");
            setCodeError("");
          }}
          placeholder="vous@exemple.com"
        />
        <p className="text-[11px] text-muted-foreground">
          La facture de votre réservation y sera envoyée. Vérifiez votre adresse avec le code reçu.
        </p>

        <div className="mt-1 border border-border bg-background/70 p-3">
          {codeVerified ? (
            <p className="text-[11px] font-semibold text-foreground">Adresse e-mail vérifiée.</p>
          ) : codeSent ? (
            <div className="flex items-end gap-2">
              <div className="flex flex-1 flex-col gap-1">
                <Label htmlFor="booking-code" className="label-mono text-[10px]">Code reçu</Label>
                <Input
                  id="booking-code"
                  inputMode="numeric"
                  maxLength={6}
                  value={code}
                  onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                  placeholder="123456"
                />
              </div>
              <Button type="button" variant="outline" onClick={confirmEmailCode} disabled={codeBusy}>
                {codeBusy ? "…" : "Vérifier"}
              </Button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-muted-foreground">
                Recevez un code à 6 chiffres pour vérifier votre adresse.
              </p>
              <Button type="button" variant="outline" onClick={requestEmailCode} disabled={codeBusy}>
                {codeBusy ? "Envoi…" : "Recevoir le code"}
              </Button>
            </div>
          )}
          {codeError ? (
            <p className="mt-2 text-[11px] leading-relaxed text-destructive">{codeError}</p>
          ) : null}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border border-border bg-background/70 p-4 sm:col-span-2">
        <div>
          <p className="label-mono text-[10px]">Période choisie</p>
          <p className="mt-1 text-sm text-foreground">
            {days > 0
              ? `Du ${formatDay(form.start_date)} au ${formatDay(form.end_date)} · ${days} jour${days > 1 ? "s" : ""}`
              : "Choisissez vos dates dans le calendrier de disponibilité ci-dessus."}
          </p>
        </div>
        <a
          href="#disponibilite"
          className="font-mono text-[10px] uppercase tracking-[0.14em] text-foreground underline underline-offset-4"
        >
          {days > 0 ? "Modifier les dates" : "Choisir mes dates"}
        </a>
      </div>

      <IdentityFields
        idPrefix="booking"
        value={form}
        onChange={(patch) => setForm((current) => ({ ...current, ...patch }))}
      />

      <label className="flex cursor-pointer items-center gap-3 border border-border bg-background/70 p-4 text-sm text-foreground sm:col-span-2">
        <Checkbox checked={form.baby_seat} onCheckedChange={(value) => set("baby_seat", value === true)} />
        Siège bébé (gratuit, avec la voiture)
      </label>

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
          Ces dates ne sont pas disponibles : la voiture est déjà réservée du {formatDay(conflict.start)} au{" "}
          {formatDay(conflict.end)}. Choisissez une autre période.
        </p>
      ) : null}

      {longTerm ? (
        <div className="border border-brand/40 bg-brand/5 p-4 text-xs leading-relaxed text-foreground sm:col-span-2">
          <p className="font-semibold">Location d'un mois et plus</p>
          <p className="mt-1">
            Pour une durée d'un mois ou plus, contactez l'agence sur WhatsApp : elle vous applique votre réduction.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <a
              href={quoteHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center rounded-full bg-brand px-5 font-body text-[10px] uppercase tracking-[0.14em] text-brand-foreground"
            >
              WhatsApp {contact.phone}
            </a>
            <a
              href={telHref(contact.phone)}
              className="font-mono text-[10px] uppercase tracking-[0.14em] text-foreground underline underline-offset-4"
            >
              Appeler l'agence
            </a>
          </div>
        </div>
      ) : null}

      <div className="flex items-end justify-between gap-4 border-t border-border pt-4 sm:col-span-2">
        <span className="label-mono text-[10px]">
          {days > 0 ? `${days} jour${days > 1 ? "s" : ""} de location` : "Choisissez vos dates dans le calendrier"}
        </span>
        <span className="text-right">
          <span className="block font-display text-[1.75rem] font-bold leading-none text-foreground">
            {total ? formatDT(total) : "Tarif sur demande"}
          </span>
          <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
            {isCash ? "à régler en espèces à l'agence" : "à payer en dinars (TND)"}
          </span>
        </span>
      </div>

      <div className="sm:col-span-2">
        {longTerm ? (
          <a
            href={quoteHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-brand px-7 font-body text-[11px] uppercase tracking-[0.14em] text-brand-foreground sm:w-auto"
          >
            Contacter l'agence sur WhatsApp
          </a>
        ) : (
          <Button
            type="submit"
            disabled={saving || !total || Boolean(conflict)}
            className="h-12 w-full rounded-full px-7 font-body text-[11px] uppercase tracking-[0.14em] sm:w-auto"
          >
            {saving ? "Redirection vers le paiement…" : isCash ? "Réserver et payer à l'agence" : "Payer et réserver"}
          </Button>
        )}
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          {longTerm
            ? "Les réservations d'un mois et plus se font directement avec l'agence sur WhatsApp, avec la réduction appliquée."
            : isCash
              ? "Votre demande est enregistrée sans paiement en ligne : le montant se règle en espèces à l'agence lors de la remise du véhicule."
              : "Le paiement en ligne se fait en dinars tunisiens (TND), par carte bancaire, e-DINAR ou wallet Konnect. La voiture est bloquée dès le paiement confirmé."}
        </p>
      </div>
    </form>
  );
}