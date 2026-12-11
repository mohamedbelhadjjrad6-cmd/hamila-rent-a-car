import { suggestedPrice } from "@/lib/competitor";

const AREA = "Msaken et Sousse (Tunisie)";

const AGENCY_SCHEMA = {
  type: "object",
  properties: {
    agencies: {
      type: "array",
      items: {
        type: "object",
        properties: {
          agency: { type: "string" },
          vehicle_label: { type: "string" },
          price_per_day: { type: "number" },
          note: { type: "string" },
        },
        required: ["agency", "vehicle_label", "price_per_day"],
      },
    },
  },
  required: ["agencies"],
};

function normalize(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function matchVehicle(vehicles, label) {
  const target = normalize(label);
  if (!target) return null;
  return vehicles.find((vehicle) => vehicle.model && target.includes(normalize(vehicle.model))) ?? null;
}

function buildPrompt(vehicles) {
  const fleet = vehicles.map((vehicle) => `${vehicle.brand} ${vehicle.model}`).join(" | ");
  return `Tu es analyste tarifaire pour HAMILA RENT A CAR, agence de location de voitures à Msaken (gouvernorat de Sousse, Tunisie).

Recherche sur le web les prix de location journaliers pratiqués par les agences de location de voitures situées près de ${AREA} : agences de Sousse, Msaken, Ksibet el Mediouni, Monastir et Hammamet, ainsi que les comparateurs (Rentalcars, DiscoverCars, Booking Cars) pour la Tunisie.

Notre flotte : ${fleet}.

Pour chaque modèle de notre flotte, trouve au moins deux agences concurrentes proposant un véhicule comparable et donne leur tarif journalier.

Règles obligatoires :
- price_per_day : nombre entier en dinars tunisiens (TND), jamais en euros, jamais sous forme de texte.
- vehicle_label : reprends exactement le modèle de notre flotte concerné.
- agency : nom réel de l'agence concurrente.
- note : ville et source de l'information.
- Tarif de base, basse saison, sans chauffeur.
- N'invente aucun prix : si aucune donnée fiable n'existe pour un modèle, ne le renvoie pas.`;
}

export async function runCompetitorResearch(base44) {
  const vehiclesPage = await base44.entities.Vehicle.list({ limit: 300 });
  const vehicles = vehiclesPage?.items ?? vehiclesPage ?? [];
  if (!vehicles.length) return { created: 0, updated: 0, agencies: [], priced: [] };

  const research = await base44.asServiceRole.integrations.Core.InvokeLLM({
    model: "gemini_3_flash",
    add_context_from_internet: true,
    prompt: buildPrompt(vehicles),
    response_json_schema: AGENCY_SCHEMA,
  });

  const entries = Array.isArray(research?.agencies) ? research.agencies : [];
  const observed_on = new Date().toISOString().slice(0, 10);

  const existingPage = await base44.entities.CompetitorPrice.list({ limit: 500 });
  const existing = existingPage?.items ?? existingPage ?? [];
  const byKey = new Map();
  for (const item of existing) {
    byKey.set(`${item.vehicle_id}|${normalize(item.agency)}`, item);
  }

  let created = 0;
  let updated = 0;
  const agencies = new Set();

  for (const entry of entries) {
    const price = Math.round(Number(entry?.price_per_day));
    const vehicle = matchVehicle(vehicles, entry?.vehicle_label);
    const agency = String(entry?.agency ?? "").trim().slice(0, 80);
    if (!vehicle || !agency || !Number.isFinite(price) || price <= 0) continue;

    agencies.add(agency);
    const payload = {
      agency,
      vehicle_id: vehicle.id,
      vehicle_label: `${vehicle.brand} ${vehicle.model}`,
      price_per_day: price,
      observed_on,
      note: String(entry?.note ?? "").slice(0, 200),
    };

    const current = byKey.get(`${vehicle.id}|${normalize(agency)}`);
    if (current) {
      await base44.entities.CompetitorPrice.update(current.id, payload);
      updated += 1;
    } else {
      await base44.entities.CompetitorPrice.create(payload);
      created += 1;
    }
  }

  const freshPage = await base44.entities.CompetitorPrice.list({ limit: 500 });
  const fresh = freshPage?.items ?? freshPage ?? [];
  const valuesByVehicle = new Map();
  for (const item of fresh) {
    if (!item.vehicle_id || typeof item.price_per_day !== "number") continue;
    const list = valuesByVehicle.get(item.vehicle_id) ?? [];
    list.push(item.price_per_day);
    valuesByVehicle.set(item.vehicle_id, list);
  }

  const priced = [];
  for (const vehicle of vehicles) {
    const values = valuesByVehicle.get(vehicle.id);
    const target = suggestedPrice(values);
    if (target === null) continue;
    if (vehicle.price_per_day !== target) {
      await base44.entities.Vehicle.update(vehicle.id, { price_per_day: target });
    }
    priced.push({ label: `${vehicle.brand} ${vehicle.model}`, price: target });
  }

  return { created, updated, agencies: [...agencies], priced };
}