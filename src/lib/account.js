import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";

// Supprime le compte de l'utilisateur connecté. Réservé à son propriétaire :
// le middleware refuse tout appelant anonyme.
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const serviceRole = context.getBase44().asServiceRole;
    const user = context.user;

    if (user.role === "admin") {
      const users = await serviceRole.entities.User.list();
      const admins = (users || []).filter((item) => item.role === "admin");
      if (admins.length <= 1) {
        throw new Error("Impossible de supprimer le dernier compte administrateur.");
      }
    }

    await serviceRole.entities.User.delete(user.id);
    return { ok: true };
  });