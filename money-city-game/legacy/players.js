"use strict";

const PLAYER_STORAGE = "aris_players";
const MAX_PLAYERS = 4;

const ARIS_REG = { id: "aris_external", name: "🎩 Арис", isExternal: true, gamesPlayed: 0, bestMoney: 0, createdAt: 0 };

const PlayerRegistry = {
  list() {
    let list;
    try { list = JSON.parse(localStorage.getItem(PLAYER_STORAGE) || "[]"); }
    catch (e) { list = []; }
    // Убедимся, что Арис есть в списке как полноценный игрок
    const hasAris = list.some(function (p) { return p.id === ARIS_REG.id; });
    if (!hasAris) {
      list.push(Object.assign({}, ARIS_REG));
      this.save(list);
    }
    return list;
  },
  save(list) { localStorage.setItem(PLAYER_STORAGE, JSON.stringify(list)); },
  add(name) {
    const list = this.list();
    const p = {
      id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: name,
      gamesPlayed: 0,
      bestMoney: 0,
      createdAt: Date.now()
    };
    list.push(p);
    this.save(list);
    return p;
  },
  remove(id) { this.save(this.list().filter(function (p) { return p.id !== id; })); },
  updateStats(results) {
    const list = this.list();
    (results || []).forEach(function (r) {
      const p = list.find(function (x) { return x.id === r.id; });
      if (p) {
        p.gamesPlayed++;
        if (r.money > p.bestMoney) p.bestMoney = r.money;
      }
    });
    this.save(list);
  }
};

function renderLobbyList(players, selected) {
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
    btn.innerHTML = dot +
      "<span><b>" + escapeHtml(p.name) + "</b><br><small>партий: " + p.gamesPlayed + " · рекорд: 💰" + p.bestMoney + "</small></span>";
    btn.onclick = function () {
      const i = selected.indexOf(p.id);
      if (i !== -1) selected.splice(i, 1);
      else if (selected.length < MAX_PLAYERS) selected.push(p.id);
      renderLobbyList(players, selected);
      $("lobbyStart").disabled = selected.length === 0;
      $("lobbyStart").textContent = "▶ Начать игру" + (selected.length ? " (" + selected.length + ")" : "");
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
        $("lobbyStart").disabled = selected.length === 0;
        $("lobbyStart").textContent = "▶ Начать игру" + (selected.length ? " (" + selected.length + ")" : "");
      }
    };
    btn.appendChild(rm);
    box.appendChild(btn);
  });
}

function showLobby() {
  const selected = [];
  showModal(
    '<span class="celltag" style="background:#0e4f57">🎭 Игроки</span>' +
    "<h2>Город возможностей</h2>" +
    '<p class="hint">Выберите от 1 до 4 игроков. Ходить будете по очереди за одним устройством. Результаты копятся в профиле каждого игрока. 🎩 Арис — внешняя ИИ-игрок, у неё свой профиль.</p>' +
    '<div id="lobbyList"></div>' +
    '<div class="lobbyAdd"><input id="playerName" maxlength="20" placeholder="Имя нового игрока"><button id="addPlayerBtn" class="ghost" type="button">Добавить</button></div>' +
    '<button id="lobbyStart" class="primary" type="button" disabled>▶ Начать игру</button>',
    []
  );
  renderLobbyList(PlayerRegistry.list(), selected);

  const nameInput = $("playerName");
  const addBtn = $("addPlayerBtn");
  addBtn.onclick = function () {
    const name = nameInput.value.trim();
    if (!name) return;
    const list = PlayerRegistry.list();
    let reg = list.find(function (x) { return x.name.toLowerCase() === name.toLowerCase(); });
    if (!reg) reg = PlayerRegistry.add(name);
    if (selected.indexOf(reg.id) === -1 && selected.length < MAX_PLAYERS) selected.push(reg.id);
    renderLobbyList(PlayerRegistry.list(), selected);
    updateLobbyStart(selected);
    nameInput.value = "";
  };
  nameInput.onkeydown = function (e) { if (e.key === "Enter") addBtn.onclick(); };

  $("lobbyStart").onclick = function () {
    const fresh = PlayerRegistry.list();
    const chosen = fresh.filter(function (p) { return selected.indexOf(p.id) !== -1; });
    if (!chosen.length) return;
    closeModal();
    startGame(chosen);
  };
}

function updateLobbyStart(selected) {
  $("lobbyStart").disabled = selected.length === 0;
  $("lobbyStart").textContent = "▶ Начать игру" + (selected.length ? " (" + selected.length + ")" : "");
}
