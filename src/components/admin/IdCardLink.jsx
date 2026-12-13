import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

export default function IdCardLink({ cin, fileUri, documentType }) {
  const [loading, setLoading] = useState(false);

  if (!cin && !fileUri) return null;

  const openCard = async () => {
    setLoading(true);
    try {
      const { signed_url } = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: fileUri });
      window.open(signed_url, "_blank", "noopener");
    } catch {
      toast.error("Document indisponible.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <p className="mt-1 text-[11px] text-muted-foreground">
      {documentType === "passeport" ? "Passeport" : "CIN"} {cin || "—"}
      {fileUri ? (
        <>
          {" · "}
          <button
            type="button"
            onClick={openCard}
            disabled={loading}
            className="underline transition-colors hover:text-foreground"
          >
            {loading ? "Ouverture…" : "Voir la pièce"}
          </button>
        </>
      ) : null}
    </p>
  );
}