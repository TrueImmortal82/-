import { describe, expect, it } from "vitest";
import { calculateRadarScores, generateRadarSvg, RADAR_AXES } from "../src/radar";
import type { Player } from "../src/types";

function createMockPlayer(overrides: Partial<Player> = {}): Player {
  return {
    id: "p1",
    name: "Иван",
    isExternal: false,
    money: 100,
    risk: 0,
    pos: 0,
    turn: 5,
    finished: false,
    bankrupt: false,
    dreams: [],
    log: [],
    ...overrides,
  };
}

describe("Radar Chart", () => {
  it("должен рассчитывать все 5 шкал в диапазоне 10..100", () => {
    const p = createMockPlayer({
      money: 120,
      risk: 2,
      dreams: [{ title: "Гитара", price: 75, art: "🎸" }],
      log: [
        { cell: "opportunity", cardText: "Опция", choiceText: "Да", moneyDelta: 40, riskDelta: 2 },
        { cell: "investment", cardText: "Курс", choiceText: "Учусь", pattern: "education", moneyDelta: -10, riskDelta: 0 },
        { cell: "gift", cardText: "Премия", choiceText: "Коплю", pattern: "save", moneyDelta: 30, riskDelta: 0 },
        { cell: "belief", cardText: "Фраза", choiceText: "Деньги это возможность развиваться и помогать семье", answer: "Деньги это возможность развиваться и помогать семье", moneyDelta: 0, riskDelta: 0 },
      ],
    });

    const scores = calculateRadarScores(p);

    expect(scores.risk).toBeGreaterThanOrEqual(10);
    expect(scores.risk).toBeLessThanOrEqual(100);

    expect(scores.growth).toBeGreaterThanOrEqual(10);
    expect(scores.growth).toBeLessThanOrEqual(100);

    expect(scores.savings).toBeGreaterThanOrEqual(10);
    expect(scores.savings).toBeLessThanOrEqual(100);

    expect(scores.generosity).toBeGreaterThanOrEqual(10);
    expect(scores.generosity).toBeLessThanOrEqual(100);

    expect(scores.awareness).toBeGreaterThanOrEqual(10);
    expect(scores.awareness).toBeLessThanOrEqual(100);
  });

  it("должен генерировать валидный SVG с полигоном и метками осей", () => {
    const scores = {
      risk: 60,
      growth: 75,
      savings: 80,
      generosity: 50,
      awareness: 90,
    };

    const svg = generateRadarSvg(scores, 260);

    expect(svg).toContain("<svg");
    expect(svg).toContain("<polygon");
    expect(svg).toContain("radar-svg");

    RADAR_AXES.forEach((axis) => {
      expect(svg).toContain(axis.emoji);
    });
  });
});
