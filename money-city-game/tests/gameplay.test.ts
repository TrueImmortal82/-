import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { initGame } from "../src/game";
import { session } from "../src/session";

function loadGameDom(): void {
  const html = readFileSync("index.html", "utf8");
  const match = html.match(/<body[^>]*>([\s\S]*)<\/body>/);
  document.body.innerHTML = match ? match[1] : "";
}

function startLobbyGame(playerName = "Смоук"): void {
  loadGameDom();
  initGame();
  const nameInput = document.getElementById("playerName") as HTMLInputElement;
  nameInput.value = playerName;
  (document.getElementById("addPlayerBtn") as HTMLButtonElement).click();
  (document.getElementById("lobbyStart") as HTMLButtonElement).click();
}

function waitFor(cond: () => boolean, ms: number): Promise<void> {
  return new Promise((resolve, reject) => {
    const t0 = Date.now();
    const timer = setInterval(() => {
      if (cond()) {
        clearInterval(timer);
        resolve();
      } else if (Date.now() - t0 > ms) {
        clearInterval(timer);
        reject(new Error("timeout"));
      }
    }, 30);
  });
}

beforeEach(() => {
  session.state = null;
  session.busy = false;
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("игровой цикл: карточки и выборы", () => {
  it("клик по варианту на карточке применяет выбор", async () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const errors: string[] = [];
    const orig = console.error;
    console.error = (...a: unknown[]) => errors.push(a.map(String).join(" "));

    startLobbyGame("Тест");
    (document.getElementById("diceBtn") as HTMLButtonElement).click();

    await waitFor(() => document.querySelector(".card-choice") != null, 6000).catch((e) => {
      throw new Error("карточка не появилась: " + (e as Error).message + " | console.error: " + errors.join(" | "));
    });
    console.error = orig;

    const choice = document.querySelector<HTMLElement>(".card-choice");
    expect(choice).toBeTruthy();

    const before = session.state!.players[0].money;
    choice!.click();
    await new Promise((r) => setTimeout(r, 1500));
    expect(session.state!.players[0].money, "деньги не изменились после клика").not.toBe(before);
    expect(session.state!.players[0].log.length, "в лог не добавлена запись").toBeGreaterThan(0);
  });
});
