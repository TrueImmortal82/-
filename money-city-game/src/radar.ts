import type { Player } from "./types";
import { ARIS } from "./coach";

export interface RadarScores {
  risk: number; // 0..100
  savings: number; // 0..100
  growth: number; // 0..100
  generosity: number; // 0..100
  awareness: number; // 0..100
}

export interface RadarAxis {
  key: keyof RadarScores;
  label: string;
  emoji: string;
}

export const RADAR_AXES: RadarAxis[] = [
  { key: "risk", label: "Смелость / Риск", emoji: "🎲" },
  { key: "growth", label: "Инвестиции и Рост", emoji: "📈" },
  { key: "savings", label: "Накопления и Подушка", emoji: "🛡️" },
  { key: "generosity", label: "Щедрость и Экология", emoji: "🤝" },
  { key: "awareness", label: "Осознанность", emoji: "🧠" },
];

/**
 * Рассчитывает 5 сбалансированных метрик от 0 до 100 для построения радар-диаграммы.
 */
export function calculateRadarScores(p: Player): RadarScores {
  const m = ARIS.metrics(p);
  const opps = Math.max(1, m.opportunities);

  // 1. Смелость к риску: баланс рисковых выборов и итогового риска
  let riskScore = 30 + (m.riskful / opps) * 50 + (p.risk > 0 ? Math.min(30, p.risk * 5) : -20);
  if (m.safe / opps > 0.6) riskScore -= 20;

  // 2. Инвестиции и Рост: инвестиции, образование, купленные мечты
  const dreamsCount = (p.dreams || []).length;
  const growthScore = 20 + m.invest * 15 + m.education * 25 + dreamsCount * 15;

  // 3. Накопления и Подушка: сбережения, итоговый капитал
  let savingsScore = 30 + m.save * 20 - m.spend * 15;
  if (p.money >= 150) savingsScore += 30;
  else if (p.money >= 80) savingsScore += 15;
  else if (p.money < 0) savingsScore -= 30;

  // 4. Щедрость и экология: помощь, благотворительность, конструктивные выборы
  const generosityScore = 35 + m.give * 30;

  // 5. Осознанность: длина и глубина ответов рефлексии и убеждений
  let awarenessScore = 40;
  const beliefLen = (m.beliefAnswers || []).reduce((acc, ans) => acc + ans.trim().length, 0);
  if (beliefLen > 60) awarenessScore += 30;
  else if (beliefLen > 20) awarenessScore += 15;

  const logsWithAnswers = (p.log || []).filter((l) => l.answer && l.answer.length > 5).length;
  awarenessScore += Math.min(30, logsWithAnswers * 8);

  const clamp = (v: number) => Math.round(Math.max(10, Math.min(100, v)));

  return {
    risk: clamp(riskScore),
    growth: clamp(growthScore),
    savings: clamp(savingsScore),
    generosity: clamp(generosityScore),
    awareness: clamp(awarenessScore),
  };
}

/**
 * Генерирует чистый SVG-код круговой радар-диаграммы (Spider Chart).
 */
export function generateRadarSvg(scores: RadarScores, size = 260): string {
  const center = size / 2;
  const radius = center - 38;
  const axes = RADAR_AXES;
  const totalAxes = axes.length;
  const angleStep = (Math.PI * 2) / totalAxes;
  // Начинаем сверху (-PI / 2)
  const startAngle = -Math.PI / 2;

  // 1. Концентрические круги/многоугольники сетки (20%, 40%, 60%, 80%, 100%)
  const levels = [0.2, 0.4, 0.6, 0.8, 1.0];
  let gridSvg = "";

  levels.forEach((level) => {
    const points: string[] = [];
    for (let i = 0; i < totalAxes; i++) {
      const angle = startAngle + i * angleStep;
      const x = center + radius * level * Math.cos(angle);
      const y = center + radius * level * Math.sin(angle);
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
    gridSvg += `<polygon points="${points.join(" ")}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>`;
  });

  // 2. Оси от центра к вершинам
  let axesSvg = "";
  let labelsSvg = "";

  for (let i = 0; i < totalAxes; i++) {
    const angle = startAngle + i * angleStep;
    const xMax = center + radius * Math.cos(angle);
    const yMax = center + radius * Math.sin(angle);
    axesSvg += `<line x1="${center}" y1="${center}" x2="${xMax.toFixed(1)}" y2="${yMax.toFixed(1)}" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>`;

    // Позиционирование меток
    const labelRadius = radius + 20;
    const lx = center + labelRadius * Math.cos(angle);
    const ly = center + labelRadius * Math.sin(angle);
    const axis = axes[i];
    const scoreVal = scores[axis.key];

    let textAnchor = "middle";
    if (Math.abs(Math.cos(angle)) > 0.3) {
      textAnchor = Math.cos(angle) > 0 ? "start" : "end";
    }

    labelsSvg += `
      <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${textAnchor}" fill="#9aa3af" font-size="11" font-family="sans-serif">
        ${axis.emoji} ${scoreVal}%
      </text>
    `;
  }

  // 3. Полигон значений игрока
  const valuePoints: string[] = [];
  let dotsSvg = "";

  for (let i = 0; i < totalAxes; i++) {
    const angle = startAngle + i * angleStep;
    const axis = axes[i];
    const val = scores[axis.key] / 100;
    const vx = center + radius * val * Math.cos(angle);
    const vy = center + radius * val * Math.sin(angle);
    valuePoints.push(`${vx.toFixed(1)},${vy.toFixed(1)}`);

    dotsSvg += `<circle cx="${vx.toFixed(1)}" cy="${vy.toFixed(1)}" r="4" fill="#38bdf8" stroke="#0e1116" stroke-width="1.5"/>`;
  }

  const polygonPointsStr = valuePoints.join(" ");

  return `
    <div class="radar-chart-wrap">
      <svg viewBox="0 0 ${size} ${size}" class="radar-svg">
        <defs>
          <radialGradient id="radarFillGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="#2563eb" stop-opacity="0.15"/>
          </radialGradient>
        </defs>
        ${gridSvg}
        ${axesSvg}
        <polygon points="${polygonPointsStr}" fill="url(#radarFillGrad)" stroke="#38bdf8" stroke-width="2"/>
        ${dotsSvg}
        ${labelsSvg}
      </svg>
    </div>
  `;
}
