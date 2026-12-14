// Contrôle automatique de la photo de la pièce d'identité, dans le navigateur.
// Aucun crédit : on analyse l'image elle-même (taille, luminosité, netteté).

const MIN_SIDE = 350;
const MIN_BRIGHTNESS = 22;
const MAX_BRIGHTNESS = 240;
const MIN_CONTRAST = 9;
const MIN_SHARPNESS = 18;

async function loadBitmap(file) {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(file);
    } catch {
      return null;
    }
  }
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

// Analyse : luminosité moyenne, contraste et netteté (variance du Laplacien).
export async function checkIdPhoto(file) {
  const bitmap = await loadBitmap(file);
  if (!bitmap) {
    return { ok: false, reason: "Photo illisible. Envoyez une image JPG ou PNG." };
  }
  const width = bitmap.width || bitmap.naturalWidth || 0;
  const height = bitmap.height || bitmap.naturalHeight || 0;
  if (Math.min(width, height) < MIN_SIDE) {
    return {
      ok: false,
      reason: "Photo trop petite pour vérifier la pièce. Reprenez-la avec votre téléphone, sans la réduire.",
    };
  }

  const scale = Math.min(1, 420 / Math.max(width, height));
  const w = Math.max(1, Math.round(width * scale));
  const h = Math.max(1, Math.round(height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { ok: true };
  ctx.drawImage(bitmap, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const gray = new Float32Array(w * h);
  let sum = 0;
  for (let i = 0, p = 0; i < data.length; i += 4, p += 1) {
    const value = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    gray[p] = value;
    sum += value;
  }
  const mean = sum / gray.length;

  let variance = 0;
  for (let p = 0; p < gray.length; p += 1) variance += (gray[p] - mean) ** 2;
  const contrast = Math.sqrt(variance / gray.length);

  let lapSum = 0;
  let lapSqSum = 0;
  let count = 0;
  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const p = y * w + x;
      const lap = 4 * gray[p] - gray[p - 1] - gray[p + 1] - gray[p - w] - gray[p + w];
      lapSum += lap;
      lapSqSum += lap * lap;
      count += 1;
    }
  }
  const lapMean = count ? lapSum / count : 0;
  const sharpness = count ? lapSqSum / count - lapMean * lapMean : 0;

  if (mean < MIN_BRIGHTNESS) {
    return { ok: false, reason: "Photo trop sombre. Prenez-la dans un endroit bien éclairé." };
  }
  if (mean > MAX_BRIGHTNESS) {
    return { ok: false, reason: "Photo trop claire (reflet). Évitez le flash et reprenez la photo." };
  }
  if (contrast < MIN_CONTRAST) {
    return { ok: false, reason: "La photo semble vide. Cadrez la carte d'identité en entier." };
  }
  if (sharpness < MIN_SHARPNESS) {
    return { ok: false, reason: "Photo floue : tenez le téléphone stable et reprenez la photo." };
  }
  return { ok: true };
}