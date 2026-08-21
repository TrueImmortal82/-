/**
 * Визуальные эффекты: всплывающие летающие цифры (floating numbers)
 * для сочной обратной связи при изменениях денег и риска.
 */

export type DeltaType = "pos" | "neg" | "risk" | "neutral";

export function showFloatingDelta(
  target: HTMLElement | { x: number; y: number },
  text: string,
  type: DeltaType = "pos",
): HTMLElement | null {
  if (typeof document === "undefined") return null;

  let x = 0;
  let y = 0;

  if ("getBoundingClientRect" in target && typeof target.getBoundingClientRect === "function") {
    const rect = target.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 3;
  } else if ("x" in target && "y" in target) {
    x = target.x;
    y = target.y;
  }

  // Добавляем легкое случайное смещение, чтобы несколько цифр не накладывались ровно друг на друга
  x += (Math.random() - 0.5) * 24;
  y += (Math.random() - 0.5) * 16;

  const el = document.createElement("div");
  el.className = `floating-delta ${type}`;
  el.textContent = text;
  el.style.left = `${Math.round(x)}px`;
  el.style.top = `${Math.round(y)}px`;

  document.body.appendChild(el);

  // Удаляем элемент после завершения CSS-анимации
  setTimeout(() => {
    if (el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }, 1200);

  return el;
}

export function showStatChanges(
  moneyDelta: number,
  riskDelta: number,
  target?: HTMLElement | null,
): void {
  const t = target || document.getElementById("money") || document.body;
  if (!t) return;

  let delay = 0;

  if (moneyDelta > 0) {
    setTimeout(() => {
      showFloatingDelta(t, `+${moneyDelta} 💰`, "pos");
    }, delay);
    delay += 180;
  } else if (moneyDelta < 0) {
    setTimeout(() => {
      showFloatingDelta(t, `${moneyDelta} 💰`, "neg");
    }, delay);
    delay += 180;
  }

  if (riskDelta > 0) {
    setTimeout(() => {
      showFloatingDelta(t, `+${riskDelta} ⚖️`, "risk");
    }, delay);
  } else if (riskDelta < 0) {
    setTimeout(() => {
      showFloatingDelta(t, `${riskDelta} ⚖️`, "neutral");
    }, delay);
  }
}
