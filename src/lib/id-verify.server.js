// Vérification de la carte d'identité : le numéro saisi doit figurer sur la photo.

const DOCUMENT_SCHEMA = {
  type: "object",
  properties: {
    document_type: {
      type: "string",
      description: "Type de document visible sur la photo (carte d'identité nationale, passeport, permis de conduire...)",
    },
    cin: {
      type: "string",
      description: "Numéro de la carte d'identité nationale, 8 chiffres sans espaces",
    },
    first_name: { type: "string", description: "Prénom du titulaire" },
    last_name: { type: "string", description: "Nom du titulaire" },
    birth_date: { type: "string", description: "Date de naissance du titulaire" },
  },
  required: ["document_type", "cin"],
};

export async function verifyIdCard(serviceRole, { id_card_uri, cin }) {
  let result;
  try {
    result = await serviceRole.integrations.Core.ExtractDataFromUploadedFile({
      file_url: id_card_uri,
      json_schema: DOCUMENT_SCHEMA,
    });
  } catch (error) {
    console.error("Vérification carte d'identité", error?.message);
    throw new Error("Impossible de vérifier la carte d'identité. Réessayez avec une photo nette.");
  }

  const output = Array.isArray(result?.output) ? result.output[0] : result?.output;
  const extracted = String(output?.cin || "").replace(/\D/g, "");
  const documentType = String(output?.document_type || "").toLowerCase();

  if (result?.status !== "success" || !extracted) {
    throw new Error(
      "Photo de la carte d'identité illisible. Reprenez une photo nette du recto de la carte."
    );
  }

  if (/permis|passeport|passport|licence/.test(documentType)) {
    throw new Error(
      "Le document envoyé n'est pas une carte d'identité. Photographiez le recto de votre CIN."
    );
  }

  if (extracted !== cin) {
    throw new Error("Le numéro saisi ne correspond pas à la carte d'identité photographiée.");
  }

  return output;
}