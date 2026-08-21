import { beforeEach, describe, expect, it } from "vitest";
import { Haptics } from "../src/haptics";
import { getMarketCycle, MARKET_CYCLES } from "../src/market-weather";
import { Onboarding, ONBOARDING_STEPS } from "../src/onboarding";

describe("Stage 4: UX Polish, Onboarding, Market Cycles, and Haptics", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("Haptics", () => {
    it("безопасно вызывается во всех игровых событиях без ошибок в NodeJS", () => {
      expect(() => {
        Haptics.diceRoll();
        Haptics.coin();
        Haptics.expense();
        Haptics.fanfare();
        Haptics.bankrupt();
      }).not.toThrow();
    });
  });

  describe("Market Cycles (Экономическая погода)", () => {
    it("определяет корректные циклы рынка для раундов игры", () => {
      // Раунд 1 -> stable
      const cycle1 = getMarketCycle(1);
      expect(cycle1.id).toBe("stable");
      expect(cycle1.emoji).toBe("🌤️");

      // Раунд 3 -> growth
      const cycle3 = getMarketCycle(3);
      expect(cycle3.id).toBe("growth");
      expect(cycle3.emoji).toBe("📈");

      // Раунд 5 -> crisis
      const cycle5 = getMarketCycle(5);
      expect(cycle5.id).toBe("crisis");
      expect(cycle5.emoji).toBe("🌪️");

      // Раунд 7 -> innovation
      const cycle7 = getMarketCycle(7);
      expect(cycle7.id).toBe("innovation");
      expect(cycle7.emoji).toBe("🚀");
    });

    it("все циклы имеют название, описание и множитель денег", () => {
      MARKET_CYCLES.forEach((c) => {
        expect(c.name.length).toBeGreaterThan(0);
        expect(c.description.length).toBeGreaterThan(0);
        expect(c.moneyMultiplier).toBeGreaterThan(0);
      });
    });
  });

  describe("Onboarding (Обучающий тур)", () => {
    it("проверяет и сохраняет статус завершения онбординга", () => {
      expect(Onboarding.isCompleted()).toBe(false);

      Onboarding.markCompleted();
      expect(Onboarding.isCompleted()).toBe(true);
    });

    it("содержит 4 шага обучения с ключевыми механиками", () => {
      expect(ONBOARDING_STEPS.length).toBe(4);
      expect(ONBOARDING_STEPS[0].tag).toContain("Цель");
      expect(ONBOARDING_STEPS[2].content).toContain("Пассивный доход");
      expect(ONBOARDING_STEPS[2].content).toContain("Подушка безопасности");
    });
  });
});
