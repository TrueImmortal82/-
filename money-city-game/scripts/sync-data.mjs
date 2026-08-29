import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Генерирует src/data.ts из исходного data.js (legacy-файл).
 * Контент колод переносится один в один, чтобы не потерять ни одной карточки.
 */
const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const candidates = [resolve(root, "legacy", "data.js"), resolve(root, "data.js")];
const srcPath = candidates.find((p) => existsSync(p));
if (!srcPath) {
  console.error("data.js not found (looked in legacy/ and project root)");
  process.exit(1);
}
const src = readFileSync(srcPath, "utf8");
const match = src.match(/^\s*const\s+GAME_DATA\s*=\s*([\s\S]*?);\s*$/m);
if (!match) {
  console.error("GAME_DATA not found in data.js");
  process.exit(1);
}

const constants = `
export const CELL_META: Record<CellType, { icon: string; color: string; title: string }> = {
  start: { icon: "🏁", color: "#4caf50", title: "Старт" },
  opportunity: { icon: "💡", color: "#2196f3", title: "Возможность" },
  expense: { icon: "💸", color: "#f44336", title: "Расходы" },
  belief: { icon: "🧠", color: "#9c27b0", title: "Убеждение" },
  investment: { icon: "📈", color: "#ff9800", title: "Инвестиция" },
  gift: { icon: "🎁", color: "#00bcd4", title: "Подарок судьбы" },
  market: { icon: "📊", color: "#e91e63", title: "Рынок" },
  dream: { icon: "🌟", color: "#ffd700", title: "Мечта" },
  doodad: { icon: "🛍️", color: "#795548", title: "Безделушка" },
  challenge: { icon: "🔥", color: "#ff5722", title: "Вызов" },
};

export const CELL_INFO: Record<CellType, string> = {
  start: "Вставая на СТАРТ, ты получаешь зарплату.",
  opportunity: "Карточка возможности: выбор повлияет на деньги и риск.",
  expense: "Обязательная трата. Смотри, хватит ли подушки.",
  belief: "Честно закончи фразу — первым, что придёт в голову.",
  investment: "Куда вложить деньги?",
  gift: "Внезапные деньги. Что ты с ними сделаешь?",
  market: "Рыночное событие влияет на твои активы и выбор.",
  dream: "Здесь можно купить финальную мечту. Если не хватает денег — ты банкрот.",
  doodad: "Импульсная трата. Стоит ли она своих денег?",
  challenge: "Сложная ситуация: деньги, время, отношения, риск.",
};

export const PLAYER_COLORS = ["#f59e0b", "#38bdf8", "#f472b6", "#a3e635"];
export const DICE_FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];

export const CARD_META: Record<string, { icon: string; title: string; color: string }> = {
  expense: { icon: "💸", title: "Расходы", color: "#f87171" },
  opportunity: { icon: "🚀", title: "Возможность", color: "#38bdf8" },
  investment: { icon: "📈", title: "Инвестиция", color: "#60a5fa" },
  gift: { icon: "🎁", title: "Подарок судьбы", color: "#a3e635" },
  belief: { icon: "🧠", title: "Убеждение", color: "#c084fc" },
  market: { icon: "📊", title: "Рынок", color: "#f472b6" },
  dream: { icon: "🌟", title: "Мечта", color: "#a78bfa" },
  doodad: { icon: "🛍️", title: "Безделушка", color: "#a8a29e" },
  challenge: { icon: "🔥", title: "Вызов", color: "#fb923c" },
};
`;

const out = `import type { CellType, GameData } from "./types";

export const GAME_DATA: GameData = ${match[1].trim().replace(/;\s*$/, "")};

${constants}`;

writeFileSync(resolve(root, "src", "data.ts"), out, { encoding: "utf8" });
console.log("src/data.ts written from " + srcPath);
