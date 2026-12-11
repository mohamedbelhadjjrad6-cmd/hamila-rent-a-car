import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { getSiteSettings } from "@/lib/server-fns";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { DEFAULT_EUR_RATE, resolveEurRate } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authed/admin/reglages")({
  loader: () => getSiteSettings(),
  component: SettingsPage,
});

function SettingsPage() {
  const settings = Route.useLoaderData();
  const router = useRouter();
  const [form, setForm] = useState({
    phone: settings?.phone ?? DEFAULT_CONTACT.phone,
    phone_secondary: settings?.phone_secondary ?? DEFAULT_CONTACT.phoneSecondary,
    whatsapp: settings?.whatsapp ?? DEFAULT_CONTACT.whatsapp,
    facebook_url: settings?.facebook_url ?? DEFAULT_CONTACT.facebook,
    eur_rate: String(resolveEurRate(settings)),
    address: settings?.address ?? DEFAULT_CONTACT.address,
    map_url: settings?.map_url ?? DEFAULT_CONTACT.map,
  });
  const [saving, setSaving] = useState(false);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      phone: form.phone.trim(),
      phone_secondary: form.phone_secondary.trim(),
      whatsapp: form.whatsapp.replace(/[^\d]/g, ""),
      facebook_url: form.facebook_url.trim(),
      eur_rate: resolveEurRate({ eur_rate: Number(String(form.eur_rate).replace(",", ".")) }),
      address: form.address.trim(),
      map_url: form.map_url.trim(),
    };
    try {
      if (settings?.id) await base44.entities.SiteSettings.update(settings.id, payload);
      else await base44.entities.SiteSettings.create(payload);
      await router.invalidate();
      toast.success("Coordonnées enregistrées");
    } catch (err) {
      toast.error(err?.message || "Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <p className="label-mono text-[10px]">Réglages</p>
      <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground">Coordonnées</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Ces informations alimentent le bouton WhatsApp, le numéro de téléphone et le lien Facebook sur tout le site.
      </p>

      <form onSubmit={save} className="mt-8 space-y-5 border border-border/70 bg-card/30 p-5 md:p-7">
        <div className="flex flex-col gap-2">
          <Label className="label-mono text-[10px]">Téléphone affiché</Label>
          <Input value={form.phone} onChange={(event) => set("phone", event.target.value)} placeholder="+216 20 444 392" />
        </div>
        <div className="flex flex-col gap-2">
          <Label className="label-mono text-[10px]">Second numéro de téléphone</Label>
          <Input
            value={form.phone_secondary}
            onChange={(event) => set("phone_secondary", event.target.value)}
            placeholder="+216 24 940 005"
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label className="label-mono text-[10px]">Numéro WhatsApp</Label>
          <Input
            value={form.whatsapp}
            onChange={(event) => set("whatsapp", event.target.value)}
            placeholder="21612345678"
          />
          <span className="text-[11px] text-muted-foreground">Format international sans espaces ni « + ».</span>
        </div>
        <div className="flex flex-col gap-2">
          <Label className="label-mono text-[10px]">Page Facebook</Label>
          <Input value={form.facebook_url} onChange={(event) => set("facebook_url", event.target.value)} />
        </div>

        <div className="border-t border-border/70 pt-5">
          <div className="flex flex-col gap-2">
            <Label className="label-mono text-[10px]">Adresse de l'agence</Label>
            <Input
              value={form.address}
              onChange={(event) => set("address", event.target.value)}
              placeholder="Ex. Avenue Habib Bourguiba, Kalaa Kebira"
            />
          </div>
          <div className="mt-5 flex flex-col gap-2">
            <Label className="label-mono text-[10px]">Lien Google Maps</Label>
            <Input
              value={form.map_url}
              onChange={(event) => set("map_url", event.target.value)}
              placeholder="https://maps.google.com/?q=35.7346146,10.5765429"
            />
            <span className="text-[11px] text-muted-foreground">
              Collez le lien de localisation Google Maps : la carte s'affiche sur la page Contact.
            </span>
          </div>
        </div>

        <div className="border-t border-border/70 pt-5">
          <div className="flex flex-col gap-2">
            <Label className="label-mono text-[10px]">Taux de change (1 EUR = … DT)</Label>
            <Input
              value={form.eur_rate}
              onChange={(event) => set("eur_rate", event.target.value)}
              inputMode="decimal"
              placeholder={String(DEFAULT_EUR_RATE)}
            />
            <span className="text-[11px] text-muted-foreground">
              Les prix du site sont en DT. Le paiement en ligne est débité en euros à ce taux.
            </span>
          </div>
        </div>

        <Button type="submit" disabled={saving} className="h-11 rounded-[10px] bg-brand px-6 text-[14px] font-semibold text-brand-foreground hover:bg-brand/90">
          {saving ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </form>
    </div>
  );
}