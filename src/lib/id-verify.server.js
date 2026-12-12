// Vérification de la carte d'identité : la photo doit être une vraie carte
// d'identité, lisible, et le numéro saisi doit y figurer.

const VERIFICATION_SCHEMA = {
  type: "object",
  properties: {
    is_id_card: {
      type: "boolean",
      description: "La photo montre bien une carte d'identité nationale (recto ou verso)",
    },
    is_real_photo: {
      type: "boolean",
      description:
        "Photo réelle d'un document physique : false pour un logo, une capture d'écran, un dessin, une image générée ou une photo d'écran",
    },
    is_legible: {
      type: "boolean",
      description: "Le numéro de la carte est net et lisible sur la photo",
    },
    document_type: {
      type: "string",
      description: "Type de document visible (carte d'identité nationale, passeport, permis...)",
    },
    cin: {
      type: "string",
      description: "Numéro de la carte d'identité nationale, 8 chiffres sans espaces",
    },
    first_name: { type: "string", description: "Prénom du titulaire" },
    last_name: { type: "string", description: "Nom du titulaire" },
    reason: { type: "string", description: "Courte explication en français" },
  },
  required: ["is_id_card", "is_real_photo", "is_legible", "cin"],
};

export async function verifyIdCard(serviceRole, { id_card_uri, cin }) {
  let result;
  try {
    result = await serviceRole.integrations.Core.InvokeLLM({
      prompt: `Tu es un agent de contrôle de documents d'identité pour une agence de location de voitures en Tunisie.

Analyse la photo fournie et réponds uniquement au format demandé.
1. Vérifie qu'il s'agit bien d'une carte d'identité nationale (CIN) et non d'un passeport, d'un permis de conduire ou d'un autre document.
2. Vérifie qu'il s'agit d'une vraie photo d'un document physique : refuse les logos, captures d'écran, dessins, images générées ou photos d'écran.
3. Vérifie que le document est net et lisible.
4. Lis le numéro de la carte d'identité : 8 chiffres.
5. Le client déclare le numéro ${cin} : indique dans le champ cin le numéro réellement lu sur la photo, sans le corriger pour correspondre à la déclaration.`,
      file_urls: [id_card_uri],
      response_json_schema: VERIFICATION_SCHEMA,
    });
  } catch (error) {
    console.error("Vérification carte d'identité", error?.message);
    throw new Error("Impossible de vérifier la carte d'identité. Réessayez avec une photo nette.");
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
    throw new Error("Impossible de vérifier la carte d'identité. Réessayez avec une photo nette.");
  }

  if (!verdict.is_id_card) {
    throw new Error(
      "Le document envoyé n'est pas une carte d'identité. Photographiez le recto de votre CIN."
    );
  }

  if (!verdict.is_real_photo) {
    throw new Error(
      "La photo ne semble pas être une vraie carte d'identité. Prenez le document en photo, sans capture d'écran."
    );
  }

  const extracted = String(verdict.cin || "").replace(/\D/g, "");

  if (!verdict.is_legible || extracted.length !== 8) {
    throw new Error(
      "Photo de la carte d'identité illisible. Reprenez une photo nette du recto de la carte."
    );
  }

  if (extracted !== cin) {
    throw new Error("Le numéro saisi ne correspond pas à la carte d'identité photographiée.");
  }

  return verdict;
}