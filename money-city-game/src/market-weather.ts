export interface MarketCycle {
  id: "growth" | "stable" | "crisis" | "innovation";
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  color: string;
  moneyMultiplier: number;
}

export const MARKET_CYCLES: MarketCycle[] = [
  {
    id: "stable",
    name: "Стабильный рынок",
    emoji: "🌤️",
    tagline: "Предсказуемые условия",
    description: "Рынок спокоен. Все возможности и расходы действуют в стандартном режиме.",
    color: "#38bdf8",
    moneyMultiplier: 1.0,
  },
  {
    id: "growth",
    name: "Экономический бум",
    emoji: "📈",
    tagline: "Время смелых инвестиций",
    description: "Доходы от инвестиций и подарков судьбы приносят на 20% больше прибыли!",
    color: "#4ade80",
    moneyMultiplier: 1.2,
  },
  {
    id: "crisis",
    name: "Рыночная коррекция",
    emoji: "🌪️",
    tagline: "Проверка подушки безопасности",
    description: "Неожиданные расходы возрастают на 15%. Время беречь капитал и опираться на резервы.",
    color: "#f87171",
    moneyMultiplier: 0.85,
  },
  {
    id: "innovation",
    name: "Технологический прорыв",
    emoji: "🚀",
    tagline: "Эра новых возможностей",
    description: "Вложения в образование и новые активы дают двойной импульс к пассивному доходу!",
    color: "#a78bfa",
    moneyMultiplier: 1.15,
  },
];

/**
 * Определяет текущее состояние рынка на основе номера общего раунда игры.
 */
export function getMarketCycle(roundNumber: number): MarketCycle {
  const index = Math.floor((roundNumber - 1) / 2) % MARKET_CYCLES.length;
  return MARKET_CYCLES[index];
}
