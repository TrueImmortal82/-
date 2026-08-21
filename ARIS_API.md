# API для подключения внешней Арис

Внешняя ИИ-игрок (Арис) может подключаться к игре двумя способами:

1. **Через глобальный объект `window.GameAPI`** — если скрипт Арис загружен на той же странице.
2. **Через `postMessage`** — если Арис работает во внешнем окне, iframe или браузерном расширении.

## Добавление Арис за стол

В лобби выберите «🎩 Арис» в списке игроков. У неё свой профиль наравне с другими участниками — сохраняются партии и лучший результат.

## Состояние игры

Арис получает объект состояния:

```json
{
  "status": "playing",
  "boardSize": 22,
  "currentIndex": 0,
  "currentPlayer": {
    "id": "aris_external",
    "name": "🎩 Арис",
    "isExternal": true,
    "money": 100,
    "risk": 0,
    "pos": 0,
    "turn": 0,
    "finished": false,
    "bankrupt": false
  },
  "players": [...],
  "pending": {
    "type": "choice",
    "cardType": "opportunity",
    "title": "Идея для онлайн-курса",
    "text": "...",
    "choices": [
      { "id": "course_yes", "text": "Записываю курс...", "money": 30, "risk": 1, "pattern": "education" }
    ]
  },
  "diceReady": false
}
```

Поле `pending` показывает, какое действие сейчас ждёт Арис:
- `"roll"` — бросок кубика.
- `"choice"` — выбор варианта на карточке.
- `"dream"` — покупка мечты.
- `"reflection"` — ответ на вопрос Ведущего.
- `"belief"` — закончить фразу (для клетки «Убеждение»).

## Команды от Арис

### Подключение
```js
window.GameAPI.connect("aris-token");
// или
window.postMessage({ action: "connect", token: "aris-token" }, "*");
```

### Получить состояние
```js
const state = window.GameAPI.getPublicState();
// или
window.postMessage({ action: "getState" }, "*");
```

### Бросить кубик
```js
window.GameAPI.rollDice();
// или
window.postMessage({ action: "rollDice" }, "*");
```

### Выбрать вариант
```js
window.GameAPI.choose("course_yes");
// или
window.postMessage({ action: "choose", choiceId: "course_yes" }, "*");
```

### Купить мечту
```js
window.GameAPI.buyDream("Автомобиль");
// или
window.postMessage({ action: "buyDream", dreamTitle: "Автомобиль" }, "*");
```

### Пропустить мечту
```js
window.GameAPI.skipDream();
// или
window.postMessage({ action: "skipDream" }, "*");
```

### Ответить на рефлексию
```js
window.GameAPI.reflect("Я выбрала так, потому что...");
// или
window.postMessage({ action: "reflect", text: "Я выбрала так, потому что..." }, "*");
```

## Пример внешнего агента

```js
const game = window.open("http://localhost:5173");

window.addEventListener("message", (e) => {
  if (e.data.type === "state") {
    const s = e.data.state;
    if (!s.pending) return;
    if (s.pending.type === "roll" && s.currentPlayer.isExternal) {
      game.postMessage({ action: "rollDice" }, "*");
    }
    if (s.pending.type === "choice") {
      const best = s.pending.choices[0];
      game.postMessage({ action: "choose", choiceId: best.id }, "*");
    }
    if (s.pending.type === "dream") {
      const affordable = s.pending.options.find((d) => d.price <= s.currentPlayer.money);
      if (affordable) {
        game.postMessage({ action: "buyDream", dreamTitle: affordable.title }, "*");
      } else {
        game.postMessage({ action: "skipDream" }, "*");
      }
    }
  }
});
```

## Примечания

- Арис может ходить только когда `currentPlayer.isExternal === true`.
- Если в pending уже есть действие, новые команды, кроме соответствующего ответа, будут отклонены.
- Игра сохраняет ходы Арис в лог и включает её в финальный профиль.
- Профиль Арис (количество игр, лучший результат) хранится в общем списке игроков.
