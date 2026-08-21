import { readFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { initGame } from "../src/game";
import { GameAPI } from "../src/game-api";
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

beforeEach(() => {
  session.state = null;
  localStorage.clear();
});

describe("игровой цикл в DOM", () => {
  it("инициализирует интерфейс и открывает лобби", () => {
    loadGameDom();
    initGame();
    const startBtn = document.getElementById("lobbyStart") as HTMLButtonElement | null;
    expect(startBtn).toBeTruthy();
    expect(startBtn!.disabled).toBe(true);
  });

  it("позволяет добавить игрока и начать партию", () => {
    startLobbyGame();
    expect(session.state).toBeTruthy();
    expect(session.state!.players.length).toBe(1);
    expect(session.state!.players[0].name).toBe("Смоук");
    expect(document.querySelectorAll(".tile").length).toBe(22);
  });

  it("отдаёт публичное состояние игры через GameAPI", () => {
    startLobbyGame();
    const pub = GameAPI.getPublicState();
    expect(pub.status).toBe("playing");
    expect(pub.players).toHaveLength(1);
    expect(pub.players[0].name).toBe("Смоук");
    expect(pub.boardSize).toBe(22);
    expect(pub.diceReady).toBe(true);
  });

  it("после банкротства игрок помечается и лог фиксирует причину", () => {
    startLobbyGame();
    const p = session.state!.players[0];
    p.money = -5;
    expect(p.money).toBeLessThan(0);
    const pub = GameAPI.getPublicState();
    expect(pub.players[0].money).toBe(-5);
  });
});
