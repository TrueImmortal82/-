import type { Card, Choice, CoachResponse, LogEntry, Player } from "./types";
import { calculateRadarScores, generateRadarSvg, type RadarScores } from "./radar";

export interface FinancialArchetype {
  id: string;
  name: string;
  emoji: string;
  tagline: string;
  description: string;
  strengths: string;
  growthArea: string;
}

export function determineArchetype(p: Player): FinancialArchetype {
  const m = ARIS.metrics(p);
  const opps = Math.max(1, m.opportunities);
  const dreamsCount = (p.dreams || []).length;

  if (m.education >= 2 || (m.education >= 1 && m.invest >= 2)) {
    return {
      id: "learner",
      name: "Мастер саморазвития",
      emoji: "🎓",
      tagline: "Знания — главный капитал",
      description:
        "Ты понимаешь, что навыки и экспертность дают самую высокую отдачу. Главное — вовремя превращать знания в реальный доход.",
      strengths: "Стратегический фокус на личном росте и повышение собственной стоимости.",
      growthArea: "Монетизация: не застревать в бесконечной учебе, а тестировать гипотезы на практике.",
    };
  }

  if (dreamsCount >= 2 || (dreamsCount >= 1 && p.money >= 100)) {
    return {
      id: "dreamer",
      name: "Вдохновенный мечтатель",
      emoji: "🌟",
      tagline: "Деньги ради великих целей",
      description:
        "Ты чётко знаешь, ради чего зарабатываешь. Мечты для тебя — не просто фантазии, а ориентиры и цели в жизни.",
      strengths: "Ясный фокус, умение радоваться достижениям и материализовать желания.",
      growthArea: "Финансовая устойчивость: не забывать сохранять резервный буфер перед крупными тратами.",
    };
  }

  if (m.riskful >= 3 || (p.risk >= 4 && p.money > 0)) {
    return {
      id: "venture",
      name: "Венчурный стратег",
      emoji: "🚀",
      tagline: "Кто не рискует — тот не растёт",
      description:
        "Ты смело идёшь в новые возможности, не боишься масштабных ставок и готов действовать в условиях неопределенности.",
      strengths: "Быстрота решений, инициативность и открытость к экспоненциальному росту.",
      growthArea: "Риск-менеджмент: установка стоп-лоссов и защита от катастрофических убытков.",
    };
  }

  if (m.safe / opps > 0.6 && m.save >= 1) {
    return {
      id: "guardian",
      name: "Осторожный хранитель",
      emoji: "🛡️",
      tagline: "Безопасность и надежность превыше всего",
      description:
        "Ты ценишь стабильность, тщательно бережёшь капитал и мастерски избегаешь ловушек и разорения.",
      strengths: "Дисциплина, крепкая подушка безопасности и стрессоустойчивость к кризисам.",
      growthArea: "Смелость: пробовать умеренные инвестиции, чтобы инфляция не съедала сбережения.",
    };
  }

  if (m.spend >= 2 && m.save === 0) {
    return {
      id: "hedonist",
      name: "Импульсивный гедонист",
      emoji: "💎",
      tagline: "Живём один раз!",
      description:
        "Деньги приносят тебе драйв и яркие эмоции прямо здесь и сейчас, но часто утекают так же быстро, как пришли.",
      strengths: "Легкость расставания с деньгами, отсутствие страха перед тратами.",
      growthArea: "Контроль спонтанных покупок: правило 24 часов и автонакопления.",
    };
  }

  return {
    id: "balancer",
    name: "Гармоничный балансир",
    emoji: "⚖️",
    tagline: "Золотая середина во всём",
    description:
      "Ты умеешь находить баланс между текущими радостями жизни, сбережениями и осторожным ростом.",
    strengths: "Гибкость мышления, взвешенность и эмоциональное равновесие.",
    growthArea: "Определить одну большую финансовую сверхцель для квантового скачка.",
  };
}

export function generateShareText(p: Player, archetype: FinancialArchetype, scores: RadarScores): string {
  return [
    `🏙️ Игра «Город возможностей»`,
    `👤 Игрок: ${p.name}`,
    `🎭 Финансовый архетип: ${archetype.emoji} ${archetype.name}`,
    `💬 Девиз: «${archetype.tagline}»`,
    `💰 Баланс: ${p.money} монет | ⚖️ Риск: ${p.risk}`,
    `🌟 Куплено мечт: ${(p.dreams || []).length}`,
    `📊 Профиль интеллекта:`,
    `• Смелость/Риск: ${scores.risk}%`,
    `• Инвестиции/Рост: ${scores.growth}%`,
    `• Накопления: ${scores.savings}%`,
    `• Щедрость: ${scores.generosity}%`,
    `• Осознанность: ${scores.awareness}%`,
  ].join("\n");
}

export interface CoachAdapter {
  coachComment(entry: LogEntry, p: Player): CoachResponse;
  fullProfile(p: Player): string;
  hostAdvice(type: string, card: Card, p: Player): string;
}

/**
 * ARIS_API — интерфейс для подключения внешнего или локального Арис-ведущего.
 * Реализация по умолчанию (ArisApiLocal) работает полностью офлайн.
 */
const ARIS_API = {
  _adapter: null as CoachAdapter | null,

  use(adapter: CoachAdapter): void {
    if (
      !adapter ||
      typeof adapter.coachComment !== "function" ||
      typeof adapter.fullProfile !== "function" ||
      typeof adapter.hostAdvice !== "function"
    ) {
      throw new Error("ARIS_API: адаптер должен реализовывать coachComment, fullProfile и hostAdvice");
    }
    this._adapter = adapter;
  },

  coachComment(entry: LogEntry, p: Player): CoachResponse {
    const adapter = this._adapter || new ArisApiLocal();
    return adapter.coachComment(entry, p);
  },

  fullProfile(p: Player): string {
    const adapter = this._adapter || new ArisApiLocal();
    return adapter.fullProfile(p);
  },

  hostAdvice(type: string, card: Card, p: Player): string {
    const adapter = this._adapter || new ArisApiLocal();
    return adapter.hostAdvice(type, card, p);
  },
};

interface Metrics {
  n: number;
  riskDelta: number;
  moneyDelta: number;
  safe: number;
  riskful: number;
  spend: number;
  save: number;
  invest: number;
  give: number;
  education: number;
  opportunities: number;
  expenses: number;
  beliefAnswers: string[];
}

const ARIS = {
  _ci: 0,

  hostAdvice(type: string, card: Card, p: Player): string {
    return ARIS_API.hostAdvice(type, card, p);
  },

  async coachComment(entry: LogEntry, p: Player): Promise<CoachResponse> {
    return ARIS_API.coachComment(entry, p);
  },

  async fullProfile(p: Player): Promise<string> {
    return ARIS_API.fullProfile(p);
  },

  metrics(p: Player): Metrics {
    const log = p.log || [];
    const m: Metrics = {
      n: log.length,
      riskDelta: 0,
      moneyDelta: 0,
      safe: 0,
      riskful: 0,
      spend: 0,
      save: 0,
      invest: 0,
      give: 0,
      education: 0,
      opportunities: 0,
      expenses: 0,
      beliefAnswers: [],
    };
    log.forEach((e) => {
      m.riskDelta += e.riskDelta || 0;
      m.moneyDelta += e.moneyDelta || 0;
      switch (e.cell) {
        case "opportunity":
          m.opportunities++;
          if ((e.riskDelta || 0) <= 0) m.safe++;
          if ((e.riskDelta || 0) >= 2) m.riskful++;
          break;
        case "investment":
          m.invest++;
          if (e.pattern === "education" || e.choiceId === "education") m.education++;
          if ((e.riskDelta || 0) >= 3) m.riskful++;
          break;
        case "gift":
          if (e.pattern === "spend") m.spend++;
          if (e.pattern === "save") m.save++;
          if (e.pattern === "invest") m.invest++;
          if (e.pattern === "give") m.give++;
          break;
        case "expense":
          m.expenses++;
          break;
      }
    });
    m.beliefAnswers = log
      .filter((e) => e.cell === "belief")
      .map((e) => e.answer || e.choiceText || "")
      .filter(Boolean);
    return m;
  },

  analyzeBeliefs(answers: string[]): string[] {
    const t = answers.join(" ").toLowerCase();
    const hits: string[] = [];
    if (/(нечестн|обман|вор|украл|граб|отбира|за счёт|грех|грязн)/.test(t))
      hits.push(
        "В ответе звучит убеждение, что большие деньги связаны с нечестностью. Такое подсознательное убеждение часто блокирует рост личного дохода, заставляя избегать богатства.",
      );
    if (/(трудно|сложно|нельзя|невозмож|тяжело|недоступно|потом и кров)/.test(t))
      hits.push("Звучит мысль, что путь к деньгам обязательно труден и мучителен. Проверь: это объективный факт или внутренняя психологическая защита от разочарования?");
    if (/(страшн|боюсь|боязнь|опаса|тревог|потеря)/.test(t))
      hits.push("В формулировке ощущается тревога рядом с деньгами. Страх — отличный советник по безопасности, но плохой руководитель стратегии.");
    if (/(свобод|время|развит|возможн|интерес|семь|радост|путешеств)/.test(t))
      hits.push("Деньги для тебя — это свобода, возможности и забота о близких. Это сильная, экологичная и созидательная мотивация.");
    if (!hits.length) hits.push("Формулировка нейтральная. Проговори фразу вслух ещё раз и послушай свои ощущения.");
    return hits;
  },

  analyzeReflectionText(answer: string): string | null {
    const t = answer.toLowerCase();
    if (/(учеб|навык|знани|курс|опыт|развит|книг|уме|рост|мастер)/.test(t)) {
      return "Ты справедливо считаешь знания ключевым активом. Помни: любая новая компетенция раскрывает потенциал на 100% только тогда, когда ты быстро превращаешь её в практический доход и новые проекты.";
    }
    if (/(боюсь|страшн|тревог|опасн|потер|рискова|страх|осторож)/.test(t)) {
      return "В твоих словах звучит естественная осторожность. Страх потерь — частый барьер, но в финансах он лечится расчетом худшего сценария: если возможный убыток для тебя терпим, то возможность однозначно стоит проверять.";
    }
    if (/(контрол|план|расчет|счита|уверен|знаю|анализ|порядок|систем)/.test(t)) {
      return "Ты опираешься на контроль и логику. Это надежный фундамент системного инвестора! Следи лишь за тем, чтобы не попасть в «аналитический паралич», когда из-за ожидания идеального момента упускаются живые шансы.";
    }
    if (/(семь|дет|родител|помощ|близк|друг|щедр|поддержк)/.test(t)) {
      return "Твой фокус — забота об окружении и близких. Это благородная ценность. Главный финансовый закон: чем устойчивее твоя личная подушка безопасности, тем больше уверенности ты даешь тем, кто рядом.";
    }
    if (/(свобод|мечт|радост|счаст|жизнь|удовольств|кайф|эмоци)/.test(t)) {
      return "Для тебя деньги — инструмент внутренней свободы и качества жизни. Это самый здоровый драйвер богатства: когда капитал работает на жизненные ценности, зарабатывать и приумножать становится намного проще.";
    }
    if (/(трат|потрат|купил|купить|хочу|спонтан|легк|сразу)/.test(t)) {
      return "Легкость в тратах приносит радость момента. Чтобы сохранить устойчивость, используй правило «24 часов» для спонтанных покупок: то, что тебе действительно нужно, останется желанным и спустя сутки.";
    }
    return null;
  },

  heuristicComment(entry: LogEntry, p: Player): string {
    return generateCoachBreakdown(entry, p).text;
  },

  heuristicProfile(p: Player): string {
    const m = this.metrics(p);
    const money = p.money;
    const risk = p.risk;
    const dreams = p.dreams || [];
    const archetype = determineArchetype(p);
    const scores = calculateRadarScores(p);
    const radarSvg = generateRadarSvg(scores);
    const shareText = generateShareText(p, archetype, scores);
    const parts: string[] = [];

    // Баннер архетипа
    parts.push(`
      <div class="archetype-banner">
        <div class="archetype-icon">${archetype.emoji}</div>
        <div class="archetype-info">
          <div class="archetype-badge">Твой финансовый архетип</div>
          <h3 class="archetype-title">${archetype.name}</h3>
          <div class="archetype-tagline">«${archetype.tagline}»</div>
        </div>
      </div>
      <p class="archetype-desc">${archetype.description}</p>
    `);

    // Радар-диаграмма компетенций
    parts.push(`
      <div class="profile-section radar-section">
        <h4>📊 Диаграмма финансового интеллекта</h4>
        ${radarSvg}
      </div>
    `);

    const fin =
      money >= 100 ? "Тебе удалось нарастить капитал" : money < 0 ? "Ты закончил игру с долгом" : "Ты держишься в плюсе, но запас невелик";
    parts.push(
      '<div class="profile-section"><h4>1. Общая картина</h4><p>' +
        fin +
        ": " +
        money +
        " монет, уровень риска " +
        risk +
        ". За " +
        m.n +
        " решений суммарный поток денег составил " +
        (m.moneyDelta >= 0 ? "+" : "") +
        m.moneyDelta +
        " монет.",
    );
    if (dreams.length) {
      parts.push(" Куплено мечт: " + dreams.length + " на сумму " + dreams.reduce((s, d) => s + d.price, 0) + " монет.");
    }
    parts.push("</p></div>");

    const patterns: string[] = [];
    const opps = Math.max(1, m.opportunities);
    if (m.safe / opps > 0.6 && m.opportunities >= 2)
      patterns.push("Ты явно избегаешь риска — даже там, где он оправдан. Возможно, страх потери мешает тебе расти.");
    if (m.riskful >= 3) patterns.push("Ты регулярно берёшь высокий риск. Убедись, что это стратегия, а не азарт.");
    if (m.save >= 2 && m.spend === 0) patterns.push("Ты умеешь откладывать — подушка безопасности у тебя формируется.");
    if (m.spend >= 2 && m.save === 0) patterns.push("Внезапные деньги ты часто тратишь сразу. Проследи: уходит ли так и обычный доход?");
    if (m.education >= 1) patterns.push("Ты вкладываешься в себя — это самая выгодная инвестиция.");
    else if (m.invest === 0 && m.education === 0) patterns.push("Пока ты не инвестируешь в себя. А ведь навыки — главный актив.");
    if (m.give >= 2) patterns.push("Щедрость — твоя ценность. Важно, чтобы она не разрушала твою устойчивость.");
    if (money < 0) patterns.push("Финансовая подушка отсутствует: даже малый удар ставит тебя в минус.");
    if (m.expenses >= 3) patterns.push("Неожиданные расходы случались часто — без буфера игра превращается в выживание.");
    if (dreams.length >= 2) patterns.push("Ты активно инвестируешь в мечты — это говорит о ясных желаниях.");
    else if (dreams.length === 0)
      patterns.push("Мечты пока не куплены — возможно, ты боишься крупных целей или предпочитаешь ликвидность.");
    parts.push(
      '<div class="profile-section"><h4>2. Повторяющиеся стратегии</h4><ul>' +
        (patterns.length
          ? patterns.map((pItem) => "<li>" + pItem + "</li>").join("")
          : "<li>Заметных повторов пока мало — сыграй ещё партию, чтобы Ведущий увидел паттерны.</li>") +
        "</ul></div>",
    );

    const beliefs = this.analyzeBeliefs(m.beliefAnswers);
    parts.push(
      '<div class="profile-section"><h4>3. Возможные ограничивающие убеждения</h4><ul>' +
        beliefs.map((b) => "<li>" + b + "</li>").join("") +
        "</ul></div>",
    );

    const strengths: string[] = [];
    if (m.save >= 1) strengths.push("Умеешь откладывать и сопротивляться импульсам.");
    if (m.education >= 1) strengths.push("Вкладываешься в рост — это редкое и ценное качество.");
    if (m.give >= 1) strengths.push("Щедрость делает тебя богаче не только в деньгах.");
    if (m.safe / opps >= 0.5 && m.opportunities >= 2) strengths.push("Осторожность помогает избегать катастроф.");
    if (m.riskful >= 2) strengths.push("Готов действовать ради роста, не боишься решений.");
    if (dreams.length) strengths.push("Умеешь формулировать и покупать свои мечты.");
    if (!strengths.length) strengths.push("Ты играешь и рефлексируешь — уже это шаг к осознанности.");
    parts.push(
      '<div class="profile-section"><h4>4. Сильные стороны</h4><ul>' + strengths.map((s) => "<li>" + s + "</li>").join("") + "</ul></div>",
    );

    const advice: string[] = [];
    if (m.safe / opps > 0.6 && m.opportunities >= 2)
      advice.push("Поставь себе правило: на каждые два безопасных выбора делай один расчётный риск.");
    if (m.riskful >= 3) advice.push("Прежде чем рисковать, проговори вслух: «Что я потеряю в худшем случае?» — и только потом решай.");
    if (m.spend >= 2 && m.save === 0) advice.push("Введи правило 24 часов: любая незапланированная покупка откладывается на сутки.");
    if (m.save >= 2 && m.invest === 0 && m.education === 0)
      advice.push("Подушка готова — пора направить часть накоплений в навык или актив, который приносит доход.");
    if (money < 0) advice.push("Сначала закрой минимум: найди один источник дохода или сократи одну регулярную трату.");
    if (m.expenses >= 3 && money < 30) advice.push("Создай аварийный резерв хотя бы на 3–5 неожиданных расхода — это изменит всю игру.");
    if (dreams.length === 0) advice.push("Запиши три свои мечты и цены на них — так появится первая финансовая цель.");
    if (p.bankrupt)
      advice.push("Банкротство — не конец, а сигнал. В следующей партии попробуй сохранять запас в 30+ монет перед крупными покупками.");
    if (!advice.length) advice.push("Продолжай играть и отмечать, какие решения даются легко, а какие — через сопротивление.");
    parts.push(
      '<div class="profile-section"><h4>5. Советы Ведущего</h4><ul>' + advice.map((a) => "<li>" + a + "</li>").join("") + "</ul></div>",
    );

    if (dreams.length) {
      const dreamList = dreams.map((d) => d.art + " " + d.title + " (" + d.price + " монет)").join("</li><li>");
      parts.push('<div class="profile-section"><h4>6. Мечты, которые ты купил</h4><ul><li>' + dreamList + "</li></ul></div>");
    }

    // Кнопка копирования профиля
    parts.push(`
      <div class="share-profile-wrap" style="margin-top: 14px;">
        <button type="button" class="chip share-btn" style="width:100%;text-align:center;padding:10px;font-weight:600;" data-share="${encodeURIComponent(shareText)}" onclick="
          (function(btn){
            const txt = decodeURIComponent(btn.getAttribute('data-share') || '');
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(txt).then(function(){
                const old = btn.textContent;
                btn.textContent = '✅ Скопировано в буфер обмена!';
                setTimeout(function(){ btn.textContent = old; }, 2500);
              });
            } else {
              alert(txt);
            }
          })(this)
        ">📋 Скопировать финансовый профиль для Telegram</button>
      </div>
    `);

    return parts.join("");
  },
};

export interface ChoiceEvaluation {
  choice: Choice;
  score: number;
  reason: string;
  isBest: boolean;
}

export function evaluateCardChoices(card: Card, player: Player): string {
  const choices = card.choices || [];
  if (!choices.length) {
    return "Совет Ведущего: на этой карточке нет альтернатив — принимай последствия спокойно и держи финансовый буфер.";
  }

  const money = player.money;
  const emergency = player.emergencyFund || 0;
  const currentRisk = player.risk || 0;

  // Рассчитываем ценность каждого варианта с точки зрения математики и психологии
  const evaluated: ChoiceEvaluation[] = choices.map((ch) => {
    let score = 0;
    const reasons: string[] = [];
    const cost = ch.money < 0 ? Math.abs(ch.money) : 0;
    const gain = ch.money > 0 ? ch.money : 0;
    const passive = ch.passiveDelta || 0;
    const emFund = ch.emergencyDelta || 0;
    const risk = ch.risk || 0;

    // Проверка доступности по деньгам
    if (ch.money < 0 && money < cost) {
      if (money + emergency >= cost) {
        score -= 40;
        reasons.push("придется задействовать подушку безопасности");
      } else {
        score -= 1000;
        reasons.push("не хватает средств, риск банкротства");
      }
    }

    // 1. Пассивный доход — наивысший инвестиционный приоритет
    if (passive > 0) {
      const payback = cost > 0 ? (cost / passive).toFixed(1) : "1.0";
      score += passive * 14 + 50;
      reasons.push(`+${passive} 💸 пассив/круг (окупается всего за ${payback} круга)`);
    }

    // 2. Подушка безопасности
    if (emFund > 0) {
      const emBonus = emergency < 30 ? 40 : 15;
      score += emFund * 2.5 + emBonus;
      reasons.push(`+${emFund} 🛡️ в подушку безопасности (защита от кризисов)`);
    }

    // 3. Прямой доход
    if (gain > 0) {
      score += gain * 1.5;
      reasons.push(`+${gain} 💰 чистой прибыли прямо сейчас`);
    }

    // 4. Обучение / Навыки
    if (ch.pattern === "education" || ch.id === "education") {
      score += 35;
      reasons.push("инвестиция в экспертность с долгосрочным умножением капитала");
    }

    // 5. Оценка риска
    if (risk > 0) {
      if (money < 35 || currentRisk >= 6) {
        score -= risk * 30;
        reasons.push(`опасный риск +${risk} ⚖️ при низком балансе`);
      } else if (money >= 80 && currentRisk <= 4) {
        score += risk * 4;
        reasons.push(`оправданный риск +${risk} ⚖️ при хорошем запасе капитала`);
      } else {
        score -= risk * 10;
        reasons.push(`риск +${risk} ⚖️`);
      }
    } else if (risk < 0) {
      if (currentRisk >= 3) {
        score += 15;
        reasons.push("снижает накопленный уровень риска");
      }
    }

    // 6. Непродуктивные траты
    if (ch.pattern === "spend" && passive === 0 && emFund === 0 && gain <= 0) {
      score -= 25;
      reasons.push("потребительский расход без создания работающих активов");
    }

    return {
      choice: ch,
      score,
      reason: reasons.join(", "),
      isBest: false,
    };
  });

  // Сортируем по убыванию выгоды
  evaluated.sort((a, b) => b.score - a.score);
  const best = evaluated[0];
  best.isBest = true;
  const others = evaluated.slice(1);

  const lines: string[] = [];

  // 1. Лучший выбор
  lines.push(`🎯 Лучший вариант: «${best.choice.text}»`);

  // 2. Разбор выгоды
  const statDeltas: string[] = [];
  if (best.choice.money !== 0) statDeltas.push(`${best.choice.money > 0 ? "+" : ""}${best.choice.money} 💰`);
  if (best.choice.passiveDelta) statDeltas.push(`+${best.choice.passiveDelta} 💸 пассив/круг`);
  if (best.choice.emergencyDelta) statDeltas.push(`+${best.choice.emergencyDelta} 🛡️ подушка`);
  if (best.choice.risk) statDeltas.push(`риск ${best.choice.risk > 0 ? "+" : ""}${best.choice.risk} ⚖️`);
  const deltaStr = statDeltas.length ? ` (${statDeltas.join(", ")})` : "";

  lines.push(`📊 Разбор выгоды: ${deltaStr} — ${best.reason}. При твоем балансе (${money} 💰) это дает максимальное преимущество на дистанции.`);

  // 3. Анализ альтернатив
  if (others.length) {
    const altNotes = others
      .map((o) => `• «${o.choice.text}»: ${o.reason || "уступает по доходности и безопасности"}`)
      .join("\n");
    lines.push(`⚠️ Другие варианты:\n${altNotes}`);
  }

  return lines.join("\n\n");
}

export interface CoachBreakdown {
  patternEmoji: string;
  patternTitle: string;
  coreAnalysis: string;
  capitalImpact: string;
  lifeTakeaway: string;
  fullHtml: string;
  text: string;
}

export function generateCoachBreakdown(entry: LogEntry, p: Player): CoachBreakdown {
  const choiceText = (entry.choiceText || "").toLowerCase();
  const cell = (entry.cellType || entry.cell || "").toLowerCase();
  const money = p.money;
  const passive = entry.passiveDelta || 0;
  const emergency = entry.emergencyDelta || 0;
  const risk = entry.riskDelta || 0;

  let patternEmoji = "💡";
  let patternTitle = "Осознанное финансовое решение";
  let coreAnalysis = "";
  let capitalImpact = "";
  let lifeTakeaway = "";

  // 0. Минусовой баланс
  if (money < 0) {
    patternEmoji = "🌪️";
    patternTitle = "Преодоление кассового разрыва";
    coreAnalysis =
      "Твой баланс ушел в минус. Это ценный тренажер антикризисного управления: сейчас ключевая задача — остановить кассовый разрыв и восстановить стабильный доход.";
    capitalImpact = `Баланс: ${money} 💰 (минус). Сейчас критически важно избегать лишних трат и восстановить положительный денежный поток.`;
    lifeTakeaway =
      "Минусовой баланс напоминает о критической важности подушки безопасности. Сфокусируйся на базовой стабильности для восстановления опоры.";
  }
  // 1. Убеждение (Belief)
  else if (cell === "belief") {
    patternEmoji = "🧩";
    patternTitle = "Трансформация денежных установок";
    const beliefAnalysis = ARIS.analyzeBeliefs([entry.answer || entry.choiceText || ""])[0];
    coreAnalysis = beliefAnalysis;
    capitalImpact =
      "Твои подсознательные установки напрямую влияют на финансовые результаты. Осознание скрытых барьеров — первый шаг к росту дохода.";
    lifeTakeaway =
      "Финансовая емкость расширяется, когда ты заменяешь ограничивающие убеждения на конструктивные стратегии изобилия.";
  }
  // 2. Отказ от соблазна / устоял перед тратой («Устоять», «Отказаться», «Пройти мимо»)
  else if (
    /устоя|отказ|пройти мимо|не брать|не покупа|сохрани/.test(choiceText) ||
    (cell === "doodad" && entry.moneyDelta === 0)
  ) {
    patternEmoji = "🧠";
    patternTitle = "Финансовая дисциплина и эмоциональный контроль";
    coreAnalysis =
      "Ты осознанно выбрал устоять перед сиюминутным соблазном. В психологии богатства способность откладывать мгновенное удовольствие ради долгосрочных целей — фундаментальный навык создания капитала.";
    capitalImpact =
      "Капитал сохранен на 100%, уровень риска остался безопасным (0 ⚖️). Сэкономленные ресурсы готовы к вложению в доходные активы или мечту.";
    lifeTakeaway =
      "В реальной жизни мелкие спонтанные траты забирают до 30% ежемесячного бюджета. Каждое волевое «нет» ненужной покупке — это твердое «да» твоей финансовой свободе.";
  }
  // 3. Пассивный доход / Бизнес / Активы
  else if (passive > 0 || (entry.pattern === "invest" && cell === "investment")) {
    patternEmoji = "🚀";
    patternTitle = "Мышление инвестора и создание денежного потока (Cash Flow)";
    coreAnalysis = `Ты направил капитал в работающий актив (+${passive || 15} 💸 пассив/круг). Это переход от линейного заработка к капиталистической модели: деньги начинают генерировать новые деньги.`;
    capitalImpact =
      "Инвестиция окупится за несколько кругов, после чего будет пожизненно приносить чистую прибыль на каждой клетке СТАРТ.";
    lifeTakeaway =
      "Истинная финансовая независимость наступает тогда, когда пассивный денежный поток от купленных активов полностью перекрывает твои жизненные расходы.";
  }
  // 4. Подушка безопасности (Emergency Fund)
  else if (emergency > 0 || entry.pattern === "save") {
    patternEmoji = "🛡️";
    patternTitle = "Стратегическая устойчивость и управление рисками";
    coreAnalysis = `Ты укрепил свой финансовый тыл (+${emergency || 20} 🛡️ подушка). Резервный фонд дарит не просто страховку от кризисов, а внутреннее психологическое спокойствие.`;
    capitalImpact =
      "Резервный фонд автоматически покроет любые неожиданные траты или штрафы, гарантируя полный иммунитет от банкротства.";
    lifeTakeaway =
      "Подушка безопасности — это фундамент смелости. Имея надежный тыл, ты можешь спокойно принимать амбициозные решения в карьере и инвестициях.";
  }
  // 5. Обучение и развитие (Education)
  else if (entry.pattern === "education" || entry.choiceId === "education" || /курс|книг|навык|учеб/.test(choiceText)) {
    patternEmoji = "🎓";
    patternTitle = "Инвестиции в экспертность и человеческий капитал";
    coreAnalysis =
      "Ты выбрал развитие навыков и знаний. Личная экспертность — единственный актив, который невозможно обесценить кризисом, отобрать или потерять.";
    capitalImpact =
      "Затраты на обучение окупаются благодаря доступу к более прибыльным возможностям и резкому снижению стоимости ошибок.";
    lifeTakeaway =
      "Вложения в свои компетенции приносят самый высокий сложный процент. Главное — внедрять новые знания на практике в первые же 72 часа.";
  }
  // 6. Спонтанные траты / Импульсивное потребление
  else if (entry.pattern === "spend" || (cell === "doodad" && entry.moneyDelta < 0)) {
    patternEmoji = "💎";
    patternTitle = "Эмоциональное потребление и поиск быстрой радости";
    coreAnalysis =
      "Твой выбор продиктован желанием порадовать себя прямо сейчас. Эмоции важны, но когда траты совершаются спонтанно, капитал утекает без создания долгосрочной ценности.";
    capitalImpact = `Баланс уменьшился на ${Math.abs(entry.moneyDelta)} 💰 без создания работающих активов. При отсутствии подушки это повышает финансовую уязвимость.`;
    lifeTakeaway =
      "Внедри коучинговое правило «24 часов»: при желании совершить спонтанную покупку отложи её на сутки. Если через день желание не пройдет — покупай осознанно.";
  }
  // 7. Щедрость и помощь (Give)
  else if (entry.pattern === "give" || /подели|помоч|подар/.test(choiceText)) {
    patternEmoji = "🌟";
    patternTitle = "Щедрость и психология изобилия";
    coreAnalysis =
      "Ты делишься ресурсом с окружающими. Способность отдавать формирует устойчивое ощущение внутреннего достатка («у меня есть чем делиться с миром»).";
    capitalImpact =
      "Ты инвестируешь в доверие и окружение. Главное — помогать из ресурсного состояния без ущерба для личной подушки безопасности.";
    lifeTakeaway =
      "Богатство приумножается через отдачу пользы миру. Финансово крепкий и защищенный ты — лучшая опора для своей семьи.";
  }
  // 8. Высокий риск
  else if (risk >= 2) {
    patternEmoji = "⚡";
    patternTitle = "Амбициозность и готовность к масштабированию";
    coreAnalysis =
      "Ты смело пошел на контролируемый риск ради кратного результата. Готовность действовать в условиях неопределенности — ключевое качество сильных предпринимателей.";
    capitalImpact = `Потенциальный выигрыш высок, но уровень риска вырос (+${risk} ⚖️). Без подушки безопасности любая неудача может стать критичной.`;
    lifeTakeaway =
      "Профессиональный инвестор рискует только тем, что готов потерять. Всегда заранее просчитывай наихудший сценарий до входа в сделку.";
  }
  // 9. Мечта (Dream)
  else if (cell === "dream") {
    patternEmoji = "🏆";
    patternTitle = "Материализация целей и награда за дисциплину";
    coreAnalysis =
      "Ты превратил заработанный капитал в осуществленную мечту! В психологии денег критически важно вознаграждать себя за проделанный путь.";
    capitalImpact =
      "Мечта зафиксирована в твоем профиле и приносит победные очки. Мозг получает закрепление: финансовая дисциплина ведет к осязаемому счастью.";
    lifeTakeaway =
      "Деньги — это инструмент для достижения жизненных целей. Баланс между накоплением и радостью жизни создает гармонию с финансами.";
  }
  // 10. Расходы / Стандартный выбор
  else {
    patternEmoji = "⚖️";
    patternTitle = "Анализ финансового маневра";
    coreAnalysis =
      "Ты принял решение в текущей ситуации. Финансовая гибкость позволяет сохранять устойчивость при любых поворотах рынка.";
    capitalImpact = `Текущий баланс: ${money} 💰, уровень риска: ${p.risk || 0} ⚖️. Решение сохраняет баланс ресурсов.`;
    lifeTakeaway =
      "Отслеживай, как каждое локальное решение влияет на твой долгосрочный денежный поток и подушку безопасности.";
  }

  // Если игрок написал развернутый ответ в рефлексии — дополняем им
  if (entry.answer && entry.answer.length >= 6) {
    const custom = ARIS.analyzeReflectionText(entry.answer);
    if (custom) {
      coreAnalysis = `Ты отметил: «${cut(entry.answer, 60)}». ${custom}`;
    }
  }

  const fullHtml =
    '<div class="coach-breakdown-card">' +
    '<div class="coach-pattern-header">' +
    '<span class="coach-pattern-badge">' +
    patternEmoji +
    " " +
    patternTitle +
    "</span>" +
    "</div>" +
    '<div class="coach-section">' +
    '<div class="coach-section-label">🧠 Психологический анализ выбора:</div>' +
    '<div class="coach-section-text">' +
    coreAnalysis +
    "</div>" +
    "</div>" +
    '<div class="coach-section">' +
    '<div class="coach-section-label">📊 Влияние на капитал:</div>' +
    '<div class="coach-section-text">' +
    capitalImpact +
    "</div>" +
    "</div>" +
    '<div class="coach-takeaway-box">' +
    '<div class="coach-takeaway-header">💡 Урок финансового мышления:</div>' +
    '<div class="coach-takeaway-text">' +
    lifeTakeaway +
    "</div>" +
    "</div>" +
    "</div>";

  const text = `${patternTitle}. ${coreAnalysis} ${lifeTakeaway}`;

  return {
    patternEmoji,
    patternTitle,
    coreAnalysis,
    capitalImpact,
    lifeTakeaway,
    fullHtml,
    text,
  };
}

class ArisApiLocal implements CoachAdapter {
  coachComment(entry: LogEntry, p: Player): CoachResponse {
    const breakdown = generateCoachBreakdown(entry, p);
    return {
      mode: "offline",
      text: breakdown.text,
      patternTitle: breakdown.patternTitle,
      coreAnalysis: breakdown.coreAnalysis,
      capitalImpact: breakdown.capitalImpact,
      lifeTakeaway: breakdown.lifeTakeaway,
      html: breakdown.fullHtml,
    };
  }

  fullProfile(p: Player): string {
    return ARIS.heuristicProfile(p);
  }

  hostAdvice(type: string, card: Card, p: Player): string {
    return evaluateCardChoices(card, p);
  }
}

export { ARIS, ARIS_API };

function cut(value: string, n: number): string {
  return value.length > n ? value.slice(0, n) + "…" : value;
}


