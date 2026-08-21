import { describe, expect, it } from "vitest";
import { ARIS } from "../src/coach";
import type { LogEntry, Player } from "../src/types";

function makePlayer(log: LogEntry[] = []): Player {
  return {
    id: "t1",
    name: "Тест",
    isExternal: false,
    money: 100,
    risk: 0,
    pos: 0,
    turn: 0,
    finished: false,
    bankrupt: false,
    dreams: [],
    log,
  };
}

describe("ARIS.metrics", () => {
  it("подсчитывает решения и денежный поток", () => {
    const log: LogEntry[] = [
      { cell: "opportunity", cardText: "x", choiceText: "a", choiceId: "a", pattern: "invest", moneyDelta: 10, riskDelta: 2 },
      { cell: "expense", cardText: "y", choiceText: "b", moneyDelta: -20, riskDelta: 0 },
    ];
    const m = ARIS.metrics(makePlayer(log));
    expect(m.n).toBe(2);
    expect(m.moneyDelta).toBe(-10);
    expect(m.riskDelta).toBe(2);
  });

  it("различает безопасные и рискованные возможности", () => {
    const log: LogEntry[] = [
      { cell: "opportunity", cardText: "x", choiceText: "a", choiceId: "a", moneyDelta: 0, riskDelta: 0 },
      { cell: "opportunity", cardText: "y", choiceText: "b", choiceId: "b", moneyDelta: 30, riskDelta: 3 },
    ];
    const m = ARIS.metrics(makePlayer(log));
    expect(m.opportunities).toBe(2);
    expect(m.safe).toBe(1);
    expect(m.riskful).toBe(1);
  });

  it("собирает ответы на убеждения", () => {
    const log: LogEntry[] = [
      { cell: "belief", cardText: "Фраза", choiceText: "честный труд", answer: "честный труд", moneyDelta: 0, riskDelta: 0 },
    ];
    const m = ARIS.metrics(makePlayer(log));
    expect(m.beliefAnswers).toEqual(["честный труд"]);
  });
});

describe("ARIS.analyzeBeliefs", () => {
  it("замечает связку богатства с нечестностью", () => {
    const hits = ARIS.analyzeBeliefs(["Богатство — это всегда обман других людей"]);
    expect(hits.join(" ")).toContain("нечестн");
  });

  it("замечает тревогу рядом с деньгами", () => {
    const hits = ARIS.analyzeBeliefs(["Я боюсь остаться без денег"]);
    expect(hits.join(" ")).toContain("тревог");
  });

  it("даёт нейтральную формулировку по умолчанию", () => {
    const hits = ARIS.analyzeBeliefs(["Деньги это бумага"]);
    expect(hits[0]).toContain("нейтральн");
  });
});

describe("ARIS.heuristicComment", () => {
  it("даёт совет по расходам", () => {
    const text = ARIS.heuristicComment(
      { cellType: "expense", cell: "expense", cardText: "Ремонт", choiceText: "Оплатить", moneyDelta: -10, riskDelta: 0 },
      makePlayer(),
    );
    expect(text.length).toBeGreaterThan(0);
  });

  it("анализирует ответ на убеждение", () => {
    const text = ARIS.heuristicComment(
      {
        cellType: "belief",
        cell: "belief",
        cardText: "Фраза",
        choiceText: "",
        answer: "Богатство — это обман людей",
        moneyDelta: 0,
        riskDelta: 0,
      },
      makePlayer(),
    );
    expect(text).toContain("нечестн");
  });

  it("предупреждает о минусовом балансе", () => {
    const p = makePlayer();
    p.money = -5;
    const text = ARIS.heuristicComment(
      { cellType: "opportunity", cell: "opportunity", cardText: "x", choiceText: "y", choiceId: "a", moneyDelta: 0, riskDelta: 0 },
      p,
    );
    expect(text.toLowerCase()).toContain("минус");
  });
});

describe("ARIS.heuristicProfile", () => {
  it("строит HTML-разбор по паттернам с баннером архетипа и радар-диаграммой", () => {
    const log: LogEntry[] = [
      { cell: "gift", cardText: "Подарок", choiceText: "Отложить", pattern: "save", moneyDelta: 50, riskDelta: 0 },
      { cell: "opportunity", cardText: "x", choiceText: "a", choiceId: "a", pattern: "invest", moneyDelta: 10, riskDelta: 2 },
      { cell: "investment", cardText: "y", choiceText: "b", choiceId: "education", pattern: "education", moneyDelta: -20, riskDelta: 0 },
    ];
    const html = ARIS.heuristicProfile(makePlayer(log));
    expect(html).toContain("profile-section");
    expect(html).toContain("archetype-banner");
    expect(html).toContain("radar-svg");
    expect(html).toContain("share-btn");
    expect(html).toContain("Советы Ведущего");
  });
});

describe("ARIS Archetypes & Share", () => {
  it("должен определять архетип 'Мастер саморазвития' при инвестициях в учебу", async () => {
    const { determineArchetype } = await import("../src/coach");
    const p = makePlayer([
      { cell: "investment", cardText: "Курс 1", choiceText: "Учусь", choiceId: "education", pattern: "education", moneyDelta: -10, riskDelta: 0 },
      { cell: "investment", cardText: "Курс 2", choiceText: "Книга", choiceId: "education", pattern: "education", moneyDelta: -15, riskDelta: 0 },
    ]);
    const archetype = determineArchetype(p);
    expect(archetype.id).toBe("learner");
    expect(archetype.name).toBe("Мастер саморазвития");
  });

  it("должен определять архетип 'Вдохновенный мечтатель' при покупке мечт", async () => {
    const { determineArchetype } = await import("../src/coach");
    const p = makePlayer();
    p.dreams = [
      { title: "Поход", price: 50, art: "🏕️" },
      { title: "Гитара", price: 75, art: "🎸" },
    ];
    const archetype = determineArchetype(p);
    expect(archetype.id).toBe("dreamer");
    expect(archetype.name).toBe("Вдохновенный мечтатель");
  });

  it("должен генерировать текст для шеринга с балансом и архетипом", async () => {
    const { determineArchetype, generateShareText } = await import("../src/coach");
    const { calculateRadarScores } = await import("../src/radar");
    const p = makePlayer();
    p.name = "Алиса";
    p.money = 150;
    const archetype = determineArchetype(p);
    const scores = calculateRadarScores(p);
    const share = generateShareText(p, archetype, scores);

    expect(share).toContain("Алиса");
    expect(share).toContain(archetype.name);
    expect(share).toContain("150 монет");
    expect(share).toContain("Профиль интеллекта");
  });
});

