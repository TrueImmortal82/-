import { showModal, closeModal } from "./ui";
import { Sound } from "./audio";

const ONBOARDING_STORAGE_KEY = "aris_onboarding_completed";

export interface OnboardingStep {
  title: string;
  emoji: string;
  tag: string;
  content: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    title: "Добро пожаловать в Город возможностей!",
    emoji: "🏙️",
    tag: "Цель игры",
    content: `
      <p>Здесь вы научитесь управлять финансами через живой игровой опыт: от первого заработка до создания пассивного дохода и покупки заветных мечт.</p>
      <p>Каждое ваше решение отражает ваши реальные финансовые паттерны и привычки.</p>
    `,
  },
  {
    title: "Бросайте кубик и исследуйте секторы",
    emoji: "🎲",
    tag: "Игровое поле",
    content: `
      <p>Перемещайтесь по секторам города:</p>
      <ul>
        <li><b>💡 Возможности & Инвестиции</b> — точки для роста капитала.</li>
        <li><b>🎁 Подарки судьбы</b> — неожиданные доходы и проверка привычек.</li>
        <li><b>🌟 Мечты</b> — главные жизненные ориентиры и цели.</li>
        <li><b>💸 Расходы & Безделушки</b> — жизненные траты, требующие подушки.</li>
      </ul>
    `,
  },
  {
    title: "Пассивный доход и Подушка безопасности",
    emoji: "🛡️",
    tag: "Ключевые механики",
    content: `
      <p><b>💸 Пассивный доход</b> — активы приносят дополнительную прибыль каждый раз при прохождении клетки <b>СТАРТ</b>.</p>
      <p><b>🛡️ Подушка безопасности</b> — резервный фонд, который автоматически спасёт вас от банкротства при неожиданных расходах.</p>
    `,
  },
  {
    title: "Ведущий-коуч и Финансовые архетипы",
    emoji: "🎩",
    tag: "Анализ и Коучинг",
    content: `
      <p><b>🎩 Ведущий игры</b> анализирует каждое ваше решение, помогает преодолевать ограничивающие убеждения и даёт тактические советы.</p>
      <p>А <b>🤖 Арис</b> — виртуальный ИИ-участник партии со своим стилем игры.</p>
      <p>В финале игры Ведущий построит <b>📊 радар-диаграмму</b> и определит ваш <b>🎭 финансовый архетип</b>!</p>
    `,
  },
];

export const Onboarding = {
  isCompleted(): boolean {
    try {
      return localStorage.getItem(ONBOARDING_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  },

  markCompleted(): void {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, "true");
    } catch {
      // Ignore local storage write errors
    }
  },

  start(stepIndex = 0, onFinish?: () => void): void {
    const step = ONBOARDING_STEPS[stepIndex];
    if (!step) {
      this.markCompleted();
      closeModal();
      if (onFinish) onFinish();
      return;
    }

    Sound.playClick();

    const isFirst = stepIndex === 0;
    const isLast = stepIndex === ONBOARDING_STEPS.length - 1;

    const html = `
      <span class="celltag" style="background:#0e4f57">${step.emoji} ${step.tag} (${stepIndex + 1}/${ONBOARDING_STEPS.length})</span>
      <h2>${step.title}</h2>
      <div class="onboarding-content">${step.content}</div>
    `;

    const buttons = [];

    if (!isFirst) {
      buttons.push({
        html: "◀ Назад",
        cls: "ghost",
        fn: () => {
          this.start(stepIndex - 1, onFinish);
        },
      });
    }

    buttons.push({
      html: isLast ? "✨ Понятно! Вперёд к игре" : "Далее ▶",
      cls: "primary",
      fn: () => {
        if (isLast) {
          this.markCompleted();
          closeModal();
          Sound.playDreamFanfare();
          if (onFinish) onFinish();
        } else {
          this.start(stepIndex + 1, onFinish);
        }
      },
    });

    showModal(html, buttons);
  },
};
