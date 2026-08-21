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
    const chosenAvatar = avatar || AVATARS[list.length % AVATARS.length];
    const p: PlayerProfile = {
      id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name,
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
  btn.disabled = selected.length === 0;
  btn.textContent = "▶ Начать игру" + (selected.length ? " (" + selected.length + ")" : "");
}

function renderLobbyList(players: PlayerProfile[], selected: string[]): void {
  const box = $("lobbyList");
  if (!box) return;
  box.innerHTML = "";
  if (!players.length) {
    box.innerHTML = '<p class="hint">Игроков пока нет — добавьте первого выше.</p>';
    return;
  }
  players.forEach(function (p) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "playerCard" + (selected.indexOf(p.id) !== -1 ? " on" : "");
    const dot = '<span class="dot" style="background:' + PLAYER_COLORS[players.indexOf(p) % PLAYER_COLORS.length] + '"></span>';
    const av = `<span class="player-avatar">${p.avatar || "👤"}</span>`;
    btn.innerHTML =
      dot +
      av +
      "<span><b>" +
      escapeHtml(p.name) +
      "</b><br><small>партий: " +
      p.gamesPlayed +
      " · рекорд: 💰" +
      p.bestMoney +
      "</small></span>";
    btn.onclick = function () {
      const i = selected.indexOf(p.id);
      if (i !== -1) selected.splice(i, 1);
      else if (selected.length < MAX_PLAYERS) selected.push(p.id);
      renderLobbyList(players, selected);
      updateLobbyStart(selected);
    };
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
        renderLobbyList(PlayerRegistry.list(), selected);
        updateLobbyStart(selected);
      }
    };
    btn.appendChild(rm);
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
    '<span class="celltag" style="background:#0e4f57">🎭 Игроки</span>' +
      "<h2>Город возможностей</h2>" +
      '<p class="hint">Выберите от 1 до 4 участников партии. Игроки ходят по очереди за одним экраном. 🎩 <b>Ведущий игры</b> анализирует решения и даёт советы, а 🤖 <b>Арис</b> — виртуальный ИИ-игрок со своей стратегией.</p>' +
      '<div id="lobbyList"></div>' +
      `<div class="avatar-picker-wrap"><span class="hint">Аватар:</span> <div id="avatarChips" class="avatar-chips">${avatarChips}</div></div>` +
      '<div class="lobbyAdd"><input id="playerName" maxlength="20" placeholder="Имя нового игрока"><button id="addPlayerBtn" class="ghost" type="button">Добавить</button></div>' +
      '<button id="lobbyStart" class="primary" type="button" disabled>▶ Начать игру</button>',
    [],
  );
  renderLobbyList(PlayerRegistry.list(), selected);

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
  const addPlayer = function () {
    const name = nameInput.value.trim();
    if (!name) return;
    const list = PlayerRegistry.list();
    let reg = list.find(function (x) {
      return x.name.toLowerCase() === name.toLowerCase();
    });
    if (!reg) reg = PlayerRegistry.add(name, selectedAvatar);
    if (selected.indexOf(reg.id) === -1 && selected.length < MAX_PLAYERS) selected.push(reg.id);
    renderLobbyList(PlayerRegistry.list(), selected);
    updateLobbyStart(selected);
    nameInput.value = "";
  };
  addBtn.onclick = addPlayer;
  nameInput.onkeydown = function (e) {
    if (e.key === "Enter") addPlayer();
  };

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
