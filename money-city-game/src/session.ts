import type { GameState, Player } from "./types";

/**
 * Модуль-сессия: живые изменяемые привязки текущей партии.
 * Единственное место, где хранится активное состояние игры.
 * Импортируется движком, внешним API и коучем без циклических зависимостей.
 */
export const session = {
  state: null as GameState | null,
  busy: false,
  /** Какую ячейку колоды какого типа разыгрываем сейчас. */
  drawOrder: {} as Record<string, number>,
};

let rollDiceFn: (() => void) | null = null;

export function cur(): Player {
  if (!session.state) throw new Error("Игра не начата");
  return session.state.players[session.state.current];
}

export function setRollDice(fn: () => void): void {
  rollDiceFn = fn;
}

export function getRollDice(): (() => void) | null {
  return rollDiceFn;
}
