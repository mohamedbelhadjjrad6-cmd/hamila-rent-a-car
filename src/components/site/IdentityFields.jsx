import { useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function IdentityFields({ idPrefix, value, onChange }) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const pickFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      onChange({ id_card_uri: file_uri, id_card_name: file.name });
      toast.success("Carte d'identité chargée");
    } catch {
      toast.error("Envoi impossible, réessayez.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="grid gap-4 sm:col-span-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${idPrefix}-cin`} className="text-[13px] font-medium text-muted-foreground">
          Numéro de la carte d'identité (CIN)
        </Label>
        <Input
          id={`${idPrefix}-cin`}
          required
          inputMode="numeric"
          maxLength={8}
          value={value.cin}
          onChange={(event) =>
            onChange({ cin: event.target.value.replace(/\D/g, "").slice(0, 8) })
          }
          placeholder="8 chiffres"
          className="h-12 rounded-[10px] border-input text-[15px] focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-[13px] font-medium text-muted-foreground">Photo de la carte (recto)</Label>
        <input
          ref={fileRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={pickFile}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          className="flex h-24 flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-input text-[14px] text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
        >
          <Upload className="h-5 w-5" strokeWidth={1.5} />
          {uploading
            ? "Envoi en cours…"
            : value.id_card_uri
              ? "Remplacer la photo"
              : "Choisir une photo"}
        </button>
        {value.id_card_uri ? (
          <p className="text-[13px] text-primary">Carte chargée : {value.id_card_name}</p>
        ) : null}
        <p className="text-[13px] leading-relaxed text-muted-foreground">
          La photo est vérifiée automatiquement : le numéro saisi doit apparaître sur la carte.
        </p>
      </div>
    </div>
  );
}