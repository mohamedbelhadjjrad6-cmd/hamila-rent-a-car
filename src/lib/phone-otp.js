import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { normalizePhone } from "@/lib/identity";

export const getPhoneVerificationStatus = createServerFn({ method: "GET" }).handler(async () => {
  const { smsConfigured } = await import("@/lib/phone-otp.server");
  return { enabled: smsConfigured() };
});

export const sendPhoneOtp = createServerFn({ method: "POST" })
  .validator(z.object({ phone: z.string().min(5).max(40) }))
  .handler(async ({ data, context }) => {
    const { smsConfigured, hashCode, sendSms } = await import("@/lib/phone-otp.server");

    if (!smsConfigured()) {
      throw new Error("La vérification par SMS n'est pas encore activée.");
    }

    const phone = normalizePhone(data.phone);
    if (!phone) {
      throw new Error("Numéro de téléphone invalide : 8 chiffres, ex. 20 444 392.");
    }

    const serviceRole = context.getBase44().asServiceRole;
    const page = await serviceRole.entities.PhoneVerification.filter({ phone }, { sort: "-created_date", limit: 5 });
    const items = page?.items ?? page ?? [];
    const tenMinutesAgo = Date.now() - 10 * 60 * 1000;
    const recent = items.filter((item) => new Date(item.created_date).getTime() > tenMinutesAgo);
    if (recent.length >= 3) {
      throw new Error("Trop de demandes de code. Réessayez dans quelques minutes.");
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));
    const record = await serviceRole.entities.PhoneVerification.create({
      phone,
      code_hash: await hashCode(phone, code),
      expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
      verified: false,
      attempts: 0,
    });

    try {
      await sendSms(phone, `HAMILA RENT A CAR : votre code de vérification est ${code}. Valable 10 minutes.`);
    } catch (error) {
      await serviceRole.entities.PhoneVerification.delete(record.id);
      throw error;
    }

    return { id: record.id };
  });

export const verifyPhoneOtp = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().min(1).max(80), code: z.string().regex(/^\d{6}$/) }))
  .handler(async ({ data, context }) => {
    const { hashCode } = await import("@/lib/phone-otp.server");
    const serviceRole = context.getBase44().asServiceRole;

    const record = await serviceRole.entities.PhoneVerification.get(data.id).catch(() => null);
    if (!record) {
      throw new Error("Demande de vérification introuvable. Renvoyez un code.");
    }
    if (record.verified === true) {
      return { id: record.id };
    }
    if (new Date(record.expires_at).getTime() < Date.now()) {
      throw new Error("Code expiré. Renvoyez un nouveau code.");
    }
    if ((record.attempts ?? 0) >= 5) {
      throw new Error("Trop de tentatives. Renvoyez un nouveau code.");
    }

    const expected = await hashCode(record.phone, data.code);
    if (expected !== record.code_hash) {
      await serviceRole.entities.PhoneVerification.update(record.id, {
        attempts: (record.attempts ?? 0) + 1,
      });
      throw new Error("Code incorrect.");
    }

    await serviceRole.entities.PhoneVerification.update(record.id, { verified: true });
    return { id: record.id };
  });