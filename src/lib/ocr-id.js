// Lecture automatique du numéro inscrit sur la pièce d'identité.
// L'OCR tourne dans le navigateur du client : aucun crédit Base44 consommé.

let workerPromise = null;

async function getWorker() {
  if (!workerPromise) {
    workerPromise = (async () => {
      const { createWorker } = await import("tesseract.js");
      return createWorker("fra", 1, {
        workerPath: "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js",
        logger: () => {},
      });
    })();
    workerPromise.catch(() => {
      workerPromise = null;
    });
  }
  return workerPromise;
}

function compact(value) {
  return String(value || "")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

// true : le numéro saisi est bien lu sur la photo.
// false : la carte a été lue, mais ce numéro n'y figure pas.
// null : impossible de lire la carte (photo peu lisible ou lecture indisponible).
export async function numberPrintedOnCard(file, expected) {
  const wanted = compact(expected);
  if (wanted.length < 4) return null;

  let text = "";
  try {
    const worker = await getWorker();
    const { data } = await worker.recognize(file);
    text = data?.text || "";
  } catch (error) {
    console.error("Lecture de la pièce", error?.message);
    return null;
  }

  const clean = compact(text);
  if (clean.length < 6) return null;
  return clean.includes(wanted);
}