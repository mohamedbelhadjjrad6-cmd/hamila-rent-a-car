// Vérification de la pièce d'identité (carte d'identité ou passeport) :
// la photo doit être un vrai document lisible, et le numéro saisi doit y figurer.

const VERIFICATION_SCHEMA = {
  type: "object",
  properties: {
    is_expected_document: {
      type: "boolean",
      description: "La photo montre bien le type de document annoncé par le client (carte d'identité nationale ou passeport)",
    },
    is_real_photo: {
      type: "boolean",
      description:
        "Photo réelle d'un document physique : false pour un logo, une capture d'écran, un dessin, une image générée ou une photo d'écran",
    },
    is_legible: {
      type: "boolean",
      description: "Le numéro du document est net et lisible sur la photo",
    },
    document_type: {
      type: "string",
      description: "Type de document visible (carte d'identité nationale, passeport, permis...)",
    },
    document_number: {
      type: "string",
      description: "Numéro réellement lu sur le document, sans espaces",
    },
    first_name: { type: "string", description: "Prénom du titulaire" },
    last_name: { type: "string", description: "Nom du titulaire" },
    reason: { type: "string", description: "Courte explication en français" },
  },
  required: ["is_expected_document", "is_real_photo", "is_legible", "document_number"],
};

export async function verifyIdCard(serviceRole, { id_card_uri, number, document_type = "cin" }) {
  const isPassport = document_type === "passeport";
  const expected = isPassport ? "un passeport" : "une carte d'identité nationale (CIN)";
  const documentNumber = String(number || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  let result;
  try {
    result = await serviceRole.integrations.Core.InvokeLLM({
      prompt: `Tu es un agent de contrôle de documents d'identité pour une agence de location de voitures en Tunisie.

Analyse la photo fournie et réponds uniquement au format demandé.
1. Vérifie qu'il s'agit bien de ${expected} et non d'un autre document.
2. Vérifie qu'il s'agit d'une vraie photo d'un document physique : refuse les logos, captures d'écran, dessins, images générées ou photos d'écran.
3. Vérifie que le document est net et lisible.
4. Lis le numéro du document${isPassport ? " (numéro de passeport : lettres et chiffres)" : " (8 chiffres)"}.
5. Le client déclare le numéro ${documentNumber} : indique dans document_number le numéro réellement lu sur la photo, sans le corriger pour correspondre à la déclaration.`,
      file_urls: [id_card_uri],
      response_json_schema: VERIFICATION_SCHEMA,
    });
  } catch (error) {
    console.error("Vérification pièce d'identité", error?.message);
    throw new Error("Impossible de vérifier votre pièce d'identité. Réessayez avec une photo nette.");
  }

  let verdict = result;
  if (typeof result === "string") {
    try {
      verdict = JSON.parse(result);
    } catch {
      verdict = null;
    }
  }

  if (!verdict) {
    throw new Error("Impossible de vérifier votre pièce d'identité. Réessayez avec une photo nette.");
  }

  if (!verdict.is_expected_document) {
    throw new Error(
      isPassport
        ? "Le document envoyé n'est pas un passeport. Photographiez la page photo de votre passeport."
        : "Le document envoyé n'est pas une carte d'identité. Photographiez le recto de votre CIN."
    );
  }

  if (!verdict.is_real_photo) {
    throw new Error(
      "La photo ne semble pas être un vrai document. Prenez le document en photo, sans capture d'écran."
    );
  }

  const extracted = String(verdict.document_number || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

  if (!verdict.is_legible || extracted.length < 4) {
    throw new Error("Document illisible. Reprenez une photo nette du document.");
  }

  if (extracted !== documentNumber) {
    throw new Error("Le numéro saisi ne correspond pas au document photographié.");
  }

  return verdict;
}