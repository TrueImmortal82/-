import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { showFloatingDelta, showStatChanges } from "../src/vfx";

describe("VFX System", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="money">100</div>
      <div id="risk">0</div>
    `;
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("должен создавать плавающий элемент и удалять его по таймеру", () => {
    const target = document.getElementById("money")!;
    const el = showFloatingDelta(target, "+50 💰", "pos");

    expect(el).not.toBeNull();
    expect(el?.textContent).toBe("+50 💰");
    expect(el?.className).toContain("floating-delta pos");
    expect(document.body.contains(el)).toBe(true);

    // Перематываем время вперед для проверки удаления
    vi.advanceTimersByTime(1300);
    expect(document.body.contains(el)).toBe(false);
  });

  it("должен корректно вызывать showStatChanges для денег и риска", () => {
    const moneyEl = document.getElementById("money")!;
    showStatChanges(30, 2, moneyEl);

    // До срабатывания таймеров
    vi.advanceTimersByTime(200);

    const floatingElements = document.querySelectorAll(".floating-delta");
    expect(floatingElements.length).toBeGreaterThanOrEqual(1);

    const texts = Array.from(floatingElements).map((e) => e.textContent);
    expect(texts).toContain("+30 💰");
  });

  it("должен корректно форматировать отрицательные изменения", () => {
    const moneyEl = document.getElementById("money")!;
    showStatChanges(-15, -1, moneyEl);

    vi.advanceTimersByTime(200);

    const floatingElements = document.querySelectorAll(".floating-delta");
    const texts = Array.from(floatingElements).map((e) => e.textContent);
    expect(texts).toContain("-15 💰");
  });
});
