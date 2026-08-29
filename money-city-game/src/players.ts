import { PLAYER_COLORS } from "./data";
import { closeModal, showModal } from "./ui";
import { $, escapeHtml } from "./utils";
import type { PlayerProfile, PlayerResult } from "./types";

const PLAYER_STORAGE = "aris_players";
const MAX_PLAYERS = 4;

export const AVATARS = ["🦊", "🦉", "🦁", "🦝", "🐱"];

const ARIS_REG: PlayerProfile = {
  id: "aris_external",
  name: "🤖 Арис",
  avatar: "🤖",
  isExternal: true,
  gamesPlayed: 0,
  bestMoney: 0,
  createdAt: 0,
};

/**
 * Реестр игроков: локальное хранилище профилей (результаты копятся между партиями).
 */
export const PlayerRegistry = {
  list(): PlayerProfile[] {
    let list: PlayerProfile[];
    try {
      list = JSON.parse(localStorage.getItem(PLAYER_STORAGE) || "[]");
    } catch {
      list = [];
    }
    // Убедимся, что Арис есть в списке как полноценный игрок
    const hasAris = list.some(function (p) {
      return p.id === ARIS_REG.id;
    });
    if (!hasAris) {
      list.push(Object.assign({}, ARIS_REG));
      this.save(list);
    }
    return list;
  },

  save(list: PlayerProfile[]): void {
    localStorage.setItem(PLAYER_STORAGE, JSON.stringify(list));
  },

  add(name: string, avatar?: string): PlayerProfile {
    const list = this.list();
    const cleanName = (name || "").trim();
    const existing = list.find(function (x) {
      return x.name.toLowerCase() === cleanName.toLowerCase();
    });
    if (existing) {
      if (avatar) existing.avatar = avatar;
      this.save(list);
      return existing;
    }
    const chosenAvatar = avatar || AVATARS[list.length % AVATARS.length];
    const p: PlayerProfile = {
      id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: cleanName,
      avatar: chosenAvatar,
      gamesPlayed: 0,
      bestMoney: 0,
      createdAt: Date.now(),
    };
    list.push(p);
    this.save(list);
    return p;
  },

  remove(id: string): void {
    this.save(
      this.list().filter(function (p) {
        return p.id !== id;
      }),
    );
  },

  updateStats(results: PlayerResult[]): void {
    const list = this.list();
    (results || []).forEach(function (r) {
      const p = list.find(function (x) {
        return x.id === r.id;
      });
      if (p) {
        p.gamesPlayed++;
        if (r.money > p.bestMoney) p.bestMoney = r.money;
      }
    });
    this.save(list);
  },
};

function updateLobbyStart(selected: string[]): void {
  const btn = $<HTMLButtonElement>("lobbyStart");
  const status = $("lobbyStatus");
  btn.disabled = selected.length === 0;
  btn.textContent = "▶ Начать игру" + (selected.length ? " (" + selected.length + " " + (selected.length === 1 ? "игрок" : selected.length < 5 ? "игрока" : "игроков") + ")" : "");
  if (status) {
    if (selected.length === 0) {
      status.className = "lobby-status warn";
      status.textContent = "💡 Выберите хотя бы 1 игрока из списка ниже или добавьте нового.";
    } else {
      status.className = "lobby-status";
      status.textContent = "🟢 Выбрано для партии: " + selected.length + " из " + MAX_PLAYERS + " участников.";
    }
  }
}

function renderLobbyList(selected: string[]): void {
  const box = $("lobbyList");
  if (!box) return;
  box.innerHTML = "";
  const players = PlayerRegistry.list();
  if (!players.length) {
    box.innerHTML = '<p class="hint">Игроков пока нет — введите имя и нажмите «➕ Добавить игрока».</p>';
    return;
  }
  players.forEach(function (p, idx) {
    const isSelected = selected.indexOf(p.id) !== -1;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "playerCard" + (isSelected ? " on" : "");
    const dot = '<span class="dot" style="background:' + PLAYER_COLORS[idx % PLAYER_COLORS.length] + '"></span>';
    const av = `<span class="player-avatar">${p.avatar || "👤"}</span>`;
    const tag = `<span class="player-select-badge">${isSelected ? "✅ В игре" : "Выбрать"}</span>`;
    btn.innerHTML =
      dot +
      av +
      '<div class="player-info-text"><b>' +
      escapeHtml(p.name) +
      "</b><br><small>партий: " +
      p.gamesPlayed +
      " · рекорд: 💰" +
      p.bestMoney +
      "</small></div>" +
      tag;

    btn.onclick = function () {
      const i = selected.indexOf(p.id);
      if (i !== -1) {
        selected.splice(i, 1);
      } else if (selected.length < MAX_PLAYERS) {
        selected.push(p.id);
      } else {
        const status = $("lobbyStatus");
        if (status) {
          status.className = "lobby-status warn";
          status.textContent = `⚠️ Максимум ${MAX_PLAYERS} игрока. Снимите выбор с другого участника.`;
        }
        return;
      }
      renderLobbyList(selected);
      updateLobbyStart(selected);
    };

    // Удалять можно только если это не единственный игрок
    if (p.id !== ARIS_REG.id) {
      const rm = document.createElement("button");
      rm.type = "button";
      rm.className = "rmPlayer";
      rm.textContent = "✕";
      rm.title = "Удалить игрока";
      rm.onclick = function (e) {
        e.stopPropagation();
        if (confirm("Удалить игрока «" + p.name + "» из списка?")) {
          PlayerRegistry.remove(p.id);
          const i = selected.indexOf(p.id);
          if (i !== -1) selected.splice(i, 1);
          renderLobbyList(selected);
          updateLobbyStart(selected);
        }
      };
      btn.appendChild(rm);
    }
    box.appendChild(btn);
  });
}

/**
 * Экран выбора игроков. Кнопка «Начать игру» вызывает переданный движок.
 */
export function showLobby(startGame: (chosen: PlayerProfile[]) => void): void {
  const selected: string[] = [];
  let selectedAvatar = AVATARS[0];

  const avatarChips = AVATARS.map(
    (av, idx) => `<button type="button" class="avatar-chip${idx === 0 ? " on" : ""}" data-av="${av}">${av}</button>`,
  ).join("");

  showModal(
    '<span class="celltag" style="background:#0e4f57">🎭 Лобби игроков</span>' +
      "<h2>Город возможностей</h2>" +
      '<p class="hint">Выберите от 1 до 4 участников партии. Игроки ходят по очереди за одним экраном. 🎩 <b>Ведущий игры</b> даёт психологический разбор и советы, а 🤖 <b>Арис</b> — виртуальный ИИ-игрок.</p>' +
      '<div id="lobbyStatus" class="lobby-status">💡 Выберите хотя бы 1 игрока или добавьте нового.</div>' +
      '<div class="lobby-section-title">Список участников (нажмите, чтобы выбрать):</div>' +
      '<div id="lobbyList"></div>' +
      '<div class="lobby-section-title">Добавить нового игрока:</div>' +
      `<div class="avatar-picker-wrap"><span class="hint">Аватар:</span> <div id="avatarChips" class="avatar-chips">${avatarChips}</div></div>` +
      '<div class="lobbyAdd">' +
      '<input id="playerName" maxlength="20" placeholder="Имя игрока (например, Анна)...">' +
      '<button id="addPlayerBtn" type="button">➕ Добавить</button>' +
      "</div>" +
      '<div class="quick-presets-wrap">' +
      '<span class="quick-preset-label">Быстро:</span>' +
      '<button type="button" class="quick-preset-btn" data-name="Игрок 1" data-av="🦊">+ Игрок 1</button>' +
      '<button type="button" class="quick-preset-btn" data-name="Игрок 2" data-av="🦉">+ Игрок 2</button>' +
      '<button type="button" class="quick-preset-btn" data-name="Друг" data-av="🦁">+ Друг</button>' +
      '<button type="button" class="quick-preset-btn" data-name="Гость" data-av="🦝">+ Гость</button>' +
      "</div>" +
      '<button id="lobbyStart" class="primary" type="button" disabled>▶ Начать игру</button>',
    [],
  );

  renderLobbyList(selected);
  updateLobbyStart(selected);

  // Обработчик выбора аватара
  const avatarButtons = document.querySelectorAll(".avatar-chip");
  avatarButtons.forEach((b) => {
    (b as HTMLElement).onclick = function () {
      avatarButtons.forEach((other) => other.classList.remove("on"));
      b.classList.add("on");
      selectedAvatar = b.getAttribute("data-av") || AVATARS[0];
    };
  });

  const nameInput = $<HTMLInputElement>("playerName");
  const addBtn = $<HTMLButtonElement>("addPlayerBtn");

  const addPlayer = function (customName?: string, customAvatar?: string) {
    let name = (customName || nameInput.value || "").trim();
    if (!name) {
      const humanCount = PlayerRegistry.list().filter((p) => !p.isExternal).length;
      name = `Игрок ${humanCount + 1}`;
    }
    const avatar = customAvatar || selectedAvatar;
    const reg = PlayerRegistry.add(name, avatar);

    if (selected.indexOf(reg.id) === -1) {
      if (selected.length < MAX_PLAYERS) {
        selected.push(reg.id);
      }
    }

    renderLobbyList(selected);
    updateLobbyStart(selected);
    nameInput.value = "";
    nameInput.focus();
  };

  addBtn.onclick = function () {
    addPlayer();
  };
  nameInput.onkeydown = function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      addPlayer();
    }
  };

  // Быстрые кнопки добавления
  const presetButtons = document.querySelectorAll(".quick-preset-btn");
  presetButtons.forEach((btn) => {
    (btn as HTMLElement).onclick = function () {
      const pName = btn.getAttribute("data-name") || "Игрок";
      const pAv = btn.getAttribute("data-av") || AVATARS[0];
      addPlayer(pName, pAv);
    };
  });

  $<HTMLButtonElement>("lobbyStart").onclick = function () {
    const fresh = PlayerRegistry.list();
    const chosen = fresh.filter(function (p) {
      return selected.indexOf(p.id) !== -1;
    });
    if (!chosen.length) return;
    closeModal();
    startGame(chosen);
  };
}
