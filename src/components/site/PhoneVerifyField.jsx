import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getPhoneVerificationStatus,
  sendPhoneOtp,
  verifyPhoneOtp,
} from "@/lib/phone-otp";

export default function PhoneVerifyField({ idPrefix, phone, onPhoneChange, onVerified }) {
  const checkStatus = useServerFn(getPhoneVerificationStatus);
  const sendCode = useServerFn(sendPhoneOtp);
  const verifyCode = useServerFn(verifyPhoneOtp);

  const [enabled, setEnabled] = useState(true);
  const [requestId, setRequestId] = useState("");
  const [code, setCode] = useState("");
  const [verified, setVerified] = useState(false);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    let active = true;
    checkStatus()
      .then((result) => {
        if (active) setEnabled(Boolean(result?.enabled));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const changePhone = (value) => {
    setVerified(false);
    setRequestId("");
    setCode("");
    onPhoneChange(value);
  };

  const requestCode = async () => {
    setSending(true);
    try {
      const result = await sendCode({ data: { phone } });
      setRequestId(result.id);
      setCode("");
      toast.success("Code envoyé par SMS.");
    } catch (error) {
      toast.error(error?.message || "Envoi impossible, réessayez.");
    } finally {
      setSending(false);
    }
  };

  const confirmCode = async () => {
    setVerifying(true);
    try {
      const result = await verifyCode({ data: { id: requestId, code } });
      setVerified(true);
      onVerified(result.id);
      toast.success("Numéro vérifié.");
    } catch (error) {
      toast.error(error?.message || "Code incorrect.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={`${idPrefix}-phone`} className="label-mono text-[10px]">
        Téléphone
      </Label>
      <Input
        id={`${idPrefix}-phone`}
        required
        value={phone}
        onChange={(event) => changePhone(event.target.value)}
        placeholder="+216 20 444 392"
      />

      {!enabled ? (
        <p className="text-[11px] leading-relaxed text-destructive">
          La vérification par SMS n'est pas encore activée. Contactez-nous pour finaliser
          votre réservation.
        </p>
      ) : verified ? (
        <p className="text-[11px] font-medium text-foreground">Numéro vérifié ✓</p>
      ) : (
        <div className="grid gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={requestCode}
            disabled={sending}
            className="h-10 rounded-full px-4 text-[11px] uppercase tracking-[0.14em]"
          >
            {sending ? "Envoi…" : requestId ? "Renvoyer le code" : "Recevoir le code par SMS"}
          </Button>
          {requestId ? (
            <div className="flex gap-2">
              <Input
                value={code}
                onChange={(event) =>
                  setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                inputMode="numeric"
                placeholder="Code à 6 chiffres"
                className="h-10"
              />
              <Button
                type="button"
                onClick={confirmCode}
                disabled={verifying || code.length !== 6}
                className="h-10 rounded-full px-5 text-[11px] uppercase tracking-[0.14em]"
              >
                {verifying ? "…" : "Vérifier"}
              </Button>
            </div>
          ) : null}
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            Un code à 6 chiffres est envoyé par SMS sur ce numéro. La réservation n'est
            validée qu'après saisie du code.
          </p>
        </div>
      )}
    </div>
  );
}