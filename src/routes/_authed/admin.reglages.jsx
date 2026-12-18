import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { getSiteSettings } from "@/lib/server-fns";
import { deleteMyAccount } from "@/lib/account";
import { useAuth } from "@/lib/AuthContext";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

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
    address: settings?.address ?? DEFAULT_CONTACT.address,
    map_url: settings?.map_url ?? DEFAULT_CONTACT.map,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { logout } = useAuth();
  const removeAccount = useServerFn(deleteMyAccount);

  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const deleteAccount = async () => {
    setDeleting(true);
    try {
      await removeAccount();
      toast.success("Votre compte a été supprimé.");
      logout();
    } catch (err) {
      toast.error(err?.message || "Suppression impossible");
    } finally {
      setDeleting(false);
    }
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      phone: form.phone.trim(),
      phone_secondary: form.phone_secondary.trim(),
      whatsapp: form.whatsapp.replace(/[^\d]/g, ""),
      facebook_url: form.facebook_url.trim(),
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

        <Button type="submit" disabled={saving} className="h-11 rounded-[10px] bg-brand px-6 text-[14px] font-semibold text-brand-foreground hover:bg-brand/90">
          {saving ? "Enregistrement…" : "Enregistrer"}
        </Button>
      </form>

      <section className="mt-12 border border-destructive/30 bg-destructive/5 p-5 md:p-7">
        <p className="label-mono text-[10px] text-destructive">Zone sensible</p>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-foreground">
          Supprimer mon compte
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          La suppression est définitive : votre compte est effacé, vous êtes déconnecté immédiatement et vous perdez
          l'accès à cet espace d'administration. Les réservations et le catalogue du site ne sont pas supprimés.
        </p>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              className="mt-5 h-11 rounded-[10px] border-destructive/40 px-6 text-[14px] font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              {deleting ? "Suppression…" : "Supprimer mon compte"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Supprimer définitivement votre compte ?</AlertDialogTitle>
              <AlertDialogDescription>
                Cette action est irréversible. Vous serez déconnecté et ne pourrez plus vous reconnecter avec ce compte.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Annuler</AlertDialogCancel>
              <AlertDialogAction
                onClick={deleteAccount}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Supprimer définitivement
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </div>
  );
}