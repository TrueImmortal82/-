import { GAME_DATA } from "./data";
import { cur, getRollDice, session } from "./session";
import type { Choice, Dream, PendingAction } from "./types";

/**
 * GameAPI — внешний интерфейс для подключения Арис (или другого ИИ-агента) к игре.
 *
 * Арис — внешняя ИИ-игрок, у неё свой профиль наравне с другими участниками.
 * Подключение возможно:
 *  1. Через глобальный объект window.GameAPI из другого скрипта на той же странице.
 *  2. Через postMessage из внешнего окна/iframe/расширения.
 */

export interface PublicPlayerState {
  index: number;
  id: string;
  name: string;
  isExternal: boolean;
  money: number;
  risk: number;
  pos: number;
  turn: number;
  finished: boolean;
  bankrupt: boolean;
  dreams: { title: string; price: number; art: string }[];
}

export interface PublicGameState {
  status: "lobby" | "playing" | "finished";
  boardSize: number;
  currentIndex: number | null;
  currentPlayer: {
    id: string;
    name: string;
    isExternal: boolean;
    money: number;
    risk: number;
    pos: number;
    turn: number;
    finished: boolean;
    bankrupt: boolean;
  } | null;
  players: PublicPlayerState[];
  pending: unknown;
  diceReady: boolean;
}

type Resolve = (value: unknown) => void;

export const GameAPI = {
  _subscribers: [] as ((payload: unknown) => void)[],
  _connected: false,
  _pendingAction: null as PendingAction | null,

  // Подключить внешнего агента
  connect(token: string) {
    this._connected = true;
    this._notify({ type: "connected", token: token });
    this._notify({ type: "state", state: this.getPublicState() });
    return { ok: true };
  },

  // Подписка на события из внешнего скрипта
  subscribe(fn: (payload: unknown) => void): () => void {
    this._subscribers.push(fn);
    return function () {
      const i = GameAPI._subscribers.indexOf(fn);
      if (i !== -1) GameAPI._subscribers.splice(i, 1);
    };
  },

  _notify(payload: unknown): void {
    this._subscribers.forEach(function (fn) {
      try {
        fn(payload);
      } catch {
        /* подписчик не должен ронять игру */
      }
    });
    // Также отправляем через postMessage в родительское/дочернее окно
    if (typeof window !== "undefined") {
      if (window.parent !== window) window.parent.postMessage(payload, "*");
      if (window.opener) window.opener.postMessage(payload, "*");
    }
  },

  // Внутренний вызов из game.ts при изменении состояния
  onStateChanged(): void {
    this._notify({ type: "state", state: this.getPublicState() });
  },

  // Установить, какое действие сейчас ожидается
  setPending(action: PendingAction): void {
    this._pendingAction = action;
    this.onStateChanged();
  },

  clearPending(): void {
    this._pendingAction = null;
    this.onStateChanged();
  },

  _sanitizePending(action: PendingAction | null): unknown {
    if (!action) return null;
    const clean: Record<string, unknown> = {};
    for (const key in action) {
      if (key === "resolve") continue;
      clean[key] = action[key];
    }
    return clean;
  },

  getPublicState(): PublicGameState {
    if (!session.state) {
      return {
        status: "lobby",
        boardSize: GAME_DATA.board.length,
        currentIndex: null,
        currentPlayer: null,
        players: [],
        pending: null,
        diceReady: false,
      };
    }
    const p = cur();
    return {
      status: session.state.finished ? "finished" : "playing",
      boardSize: GAME_DATA.board.length,
      currentIndex: session.state.current,
      currentPlayer: p
        ? {
            id: p.id,
            name: p.name,
            isExternal: !!p.isExternal,
            money: p.money,
            risk: p.risk,
            pos: p.pos,
            turn: p.turn,
            finished: p.finished,
            bankrupt: p.bankrupt,
          }
        : null,
      players: session.state.players.map(function (pl, i) {
        return {
          index: i,
          id: pl.id,
          name: pl.name,
          isExternal: !!pl.isExternal,
          money: pl.money,
          risk: pl.risk,
          pos: pl.pos,
          turn: pl.turn,
          finished: pl.finished,
          bankrupt: pl.bankrupt,
          dreams: (pl.dreams || []).map(function (d) {
            return { title: d.title, price: d.price, art: d.art };
          }),
        };
      }),
      pending: this._sanitizePending(this._pendingAction),
      diceReady: !session.busy && !!p && !p.finished && (!this._pendingAction || this._pendingAction.type === "roll"),
    };
  },

  // ---- Команды от внешнего агента ----

  rollDice() {
    if (!session.state || session.busy || session.state.finished) return { ok: false, error: "not_ready" };
    if (this._pendingAction && this._pendingAction.type !== "roll") return { ok: false, error: "pending_action" };
    if (!cur().isExternal) return { ok: false, error: "not_external_turn" };
    this.clearPending();
    const fn = getRollDice();
    if (fn) fn();
    return { ok: true };
  },

  choose(choiceId: string) {
    if (!this._pendingAction || this._pendingAction.type !== "choice") {
      return { ok: false, error: "no_choice_pending" };
    }
    const list = (this._pendingAction.choices as Choice[]) || [];
    const ch = list.find(function (c) {
      return c.id === choiceId;
    });
    if (!ch) return { ok: false, error: "choice_not_found" };
    const resolve = this._pendingAction.resolve as Resolve;
    this.clearPending();
    if (resolve) resolve({ choice: ch, helpUsed: false });
    return { ok: true };
  },

  buyDream(dreamTitle: string) {
    if (!this._pendingAction || this._pendingAction.type !== "dream") {
      return { ok: false, error: "no_dream_pending" };
    }
    const options = (this._pendingAction.options as Dream[]) || [];
    const dream = options.find(function (d) {
      return d.title === dreamTitle;
    });
    if (!dream) return { ok: false, error: "dream_not_found" };
    const resolve = this._pendingAction.resolve as Resolve;
    this.clearPending();
    if (resolve) resolve({ bought: true, dream: dream });
    return { ok: true };
  },

  skipDream() {
    if (!this._pendingAction || this._pendingAction.type !== "dream") {
      return { ok: false, error: "no_dream_pending" };
    }
    const resolve = this._pendingAction.resolve as Resolve;
    this.clearPending();
    if (resolve) resolve({ bought: false });
    return { ok: true };
  },

  reflect(text: string) {
    if (!this._pendingAction || this._pendingAction.type !== "reflection") {
      return { ok: false, error: "no_reflection_pending" };
    }
    const resolve = this._pendingAction.resolve as Resolve;
    this.clearPending();
    if (resolve) resolve(text || "…");
    return { ok: true };
  },

  answerBelief(answer: string) {
    if (!this._pendingAction || this._pendingAction.type !== "belief") {
      return { ok: false, error: "no_belief_pending" };
    }
    const resolve = this._pendingAction.resolve as Resolve;
    this.clearPending();
    if (resolve) resolve({ answer: answer });
    return { ok: true };
  },
};

// Приём сообщений извне через postMessage
if (typeof window !== "undefined") {
  window.addEventListener("message", function (e: MessageEvent) {
    const data = e.data || {};
    let result;
    switch (data.action) {
      case "connect":
        result = GameAPI.connect(data.token);
        break;
      case "getState":
        result = { ok: true, state: GameAPI.getPublicState() };
        break;
      case "rollDice":
        result = GameAPI.rollDice();
        break;
      case "choose":
        result = GameAPI.choose(data.choiceId);
        break;
      case "buyDream":
        result = GameAPI.buyDream(data.dreamTitle);
        break;
      case "skipDream":
        result = GameAPI.skipDream();
        break;
      case "reflect":
        result = GameAPI.reflect(data.text);
        break;
      case "belief":
        result = GameAPI.answerBelief(data.answer);
        break;
      default:
        result = { ok: false, error: "unknown_action" };
    }
    const reply = { type: "response", action: data.action, result: result };
    const source = e.source as Window | null;
    if (source) source.postMessage(reply, "*");
    else if (window.opener) window.opener.postMessage(reply, "*");
  });

  window.GameAPI = GameAPI;
}
