import { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { checkIdPhoto } from "@/lib/id-image-quality";

export default function IdentityFields({ idPrefix, value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [verified, setVerified] = useState(false);
  const fileRef = useRef(null);

  const isPassport = value.document_type === "passeport";

  const pickFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Envoyez une photo de votre pièce d'identité (JPG ou PNG).");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Photo trop lourde : 5 Mo maximum.");
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setUploading(true);
    setVerified(false);
    try {
      // Vérification automatique de la photo : netteté, taille, luminosité.
      const check = await checkIdPhoto(file);
      if (!check.ok) {
        toast.error(check.reason);
        return;
      }
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      onChange({ id_card_uri: file_uri, id_card_name: file.name });
      setVerified(true);
      toast.success(isPassport ? "Passeport vérifié et chargé" : "Carte d'identité vérifiée et chargée");
    } catch {
      toast.error("Envoi impossible, réessayez.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="grid gap-4 border border-border bg-background/70 p-4 sm:col-span-2">
      <p className="label-mono text-[10px]">Pièce d'identité obligatoire</p>

      <div className="flex flex-col gap-2">
        <Label className="label-mono text-[10px]">Type de document</Label>
        <RadioGroup
          value={isPassport ? "passeport" : "cin"}
          onValueChange={(next) => onChange({ document_type: next, cin: "" })}
          className="grid gap-2 sm:grid-cols-2"
        >
          <label className="flex cursor-pointer items-center gap-3 border border-border bg-background/70 p-3 text-sm text-foreground">
            <RadioGroupItem value="cin" />
            Carte d'identité
          </label>
          <label className="flex cursor-pointer items-center gap-3 border border-border bg-background/70 p-3 text-sm text-foreground">
            <RadioGroupItem value="passeport" />
            Passeport
          </label>
        </RadioGroup>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`${idPrefix}-cin`} className="label-mono text-[10px]">
          {isPassport ? "Numéro du passeport" : "Numéro de la carte d'identité (CIN)"}
        </Label>
        <Input
          id={`${idPrefix}-cin`}
          required
          inputMode={isPassport ? "text" : "numeric"}
          maxLength={isPassport ? 12 : 8}
          value={value.cin}
          onChange={(event) =>
            onChange({
              cin: isPassport
                ? event.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12)
                : event.target.value.replace(/\D/g, "").slice(0, 8),
            })
          }
          placeholder={isPassport ? "Ex. 12345678" : "8 chiffres"}
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label className="label-mono text-[10px]">
          {isPassport ? "Photo du passeport (page photo)" : "Photo de la carte (recto)"}
        </Label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={pickFile}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="inline-flex h-11 items-center justify-center border border-input bg-transparent px-4 text-[11px] uppercase tracking-[0.14em] text-foreground transition-colors hover:bg-accent disabled:opacity-50"
        >
          {uploading
            ? "Envoi en cours…"
            : value.id_card_uri
              ? "Remplacer la photo"
              : "Choisir une photo"}
        </button>
        {value.id_card_uri ? (
          <p className="text-[11px] text-foreground">
            Document chargé : {value.id_card_name}
            {verified ? <span className="ml-2 text-brand">· photo vérifiée automatiquement</span> : null}
          </p>
        ) : null}
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          La photo est contrôlée automatiquement à l'envoi : elle doit être nette, bien éclairée et cadrée sur la
          carte. L'agence vérifie ensuite la pièce à la remise du véhicule.
        </p>
      </div>
    </div>
  );
}