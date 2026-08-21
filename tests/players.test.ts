import { beforeEach, describe, expect, it } from "vitest";
import { PlayerRegistry } from "../src/players";

beforeEach(() => {
  localStorage.clear();
});

describe("PlayerRegistry", () => {
  it("всегда содержит Арис как полноценного игрока", () => {
    const list = PlayerRegistry.list();
    expect(list.some((p) => p.id === "aris_external")).toBe(true);
  });

  it("добавляет игрока", () => {
    const p = PlayerRegistry.add("Аня");
    expect(p.name).toBe("Аня");
    expect(PlayerRegistry.list().some((x) => x.id === p.id)).toBe(true);
  });

  it("не дублирует игрока с тем же именем", () => {
    PlayerRegistry.add("Боря");
    const list = PlayerRegistry.list();
    expect(list.filter((x) => x.name === "Боря").length).toBe(1);
  });

  it("обновляет статистику партий", () => {
    const p = PlayerRegistry.add("Вера");
    PlayerRegistry.updateStats([{ id: p.id, money: 150, name: "Вера" }]);
    PlayerRegistry.updateStats([{ id: p.id, money: 90, name: "Вера" }]);
    const found = PlayerRegistry.list().find((x) => x.id === p.id)!;
    expect(found.gamesPlayed).toBe(2);
    expect(found.bestMoney).toBe(150);
  });

  it("удаляет игрока", () => {
    const p = PlayerRegistry.add("Гена");
    PlayerRegistry.remove(p.id);
    expect(PlayerRegistry.list().some((x) => x.id === p.id)).toBe(false);
  });
});
