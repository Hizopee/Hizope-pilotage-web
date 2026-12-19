import { describe, it, expect } from "vitest";
import { aggregatePeriod, deltaPercent, formatDelta, barHeight, monthLabel, comparisonLabel, compactAmount } from "./periods.utils";

const month = (m, gross, fee = 0, net = gross - fee) => ({
  month: m, chargesCount: 1, grossAmount: gross, serviceFeeAmount: 0, stripeFeeAmount: fee, netMargin: net,
});
const series = [month("2026-07", 100), month("2026-08", 200), month("2026-09", 300), month("2026-10", 400), month("2026-11", 500), month("2026-12", 600, 20)];

describe("aggregatePeriod", () => {
  it("mois : dernier mois comparé au précédent", () => {
    const r = aggregatePeriod(series, "month");
    expect(r.grossAmount).toBe(600);
    expect(r.stripeFeeAmount).toBe(20);
    expect(r.previous.grossAmount).toBe(500);
  });

  it("3 mois : somme des 3 derniers vs 3 précédents", () => {
    const r = aggregatePeriod(series, "quarter");
    expect(r.grossAmount).toBe(1500);
    expect(r.previous.grossAmount).toBe(600);
  });

  it("année : pas de période précédente si l'historique est trop court", () => {
    const r = aggregatePeriod(series, "year");
    expect(r.grossAmount).toBe(2100);
    expect(r.previous).toBeNull();
  });
});

describe("deltaPercent / formatDelta", () => {
  it("calcule et formate la variation", () => {
    expect(deltaPercent(600, 500)).toBeCloseTo(20);
    expect(formatDelta(7.8)).toBe("+7,8 %");
    expect(formatDelta(-3)).toBe("−3,0 %");
  });
  it("renvoie null sans base de comparaison", () => {
    expect(deltaPercent(10, 0)).toBeNull();
    expect(deltaPercent(10, null)).toBeNull();
    expect(formatDelta(null)).toBe("");
  });
});

describe("libellés et graphique", () => {
  it("libellés de mois", () => {
    expect(monthLabel("2026-12")).toBe("décembre 2026");
    expect(comparisonLabel("month", series)).toBe("vs novembre");
    expect(comparisonLabel("quarter", series)).toBe("vs les 3 mois précédents");
  });
  it("hauteur de barre et montants compacts", () => {
    expect(barHeight(600, 600)).toBe(110);
    expect(barHeight(0, 0)).toBe(2);
    expect(compactAmount(12400)).toBe("12,4k");
    expect(compactAmount(950)).toBe("950");
  });
});
