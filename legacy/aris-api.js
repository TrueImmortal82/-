"use strict";

/**
 * ARIS API — интерфейс для подключения внешнего или локального Арис-ведущего.
 *
 * Реализация по умолчанию (ArisApiLocal) работает полностью офлайн
 * и строит советы на основе игровых паттернов.
 *
 * Чтобы подключить удалённый Арис-сервис, создай объект, реализующий
 * этот интерфейс, и вызови ARIS_API.use(adapter).
 */

const ARIS_API = {
  _adapter: null,

  use(adapter) {
    if (!adapter || typeof adapter.coachComment !== "function" || typeof adapter.fullProfile !== "function" || typeof adapter.hostAdvice !== "function") {
      throw new Error("ARIS_API: адаптер должен реализовывать coachComment, fullProfile и hostAdvice");
    }
    this._adapter = adapter;
  },

  local() {
    return new ArisApiLocal();
  },

  async coachComment(entry, p) {
    const adapter = this._adapter || this.local();
    return adapter.coachComment(entry, p);
  },

  async fullProfile(p) {
    const adapter = this._adapter || this.local();
    return adapter.fullProfile(p);
  },

  hostAdvice(type, card, p) {
    const adapter = this._adapter || this.local();
    return adapter.hostAdvice(type, card, p);
  }
};

/**
 * Базовый локальный адаптер.
 * Все методы работают без сети и опираются на эвристики.
 */
function ArisApiLocal() {}

ArisApiLocal.prototype.coachComment = function (entry, p) {
  if (typeof ARIS !== "undefined" && ARIS.heuristicComment) {
    return { mode: "offline", text: ARIS.heuristicComment(entry, p) };
  }
  return { mode: "offline", text: "Ведущий следит за твоими решениями. Продолжай играть осознанно." };
};

ArisApiLocal.prototype.fullProfile = function (p) {
  if (typeof ARIS !== "undefined" && ARIS.heuristicProfile) {
    return ARIS.heuristicProfile(p);
  }
  return "<p>Профиль пока недоступен.</p>";
};

ArisApiLocal.prototype.hostAdvice = function (type, card, p) {
  const player = p || (typeof cur !== "undefined" ? cur() : null);
  if (!player) return "Совет Ведущего: выбирай осознанно и не забывай про запас.";

  const m = (typeof ARIS !== "undefined" && ARIS.metrics) ? ARIS.metrics(player) : { n: 0, opportunities: 0, safe: 0, riskful: 0, save: 0, spend: 0, education: 0 };
  const money = player.money;
  const opps = Math.max(1, m.opportunities);
  const riskShare = m.opportunities ? m.riskful / opps : 0;
  const safeShare = m.opportunities ? m.safe / opps : 0;

  const lines = [];
  if (money < 0) lines.push("Сейчас главное — остановить кровотечение.");
  else if (money < 40) lines.push("У тебя маленький запас, поэтому каждое решение важно.");
  else lines.push("У тебя есть ресурс, чтобы думать стратегически.");

  if (safeShare > 0.6 && m.opportunities >= 2) lines.push("Ты часто выбираешь безопасный путь. Попробуй вариант с умеренным риском — он может дать рост.");
  else if (riskShare > 0.5 && m.opportunities >= 2) lines.push("Ты любишь рисковать. Здесь стоит взять паузу и выбрать более сбалансированный вариант.");
  else if (m.save >= 2 && m.spend === 0) lines.push("Ты хорошо копишь. Иногда деньги должны работать — посмотри на вариант с инвестицией.");
  else if (m.spend >= 2 && m.save === 0) lines.push("Ты склонен сразу тратить. Спроси себя: а что останется через месяц?");
  else if (m.education >= 2) lines.push("Ты инвестируешь в себя. Подумай, какой выбор даст тебе новый навык.");
  else lines.push("У тебя пока нет явного паттерна — есть пространство для эксперимента.");

  switch (type) {
    case "opportunity": lines.push("Возможность — топливо. Если соответствует твоему стилю, бери."); break;
    case "investment": lines.push("Инвестиция — голосование за будущее. Не больше, чем готов потерять."); break;
    case "gift": lines.push("Неожиданные деньги — проверка привычек. Лучше отложить часть."); break;
    case "market": lines.push("Рынок непредсказуем. Не действуй по панике."); break;
    case "dream": lines.push("Мечта важна, но не должна разорить. Ищи компромисс."); break;
    case "doodad": lines.push("Это типичная безделушка. Без неё правда никак?"); break;
    case "challenge": lines.push("Вызов — тренировка. Главное — осознанность."); break;
    case "expense": lines.push("Трата уже на пути. Примите спокойно и думай о подушке."); break;
  }

  if (card.choices && card.choices.length) {
    const safe = card.choices.filter(function (ch) { return (ch.risk || 0) <= 0 && ch.money >= 0; });
    const risky = card.choices.filter(function (ch) { return (ch.risk || 0) >= 2; });
    if (money < 30 && safe.length) lines.push("С твоим балансом безопасный вариант разумнее.");
    else if (money > 80 && risky.length) lines.push("У тебя есть запас — можно позволить смелый ход.");
    else if (safe.length && risky.length) lines.push("Если сомневаешься — выбирай середину.");
  }

  return lines.join(" ");
};

/**
 * Пример адаптера для удалённого сервиса (заглушка).
 *
 * const remoteAdapter = {
 *   async coachComment(entry, p) {
 *     const res = await fetch('/aris/coach', { method: 'POST', body: JSON.stringify({ entry, player: p }) });
 *     const data = await res.json();
 *     return { mode: 'online', text: data.text };
 *   },
 *   async fullProfile(p) {
 *     const res = await fetch('/aris/profile', { method: 'POST', body: JSON.stringify({ player: p }) });
 *     return await res.text();
 *   },
 *   hostAdvice(type, card, p) {
 *     // синхронный или асинхронный — на усмотрение сервиса
 *     return "Совет от удалённого ведущего...";
 *   }
 * };
 * ARIS_API.use(remoteAdapter);
 */
