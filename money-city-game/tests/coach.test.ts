import { describe, expect, it } from "vitest";
import { ARIS, ARIS_API } from "../src/coach";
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
    expect(hits.join(" ")).toContain("тревога");
  });

  it("даёт конструктивный разбор и практическое упражнение даже при общих ответах", () => {
    const hits = ARIS.analyzeBeliefs(["Деньги это бумага"]);
    expect(hits[0]).toContain("Разбор Ведущего");
    expect(hits[0]).toContain("Практика от Ведущего");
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

  it("анализирует свободный текст рефлексии (страх, свобода, обучение)", () => {
    expect(ARIS.analyzeReflectionText("Я очень боюсь потерять все деньги")).toContain("осторожность");
    expect(ARIS.analyzeReflectionText("Деньги дают мне чувство свободы")).toContain("свободы");
    expect(ARIS.analyzeReflectionText("Хочу пройти новый курс и развивать навыки")).toContain("знания");
  });

  it("даёт тактический расчет и разбор лучшего варианта в hostAdvice", () => {
    const p = makePlayer();
    p.money = 120;
    const cardWithPassive = {
      title: "Арендная недвижимость",
      text: "Покупка квартиры",
      choices: [
        { id: "flat", text: "Купить квартиру", money: -50, risk: 1, passiveDelta: 20 },
        { id: "pass", text: "Отказаться", money: 0, risk: 0 },
      ],
    };
    const advice = ARIS.hostAdvice("investment", cardWithPassive, p);
    expect(advice).toContain("🎯 Лучший вариант: «Купить квартиру»");
    expect(advice).toContain("пассив/круг");
    expect(advice).toContain("⚠️ Другие варианты");

    p.money = 15;
    const riskyCard = {
      title: "Стартап",
      choices: [
        { id: "all_in", text: "Вложить всё", money: -15, risk: 3 },
        { id: "safe", text: "Безопасный депозит", money: 10, risk: 0 },
      ],
    };
    const riskAdvice = ARIS.hostAdvice("opportunity", riskyCard, p);
    expect(riskAdvice).toContain("🎯 Лучший вариант: «Безопасный депозит»");
    expect(riskAdvice).toContain("опасный риск");
  });

  it("не принимает и игнорирует пустые ответы и пробелы при анализе рефлексии", () => {
    expect(ARIS.analyzeReflectionText("")).toBeNull();
    expect(ARIS.analyzeReflectionText("   ")).toBeNull();
    expect(ARIS.analyzeReflectionText("...")).toBeNull();
  });

  it("формирует полноценный структурированный психологический разбор решения (для «Устоять» и инвестиций)", () => {
    const p = makePlayer();
    p.money = 80;

    // 1. Выбор «Устоять» на соблазне
    const resistEntry = {
      cell: "doodad",
      cellType: "doodad",
      cardText: "Новый гаджет",
      choiceText: "Устоять",
      moneyDelta: 0,
      riskDelta: 0,
    };
    const resistBreakdown = ARIS_API.coachComment(resistEntry, p);
    expect(resistBreakdown.patternTitle).toContain("Финансовая дисциплина");
    expect(resistBreakdown.coreAnalysis).toContain("сиюминутным соблазном");
    expect(resistBreakdown.capitalImpact).toContain("Капитал сохранен");
    expect(resistBreakdown.lifeTakeaway).toContain("финансовой свободе");
    expect(resistBreakdown.html).toContain("coach-breakdown-card");
    expect(resistBreakdown.html).toContain("🧠 Психологический анализ выбора");
    expect(resistBreakdown.html).toContain("💡 Урок финансового мышления");

    // 2. Инвестиции с пассивным доходом
    const investEntry = {
      cell: "investment",
      cellType: "investment",
      cardText: "Кофейня",
      choiceText: "Открыть кофейню",
      moneyDelta: -40,
      riskDelta: 1,
      passiveDelta: 15,
    };
    const investBreakdown = ARIS_API.coachComment(investEntry, p);
    expect(investBreakdown.patternTitle).toContain("Мышление инвестора");
    expect(investBreakdown.coreAnalysis).toContain("пассив/круг");
    expect(investBreakdown.capitalImpact).toContain("Инвестиция окупится");
  });
});





