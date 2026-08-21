"use strict";

/**
 * GameAPI — внешний интерфейс для подключения Арис (или другого ИИ-агента) к игре.
 *
 * Арис — внешняя ИИ-игрок, у неё свой профиль наравне с другими участниками.
 * Она может:
 *  - получать текущее состояние игры;
 *  - узнавать, чей сейчас ход и какие действия доступны;
 *  - отправлять команды: бросок кубика, выбор варианта, покупка мечты, ответ на рефлексию.
 *
 * Подключение возможно двумя способами:
 *  1. Через глобальный объект window.GameAPI из другого скрипта на той же странице.
 *  2. Через postMessage из внешнего окна/iframe/расширения.
 *
 * Пример внешнего подключения через postMessage:
 *
 *   // Внешняя Арис открывает игру в iframe или вкладке
 *   const game = window.open('http://localhost:8000');
 *   game.postMessage({ action: 'connect', token: 'aris-agent' }, '*');
 *
 *   // Слушает события от игры
 *   window.addEventListener('message', (e) => {
 *     if (e.data.type === 'state') {
 *       // e.data.state — полное состояние игры
 *       if (e.data.state.pending && e.data.state.currentPlayer.isExternal) {
 *         // Арис делает ход
 *         game.postMessage({ action: 'rollDice' }, '*');
 *       }
 *     }
 *   });
 */

const GameAPI = {
  _subscribers: [],
  _connected: false,
  _pendingAction: null, // { type: 'choice'|'dream'|'reflection'|'roll', ... }

  // Подключить внешнего агента
  connect(token) {
    this._connected = true;
    this._notify({ type: "connected", token: token });
    this._notify({ type: "state", state: this.getPublicState() });
    return { ok: true };
  },

  // Подписка на события из внешнего скрипта
  subscribe(fn) {
    this._subscribers.push(fn);
    return function () {
      const i = GameAPI._subscribers.indexOf(fn);
      if (i !== -1) GameAPI._subscribers.splice(i, 1);
    };
  },

  _notify(payload) {
    this._subscribers.forEach(function (fn) {
      try { fn(payload); } catch (e) {}
    });
    // Также отправляем через postMessage в родительское/дочернее окно
    if (window.parent !== window) {
      window.parent.postMessage(payload, "*");
    }
    if (window.opener) {
      window.opener.postMessage(payload, "*");
    }
  },

  // Внутренний вызов из game.js при изменении состояния
  onStateChanged() {
    this._notify({ type: "state", state: this.getPublicState() });
  },

  // Установить, какое действие сейчас ожидается
  setPending(action) {
    this._pendingAction = action;
    this.onStateChanged();
  },

  clearPending() {
    this._pendingAction = null;
    this.onStateChanged();
  },

  _sanitizePending(action) {
    if (!action) return null;
    const clean = {};
    for (const key in action) {
      if (key === "resolve") continue;
      clean[key] = action[key];
    }
    return clean;
  },

  getPublicState() {
    if (!state) {
      return { status: "lobby", players: [], currentPlayer: null, pending: null };
    }
    const p = cur();
    return {
      status: state.finished ? "finished" : "playing",
      boardSize: GAME_DATA.board.length,
      currentIndex: state.current,
      currentPlayer: p ? { id: p.id, name: p.name, isExternal: !!p.isExternal, money: p.money, risk: p.risk, pos: p.pos, turn: p.turn, finished: p.finished, bankrupt: p.bankrupt } : null,
      players: state.players.map(function (p, i) {
        return {
          index: i,
          id: p.id,
          name: p.name,
          isExternal: !!p.isExternal,
          money: p.money,
          risk: p.risk,
          pos: p.pos,
          turn: p.turn,
          finished: p.finished,
          bankrupt: p.bankrupt,
          dreams: (p.dreams || []).map(function (d) { return { title: d.title, price: d.price, art: d.art }; })
        };
      }),
      pending: this._sanitizePending(this._pendingAction),
      diceReady: !busy && p && !p.finished && (!this._pendingAction || this._pendingAction.type === "roll")
    };
  },

  // ---- Команды от внешнего агента ----

  rollDice() {
    if (busy || state.finished) return { ok: false, error: "not_ready" };
    if (this._pendingAction && this._pendingAction.type !== "roll") return { ok: false, error: "pending_action" };
    if (!cur().isExternal) return { ok: false, error: "not_external_turn" };
    this.clearPending();
    window.rollDice();
    return { ok: true };
  },

  choose(choiceId) {
    if (!this._pendingAction || this._pendingAction.type !== "choice") {
      return { ok: false, error: "no_choice_pending" };
    }
    const ch = this._pendingAction.choices.find(function (c) { return c.id === choiceId; });
    if (!ch) return { ok: false, error: "choice_not_found" };
    const resolve = this._pendingAction.resolve;
    this.clearPending();
    if (resolve) resolve({ choice: ch, helpUsed: false });
    return { ok: true };
  },

  buyDream(dreamTitle) {
    if (!this._pendingAction || this._pendingAction.type !== "dream") {
      return { ok: false, error: "no_dream_pending" };
    }
    const dream = this._pendingAction.options.find(function (d) { return d.title === dreamTitle; });
    if (!dream) return { ok: false, error: "dream_not_found" };
    const resolve = this._pendingAction.resolve;
    this.clearPending();
    if (resolve) resolve({ bought: true, dream: dream });
    return { ok: true };
  },

  skipDream() {
    if (!this._pendingAction || this._pendingAction.type !== "dream") {
      return { ok: false, error: "no_dream_pending" };
    }
    const resolve = this._pendingAction.resolve;
    this.clearPending();
    if (resolve) resolve({ bought: false });
    return { ok: true };
  },

  reflect(text) {
    if (!this._pendingAction || this._pendingAction.type !== "reflection") {
      return { ok: false, error: "no_reflection_pending" };
    }
    const resolve = this._pendingAction.resolve;
    this.clearPending();
    if (resolve) resolve(text || "…");
    return { ok: true };
  },

  answerBelief(answer) {
    if (!this._pendingAction || this._pendingAction.type !== "belief") {
      return { ok: false, error: "no_belief_pending" };
    }
    const resolve = this._pendingAction.resolve;
    this.clearPending();
    if (resolve) resolve({ answer: answer });
    return { ok: true };
  }
};

window.GameAPI = GameAPI;

// Приём сообщений извне через postMessage
window.addEventListener("message", function (e) {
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
  if (e.source) e.source.postMessage(reply, "*");
  else if (window.opener) window.opener.postMessage(reply, "*");
});
