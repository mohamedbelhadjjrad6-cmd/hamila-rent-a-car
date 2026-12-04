import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Image } from "@/components/ui/image";
import { Input } from "@/components/ui/input";

export default function PhotoUploader({ photos, onChange }) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFiles = async (event) => {
    const files = Array.from(event.target.files ?? []);
    if (!files.length) return;
    setError("");
    setUploading(true);
    try {
      const uploaded = [];
      for (const file of files) {
        const result = await base44.integrations.Core.UploadPublicFile({ file });
        if (result?.file_url) uploaded.push(result.file_url);
      }
      onChange([...photos, ...uploaded]);
    } catch (err) {
      setError(err?.message || "Le téléversement des photos a échoué.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const remove = (url) => onChange(photos.filter((photo) => photo !== url));
  const setMain = (url) => onChange([url, ...photos.filter((photo) => photo !== url)]);

  return (
    <div>
      <Input type="file" accept="image/*" multiple onChange={handleFiles} disabled={uploading} />
      <p className="mt-2 text-[11px] text-muted-foreground">
        {uploading ? "Téléversement en cours…" : "Ajoutez plusieurs photos. La première est la photo principale."}
      </p>

      {photos.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {photos.map((url, index) => (
            <div key={url} className="border border-border/70 bg-secondary">
              <div className="aspect-[4/3] overflow-hidden">
                <Image src={url} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center justify-between gap-1 p-2">
                <button
                  type="button"
                  onClick={() => setMain(url)}
                  className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {index === 0 ? "Principale" : "Définir"}
                </button>
                <button
                  type="button"
                  onClick={() => remove(url)}
                  className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-destructive"
                >
                  Retirer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}
    </div>
  );
}