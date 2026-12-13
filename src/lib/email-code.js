import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const emailSchema = z.string().trim().toLowerCase().email().max(160);

const CodeInput = z.object({ email: emailSchema, code: z.string().trim().regex(/^\d{6}$/) });

export const sendEmailCode = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: emailSchema,
      full_name: z.string().trim().max(120).optional().default(""),
    })
  )
  .handler(async ({ data, context }) => {
    const serviceRole = context.getBase44().asServiceRole;

    // Un seul envoi par minute et par adresse : évite les envois en boucle.
    const existing = await serviceRole.entities.EmailCode.filter({ email: data.email }, { limit: 5 });
    const tooSoon = (existing?.items ?? []).some(
      (item) => Date.now() - new Date(item.created_date).getTime() < 60000
    );
    if (tooSoon) return { sent: true };

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expires_at = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const { sendAppEmail } = await import("@/lib/gmail-send.server");
    const result = await sendAppEmail(serviceRole, {
      to: data.email,
      template_name: "CodeVerification",
      variables: { nom: data.full_name || "", code },
      subject: "Votre code de vérification — HAMILA RENT A CAR",
      lines: [
        ["Code", code],
        ["Validité", "15 minutes"],
      ],
    });
    if (!result.ok) return { sent: false };

    await serviceRole.entities.EmailCode.deleteMany({ email: data.email });
    await serviceRole.entities.EmailCode.create({
      email: data.email,
      code,
      expires_at,
      verified: false,
    });
    return { sent: true };
  });

export const verifyEmailCode = createServerFn({ method: "POST" })
  .validator(CodeInput)
  .handler(async ({ data, context }) => {
    const serviceRole = context.getBase44().asServiceRole;
    const page = await serviceRole.entities.EmailCode.filter({ email: data.email }, { limit: 5 });
    const now = Date.now();
    const record = (page?.items ?? []).find(
      (item) =>
        item.code === data.code &&
        item.verified !== true &&
        new Date(item.expires_at).getTime() > now
    );
    if (!record) return { ok: false };
    await serviceRole.entities.EmailCode.update(record.id, { verified: true });
    return { ok: true };
  });