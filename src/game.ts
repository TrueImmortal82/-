import { CARD_META, CELL_INFO, CELL_META, DICE_FACES, GAME_DATA, PLAYER_COLORS } from "./data";
import { ARIS } from "./coach";
import { Sound } from "./audio";
import { launchConfetti } from "./confetti";
import { GameAPI } from "./game-api";
import { Haptics } from "./haptics";
import { getMarketCycle } from "./market-weather";
import { Onboarding } from "./onboarding";
import { PlayerRegistry, showLobby } from "./players";
import { cur, session, setRollDice } from "./session";
import { currentModal, closeModal, showModal } from "./ui";
import { $, escapeHtml, shortStr, sleep } from "./utils";
import { showStatChanges } from "./vfx";
import type { Card, Choice, ChoiceRes, Dream, GameState, LogEntry, Player, PlayerProfile } from "./types";

type CardType = keyof typeof CARD_META;
type DrawDeckType = "expense" | "doodad" | "opportunity" | "investment" | "gift" | "market" | "challenge" | "belief";

let tiles: HTMLElement[] = [];
let positions: { row: number; col: number }[] = [];
let playerTokens: HTMLElement[] = [];
let turnBannerTimer: ReturnType<typeof setTimeout> | null = null;

function resetDice(): void {
  const d = $("dice");
  if (!d) return;
  d.textContent = "🎲";
  d.className = "";
}

async function animateDice(result: number): Promise<void> {
  const d = $("dice");
  if (!d) return;
  d.classList.add("rolling");
  Haptics.diceRoll();
  const start = Date.now();
  while (Date.now() - start < 600) {
    d.textContent = DICE_FACES[Math.floor(Math.random() * 6)];
    await sleep(80);
  }
  d.textContent = DICE_FACES[result - 1];
  d.classList.remove("rolling");
  d.classList.add("result");
}

function drawCard(type: DrawDeckType): Card {
  const deck = GAME_DATA.decks[type];
  if (!session.drawOrder[type] || session.drawOrder[type] >= deck.length) {
    session.drawOrder[type] = 0;
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = deck[i];
      deck[i] = deck[j];
      deck[j] = t;
    }
  }
  return deck[session.drawOrder[type]++];
}

function newPlayer(reg: PlayerProfile): Player {
  return {
    id: reg.id,
    name: reg.name,
    avatar: reg.avatar || "🦊",
    isExternal: !!reg.isExternal,
    money: 100,
    risk: 0,
    passiveIncome: 0,
    emergencyFund: 0,
    pos: 0,
    turn: 0,
    finished: false,
    bankrupt: false,
    dreams: [],
    log: [],
  };
}

function newGameState(selected: PlayerProfile[]): GameState {
  return {
    players: selected.map(newPlayer),
    current: 0,
    maxTurns: 10,
    seq: 0,
    finished: false,
  };
}

function save(): void {
  localStorage.setItem("aris_city_save", JSON.stringify(session.state));
  GameAPI.onStateChanged();
}

function load(): boolean {
  try {
    const s = localStorage.getItem("aris_city_save");
    if (!s) return false;
    const obj = JSON.parse(s);
    if (!obj || obj.finished || !obj.players || !obj.players.length) {
      localStorage.removeItem("aris_city_save");
      return false;
    }
    session.state = obj;
    return true;
  } catch {
    return false;
  }
}

function reset(): void {
  localStorage.removeItem("aris_city_save");
  session.state = null;
  session.busy = false;
  $<HTMLButtonElement>("diceBtn").disabled = false;
  $("diceBtn").textContent = "🎲 Бросить кубик";
  resetDice();
  const banner = $("turnBanner");
  if (banner) {
    banner.classList.remove("visible");
    banner.classList.add("hidden");
  }
  showLobby(startGame);
}

function startGame(selected: PlayerProfile[]): void {
  localStorage.removeItem("aris_city_save");
  session.state = newGameState(selected);
  Sound.unlockAudio();
  renderBoard();
  renderTokens();
  updateHud();
  updatePlayerStrip();
  renderLog();
  resetDice();
  const d = $("dice");
  d.classList.add("ready");
  d.style.cursor = "pointer";
  $("diceHint").textContent = "Нажми на кубик, чтобы бросить";
  closeModal();
  showTurnBanner();
  if (!Onboarding.isCompleted()) {
    setTimeout(() => {
      Onboarding.start(0);
    }, 400);
  }
}

function computePositions(): { row: number; col: number }[] {
  const n = 6;
  const pos: { row: number; col: number }[] = [];
  const len = GAME_DATA.board.length;
  for (let i = 0; i < len; i++) pos[i] = { row: 0, col: 0 };
  for (let i = 0; i < n; i++) pos[i] = { row: 0, col: i };
  for (let i = 0; i < n - 1; i++) pos[n + i] = { row: i + 1, col: n - 1 };
  for (let i = 0; i < n - 1; i++) pos[2 * n - 1 + i] = { row: n - 1, col: n - 2 - i };
  for (let i = 0; i < n - 2; i++) pos[3 * n - 2 + i] = { row: n - 2 - i, col: 0 };
  return pos;
}

function renderBoard(): void {
  const board = $("board");
  board.innerHTML = "";
  positions = computePositions();
  tiles = [];
  GAME_DATA.board.forEach(function (cell, i) {
    const p = positions[i];
    const meta = CELL_META[cell.type];
    const el = document.createElement("div");
    el.className = "tile";
    el.dataset.type = cell.type;
    el.style.gridRow = p.row + 1 + "";
    el.style.gridColumn = p.col + 1 + "";
    el.innerHTML = '<span class="ic">' + meta.icon + '</span><span class="cellname">' + cell.name + "</span>";
    el.onclick = function () {
      showCellInfo(i);
    };
    board.appendChild(el);
    tiles[i] = el;
  });

  const c = document.createElement("div");
  c.id = "center";
  c.innerHTML = `
    <h2>Город возможностей</h2>
    <div id="marketWeatherBadge" class="market-weather-badge">
      <span class="market-weather-emoji">🌤️</span>
      <span class="market-weather-name">Стабильный рынок</span>
    </div>
    <p id="marketWeatherDesc" class="market-weather-desc">Условия стандартные</p>
    <p class="center-subhint">💬 Ведущий следит за вашими решениями</p>
  `;
  board.appendChild(c);
}

function renderTokens(): void {
  const cont = $("tokens");
  cont.innerHTML = "";
  playerTokens = [];
  session.state!.players.forEach(function (p, i) {
    const tk = document.createElement("div");
    tk.className = "token" + (i === session.state!.current ? " active" : "");
    tk.style.background = PLAYER_COLORS[i];
    tk.textContent = p.avatar || p.name.charAt(0).toUpperCase();
    tk.title = p.name;
    cont.appendChild(tk);
    playerTokens[i] = tk;
  });
  moveToken(session.state!.current, true);
}

function moveToken(pIdx: number, instant?: boolean): void {
  const wrap = $("boardWrap");
  const el = tiles[session.state!.players[pIdx].pos];
  const tk = playerTokens[pIdx];
  if (!el || !tk) return;
  const wr = wrap.getBoundingClientRect();
  const er = el.getBoundingClientRect();
  tk.style.left = er.left - wr.left + er.width / 2 + "px";
  tk.style.top = er.top - wr.top + er.height / 2 + "px";
  if (instant) {
    tk.style.transition = "none";
    tk.getBoundingClientRect();
    tk.style.transition = "";
  }
  playerTokens.forEach(function (t, i) {
    t.classList.toggle("active", i === pIdx);
  });
  tiles.forEach(function (t, i) {
    t.classList.toggle("current", i === session.state!.players[pIdx].pos);
  });
}

async function rollDice(): Promise<void> {
  if (session.busy || session.state!.finished || !session.state) return;
  session.busy = true;
  Sound.unlockAudio();
  Sound.playDiceRoll();
  const d = $("dice");
  d.classList.remove("ready");
  d.style.cursor = "default";
  $("diceHint").textContent = "Кубик в движении…";
  $<HTMLButtonElement>("diceBtn").disabled = true;
  $("diceBtn").textContent = "Бросаем…";
  const p = cur();
  const steps = 1 + Math.floor(Math.random() * 6);
  await animateDice(steps);
  $("diceBtn").textContent = "🎲 Выпало: " + steps;
  const len = GAME_DATA.board.length;
  for (let i = 0; i < steps; i++) {
    p.pos = (p.pos + 1) % len;
    moveToken(session.state!.current);
    tiles[p.pos].classList.add("flash");
    if (p.pos === 0) {
      const salary = 50;
      const passive = p.passiveIncome || 0;
      const totalIncome = salary + passive;
      p.money += totalIncome;
      Sound.playCoin();
      Haptics.coin();
      showStatChanges(totalIncome, 0, $("money"));
      addLog({
        cell: "start",
        cardText: "Проход через СТАРТ",
        choiceText: passive > 0 ? `Зарплата +50 и пассивный доход +${passive}` : "Зарплата +50",
        moneyDelta: totalIncome,
        riskDelta: 0,
      });
      updateHud();
    }
    await sleep(340);
    tiles[p.pos].classList.remove("flash");
  }
  save();
  await resolveCell();
  session.busy = false;
  $<HTMLButtonElement>("diceBtn").disabled = false;
  $("diceBtn").textContent = "🎲 Бросить кубик";
  $("dice").classList.add("ready");
  $("diceHint").textContent = "Нажми на кубик, чтобы бросить";
}

async function resolveCell(): Promise<void> {
  const p = cur();
  const cell = GAME_DATA.board[p.pos];
  const roundNum = Math.max(
    1,
    Math.floor((session.state?.players.reduce((sum, pl) => sum + pl.turn, 0) || 0) / (session.state?.players.length || 1)) + 1,
  );
  const cycle = getMarketCycle(roundNum);

  switch (cell.type) {
    case "start": {
      const salary = 50;
      const passive = p.passiveIncome || 0;
      const totalIncome = salary + passive;
      p.money += totalIncome;
      Sound.playCoin();
      Haptics.coin();
      showStatChanges(totalIncome, 0, $("money"));
      addLog({
        cell: "start",
        cardText: "Вы на СТАРТЕ",
        choiceText: passive > 0 ? `Зарплата +50 и пассивный доход +${passive}` : "Зарплата +50",
        moneyDelta: totalIncome,
        riskDelta: 0,
      });
      updateHud();
      save();
      await sleep(700);
      startTurn();
      break;
    }

    case "expense":
    case "doodad": {
      const deckType = cell.type;
      const card = drawCard(deckType);
      const res = await showCard(deckType, card);
      const ch = res.choice!;
      let money = ch.money;
      if (money < 0 && cycle.id === "crisis") {
        money = Math.round(money * 1.15);
      }
      p.money += money;
      if (money < 0) {
        Sound.playExpense();
        Haptics.expense();
      } else if (money > 0) {
        Sound.playCoin();
        Haptics.coin();
      }
      showStatChanges(money, 0, $("money"));
      addLog({ cell: deckType, cardText: card.title || card.text || "", choiceText: ch.text, moneyDelta: money, riskDelta: 0 });
      updateHud();
      save();
      if (checkDebtAndEmergency(p, deckType === "expense" ? "Неожиданный расход превысил запас" : "Импульсная покупка разорила")) {
        return;
      }
      askReflect(card.reflect || "", {
        cellType: deckType,
        cell: deckType,
        cardText: card.title || card.text || "",
        choiceText: ch.text,
        moneyDelta: money,
        riskDelta: 0,
      });
      break;
    }

    case "opportunity":
    case "investment":
    case "gift":
    case "market":
    case "challenge": {
      const card = drawCard(cell.type);
      const res = await showCard(cell.type, card);
      const ch = res.choice!;
      let money = ch.money;
      if (cell.type === "gift" && typeof card.base === "number") {
        money = card.base + (ch.money - card.base);
      }
      if (money > 0 && cycle.id === "growth") {
        money = Math.round(money * 1.2);
      }
      p.money += money;
      p.risk += ch.risk || 0;
      if (ch.passiveDelta) {
        const bonusPassive = cycle.id === "innovation" ? ch.passiveDelta + 3 : ch.passiveDelta;
        p.passiveIncome = (p.passiveIncome || 0) + bonusPassive;
      }
      if (ch.emergencyDelta) {
        p.emergencyFund = (p.emergencyFund || 0) + ch.emergencyDelta;
      }
      if (money > 0) {
        Sound.playCoin();
        Haptics.coin();
      } else if (money < 0) {
        Sound.playExpense();
        Haptics.expense();
      }
      showStatChanges(money, ch.risk || 0, $("money"));
      addLog({
        cell: cell.type,
        cardText: card.title || card.text || "",
        choiceText: ch.text,
        choiceId: ch.id,
        pattern: ch.pattern,
        moneyDelta: money,
        riskDelta: ch.risk || 0,
        passiveDelta: ch.passiveDelta,
        emergencyDelta: ch.emergencyDelta,
      });
      updateHud();
      save();
      if (checkDebtAndEmergency(p, "Рискованное решение привело к долгу")) {
        return;
      }
      askReflect(card.reflect || "", {
        cellType: cell.type,
        cell: cell.type,
        cardText: card.title || card.text || "",
        choiceText: ch.text,
        choiceId: ch.id,
        pattern: ch.pattern,
        moneyDelta: money,
        riskDelta: ch.risk || 0,
        passiveDelta: ch.passiveDelta,
        emergencyDelta: ch.emergencyDelta,
      });
      break;
    }

    case "dream": {
      const tier = cell.tier || 1;
      const options = GAME_DATA.decks.dreams.filter(function (d) {
        return d.tier === tier;
      });
      const res = await showDreamCard(tier, options);
      if (res.bought) {
        const dream = res.dream!;
        p.money -= dream.price;
        p.dreams.push({ title: dream.title, price: dream.price, art: dream.art });
        Sound.playDreamFanfare();
        Haptics.fanfare();
        launchConfetti(2200);
        showStatChanges(-dream.price, 0, $("money"));
        addLog({ cell: "dream", cardText: dream.title, choiceText: "Купил за " + dream.price, moneyDelta: -dream.price, riskDelta: 0 });
        if (checkDebtAndEmergency(p, "Мечта стоит дороже, чем есть")) {
          return;
        }
      } else {
        addLog({ cell: "dream", cardText: "Мечта уровня " + tier, choiceText: "Отказался покупать", moneyDelta: 0, riskDelta: 0 });
      }
      updateHud();
      save();
      const dreamQuestion = res.bought
        ? "Что ты чувствуешь после покупки этой мечты? Стоила ли она затраченных ресурсов?"
        : "Почему ты решил пока не покупать мечту? На что сейчас важнее направить капитал?";
      askReflect(dreamQuestion, {
        cellType: "dream",
        cell: "dream",
        cardText: res.bought ? res.dream!.title : "Мечта уровня " + tier,
        choiceText: res.bought ? "Купил мечту «" + res.dream!.title + "»" : "Пока не покупать",
        moneyDelta: res.bought ? -res.dream!.price : 0,
        riskDelta: 0,
      });
      break;
    }

    case "belief": {
      const card = drawCard("belief");
      const res = await showCard("belief", card);
      const beliefEntry: LogEntry = {
        cellType: "belief",
        cell: "belief",
        cardText: card.phrase || "",
        choiceText: res.answer || "",
        answer: res.answer || "",
        moneyDelta: 0,
        riskDelta: 0,
      };
      addLog(beliefEntry);
      save();
      // На карточке убеждения игрок уже ответил развернуто — сразу показываем психологический разбор
      showCoach(beliefEntry, function () {
        startTurn();
      });
      break;
    }

    default:
      startTurn();
  }
}

async function showDreamCard(tier: number, options: Dream[]): Promise<{ bought: boolean; dream?: Dream }> {
  const meta = CARD_META.dream;
  const table = $("cardTable");
  const body = $("cardBody");
  const choices = $("cardChoices");
  const beliefBox = $("cardBelief");
  const footer = $("cardFooter");

  setCardTheme("dream");
  $("cardIcon").textContent = meta.icon;
  $("cardType").textContent = meta.title + " · Уровень " + tier;
  $("cardArt").textContent = "🌟";
  $("cardTitle").textContent = "Выбери мечту";
  $("cardText").textContent =
    "У тебя есть шанс купить одну из мечт этого уровня. Если денег не хватит — ты обанкротишься и вылетишь из игры.";
  choices.innerHTML = "";
  beliefBox.classList.add("hidden");
  footer.textContent = "";
  table.classList.remove("hidden");
  body.classList.remove("dealt", "discard");
  Sound.playCardDeal();

  await sleep(50);
  body.classList.add("dealt");
  await sleep(650);

  return new Promise<{ bought: boolean; dream?: Dream }>(function (resolve) {
    const p = cur();
    const isExternal = p && p.isExternal;

    options.forEach(function (dream) {
      const b = document.createElement("button");
      b.disabled = isExternal;
      b.innerHTML =
        "<span>" +
        escapeHtml(dream.art + " " + dream.title) +
        " — " +
        dream.price +
        " монет</span><span class='delta neg'>💰 −" +
        dream.price +
        "</span>";
      if (!isExternal) {
        b.onclick = function () {
          GameAPI.clearPending();
          closeCard();
          resolve({ bought: true, dream: dream });
        };
      }
      choices.appendChild(b);
    });

    const skip = document.createElement("button");
    skip.disabled = isExternal;
    skip.innerHTML = "<span>Пока не покупать</span>";
    if (!isExternal) {
      skip.onclick = function () {
        GameAPI.clearPending();
        closeCard();
        resolve({ bought: false });
      };
    }
    choices.appendChild(skip);

    if (isExternal) {
      footer.textContent = "🤖 Арис решает, покупать ли мечту…";
      GameAPI.setPending({ type: "dream", tier: tier, options: options, resolve: resolve });
    } else {
      footer.textContent = "Мечта даёт победные очки в конце. Но цена должна быть по карману.";
    }
  });
}

function choiceSummary(entry: LogEntry): string {
  if (entry.cellType === "belief") return "Ты написал: «" + (entry.choiceText || "") + "»";
  let s = "Ты выбрал: «" + (entry.choiceText || "") + "»";
  if (entry.moneyDelta > 0) s += " · 💰 +" + entry.moneyDelta;
  else if (entry.moneyDelta < 0) s += " · 💰 −" + -entry.moneyDelta;
  if (entry.riskDelta > 0) s += " · ⚖️ риск +" + entry.riskDelta;
  else if (entry.riskDelta < 0) s += " · ⚖️ риск −" + -entry.riskDelta;
  return s;
}

function askReflect(question: string, entry: LogEntry): void {
  const quick = GAME_DATA.quickAnswers || [
    "Это взвешенное решение",
    "Интуиция подсказала",
    "Хочу быстрее создать пассивный доход",
    "Берегу подушку безопасности",
  ];
  const customPlaceholder = GAME_DATA.customPlaceholder || "Напиши свою мысль словами (+1 💰 за развёрнутый ответ)…";

  const chipsHtml = quick
    .map(function (h) {
      return '<button type="button" class="chip" data-answer="' + escapeHtml(h) + '">' + escapeHtml(h) + "</button>";
    })
    .join("");

  const body =
    '<div class="outcome">' +
    escapeHtml(choiceSummary(entry)) +
    "</div>" +
    '<h2 class="reflect-heading">' +
    escapeHtml(question) +
    "</h2>" +
    '<div class="reflect-section-label">Быстрые варианты ответа (нажми, чтобы выбрать):</div>' +
    '<div class="hints">' +
    chipsHtml +
    "</div>" +
    '<div class="reflect-box">' +
    '<div class="reflect-section-label">Или напиши свой ответ (+1 💰 за развёрнутую мысль):</div>' +
    '<textarea id="reflectInput" placeholder="' +
    escapeHtml(customPlaceholder) +
    '"></textarea>' +
    '<div id="reflectStatus" class="hint"></div>' +
    '<button id="reflectSend" class="primary" type="button">Ответить Ведущему ✦</button>' +
    "</div>";

  showModal('<span class="celltag" style="background:#1e3a5f">💬 Вопрос от Ведущего</span>' + body, []);

  function validateAnswer(s: string): { ok: boolean; msg?: string } {
    s = (s || "").trim();
    if (s.length < 3) return { ok: false, msg: "🎩 Ведущий просит написать ответ — поле не может быть пустым." };
    if (/^[^\p{L}\d]*$/u.test(s)) return { ok: false, msg: "🎩 Ведущий видит только символы. Нужны слова." };
    return { ok: true };
  }

  function submitAnswer(ans: string): void {
    GameAPI.clearPending();
    const log = cur().log;
    const last = log[log.length - 1];
    if (last) last.answer = ans || "";
    save();
    renderLog();
    showCoach(entry, function () {
      startTurn();
    });
  }

  const p = cur();
  const isExternal = p && p.isExternal;
  if (isExternal) {
    GameAPI.setPending({
      type: "reflection",
      question: question,
      entry: entry,
      resolve: function (ans: string) {
        submitAnswer(ans);
      },
    });
    // Для внешнего игрока рефлексия проходит автоматически без модалки
    submitAnswer("🤖 Арис исследовала тему и сделала свой вывод.");
    return;
  }

  const inputEl = $<HTMLTextAreaElement>("reflectInput");
  const statusEl = $("reflectStatus");
  const sendBtn = $("reflectSend");

  const chips = document.querySelectorAll(".chip");
  for (let i = 0; i < chips.length; i++) {
    const chip = chips[i] as HTMLElement;
    chip.onclick = function () {
      const ans = chip.getAttribute("data-answer") || "";
      inputEl.value = ans;
      inputEl.style.borderColor = "var(--accent)";
      statusEl.textContent = "Выбран вариант: «" + ans + "». Нажми «Ответить Ведущему ✦» или дополни текст.";
      submitAnswer(ans);
    };
  }

  inputEl.onkeydown = function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendBtn.click();
    }
  };

  sendBtn.onclick = function () {
    const raw = (inputEl.value || "").trim();
    const check = validateAnswer(raw);
    if (!check.ok) {
      statusEl.innerHTML = '<span style="color:var(--neg);font-weight:600">' + (check.msg || "") + "</span>";
      inputEl.style.borderColor = "var(--neg)";
      inputEl.focus();
      return;
    }
    inputEl.style.borderColor = "";
    if (raw.length >= 6 && !quick.includes(raw)) {
      statusEl.textContent = "🎩 Ведущий принял ответ. +1 монета за развёрнутую мысль!";
      const curP = cur();
      curP.money += 1;
      Sound.playCoin();
      showStatChanges(1, 0, $("money"));
      updateHud();
      save();
    }
    submitAnswer(raw);
  };
  inputEl.focus();
}

function showCoach(entry: LogEntry, onDone: () => void): void {
  showModal(
    '<span class="celltag" style="background:#12202f">🎩 Ведущий игры</span>' +
      '<div class="outcome">' +
      escapeHtml(choiceSummary(entry)) +
      "</div>" +
      '<div id="coachContainer" class="coach-loading-wrap">' +
      '<div class="coach-loading">🎩 Ведущий игры анализирует психологию твоего выбора…</div>' +
      "</div>",
    [],
  );
  ARIS.coachComment(entry, cur()).then(function (coach) {
    const container = $("coachContainer");
    if (container) {
      container.innerHTML =
        coach.html ||
        '<div class="coach"><span style="color:var(--accent);font-weight:700">🎩 Ведущий:</span> ' +
          escapeHtml(coach.text) +
          "</div>";
    }
    const btn = document.createElement("button");
    btn.className = "primary";
    btn.textContent = "Продолжить ▶";
    btn.onclick = function () {
      closeModal();
      onDone();
    };
    const cm = currentModal;
    if (cm) cm.appendChild(btn);
    if (cur() && cur().isExternal) {
      setTimeout(function () {
        btn.click();
      }, 600);
    }
  });
}

function nextPlayer(): void {
  const st = session.state!;
  let j = st.current;
  for (let k = 1; k <= st.players.length; k++) {
    j = (st.current + k) % st.players.length;
    if (!st.players[j].finished) break;
  }
  st.current = j;
}

function startTurn(): void {
  const st = session.state!;
  if (st.finished) return;
  const p = cur();
  p.turn++;
  updateHud();
  save();
  if (p.turn > st.maxTurns) {
    p.finished = true;
    addLog({
      cell: "start",
      cardText: p.name + " закончил игру",
      choiceText: "ходы исчерпаны",
      moneyDelta: 0,
      riskDelta: 0,
    });
    updateHud();
    save();
  }
  if (
    st.players.every(function (x) {
      return x.finished;
    })
  ) {
    finish();
    return;
  }
  nextPlayer();
  updateHud();
  updatePlayerStrip();
  renderLog();
  save();
  showTurnBanner();
}

function checkDebtAndEmergency(p: Player, reason: string): boolean {
  if (p.money < 0 && (p.emergencyFund || 0) > 0) {
    const debt = -p.money;
    const cover = Math.min(debt, p.emergencyFund || 0);
    p.money += cover;
    p.emergencyFund = (p.emergencyFund || 0) - cover;
    Sound.playCoin();
    showStatChanges(cover, 0, $("money"));
    addLog({
      cell: "start",
      cardText: "🛡️ Сработала подушка безопасности!",
      choiceText: `Покрыто ${cover} монет долга из резерва`,
      moneyDelta: cover,
      riskDelta: 0,
    });
    updateHud();
    save();
  }
  if (p.money < 0) {
    bankruptPlayer(p, reason);
    return true;
  }
  return false;
}

function bankruptPlayer(p: Player, reason: string): void {
  p.bankrupt = true;
  p.finished = true;
  Sound.playBankrupt();
  Haptics.bankrupt();
  addLog({
    cell: "start",
    cardText: p.name + " обанкротился",
    choiceText: reason,
    moneyDelta: 0,
    riskDelta: 0,
  });
  updateHud();
  save();
  if (
    session.state!.players.every(function (x) {
      return x.finished;
    })
  ) {
    finish();
  } else {
    showBankruptBanner(p, reason);
  }
}

function showBankruptBanner(p: Player, reason: string): void {
  showModal(
    '<span class="celltag" style="background:#5f1e1e">💸 Банкротство</span>' +
      "<h2>" +
      escapeHtml(p.name) +
      " обанкротился</h2>" +
      '<p class="outcome">' +
      escapeHtml(reason) +
      "</p>" +
      '<p class="outcome">Баланс упал ниже нуля. Этот игрок выбывает из текущей партии.</p>' +
      '<div class="coach"><b>🎩 Ведущий напутствует:</b> это не провал — это ценный урок. Деньги любят запас и холодную голову. В следующей игре постарайся держать резерв на непредвиденные расходы и не опускай руки. Удачи!</div>',
    [
      {
        html: "Продолжить ▶",
        cls: "primary",
        fn: function () {
          nextPlayer();
          updateHud();
          updatePlayerStrip();
          renderLog();
          save();
          closeModal();
          showTurnBanner();
        },
      },
    ],
  );
  if (p.isExternal) {
    setTimeout(function () {
      const cm = currentModal;
      if (cm) {
        const b = cm.querySelector<HTMLButtonElement>("button.primary");
        if (b) b.click();
      }
    }, 600);
  }
}

function showTurnBanner(): void {
  const p = cur();
  const color = PLAYER_COLORS[session.state!.current];
  const banner = $("turnBanner");

  banner.innerHTML =
    '<div class="name" style="color:' +
    color +
    '">' +
    escapeHtml(p.name) +
    "</div>" +
    '<div class="hint">' +
    (p.isExternal ? "Арис думает…" : "Нажми на кубик, чтобы бросить") +
    "</div>";
  banner.classList.remove("hidden");
  // Форсируем reflow для анимации
  void banner.offsetWidth;
  banner.classList.add("visible");

  if (turnBannerTimer) clearTimeout(turnBannerTimer);
  turnBannerTimer = setTimeout(function () {
    banner.classList.remove("visible");
    setTimeout(function () {
      banner.classList.add("hidden");
    }, 300);
  }, 2500);

  if (p.isExternal) {
    GameAPI.setPending({ type: "roll" });
  }
}

async function finish(): Promise<void> {
  session.state!.finished = true;
  save();
  Sound.playDreamFanfare();
  launchConfetti(3500);
  const results = session.state!.players.map(function (p) {
    return { id: p.id, money: p.money, name: p.name };
  });
  PlayerRegistry.updateStats(results);

  let html =
    '<span class="celltag" style="background:#0e4f57">🏁 Игра окончена</span>' +
    "<h2>Итоговый отчёт Ведущего</h2>" +
    '<p class="outcome">Ниже — личный профиль каждого игрока на основе всех ходов.</p>' +
    '<div class="results">';
  session.state!.players.forEach(function (p, i) {
    html +=
      '<div class="result" style="border-left-color:' +
      PLAYER_COLORS[i] +
      '"><b>' +
      escapeHtml(p.name) +
      "</b> · 💰 <b>" +
      p.money +
      "</b> · ⚖️ " +
      p.risk +
      " · ходов " +
      Math.min(p.turn, session.state!.maxTurns) +
      "</div>";
  });
  html += '</div><div id="profileArea"><p>🎩 Ведущий читает игровые паттерны…</p></div>';
  showModal(html, []);

  const area = $("profileArea");
  let profiles = "";
  for (let i = 0; i < session.state!.players.length; i++) {
    const p = session.state!.players[i];
    const prof = await ARIS.fullProfile(p);
    profiles += '<h3 style="color:' + PLAYER_COLORS[i] + ';margin-top:18px;margin-bottom:6px">🎩 ' + escapeHtml(p.name) + "</h3>" + prof;
  }
  if (area) {
    area.innerHTML = profiles;
    const btn = document.createElement("button");
    btn.className = "primary";
    btn.textContent = "↺ В лобби";
    btn.style.marginTop = "18px";
    btn.onclick = function () {
      closeModal();
      reset();
    };
    const cm = currentModal;
    if (cm) cm.appendChild(btn);
  }
}

function setCardTheme(type: CardType): void {
  $("cardBody").className = "card " + type;
  $("cardDeck").className = "deck " + type;
}

function cardDelta(ch: { money: number; risk?: number; passiveDelta?: number; emergencyDelta?: number }): string {
  const parts: string[] = [];
  if (ch.money > 0) parts.push('<span class="delta pos">💰 +' + ch.money + "</span>");
  else if (ch.money < 0) parts.push('<span class="delta neg">💰 −' + -ch.money + "</span>");
  if (ch.passiveDelta) parts.push('<span class="delta pos">💸 пассив +' + ch.passiveDelta + "/круг</span>");
  if (ch.emergencyDelta) parts.push('<span class="delta pos">🛡️ подушка +' + ch.emergencyDelta + "</span>");
  if (ch.risk) parts.push('<span class="risk">⚖️ ' + (ch.risk > 0 ? "+" : "") + ch.risk + "</span>");
  return parts.join(" ");
}

async function showCard(type: CardType, card: Card): Promise<ChoiceRes> {
  const meta = CARD_META[type];
  const table = $("cardTable");
  const body = $("cardBody");
  const choices = $("cardChoices");
  const beliefBox = $("cardBelief");
  const footer = $("cardFooter");

  setCardTheme(type);
  $("cardIcon").textContent = meta.icon;
  $("cardType").textContent = meta.title;
  $("cardArt").textContent = type === "belief" ? "🧠" : card.art || meta.icon;
  $("cardTitle").textContent = type === "belief" ? "Закончи фразу" : card.title || meta.title;
  $("cardText").textContent = type === "belief" ? "«" + card.phrase + "»" : card.text || "";
  choices.innerHTML = "";
  beliefBox.classList.add("hidden");
  footer.textContent = "";
  table.classList.remove("hidden");
  body.classList.remove("dealt", "discard");
  Sound.playCardDeal();

  await sleep(50);
  body.classList.add("dealt");
  await sleep(650);

  const p = cur();
  const isExternal = p && p.isExternal;

  return new Promise<ChoiceRes>(function (resolve) {
    function finishChoice(ch: Choice, label: string): void {
      GameAPI.clearPending();
      closeCard();
      resolve({ choice: ch, helpUsed: label === "help" });
    }

    if (type === "belief") {
      beliefBox.classList.remove("hidden");
      if (isExternal) {
        footer.textContent = "🤖 Арис размышляет над своим ответом…";
        GameAPI.setPending({ type: "belief", phrase: card.phrase, resolve: resolve });
        return;
      }

      const inputEl = $<HTMLTextAreaElement>("beliefInput");
      inputEl.value = "";
      inputEl.style.borderColor = "";

      const submitBelief = function () {
        const raw = (inputEl.value || "").trim();
        if (raw.length < 3 || /^[^\p{L}\d]*$/u.test(raw)) {
          footer.innerHTML =
            '<span style="color:var(--neg);font-weight:600">⚠️ Пустой ответ не принимается. Напиши свою мысль словами!</span>';
          inputEl.style.borderColor = "var(--neg)";
          inputEl.focus();
          return;
        }
        inputEl.style.borderColor = "";
        closeCard();
        resolve({ answer: raw });
      };

      inputEl.oninput = function () {
        if (inputEl.value.trim().length >= 3) {
          inputEl.style.borderColor = "";
          footer.textContent = "Нажми «Ответить ✦» или клавишу Enter.";
        }
      };

      inputEl.onkeydown = function (e) {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          submitBelief();
        }
      };

      const ok = document.createElement("button");
      ok.className = "primary";
      ok.textContent = "Ответить ✦";
      ok.onclick = submitBelief;
      choices.appendChild(ok);
      footer.textContent = "Напиши первое, что приходит на ум (пустые ответы не принимаются).";
      inputEl.focus();
      return;
    }

    const opts =
      type === "expense" || type === "doodad"
        ? card.choices || [{ id: "pay", text: "Оплатить", money: card.money || 0, risk: 0, pattern: "expense" }]
        : card.choices;

    if (isExternal) {
      (opts || []).forEach(function (ch) {
        const b = document.createElement("div");
        b.className = "card-choice";
        b.setAttribute("role", "button");
        b.innerHTML = "<span>" + escapeHtml(ch.text) + "</span>" + cardDelta(ch);
        choices.appendChild(b);
      });
      footer.textContent = "🤖 Арис выбирает вариант…";
      GameAPI.setPending({
        type: "choice",
        cardType: type,
        title: card.title || meta.title,
        text: card.text || "",
        choices: opts || [],
        resolve: resolve,
      });
      return;
    }

    (opts || []).forEach(function (ch) {
      const b = document.createElement("div");
      b.className = "card-choice";
      b.setAttribute("role", "button");
      b.setAttribute("tabindex", "0");
      b.innerHTML = "<span>" + escapeHtml(ch.text) + "</span>" + cardDelta(ch);
      b.onclick = function () {
        finishChoice(ch, "");
      };
      b.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " ") finishChoice(ch, "");
      };
      choices.appendChild(b);
    });

    if (type !== "expense" && type !== "doodad") {
      const helpBtn = document.createElement("div");
      helpBtn.className = "card-choice host-help";
      helpBtn.setAttribute("role", "button");
      helpBtn.setAttribute("tabindex", "0");
      helpBtn.innerHTML = '<span>🎩 Совет Ведущего</span><span class="delta neg">💰 −2</span>';
      const onHelp = async function () {
        if (p.money < 2) {
          footer.textContent = "У тебя недостаточно монет для совета Ведущего.";
          return;
        }
        p.money -= 2;
        updateHud();
        save();
        const advice = ARIS.hostAdvice(type, card, p);
        footer.innerHTML =
          '<div class="host-advice-box">' +
          '<div class="host-advice-title">🎩 Разбор вариантов от Ведущего игры (-2 💰):</div>' +
          '<div class="host-advice-body">' +
          escapeHtml(advice).replace(/\n\n/g, "<br><br>").replace(/\n/g, "<br>") +
          "</div>" +
          "</div>";
      };
      helpBtn.onclick = onHelp;
      helpBtn.onkeydown = function (e) {
        if (e.key === "Enter" || e.key === " ") onHelp();
      };
      choices.appendChild(helpBtn);
      footer.textContent = "Выбери вариант или попроси совета Ведущего (-2 монеты).";
    } else {
      footer.textContent = "Неожиданные траты случаются с каждым.";
    }
  });
}

async function closeCard(): Promise<void> {
  const body = $("cardBody");
  body.classList.remove("dealt");
  body.classList.add("discard");
  await sleep(450);
  $("cardTable").classList.add("hidden");
  body.classList.remove("discard");
}

function showHelp(): void {
  showModal(
    '<span class="celltag" style="background:#1e3a5f">❓ Помощь</span>' +
      "<h2>Как играть</h2>" +
      '<div class="help-section"><h3>🎯 Цель</h3><p>Пройди игровое поле, принимая финансовые решения. Покупай мечты, инвестируй, откладывай и не обанкротись. В конце Ведущий даст персональный разбор.</p></div>' +
      '<div class="help-section"><h3>🎲 Ход</h3><p>Нажми на кубик, чтобы бросить его. Фишка передвинется на выпавшее число клеток. Когда падаешь на клетку — читаешь карточку и выбираешь вариант.</p></div>' +
      '<div class="help-section"><h3>💸 Пассивный доход и Подушка</h3><p>Инвестиции приносят пассивный доход при каждом проходе через СТАРТ. Резервный фонд (подушка) автоматически закрывает долги и спасает от банкротства.</p></div>' +
      '<div class="help-section"><h3>🌤️ Циклы рынка</h3><p>Состояние рынка меняется по ходу игры: экономический бум увеличивает доходы, кризис проверяет подушку, а технологический прорыв усиливает пассивный доход.</p></div>' +
      '<div class="help-section"><h3>🌟 Мечты</h3><p>На клетках «Мечта» можно купить финальную цель. Всего 12 мечт в 4 позициях: от 50 до 300 монет. Купленные мечты приносят победные очки и отражаются в профиле.</p></div>' +
      '<div class="help-section"><h3>🎩 Совет Ведущего</h3><p>На выборных карточках можно заплатить 2 монеты за персональный совет Ведущего. Он анализирует твои паттерны и текущую ситуацию.</p></div>' +
      '<div class="help-section"><h3>💬 Рефлексия</h3><p>После каждого решения Ведущий задаёт вопрос. Честный ответ помогает построить точный профиль. За развёрнутый свой ответ даётся +1 монета.</p></div>' +
      '<div class="help-section"><h3>🏁 Конец игры</h3><p>Игра заканчивается, когда все игроки завершили 10 ходов или обанкротились. Ведущий выдаёт итоговый профиль каждого.</p></div>',
    [
      {
        html: "🎓 Обучающий тур",
        cls: "ghost",
        fn: function () {
          closeModal();
          Onboarding.start(0);
        },
      },
      { text: "Понятно", cls: "primary", fn: function () {} },
    ],
  );
}

function showCellInfo(i: number): void {
  const cell = GAME_DATA.board[i];
  const meta = CELL_META[cell.type];
  showModal(
    '<span class="celltag" style="background:' +
      meta.color +
      '">' +
      meta.icon +
      " " +
      meta.title +
      "</span>" +
      "<h2>" +
      escapeHtml(cell.name) +
      "</h2>" +
      "<p>" +
      escapeHtml(CELL_INFO[cell.type]) +
      "</p>",
    [{ text: "Закрыть", cls: "ghost", fn: function () {} }],
  );
}

function addLog(entry: LogEntry): void {
  const st = session.state!;
  st.seq = (st.seq || 0) + 1;
  entry.seq = st.seq;
  entry.player = cur().id;
  cur().log.push(entry);
  renderLog();
}

function renderLog(): void {
  const list = $("logList");
  list.innerHTML = "";
  const all: LogEntry[] = [];
  session.state!.players.forEach(function (p, i) {
    p.log.forEach(function (e) {
      all.push(Object.assign({}, e, { _pIdx: i, _pName: p.name }));
    });
  });
  all.sort(function (a, b) {
    return (b.seq || 0) - (a.seq || 0);
  });
  all.forEach(function (e) {
    const meta = CELL_META[e.cell as keyof typeof CELL_META] || CELL_META.opportunity;
    const moneyTxt =
      e.moneyDelta > 0 ? '<b class="pos">+' + e.moneyDelta + "</b>" : e.moneyDelta < 0 ? '<b class="neg">−' + -e.moneyDelta + "</b>" : "";
    const riskTxt = e.riskDelta ? " · риск " + (e.riskDelta > 0 ? "+" : "") + e.riskDelta : "";
    const el = document.createElement("div");
    el.className = "logitem";
    el.style.borderLeftColor = PLAYER_COLORS[e._pIdx || 0];
    el.innerHTML =
      '<div><span class="ltag" style="background:' +
      PLAYER_COLORS[e._pIdx || 0] +
      '">' +
      escapeHtml(e._pName || "") +
      "</span> " +
      meta.icon +
      " " +
      escapeHtml(e.cardText) +
      "</div>" +
      '<div class="meta">→ ' +
      escapeHtml(e.choiceText || "") +
      " " +
      moneyTxt +
      riskTxt +
      (e.answer ? " · «" + escapeHtml(shortStr(e.answer, 60)) + "»" : "") +
      "</div>";
    list.appendChild(el);
  });
}

function updateHud(): void {
  const p = cur();
  $("money").textContent = String(p.money);
  $("money").style.color = p.money < 0 ? "#f87171" : "#4ade80";
  $("risk").textContent = String(p.risk);
  const passEl = $("passiveIncome");
  if (passEl) passEl.textContent = `+${p.passiveIncome || 0}`;
  const emEl = $("emergencyFund");
  if (emEl) emEl.textContent = String(p.emergencyFund || 0);
  const t = $("turnName");
  t.textContent = (p.avatar ? p.avatar + " " : "") + p.name;
  t.style.color = PLAYER_COLORS[session.state!.current];
  $("turn").textContent = String(Math.min(p.turn, session.state!.maxTurns));
  $("maxTurns").textContent = String(session.state!.maxTurns);

  const roundNum = Math.max(
    1,
    Math.floor((session.state?.players.reduce((sum, pl) => sum + pl.turn, 0) || 0) / (session.state?.players.length || 1)) + 1,
  );
  const cycle = getMarketCycle(roundNum);
  const badge = $("marketWeatherBadge");
  const desc = $("marketWeatherDesc");
  if (badge && desc) {
    badge.innerHTML = `<span class="market-weather-emoji">${cycle.emoji}</span> <span class="market-weather-name" style="color:${cycle.color}">${cycle.name}</span>`;
    desc.textContent = cycle.description;
  }

  const shelf = $("dreamShelf");
  if (shelf) {
    if (p.dreams && p.dreams.length) {
      shelf.innerHTML = p.dreams
        .map((d) => `<span class="dream-badge" title="${escapeHtml(d.title)} (${d.price} 💰)">${d.art}</span>`)
        .join("");
    } else {
      shelf.innerHTML = '<span class="empty-hint">—</span>';
    }
  }
}

function updatePlayerStrip(): void {
  const strip = $("playerStrip");
  strip.innerHTML = "";
  session.state!.players.forEach(function (p, i) {
    const el = document.createElement("div");
    el.className = "pchip" + (i === session.state!.current ? " active" : "") + (p.finished ? " done" : "");
    el.style.borderColor = PLAYER_COLORS[i];
    el.innerHTML =
      '<span class="dot" style="background:' +
      PLAYER_COLORS[i] +
      '"></span>' +
      (p.avatar ? p.avatar + " " : "") +
      escapeHtml(p.name) +
      " <b>💰" +
      p.money +
      "</b>" +
      (p.finished ? " 🏁" : "");
    strip.appendChild(el);
  });
}

function updateBadge(): void {
  const el = $("arisStatus");
  el.textContent = "🟢 Ведущий-коуч активен";
  el.className = "badge on";
}

function updateSoundButton(): void {
  const btn = $("soundToggleBtn");
  if (btn) {
    btn.textContent = Sound.isMuted() ? "🔇 Звук: Выкл" : "🔊 Звук: Вкл";
  }
}

function updateBgmButton(): void {
  const btn = $("bgmToggleBtn");
  if (btn) {
    btn.textContent = Sound.isBgmEnabled() ? "🎵 Музыка: Вкл" : "🔇 Музыка: Выкл";
    if (Sound.isBgmEnabled()) {
      btn.classList.remove("off");
    } else {
      btn.classList.add("off");
    }
  }
}

export function initGame(): void {
  setRollDice(function () {
    rollDice();
  });
  $("diceBtn").onclick = function () {
    rollDice();
  };
  const diceEl = $("dice");
  diceEl.onclick = function () {
    if (session.busy || session.state!.finished || !session.state) return;
    rollDice();
  };
  diceEl.addEventListener(
    "touchstart",
    function (e) {
      if (session.busy || session.state!.finished || !session.state) return;
      e.preventDefault();
      rollDice();
    },
    { passive: false },
  );

  const soundBtn = $("soundToggleBtn");
  if (soundBtn) {
    soundBtn.onclick = function () {
      Sound.toggleMute();
      updateSoundButton();
      updateBgmButton();
      if (!Sound.isMuted()) Sound.playClick();
    };
    updateSoundButton();
  }

  const bgmBtn = $("bgmToggleBtn");
  if (bgmBtn) {
    bgmBtn.onclick = function () {
      Sound.toggleBgm();
      updateBgmButton();
      if (!Sound.isMuted()) Sound.playClick();
    };
    updateBgmButton();
  }

  const tryStartAudio = function () {
    if (Sound.isBgmEnabled() && !Sound.isMuted() && !Sound.isBgmPlaying()) {
      Sound.startBgm();
    }
  };
  window.addEventListener("click", tryStartAudio, { once: true });
  window.addEventListener("keydown", tryStartAudio, { once: true });
  window.addEventListener("touchstart", tryStartAudio, { once: true });

  $("resetBtn").onclick = function () {
    if (confirm("Вернуться в лобби? Текущая партия будет потеряна.")) reset();
  };
  $("helpBtn").onclick = showHelp;
  updateBadge();
  if (load()) {
    renderBoard();
    renderTokens();
    updateHud();
    updatePlayerStrip();
    renderLog();
    showTurnBanner();
  } else {
    showLobby(startGame);
  }
}
