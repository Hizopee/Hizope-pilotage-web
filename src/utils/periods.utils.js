// Périodes du Pilotage : "Mois" = mois en cours, "3 mois" = les 3 derniers mois (mois en cours
// inclus), "Année" = les 12 derniers mois. Comparées à la période précédente de même durée.
export const PERIODS = [
  { id: "month", label: "Mois", months: 1 },
  { id: "quarter", label: "3 mois", months: 3 },
  { id: "year", label: "Année", months: 12 },
];

const sum = (items, key) => items.reduce((total, item) => total + (item[key] ?? 0), 0);

// `months` : liste triée du plus ancien au plus récent (réponse de /api/stripe/{produit}/monthly).
export const aggregatePeriod = (months, periodId) => {
  const size = PERIODS.find((p) => p.id === periodId)?.months ?? 1;
  const current = months.slice(-size);
  const previous = months.slice(-size * 2, -size);
  const totals = (list) => ({
    chargesCount: sum(list, "chargesCount"),
    grossAmount: sum(list, "grossAmount"),
    serviceFeeAmount: sum(list, "serviceFeeAmount"),
    stripeFeeAmount: sum(list, "stripeFeeAmount"),
    netMargin: sum(list, "netMargin"),
  });
  return { ...totals(current), previous: previous.length === size ? totals(previous) : null };
};

// Variation en % ; null si pas de période précédente exploitable.
export const deltaPercent = (current, previous) => {
  if (previous === null || previous === undefined || previous === 0) return null;
  return ((current - previous) / previous) * 100;
};

const MONTH_NAMES = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const MONTH_SHORT = ["Janv", "Févr", "Mars", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];

// "2026-12" -> index 11
const monthIndex = (key) => Number(key.slice(5, 7)) - 1;
export const monthLabel = (key) => `${MONTH_NAMES[monthIndex(key)]} ${key.slice(0, 4)}`;
export const monthShort = (key) => MONTH_SHORT[monthIndex(key)];

// Libellé de comparaison : "vs novembre" / "vs les 3 mois précédents".
export const comparisonLabel = (periodId, months) => {
  if (periodId === "month") {
    const prev = months.at(-2);
    return prev ? `vs ${MONTH_NAMES[monthIndex(prev.month)]}` : "";
  }
  return periodId === "quarter" ? "vs les 3 mois précédents" : "vs les 12 mois précédents";
};

export const formatDelta = (percent) =>
  percent === null ? "" : `${percent >= 0 ? "+" : "−"}${Math.abs(percent).toFixed(1).replace(".", ",")} %`;

// Hauteur (px) d'une barre de graphique, proportionnelle au maximum de la série.
export const barHeight = (value, max, maxPx = 110) => (max > 0 ? Math.max(2, Math.round((value / max) * maxPx)) : 2);

export const compactAmount = (value) => (value >= 1000 ? `${(value / 1000).toFixed(1).replace(".", ",").replace(",0", "")}k` : String(Math.round(value)));
