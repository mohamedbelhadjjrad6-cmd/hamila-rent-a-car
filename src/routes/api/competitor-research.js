import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { runCompetitorResearch } from "@/lib/competitor-research.server";

export const Route = createFileRoute("/api/competitor-research")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ context }) => {
        if (context.user?.role !== "admin") {
          return Response.json({ error: "Forbidden" }, { status: 403 });
        }
        const result = await runCompetitorResearch(context.getBase44());
        return Response.json(result);
      },
    },
  },
});