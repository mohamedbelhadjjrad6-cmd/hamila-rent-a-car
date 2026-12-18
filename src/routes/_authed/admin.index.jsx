import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { base44 } from "@/api/base44Client";
import { listVehicles } from "@/lib/server-fns";
import { formatDT, vehicleTitle } from "@/lib/vehicle-format";
import { Image } from "@/components/ui/image";
import { Switch } from "@/components/ui/switch";
import { Plus } from "lucide-react";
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

export const Route = createFileRoute("/_authed/admin/")({
  staleTime: 0,
  loader: () => listVehicles({ data: { limit: 300 } }),
  component: AdminCatalogue,
});

function AdminCatalogue() {
  const vehicles = Route.useLoaderData();
  const router = useRouter();
  const [pending, setPending] = useState({});

  const clearPending = (id) =>
    setPending((current) => {
      const copy = { ...current };
      delete copy[id];
      return copy;
    });

  // Disponibilité optimiste : l'interrupteur bascule tout de suite, puis revient
  // en arrière avec un message si l'enregistrement échoue.
  const toggleAvailability = async (vehicle) => {
    const next = !(pending[vehicle.id] ?? vehicle.available);
    setPending((current) => ({ ...current, [vehicle.id]: next }));
    try {
      await base44.entities.Vehicle.update(vehicle.id, { available: next });
      await router.invalidate();
      clearPending(vehicle.id);
      toast.success(next ? "Véhicule disponible" : "Véhicule marqué comme loué");
    } catch (err) {
      clearPending(vehicle.id);
      toast.error(err?.message || "Mise à jour impossible");
    }
  };

  const remove = async (vehicle) => {
    await base44.entities.Vehicle.delete(vehicle.id);
    await router.invalidate();
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-primary">Catalogue</h1>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {vehicles.length} véhicule{vehicles.length > 1 ? "s" : ""} enregistré{vehicles.length > 1 ? "s" : ""}
          </p>
        </div>
        <Link
          to="/admin/vehicules/nouveau"
          className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-brand px-5 text-[14px] font-semibold text-brand-foreground transition-colors hover:bg-brand/90"
        >
          <Plus className="h-4 w-4" strokeWidth={1.5} />
          Ajouter un véhicule
        </Link>
      </div>

      {vehicles.length === 0 ? (
        <div className="mt-6 rounded-xl border border-border bg-card px-6 py-14 text-center">
          <p className="text-[18px] font-semibold text-primary">Aucun véhicule pour le moment</p>
          <p className="mx-auto mt-2 max-w-md text-[14px] text-muted-foreground">
            Ajoutez votre première voiture avec ses photos et ses informations. Elle apparaîtra immédiatement sur le site.
          </p>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
          <div className="hidden grid-cols-[1fr_140px_170px_150px] gap-4 border-b border-border bg-muted px-4 py-3 text-[12px] font-semibold text-muted-foreground md:grid">
            <span>Véhicule</span>
            <span>Tarif / jour</span>
            <span>Disponibilité</span>
            <span className="text-right">Actions</span>
          </div>
          <div className="divide-y divide-border">
            {vehicles.map((vehicle) => (
              <div
                key={vehicle.id}
                className="flex flex-wrap items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/50 md:grid md:grid-cols-[1fr_140px_170px_150px] md:flex-nowrap"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {vehicle.photos?.[0] ? (
                      <Image src={vehicle.photos[0]} alt={vehicleTitle(vehicle)} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-[11px] text-muted-foreground">Sans photo</span>
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-semibold text-primary">{vehicleTitle(vehicle)}</p>
                    <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                      {vehicle.plate || "Immatriculation non renseignée"}
                      {vehicle.year ? ` · ${vehicle.year}` : ""}
                    </p>
                  </div>
                </div>

                <p className="tnum text-[14px] font-semibold text-primary">{formatDT(vehicle.price_per_day) ?? "—"}</p>

                <div className="flex items-center gap-2">
                  <Switch
                    checked={pending[vehicle.id] ?? Boolean(vehicle.available)}
                    onCheckedChange={() => toggleAvailability(vehicle)}
                  />
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-[14px] font-semibold md:text-[12px] ${
                      (pending[vehicle.id] ?? Boolean(vehicle.available))
                        ? "bg-secondary text-foreground"
                        : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {(pending[vehicle.id] ?? Boolean(vehicle.available)) ? "Disponible" : "Loué"}
                  </span>
                </div>

                <div className="flex items-center gap-2 md:justify-end">
                  <Link
                    to="/admin/vehicules/$vehicleId"
                    params={{ vehicleId: vehicle.id }}
                    className="inline-flex min-h-11 items-center rounded-md px-3 text-[14px] font-semibold text-primary transition-colors hover:bg-muted md:text-[13px]"
                  >
                    Modifier
                  </Link>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex min-h-11 items-center rounded-md px-3 text-[14px] font-semibold text-muted-foreground transition-colors hover:text-destructive md:text-[13px]"
                      >
                        Supprimer
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Supprimer ce véhicule ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          {vehicleTitle(vehicle)} sera définitivement retiré du catalogue, avec ses photos.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={() => remove(vehicle)}>Supprimer</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}