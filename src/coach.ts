import type { Card, CoachResponse, LogEntry, Player } from "./types";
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
    if (/(нечестн|обман|вор|украл|граб|отбира|за счёт)/.test(t))
      hits.push(
        "В ответе есть идея, что богатство связано с нечестностью. Такое убеждение часто подсознательно тормозит рост дохода.",
      );
    if (/(трудно|сложно|нельзя|невозмож|тяжело|недоступно)/.test(t))
      hits.push("Звучит мысль, что путь к деньгам труден или недоступен. Проверь: это факт или защита от разочарования?");
    if (/(страшн|боюсь|боязнь|опаса)/.test(t))
      hits.push("В формулировке есть тревога рядом с деньгами. Страх — хороший сторож, но плохой начальник.");
    if (/(свобод|время|развит|возможн|интерес|семь)/.test(t))
      hits.push("Деньги для тебя — про свободу и возможности. Это сильная, здоровая мотивация.");
    if (!hits.length) hits.push("Формулировка нейтральная. Проговори фразу вслух ещё раз и послушай свои ощущения.");
    return hits;
  },

  heuristicComment(entry: LogEntry, p: Player): string {
    const player = p;
    const m = this.metrics(player);
    const ans = entry.answer ? "Ты: «" + cut(entry.answer, 120) + "». " : "";
    const pickV = (arr: string[]) => arr[this._ci++ % arr.length];

    if (m.safe / Math.max(1, m.opportunities) > 0.66 && m.opportunities >= 2) {
      return (
        ans +
        pickV([
          "Ты часто выбираешь безопасный путь. Это защищает, но и тормозит рост. Какой риск ты готов взять уже на следующем ходу?",
          "Большинство твоих возможностей прошло мимо из-за осторожности. Что бы изменилось, если бы один раз ты рискнул?",
        ])
      );
    }
    if (m.riskful >= 3) {
      return (
        ans +
        pickV([
          "Ты регулярно идёшь на высокий риск. Это энергично, но проверь: ты считаешь шансы или просто веришь в удачу?",
          "Твой стиль — крупные ставки. Хорошо бы иметь «стоп-лосс» — сумму, за пределами которой ты не рискуешь.",
        ])
      );
    }
    if (m.save >= 2 && m.spend === 0) {
      return (
        ans +
        pickV([
          "Ты умеешь откладывать — редкое качество. Следующий шаг: дать этим деньгам работать, а не просто лежать.",
          "Подушка растёт, но деньги не приносят доход. Какая малая инвестиция покажется тебе безопасной?",
        ])
      );
    }
    if (m.spend >= 2 && m.save === 0) {
      return (
        ans +
        pickV([
          "Любые неожиданные деньги ты сразу тратишь. Попробуй правило: 24 часа перед крупной покупкой.",
          "Твой паттерн — «деньги пришли, деньги ушли». Что останется через месяц после такой удачи?",
        ])
      );
    }
    if (m.education >= 2) {
      return (
        ans +
        pickV([
          "Ты инвестируешь в себя — это мощно. Теперь важно не только учиться, но и монетизировать навыки.",
          "Знания — твой приоритет. Какой конкретный навык принесёт тебе первые реальные деньги?",
        ])
      );
    }
    if (player.money < 0) {
      return (
        ans +
        pickV([
          "Ты в минусе. Это не провал, а сигнал: финансовой подушки не хватает. С чего начнёшь восстановление?",
          "Минус означает, что любой следующий расход ударит сильнее. Какое одно решение остановит падение?",
        ])
      );
    }

    switch (entry.cellType) {
      case "belief":
        return this.analyzeBeliefs([entry.answer || entry.choiceText || ""])[0];
      case "expense":
        return (
          ans +
          pickV([
            "Ты прошёл трату. Насколько твоя подушка сейчас тебя защищает?",
            "Неожиданный расход — норма. Главный вопрос: готов ли ты к следующему?",
          ])
        );
      case "investment":
        if (entry.choiceId === "education" || entry.pattern === "education")
          return (
            ans +
            pickV(["Вложение в себя окупается. Как применишь это на практике?", "Ты выбрал рост. Какой шаг сделаешь уже завтра?"])
          );
        return (
          ans +
          pickV([
            "Каждая инвестиция — это голосование за будущее. За какое будущее проголосовал сейчас?",
            "Проверь: это расчёт или надежда? Обе мотивации важны, но лучше знать свою.",
          ])
        );
      case "gift":
        if (entry.pattern === "spend")
          return (
            ans +
            pickV([
              "Внезапные деньги утекают быстро. Какое правило поможет удержать хотя бы часть?",
              "Лёгкие деньги тратятся легче заработанных. Почему?",
            ])
          );
        if (entry.pattern === "save")
          return (
            ans +
            pickV([
              "Ты откладываешь — сильная привычка. А есть ли цель, ради которой копишь?",
              "Подушка важна, но деньги любят конкретику. К чему готовишься?",
            ])
          );
        if (entry.pattern === "invest")
          return (
            ans +
            pickV([
              "Ты вкладываешь, а не тратишь. Это сознательный паттерн или импульс?",
              "Инвестиция подарка — хороший ход. Какую доходность считаешь приемлемой?",
            ])
          );
        if (entry.pattern === "give")
          return (
            ans +
            pickV([
              "Щедрость — твоя ценность. Как не перейти грань, где помощь другим вредит тебе?",
              "Ты делишься. Это из избытка или из чувства долга?",
            ])
          );
        return ans + "Интересный выбор. Что ты чувствовал, когда его делал?";
      case "opportunity":
        if ((entry.riskDelta || 0) <= 0) return ans + "Ты выбрал безопасный путь. Что мешает тебе рискнуть один раз?";
        if ((entry.riskDelta || 0) >= 2)
          return ans + "Ты готов рисковать ради роста. Худший сценарий просчитан или это ставка на удачу?";
        return (
          ans +
          pickV([
            "Взвешенный подход. В жизни он тебе тоже помогает?",
            "Ты ищешь баланс между ростом и безопасностью. Что легче принять: меньше денег или больше тревоги?",
          ])
        );
    }
    return "Расскажи подробнее — что стояло за этим выбором?";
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

class ArisApiLocal implements CoachAdapter {
  coachComment(entry: LogEntry, p: Player): CoachResponse {
    return { mode: "offline", text: ARIS.heuristicComment(entry, p) };
  }

  fullProfile(p: Player): string {
    return ARIS.heuristicProfile(p);
  }

  hostAdvice(type: string, card: Card, p: Player): string {
    const player = p;
    if (!player) return "Совет Ведущего: выбирай осознанно и не забывай про запас.";

    const m = ARIS.metrics(player);
    const money = player.money;
    const opps = Math.max(1, m.opportunities);
    const riskShare = m.opportunities ? m.riskful / opps : 0;
    const safeShare = m.opportunities ? m.safe / opps : 0;

    const lines: string[] = [];
    if (money < 0) lines.push("Сейчас главное — остановить кровотечение.");
    else if (money < 40) lines.push("У тебя маленький запас, поэтому каждое решение важно.");
    else lines.push("У тебя есть ресурс, чтобы думать стратегически.");

    if (safeShare > 0.6 && m.opportunities >= 2)
      lines.push("Ты часто выбираешь безопасный путь. Попробуй вариант с умеренным риском — он может дать рост.");
    else if (riskShare > 0.5 && m.opportunities >= 2)
      lines.push("Ты любишь рисковать. Здесь стоит взять паузу и выбрать более сбалансированный вариант.");
    else if (m.save >= 2 && m.spend === 0)
      lines.push("Ты хорошо копишь. Иногда деньги должны работать — посмотри на вариант с инвестицией.");
    else if (m.spend >= 2 && m.save === 0) lines.push("Ты склонен сразу тратить. Спроси себя: а что останется через месяц?");
    else if (m.education >= 2) lines.push("Ты инвестируешь в себя. Подумай, какой выбор даст тебе новый навык.");
    else lines.push("У тебя пока нет явного паттерна — есть пространство для эксперимента.");

    switch (type) {
      case "opportunity":
        lines.push("Возможность — топливо. Если соответствует твоему стилю, бери.");
        break;
      case "investment":
        lines.push("Инвестиция — голосование за будущее. Не больше, чем готов потерять.");
        break;
      case "gift":
        lines.push("Неожиданные деньги — проверка привычек. Лучше отложить часть.");
        break;
      case "market":
        lines.push("Рынок непредсказуем. Не действуй по панике.");
        break;
      case "dream":
        lines.push("Мечта важна, но не должна разорить. Ищи компромисс.");
        break;
      case "doodad":
        lines.push("Это типичная безделушка. Без неё правда никак?");
        break;
      case "challenge":
        lines.push("Вызов — тренировка. Главное — осознанность.");
        break;
      case "expense":
        lines.push("Трата уже на пути. Примите спокойно и думай о подушке.");
        break;
    }

    if (card.choices && card.choices.length) {
      const safe = card.choices.filter((ch) => (ch.risk || 0) <= 0 && ch.money >= 0);
      const risky = card.choices.filter((ch) => (ch.risk || 0) >= 2);
      if (money < 30 && safe.length) lines.push("С твоим балансом безопасный вариант разумнее.");
      else if (money > 80 && risky.length) lines.push("У тебя есть запас — можно позволить смелый ход.");
      else if (safe.length && risky.length) lines.push("Если сомневаешься — выбирай середину.");
    }

    return lines.join(" ");
  }
}

export { ARIS, ARIS_API };

function cut(value: string, n: number): string {
  return value.length > n ? value.slice(0, n) + "…" : value;
}
