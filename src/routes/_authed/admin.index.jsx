import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { listVehicles } from "@/lib/server-fns";
import { formatDT, vehicleTitle } from "@/lib/vehicle-format";
import { Image } from "@/components/ui/image";
import { Switch } from "@/components/ui/switch";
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
  const [busyId, setBusyId] = useState(null);

  const toggleAvailability = async (vehicle) => {
    setBusyId(vehicle.id);
    await base44.entities.Vehicle.update(vehicle.id, { available: !vehicle.available });
    await router.invalidate();
    setBusyId(null);
  };

  const remove = async (vehicle) => {
    await base44.entities.Vehicle.delete(vehicle.id);
    await router.invalidate();
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono text-[10px]">Gestion</p>
          <h1 className="mt-3 font-display text-3xl font-semibold tracking-[-0.03em] text-foreground">Catalogue</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {vehicles.length} véhicule{vehicles.length > 1 ? "s" : ""} enregistré{vehicles.length > 1 ? "s" : ""}
          </p>
        </div>
        <Link
          to="/admin/vehicules/nouveau"
          className="inline-flex h-11 items-center bg-foreground px-6 font-mono text-[11px] uppercase tracking-[0.2em] text-background"
        >
          Ajouter un véhicule
        </Link>
      </div>

      {vehicles.length === 0 ? (
        <div className="mt-10 border border-border/70 bg-card/40 px-6 py-14 text-center">
          <p className="font-display text-xl font-medium tracking-[-0.02em] text-foreground">Aucun véhicule pour le moment</p>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            Ajoutez votre première voiture avec ses photos et ses informations. Elle apparaîtra immédiatement sur le site.
          </p>
        </div>
      ) : (
        <div className="mt-8 divide-y divide-border/70 border border-border/70">
          {vehicles.map((vehicle) => (
            <div key={vehicle.id} className="flex flex-wrap items-center gap-4 p-4 md:flex-nowrap">
              <div className="h-16 w-24 shrink-0 overflow-hidden border border-border/70 bg-secondary">
                {vehicle.photos?.[0] ? (
                  <Image src={vehicle.photos[0]} alt={vehicleTitle(vehicle)} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="label-mono text-[8px]">Sans photo</span>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-base font-medium text-foreground">{vehicleTitle(vehicle)}</p>
                <p className="label-mono mt-1 text-[10px]">
                  {vehicle.plate || "Immatriculation non renseignée"}
                  {vehicle.year ? ` · ${vehicle.year}` : ""}
                </p>
              </div>

              <p className="w-28 font-display text-sm text-foreground">{formatDT(vehicle.price_per_day) ?? "—"}</p>

              <div className="flex items-center gap-2">
                <Switch
                  checked={Boolean(vehicle.available)}
                  disabled={busyId === vehicle.id}
                  onCheckedChange={() => toggleAvailability(vehicle)}
                />
                <span className="label-mono text-[9px]">{vehicle.available ? "Disponible" : "Loué"}</span>
              </div>

              <div className="flex items-center gap-4">
                <Link
                  to="/admin/vehicules/$vehicleId"
                  params={{ vehicleId: vehicle.id }}
                  className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground"
                >
                  Modifier
                </Link>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <button
                      type="button"
                      className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-destructive"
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
      )}
    </div>
  );
}