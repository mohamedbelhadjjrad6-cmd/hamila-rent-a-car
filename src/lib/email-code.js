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
    const { valueThrottleKey, isThrottled, recordHit } = await import("@/lib/throttle.server");

    // Anti-abus : 5 codes par heure et par adresse, 20 envois au total par 10 minutes.
    const addressKey = await valueThrottleKey("email", data.email);
    if (await isThrottled(serviceRole, addressKey, 5, 60 * 60 * 1000)) {
      return { sent: false, limited: true };
    }
    if (await isThrottled(serviceRole, "email-global", 20, 10 * 60 * 1000)) {
      return { sent: false, limited: true };
    }
    await recordHit(serviceRole, addressKey);
    await recordHit(serviceRole, "email-global");

    // Un seul envoi par minute et par adresse : évite les envois en boucle.
    const existing = await serviceRole.entities.EmailCode.filter({ email: data.email }, { limit: 5 });
    const tooSoon = (existing?.items ?? []).some(
      (item) =>
        Date.now() - new Date(item.created_date).getTime() < 60000 &&
        (Number(item.attempts) || 0) < 8
    );
    if (tooSoon) return { sent: true };

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const expires_at = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    const { sendAppEmail } = await import("@/lib/gmail-send.server");
    const result = await sendAppEmail(serviceRole, {
      to: data.email,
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
    const { valueThrottleKey, isThrottled, recordHit } = await import("@/lib/throttle.server");

    // Anti-abus : au maximum 12 essais par adresse et par quart d'heure,
    // même si le visiteur redemande un nouveau code.
    const attemptKey = await valueThrottleKey("verify", data.email);
    if (await isThrottled(serviceRole, attemptKey, 12, 15 * 60 * 1000)) {
      return { ok: false, locked: true };
    }
    await recordHit(serviceRole, attemptKey);

    const page = await serviceRole.entities.EmailCode.filter({ email: data.email }, { limit: 5 });
    const now = Date.now();
    const record = (page?.items ?? []).find(
      (item) => item.verified !== true && new Date(item.expires_at).getTime() > now
    );
    if (!record) return { ok: false };
    const attempts = Number(record.attempts) || 0;
    if (attempts >= 8) return { ok: false, locked: true };
    if (record.code !== data.code) {
      await serviceRole.entities.EmailCode.update(record.id, { attempts: attempts + 1 });
      return { ok: false, remaining: Math.max(0, 7 - attempts) };
    }
    // Adresse confirmée : on laisse deux heures au client pour terminer sa réservation.
    await serviceRole.entities.EmailCode.update(record.id, {
      verified: true,
      expires_at: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    });
    return { ok: true };
  });