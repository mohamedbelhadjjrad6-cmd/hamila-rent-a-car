import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { sendEmailCode, verifyEmailCode } from "@/lib/email-code";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Envoie automatiquement un code dès qu'une adresse e-mail valide est saisie.
export default function EmailCodeField({ idPrefix, email, fullName, onChange }) {
  const [sent, setSent] = useState(false);
  const [verified, setVerified] = useState(false);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const requestCode = useServerFn(sendEmailCode);
  const checkCode = useServerFn(verifyEmailCode);
  const lastSent = useRef("");

  useEffect(() => {
    onChange?.({ sent, verified });
  }, [sent, verified]);

  const send = async (value) => {
    setBusy(true);
    setError("");
    try {
      const result = await requestCode({
        data: { email: value, full_name: String(fullName || "").trim() },
      });
      if (result?.sent) {
        setSent(true);
      } else if (result?.limited) {
        setError(
          "Trop de demandes de code pour cette adresse. Patientez quelques minutes ou contactez l'agence."
        );
      } else {
        setError(
          "L'envoi automatique du code est indisponible pour le moment : votre demande sera confirmée par l'agence."
        );
      }
    } catch (err) {
      setError(err?.message || "Envoi du code impossible.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    setSent(false);
    setVerified(false);
    setCode("");
    setError("");
    const value = String(email || "").trim().toLowerCase();
    if (!EMAIL_RE.test(value) || value === lastSent.current) return;
    const timer = setTimeout(() => {
      lastSent.current = value;
      send(value);
    }, 900);
    return () => clearTimeout(timer);
  }, [email]);

  const confirm = async () => {
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Le code comporte 6 chiffres.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await checkCode({
        data: { email: String(email).trim().toLowerCase(), code: code.trim() },
      });
      if (result?.ok) {
        setVerified(true);
        setError("");
      } else if (result?.locked) {
        setError("Limite de 8 tentatives atteinte. Demandez un nouveau code.");
      } else if (typeof result?.remaining === "number") {
        setError(`Code invalide. Il vous reste ${result.remaining} tentative${result.remaining > 1 ? "s" : ""}.`);
      } else {
        setError("Code invalide ou expiré. Demandez un nouveau code.");
      }
    } catch (err) {
      setError(err?.message || "Vérification impossible, réessayez.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-1 border border-border bg-background/70 p-3">
      {verified ? (
        <p className="text-[11px] font-semibold text-foreground">Adresse e-mail vérifiée.</p>
      ) : sent ? (
        <>
          <div className="flex items-end gap-2">
            <div className="flex flex-1 flex-col gap-1">
              <Label htmlFor={`${idPrefix}-code`} className="label-mono text-[10px]">
                Code reçu par e-mail
              </Label>
              <Input
                id={`${idPrefix}-code`}
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
                placeholder="123456"
              />
            </div>
            <Button type="button" variant="outline" onClick={confirm} disabled={busy}>
              {busy ? "…" : "Vérifier"}
            </Button>
          </div>
          <button
            type="button"
            onClick={() => send(String(email).trim().toLowerCase())}
            className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            Renvoyer le code
          </button>
          <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
            E-mail introuvable ? Vérifiez vos courriers indésirables (Spam), puis marquez le message
            comme « Non spam » pour recevoir les prochains codes en boîte principale.
          </p>
        </>
      ) : (
        <p className="text-[11px] text-muted-foreground">
          {busy
            ? "Envoi du code de vérification…"
            : "Saisissez votre e-mail : le code de vérification est envoyé automatiquement."}
        </p>
      )}
      {!verified && !sent && !busy ? (
        <button
          type="button"
          onClick={() => {
            lastSent.current = "";
            send(String(email).trim().toLowerCase());
          }}
          className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Recevoir le code
        </button>
      ) : null}
      {error ? <p className="mt-2 text-[11px] leading-relaxed text-destructive">{error}</p> : null}
    </div>
  );
}