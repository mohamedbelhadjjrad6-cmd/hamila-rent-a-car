// Vérification automatique de la pièce d'identité, sans IA et sans crédits.
// Contrôle que le fichier envoyé est bien une vraie photo (format, dimensions, poids)
// et que le numéro de pièce n'est pas réutilisé sous une autre identité.

function ascii(bytes, start, end) {
  let out = "";
  for (let i = start; i < end && i < bytes.length; i += 1) out += String.fromCharCode(bytes[i]);
  return out;
}

function pngSize(bytes) {
  if (bytes.length < 24) return null;
  const width = (bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19];
  const height = (bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23];
  return { width, height };
}

function jpegSize(bytes) {
  let offset = 2;
  while (offset + 9 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = bytes[offset + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
    const isSof = marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
      const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
      return { width, height };
    }
    if (length <= 0) return null;
    offset += 2 + length;
  }
  return null;
}

function webpSize(bytes) {
  if (ascii(bytes, 12, 16) !== "VP8X" || bytes.length < 30) return null;
  const width = 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16));
  const height = 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16));
  return { width, height };
}

function imageInfo(bytes) {
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return { format: "jpeg", size: jpegSize(bytes) };
  if (bytes[0] === 0x89 && ascii(bytes, 1, 4) === "PNG") return { format: "png", size: pngSize(bytes) };
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") {
    return { format: "webp", size: webpSize(bytes) };
  }
  const brand = ascii(bytes, 8, 12).toLowerCase();
  if (ascii(bytes, 4, 8) === "ftyp" && (brand === "heic" || brand === "heix" || brand === "mif1")) {
    return { format: "heic", size: null };
  }
  return null;
}

// Vérifie la photo envoyée. Retourne { ok, reason?, verified }.
export async function verifyIdPhoto(serviceRole, fileUri) {
  try {
    const { signed_url } = await serviceRole.integrations.Core.CreateFileSignedUrl({
      file_uri: fileUri,
      expires_in: 120,
    });
    if (!signed_url) return { ok: true, verified: false };

    const response = await fetch(signed_url);
    if (!response.ok) {
      return { ok: false, reason: "Photo de pièce d'identité introuvable. Envoyez-la à nouveau." };
    }

    const bytes = new Uint8Array(await response.arrayBuffer());
    const info = imageInfo(bytes);
    if (!info) {
      return { ok: false, reason: "Le fichier envoyé n'est pas une photo. Envoyez une image JPG ou PNG." };
    }
    if (bytes.length < 12000) {
      return { ok: false, reason: "Cette photo est trop légère pour être lisible. Reprenez-la avec votre téléphone." };
    }
    if (info.size && (info.size.width < 400 || info.size.height < 250)) {
      return {
        ok: false,
        reason: "Photo trop petite pour vérifier la pièce. Reprenez-la en entier, sans réduire sa taille.",
      };
    }
    return { ok: true, verified: true, width: info.size?.width ?? null, height: info.size?.height ?? null };
  } catch (error) {
    console.error("Vérification pièce d'identité", error?.message);
    // Une panne technique ne doit pas bloquer une réservation légitime.
    return { ok: true, verified: false };
  }
}

function cleanName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Un même numéro de pièce ne doit pas servir sous deux noms différents.
export async function assertDocumentNotReused(serviceRole, { documentNumber, fullName }) {
  const name = cleanName(fullName);
  const [rentalsPage, transfersPage] = await Promise.all([
    serviceRole.entities.Reservation.filter({ cin: documentNumber }, { limit: 20 }),
    serviceRole.entities.TransferReservation.filter({ cin: documentNumber }, { limit: 20 }),
  ]);
  const previous = [...(rentalsPage?.items ?? []), ...(transfersPage?.items ?? [])];
  const otherName = previous.find((item) => cleanName(item.full_name) !== name);
  if (otherName) {
    throw new Error(
      "Ce numéro de pièce d'identité est déjà utilisé sous un autre nom. Merci de contacter l'agence avant de réserver."
    );
  }
}