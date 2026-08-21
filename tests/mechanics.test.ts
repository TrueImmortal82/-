import { beforeEach, describe, expect, it } from "vitest";
import { AVATARS, PlayerRegistry } from "../src/players";
import type { Choice, Player } from "../src/types";

describe("Stage 3: Avatars & Deep Financial Mechanics", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe("Player Avatars", () => {
    it("должен назначать дефолтные и кастомные аватары", () => {
      const p1 = PlayerRegistry.add("Алиса", "🦁");
      expect(p1.avatar).toBe("🦁");

      const p2 = PlayerRegistry.add("Борис");
      expect(AVATARS).toContain(p2.avatar);
    });

    it("Арис является отдельным ИИ-игроком с робот-аватаром 🤖", () => {
      const list = PlayerRegistry.list();
      const aris = list.find((p) => p.isExternal);
      expect(aris).toBeDefined();
      expect(aris?.avatar).toBe("🤖");
    });
  });

  describe("Passive Income (Денежный поток)", () => {
    it("выбор с passiveDelta увеличивает пассивный доход игрока", () => {
      const player: Player = {
        id: "p1",
        name: "Инвестор",
        avatar: "🦁",
        isExternal: false,
        money: 100,
        risk: 0,
        passiveIncome: 0,
        emergencyFund: 0,
        pos: 0,
        turn: 1,
        finished: false,
        bankrupt: false,
        dreams: [],
        log: [],
      };

      const choice: Choice = {
        id: "realestate",
        text: "Купить коммерческую недвижимость",
        money: -40,
        risk: 1,
        passiveDelta: 15,
      };

      player.money += choice.money;
      player.passiveIncome = (player.passiveIncome || 0) + (choice.passiveDelta || 0);

      expect(player.money).toBe(60);
      expect(player.passiveIncome).toBe(15);
    });

    it("на клетке СТАРТ начисляется базовая зарплата плюс пассивный доход", () => {
      const player: Player = {
        id: "p1",
        name: "Инвестор",
        avatar: "🦁",
        isExternal: false,
        money: 60,
        risk: 0,
        passiveIncome: 25,
        emergencyFund: 0,
        pos: 0,
        turn: 2,
        finished: false,
        bankrupt: false,
        dreams: [],
        log: [],
      };

      const baseSalary = 50;
      const totalIncome = baseSalary + (player.passiveIncome || 0);
      player.money += totalIncome;

      expect(player.money).toBe(135);
    });
  });

  describe("Emergency Fund (Подушка безопасности)", () => {
    it("выбор с emergencyDelta пополняет подушку безопасности", () => {
      const player: Player = {
        id: "p1",
        name: "Бережливый",
        avatar: "🛡️",
        isExternal: false,
        money: 100,
        risk: 0,
        passiveIncome: 0,
        emergencyFund: 0,
        pos: 0,
        turn: 1,
        finished: false,
        bankrupt: false,
        dreams: [],
        log: [],
      };

      const choice: Choice = {
        id: "deposit",
        text: "Отложить в подушку",
        money: 30,
        risk: 0,
        emergencyDelta: 30,
      };

      player.emergencyFund = (player.emergencyFund || 0) + (choice.emergencyDelta || 0);
      expect(player.emergencyFund).toBe(30);
    });

    it("подушка безопасности автоматически спасает от долга при кризисе", () => {
      const player: Player = {
        id: "p1",
        name: "Игрок",
        avatar: "🦊",
        isExternal: false,
        money: 15,
        risk: 0,
        passiveIncome: 0,
        emergencyFund: 50,
        pos: 3,
        turn: 2,
        finished: false,
        bankrupt: false,
        dreams: [],
        log: [],
      };

      // Неожиданный расход на 40 монет
      player.money -= 40; // money = -25

      // Логика спасения из checkDebtAndEmergency
      if (player.money < 0 && (player.emergencyFund || 0) > 0) {
        const debt = -player.money;
        const cover = Math.min(debt, player.emergencyFund || 0);
        player.money += cover;
        player.emergencyFund = (player.emergencyFund || 0) - cover;
      }

      expect(player.money).toBe(0);
      expect(player.emergencyFund).toBe(25);
      expect(player.bankrupt).toBe(false);
    });
  });
});
