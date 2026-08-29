/** Утилиты и DOM-хелперы, не зависящие от игровой логики. */

export function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error("Элемент #" + id + " не найден");
  return el as T;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function escapeHtml(value: unknown): string {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function cut(value: unknown, n: number): string {
  const s = String(value);
  return s.length > n ? s.slice(0, n) + "…" : s;
}

export function shortStr(value: unknown, n: number): string {
  return cut(value, n);
}

export function fmtDelta(n: number): string {
  if (n > 0) return "💰 +" + n;
  if (n < 0) return "💰 −" + -n;
  return "";
}

/** Перемешать массив на месте (Fisher–Yates). */
export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = arr[i];
    arr[i] = arr[j];
    arr[j] = t;
  }
  return arr;
}
